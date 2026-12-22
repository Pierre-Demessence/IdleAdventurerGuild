/** The things standing on the map, which people pass in front of and behind. */
import type { Furniture, FurnitureKind } from '../sim/place/guild-map.ts';

import type { Box } from './canvas.ts';
import type { Images, PackName } from './images.ts';

import { blit, canvas, TILE as T } from './canvas.ts';

/** The blue bed of the house pack, and its lower part: the blanket a sleeper lies under. */
export const BED: Box = [456, 207, 48, 80];
export const BLANKET: Box = [456, 230, 48, 57];

/** Kinds that are part of the map's own picture, or are no thing at all. */
export const FLAT: ReadonlySet<FurnitureKind> = new Set(['hearth', 'questBoard', 'spot']);

/**
 * A picture of a piece of furniture, its bottom on the bottom of its tiles. Most have
 * one extra tile above the tiles they stand on; a bed is wider than its tile.
 */
export function drawFurniture(images: Images, { facing, h, kind, w, x }: Furniture): HTMLCanvasElement {
  if (kind === 'bed') {
    const [c, g] = canvas(BED[2], BED[3]);
    blit(g, images, 'house', BED, 0, 0);
    return c;
  }

  const width = w * T;
  const [c, g] = canvas(width, (h + 1) * T);
  const paint = (pack: PackName, box: Box, dx: number, dy: number): void => blit(g, images, pack, box, dx, dy);
  switch (kind) {
    case 'bar':
    case 'counter':
      for (let at = 0; at < width; at += 48)
        paint('furniture', [8, 130, Math.min(48, width - at), 28], at, 36);
      for (let at = 0; at < width; at += 88)
        paint('furniture', [132, 142, Math.min(88, width - at), 17], at, 21);
      g.fillStyle = '#3b2013';
      g.fillRect(0, 63, width, 1);
      g.fillRect(0, 21, 1, 43);
      g.fillRect(width - 1, 21, 1, 43);
      if (kind === 'bar') {
        paint('deco', [64, 544, T, T], 70, 0);
        paint('deco', [0, 672, T, T], 182, 2);
      }
      else {
        // Scales, the ledger and a scroll
        paint('deco', [224, 32, T, T], T, 1);
        // Clear of whoever stands behind the middle of the counter.
        paint('deco', [192, 32, T, T], 4 * T, 6);
        paint('deco', [224, 0, T, T], 5.2 * T, 8);
      }
      break;
    case 'barSide':
      paint('furniture', [0, 204, T, T], 0, 21);
      g.fillStyle = '#3b2013';
      g.fillRect(0, 21, 1, T);
      g.fillRect(31, 21, 1, T);
      break;
    case 'barrel':
      paint('deco', [1, 18, 30, 43], 1, 19);
      break;
    case 'cabinet':
      // Two cabinets side by side hold different goods.
      paint('house', [x % 2 ? 448 : 480, 118, T, 66], 0, -2);
      break;
    case 'candelabrum':
      // The stand only; the flames are drawn over it as they flicker.
      paint('deco', [256, 416, T, 64], 0, 0);
      break;
    case 'chair':
      if (facing === 'down')
        paint('furniture', [516, 192, 24, 32], 4, 28);
      else if (facing === 'left')
        paint('furniture', [516, 288, 24, 32], 4, 28);
      else if (facing === 'right')
        paint('furniture', [516, 225, 24, 31], 4, 29);
      else
        paint('furniture', [515, 264, 25, 24], 4, 36);
      break;
    case 'plant':
      paint('house', [225, 224, 30, 52], 1, 11);
      break;
    case 'shelf':
      paint('shelf', [5, 28, 54, 64], 5, -2);
      break;
    case 'stool':
      paint('furniture', [581, 209, 24, 31], 4, 31);
      break;
    case 'table':
      paint('furniture', [64, 200, 64, 42], 0, 20);
      break;
  }
  return c;
}
