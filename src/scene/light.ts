import { clockOf, TICKS_PER_HOUR } from '../sim/config.ts';

/** The hours the sky turns over: each takes this long, from the hour it starts. */
const DUSK = 19;
const DAWN = 5;
const TWILIGHT_HOURS = 2;

const BEDTIME = 22;
const WAKING = 6;

function hourAt(tick: number): number {
  return clockOf(tick).hour + (tick % TICKS_PER_HOUR) / TICKS_PER_HOUR;
}

/** How dark it is outside, from 0 (day) to 1 (night). */
export function darkness(tick: number): number {
  const hour = hourAt(tick);
  if (hour >= DAWN + TWILIGHT_HOURS && hour < DUSK)
    return 0;
  if (hour >= DUSK + TWILIGHT_HOURS || hour < DAWN)
    return 1;
  return hour < DUSK ? 1 - (hour - DAWN) / TWILIGHT_HOURS : (hour - DUSK) / TWILIGHT_HOURS;
}

/** Whether this is an hour people are in bed. */
export function isSleepingHour(tick: number): boolean {
  const hour = hourAt(tick);
  return hour >= BEDTIME || hour < WAKING;
}
