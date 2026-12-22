import { describe, expect, it } from 'vitest';

import { TICKS_PER_HOUR } from '../sim/config.ts';
import { formatTime } from './format.ts';

describe('times on screen', () => {
  it('start at day 1, 08:00', () => {
    expect(formatTime(0)).toBe('Day 1, 08:00');
  });

  it('are a day and a whole hour', () => {
    expect(formatTime(TICKS_PER_HOUR - 1)).toBe('Day 1, 08:00');
    expect(formatTime(16 * TICKS_PER_HOUR)).toBe('Day 2, 00:00');
    expect(formatTime(39 * TICKS_PER_HOUR + 150)).toBe('Day 2, 23:00');
  });
});
