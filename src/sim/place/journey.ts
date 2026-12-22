/**
 * The walks of going on a quest and coming back: to the meeting place, out by the
 * hall door to the edge of the map, and in again the same way.
 */
import type { EntityId } from '@pierre/ecs/entity-id';

import type { Body } from '../components/body.ts';
import type { SimState } from '../state.ts';
import type { Furniture } from './guild-map.ts';
import type { Action, Task, Tile } from './plan.ts';

import { FURNITURE, groundAt, MAP_HEIGHT, MAP_WIDTH } from './guild-map.ts';
import { isClaimed } from './walking.ts';

/** Where the road leaves the map. */
export const EXITS: readonly Furniture[] = FURNITURE.filter(item => item.use === 'exit');

/** Where a called party waits for each other: a place each for the largest one. */
const MEETING = FURNITURE.filter(item => item.use === 'meetingSpot');

/** The hall's way outside: the door with the hall to its north. */
const HALL_DOOR: readonly Tile[] = Array.from({ length: MAP_WIDTH * MAP_HEIGHT }, (_, i) => ({ x: i % MAP_WIDTH, y: Math.floor(i / MAP_WIDTH) }))
  .filter(({ x, y }) => groundAt(x, y) === 'door' && groundAt(x, y - 1) === 'hall');

export function isExit({ x, y }: Tile): boolean {
  return EXITS.some(exit => exit.x === x && exit.y === y);
}

/** To one's place in a gathering party, and a wait there. */
export function joinTasks(place: number): Task[] {
  const { facing, x, y } = MEETING[place]!;
  return [
    { action: 'joiningParty', kind: 'go', to: { x, y } },
    { action: 'joiningParty', facing, kind: 'do', ticks: 1 },
  ];
}

/** How long someone has stood at their place in the party, or nothing while they are not there. */
export function waitedAt({ pose, poseSince, stepStart, stepTicks, x, y }: Body, place: number, tick: number): number | undefined {
  const spot = MEETING[place]!;
  const there = x === spot.x && y === spot.y && pose === 'stand' && tick >= stepStart + stepTicks;
  return there ? tick - poseSince : undefined;
}

/** Out by the hall door, for whoever is still indoors, and along the road off the map. */
export function setOutTasks(from: Tile, place: number): Task[] {
  const door = HALL_DOOR[place % HALL_DOOR.length]!;
  const exit = EXITS[place % EXITS.length]!;
  const stops: Tile[] = from.y < door.y ? [door, exit] : [exit];
  return stops.map(({ x, y }): Task => ({ action: 'settingOut', kind: 'go', to: { x, y } }));
}

/** From the road in by the hall door. */
export function comeInTasks(state: SimState, id: EntityId, action: Action): Task[] {
  const door = HALL_DOOR.find(tile => !isClaimed(state, tile, id)) ?? HALL_DOOR[0]!;
  return [door, { x: door.x, y: door.y - 1 }].map((to): Task => ({ action, kind: 'go', to }));
}
