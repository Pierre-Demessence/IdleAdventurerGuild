import type { Archetype, Role } from './character/archetypes.ts';
import type { CombatStats, Stats } from './character/derive.ts';
import type { StaffRole } from './character/staff.ts';
import type { ActivityState } from './components/activity.ts';
import type { Body } from './components/body.ts';
import type { EquipmentSet, Item } from './economy/items.ts';
import type { Action } from './place/plan.ts';
import type { QuestPhase, QuestType } from './quest/quests.ts';

/**
 * Plain, engine-free view of one adventurer for observers/UI. No ECS or
 * `@pierre/ecs` types leak past this boundary, so the UI never depends on the
 * engine.
 */
export interface AdventurerSnapshot {
  /** What they are at on the map; absent while they are away from it. */
  readonly action?: Action;
  readonly activity: ActivityState;
  readonly archetype: Archetype;
  readonly combat: CombatStats;
  readonly equipment: EquipmentSet;
  readonly gold: number;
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

export interface QuestSnapshot {
  readonly id: number;
  readonly partySize: number;
  readonly phase: QuestPhase;
  readonly progress: number;
  readonly rewardGold: number;
  readonly tier: number;
  readonly type: QuestType;
}

export interface GuildSnapshot {
  readonly gold: number;
  readonly questsCompleted: number;
  readonly rosterSize: number;
  /** Count only, kept because it is the cheapest thing to render in a header. */
  readonly shopStock: number;
  /** The shelf itself, so a view can list what is actually for sale. */
  readonly stock: readonly Item[];
}

export interface RosterSnapshot {
  readonly adventurers: readonly AdventurerSnapshot[];
  readonly guild: GuildSnapshot;
  readonly quests: readonly QuestSnapshot[];
  readonly tick: number;
}

interface OnMap extends Readonly<Body> {
  readonly action: Action;
  readonly id: number;
  readonly name: string;
}

/** Someone on the map, as the drawing needs them: an adventurer, or one of the staff. */
export type ActorSnapshot = OnMap & (
  | { readonly archetype: Archetype; readonly level: number; readonly look: number; readonly staff?: never }
  | { readonly archetype?: never; readonly level?: never; readonly look?: never; readonly staff: StaffRole }
);

export interface SceneSnapshot {
  readonly actors: readonly ActorSnapshot[];
  readonly tick: number;
}
