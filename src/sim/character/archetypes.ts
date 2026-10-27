/**
 * Archetype = the class template an adventurer is generated from. Kept as a
 * data registry (not behaviour) so classes are just tuning, and adding one is a
 * single entry. North star (see docs/design/adventurers.md): skills, spells, subclasses.
 */

export type Archetype = 'cleric' | 'mage' | 'ranger' | 'rogue' | 'warrior';

export type PrimaryStat = 'dex' | 'int' | 'str' | 'vit';

export type Role = 'dps' | 'healer' | 'support' | 'tank';

export interface ArchetypeData {
  /** Which primary stat drives this archetype's attack. */
  readonly attackStat: PrimaryStat;
  readonly baseStats: Record<PrimaryStat, number>;
  /** Points added to each primary stat per level gained. */
  readonly growth: Record<PrimaryStat, number>;
  readonly role: Role;
}

export const ARCHETYPES: Record<Archetype, ArchetypeData> = {
  cleric: {
    attackStat: 'int',
    baseStats: { dex: 5, int: 8, str: 5, vit: 8 },
    growth: { dex: 0, int: 2, str: 0, vit: 1 },
    role: 'healer',
  },
  mage: {
    attackStat: 'int',
    baseStats: { dex: 6, int: 10, str: 3, vit: 5 },
    growth: { dex: 1, int: 2, str: 0, vit: 0 },
    role: 'dps',
  },
  ranger: {
    attackStat: 'dex',
    baseStats: { dex: 10, int: 5, str: 6, vit: 6 },
    growth: { dex: 2, int: 0, str: 1, vit: 0 },
    role: 'dps',
  },
  rogue: {
    attackStat: 'dex',
    baseStats: { dex: 9, int: 5, str: 6, vit: 5 },
    growth: { dex: 2, int: 0, str: 1, vit: 0 },
    role: 'support',
  },
  warrior: {
    attackStat: 'str',
    baseStats: { dex: 6, int: 3, str: 10, vit: 9 },
    growth: { dex: 0, int: 0, str: 2, vit: 1 },
    role: 'tank',
  },
};

export const ARCHETYPE_IDS = Object.keys(ARCHETYPES) as Archetype[];
