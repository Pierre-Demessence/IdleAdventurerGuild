import type { Held } from '../components/body.ts';
import type { Facing } from './guild-map.ts';

export interface Tile {
  readonly x: number;
  readonly y: number;
}

/** What someone does: the thing they are at, or on their way to. */
export type Action
  = | 'arriving'
    | 'browsing'
    | 'comingHome'
    | 'drinking'
    | 'goingHome'
    | 'goingToBed'
    | 'joiningParty'
    | 'lookingAround'
    | 'ordering'
    | 'readingBoard'
    | 'settingOut'
    | 'sitting'
    | 'sleeping'
    | 'takingAir'
    | 'tendingBar'
    | 'tendingShop';

/** Something done in place, for a while. */
export interface DoTask {
  readonly action: Action;
  readonly facing?: Facing;
  /** What is in their hand meanwhile; absent, nothing. */
  readonly held?: Held;
  readonly kind: 'do';
  /** A sip or a sleep instead of the pose the tile gives. */
  readonly pose?: 'drink' | 'sleep';
  readonly ticks: number;
}

export interface GoTask {
  readonly action: Action;
  /** What is carried there; absent, nothing. */
  readonly held?: Held;
  readonly kind: 'go';
  readonly to: Tile;
}

export type Task = DoTask | GoTask;

/** What someone on the map is doing and means to do next. */
export interface Plan {
  /** The tasks after the one under way. */
  next: Task[];
  /** The tiles still to walk. */
  path: Tile[];
  /** The task under way. */
  task?: Task;
  /** The tick a task done in place ends. */
  until: number;
  /** Ticks spent waiting for the next tile to be free. */
  waited: number;
}

export function emptyPlan(): Plan {
  return { next: [], path: [], until: 0, waited: 0 };
}
