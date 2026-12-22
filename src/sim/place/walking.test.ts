import type { EntityId } from '@pierre/ecs/entity-id';

import type { SimState } from '../state.ts';
import type { Plan, Tile } from './plan.ts';

import { describe, expect, it } from 'vitest';

import { createSimState } from '../state.ts';
import { FURNITURE } from './guild-map.ts';
import { emptyPlan } from './plan.ts';
import { findRoute, placeBody, stepAlong } from './walking.ts';

function put(state: SimState, tile: Tile): EntityId {
  const id = state.world.createEntity();
  placeBody(state, id, tile, 'down');
  return id;
}

/** Ticks a walker along a path until they arrive or give up. */
function walk(state: SimState, id: EntityId, plan: Plan): { gaveUp: boolean; tiles: string[]; waits: number } {
  const tiles: string[] = [];
  let waits = 0;
  while (plan.path.length > 0) {
    state.tick++;
    const body = state.stores.body.get(id)!;
    if (state.tick < body.stepStart + body.stepTicks)
      continue;
    const before = plan.path.length;
    if (!stepAlong(state, id, body, plan, 4))
      return { gaveUp: true, tiles, waits };
    if (body.pose === 'walk' && plan.path.length < before)
      tiles.push(`${body.x},${body.y}`);
    else
      waits++;
  }
  return { gaveUp: false, tiles, waits };
}

describe('routes', () => {
  it('reach every seat and spot from the road', () => {
    const state = createSimState();
    const targets = FURNITURE.filter(item => item.use && !['bed', 'exit'].includes(item.use));
    const unreached = targets.filter(target => !findRoute(state, { x: 45, y: 19 }, target));

    expect(targets.length).toBeGreaterThan(0);
    expect(unreached).toEqual([]);
  });

  it('go around a table without cutting its corners', () => {
    // From the chair left of the table at (17, 12) to the floor right of it.
    const route = findRoute(createSimState(), { x: 16, y: 12 }, { x: 20, y: 12 })!;

    // Diagonally past a corner of the table or of a chair would be shorter.
    expect(route.map(({ x, y }) => `${x},${y}`)).not.toContain('17,13');
    expect(route.at(-1)).toEqual({ x: 20, y: 12 });
    expect(route.length).toBeGreaterThan(4);
  });
});

describe('walking', () => {
  it('waits for someone in the way, then goes around', () => {
    const state = createSimState();
    const walker = put(state, { x: 18, y: 8 });
    put(state, { x: 20, y: 8 });
    const plan: Plan = { ...emptyPlan(), path: [{ x: 19, y: 8 }, { x: 20, y: 8 }, { x: 21, y: 8 }] };

    const { gaveUp, tiles, waits } = walk(state, walker, plan);

    expect(gaveUp).toBe(false);
    expect(waits).toBeGreaterThan(0);
    expect(tiles.at(-1)).toBe('21,8');
    expect(tiles).not.toContain('20,8');
  });

  it('gives up when the way stays taken', () => {
    const state = createSimState();
    const walker = put(state, { x: 18, y: 8 });
    put(state, { x: 19, y: 8 });
    const plan: Plan = { ...emptyPlan(), path: [{ x: 19, y: 8 }] };

    const { gaveUp, tiles, waits } = walk(state, walker, plan);

    expect(gaveUp).toBe(true);
    expect(tiles).toEqual([]);
    expect(waits).toBeGreaterThan(3);
    expect(state.stores.body.get(walker)).toMatchObject({ pose: 'stand', x: 18, y: 8 });
  });

  it('takes longer over a diagonal step', () => {
    const state = createSimState();
    const walker = put(state, { x: 18, y: 8 });
    const body = state.stores.body.get(walker)!;

    stepAlong(state, walker, body, { ...emptyPlan(), path: [{ x: 19, y: 8 }] }, 4);
    expect(body).toMatchObject({ facing: 'right', stepTicks: 4 });
    stepAlong(state, walker, body, { ...emptyPlan(), path: [{ x: 20, y: 9 }] }, 4);
    expect(body).toMatchObject({ fromX: 19, fromY: 8, stepTicks: 6, x: 20, y: 9 });
  });
});
