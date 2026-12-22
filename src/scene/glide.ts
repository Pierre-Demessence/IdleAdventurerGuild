import type { ActorSnapshot } from '../sim/snapshot.ts';

/**
 * Where someone is drawn, in tiles, at a moment counted in ticks: between the tile
 * their last step left and the one it goes to.
 */
export function glide({ fromX, fromY, stepStart, stepTicks, x, y }: ActorSnapshot, time: number): { x: number; y: number } {
  const done = stepTicks > 0 ? Math.min(1, Math.max(0, (time - stepStart) / stepTicks)) : 1;
  return { x: fromX + (x - fromX) * done, y: fromY + (y - fromY) * done };
}
