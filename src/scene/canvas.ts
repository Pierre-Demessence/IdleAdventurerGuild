import type { Images, PackName } from './images.ts';

/** World units per tile. A pixel of the art is one unit. */
export const TILE = 32;

/** Pictures are kept at double size, so a zoom between two whole steps stays sharp. */
const DOUBLE = 2;

export type Box = readonly [x: number, y: number, w: number, h: number];

/** A picture `w` × `h` world units large, drawn in world units. */
export function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w * DOUBLE;
  c.height = h * DOUBLE;
  const g = c.getContext('2d')!;
  g.scale(DOUBLE, DOUBLE);
  g.imageSmoothingEnabled = false;
  return [c, g];
}

export function blit(g: CanvasRenderingContext2D, images: Images, pack: PackName, [x, y, w, h]: Box, dx: number, dy: number): void {
  g.drawImage(images.get(pack)!, x, y, w, h, dx, dy, w, h);
}

/** World size of a picture from {@link canvas}. */
export function sizeOf(c: HTMLCanvasElement): { h: number; w: number } {
  return { h: c.height / DOUBLE, w: c.width / DOUBLE };
}

/** Stable noise per tile, so the map looks the same on every load. */
export function noise(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
