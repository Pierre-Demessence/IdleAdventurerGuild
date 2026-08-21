import type { RandomFn } from '@pierre/ecs/modules/rng';

import { pick } from '@pierre/ecs/modules/rng';

const FIRST = [
  'Kara',
  'Finn',
  'Mira',
  'Joss',
  'Bram',
  'Tila',
  'Orin',
  'Vesh',
  'Dara',
  'Pell',
  'Rook',
  'Sable',
  'Wren',
  'Gull',
  'Yara',
  'Cael',
];

const EPITHET = [
  'the Bold',
  'the Quick',
  'the Grim',
  'the Lucky',
  'the Cautious',
  'the Ironclad',
  'the Ember',
  'the Silent',
  'the Wanderer',
  'the Fox',
];

/** Deterministic adventurer name; identical seed sequence yields identical names. */
export function generateName(rand: RandomFn): string {
  const first = pick(FIRST, rand) ?? 'Nameless';
  const epithet = pick(EPITHET, rand) ?? 'the Unknown';
  return `${first} ${epithet}`;
}
