// Ten-day runs on how busy the guild is, in a file of their own so they run in parallel.
import type { Action } from './place/plan.ts';
import type { ActorSnapshot } from './snapshot.ts';

import { beforeAll, describe, expect, it } from 'vitest';

import { clockOf, TICKS_PER_DAY } from './config.ts';
import { Simulation } from './simulation.ts';
import { PLACES } from './test-runs.ts';

const SEEDS = [1, 2, 3, 5, 42];
const DAYS = 10;
/** Longer than anyone waits for a tile, so whoever has stayed this long at a place is not passing by. */
const SETTLED = 30;
/** What a day at the guild holds; ordering at the bar is part of a drink. */
const DAY_AT_THE_GUILD: readonly Action[] = ['browsing', 'drinking', 'readingBoard', 'sitting', 'sleeping', 'takingAir'];

interface Run {
  /** The mean share of the roster on the map from 08:00 to 22:00. */
  atGuildByDay: number;
  /** What adventurers took up in the first three days, at the place it belongs to. */
  done: Set<Action>;
  fewestOnMap: number;
  largestRoster: number;
  lost: number;
  poorest: number;
  smallestRoster: number;
  won: number;
}

const whereabouts = ({ action, x, y }: ActorSnapshot): string => `${action} ${x},${y}`;

function watch(seed: number): Run {
  const sim = new Simulation({ seed });
  const run: Run = { atGuildByDay: 0, done: new Set(), fewestOnMap: Infinity, largestRoster: 0, lost: 0, poorest: Infinity, smallestRoster: Infinity, won: 0 };
  sim.chronicle.subscribe((event) => {
    if (event.type === 'partyReturned' && event.success)
      run.won++;
    else if (event.type === 'partyReturned' || event.type === 'partyLost')
      run.lost++;
  });

  // What they are already at when the game opens does not count: it was never taken up.
  const held = new Map(sim.scene().actors.map(actor => [actor.id, { at: whereabouts(actor), since: Infinity }]));
  let shares = 0;
  let daytime = 0;

  for (let i = 0; i < DAYS * TICKS_PER_DAY; i++) {
    sim.step();
    const { actors, tick } = sim.scene();
    const { guild } = sim.snapshot();
    const adventurers = actors.filter(actor => !actor.staff);

    run.fewestOnMap = Math.min(run.fewestOnMap, adventurers.length);
    run.smallestRoster = Math.min(run.smallestRoster, guild.rosterSize);
    run.largestRoster = Math.max(run.largestRoster, guild.rosterSize);
    run.poorest = Math.min(run.poorest, guild.gold);

    const { hour } = clockOf(tick);
    if (hour >= 8 && hour < 22) {
      shares += adventurers.length / guild.rosterSize;
      daytime++;
    }

    if (tick > 3 * TICKS_PER_DAY)
      continue;
    for (const actor of adventurers) {
      const now = whereabouts(actor);
      const was = held.get(actor.id);
      if (was?.at !== now)
        held.set(actor.id, { at: now, since: tick });
      else if (tick - was.since === SETTLED && actor.action !== 'lookingAround' && PLACES[actor.action](actor))
        run.done.add(actor.action);
    }
  }
  run.atGuildByDay = shares / daytime;
  return run;
}

describe.each(SEEDS)('ten days at the guild, seed %i', (seed) => {
  let run: Run;
  beforeAll(() => {
    run = watch(seed);
  }, 60_000);

  it('has every part of a day at the guild happen within three days, each at its place', () => {
    expect(DAY_AT_THE_GUILD.filter(action => !run.done.has(action))).toEqual([]);
  });

  it('has half of the roster or more at the guild by day, and never no adventurer', () => {
    expect(run.atGuildByDay).toBeGreaterThanOrEqual(0.5);
    expect(run.fewestOnMap).toBeGreaterThanOrEqual(1);
  });

  it('keeps the roster from 5 to 20 and the treasury out of debt, with quests won and lost', () => {
    expect(run.smallestRoster).toBeGreaterThanOrEqual(5);
    expect(run.largestRoster).toBeLessThanOrEqual(20);
    expect(run.poorest).toBeGreaterThanOrEqual(0);
    expect(run.won).toBeGreaterThan(0);
    expect(run.lost).toBeGreaterThan(0);
  });
});
