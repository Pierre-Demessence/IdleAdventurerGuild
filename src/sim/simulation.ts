import type { ComponentStoreLike } from '@pierre/ecs/component-store';
import type { EntityId } from '@pierre/ecs/entity-id';
import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { CombatMods, Stats } from './character/derive.ts';
import type { Activity, ActivityState } from './components/activity.ts';

import type { Assignment } from './components/assignment.ts';
import type { Identity } from './components/identity.ts';
import type { Progress } from './components/progress.ts';
import type { Quest } from './components/quest.ts';
import type { Vitals } from './components/vitals.ts';
import type { Wallet } from './components/wallet.ts';
import type { EquipmentSet, Item, ItemSpec } from './economy/items.ts';
import type { EncounterMember } from './quest/encounter.ts';
import type { PartyCandidate } from './quest/party.ts';
import type { RosterSnapshot } from './snapshot.ts';
import { makeSeededRng, pick, randomInt } from '@pierre/ecs/modules/rng';
import { EcsWorld } from '@pierre/ecs/world';

import { ARCHETYPES } from './character/archetypes.ts';
import { deriveCombat, xpForLevel } from './character/derive.ts';
import { rollAdventurer } from './character/roll.ts';
import { Chronicle } from './chronicle.ts';
import { ActivityDef } from './components/activity.ts';
import { AssignmentDef } from './components/assignment.ts';
import { IdentityDef } from './components/identity.ts';
import { ProgressDef } from './components/progress.ts';
import { QuestDef } from './components/quest.ts';
import { StatsDef } from './components/stats.ts';
import { VitalsDef } from './components/vitals.ts';
import { WalletDef } from './components/wallet.ts';
import { SimConfig } from './config.ts';
import { rollLoot, sellValue } from './economy/items.ts';
import { choosePurchase, shouldKeepLoot } from './economy/shop.ts';
import { resolveEncounter } from './quest/encounter.ts';
import { chooseParty } from './quest/party.ts';
import { questLabel, rollQuest } from './quest/quests.ts';

export interface SimulationOptions {
  /** Number of adventurers to seed the guild with (defaults to SimConfig). */
  readonly rosterSize?: number;
  /** Seed for the single owned RNG — the whole sim is reproducible from this. */
  readonly seed: number;
}

/**
 * The headless heart of the game. Owns the ECS world, a single seeded RNG,
 * the tick counter and the Chronicle. It never touches the DOM, timers or
 * `Math.random`, so it runs identically in a browser, in Node, or in a test.
 * A driver (real-time or manual) is responsible for calling {@link step}.
 */
export class Simulation {
  readonly chronicle = new Chronicle();
  readonly world = new EcsWorld();

  private readonly activity: ComponentStoreLike<Activity>;
  private readonly assignment: ComponentStoreLike<Assignment>;
  private readonly identity: ComponentStoreLike<Identity>;
  private readonly progress: ComponentStoreLike<Progress>;
  private readonly quest: ComponentStoreLike<Quest>;
  private readonly quests: EntityId[] = [];
  private readonly rng: RandomFn;
  private readonly roster: EntityId[] = [];
  private readonly stats: ComponentStoreLike<Stats>;
  private readonly vitals: ComponentStoreLike<Vitals>;
  private readonly wallet: ComponentStoreLike<Wallet>;
  /** Equipped gear per adventurer — value objects, not ECS entities. */
  private readonly equipment = new Map<EntityId, EquipmentSet>();
  /** Second-hand stock: quest loot and trade-ins only, never conjured. */
  private readonly shopStock: Item[] = [];
  private currentTick = 0;
  private gold = 0;
  private nextItemId = 1;
  private questsCompleted = 0;

  constructor(options: SimulationOptions) {
    this.rng = makeSeededRng(options.seed);
    this.identity = this.world.registerComponent(IdentityDef);
    this.stats = this.world.registerComponent(StatsDef);
    this.progress = this.world.registerComponent(ProgressDef);
    this.vitals = this.world.registerComponent(VitalsDef);
    this.activity = this.world.registerComponent(ActivityDef);
    this.assignment = this.world.registerComponent(AssignmentDef);
    this.quest = this.world.registerComponent(QuestDef);
    this.wallet = this.world.registerComponent(WalletDef);
    this.seedRoster(options.rosterSize ?? SimConfig.startingRoster);
  }

  /** Total number of ticks advanced so far. */
  get tick(): number {
    return this.currentTick;
  }

  /** Engine-free view of the whole world for observers/UI. */
  snapshot(): RosterSnapshot {
    const adventurers = this.roster.flatMap((id) => {
      const identity = this.identity.get(id);
      const stats = this.stats.get(id);
      const progress = this.progress.get(id);
      const vitals = this.vitals.get(id);
      if (!identity || !stats || !progress || !vitals)
        return [];
      return [{
        activity: this.activity.get(id)?.state ?? 'idle',
        archetype: identity.archetype,
        combat: deriveCombat({ archetype: identity.archetype, level: progress.level, mods: this.equipMods(id), stats }),
        equipment: { ...(this.equipment.get(id) ?? {}) },
        gold: this.wallet.get(id)?.gold ?? 0,
        hp: vitals.hp,
        id,
        level: progress.level,
        maxHp: vitals.maxHp,
        name: identity.name,
        role: ARCHETYPES[identity.archetype].role,
        stats: { ...stats },
        xp: progress.xp,
        xpForNext: xpForLevel(progress.level),
      }];
    });

    const quests = this.quests.flatMap((id) => {
      const q = this.quest.get(id);
      if (!q)
        return [];
      const travelling = q.phase === 'outbound' || q.phase === 'returning';
      const progress = travelling && q.travelTicks > 0
        ? 1 - q.ticksRemaining / q.travelTicks
        : (q.phase === 'open' ? 0 : 1);
      return [{
        id,
        partySize: this.partyMembers(id).length,
        phase: q.phase,
        progress: Math.round(progress * 100) / 100,
        rewardGold: q.rewardGold,
        tier: q.tier,
        type: q.type,
      }];
    });

    return {
      adventurers,
      guild: { gold: this.gold, questsCompleted: this.questsCompleted, rosterSize: this.roster.length, shopStock: this.shopStock.length, stock: [...this.shopStock] },
      quests,
      tick: this.currentTick,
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
    this.currentTick++;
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
    for (const questId of [...this.quests]) {
      const quest = this.quest.get(questId);
      if (!quest || (quest.phase !== 'outbound' && quest.phase !== 'returning'))
        continue;
      quest.ticksRemaining--;
      if (quest.ticksRemaining > 0) {
        this.quest.set(questId, quest);
        continue;
      }
      if (quest.phase === 'outbound')
        this.resolveEncounterFor(questId, quest);
      else
        this.completeReturn(questId, quest);
    }
  }

  private cleanupQuests(): void {
    for (const questId of [...this.quests]) {
      if (this.quest.get(questId)?.phase !== 'done')
        continue;
      this.world.destroyEntity(questId);
      const index = this.quests.indexOf(questId);
      if (index >= 0)
        this.quests.splice(index, 1);
    }
  }

  private completeReturn(questId: EntityId, quest: Quest): void {
    const survivors = this.partyMembers(questId);
    const xpReward = quest.succeeded ? quest.rewardXp : Math.round(quest.rewardXp * 0.3);
    for (const id of survivors) {
      this.assignment.delete(id);
      this.grantXp(id, xpReward);
      const vitals = this.vitals.get(id);
      const wounded = vitals ? vitals.hp < vitals.maxHp : false;
      this.setActivity(id, wounded ? 'resting' : 'idle');
    }
    if (quest.succeeded) {
      // Guild keeps a cut; the party splits the rest into their personal wallets.
      const guildCut = Math.round(quest.rewardGold * SimConfig.guildCutFraction);
      const pool = quest.rewardGold - guildCut;
      const share = survivors.length > 0 ? Math.floor(pool / survivors.length) : 0;
      for (const id of survivors) this.addGold(id, share);
      this.gold += quest.rewardGold - share * survivors.length;
      this.questsCompleted++;
      this.distributeLoot(survivors, quest.tier);
    }
    this.chronicle.record(
      this.currentTick,
      'quest',
      quest.succeeded
        ? `The party returns victorious from the quest to ${questLabel(quest.type)} (+${quest.rewardGold}g).`
        : `The party returns empty-handed from the quest to ${questLabel(quest.type)}.`,
    );
    quest.phase = 'done';
    this.quest.set(questId, quest);
  }

  private formParties(): void {
    const idle = this.idleCandidates();
    if (idle.length === 0)
      return;
    for (const questId of this.quests) {
      const quest = this.quest.get(questId);
      if (!quest || quest.phase !== 'open')
        continue;
      const members = chooseParty(idle, quest);
      if (!members)
        continue;
      for (const id of members) {
        this.assignment.set(id, { questId });
        this.setActivity(id, 'onQuest');
        const spent = idle.findIndex(c => c.id === id);
        if (spent >= 0)
          idle.splice(spent, 1);
      }
      quest.phase = 'outbound';
      quest.ticksRemaining = quest.travelTicks;
      this.quest.set(questId, quest);
      this.chronicle.record(
        this.currentTick,
        'quest',
        `A party of ${members.length} sets out to ${questLabel(quest.type)} (tier ${quest.tier}).`,
      );
    }
  }

  private grantXp(id: EntityId, amount: number): void {
    const identity = this.identity.get(id);
    const stats = this.stats.get(id);
    const progress = this.progress.get(id);
    const vitals = this.vitals.get(id);
    if (!identity || !stats || !progress || !vitals)
      return;

    progress.xp += amount;
    let leveled = false;
    while (progress.xp >= xpForLevel(progress.level)) {
      progress.xp -= xpForLevel(progress.level);
      progress.level++;
      const growth = ARCHETYPES[identity.archetype].growth;
      stats.str += growth.str;
      stats.dex += growth.dex;
      stats.int += growth.int;
      stats.vit += growth.vit;
      leveled = true;
    }

    this.progress.set(id, progress);
    if (!leveled)
      return;
    // A bigger HP pool from levelling heals by the increase, preserving wounds.
    const combat = deriveCombat({ archetype: identity.archetype, level: progress.level, mods: this.equipMods(id), stats });
    const gain = Math.max(0, combat.maxHp - vitals.maxHp);
    vitals.maxHp = combat.maxHp;
    vitals.hp = Math.min(combat.maxHp, vitals.hp + gain);
    this.stats.set(id, stats);
    this.vitals.set(id, vitals);
    this.chronicle.record(this.currentTick, 'adventurer', `${identity.name} reaches level ${progress.level}.`);
  }

  private idleCandidates(): PartyCandidate[] {
    const out: PartyCandidate[] = [];
    for (const id of this.roster) {
      if (this.activity.get(id)?.state !== 'idle')
        continue;
      const power = this.power(id);
      if (power !== undefined)
        out.push({ id, power });
    }
    return out;
  }

  private partyMembers(questId: EntityId): EntityId[] {
    const out: EntityId[] = [];
    for (const [entity, assignment] of this.world.query(AssignmentDef)) {
      if (assignment.questId === questId)
        out.push(entity);
    }
    return out.sort((a, b) => a - b);
  }

  private postQuests(): void {
    const open = this.quests.filter(id => this.quest.get(id)?.phase === 'open').length;
    for (let i = open; i < SimConfig.questBoardTarget; i++) {
      const spec = rollQuest(this.rng);
      const id = this.world.spawn({
        name: 'quest',
        components: { quest: { ...spec, phase: 'open', succeeded: 0, ticksRemaining: 0 } },
      });
      this.quests.push(id);
    }
  }

  private power(id: EntityId): number | undefined {
    const identity = this.identity.get(id);
    const stats = this.stats.get(id);
    const progress = this.progress.get(id);
    if (!identity || !stats || !progress)
      return undefined;
    const combat = deriveCombat({ archetype: identity.archetype, level: progress.level, mods: this.equipMods(id), stats });
    return combat.attack + combat.defense;
  }

  private recruit(): void {
    if (this.roster.length >= SimConfig.rosterHardCap)
      return;
    // Chance falls to 0 at the soft cap, so population settles below it; the hard cap is a ceiling.
    const chance = SimConfig.recruitBaseChance * (1 - this.roster.length / SimConfig.rosterSoftCap);
    if (chance <= 0 || this.rng() >= chance)
      return;
    const id = this.spawnAdventurer();
    const identity = this.identity.get(id);
    if (identity)
      this.chronicle.record(this.currentTick, 'adventurer', `${identity.name} joins the guild.`);
  }

  private removeAdventurer(id: EntityId): void {
    // A fallen adventurer's gear stays in the world, back on the guild's shelves.
    const set = this.equipment.get(id);
    if (set) {
      for (const item of [set.weapon, set.armor, set.accessory]) {
        if (item)
          this.shopStock.push(item);
      }
    }
    this.world.destroyEntity(id);
    this.equipment.delete(id);
    const index = this.roster.indexOf(id);
    if (index >= 0)
      this.roster.splice(index, 1);
  }

  /** Combined combat bonus from everything an adventurer has equipped. */
  private equipMods(id: EntityId): CombatMods {
    const set = this.equipment.get(id);
    const mods = { attack: 0, defense: 0, maxHp: 0, speed: 0 };
    if (!set)
      return mods;
    for (const item of [set.weapon, set.armor, set.accessory]) {
      if (!item)
        continue;
      mods.attack += item.mods.attack;
      mods.defense += item.mods.defense;
      mods.maxHp += item.mods.maxHp;
      mods.speed += item.mods.speed;
    }
    return mods;
  }

  private addGold(id: EntityId, amount: number): void {
    const wallet = this.wallet.get(id);
    if (!wallet)
      return;
    wallet.gold += amount;
    this.wallet.set(id, wallet);
  }

  private createItem(spec: ItemSpec): Item {
    return { id: this.nextItemId++, ...spec };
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
      if (shouldKeepLoot(item, this.equipment.get(id) ?? {}))
        this.keepLoot(id, item);
      else
        this.sellToGuild(id, item);
    }
  }

  /** Equip a looted item, trading whatever it displaces back to the guild. */
  private keepLoot(id: EntityId, item: Item): void {
    const set = this.equipment.get(id) ?? {};
    const replaced = set[item.slot];
    set[item.slot] = item;
    this.equipment.set(id, set);
    this.refreshMaxHp(id);
    const identity = this.identity.get(id);
    if (identity)
      this.chronicle.record(this.currentTick, 'economy', `${identity.name} keeps ${item.name} from the haul.`);
    if (replaced)
      this.sellToGuild(id, replaced);
  }

  /** The guild buys an item into its second-hand stock, paying from the treasury. */
  private sellToGuild(id: EntityId, item: Item): void {
    const paid = Math.min(sellValue(item, SimConfig.sellFraction), this.gold);
    this.gold -= paid;
    this.addGold(id, paid);
    this.shopStock.push(item);
    const identity = this.identity.get(id);
    if (identity)
      this.chronicle.record(this.currentTick, 'economy', `${identity.name} sells ${item.name} to the guild (${paid}g).`);
  }

  /** Idle adventurers spend their own gold on the best affordable slot upgrade. */
  private shopping(): void {
    if (this.shopStock.length === 0)
      return;
    for (const id of this.roster) {
      if (this.activity.get(id)?.state !== 'idle')
        continue;
      if (this.rng() >= SimConfig.shopBrowseChance)
        continue;
      const gold = this.wallet.get(id)?.gold ?? 0;
      const equipped = this.equipment.get(id) ?? {};
      const item = choosePurchase(gold, equipped, this.shopStock);
      if (item)
        this.buyAndEquip(id, item);
    }
  }

  private buyAndEquip(id: EntityId, item: Item): void {
    const index = this.shopStock.indexOf(item);
    if (index < 0)
      return;
    this.shopStock.splice(index, 1);
    this.addGold(id, -item.price);
    // The guild runs the shop, so the payment returns to the treasury.
    this.gold += item.price;
    const set = this.equipment.get(id) ?? {};
    const replaced = set[item.slot];
    set[item.slot] = item;
    this.equipment.set(id, set);
    this.refreshMaxHp(id);
    // The displaced gear goes back on the shelf rather than vanishing.
    if (replaced)
      this.shopStock.push(replaced);
    const identity = this.identity.get(id);
    if (identity)
      this.chronicle.record(this.currentTick, 'economy', `${identity.name} buys ${item.name} (${item.price}g).`);
  }

  /** Recompute maxHp after a gear change, adjusting the pool and preserving wounds. */
  private refreshMaxHp(id: EntityId): void {
    const identity = this.identity.get(id);
    const stats = this.stats.get(id);
    const progress = this.progress.get(id);
    const vitals = this.vitals.get(id);
    if (!identity || !stats || !progress || !vitals)
      return;
    const combat = deriveCombat({ archetype: identity.archetype, level: progress.level, mods: this.equipMods(id), stats });
    const gain = Math.max(0, combat.maxHp - vitals.maxHp);
    vitals.maxHp = combat.maxHp;
    vitals.hp = Math.min(combat.maxHp, vitals.hp + gain);
    this.vitals.set(id, vitals);
  }

  private resolveEncounterFor(questId: EntityId, quest: Quest): void {
    const party: EncounterMember[] = this.partyMembers(questId).flatMap((id) => {
      const identity = this.identity.get(id);
      const stats = this.stats.get(id);
      const progress = this.progress.get(id);
      const vitals = this.vitals.get(id);
      if (!identity || !stats || !progress || !vitals)
        return [];
      const combat = deriveCombat({ archetype: identity.archetype, level: progress.level, mods: this.equipMods(id), stats });
      return [{ attack: combat.attack, defense: combat.defense, hp: vitals.hp, id }];
    });

    const result = resolveEncounter(party, quest, this.rng);
    for (const outcome of result.outcomes) {
      if (outcome.died) {
        const identity = this.identity.get(outcome.id);
        this.chronicle.record(this.currentTick, 'combat', `${identity?.name ?? 'An adventurer'} falls in battle.`);
        this.removeAdventurer(outcome.id);
      }
      else {
        const vitals = this.vitals.get(outcome.id);
        if (vitals) {
          vitals.hp = outcome.hpAfter;
          this.vitals.set(outcome.id, vitals);
        }
      }
    }

    quest.succeeded = result.success ? 1 : 0;
    const survivors = this.partyMembers(questId);
    if (survivors.length === 0) {
      quest.phase = 'done';
      this.chronicle.record(this.currentTick, 'combat', `A whole party is lost trying to ${questLabel(quest.type)} — none return.`);
    }
    else {
      quest.phase = 'returning';
      // Return leg takes the same time as the outbound leg.
      quest.ticksRemaining = quest.travelTicks;
      this.chronicle.record(
        this.currentTick,
        'combat',
        result.success ? 'The encounter is won; the party heads home.' : 'The party is beaten back and retreats.',
      );
    }
    this.quest.set(questId, quest);
  }

  private restAdventurers(): void {
    for (const id of this.roster) {
      if (this.activity.get(id)?.state !== 'resting')
        continue;
      const vitals = this.vitals.get(id);
      if (!vitals)
        continue;
      vitals.hp = Math.min(vitals.maxHp, vitals.hp + SimConfig.restHealPerTick);
      this.vitals.set(id, vitals);
      if (vitals.hp >= vitals.maxHp) {
        this.setActivity(id, 'idle');
        const identity = this.identity.get(id);
        if (identity)
          this.chronicle.record(this.currentTick, 'adventurer', `${identity.name} has fully recovered.`);
      }
    }
  }

  private seedRoster(count: number): void {
    for (let i = 0; i < count; i++) this.spawnAdventurer();
    this.chronicle.record(0, 'guild', `The guild opens its doors with ${count} adventurers.`);
  }

  private setActivity(id: EntityId, state: ActivityState): void {
    this.activity.set(id, { state });
  }

  private spawnAdventurer(): EntityId {
    const rolled = rollAdventurer(this.rng);
    const combat = deriveCombat({ archetype: rolled.archetype, level: 1, stats: rolled.stats });
    const id = this.world.spawn({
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
    this.equipment.set(id, {});
    this.roster.push(id);
    return id;
  }

  private trainIdle(): void {
    const idle = this.roster.filter(id => this.activity.get(id)?.state === 'idle');
    const id = pick(idle, this.rng);
    if (id === undefined || this.rng() >= SimConfig.idleTrainChance)
      return;
    this.grantXp(id, 3 + randomInt(4, this.rng));
  }
}
