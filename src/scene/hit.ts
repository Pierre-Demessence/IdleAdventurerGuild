/** Who is under a point of the map. */
import type { ActorSnapshot } from '../sim/snapshot.ts';

import { TILE } from './canvas.ts';
import { glide } from './glide.ts';

// How much of a character's picture can be pointed at, around the middle of their tile.
const HALF_WIDTH = 14;
export const ABOVE = 44;
export const BELOW = 12;

/** The middle of the tile someone is drawn on at a moment counted in ticks, in world units. */
export function standingAt(actor: ActorSnapshot, time: number): { x: number; y: number } {
  const { x, y } = glide(actor, time);
  return { x: (x + 0.5) * TILE, y: (y + 0.5) * TILE };
}

/** The one under a point in world units; of several, the one drawn in front. */
export function actorAt(actors: readonly ActorSnapshot[], time: number, wx: number, wy: number): ActorSnapshot | undefined {
  let front: ActorSnapshot | undefined;
  let depth = -Infinity;
  for (const actor of actors) {
    const { x, y } = standingAt(actor, time);
    if (Math.abs(wx - x) <= HALF_WIDTH && wy >= y - ABOVE && wy <= y + BELOW && y > depth) {
      front = actor;
      depth = y;
    }
  }
  return front;
}
