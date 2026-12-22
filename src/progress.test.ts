// Outside `sim/` and `ui/`: it runs the simulation and reads the UI's meter
// fill, which neither lint boundary allows from the other side.
import { describe, expect, it } from 'vitest';

import { Simulation } from './sim/simulation.ts';
import { percent } from './ui/format.ts';

/** The UI copies the world every 200 ms (`ui/state.ts`): two ticks at 1×. */
const TICKS_PER_REFRESH = 2;

describe('quest progress bars', () => {
  it('move by less than 1% between two refreshes at 1×', () => {
    const sim = new Simulation({ seed: 42 });
    const fills = (): Map<number, number> => {
      const outbound = sim.snapshot().quests.filter(q => q.phase === 'outbound');
      return new Map(outbound.map(q => [q.id, percent(q.progress * 100, 100)]));
    };
    // Nobody sets out before someone has read the board.
    while (fills().size === 0) sim.step();
    const before = fills();

    for (let i = 0; i < TICKS_PER_REFRESH; i++) sim.step();

    const moves = [...fills()].flatMap(([id, fill]) => (before.has(id) ? [fill - before.get(id)!] : []));
    expect(moves.length).toBeGreaterThan(0);
    for (const move of moves) {
      expect(move).toBeGreaterThan(0);
      expect(move).toBeLessThan(1);
    }
  });
});
