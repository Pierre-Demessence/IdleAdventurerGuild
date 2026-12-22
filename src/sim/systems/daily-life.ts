/** What people on the map do with their time: chance picks among what is open at the hour. */
import type { EntityId } from '@pierre/ecs/entity-id';

import type { Body } from '../components/body.ts';
import type { Furniture } from '../place/guild-map.ts';
import type { Action, DoTask, Plan, Tile } from '../place/plan.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { clockOf, HOURS_PER_DAY } from '../config.ts';
import { FURNITURE, groundAt, isBlocked, MAP_HEIGHT, MAP_WIDTH } from '../place/guild-map.ts';
import { emptyPlan } from '../place/plan.ts';
import { findRoute, isClaimed, paceOf, placeBody, rest, stepAlong } from '../place/walking.ts';
import { proposeQuest } from './quest-board.ts';

interface Habit {
  readonly action: Action;
  /** The hours it is open: from the first, up to but not including the second. */
  readonly hours: readonly [from: number, until: number];
  readonly spots: readonly Furniture[];
  /** The shortest and longest it lasts. */
  readonly ticks: readonly [min: number, max: number];
  readonly weight: number;
}

const spots = (use: Furniture['use']): Furniture[] => FURNITURE.filter(item => item.use === use);

const READ: Habit = { action: 'readingBoard', hours: [7, 22], spots: spots('boardSpot'), ticks: [40, 90], weight: 1 };
const SIT: Habit = {
  action: 'sitting',
  hours: [0, HOURS_PER_DAY],
  // The tavern's seats are for drinking.
  spots: spots('seat').filter(seat => groundAt(seat.x, seat.y) === 'hall'),
  ticks: [100, 300],
  weight: 2,
};
const AIR: Habit = { action: 'takingAir', hours: [0, HOURS_PER_DAY], spots: spots('airSpot'), ticks: [40, 100], weight: 1 };

const HALL_FLOOR: readonly Tile[] = Array.from({ length: MAP_WIDTH * MAP_HEIGHT }, (_, i) => ({ x: i % MAP_WIDTH, y: Math.floor(i / MAP_WIDTH) }))
  .filter(({ x, y }) => groundAt(x, y) === 'hall' && !isBlocked(x, y));

interface Choice {
  readonly act: DoTask;
  /** Where to do it; absent, where they are. */
  readonly to?: Tile;
}

function choose(state: SimState, ctx: SimContext, id: EntityId): Choice {
  const { hour } = clockOf(state.tick);
  // The wounded sit until they are whole again.
  const habits = state.stores.activity.get(id)?.state === 'resting' ? [SIT] : [READ, SIT, AIR];
  const open = habits
    .filter(({ hours: [from, until] }) => hour >= from && hour < until)
    .map(habit => ({ ...habit, free: habit.spots.filter(spot => !isClaimed(state, spot, id)) }))
    .filter(habit => habit.free.length > 0);
  const habit = pick(open.flatMap(o => Array.from<typeof o>({ length: o.weight }).fill(o)), ctx.rng);
  if (!habit)
    return { act: { action: 'lookingAround', kind: 'do', ticks: 10 + randomInt(20, ctx.rng) } };

  const spot = pick(habit.free, ctx.rng)!;
  const [min, max] = habit.ticks;
  return {
    act: { action: habit.action, facing: spot.facing, kind: 'do', ticks: min + randomInt(max - min, ctx.rng) },
    to: { x: spot.x, y: spot.y },
  };
}

function begin(state: SimState, plan: Plan, body: Body, task: DoTask, ticks: number): void {
  plan.task = task;
  plan.until = state.tick + ticks;
  rest(body, state.tick);
  body.facing = task.facing ?? body.facing;
}

/** Drops what was planned, so that something else is chosen next tick. */
function giveUp(state: SimState, id: EntityId, body: Body): void {
  rest(body, state.tick);
  state.stores.body.set(id, body);
  state.plans.set(id, emptyPlan());
}

function startNextTask(state: SimState, ctx: SimContext, id: EntityId, body: Body, plan: Plan, pace: number): void {
  if (plan.next.length === 0) {
    const { act, to } = choose(state, ctx, id);
    plan.next = to ? [{ action: act.action, kind: 'go', to }, act] : [act];
  }
  const task = plan.next.shift()!;
  if (task.kind === 'do') {
    begin(state, plan, body, task, task.ticks);
    state.stores.body.set(id, body);
    return;
  }
  plan.task = task;
  plan.until = state.tick;
  // Around whoever stands in the way, or through them and wait where there is no other way.
  plan.path = findRoute(state, body, task.to, id, true) ?? findRoute(state, body, task.to) ?? [];
  if (plan.path.length > 0 && !stepAlong(state, id, body, plan, pace))
    giveUp(state, id, body);
}

/** Everyone on the map walks on, carries on with what they are at, or chooses what to do next. */
export const liveAtGuild: SimSystem = (state, ctx) => {
  for (const id of state.roster) {
    const body = state.stores.body.get(id);
    const plan = state.plans.get(id);
    // Away, or in the middle of a step.
    if (!body || !plan || state.tick < body.stepStart + body.stepTicks)
      continue;
    const pace = paceOf(state.stores.identity.get(id)!.archetype);
    if (plan.path.length > 0) {
      if (!stepAlong(state, id, body, plan, pace))
        giveUp(state, id, body);
      continue;
    }
    if (state.tick < plan.until)
      continue;
    if (plan.task?.kind === 'do' && plan.task.action === 'readingBoard') {
      proposeQuest(state, ctx);
      // The reader may have left with the party.
      if (!state.plans.has(id))
        continue;
    }
    startNextTask(state, ctx, id, body, plan, pace);
  }
};

/** Puts one of the first adventurers where they would be had the guild been open a while: in the middle of something. */
export function settle(state: SimState, ctx: SimContext, id: EntityId): void {
  const { act, to } = choose(state, ctx, id);
  placeBody(state, id, to ?? pick(HALL_FLOOR.filter(tile => !isClaimed(state, tile, id)), ctx.rng)!, 'down');
  const body = state.stores.body.get(id)!;
  begin(state, state.plans.get(id)!, body, act, 1 + randomInt(act.ticks, ctx.rng));
}
