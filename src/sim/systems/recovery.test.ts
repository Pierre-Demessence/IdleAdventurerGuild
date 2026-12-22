import type { Tile } from '../place/plan.ts';
import type { SimContext } from '../state.ts';

import { makeSeededRng } from '@pierre/ecs/modules/rng';
import { describe, expect, it } from 'vitest';

import { Chronicle } from '../chronicle.ts';
import { SimConfig, TICKS_PER_HOUR } from '../config.ts';
import { setActivity } from '../creature.ts';
import { placeBody } from '../place/walking.ts';
import { createSimState } from '../state.ts';
import { restAdventurers } from './recovery.ts';
import { spawnAdventurer } from './recruitment.ts';

/** How much an hour of rest heals a wounded adventurer lying or standing somewhere. */
function healedIn(where: (bed: Tile, another: Tile) => Tile, pose: 'sleep' | 'stand'): number {
  const state = createSimState();
  const ctx: SimContext = { chronicle: new Chronicle(), config: SimConfig, rng: makeSeededRng(1) };
  const [id, other] = [spawnAdventurer(state, ctx), spawnAdventurer(state, ctx)];
  setActivity(state, id, 'resting');
  state.stores.vitals.get(id)!.hp = 1;
  placeBody(state, id, where(state.nights.get(id)!.bed, state.nights.get(other)!.bed), 'down');
  state.stores.body.get(id)!.pose = pose;

  for (state.tick = 1; state.tick <= TICKS_PER_HOUR; state.tick++)
    restAdventurers(state, ctx);
  return state.stores.vitals.get(id)!.hp - 1;
}

describe('resting', () => {
  it('heals someone lying in their own bed', () => {
    expect(healedIn(bed => bed, 'sleep')).toBe(SimConfig.restHealPerHour);
  });

  it('heals nobody who is only beside their bed, standing on it or in another one', () => {
    expect(healedIn(({ x, y }) => ({ x: x + 1, y }), 'stand')).toBe(0);
    expect(healedIn(bed => bed, 'stand')).toBe(0);
    expect(healedIn((_, another) => another, 'sleep')).toBe(0);
  });
});
