import type { SimSystem } from '../state.ts';
import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { SimConfig } from '../config.ts';
import { grantXp } from '../creature.ts';

/** One random idle adventurer may train for a little XP each tick. */
export const trainIdle: SimSystem = (state, ctx) => {
  const idle = state.roster.filter(id => state.stores.activity.get(id)?.state === 'idle');
  const id = pick(idle, ctx.rng);
  if (id === undefined || ctx.rng() >= SimConfig.idleTrainChance)
    return;
  grantXp(state, ctx, id, 3 + randomInt(4, ctx.rng));
};
