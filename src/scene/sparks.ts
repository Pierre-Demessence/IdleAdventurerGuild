/** The sparks of a purchase: engine particles, moved on by real time, paused guild or not. */
import type { EcsWorld } from '@pierre/ecs';
import { Scheduler } from '@pierre/ecs';
import { LifetimeDef, makeLifetimeSystem } from '@pierre/ecs/modules/lifetime';
import { makeVelocityIntegrationSystem } from '@pierre/ecs/modules/motion';
import { burst, makeParticleSystem, ParticleDef, ParticleTag } from '@pierre/ecs/modules/particles';
import { VelocityDef } from '@pierre/ecs/modules/transform';

/** Coins and their glint. */
const GOLD = ['#fff6c8', '#ffd75a', '#f4a820'];
/** Above the night, so they shine after dark too. */
const ORDER = 6000;

export interface Sparks {
  /** Moves them on by the time since the last frame. */
  readonly advance: (dtMs: number) => void;
  /** A shower of them, from a point in world units. */
  readonly at: (x: number, y: number) => void;
}

/** Sparks drawn with `ecs`, which must hold what the renderer draws already. */
export function makeSparks(ecs: EcsWorld): Sparks {
  ecs.registerComponent(VelocityDef);
  ecs.registerComponent(LifetimeDef);
  ecs.registerComponent(ParticleDef);
  ecs.registerTag(ParticleTag);
  const systems = new Scheduler<{ dtMs: number; world: EcsWorld }>()
    .add(makeVelocityIntegrationSystem())
    .add(makeLifetimeSystem())
    .add(makeParticleSystem());

  return {
    advance: dtMs => systems.run({ dtMs, world: ecs }),
    at: (x, y) => {
      burst(ecs, {
        colors: GOLD,
        count: 22,
        damping: 1.5,
        fadeOut: true,
        gravity: { x: 0, y: 90 },
        lifetimeMs: [500, 1100],
        position: { x, y },
        renderOrder: ORDER,
        shrink: { to: 0.4 },
        size: [2, 4],
        speed: [30, 95],
      });
    },
  };
}
