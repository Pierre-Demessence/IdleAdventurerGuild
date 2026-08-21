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
    const combat = deriveCombat('warrior', { dex: 6, int: 3, str: 12, vit: 10 }, 3);
    for (const value of Object.values(combat)) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThan(0);
    }
  });

  it('scales maxHp with vitality and level', () => {
    const low = deriveCombat('warrior', { dex: 5, int: 5, str: 5, vit: 5 }, 1);
    const high = deriveCombat('warrior', { dex: 5, int: 5, str: 5, vit: 12 }, 5);
    expect(high.maxHp).toBeGreaterThan(low.maxHp);
  });
});
