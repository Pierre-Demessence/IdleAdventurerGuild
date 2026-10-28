import { describe, expect, it } from 'vitest';

import { deriveCombat, xpForLevel } from './derive.ts';

describe('xpForLevel', () => {
  it('is always positive and strictly increasing (guards the level-up loop)', () => {
    let previous = 0;
    for (let level = 1; level <= 50; level++) {
      const needed = xpForLevel(level);
      expect(needed).toBeGreaterThan(0);
      expect(needed).toBeGreaterThan(previous);
      previous = needed;
    }
  });
});

describe('deriveCombat', () => {
  it('yields positive integer combat stats', () => {
    const combat = deriveCombat({ archetype: 'warrior', level: 3, stats: { dex: 6, int: 3, str: 12, vit: 10 } });
    for (const value of Object.values(combat)) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThan(0);
    }
  });

  it('scales maxHp with vitality and level', () => {
    const low = deriveCombat({ archetype: 'warrior', level: 1, stats: { dex: 5, int: 5, str: 5, vit: 5 } });
    const high = deriveCombat({ archetype: 'warrior', level: 5, stats: { dex: 5, int: 5, str: 5, vit: 12 } });
    expect(high.maxHp).toBeGreaterThan(low.maxHp);
  });
});
