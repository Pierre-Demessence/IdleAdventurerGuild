import { hourAt } from '../sim/config.ts';

/** The hours the sky turns over: each takes this long, from the hour it starts. */
const DUSK = 19;
const DAWN = 5;
const TWILIGHT_HOURS = 2;

/** How dark it is outside, from 0 (day) to 1 (night). */
export function darkness(tick: number): number {
  const hour = hourAt(tick);
  if (hour >= DAWN + TWILIGHT_HOURS && hour < DUSK)
    return 0;
  if (hour >= DUSK + TWILIGHT_HOURS || hour < DAWN)
    return 1;
  return hour < DUSK ? 1 - (hour - DAWN) / TWILIGHT_HOURS : (hour - DUSK) / TWILIGHT_HOURS;
}
