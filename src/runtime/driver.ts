import type { Simulation } from '../sim/simulation.ts';

import { FixedIntervalTickSource } from '@pierre/ecs/modules/tick';

/**
 * Drives a {@link Simulation} in real time. The sim advances in fixed
 * discrete ticks; this driver just decides *when* and *how many* to fire.
 *
 * `speed` is a whole-number multiplier of sim ticks per source tick:
 * `0` pauses, `1` is normal, `8` fast-forwards. Because the sim tick is a
 * fixed unit of sim time, output is independent of wall-clock jitter or
 * frame rate — only determinism-preserving whole steps are ever taken.
 */
export class SimDriver {
  private readonly sim: Simulation;
  private readonly source: FixedIntervalTickSource;
  private currentSpeed = 1;
  private unsubscribe: (() => void) | undefined;

  constructor(sim: Simulation, hz = 10) {
    this.sim = sim;
    this.source = new FixedIntervalTickSource(1000 / hz);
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
    this.unsubscribe = this.source.subscribe(() => {
      for (let i = 0; i < this.currentSpeed; i++) this.sim.step();
    });
    this.source.start();
  }

  stop(): void {
    this.source.stop();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }
}
