// Outside `sim/` and `scene/`: it runs the simulation and reads where the drawing puts
// people, which neither lint boundary allows from the other side.
import { AnimationFrameTickSource } from '@pierre/ecs/modules/tick';
import { describe, expect, it } from 'vitest';

import { SimDriver } from './runtime/driver.ts';
import { glide } from './scene/glide.ts';
import { Simulation } from './sim/simulation.ts';

const FRAME_MS = 1000 / 60;
const FRAMES = 3000;

/** The longest and the total distance anyone is drawn to move between two frames. */
function drawnMoves(speed: number): { longest: number; total: number } {
  let pending: FrameRequestCallback | undefined;
  let now = 0;
  const frames = new AnimationFrameTickSource({
    cancelRaf: () => { pending = undefined; },
    raf: (callback) => {
      pending = callback;
      return 1;
    },
  });
  const sim = new Simulation({ seed: 42 });
  const driver = new SimDriver(sim, frames);
  driver.setSpeed(speed);
  driver.start();

  let longest = 0;
  let total = 0;
  let before = new Map<number, { x: number; y: number }>();
  for (let i = 0; i < FRAMES; i++) {
    now += FRAME_MS;
    pending?.(now);
    const { actors, tick } = sim.scene();
    const drawn = new Map(actors.map(actor => [actor.id, glide(actor, tick + driver.alpha)]));
    for (const [id, at] of drawn) {
      const last = before.get(id);
      if (!last)
        continue;
      const moved = Math.hypot(at.x - last.x, at.y - last.y);
      longest = Math.max(longest, moved);
      total += moved;
    }
    before = drawn;
  }
  return { longest, total };
}

describe('gliding', () => {
  it.each([1, 4, 16])('never draws anyone a tile further on from one frame to the next, at %i×', (speed) => {
    const { longest, total } = drawnMoves(speed);

    expect(total).toBeGreaterThan(10);
    expect(longest).toBeLessThan(1);
  });
});
