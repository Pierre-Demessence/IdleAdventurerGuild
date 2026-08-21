import { describe, expect, it } from 'vitest';

import { Simulation } from './simulation.ts';

function runFor(seed: number, ticks: number): string[] {
  const sim = new Simulation({ rosterSize: 8, seed });
  const log: string[] = [];
  sim.chronicle.subscribe(entry => log.push(`${entry.tick}:${entry.message}`));
  for (let i = 0; i < ticks; i++) sim.step();
  return log;
}

describe('simulation determinism', () => {
  it('produces an identical chronicle for the same seed', () => {
    expect(runFor(42, 500)).toEqual(runFor(42, 500));
  });

  it('diverges for different seeds', () => {
    expect(runFor(1, 500)).not.toEqual(runFor(2, 500));
  });

  it('runs headless without a DOM', () => {
    const sim = new Simulation({ seed: 7 });
    for (let i = 0; i < 50; i++) sim.step();
    expect(sim.tick).toBe(50);
  });

  it('tolerates an empty roster', () => {
    const sim = new Simulation({ rosterSize: 0, seed: 9 });
    expect(() => {
      for (let i = 0; i < 20; i++) sim.step();
    }).not.toThrow();
    expect(sim.snapshot().adventurers).toHaveLength(0);
    expect(sim.tick).toBe(20);
  });
});

describe('adventurer progression', () => {
  it('seeds a full roster with level-1 adventurers at full HP', () => {
    const snap = new Simulation({ rosterSize: 8, seed: 3 }).snapshot();
    expect(snap.adventurers).toHaveLength(8);
    for (const a of snap.adventurers) {
      expect(a.level).toBe(1);
      expect(a.hp).toBe(a.maxHp);
      expect(a.maxHp).toBeGreaterThan(0);
      expect(a.xpForNext).toBeGreaterThan(0);
    }
  });

  it('gains levels deterministically through training', () => {
    const total = (seed: number): number => {
      const sim = new Simulation({ rosterSize: 8, seed });
      for (let i = 0; i < 2000; i++) sim.step();
      return sim.snapshot().adventurers.reduce((sum, a) => sum + a.level, 0);
    };
    const first = total(11);
    expect(first).toBe(total(11));
    expect(first).toBeGreaterThan(8);
  });
});
