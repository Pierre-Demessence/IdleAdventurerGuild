import { makeSeededRng } from '@pierre/ecs/modules/rng';
import { describe, expect, it } from 'vitest';

import { TICKS_PER_HOUR } from '../config.ts';
import { rollQuest } from './quests.ts';

describe('quest journeys', () => {
  it('take 1 + 0.8 × tier hours a leg, plus up to one', () => {
    const rand = makeSeededRng(1);
    for (let i = 0; i < 500; i++) {
      const { tier, travelTicks } = rollQuest(rand);
      const hours = travelTicks / TICKS_PER_HOUR;
      expect(hours).toBeGreaterThanOrEqual(1 + 0.8 * tier - 1e-9);
      expect(hours).toBeLessThan(2 + 0.8 * tier);
    }
  });
});
