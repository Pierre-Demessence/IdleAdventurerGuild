import type { Archetype, PrimaryStat } from './archetypes.ts';

import { ARCHETYPES } from './archetypes.ts';

export type Stats = Record<PrimaryStat, number>;

export interface CombatStats {
  readonly attack: number;
  readonly defense: number;
  readonly maxHp: number;
  readonly speed: number;
}

/** Flat additive combat bonuses from equipped gear (or status effects later). */
export interface CombatMods {
  readonly attack: number;
  readonly defense: number;
  readonly maxHp: number;
  readonly speed: number;
}

/** Everything `deriveCombat` reads; later inputs (attributes, statuses) add fields here. */
export interface DeriveInput {
  readonly archetype: Archetype;
  readonly level: number;
  readonly mods?: CombatMods;
  readonly stats: Stats;
}

/**
 * SEAM: maps primary stats + level (+ optional gear mods) to the combat numbers
 * everything else reads. Deliberately a single pure function so the abstraction
 * can deepen (armor, resistances, crit) without touching callers. North star:
 * full derived-stat pipeline with equipment and status modifiers.
 */
export function deriveCombat({ archetype, level, mods, stats }: DeriveInput): CombatStats {
  return {
    attack: Math.round(stats[ARCHETYPES[archetype].attackStat] * 1.5 + level) + (mods?.attack ?? 0),
    defense: Math.round(stats.vit * 0.8 + stats.str * 0.4) + (mods?.defense ?? 0),
    maxHp: Math.round(20 + stats.vit * 4 + level * 5) + (mods?.maxHp ?? 0),
    speed: Math.round(stats.dex) + (mods?.speed ?? 0),
  };
}

/**
 * SEAM: XP required to advance from `level` to `level + 1`. A gentle power
 * curve; swap the formula freely without disturbing callers.
 */
export function xpForLevel(level: number): number {
  return Math.round(50 * level ** 1.5);
}
