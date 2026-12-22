import type { Facing } from './guild-map.ts';

export interface Tile {
  readonly x: number;
  readonly y: number;
}

/** What someone does: the thing they are at, or on their way to. */
export type Action = 'lookingAround' | 'readingBoard' | 'sitting' | 'takingAir';

/** Something done in place, for a while. */
export interface DoTask {
  readonly action: Action;
  readonly facing?: Facing;
  readonly kind: 'do';
  readonly ticks: number;
}

export interface GoTask {
  readonly action: Action;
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
