import { describe, expect, it } from 'vitest';

import { TICKS_PER_HOUR } from '../sim/config.ts';
import { doingLabel, formatTime, sourceLabel } from './format.ts';

describe('source links in the credits', () => {
  it('show an OpenGameArt page by its name, and any other address without its scheme', () => {
    expect(sourceLabel('http://opengameart.org/content/lpc-walls')).toBe('lpc-walls');
    expect(sourceLabel('https://github.com/ElizaWy/LPC')).toBe('github.com/ElizaWy/LPC');
    expect(sourceLabel('https://opengameart.org/content/')).toBe('opengameart.org/content/');
  });
});

describe('what an adventurer is up to', () => {
  it('is their action on the map, and otherwise why they are away', () => {
    expect(doingLabel({ action: 'drinking', activity: 'idle' })).toBe('Having a drink');
    expect(doingLabel({ action: 'sitting', activity: 'resting' })).toBe('Sitting');
    expect(doingLabel({ activity: 'onQuest' })).toBe('On quest');
  });
});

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
