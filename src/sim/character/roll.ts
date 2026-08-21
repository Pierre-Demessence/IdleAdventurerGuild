import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { Archetype } from './archetypes.ts';

import type { Stats } from './derive.ts';
import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { ARCHETYPE_IDS, ARCHETYPES } from './archetypes.ts';
import { generateName } from './names.ts';

export interface RolledAdventurer {
  readonly archetype: Archetype;
  readonly name: string;
  readonly stats: Stats;
}

/** Per-stat random bonus added on top of an archetype's base stats. */
const STAT_VARIANCE = 4;

/**
 * SEAM: generates a fresh adventurer from a seeded RNG. All randomness flows
 * through `rand`, so rolls are reproducible. North star: heritage, backstory,
 * starting traits and gear.
 */
export function rollAdventurer(rand: RandomFn): RolledAdventurer {
  const archetype = pick(ARCHETYPE_IDS, rand) ?? 'warrior';
  const base = ARCHETYPES[archetype].baseStats;
  return {
    archetype,
    name: generateName(rand),
    stats: {
      dex: base.dex + randomInt(STAT_VARIANCE, rand),
      int: base.int + randomInt(STAT_VARIANCE, rand),
      str: base.str + randomInt(STAT_VARIANCE, rand),
      vit: base.vit + randomInt(STAT_VARIANCE, rand),
    },
  };
}
