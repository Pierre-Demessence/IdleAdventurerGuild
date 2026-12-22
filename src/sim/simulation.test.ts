import type { ChronicleEvent } from './chronicle.ts';
import { describe, expect, it } from 'vitest';

import { TICKS_PER_DAY, TICKS_PER_HOUR } from './config.ts';
import { Simulation } from './simulation.ts';
import { runDays, runGuild } from './test-runs.ts';

function runFor(seed: number, days: number): ChronicleEvent[] {
  const sim = new Simulation({ seed });
  const log: ChronicleEvent[] = [];
  sim.chronicle.subscribe(event => log.push(event));
  runDays(sim, days);
  return log;
}

describe('simulation determinism', () => {
  it('produces an identical chronicle for the same seed', () => {
    expect(runFor(42, 2)).toEqual(runFor(42, 2));
  });

  it('diverges for different seeds', () => {
    expect(runFor(1, 2)).not.toEqual(runFor(2, 2));
  });

  it('runs headless without a DOM', () => {
    const sim = new Simulation({ seed: 7 });
    runDays(sim, 1);
    expect(sim.tick).toBe(TICKS_PER_DAY);
  });

  it('tolerates an empty roster', () => {
    const sim = new Simulation({ config: { recruitChancePerHour: 0 }, rosterSize: 0, seed: 9 });
    expect(() => runDays(sim, 1)).not.toThrow();
    expect(sim.snapshot().adventurers).toHaveLength(0);
    expect(sim.tick).toBe(TICKS_PER_DAY);
  });
});

describe('config', () => {
  it('opens with a roster of 8', () => {
    expect(new Simulation({ seed: 3 }).snapshot().adventurers).toHaveLength(8);
  });

  it('takes a run\'s own tunables, keeping the others', () => {
    const snap = runGuild({ config: { recruitChancePerHour: 0, startingRoster: 3 }, seed: 5 }, 5);
    // Nobody joins, and the board still keeps its usual five open quests.
    expect(snap.guild.rosterSize).toBeLessThanOrEqual(3);
    expect(snap.quests.filter(q => q.phase === 'open')).toHaveLength(5);
  });

  it('heals a resting adventurer at the hourly rate', () => {
    const sim = new Simulation({ seed: 42 });
    // Only those asleep heal; the wounded on their way to bed do not yet.
    const resting = (): Map<number, number> => new Map(
      sim.snapshot().adventurers.filter(a => a.activity === 'resting' && a.action === 'sleeping').map(a => [a.id, a.hp]),
    );
    while (resting().size === 0) sim.step();
    const before = resting();

    for (let i = 0; i < TICKS_PER_HOUR; i++) sim.step();

    // Whoever is still resting an hour later has not been whole in between.
    const healed = [...resting()].flatMap(([id, hp]) => (before.has(id) ? [hp - before.get(id)!] : []));
    expect(healed.length).toBeGreaterThan(0);
    expect(healed).toEqual(healed.map(() => 10));
  });
});

describe('chronicle events', () => {
  it('numbers events in the order they are recorded', () => {
    const sim = new Simulation({ seed: 42 });
    runDays(sim, 2);

    const ids = sim.chronicle.recent(1000).map(event => event.id);
    expect(ids.length).toBeGreaterThan(1);
    expect(ids).toEqual(ids.map((_, index) => index + 1));
  });
});

describe('adventurer progression', () => {
  it('seeds a full roster with level-1 adventurers at full HP', () => {
    const snap = new Simulation({ seed: 3 }).snapshot();
    expect(snap.adventurers).toHaveLength(8);
    for (const a of snap.adventurers) {
      expect(a.level).toBe(1);
      expect(a.hp).toBe(a.maxHp);
      expect(a.maxHp).toBeGreaterThan(0);
      expect(a.xpForNext).toBeGreaterThan(0);
    }
  });

  it('gains levels deterministically through training', () => {
    const total = (seed: number): number =>
      runGuild({ seed }, 10).adventurers.reduce((sum, a) => sum + a.level, 0);
    const first = total(11);
    expect(first).toBe(total(11));
    expect(first).toBeGreaterThan(8);
  });
});
