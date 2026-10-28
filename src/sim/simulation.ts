import type { EntityId } from '@pierre/ecs/entity-id';
import type { SeededRng } from '@pierre/ecs/modules/rng';

import type { EcsWorld } from '@pierre/ecs/world';

import type { Quest } from './components/quest.ts';
import type { Item, ItemSpec } from './economy/items.ts';
import type { EncounterMember } from './quest/encounter.ts';
import type { PartyCandidate } from './quest/party.ts';
import type { RosterSnapshot } from './snapshot.ts';
import type { SimContext, SimState } from './state.ts';
import { makeSeededRng, pick, randomInt } from '@pierre/ecs/modules/rng';

import { ARCHETYPES } from './character/archetypes.ts';
import { deriveCombat, xpForLevel } from './character/derive.ts';
import { rollAdventurer } from './character/roll.ts';
import { Chronicle } from './chronicle.ts';
import { SimConfig } from './config.ts';
import { addGold, creature, equip, grantXp, partyOf, setActivity } from './creature.ts';
import { rollLoot, sellValue } from './economy/items.ts';
import { choosePurchase, shouldKeepLoot } from './economy/shop.ts';
import { resolveEncounter } from './quest/encounter.ts';
import { chooseParty } from './quest/party.ts';
import { questLabel, rollQuest } from './quest/quests.ts';
import { createSimState } from './state.ts';

export interface SimulationOptions {
  /** Number of adventurers to seed the guild with (defaults to SimConfig). */
  readonly rosterSize?: number;
  /** Seed for the single owned RNG — the whole sim is reproducible from this. */
  readonly seed: number;
}

/**
 * The headless heart of the game. Owns the grouped sim state (ECS world, tick
 * counter, guild), a single seeded RNG and the Chronicle. It never touches the DOM, timers or
 * `Math.random`, so it runs identically in a browser, in Node, or in a test.
 * A driver (real-time or manual) is responsible for calling {@link step}.
 */
export class Simulation {
  readonly chronicle = new Chronicle();

  private readonly ctx: SimContext;
  private readonly rng: SeededRng;
  private readonly state: SimState = createSimState();

  constructor(options: SimulationOptions) {
    this.rng = makeSeededRng(options.seed);
    this.ctx = { chronicle: this.chronicle, rng: this.rng };
    this.seedRoster(options.rosterSize ?? SimConfig.startingRoster);
  }

  get world(): EcsWorld {
    return this.state.world;
  }

  /** Total number of ticks advanced so far. */
  get tick(): number {
    return this.state.tick;
  }

  /** Engine-free view of the whole world for observers/UI. */
  snapshot(): RosterSnapshot {
    const adventurers = this.state.roster.flatMap((id) => {
      const view = creature(this.state, id);
      if (!view)
        return [];
      return [{
        activity: view.activity,
        archetype: view.archetype,
        combat: view.combat,
        equipment: view.equipment,
        gold: view.gold,
        hp: view.hp,
        id,
        level: view.level,
        maxHp: view.maxHp,
        name: view.name,
        role: ARCHETYPES[view.archetype].role,
        stats: view.stats,
        xp: view.xp,
        xpForNext: xpForLevel(view.level),
      }];
    });

    const quests = this.state.quests.flatMap((id) => {
      const q = this.state.stores.quest.get(id);
      if (!q)
        return [];
      const travelling = q.phase === 'outbound' || q.phase === 'returning';
      const progress = travelling && q.travelTicks > 0
        ? 1 - q.ticksRemaining / q.travelTicks
        : (q.phase === 'open' ? 0 : 1);
      return [{
        id,
        partySize: partyOf(this.state, id).length,
        phase: q.phase,
        progress: Math.round(progress * 100) / 100,
        rewardGold: q.rewardGold,
        tier: q.tier,
        type: q.type,
      }];
    });

    return {
      adventurers,
      guild: { gold: this.state.guild.gold, questsCompleted: this.state.guild.questsCompleted, rosterSize: this.state.roster.length, shopStock: this.state.guild.shopStock.length, stock: [...this.state.guild.shopStock] },
      quests,
      tick: this.state.tick,
    };
  }

  /**
   * Advance the world by exactly one tick — the atomic unit of sim time.
   * Slice 2: quests post, parties form and travel, encounters resolve (with
   * persistent wounds and permadeath), survivors rest, and the roster refills.
   * Slice 3: adventurers earn a pay cut and autonomously buy gear that feeds
   * back into their combat power.
   * Slice 4: quest loot goes to the party, who keep upgrades and sell the rest
   * on to the guild — every shelf item traces back to a drop.
   */
  step(): void {
    this.state.tick++;
    this.postQuests();
    this.formParties();
    this.advanceExpeditions();
    this.cleanupQuests();
    this.restAdventurers();
    this.shopping();
    this.recruit();
    this.trainIdle();
  }

  private advanceExpeditions(): void {
    for (const questId of [...this.state.quests]) {
      const quest = this.state.stores.quest.get(questId);
      if (!quest || (quest.phase !== 'outbound' && quest.phase !== 'returning'))
        continue;
      quest.ticksRemaining--;
      if (quest.ticksRemaining > 0) {
        this.state.stores.quest.set(questId, quest);
        continue;
      }
      if (quest.phase === 'outbound')
        this.resolveEncounterFor(questId, quest);
      else
        this.completeReturn(questId, quest);
    }
  }

  private cleanupQuests(): void {
    for (const questId of [...this.state.quests]) {
      if (this.state.stores.quest.get(questId)?.phase !== 'done')
        continue;
      this.state.world.destroyEntity(questId);
      const index = this.state.quests.indexOf(questId);
      if (index >= 0)
        this.state.quests.splice(index, 1);
    }
  }

  private completeReturn(questId: EntityId, quest: Quest): void {
    const survivors = partyOf(this.state, questId);
    const xpReward = quest.succeeded ? quest.rewardXp : Math.round(quest.rewardXp * 0.3);
    for (const id of survivors) {
      this.state.stores.assignment.delete(id);
      grantXp(this.state, this.ctx, id, xpReward);
      const vitals = this.state.stores.vitals.get(id);
      const wounded = vitals ? vitals.hp < vitals.maxHp : false;
      setActivity(this.state, id, wounded ? 'resting' : 'idle');
    }
    if (quest.succeeded) {
      // Guild keeps a cut; the party splits the rest into their personal wallets.
      const guildCut = Math.round(quest.rewardGold * SimConfig.guildCutFraction);
      const pool = quest.rewardGold - guildCut;
      const share = survivors.length > 0 ? Math.floor(pool / survivors.length) : 0;
      for (const id of survivors) addGold(this.state, id, share);
      this.state.guild.gold += quest.rewardGold - share * survivors.length;
      this.state.guild.questsCompleted++;
      this.distributeLoot(survivors, quest.tier);
    }
    this.chronicle.record(
      this.state.tick,
      'quest',
      quest.succeeded
        ? `The party returns victorious from the quest to ${questLabel(quest.type)} (+${quest.rewardGold}g).`
        : `The party returns empty-handed from the quest to ${questLabel(quest.type)}.`,
    );
    quest.phase = 'done';
    this.state.stores.quest.set(questId, quest);
  }

  private formParties(): void {
    const idle = this.idleCandidates();
    if (idle.length === 0)
      return;
    for (const questId of this.state.quests) {
      const quest = this.state.stores.quest.get(questId);
      if (!quest || quest.phase !== 'open')
        continue;
      const members = chooseParty(idle, quest);
      if (!members)
        continue;
      for (const id of members) {
        this.state.stores.assignment.set(id, { questId });
        setActivity(this.state, id, 'onQuest');
        const spent = idle.findIndex(c => c.id === id);
        if (spent >= 0)
          idle.splice(spent, 1);
      }
      quest.phase = 'outbound';
      quest.ticksRemaining = quest.travelTicks;
      this.state.stores.quest.set(questId, quest);
      this.chronicle.record(
        this.state.tick,
        'quest',
        `A party of ${members.length} sets out to ${questLabel(quest.type)} (tier ${quest.tier}).`,
      );
    }
  }

  private idleCandidates(): PartyCandidate[] {
    const out: PartyCandidate[] = [];
    for (const id of this.state.roster) {
      if (this.state.stores.activity.get(id)?.state !== 'idle')
        continue;
      const view = creature(this.state, id);
      if (view)
        out.push({ id, power: view.combat.attack + view.combat.defense });
    }
    return out;
  }

  private postQuests(): void {
    const open = this.state.quests.filter(id => this.state.stores.quest.get(id)?.phase === 'open').length;
    for (let i = open; i < SimConfig.questBoardTarget; i++) {
      const spec = rollQuest(this.rng);
      const id = this.state.world.spawn({
        name: 'quest',
        components: { quest: { ...spec, phase: 'open', succeeded: 0, ticksRemaining: 0 } },
      });
      this.state.quests.push(id);
    }
  }

  private recruit(): void {
    if (this.state.roster.length >= SimConfig.rosterHardCap)
      return;
    // Chance falls to 0 at the soft cap, so population settles below it; the hard cap is a ceiling.
    const chance = SimConfig.recruitBaseChance * (1 - this.state.roster.length / SimConfig.rosterSoftCap);
    if (chance <= 0 || this.rng() >= chance)
      return;
    const id = this.spawnAdventurer();
    const identity = this.state.stores.identity.get(id);
    if (identity)
      this.chronicle.record(this.state.tick, 'adventurer', `${identity.name} joins the guild.`);
  }

  private removeAdventurer(id: EntityId): void {
    // A fallen adventurer's gear stays in the world, back on the guild's shelves.
    const set = this.state.equipment.get(id);
    if (set) {
      for (const item of [set.weapon, set.armor, set.accessory]) {
        if (item)
          this.state.guild.shopStock.push(item);
      }
    }
    this.state.world.destroyEntity(id);
    this.state.equipment.delete(id);
    const index = this.state.roster.indexOf(id);
    if (index >= 0)
      this.state.roster.splice(index, 1);
  }

  private createItem(spec: ItemSpec): Item {
    return { id: this.state.nextItemId++, ...spec };
  }

  /**
   * A successful quest's drop goes to the party that earned it: each item is
   * handed to one member, who keeps it if it upgrades the slot and sells it to
   * the guild otherwise. Nothing reaches the shelf without being carried first.
   */
  private distributeLoot(party: readonly EntityId[], tier: number): void {
    for (const spec of rollLoot(this.rng, tier)) {
      const id = pick(party, this.rng);
      if (id === undefined)
        return;
      const item = this.createItem(spec);
      if (shouldKeepLoot(item, this.state.equipment.get(id) ?? {}))
        this.keepLoot(id, item);
      else
        this.sellToGuild(id, item);
    }
  }

  /** Equip a looted item, trading whatever it displaces back to the guild. */
  private keepLoot(id: EntityId, item: Item): void {
    const replaced = equip(this.state, id, item);
    const identity = this.state.stores.identity.get(id);
    if (identity)
      this.chronicle.record(this.state.tick, 'economy', `${identity.name} keeps ${item.name} from the haul.`);
    if (replaced)
      this.sellToGuild(id, replaced);
  }

  /** The guild buys an item into its second-hand stock, paying from the treasury. */
  private sellToGuild(id: EntityId, item: Item): void {
    const paid = Math.min(sellValue(item, SimConfig.sellFraction), this.state.guild.gold);
    this.state.guild.gold -= paid;
    addGold(this.state, id, paid);
    this.state.guild.shopStock.push(item);
    const identity = this.state.stores.identity.get(id);
    if (identity)
      this.chronicle.record(this.state.tick, 'economy', `${identity.name} sells ${item.name} to the guild (${paid}g).`);
  }

  /** Idle adventurers spend their own gold on the best affordable slot upgrade. */
  private shopping(): void {
    if (this.state.guild.shopStock.length === 0)
      return;
    for (const id of this.state.roster) {
      if (this.state.stores.activity.get(id)?.state !== 'idle')
        continue;
      if (this.rng() >= SimConfig.shopBrowseChance)
        continue;
      const gold = this.state.stores.wallet.get(id)?.gold ?? 0;
      const equipped = this.state.equipment.get(id) ?? {};
      const item = choosePurchase(gold, equipped, this.state.guild.shopStock);
      if (item)
        this.buyAndEquip(id, item);
    }
  }

  private buyAndEquip(id: EntityId, item: Item): void {
    const index = this.state.guild.shopStock.indexOf(item);
    if (index < 0)
      return;
    this.state.guild.shopStock.splice(index, 1);
    addGold(this.state, id, -item.price);
    // The guild runs the shop, so the payment returns to the treasury.
    this.state.guild.gold += item.price;
    const replaced = equip(this.state, id, item);
    // The displaced gear goes back on the shelf rather than vanishing.
    if (replaced)
      this.state.guild.shopStock.push(replaced);
    const identity = this.state.stores.identity.get(id);
    if (identity)
      this.chronicle.record(this.state.tick, 'economy', `${identity.name} buys ${item.name} (${item.price}g).`);
  }

  private resolveEncounterFor(questId: EntityId, quest: Quest): void {
    const party: EncounterMember[] = partyOf(this.state, questId).flatMap((id) => {
      const view = creature(this.state, id);
      if (!view)
        return [];
      return [{ attack: view.combat.attack, defense: view.combat.defense, hp: view.hp, id }];
    });

    const result = resolveEncounter(party, quest, this.rng);
    for (const outcome of result.outcomes) {
      if (outcome.died) {
        const identity = this.state.stores.identity.get(outcome.id);
        this.chronicle.record(this.state.tick, 'combat', `${identity?.name ?? 'An adventurer'} falls in battle.`);
        this.removeAdventurer(outcome.id);
      }
      else {
        const vitals = this.state.stores.vitals.get(outcome.id);
        if (vitals) {
          vitals.hp = outcome.hpAfter;
          this.state.stores.vitals.set(outcome.id, vitals);
        }
      }
    }

    quest.succeeded = result.success ? 1 : 0;
    const survivors = partyOf(this.state, questId);
    if (survivors.length === 0) {
      quest.phase = 'done';
      this.chronicle.record(this.state.tick, 'combat', `A whole party is lost trying to ${questLabel(quest.type)} — none return.`);
    }
    else {
      quest.phase = 'returning';
      // Return leg takes the same time as the outbound leg.
      quest.ticksRemaining = quest.travelTicks;
      this.chronicle.record(
        this.state.tick,
        'combat',
        result.success ? 'The encounter is won; the party heads home.' : 'The party is beaten back and retreats.',
      );
    }
    this.state.stores.quest.set(questId, quest);
  }

  private restAdventurers(): void {
    for (const id of this.state.roster) {
      if (this.state.stores.activity.get(id)?.state !== 'resting')
        continue;
      const vitals = this.state.stores.vitals.get(id);
      if (!vitals)
        continue;
      vitals.hp = Math.min(vitals.maxHp, vitals.hp + SimConfig.restHealPerTick);
      this.state.stores.vitals.set(id, vitals);
      if (vitals.hp >= vitals.maxHp) {
        setActivity(this.state, id, 'idle');
        const identity = this.state.stores.identity.get(id);
        if (identity)
          this.chronicle.record(this.state.tick, 'adventurer', `${identity.name} has fully recovered.`);
      }
    }
  }

  private seedRoster(count: number): void {
    for (let i = 0; i < count; i++) this.spawnAdventurer();
    this.chronicle.record(0, 'guild', `The guild opens its doors with ${count} adventurers.`);
  }

  private spawnAdventurer(): EntityId {
    const rolled = rollAdventurer(this.rng);
    const combat = deriveCombat({ archetype: rolled.archetype, level: 1, stats: rolled.stats });
    const id = this.state.world.spawn({
      name: 'adventurer',
      components: {
        activity: { state: 'idle' },
        identity: { archetype: rolled.archetype, name: rolled.name },
        progress: { level: 1, xp: 0 },
        stats: rolled.stats,
        vitals: { hp: combat.maxHp, maxHp: combat.maxHp },
        wallet: { gold: 0 },
      },
    });
    this.state.equipment.set(id, {});
    this.state.roster.push(id);
    return id;
  }

  private trainIdle(): void {
    const idle = this.state.roster.filter(id => this.state.stores.activity.get(id)?.state === 'idle');
    const id = pick(idle, this.rng);
    if (id === undefined || this.rng() >= SimConfig.idleTrainChance)
      return;
    grantXp(this.state, this.ctx, id, 3 + randomInt(4, this.rng));
  }
}
