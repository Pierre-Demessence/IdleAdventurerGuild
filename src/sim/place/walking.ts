/**
 * The grid people walk on: who stands or is headed where, the way from a tile to
 * another, and the steps along it. A tile holds one person.
 */
import type { EntityId } from '@pierre/ecs/entity-id';

import type { Archetype } from '../character/archetypes.ts';
import type { StaffRole } from '../character/staff.ts';
import type { Body, Pose } from '../components/body.ts';
import type { SimState } from '../state.ts';
import type { Facing, Ground } from './guild-map.ts';
import type { Plan, Task, Tile } from './plan.ts';

import { findPath } from '@pierre/ecs/modules/pathfinding';

import { FURNITURE, groundAt, isBlocked, MAP_HEIGHT, MAP_WIDTH } from './guild-map.ts';
import { emptyPlan } from './plan.ts';

/** Ticks someone waits for a tile to clear before going around it. */
const PATIENCE = 3;
/** Ticks someone waits for a tile to clear before giving up. */
const GIVE_UP = 25;
/** How much longer a step takes on a diagonal. */
const DIAGONAL = 1.4;
/** How many more steps a way around people may take before waiting for them beats it. */
const DETOUR = 6;
/** The ground under the open sky. */
const OUTSIDE: ReadonlySet<Ground | undefined> = new Set<Ground>(['door', 'grass', 'path']);

/** Ticks to cross one tile: rangers and rogues are quicker. */
const PACE: Readonly<Record<Archetype | StaffRole, number>> = { cleric: 4, keeper: 4, mage: 4, ranger: 3, rogue: 3, shopkeeper: 4, warrior: 4 };

const STEPS: readonly (readonly [number, number])[] = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

const keyOf = ({ x, y }: Tile): number => y * MAP_WIDTH + x;
const sameTile = (a: Tile, b: Tile): boolean => a.x === b.x && a.y === b.y;
const isOutside = ({ x, y }: Tile): boolean => OUTSIDE.has(groundAt(x, y));

const SEATS: ReadonlyMap<number, Facing> = new Map(
  FURNITURE.filter(item => item.use === 'seat').map(item => [keyOf(item), item.facing ?? 'down']),
);

/** The road, the edge of the map first: where whoever comes in appears. */
const ROAD: readonly Tile[] = Array.from({ length: MAP_WIDTH }, (_, i) => MAP_WIDTH - 1 - i)
  .flatMap(x => Array.from({ length: MAP_HEIGHT }, (_, y) => ({ x, y })))
  .filter(({ x, y }) => groundAt(x, y) === 'path');

export function paceOf(who: Archetype | StaffRole): number {
  return PACE[who];
}

function takenTiles(state: SimState, self?: EntityId): Set<number> {
  const taken = new Set<number>();
  for (const [id, body] of state.stores.body) {
    if (id !== self)
      taken.add(keyOf(body));
  }
  return taken;
}

function isTaken(state: SimState, tile: Tile, self: EntityId): boolean {
  for (const [id, body] of state.stores.body) {
    if (id !== self && sameTile(body, tile))
      return true;
  }
  return false;
}

/** Whether someone other than `self` stands on a tile or is on their way to it. */
export function isClaimed(state: SimState, tile: Tile, self: EntityId): boolean {
  if (isTaken(state, tile, self))
    return true;
  for (const [id, plan] of state.plans) {
    if (id === self)
      continue;
    const headedTo = plan.path.at(-1);
    if ((headedTo && sameTile(headedTo, tile)) || plan.next.some(task => task.kind === 'go' && sameTile(task.to, tile)))
      return true;
  }
  return false;
}

/**
 * The tiles to walk from one tile to another, in eight directions and never
 * cutting a corner. Only its last tile may be one that blocks, such as a seat,
 * and between two places outside it never goes back indoors. With `around`, the
 * way also keeps off the tiles others stand on, unless that takes so much longer
 * that there is none worth taking.
 */
export function findRoute(state: SimState, from: Tile, to: Tile, self?: EntityId, around = false): Tile[] | null {
  const outside = isOutside(from) && isOutside(to);
  const search = (taken?: ReadonlySet<number>): Tile[] | null => findPath({
    from,
    neighbors: (x, y) => STEPS.flatMap(([dx, dy]) =>
      (dx && dy && (isBlocked(x + dx, y) || isBlocked(x, y + dy)) ? [] : [{ x: x + dx, y: y + dy }])),
    to,
    traversable: (x, y) => (x === to.x && y === to.y)
      || (!isBlocked(x, y) && !taken?.has(y * MAP_WIDTH + x) && (!outside || isOutside({ x, y }))),
  });
  const direct = search();
  if (!around || !direct)
    return direct;
  const route = search(takenTiles(state, self));
  return route && route.length <= direct.length + DETOUR ? route : null;
}

function setPose(body: Body, pose: Pose, tick: number): void {
  if (body.pose === pose)
    return;
  body.pose = pose;
  body.poseSince = tick;
}

/** Stops walking: sitting on a seat, standing anywhere else. */
export function rest(body: Body, tick: number): void {
  const seat = SEATS.get(keyOf(body));
  setPose(body, seat ? 'sit' : 'stand', tick);
  if (seat)
    body.facing = seat;
}

function facingTo(dx: number, dy: number): Facing {
  if (Math.abs(dx) >= Math.abs(dy))
    return dx > 0 ? 'right' : 'left';
  return dy > 0 ? 'down' : 'up';
}

/** Moves onto the next tile of a plan's path. */
function step(state: SimState, id: EntityId, body: Body, plan: Plan, pace: number): void {
  const next = plan.path.shift()!;
  plan.waited = 0;
  const [dx, dy] = [next.x - body.x, next.y - body.y];
  body.facing = facingTo(dx, dy);
  body.fromX = body.x;
  body.fromY = body.y;
  body.x = next.x;
  body.y = next.y;
  body.stepStart = state.tick;
  body.stepTicks = dx && dy ? Math.round(pace * DIAGONAL) : pace;
  setPose(body, 'walk', state.tick);
  state.stores.body.set(id, body);
}

/** The pace of someone on the map: from their job for the staff, their class otherwise. */
function paceOn(state: SimState, id: EntityId): number {
  const role = [...state.staff].find(([, staff]) => staff === id)?.[0];
  return paceOf(role ?? state.stores.identity.get(id)!.archetype);
}

/**
 * Two who wait for each other's tile change places at once, or a doorway one tile
 * wide would hold them both for good.
 */
function squeezePast(state: SimState, id: EntityId, body: Body, plan: Plan, pace: number): boolean {
  for (const [other, theirs] of state.stores.body) {
    if (other === id || !sameTile(theirs, plan.path[0]!))
      continue;
    const their = state.plans.get(other);
    const wanted = their?.path[0];
    if (!their || !wanted || !sameTile(wanted, body) || state.tick < theirs.stepStart + theirs.stepTicks)
      return false;
    step(state, other, theirs, their, paceOn(state, other));
    step(state, id, body, plan, pace);
    return true;
  }
  return false;
}

/**
 * Takes the next tile of a plan's path if nobody is on it; otherwise waits, then
 * goes around, or past someone headed the other way. False once the wait is too
 * long: time to choose something else.
 */
export function stepAlong(state: SimState, id: EntityId, body: Body, plan: Plan, pace: number): boolean {
  if (!isTaken(state, plan.path[0]!, id)) {
    step(state, id, body, plan, pace);
    return true;
  }
  // Only once going around has been tried.
  if (plan.waited > PATIENCE && squeezePast(state, id, body, plan, pace))
    return true;
  rest(body, state.tick);
  state.stores.body.set(id, body);
  plan.waited++;
  if (plan.waited === PATIENCE + 1)
    plan.path = findRoute(state, body, plan.path.at(-1)!, id, true) ?? plan.path;
  return plan.waited <= GIVE_UP;
}

/** Drops what was planned, so that something else is chosen next tick. */
function giveUp(state: SimState, id: EntityId, body: Body): void {
  body.held = 'nothing';
  rest(body, state.tick);
  state.stores.body.set(id, body);
  state.plans.set(id, emptyPlan());
}

/**
 * Breaks off what someone is at, hands empty, for `task` if there is one. What
 * comes next starts once the step under way is over.
 */
export function interrupt(state: SimState, id: EntityId, task?: Task): void {
  const body = state.stores.body.get(id)!;
  body.held = 'nothing';
  state.stores.body.set(id, body);
  // In place: whoever is moving everyone on may hold the plan.
  Object.assign(state.plans.get(id)!, emptyPlan(), { task });
}

/** Moves a plan on by a tick. True once what was under way is over and the next task can start. */
export function followPlan(state: SimState, id: EntityId, body: Body, plan: Plan, pace: number): boolean {
  // In the middle of a step.
  if (state.tick < body.stepStart + body.stepTicks)
    return false;
  if (plan.path.length > 0) {
    if (!stepAlong(state, id, body, plan, pace))
      giveUp(state, id, body);
    return false;
  }
  return state.tick >= plan.until;
}

/** Takes up a task: in place it starts at once, and a way to go starts with its first step. */
export function startTask(state: SimState, id: EntityId, body: Body, plan: Plan, task: Task, pace: number): void {
  plan.task = task;
  body.held = task.held ?? 'nothing';
  if (task.kind === 'do') {
    plan.until = state.tick + task.ticks;
    rest(body, state.tick);
    if (task.pose)
      setPose(body, task.pose, state.tick);
    body.facing = task.facing ?? body.facing;
    state.stores.body.set(id, body);
    return;
  }
  plan.until = state.tick;
  // Around whoever stands in the way, or through them and wait where there is no other way.
  plan.path = findRoute(state, body, task.to, id, true) ?? findRoute(state, body, task.to) ?? [];
  state.stores.body.set(id, body);
  if (plan.path.length > 0 && !stepAlong(state, id, body, plan, pace))
    giveUp(state, id, body);
}

/** Puts someone on a tile of the map, with nothing planned. */
export function placeBody(state: SimState, id: EntityId, { x, y }: Tile, facing: Facing): void {
  state.stores.body.set(id, { boughtAt: 0, facing, fromX: x, fromY: y, held: 'nothing', pose: 'stand', poseSince: state.tick, stepStart: state.tick, stepTicks: 0, x, y });
  state.plans.set(id, emptyPlan());
}

/** Comes in from the edge of the map, onto the nearest free tile of the road. */
export function arriveByRoad(state: SimState, id: EntityId): void {
  const taken = takenTiles(state);
  // The road has far more tiles than the guild has people.
  placeBody(state, id, ROAD.find(tile => !taken.has(keyOf(tile)))!, 'left');
}

export function leaveMap(state: SimState, id: EntityId): void {
  state.stores.body.delete(id);
  state.plans.delete(id);
}
