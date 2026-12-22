import { describe, expect, it } from 'vitest';

import { TICKS_PER_DAY } from './config.ts';
import { Simulation } from './simulation.ts';

// The reference for the simulation restructure: a long seeded run recorded to
// committed files. Any refactor that changes behaviour (RNG call order,
// iteration order, a rule) changes these files. Regenerate with `vitest -u`
// only for a deliberate behaviour change, never to make a refactor pass.
const SEED = 42;
const TICKS = 2 * TICKS_PER_DAY;
const SNAPSHOT_TICKS = [TICKS_PER_DAY / 2, TICKS_PER_DAY, TICKS];

describe('golden run', () => {
  it('matches the recorded events and snapshots for seed 42', async () => {
    const sim = new Simulation({ rosterSize: 8, seed: SEED });
    const events: string[] = [];
    sim.chronicle.subscribe(event => events.push(JSON.stringify(event)));

    const snapshots: Record<string, unknown> = {};
    for (let i = 0; i < TICKS; i++) {
      sim.step();
      if (SNAPSHOT_TICKS.includes(sim.tick))
        snapshots[sim.tick] = sim.snapshot();
    }

    await expect(`${events.join('\n')}\n`).toMatchFileSnapshot('./__snapshots__/golden-seed-42.events.jsonl');
    await expect(`${JSON.stringify(snapshots, null, 2)}\n`).toMatchFileSnapshot('./__snapshots__/golden-seed-42.snapshots.json');
  });
});
