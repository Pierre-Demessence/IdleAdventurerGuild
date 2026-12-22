import type { SimSystem } from '../state.ts';

import { comeInTasks } from '../place/journey.ts';
import { arriveByRoad } from '../place/walking.ts';

/** Ticks between two people stepping onto the road: those who come together file in. */
const ARRIVAL_GAP = 8;

/** Lets the next one on their way in step onto the road: home from a quest, or new to the guild. */
export const letIn: SimSystem = (state) => {
  if (state.tick % ARRIVAL_GAP !== 0)
    return;
  const id = state.arrivals.shift();
  if (id === undefined)
    return;
  arriveByRoad(state, id);
  const tasks = comeInTasks(state, id, state.returnedAt.has(id) ? 'comingHome' : 'arriving');
  const plan = state.plans.get(id)!;
  plan.next = tasks;
  // Already what they are at, before the first step of it.
  plan.task = tasks[0];
};
