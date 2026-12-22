import type { Simulation } from '../sim/simulation.ts';

/**
 * Minimal, read-only observability surface: echoes new Chronicle events to
 * the console. It is a pure observer — it never mutates the simulation.
 */
export function attachConsoleObserver(sim: Simulation): () => void {
  return sim.chronicle.subscribe((event) => {
    // eslint-disable-next-line no-console
    console.log(`[t${event.tick}] ${event.type}`, event);
  });
}
