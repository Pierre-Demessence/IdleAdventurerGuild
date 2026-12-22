/** What people on the map do with their time: chance picks among what is open at the hour. */
import type { EntityId } from '@pierre/ecs/entity-id';
import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { Furniture } from '../place/guild-map.ts';
import type { Action, Task, Tile } from '../place/plan.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { clockOf, HOURS_PER_DAY, SIP_TICKS } from '../config.ts';
import { FURNITURE, groundAt, isBlocked, MAP_HEIGHT, MAP_WIDTH } from '../place/guild-map.ts';
import { followPlan, isClaimed, paceOf, placeBody, startTask } from '../place/walking.ts';
import { proposeQuest } from './quest-board.ts';
import { isAwaitingDrink, isServed } from './staff.ts';

/** The shortest and longest something lasts. */
type Span = readonly [min: number, max: number];

interface Habit {
  /** The hours it is open: from the first, up to but not including the second. */
  readonly hours: readonly [from: number, until: number];
  /** What doing it now would take, rolled only once it is chosen; nothing when there is no room. */
  readonly offer: (state: SimState, id: EntityId) => ((rng: RandomFn) => Task[]) | undefined;
  readonly weight: number;
}

function spots(use: Furniture['use']): Furniture[] {
  return FURNITURE.filter(item => item.use === use);
}

function free(state: SimState, id: EntityId, among: readonly Furniture[]): Furniture[] {
  return among.filter(spot => !isClaimed(state, spot, id));
}

function tileOf({ x, y }: Furniture): Tile {
  return { x, y };
}

function lasting([min, max]: Span, rng: RandomFn): number {
  return min + randomInt(max - min, rng);
}

/** Going to a free spot and doing one thing there for a while. */
function atSpot(action: Action, hours: Habit['hours'], among: readonly Furniture[], ticks: Span, weight: number): Habit {
  return {
    hours,
    offer: (state, id) => {
      const open = free(state, id, among);
      if (open.length === 0)
        return undefined;
      return (rng) => {
        const spot = pick(open, rng)!;
        return [
          { action, kind: 'go', to: tileOf(spot) },
          { action, facing: spot.facing, kind: 'do', ticks: lasting(ticks, rng) },
        ];
      };
    },
    weight,
  };
}

// The tavern's seats are for drinking.
const TAVERN_SEATS = spots('seat').filter(seat => groundAt(seat.x, seat.y) === 'tavern');
const BAR = spots('barSpot');
const ORDER_TICKS: Span = [20, 30];
/** How long it takes to pick the mug up off the bar. */
const TAKE_TICKS = 5;
/** How long a mug rests on the table between two sips. */
const BETWEEN_SIPS: Span = [15, 45];

/** Ordering at the bar while the keeper is there, carrying the mug to a seat and sipping. */
const DRINK: Habit = {
  hours: [0, HOURS_PER_DAY],
  offer: (state, id) => {
    const keeper = state.staff.get('keeper');
    const counters = free(state, id, BAR);
    const seats = free(state, id, TAVERN_SEATS);
    if (keeper === undefined || !state.stores.body.has(keeper) || counters.length === 0 || seats.length === 0)
      return undefined;
    return (rng) => {
      const counter = tileOf(pick(counters, rng)!);
      const seat = tileOf(pick(seats, rng)!);
      const sips = 3 + randomInt(4, rng);
      return [
        { action: 'ordering', kind: 'go', to: counter },
        { action: 'ordering', facing: 'up', kind: 'do', ticks: lasting(ORDER_TICKS, rng) },
        { action: 'ordering', facing: 'up', held: 'mug', kind: 'do', ticks: TAKE_TICKS },
        { action: 'drinking', held: 'mug', kind: 'go', to: seat },
        ...Array.from({ length: sips }, (): Task[] => [
          { action: 'drinking', held: 'mug', kind: 'do', ticks: lasting(BETWEEN_SIPS, rng) },
          { action: 'drinking', held: 'mug', kind: 'do', pose: 'drink', ticks: SIP_TICKS },
        ]).flat(),
      ];
    };
  },
  weight: 3,
};
const READ = atSpot('readingBoard', [7, 22], spots('boardSpot'), [40, 90], 1);
const SIT = atSpot('sitting', [0, HOURS_PER_DAY], spots('seat').filter(seat => groundAt(seat.x, seat.y) === 'hall'), [100, 300], 2);
const AIR = atSpot('takingAir', [0, HOURS_PER_DAY], spots('airSpot'), [40, 100], 1);

const HALL_FLOOR: readonly Tile[] = Array.from({ length: MAP_WIDTH * MAP_HEIGHT }, (_, i) => ({ x: i % MAP_WIDTH, y: Math.floor(i / MAP_WIDTH) }))
  .filter(({ x, y }) => groundAt(x, y) === 'hall' && !isBlocked(x, y));

/** The tasks of what to do next. */
function choose(state: SimState, ctx: SimContext, id: EntityId): Task[] {
  const { hour } = clockOf(state.tick);
  // The wounded sit until they are whole again.
  const habits = state.stores.activity.get(id)?.state === 'resting' ? [SIT] : [DRINK, READ, SIT, AIR];
  const open = habits
    .filter(({ hours: [from, until] }) => hour >= from && hour < until)
    .flatMap((habit) => {
      const take = habit.offer(state, id);
      return take ? Array.from<typeof take>({ length: habit.weight }).fill(take) : [];
    });
  return pick(open, ctx.rng)?.(ctx.rng) ?? [{ action: 'lookingAround', kind: 'do', ticks: 10 + randomInt(20, ctx.rng) }];
}

/** Everyone on the roster and the map walks on, carries on with what they are at, or chooses what to do next. */
export const liveAtGuild: SimSystem = (state, ctx) => {
  for (const id of state.roster) {
    const body = state.stores.body.get(id);
    const plan = state.plans.get(id);
    // Away.
    if (!body || !plan)
      continue;
    const pace = paceOf(state.stores.identity.get(id)!.archetype);
    if (!followPlan(state, id, body, plan, pace))
      continue;
    // An order is waited for until the keeper is there to take it.
    if (isAwaitingDrink(plan, body) && !isServed(state, body))
      continue;
    if (plan.task?.kind === 'do' && plan.task.action === 'readingBoard') {
      proposeQuest(state, ctx);
      // The reader may have left with the party.
      if (!state.plans.has(id))
        continue;
    }
    if (plan.next.length === 0)
      plan.next = choose(state, ctx, id);
    startTask(state, id, body, plan, plan.next.shift()!, pace);
  }
};

/** Puts one of the first adventurers where they would be had the guild been open a while: in the middle of something. */
export function settle(state: SimState, ctx: SimContext, id: EntityId): void {
  const tasks = choose(state, ctx, id);
  // Where the last walk ends, with what is done there under way.
  const at = tasks.findLastIndex(task => task.kind === 'go');
  const walk = tasks[at];
  const [first, ...next] = tasks.slice(at + 1);
  placeBody(state, id, walk?.kind === 'go' ? walk.to : pick(HALL_FLOOR.filter(tile => !isClaimed(state, tile, id)), ctx.rng)!, 'down');
  const plan = state.plans.get(id)!;
  plan.next = next;
  if (first?.kind === 'do')
    startTask(state, id, state.stores.body.get(id)!, plan, { ...first, ticks: 1 + randomInt(first.ticks, ctx.rng) }, paceOf(state.stores.identity.get(id)!.archetype));
}
