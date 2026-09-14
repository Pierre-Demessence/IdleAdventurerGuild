import type { Simulation } from '../sim/simulation.ts';

/**
 * Minimal, read-only observability surface: echoes new Chronicle entries to
 * the console. It is a pure observer — it never mutates the simulation.
 */
export function attachConsoleObserver(sim: Simulation): () => void {
  return sim.chronicle.subscribe((entry) => {
    // eslint-disable-next-line no-console
    console.log(`[t${entry.tick}] (${entry.kind}) ${entry.message}`);
  });
}
