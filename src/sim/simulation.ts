import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { Adventurer } from './components/adventurer.ts';
import { makeSeededRng, pick, randomInt } from '@pierre/ecs/modules/rng';

import { EcsWorld } from '@pierre/ecs/world';

import { Chronicle } from './chronicle.ts';
import { AdventurerDef } from './components/adventurer.ts';
import { generateName } from './names.ts';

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

  private readonly rng: RandomFn;
  private currentTick = 0;

  constructor(options: SimulationOptions) {
    this.rng = makeSeededRng(options.seed);
    this.world.registerComponent(AdventurerDef);
    this.seedRoster(options.rosterSize ?? 8);
  }

  /** Total number of ticks advanced so far. */
  get tick(): number {
    return this.currentTick;
  }

  /**
   * Advance the world by exactly one tick — the atomic unit of sim time.
   * Slice 0 only emits placeholder flavour; the quest loop lands in Slice 2.
   */
  step(): void {
    this.currentTick++;

    // Placeholder liveliness: occasionally narrate a random adventurer.
    if (randomInt(5, this.rng) === 0) {
      const roster = [...this.world.query(AdventurerDef)];
      const chosen = pick(roster, this.rng);
      if (chosen) {
        const [, adventurer] = chosen;
        this.chronicle.record(this.currentTick, `${adventurer.name} trains at the guild yard.`);
      }
    }
  }

  private seedRoster(count: number): void {
    for (let i = 0; i < count; i++) {
      const maxHp = 20 + randomInt(11, this.rng);
      const components: { adventurer: Adventurer } = {
        adventurer: { hp: maxHp, level: 1, maxHp, name: generateName(this.rng) },
      };
      this.world.spawn({ name: 'adventurer', components });
    }
    this.chronicle.record(0, `The guild opens its doors with ${count} adventurers.`);
  }
}
