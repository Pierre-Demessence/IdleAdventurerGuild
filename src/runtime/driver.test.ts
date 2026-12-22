import { AnimationFrameTickSource } from '@pierre/ecs/modules/tick';
import { describe, expect, it } from 'vitest';

import { SimDriver } from './driver.ts';

/** A driver on frames the test delivers by hand, counting the ticks it fires. */
function setUp() {
  let pending: FrameRequestCallback | undefined;
  let now = 1000;
  const frames = new AnimationFrameTickSource({
    cancelRaf: () => { pending = undefined; },
    raf: (callback) => {
      pending = callback;
      return 1;
    },
  });
  const sim = {
    step: (): void => {
      sim.tick++;
    },
    tick: 0,
  };
  const driver = new SimDriver(sim, frames);
  /** Delivers one frame `ms` after the last, as a browser would. */
  const frame = (ms: number): void => {
    now += ms;
    pending?.(now);
  };
  driver.start();
  // The first frame only sets the time the next ones are measured from.
  frame(0);
  const play = (count: number, ms: number): void => {
    for (let i = 0; i < count; i++) frame(ms);
  };
  return { driver, frame, play, sim };
}

describe('the driver', () => {
  it('fires ten ticks a second at 1×, whatever the frame rate', () => {
    const slow = setUp();
    slow.play(30, 100 / 3);
    const fast = setUp();
    fast.play(144, 1000 / 144);

    expect(slow.sim.tick).toBeGreaterThanOrEqual(9);
    expect(slow.sim.tick).toBeLessThanOrEqual(10);
    expect(fast.sim.tick).toBeGreaterThanOrEqual(9);
    expect(fast.sim.tick).toBeLessThanOrEqual(10);
  });

  it('runs at the chosen speed and stands still on pause', () => {
    const { driver, play, sim } = setUp();
    driver.setSpeed(4);
    play(10, 100);
    expect(sim.tick).toBe(40);

    driver.setSpeed(0);
    play(10, 100);
    expect(sim.tick).toBe(40);
  });

  it('tells how far it is into the next tick', () => {
    const { driver, frame, sim } = setUp();
    frame(50);
    expect(sim.tick).toBe(0);
    expect(driver.alpha).toBeCloseTo(0.5);
    frame(75);
    expect(sim.tick).toBe(1);
    expect(driver.alpha).toBeCloseTo(0.25);
  });

  it('pauses while the tab is hidden and goes on from the same tick', () => {
    const { driver, frame, play, sim } = setUp();
    driver.setSpeed(16);
    play(5, 100);
    const hiddenAt = sim.tick;

    // A hidden tab gets no frames: the next one comes ten minutes later.
    frame(10 * 60 * 1000);
    expect(sim.tick).toBe(hiddenAt);

    frame(100);
    expect(sim.tick).toBe(hiddenAt + 16);
  });

  it('fires nothing once stopped', () => {
    const { driver, play, sim } = setUp();
    driver.stop();
    play(10, 100);
    expect(sim.tick).toBe(0);
  });
});
