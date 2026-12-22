import type { EntityId } from '@pierre/ecs/entity-id';
import type { SeededRng } from '@pierre/ecs/modules/rng';

import type { EcsWorld } from '@pierre/ecs/world';

import type { SimTunables } from './config.ts';
import type { Action } from './place/plan.ts';
import type { RosterSnapshot, SceneSnapshot } from './snapshot.ts';
import type { SimContext, SimState, SimSystem } from './state.ts';
import { makeSeededRng } from '@pierre/ecs/modules/rng';

import { ARCHETYPES } from './character/archetypes.ts';
import { xpForLevel } from './character/derive.ts';
import { STAFF_NAMES } from './character/staff.ts';
import { Chronicle } from './chronicle.ts';
import { SimConfig } from './config.ts';
import { creature, partyOf } from './creature.ts';
import { createSimState } from './state.ts';
import { letIn } from './systems/arrivals.ts';
import { liveAtGuild } from './systems/daily-life.ts';
import { advanceExpeditions } from './systems/expeditions.ts';
import { cleanupQuests, postQuests } from './systems/quest-board.ts';
import { restAdventurers } from './systems/recovery.ts';
import { recruit, seedRoster } from './systems/recruitment.ts';
import { openGuild, tendCounters } from './systems/staff.ts';
import { trainIdle } from './systems/training.ts';

export interface SimulationOptions {
  /** Tunables to change for this run; the rest come from {@link SimConfig}. */
  readonly config?: Partial<SimTunables>;
  /** Number of adventurers to seed the guild with (defaults to the config's). */
  readonly rosterSize?: number;
  /** Seed for the single owned RNG — the whole sim is reproducible from this. */
  readonly seed: number;
}

/**
 * What runs each tick, in order. The order is part of determinism: every system
 * draws from the one shared RNG.
 */
const SYSTEMS: readonly SimSystem[] = [
  postQuests,
  // Before the others, so that whoever waits at the bar is served the tick she gets there.
  tendCounters,
  liveAtGuild,
  advanceExpeditions,
  cleanupQuests,
  restAdventurers,
  recruit,
  letIn,
  trainIdle,
];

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
    const config = { ...SimConfig, ...options.config };
    this.ctx = { chronicle: this.chronicle, config, rng: this.rng };
    // First, or nobody could be found with a drink or in the shop when the game opens.
    openGuild(this.state, this.ctx);
    seedRoster(this.state, this.ctx, options.rosterSize ?? config.startingRoster);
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
        action: this.actionOf(id),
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
        : (q.phase === 'done' ? 1 : 0);
      return [{
        id,
        partySize: partyOf(this.state, id).length,
        phase: q.phase,
        progress,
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

  /** Everyone on the map, for the drawing. */
  scene(): SceneSnapshot {
    const adventurers = this.state.roster.flatMap((id) => {
      const body = this.state.stores.body.get(id);
      const identity = this.state.stores.identity.get(id);
      const progress = this.state.stores.progress.get(id);
      const action = this.actionOf(id);
      if (!body || !identity || !progress || !action)
        return [];
      return [{ ...body, action, archetype: identity.archetype, id, level: progress.level, look: identity.look, name: identity.name }];
    });
    const staff = [...this.state.staff].flatMap(([role, id]) => {
      const body = this.state.stores.body.get(id);
      const action = this.actionOf(id);
      return body && action ? [{ ...body, action, id, name: STAFF_NAMES[role], staff: role }] : [];
    });
    return { actors: [...adventurers, ...staff], tick: this.state.tick };
  }

  /** What someone on the map is at; nothing for those away from it. */
  private actionOf(id: EntityId): Action | undefined {
    const plan = this.state.plans.get(id);
    return plan && (plan.task?.action ?? 'lookingAround');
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
    for (const system of SYSTEMS) system(this.state, this.ctx);
  }
}
