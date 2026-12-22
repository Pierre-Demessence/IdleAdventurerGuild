import type { SimulationOptions } from './simulation.ts';
import type { RosterSnapshot } from './snapshot.ts';

import { TICKS_PER_DAY } from './config.ts';
import { Simulation } from './simulation.ts';

/** Steps a simulation through whole in-game days, for the tests. */
export function runDays(sim: Simulation, days: number): void {
  for (let i = 0; i < days * TICKS_PER_DAY; i++) sim.step();
}

/** The guild a fresh run ends up with after some days. */
export function runGuild(options: SimulationOptions, days: number): RosterSnapshot {
  const sim = new Simulation(options);
  runDays(sim, days);
  return sim.snapshot();
}
