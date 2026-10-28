import { describe, expect, it } from 'vitest';

import { Simulation } from './simulation.ts';

// The reference for the simulation restructure: a long seeded run recorded to
// committed files. Any refactor that changes behaviour (RNG call order,
// iteration order, a rule) changes these files. Regenerate with `vitest -u`
// only for a deliberate behaviour change, never to make a refactor pass.
const SEED = 42;
const TICKS = 5000;
const SNAPSHOT_TICKS = [1000, 2500, 5000];

describe('golden run', () => {
  it('matches the recorded chronicle and snapshots for seed 42', async () => {
    const sim = new Simulation({ rosterSize: 8, seed: SEED });
    const lines: string[] = [];
    sim.chronicle.subscribe(entry => lines.push(`${entry.tick} ${entry.kind} ${entry.message}`));

    const snapshots: Record<string, unknown> = {};
    for (let i = 0; i < TICKS; i++) {
      sim.step();
      if (SNAPSHOT_TICKS.includes(sim.tick))
        snapshots[sim.tick] = sim.snapshot();
    }

    await expect(`${lines.join('\n')}\n`).toMatchFileSnapshot('./__snapshots__/golden-seed-42.chronicle.txt');
    await expect(`${JSON.stringify(snapshots, null, 2)}\n`).toMatchFileSnapshot('./__snapshots__/golden-seed-42.snapshots.json');
  });
});
