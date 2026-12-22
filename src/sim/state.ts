import type { ComponentStoreLike } from '@pierre/ecs/component-store';
import type { EntityId } from '@pierre/ecs/entity-id';
import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { Stats } from './character/derive.ts';
import type { StaffRole } from './character/staff.ts';
import type { Chronicle } from './chronicle.ts';
import type { Activity } from './components/activity.ts';
import type { Assignment } from './components/assignment.ts';
import type { Body } from './components/body.ts';
import type { Identity } from './components/identity.ts';
import type { Progress } from './components/progress.ts';
import type { Quest } from './components/quest.ts';
import type { Vitals } from './components/vitals.ts';
import type { Wallet } from './components/wallet.ts';
import type { SimTunables } from './config.ts';
import type { EquipmentSet, Item } from './economy/items.ts';
import type { Plan, Tile } from './place/plan.ts';
import { EcsWorld } from '@pierre/ecs/world';

import { ActivityDef } from './components/activity.ts';
import { AssignmentDef } from './components/assignment.ts';
import { BodyDef } from './components/body.ts';
import { IdentityDef } from './components/identity.ts';
import { ProgressDef } from './components/progress.ts';
import { QuestDef } from './components/quest.ts';
import { StatsDef } from './components/stats.ts';
import { VitalsDef } from './components/vitals.ts';
import { WalletDef } from './components/wallet.ts';

/** The ECS component stores the sim reads and writes. */
export interface SimStores {
  readonly activity: ComponentStoreLike<Activity>;
  readonly assignment: ComponentStoreLike<Assignment>;
  /** Only for those on the map. */
  readonly body: ComponentStoreLike<Body>;
  readonly identity: ComponentStoreLike<Identity>;
  readonly progress: ComponentStoreLike<Progress>;
  readonly quest: ComponentStoreLike<Quest>;
  readonly stats: ComponentStoreLike<Stats>;
  readonly vitals: ComponentStoreLike<Vitals>;
  readonly wallet: ComponentStoreLike<Wallet>;
}

/** Guild-wide state that is not on any entity. */
export interface GuildState {
  gold: number;
  questsCompleted: number;
  /** Second-hand stock: quest loot and trade-ins only, never conjured. */
  readonly shopStock: Item[];
}

/** An adventurer's own bed, and how many hours late their night runs (early below 0). */
export interface Night {
  readonly bed: Tile;
  readonly late: number;
}

/**
 * Everything the simulation mutates except the RNG and the Chronicle, which
 * `Simulation` owns. Gathered in one place so a save can later capture it.
 */
export interface SimState {
  /** Those on their way in, not yet on the map: the first reaches the road first. */
  readonly arrivals: EntityId[];
  /** Equipped gear per adventurer — value objects, not ECS entities. */
  readonly equipment: Map<EntityId, EquipmentSet>;
  readonly guild: GuildState;
  nextItemId: number;
  /** Where and when each adventurer sleeps. */
  readonly nights: Map<EntityId, Night>;
  /** What each one on the map is doing: a map for the reason `equipment` is one. */
  readonly plans: Map<EntityId, Plan>;
  /** Quest entities in posting order; iteration order is part of determinism. */
  readonly quests: EntityId[];
  /** The tick each adventurer last came home; none for those never away. */
  readonly returnedAt: Map<EntityId, number>;
  /** Adventurer entities in recruitment order; iteration order is part of determinism. */
  readonly roster: EntityId[];
  /** Who holds each job at the guild. */
  readonly staff: Map<StaffRole, EntityId>;
  readonly stores: SimStores;
  /** Total number of ticks advanced so far. */
  tick: number;
  readonly world: EcsWorld;
}

/** What a system needs besides the state: the tunables, the single owned RNG and the Chronicle. */
export interface SimContext {
  readonly chronicle: Chronicle;
  readonly config: SimTunables;
  readonly rng: RandomFn;
}

/** One phase of a tick: a plain function over the state, run in the order `Simulation` lists. */
export type SimSystem = (state: SimState, ctx: SimContext) => void;

/** Builds an empty world with the sim's components registered in a fixed order. */
export function createSimState(): SimState {
  const world = new EcsWorld();
  const identity = world.registerComponent(IdentityDef);
  const stats = world.registerComponent(StatsDef);
  const progress = world.registerComponent(ProgressDef);
  const vitals = world.registerComponent(VitalsDef);
  const activity = world.registerComponent(ActivityDef);
  const assignment = world.registerComponent(AssignmentDef);
  const quest = world.registerComponent(QuestDef);
  const wallet = world.registerComponent(WalletDef);
  const body = world.registerComponent(BodyDef);
  return {
    arrivals: [],
    equipment: new Map(),
    guild: { gold: 0, questsCompleted: 0, shopStock: [] },
    nextItemId: 1,
    nights: new Map(),
    plans: new Map(),
    quests: [],
    returnedAt: new Map(),
    roster: [],
    staff: new Map(),
    stores: { activity, assignment, body, identity, progress, quest, stats, vitals, wallet },
    tick: 0,
    world,
  };
}
