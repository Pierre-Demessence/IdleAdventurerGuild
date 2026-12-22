import type { ComponentStoreLike } from '@pierre/ecs/component-store';
import type { EntityId } from '@pierre/ecs/entity-id';
import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { Stats } from './character/derive.ts';
import type { Chronicle } from './chronicle.ts';
import type { Activity } from './components/activity.ts';
import type { Assignment } from './components/assignment.ts';
import type { Identity } from './components/identity.ts';
import type { Progress } from './components/progress.ts';
import type { Quest } from './components/quest.ts';
import type { Vitals } from './components/vitals.ts';
import type { Wallet } from './components/wallet.ts';
import type { SimTunables } from './config.ts';
import type { EquipmentSet, Item } from './economy/items.ts';
import { EcsWorld } from '@pierre/ecs/world';

import { ActivityDef } from './components/activity.ts';
import { AssignmentDef } from './components/assignment.ts';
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

/**
 * Everything the simulation mutates except the RNG and the Chronicle, which
 * `Simulation` owns. Gathered in one place so a save can later capture it.
 */
export interface SimState {
  /** Equipped gear per adventurer — value objects, not ECS entities. */
  readonly equipment: Map<EntityId, EquipmentSet>;
  readonly guild: GuildState;
  nextItemId: number;
  /** Quest entities in posting order; iteration order is part of determinism. */
  readonly quests: EntityId[];
  /** Adventurer entities in recruitment order; iteration order is part of determinism. */
  readonly roster: EntityId[];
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
  return {
    equipment: new Map(),
    guild: { gold: 0, questsCompleted: 0, shopStock: [] },
    nextItemId: 1,
    quests: [],
    roster: [],
    stores: { activity, assignment, identity, progress, quest, stats, vitals, wallet },
    tick: 0,
    world,
  };
}
