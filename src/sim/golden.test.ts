import { describe, expect, it } from 'vitest';

import { TICKS_PER_DAY, TICKS_PER_HOUR } from './config.ts';
import { Simulation } from './simulation.ts';

// The reference for the simulation restructure: a long seeded run recorded to
// committed files. Any refactor that changes behaviour (RNG call order,
// iteration order, a rule) changes these files. Regenerate with `vitest -u`
// only for a deliberate behaviour change, never to make a refactor pass.
const SEED = 42;
const TICKS = 2 * TICKS_PER_DAY;
const SNAPSHOT_TICKS = [TICKS_PER_DAY / 2, TICKS_PER_DAY, TICKS];
// Where everyone is in an afternoon (15:00), a night (02:00) and a morning (09:00), from the 08:00 opening.
const SCENE_TICKS = [7, 18, 25].map(hours => hours * TICKS_PER_HOUR);

describe('golden run', () => {
  it('matches the recorded events, snapshots and positions for seed 42', async () => {
    const sim = new Simulation({ rosterSize: 8, seed: SEED });
    const events: string[] = [];
    sim.chronicle.subscribe(event => events.push(JSON.stringify(event)));

    const snapshots: Record<string, unknown> = {};
    const scenes: unknown[] = [];
    for (let i = 0; i < TICKS; i++) {
      sim.step();
      if (SNAPSHOT_TICKS.includes(sim.tick))
        snapshots[sim.tick] = sim.snapshot();
      if (SCENE_TICKS.includes(sim.tick))
        scenes.push(sim.scene());
    }

    await expect(`${events.join('\n')}\n`).toMatchFileSnapshot('./__snapshots__/golden-seed-42.events.jsonl');
    await expect(`${JSON.stringify(snapshots, null, 2)}\n`).toMatchFileSnapshot('./__snapshots__/golden-seed-42.snapshots.json');
    await expect(`${JSON.stringify(scenes, null, 2)}\n`).toMatchFileSnapshot('./__snapshots__/golden-seed-42.scenes.json');
  });
});
