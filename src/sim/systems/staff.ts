/** Those who work at the guild, each with a short routine of their own: the tavern keeper. */
import type { RandomFn } from '@pierre/ecs/modules/rng';

import type { Body } from '../components/body.ts';
import type { Facing } from '../place/guild-map.ts';
import type { Plan, Task } from '../place/plan.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { FURNITURE } from '../place/guild-map.ts';
import { followPlan, paceOf, placeBody, startTask } from '../place/walking.ts';

const BEHIND_BAR = FURNITURE.filter(item => item.use === 'serveSpot');
/** How long the keeper stays across the bar from someone ordering. */
const SERVE_TICKS = 12;

/** To a spot behind the bar, and a while there. */
function tend(x: number, y: number, facing: Facing, ticks: number): Task[] {
  return [{ action: 'tendingBar', kind: 'go', to: { x, y } }, { action: 'tendingBar', facing, kind: 'do', ticks }];
}

function serve(x: number): Task[] {
  return tend(x, BEHIND_BAR[0]!.y, 'down', SERVE_TICKS);
}

/** Somewhere behind the bar, most often looking out over the room. */
function potter(rng: RandomFn): Task[] {
  const { x, y } = pick(BEHIND_BAR, rng)!;
  return tend(x, y, rng() < 0.6 ? 'down' : 'up', 10 + randomInt(30, rng));
}

/** Whether someone is at the bar with no mug yet. */
export function isAwaitingDrink(plan: Plan, body: Body): boolean {
  return plan.task?.kind === 'do' && plan.task.action === 'ordering' && body.held === 'nothing';
}

/** Whether the keeper stands across the bar from a customer. */
export function isServed(state: SimState, customer: Body): boolean {
  const id = state.staff.get('keeper');
  const keeper = id === undefined ? undefined : state.stores.body.get(id);
  return !!keeper && keeper.x === customer.x && keeper.pose === 'stand' && keeper.facing === 'down';
}

/** The first to wait at the bar, in the order they joined. */
function waiting(state: SimState): Body | undefined {
  for (const id of state.roster) {
    const body = state.stores.body.get(id);
    const plan = state.plans.get(id);
    if (body && plan && isAwaitingDrink(plan, body))
      return body;
  }
  return undefined;
}

/** Whether a plan ends with standing at `x`, looking over the bar. */
function isBoundFor(plan: Plan, body: Body, x: number): boolean {
  const end = plan.path.at(-1) ?? body;
  const then = plan.next.find(task => task.kind === 'do') ?? plan.task;
  return end.x === x && then?.kind === 'do' && then.facing === 'down';
}

/** Puts the keeper behind the bar, already at work. */
export function openBar(state: SimState, ctx: SimContext): void {
  const id = state.world.createEntity();
  state.staff.set('keeper', id);
  placeBody(state, id, pick(BEHIND_BAR, ctx.rng)!, 'down');
  const work: Task = { action: 'tendingBar', kind: 'do', ticks: 1 + randomInt(30, ctx.rng) };
  startTask(state, id, state.stores.body.get(id)!, state.plans.get(id)!, work, paceOf('keeper'));
}

/** The keeper serves whoever waits at the bar, and otherwise potters behind it. */
export const tendBar: SimSystem = (state, ctx) => {
  const id = state.staff.get('keeper');
  if (id === undefined)
    return;
  const body = state.stores.body.get(id)!;
  const plan = state.plans.get(id)!;
  const pace = paceOf('keeper');
  const customer = waiting(state);
  // Whoever waits comes first: she leaves what she was at, once her step is over.
  if (customer && !isBoundFor(plan, body, customer.x) && state.tick >= body.stepStart + body.stepTicks) {
    plan.path = [];
    plan.next = serve(customer.x);
    plan.until = state.tick;
  }
  if (!followPlan(state, id, body, plan, pace))
    return;
  if (plan.next.length === 0)
    plan.next = customer ? serve(customer.x) : potter(ctx.rng);
  startTask(state, id, body, plan, plan.next.shift()!, pace);
};
