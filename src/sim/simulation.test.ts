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
    expect(runFor(42, 200)).toEqual(runFor(42, 200));
  });

  it('diverges for different seeds', () => {
    expect(runFor(1, 200)).not.toEqual(runFor(2, 200));
  });

  it('runs headless without a DOM', () => {
    const sim = new Simulation({ seed: 7 });
    for (let i = 0; i < 50; i++) sim.step();
    expect(sim.tick).toBe(50);
  });
});
