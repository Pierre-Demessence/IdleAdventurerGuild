import { describe, expect, it } from 'vitest';

import { TICKS_PER_HOUR } from '../sim/config.ts';
import { darkness } from './light.ts';

/** The tick of an hour of the first day, which opens at 08:00. */
const at = (hour: number): number => (hour - 8) * TICKS_PER_HOUR;

describe('light by the guild clock', () => {
  it('turns to night over dusk and back over dawn', () => {
    expect([8, 19, 20, 21, 24, 29, 30, 31].map(hour => darkness(at(hour))))
      .toEqual([0, 0, 0.5, 1, 1, 1, 0.5, 0]);
  });
});
