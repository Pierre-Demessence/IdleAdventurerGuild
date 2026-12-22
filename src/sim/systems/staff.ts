/**
 * Those who work at the guild, each with a short routine of their own behind a counter:
 * the tavern keeper and the shopkeeper. They come in by the road and leave by it.
 */
import type { EntityId } from '@pierre/ecs/entity-id';
import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { StaffRole } from '../character/staff.ts';
import type { Body } from '../components/body.ts';
import type { Facing, Furniture, Ground } from '../place/guild-map.ts';
import type { Action, Plan, Task } from '../place/plan.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { clockOf } from '../config.ts';
import { FURNITURE, groundAt } from '../place/guild-map.ts';
import { arriveByRoad, followPlan, isClaimed, leaveMap, paceOf, placeBody, startTask } from '../place/walking.ts';

/** The hours they are at work: from the first, up to but not including the second. */
const FROM = 7;
const UNTIL = 23;

interface Job {
  readonly action: Action;
  /** Whether someone is at the counter to be seen to. */
  readonly awaits: (plan: Plan, body: Body) => boolean;
  /** Where they stand, behind their counter. */
  readonly posts: readonly Furniture[];
}

function postsIn(ground: Ground): Furniture[] {
  return FURNITURE.filter(item => item.use === 'serveSpot' && groundAt(item.x, item.y) === ground);
}

/** Whether someone is at the bar with no mug yet. */
export function isAwaitingDrink(plan: Plan, body: Body): boolean {
  return plan.task?.kind === 'do' && plan.task.action === 'ordering' && body.held === 'nothing';
}

/** Whether someone is looking over what the shop sells. */
export function isBrowsing(plan: Plan): boolean {
  return plan.task?.kind === 'do' && plan.task.action === 'browsing';
}

const JOBS: Readonly<Record<StaffRole, Job>> = {
  keeper: { action: 'tendingBar', awaits: isAwaitingDrink, posts: postsIn('tavern') },
  shopkeeper: { action: 'tendingShop', awaits: isBrowsing, posts: postsIn('shop') },
};

const EXITS = FURNITURE.filter(item => item.use === 'exit');
/** How long they stay across the counter from a customer. */
const SERVE_TICKS = 12;

export function isOnShift(tick: number): boolean {
  const { hour } = clockOf(tick);
  return hour >= FROM && hour < UNTIL;
}

/** Whether one of the staff is behind their counter, in their hours. */
export function isAtWork(state: SimState, role: StaffRole): boolean {
  const id = state.staff.get(role);
  const body = id === undefined ? undefined : state.stores.body.get(id);
  return !!body && isOnShift(state.tick) && JOBS[role].posts.some(post => post.x === body.x && post.y === body.y);
}

/** To a spot behind the counter, and a while there. */
function tend({ action }: Job, x: number, y: number, facing: Facing, ticks: number): Task[] {
  return [{ action, kind: 'go', to: { x, y } }, { action, facing, kind: 'do', ticks }];
}

function serve(job: Job, x: number): Task[] {
  return tend(job, x, job.posts[0]!.y, 'down', SERVE_TICKS);
}

/** Somewhere behind the counter, most often looking out over the room. */
function potter(job: Job, rng: RandomFn): Task[] {
  const { x, y } = pick(job.posts, rng)!;
  return tend(job, x, y, rng() < 0.6 ? 'down' : 'up', 10 + randomInt(30, rng));
}

/** Out by the road, on an exit nobody else is making for. */
function goHome(state: SimState, id: EntityId): Task[] {
  const { x, y } = EXITS.find(exit => !isClaimed(state, exit, id)) ?? EXITS[0]!;
  return [{ action: 'goingHome', kind: 'go', to: { x, y } }];
}

/** Whether the keeper stands across the bar from a customer. */
export function isServed(state: SimState, customer: Body): boolean {
  const id = state.staff.get('keeper');
  const keeper = id === undefined ? undefined : state.stores.body.get(id);
  return !!keeper && keeper.x === customer.x && keeper.pose === 'stand' && keeper.facing === 'down';
}

/** The first to wait at a counter, in the order they joined. */
function waiting(state: SimState, { awaits }: Job): Body | undefined {
  for (const id of state.roster) {
    const body = state.stores.body.get(id);
    const plan = state.plans.get(id);
    if (body && plan && awaits(plan, body))
      return body;
  }
  return undefined;
}

/** Whether a plan ends with standing at `x`, looking over the counter. */
function isBoundFor(plan: Plan, body: Body, x: number): boolean {
  const end = plan.path.at(-1) ?? body;
  const then = plan.next.find(task => task.kind === 'do') ?? plan.task;
  return end.x === x && then?.kind === 'do' && then.facing === 'down';
}

/** Puts the staff behind their counters, already at work: the guild opens in their hours. */
export function openGuild(state: SimState, ctx: SimContext): void {
  for (const role of ['keeper', 'shopkeeper'] as const) {
    const job = JOBS[role];
    const id = state.world.createEntity();
    state.staff.set(role, id);
    placeBody(state, id, pick(job.posts, ctx.rng)!, 'down');
    const work: Task = { action: job.action, kind: 'do', ticks: 1 + randomInt(30, ctx.rng) };
    startTask(state, id, state.stores.body.get(id)!, state.plans.get(id)!, work, paceOf(role));
  }
}

/** One of the staff serves whoever waits, otherwise potters, and goes home for the night. */
function keepHours(state: SimState, ctx: SimContext, role: StaffRole, id: EntityId): void {
  const onShift = isOnShift(state.tick);
  if (!state.stores.body.has(id)) {
    if (!onShift)
      return;
    arriveByRoad(state, id);
  }
  const job = JOBS[role];
  const body = state.stores.body.get(id)!;
  const plan = state.plans.get(id)!;
  const pace = paceOf(role);
  const customer = onShift ? waiting(state, job) : undefined;
  const closing = !onShift && plan.task?.action !== 'goingHome';
  // Closing time or a customer comes first: they leave what they were at, once their step is over.
  if ((closing || (customer && !isBoundFor(plan, body, customer.x))) && state.tick >= body.stepStart + body.stepTicks) {
    plan.path = [];
    plan.next = customer ? serve(job, customer.x) : goHome(state, id);
    plan.until = state.tick;
  }
  if (!followPlan(state, id, body, plan, pace))
    return;
  if (!onShift && plan.task?.action === 'goingHome' && EXITS.some(exit => exit.x === body.x && exit.y === body.y)) {
    leaveMap(state, id);
    return;
  }
  if (plan.next.length === 0)
    plan.next = !onShift ? goHome(state, id) : customer ? serve(job, customer.x) : potter(job, ctx.rng);
  startTask(state, id, body, plan, plan.next.shift()!, pace);
}

export const tendCounters: SimSystem = (state, ctx) => {
  for (const [role, id] of state.staff) keepHours(state, ctx, role, id);
};
