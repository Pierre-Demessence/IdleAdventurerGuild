import type { EntityId } from '@pierre/ecs/entity-id';

import type { SimContext, SimState } from '../state.ts';

import { makeSeededRng } from '@pierre/ecs/modules/rng';
import { describe, expect, it } from 'vitest';

import { Chronicle } from '../chronicle.ts';
import { SimConfig, TICKS_PER_HOUR } from '../config.ts';
import { addGold, creature } from '../creature.ts';
import { FURNITURE } from '../place/guild-map.ts';
import { leaveMap, placeBody, startTask } from '../place/walking.ts';
import { createSimState } from '../state.ts';
import { liveAtGuild } from './daily-life.ts';
import { spawnAdventurer } from './recruitment.ts';
import { openGuild } from './staff.ts';

/** How long the browsing below lasts. */
const LOOK = 20;

/** The open guild and one adventurer, not yet on the map. */
function withNewcomer(): { ctx: SimContext; id: EntityId; state: SimState; step: () => void } {
  const state = createSimState();
  const ctx: SimContext = { chronicle: new Chronicle(), config: SimConfig, rng: makeSeededRng(1) };
  openGuild(state, ctx);
  const id = spawnAdventurer(state, ctx);
  return {
    ctx,
    id,
    state,
    step: () => {
      state.tick++;
      liveAtGuild(state, ctx);
    },
  };
}

/** Someone with money to spare, looking over a shelf that holds a sword. */
function atTheCounter(): { id: EntityId; soldAt: () => number | undefined; state: SimState; step: () => void } {
  const { ctx, id, state, step } = withNewcomer();
  addGold(state, id, 100);
  state.guild.shopStock.push({ id: 1, mods: { attack: 5, defense: 0, maxHp: 0, speed: 0 }, name: 'Fine Sword', price: 40, slot: 'weapon', tier: 1 });
  placeBody(state, id, { x: 8, y: 9 }, 'up');
  startTask(state, id, state.stores.body.get(id)!, state.plans.get(id)!, { action: 'browsing', facing: 'up', kind: 'do', ticks: LOOK }, 4);
  return {
    id,
    soldAt: () => ctx.chronicle.recent().find(event => event.type === 'itemBought')?.tick,
    state,
    step,
  };
}

describe('an order at the bar', () => {
  it('is waited for until the keeper goes home, and then bed comes first', () => {
    const { id, state, step } = withNewcomer();
    leaveMap(state, state.staff.get('keeper')!);
    // The guild opens at 08:00, and the keeper's shift ends at 23:00.
    const closing = 15 * TICKS_PER_HOUR;
    state.tick = closing - 10;
    placeBody(state, id, FURNITURE.find(item => item.use === 'barSpot')!, 'up');
    startTask(state, id, state.stores.body.get(id)!, state.plans.get(id)!, { action: 'ordering', facing: 'up', kind: 'do', ticks: 1 }, 4);

    while (state.tick < closing - 1) step();
    expect(state.plans.get(id)!.task).toMatchObject({ action: 'ordering' });
    step();

    expect(state.plans.get(id)!.task).toMatchObject({ action: 'goingToBed', kind: 'go' });
    expect(state.stores.body.get(id)).toMatchObject({ held: 'nothing', pose: 'walk' });
  });
});

describe('buying at the counter', () => {
  it('happens when the browsing is over, not before', () => {
    const { id, soldAt, state, step } = atTheCounter();

    while (state.tick < LOOK - 1) step();
    expect(soldAt()).toBeUndefined();
    step();

    expect(soldAt()).toBe(LOOK);
    expect(creature(state, id)).toMatchObject({ equipment: { weapon: { name: 'Fine Sword' } }, gold: 60 });
    expect(state.stores.body.get(id)!.boughtAt).toBe(LOOK);
  });

  it('does not happen once the shopkeeper has gone', () => {
    const { soldAt, state, step } = atTheCounter();
    leaveMap(state, state.staff.get('shopkeeper')!);

    while (state.tick < 2 * LOOK) step();

    expect(soldAt()).toBeUndefined();
    expect(state.guild.shopStock).toHaveLength(1);
  });
});
