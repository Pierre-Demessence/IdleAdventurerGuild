import type { ComponentStore } from '@pierre/ecs/component-store';
import type { EntityId } from '@pierre/ecs/entity-id';
import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { Stats } from './character/derive.ts';
import type { Identity } from './components/identity.ts';

import type { Progress } from './components/progress.ts';
import type { Vitals } from './components/vitals.ts';
import type { RosterSnapshot } from './snapshot.ts';
import { makeSeededRng, pick, randomInt } from '@pierre/ecs/modules/rng';
import { EcsWorld } from '@pierre/ecs/world';

import { ARCHETYPES } from './character/archetypes.ts';
import { deriveCombat, xpForLevel } from './character/derive.ts';
import { rollAdventurer } from './character/roll.ts';
import { Chronicle } from './chronicle.ts';
import { IdentityDef } from './components/identity.ts';
import { ProgressDef } from './components/progress.ts';
import { StatsDef } from './components/stats.ts';
import { VitalsDef } from './components/vitals.ts';

export interface SimulationOptions {
  /** Number of adventurers to seed the guild with. */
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

  private readonly identity: ComponentStore<Identity>;
  private readonly progress: ComponentStore<Progress>;
  private readonly rng: RandomFn;
  private readonly roster: EntityId[] = [];
  private readonly stats: ComponentStore<Stats>;
  private readonly vitals: ComponentStore<Vitals>;
  private currentTick = 0;

  constructor(options: SimulationOptions) {
    this.rng = makeSeededRng(options.seed);
    this.identity = this.world.registerComponent(IdentityDef);
    this.stats = this.world.registerComponent(StatsDef);
    this.progress = this.world.registerComponent(ProgressDef);
    this.vitals = this.world.registerComponent(VitalsDef);
    this.seedRoster(options.rosterSize ?? 8);
  }

  /** Total number of ticks advanced so far. */
  get tick(): number {
    return this.currentTick;
  }

  /** Engine-free view of the whole roster for observers/UI. */
  snapshot(): RosterSnapshot {
    const adventurers = this.roster.flatMap((id) => {
      const identity = this.identity.get(id);
      const stats = this.stats.get(id);
      const progress = this.progress.get(id);
      const vitals = this.vitals.get(id);
      if (!identity || !stats || !progress || !vitals)
        return [];
      return [{
        archetype: identity.archetype,
        combat: deriveCombat(identity.archetype, stats, progress.level),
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
    return { adventurers, tick: this.currentTick };
  }

  /**
   * Advance the world by exactly one tick — the atomic unit of sim time.
   * Slice 1: adventurers train, gaining XP and occasionally levelling up.
   * The quest loop lands in Slice 2.
   */
  step(): void {
    this.currentTick++;
    const id = pick(this.roster, this.rng);
    if (id !== undefined)
      this.train(id, 3 + randomInt(6, this.rng));
  }

  private seedRoster(count: number): void {
    for (let i = 0; i < count; i++) {
      const rolled = rollAdventurer(this.rng);
      const combat = deriveCombat(rolled.archetype, rolled.stats, 1);
      const id = this.world.spawn({
        name: 'adventurer',
        components: {
          identity: { archetype: rolled.archetype, name: rolled.name },
          progress: { level: 1, xp: 0 },
          stats: rolled.stats,
          vitals: { hp: combat.maxHp, maxHp: combat.maxHp },
        },
      });
      this.roster.push(id);
    }
    this.chronicle.record(0, `The guild opens its doors with ${count} adventurers.`);
  }

  private train(id: EntityId, xpGain: number): void {
    const identity = this.identity.get(id);
    const stats = this.stats.get(id);
    const progress = this.progress.get(id);
    const vitals = this.vitals.get(id);
    if (!identity || !stats || !progress || !vitals)
      return;

    progress.xp += xpGain;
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
    if (leveled) {
      // Stats and vitals only change on a level-up, so they are written here only.
      const combat = deriveCombat(identity.archetype, stats, progress.level);
      vitals.maxHp = combat.maxHp;
      vitals.hp = combat.maxHp;
      this.stats.set(id, stats);
      this.vitals.set(id, vitals);
      this.chronicle.record(this.currentTick, `${identity.name} reaches level ${progress.level}.`);
    }
    else if (randomInt(12, this.rng) === 0) {
      this.chronicle.record(this.currentTick, `${identity.name} hones their skills.`);
    }
  }
}
