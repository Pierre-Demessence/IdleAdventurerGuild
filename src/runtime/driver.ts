import type { TickSource } from '@pierre/ecs/tick-source';
import type { Simulation } from '../sim/simulation.ts';

import { AnimationFrameTickSource, FixedAccumulatorTickSource } from '@pierre/ecs/modules/tick';

/** A tick is a tenth of a second at 1×. */
const TICK_MS = 100;

/**
 * A longer wait for a frame means the page was not on screen (a hidden tab gets
 * no frames). That time is not game time: the guild pauses through it.
 */
const MAX_FRAME_MS = 250;

/**
 * Drives a {@link Simulation} in real time. The sim advances in fixed
 * discrete ticks; this driver just decides *when* and *how many* to fire, from
 * the time between animation frames.
 *
 * `speed` is a whole-number multiplier of game time: `0` pauses, `1` is normal,
 * `8` fast-forwards. Because the sim tick is a fixed unit of sim time, output is
 * independent of wall-clock jitter or frame rate — only determinism-preserving
 * whole steps are ever taken.
 */
export class SimDriver {
  private currentSpeed = 1;
  private readonly frames: TickSource;
  // No catch-up cap: a frame's time is already bounded by MAX_FRAME_MS.
  private readonly ticks = new FixedAccumulatorTickSource({ fixedDtMs: TICK_MS, maxStepsPerFrame: Number.MAX_SAFE_INTEGER });
  private unsubscribe: (() => void) | undefined;

  constructor(sim: Pick<Simulation, 'step'>, frames: TickSource = new AnimationFrameTickSource()) {
    this.frames = frames;
    this.ticks.subscribe(() => sim.step());
  }

  /** How far the driver is into the next tick, in `[0, 1)`, for a drawing to glide by. */
  get alpha(): number {
    return this.ticks.alpha;
  }

  get speed(): number {
    return this.currentSpeed;
  }

  setSpeed(multiplier: number): void {
    this.currentSpeed = Math.max(0, Math.floor(multiplier));
  }

  start(): void {
    if (this.unsubscribe)
      return;
    this.unsubscribe = this.frames.subscribe(({ deltaMs = 0 }) => {
      if (deltaMs <= MAX_FRAME_MS)
        this.ticks.advance(deltaMs * this.currentSpeed);
    });
    this.frames.start();
  }

  stop(): void {
    this.frames.stop();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }
}
