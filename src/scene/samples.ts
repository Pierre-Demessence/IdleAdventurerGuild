/**
 * Stand-ins who show how the rooms look with people in them, until the simulation
 * puts its own there (S5f).
 */
import type { Facing, Furniture, FurnitureKind, FurnitureUse, Ground } from '../sim/place/guild-map.ts';

import { FURNITURE, groundAt, MAP_WIDTH } from '../sim/place/guild-map.ts';
import { SHEET_NAMES } from './images.ts';

export interface Person {
  readonly facing: Facing;
  /** A drinker's mug stands on the table, or is at their mouth. */
  readonly mug?: 'mouth' | 'table';
  readonly pose: 'sit' | 'sleep' | 'stand';
  readonly sheet: string;
  /** Tile. */
  readonly x: number;
  readonly y: number;
}

function pieces(use: FurnitureUse, ground?: Ground, kind?: FurnitureKind): Furniture[] {
  return FURNITURE.filter(item => item.use === use
    && (!ground || groundAt(item.x, item.y) === ground)
    && (!kind || item.kind === kind));
}

function on(item: Furniture, sheet: string, pose: Person['pose'], mug?: Person['mug']): Person {
  return { facing: item.facing ?? 'down', mug, pose, sheet, x: item.x, y: item.y };
}

/** Puts one person on each of the pieces picked by index. */
function seated(items: readonly Furniture[], pose: Person['pose'], picks: readonly (readonly [number, string, Person['mug']?])[]): Person[] {
  return picks.map(([index, sheet, mug]) => on(items[index]!, sheet, pose, mug));
}

function byDay(): Person[] {
  const chairs = pieces('seat', 'tavern', 'chair');
  return [
    ...seated(pieces('boardSpot'), 'stand', [[0, 'warrior-1'], [2, 'mage-3']]),
    ...seated(pieces('seat', 'hall'), 'sit', [[0, 'cleric-0'], [3, 'ranger-1'], [4, 'rogue-2']]),
    ...seated(chairs, 'sit', [[0, 'warrior-0', 'mouth'], [1, 'ranger-0', 'table'], [3, 'rogue-1', 'table'], [5, 'mage-1', 'mouth'], [8, 'warrior-4', 'table'], [10, 'cleric-2', 'table']]),
    ...seated(pieces('seat', 'tavern', 'stool'), 'sit', [[1, 'cleric-3', 'table']]),
    ...seated(pieces('barSpot'), 'stand', [[2, 'mage-0']]),
    ...seated(pieces('shopSpot'), 'stand', [[0, 'ranger-3'], [2, 'warrior-2']]),
    ...seated(pieces('meetingSpot'), 'stand', [[1, 'cleric-5'], [2, 'rogue-4']]),
    { facing: 'right', pose: 'stand', sheet: 'ranger-5', x: 33, y: 19 },
    { facing: 'down', pose: 'stand', sheet: 'keeper', x: 40, y: 7 },
    { facing: 'down', pose: 'stand', sheet: 'shopkeeper', x: 8, y: 7 },
  ];
}

function byNight(): Person[] {
  const beds = pieces('bed');
  return [
    ...seated(beds, 'sleep', [[0, 'warrior-1'], [1, 'mage-3'], [3, 'cleric-0'], [4, 'ranger-1'], [6, 'rogue-2'], [8, 'warrior-4'], [9, 'mage-1'], [12, 'cleric-3'], [15, 'ranger-3'], [17, 'warrior-2']]),
    ...seated(pieces('seat', 'tavern', 'chair'), 'sit', [[1, 'ranger-0', 'table'], [3, 'rogue-1', 'mouth']]),
  ];
}

/** Every look and every member of staff, in one row on the lawn above the guild. */
function looks(): Person[] {
  const first = Math.floor((MAP_WIDTH - SHEET_NAMES.length) / 2);
  return SHEET_NAMES.map((sheet, i) => ({ facing: 'down', pose: 'stand', sheet, x: first + i, y: 1 }));
}

export function samplePeople(asleep: boolean): Person[] {
  return [...looks(), ...(asleep ? byNight() : byDay())];
}
