import type { SimContext } from '../state.ts';
import type { Archetype } from './archetypes.ts';

import { makeSeededRng } from '@pierre/ecs/modules/rng';
import { describe, expect, it } from 'vitest';

import { Chronicle } from '../chronicle.ts';
import { SimConfig } from '../config.ts';
import { createSimState } from '../state.ts';
import { removeAdventurer, spawnAdventurer } from '../systems/recruitment.ts';
import { apart, LOOKS, rarestLooks } from './looks.ts';

describe('looks', () => {
  it('offers a newcomer the looks the fewest of their class wear', () => {
    expect(rarestLooks([])).toEqual([0, 1, 2, 3, 4, 5]);
    expect(rarestLooks([0, 3, 3])).toEqual([1, 2, 4, 5]);
    expect(rarestLooks([0, 1, 2, 3, 4, 5, 2])).toEqual([0, 1, 3, 4, 5]);
  });

  it('tells twins apart once the class is small enough', () => {
    expect(apart([2, 0, 2, 0])).toEqual([2, 0, 1, 3]);
    expect(apart([2, 2, 0, 1, 3, 4, 5])).toEqual([2, 2, 0, 1, 3, 4, 5]);
  });

  // Seven or more of a class must share; the deaths that follow can leave the sharers.
  it('keeps a class of under seven all different as it grows and dies', () => {
    const state = createSimState();
    const ctx: SimContext = { chronicle: new Chronicle(), config: SimConfig, rng: makeSeededRng(1) };
    for (let i = 0; i < 40; i++) spawnAdventurer(state, ctx);
    const identity = (id: (typeof state.roster)[number]) => state.stores.identity.get(id)!;
    const classOf = (archetype: Archetype) => state.roster.filter(id => identity(id).archetype === archetype);
    const crowded = identity(state.roster[0]!).archetype;
    expect(classOf(crowded).length).toBeGreaterThan(LOOKS);

    while (classOf(crowded).length > 0) {
      const looks = classOf(crowded).map(id => identity(id).look);
      if (looks.length <= LOOKS)
        expect(new Set(looks).size).toBe(looks.length);
      // From the middle of the class, so that sharers outlive the single wearers.
      const members = classOf(crowded);
      removeAdventurer(state, members[Math.floor(members.length / 2)]!);
    }
  });
});
