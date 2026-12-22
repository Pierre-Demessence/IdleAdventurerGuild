import { describe, expect, it } from 'vitest';

import { clockOf, dueThisTick, TICKS_PER_DAY, TICKS_PER_HOUR } from './config.ts';

describe('the clock', () => {
  it('starts on day 1 at 08:00 and turns the hour every 300 ticks', () => {
    expect(clockOf(0)).toEqual({ day: 1, hour: 8 });
    expect(clockOf(TICKS_PER_HOUR - 1)).toEqual({ day: 1, hour: 8 });
    expect(clockOf(TICKS_PER_HOUR)).toEqual({ day: 1, hour: 9 });
  });

  it('turns the day at midnight', () => {
    const midnight = 16 * TICKS_PER_HOUR;
    expect(clockOf(midnight - 1)).toEqual({ day: 1, hour: 23 });
    expect(clockOf(midnight)).toEqual({ day: 2, hour: 0 });
    expect(clockOf(midnight + TICKS_PER_DAY)).toEqual({ day: 3, hour: 0 });
  });

  it.each([10, 7, 1000])('hands out %i units an hour in whole numbers, evenly', (perHour) => {
    const due = Array.from({ length: TICKS_PER_HOUR }, (_, i) => dueThisTick(perHour, i + 1));
    expect(due.every(Number.isInteger)).toBe(true);
    expect(due.reduce((sum, n) => sum + n, 0)).toBe(perHour);
    expect(Math.max(...due) - Math.min(...due)).toBeLessThanOrEqual(1);
  });
});
