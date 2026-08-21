import type { Archetype, Role } from './character/archetypes.ts';
import type { CombatStats, Stats } from './character/derive.ts';

/**
 * Plain, engine-free view of one adventurer for observers/UI. No ECS or
 * `@pierre/ecs` types leak past this boundary, so the UI never depends on the
 * engine.
 */
export interface AdventurerSnapshot {
  readonly archetype: Archetype;
  readonly combat: CombatStats;
  readonly hp: number;
  readonly id: number;
  readonly level: number;
  readonly maxHp: number;
  readonly name: string;
  readonly role: Role;
  readonly stats: Stats;
  readonly xp: number;
  readonly xpForNext: number;
}

export interface RosterSnapshot {
  readonly adventurers: readonly AdventurerSnapshot[];
  readonly tick: number;
}
