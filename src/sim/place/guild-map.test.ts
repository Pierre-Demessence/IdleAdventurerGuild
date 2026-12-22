import { findPath } from '@pierre/ecs/modules/pathfinding';
import { describe, expect, it } from 'vitest';

import { SimConfig } from '../config.ts';
import { FURNITURE, groundAt, isBlocked, MAP_HEIGHT, MAP_WIDTH } from './guild-map.ts';

/** Eight directions, never cutting the corner of something in the way. */
function canReach(from: { x: number; y: number }, to: { x: number; y: number }): boolean {
  const open = (x: number, y: number): boolean => (x === to.x && y === to.y) || !isBlocked(x, y);
  return findPath({
    from,
    neighbors: (x, y) => [-1, 0, 1].flatMap(dx => [-1, 0, 1].flatMap((dy) => {
      const cuts = dx !== 0 && dy !== 0 && !(open(x + dx, y) && open(x, y + dy));
      return (dx === 0 && dy === 0) || cuts ? [] : [{ x: x + dx, y: y + dy }];
    })),
    to,
    traversable: open,
  }) !== null;
}

describe('guild map', () => {
  it('has a ground for every tile', () => {
    const unknown: string[] = [];
    for (let y = 0; y < MAP_HEIGHT; y++) {
      for (let x = 0; x < MAP_WIDTH; x++) {
        if (groundAt(x, y) === undefined)
          unknown.push(`${x},${y}`);
      }
    }
    expect(unknown).toEqual([]);
  });

  it('puts no two pieces of furniture on one tile', () => {
    const tiles = FURNITURE.flatMap(item => Array.from({ length: item.w * item.h }, (_, i) =>
      `${item.x + i % item.w},${item.y + Math.floor(i / item.w)}`));
    expect(tiles.filter((tile, i) => tiles.indexOf(tile) !== i)).toEqual([]);
  });

  it('has a bed for every adventurer the guild can hold', () => {
    expect(FURNITURE.filter(item => item.use === 'bed')).toHaveLength(SimConfig.rosterHardCap);
  });

  // The walk below steps onto its target even when blocked, so it cannot catch this.
  it('keeps every seat, bed and spot out of the walls', () => {
    const inWall = FURNITURE.filter(item => item.use && Array.from({ length: item.w * item.h }, (_, i) =>
      groundAt(item.x + i % item.w, item.y + Math.floor(i / item.w)))
      .some(ground => ground === 'wall' || ground === 'face'));
    expect(inWall.map(item => `${item.use} at ${item.x},${item.y}`)).toEqual([]);
  });

  it('can be walked from the exit to every seat, bed and spot', () => {
    const exits = FURNITURE.filter(item => item.use === 'exit');
    const targets = FURNITURE.filter(item => item.use && item.use !== 'exit');
    expect([...new Set(targets.map(item => item.use))].sort())
      .toEqual(['airSpot', 'barSpot', 'bed', 'boardSpot', 'meetingSpot', 'seat', 'serveSpot', 'shopSpot']);

    const unreached = exits.flatMap(exit => targets
      .filter(target => !canReach(exit, target))
      .map(target => `${target.use} at ${target.x},${target.y}`));
    expect(exits.length).toBeGreaterThan(0);
    expect(unreached).toEqual([]);
  });
});
