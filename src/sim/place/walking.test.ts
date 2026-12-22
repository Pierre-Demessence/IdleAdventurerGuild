import type { EntityId } from '@pierre/ecs/entity-id';

import type { SimState } from '../state.ts';
import type { Plan, Tile } from './plan.ts';

import { describe, expect, it } from 'vitest';

import { createSimState } from '../state.ts';
import { FURNITURE } from './guild-map.ts';
import { emptyPlan } from './plan.ts';
import { findRoute, paceOf, placeBody, stepAlong } from './walking.ts';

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

  it('never go back indoors between two places outside', () => {
    const state = createSimState();
    // Across everything south of the buildings: the only way around is through them.
    for (const y of [18, 19, 20, 21])
      put(state, { x: 30, y });

    expect(findRoute(state, { x: 21, y: 17 }, { x: 45, y: 19 }, undefined, true)).toBeNull();
    expect(findRoute(state, { x: 21, y: 17 }, { x: 45, y: 19 })).not.toBeNull();
  });

  it('wait for people rather than take a far longer way around them', () => {
    const state = createSimState();
    // Everyone beside the hall door on the inside: the way around is by the tavern door.
    for (const [x, y] of [[20, 16], [21, 16], [22, 16], [22, 17]] as const)
      put(state, { x, y });

    expect(findRoute(state, { x: 23, y: 15 }, { x: 21, y: 17 }, undefined, true)).toBeNull();
    expect(findRoute(state, { x: 23, y: 15 }, { x: 21, y: 17 })).not.toBeNull();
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

  // Each way round, since only one of the two asks to pass.
  it.each([
    ['ranger', 'keeper'],
    ['keeper', 'ranger'],
  ] as const)('lets a %s and a %s who meet head on in a doorway get past, each at their own pace', (first, second) => {
    const state = createSimState();
    // The dormitory's door is one tile wide, at (15, 14): no way around.
    const [out, into] = [put(state, { x: 14, y: 14 }), put(state, { x: 15, y: 14 })];
    for (const [id, who] of [[out, first], [into, second]] as const) {
      if (who === 'keeper')
        state.staff.set(who, id);
      else
        state.stores.identity.set(id, { archetype: who, look: 0, name: who });
    }
    const walkers: [EntityId, Plan, number][] = [
      [out, { ...emptyPlan(), path: [{ x: 15, y: 14 }, { x: 16, y: 14 }] }, paceOf(first)],
      [into, { ...emptyPlan(), path: [{ x: 14, y: 14 }, { x: 13, y: 14 }] }, paceOf(second)],
    ];
    for (const [id, plan] of walkers)
      state.plans.set(id, plan);
    /** How long each one's first step takes: the one that gets them past. */
    const past = new Map<EntityId, number>();

    for (state.tick = 1; state.tick <= 30; state.tick++) {
      for (const [id, plan, pace] of walkers) {
        const body = state.stores.body.get(id)!;
        if (plan.path.length > 0 && state.tick >= body.stepStart + body.stepTicks)
          stepAlong(state, id, body, plan, pace);
        const [a, b] = [state.stores.body.get(out)!, state.stores.body.get(into)!];
        expect(`${a.x},${a.y}`).not.toBe(`${b.x},${b.y}`);
        for (const [walker] of walkers) {
          const { stepTicks } = state.stores.body.get(walker)!;
          if (stepTicks > 0 && !past.has(walker))
            past.set(walker, stepTicks);
        }
      }
    }

    expect([past.get(out), past.get(into)]).toEqual([paceOf(first), paceOf(second)]);
    expect(state.stores.body.get(out)).toMatchObject({ x: 16, y: 14 });
    expect(state.stores.body.get(into)).toMatchObject({ x: 13, y: 14 });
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
