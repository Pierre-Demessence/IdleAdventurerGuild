import type { SimSystem } from '../state.ts';

import { dueThisTick } from '../config.ts';
import { setActivity } from '../creature.ts';
import { isInOwnBed } from './daily-life.ts';

/** Resting adventurers heal as the hours pass in their own bed, and go idle once whole. */
export const restAdventurers: SimSystem = (state, ctx) => {
  const heal = dueThisTick(ctx.config.restHealPerHour, state.tick);
  for (const id of state.roster) {
    if (state.stores.activity.get(id)?.state !== 'resting' || !isInOwnBed(state, id))
      continue;
    const vitals = state.stores.vitals.get(id);
    if (!vitals)
      continue;
    vitals.hp = Math.min(vitals.maxHp, vitals.hp + heal);
    state.stores.vitals.set(id, vitals);
    if (vitals.hp >= vitals.maxHp) {
      setActivity(state, id, 'idle');
      const identity = state.stores.identity.get(id);
      if (identity)
        ctx.chronicle.record(state.tick, { type: 'adventurerRecovered', adventurer: id, name: identity.name });
    }
  }
};
