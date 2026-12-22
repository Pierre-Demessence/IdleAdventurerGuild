import type { SimSystem } from '../state.ts';
import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { TICKS_PER_HOUR } from '../config.ts';
import { grantXp } from '../creature.ts';

/** Now and then one random idle adventurer trains for a little XP. */
export const trainIdle: SimSystem = (state, ctx) => {
  const idle = state.roster.filter(id => state.stores.activity.get(id)?.state === 'idle');
  const id = pick(idle, ctx.rng);
  if (id === undefined || ctx.rng() >= ctx.config.idleTrainChancePerHour / TICKS_PER_HOUR)
    return;
  grantXp(state, ctx, id, 3 + randomInt(4, ctx.rng));
};
