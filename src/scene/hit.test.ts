import type { ActorSnapshot } from '../sim/snapshot.ts';

import { describe, expect, it } from 'vitest';

import { TILE } from './canvas.ts';
import { actorAt } from './hit.ts';

function standing(id: number, x: number, y: number, step: { fromX?: number; stepStart?: number; stepTicks?: number } = {}): ActorSnapshot {
  return {
    action: 'lookingAround',
    archetype: 'mage',
    boughtAt: 0,
    facing: 'down',
    fromX: x,
    fromY: y,
    held: 'nothing',
    id,
    level: 1,
    look: 0,
    name: `number ${id}`,
    pose: 'stand',
    poseSince: 0,
    stepStart: 0,
    stepTicks: 0,
    x,
    y,
    ...step,
  };
}

/** The middle of a tile, in world units. */
const middle = (tile: number): number => (tile + 0.5) * TILE;

describe('pointing at the map', () => {
  it('finds a character by its body, from the head to the feet', () => {
    const actors = [standing(1, 5, 5)];

    expect(actorAt(actors, 0, middle(5), middle(5))?.id).toBe(1);
    expect(actorAt(actors, 0, middle(5), middle(5) - 40)?.id).toBe(1);
    expect(actorAt(actors, 0, middle(5) + 12, middle(5) + 8)?.id).toBe(1);
  });

  it('finds nobody beside, above or below them', () => {
    const actors = [standing(1, 5, 5)];

    expect(actorAt(actors, 0, middle(5) + TILE, middle(5))).toBeUndefined();
    expect(actorAt(actors, 0, middle(5), middle(5) - 2 * TILE)).toBeUndefined();
    expect(actorAt(actors, 0, middle(5), middle(5) + TILE)).toBeUndefined();
  });

  it('finds a sleeper by their head and by the blanket over them', () => {
    const actors: ActorSnapshot[] = [{ ...standing(1, 5, 5), pose: 'sleep' }];

    // The bed goes on for a tile below the one its sleeper holds.
    expect(actorAt(actors, 0, middle(5), middle(5) - 20)?.id).toBe(1);
    expect(actorAt(actors, 0, middle(5), middle(6))?.id).toBe(1);
    expect(actorAt(actors, 0, middle(5), middle(5) - 40)).toBeUndefined();
  });

  it('takes the one in front where two overlap', () => {
    const actors = [standing(1, 5, 6), standing(2, 5, 5)];

    // The head of the one below covers the feet of the one above.
    expect(actorAt(actors, 0, middle(5), middle(5) + 8)?.id).toBe(1);
  });

  it('follows someone as they glide between two tiles', () => {
    const actors = [standing(1, 6, 5, { fromX: 5, stepStart: 10, stepTicks: 4 })];

    expect(actorAt(actors, 10, middle(5), middle(5))?.id).toBe(1);
    expect(actorAt(actors, 10, middle(6), middle(5))).toBeUndefined();
    expect(actorAt(actors, 14, middle(6), middle(5))?.id).toBe(1);
  });
});
