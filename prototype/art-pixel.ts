/** PROTOTYPE: the pixel look. 16 pixels a tile, everything drawn from small rectangles. */
import type { Canvas, Ctx, Look } from './cast.ts';
import type { Dir, Pose } from './world.ts';

import { canvas, CAST, noise, shade } from './cast.ts';
import { ground, H, W } from './world.ts';

const T = 16;
const INK = '#1c1420';
type Rect = (x: number, y: number, w: number, h: number, c: string) => void;

function rects(g: Ctx): Rect {
  return (x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
}

/** A one-pixel dark line around whatever is drawn, which keeps figures readable on any floor. */
function outline(c: Canvas, color = [28, 20, 32]): Canvas {
  const g = c.getContext('2d')!;
  const src = g.getImageData(0, 0, c.width, c.height);
  const out = g.createImageData(src);
  out.data.set(src.data);
  const alpha = (x: number, y: number): number =>
    x < 0 || y < 0 || x >= c.width || y >= c.height ? 0 : src.data[(y * c.width + x) * 4 + 3]!;
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (alpha(x, y) > 0)
        continue;
      if (alpha(x - 1, y) || alpha(x + 1, y) || alpha(x, y - 1) || alpha(x, y + 1))
        out.data.set([...color, 255], (y * c.width + x) * 4);
    }
  }
  g.putImageData(out, 0, 0);
  return c;
}

// Characters: drawn facing down, up or right (left is the right one mirrored).

function drawHat(r: Rect, k: Look, dir: Dir, y: number): void {
  const c = k.hatColor;
  const dark = shade(c, -0.3);
  const light = shade(c, 0.25);
  const side = dir === 'right';
  switch (k.hat) {
    case 'wizard':
      r(5, y + 1, 14, 2, dark);
      r(5, y, 14, 1, c);
      r(7, y - 3, 9, 3, c);
      r(8, y - 6, 7, 3, c);
      r(9, y - 9, 4, 3, c);
      r(side ? 7 : 12, y - 10, 3, 2, dark);
      r(7, y - 1, 9, 1, k.trim);
      r(8, y - 6, 2, 5, light);
      break;
    case 'helm':
      r(8, y - 1, 8, 1, light);
      r(7, y, 10, 4, c);
      if (dir === 'down') {
        r(7, y + 4, 2, 4, c);
        r(15, y + 4, 2, 4, c);
        r(11, y + 2, 2, 4, dark);
      }
      else if (side) {
        r(7, y + 4, 5, 4, c);
        r(11, y + 3, 5, 1, dark);
      }
      else {
        r(7, y + 4, 10, 4, dark);
      }
      r(side ? 6 : 11, y - 4, side ? 7 : 2, 3, k.trim);
      r(side ? 5 : 11, y - 2, 2, 3, shade(k.trim, -0.25));
      break;
    case 'hood':
    case 'mask':
      r(9, y - 2, 6, 1, light);
      r(7, y - 1, 10, 4, c);
      if (dir === 'down') {
        r(7, y + 3, 2, 5, c);
        r(15, y + 3, 2, 5, c);
        r(9, y + 2, 6, 1, dark);
      }
      else if (side) {
        r(6, y + 1, 5, 7, c);
        r(5, y + 5, 2, 3, dark);
        r(11, y + 2, 5, 1, dark);
      }
      else {
        r(7, y + 3, 10, 5, c);
        r(11, y, 2, 8, dark);
      }
      if (k.hat === 'mask' && dir !== 'up')
        r(9, y + 6, 7, 2, k.trim);
      break;
    case 'feather':
      r(6, y, 12, 2, dark);
      r(7, y - 2, 9, 2, c);
      r(7, y - 2, 9, 1, light);
      r(side ? 6 : 15, y - 6, 2, 5, '#f6f1e4');
      r(side ? 5 : 16, y - 7, 2, 3, k.trim);
      break;
    case 'horns':
      r(8, y - 2, 8, 1, light);
      r(7, y - 1, 10, 4, c);
      r(7, y + 2, 10, 1, k.trim);
      r(5, y - 1, 2, 2, '#f2e8cf');
      r(4, y - 4, 2, 3, '#f2e8cf');
      r(17, y - 1, 2, 2, '#f2e8cf');
      r(18, y - 4, 2, 3, '#f2e8cf');
      break;
    case 'circlet':
      r(7, y + 2, 10, 1, c);
      if (dir !== 'up')
        r(side ? 14 : 11, y + 1, 2, 2, '#5fc4e8');
      break;
    case 'wild':
      r(6, y - 2, 12, 4, c);
      r(7, y - 4, 2, 2, c);
      r(11, y - 4, 3, 2, c);
      r(16, y - 3, 2, 2, c);
      r(8, y - 2, 6, 1, light);
      break;
    case 'bald':
      r(10, y - 3, 4, 3, c);
      r(10, y - 3, 3, 1, light);
      break;
  }
}

function mugAt(r: Rect, x: number, y: number): void {
  r(x, y, 4, 4, '#b9772f');
  r(x, y, 4, 1, '#fff3d0');
  r(x + 1, y + 1, 1, 3, '#8a5320');
}

function drawBody(g: Ctx, k: Look, pose: Pose, step: number, dir: Dir, mug: boolean): void {
  const r = rects(g);
  const side = dir === 'right';
  const sitting = pose === 'sit' || pose === 'drink';
  const walking = pose === 'walk';
  // Feet spread on frames 0 and 2, together (and a pixel taller) on 1 and 3.
  const stride = walking ? [1, 0, -1, 0][step]! : 0;
  const bob = walking && stride === 0 ? -1 : 0;
  const o = (k.short ? 3 : 0) + (sitting ? 1 : 0) + bob;
  const boot = '#33241e';
  const legs = k.legs;
  const cloth = k.bare ? k.skin : k.cloth;
  const dark = shade(cloth, -0.28);
  const arm = k.bare ? shade(k.skin, -0.12) : dark;

  if (k.cape && dir !== 'up')
    r(side ? 7 : 7, 19 + o, side ? 4 : 10, 7, shade(k.cape, -0.3));

  // Legs
  if (sitting) {
    if (side) {
      r(10, 24 + o, 6, 2, legs);
      r(14, 26 + o, 2, 2, legs);
      r(14, 28, 3, 1, boot);
    }
    else if (dir === 'down') {
      r(9, 25 + o, 2, 2, legs);
      r(13, 25 + o, 2, 2, legs);
      r(9, 27, 2, 2, boot);
      r(13, 27, 2, 2, boot);
    }
  }
  else if (side) {
    const back = shade(k.legs, -0.3);
    r(10 - stride * 2, 24, 2, stride === 0 ? 5 : 4, back);
    r(12 + stride * 2, 24, 2, 4, legs);
    r(12 + stride * 2, 28 - (stride < 0 ? 1 : 0), 3, 1, boot);
    r(10 - stride * 2, 28 - (stride > 0 ? 1 : 0), 2, 1, boot);
  }
  else {
    const liftL = stride > 0 ? 1 : 0;
    const liftR = stride < 0 ? 1 : 0;
    r(9, 24, 2, 4 - liftL, legs);
    r(13, 24, 2, 4 - liftR, legs);
    r(9, 27 - liftL, 2, 2, boot);
    r(13, 27 - liftR, 2, 2, boot);
  }

  // Trunk
  const bx = side ? 9 : 8;
  const bw = side ? 6 : 8;
  r(bx, 19 + o, bw, 6, cloth);
  r(bx + bw - 1, 19 + o, 1, 6, dark);
  r(bx, 19 + o, bw - 1, 1, shade(cloth, 0.2));
  if (k.robe && !sitting) {
    r(bx - (side ? 1 : 0), 24 + o, bw + (side ? 2 : 0), 3 - bob, cloth);
    r(bx - (side ? 1 : 0), 26 + o - bob, bw + (side ? 2 : 0), 1, k.trim);
  }
  if (k.bare) {
    r(bx, 23 + o, bw, 2, k.cloth);
    if (dir === 'down') {
      for (let i = 0; i < 5; i++)
        r(9 + i, 19 + o + i, 2, 1, '#6b4128');
    }
  }
  else {
    r(bx, 23 + o, bw, 1, k.trim);
  }
  if (k.apron && dir !== 'up')
    r(bx + 1, 20 + o, bw - 2, 6, k.trim);
  if (k.cape && dir === 'up') {
    r(7, 19 + o, 10, 7, k.cape);
    r(11, 19 + o, 1, 7, shade(k.cape, -0.25));
  }

  // Head
  const hy = 11 + o;
  const hairDark = shade(k.hair, -0.2);
  if (dir === 'up') {
    r(8, hy, 8, 8, k.hair);
    r(7, hy + 1, 10, 6, k.hair);
    r(8, hy + 6, 8, 2, hairDark);
    if (k.hat === 'circlet')
      r(7, hy + 6, 10, 4, k.hair);
  }
  else if (side) {
    r(9, hy, 7, 8, k.skin);
    r(8, hy, 3, 7, k.hair);
    r(8, hy, 7, 2, k.hair);
    r(16, hy + 4, 1, 2, k.skin);
    r(13, hy + 4, 1, 2, INK);
    r(11, hy + 6, 1, 1, shade(k.skin, -0.18));
    if (k.hat === 'circlet')
      r(7, hy + 1, 3, 10, k.hair);
    if (k.beard) {
      r(11, hy + 6, 6, k.short ? 6 : 4, k.beard);
      r(12, hy + (k.short ? 11 : 9), 4, 2, shade(k.beard, -0.12));
    }
  }
  else {
    r(8, hy, 8, 8, k.skin);
    r(8, hy, 8, 2, k.hair);
    r(7, hy + 1, 1, 5, k.hair);
    r(16, hy + 1, 1, 5, k.hair);
    r(10, hy + 4, 1, 2, INK);
    r(13, hy + 4, 1, 2, INK);
    r(9, hy + 6, 1, 1, shade(k.skin, -0.18));
    r(14, hy + 6, 1, 1, shade(k.skin, -0.18));
    if (k.hat === 'circlet') {
      r(6, hy + 1, 2, 10, k.hair);
      r(16, hy + 1, 2, 10, k.hair);
    }
    if (k.beard) {
      r(8, hy + 6, 8, 3, k.beard);
      r(11, hy + 6, 2, 1, shade(k.beard, -0.4));
      r(9, hy + 9, 6, k.short ? 4 : 2, k.beard);
      r(10, hy + (k.short ? 12 : 11), 4, 1, shade(k.beard, -0.15));
    }
  }
  drawHat(r, k, dir, hy);

  // Arms and what they hold
  const wood = '#7b5230';
  if (pose === 'cast') {
    if (side) {
      r(13, 19 + o, 5, 2, arm);
      r(18, 19 + o, 2, 2, k.skin);
      r(20, 8, 1, 20, wood);
      r(19, 5, 3, 3, '#ffb347');
      r(20, 5, 1, 1, '#fff2c2');
    }
    else {
      r(5, 15 + o, 2, 5, arm);
      r(5, 13 + o, 2, 2, k.skin);
      r(17, 15 + o, 2, 5, arm);
      r(17, 13 + o, 2, 2, k.skin);
      r(19, 6, 1, 22, wood);
      r(18, 3, 3, 3, '#ffb347');
      r(19, 3, 1, 1, '#fff2c2');
    }
    return;
  }
  if (side) {
    if (pose === 'drink') {
      r(12, 19 + o, 4, 2, arm);
      r(16, 18 + o, 1, 2, k.skin);
      mugAt(r, 16, 14 + o);
    }
    else if (mug) {
      r(11, 20 + o, 4, 2, arm);
      mugAt(r, 15, 19 + o);
      r(14, 21 + o, 2, 1, k.skin);
    }
    else {
      r(11 + stride * 2, 20 + o, 2, 3, arm);
      r(11 + stride * 3, 23 + o, 2, 1, k.skin);
    }
    if (k.staff && !mug && !sitting) {
      r(16, 10, 1, 19, wood);
      r(15, 8, 3, 3, '#7fd0ff');
    }
    return;
  }
  r(6, 19 + o + Math.max(0, -stride), 2, 4, arm);
  r(6, 23 + o + Math.max(0, -stride), 2, 1, k.skin);
  if (pose === 'drink') {
    r(16, 17 + o, 2, 4, arm);
    if (dir === 'down') {
      r(14, 18 + o, 3, 1, k.skin);
      mugAt(r, 11, 15 + o);
    }
  }
  else {
    r(16, 19 + o + Math.max(0, stride), 2, 4, arm);
    r(16, 23 + o + Math.max(0, stride), 2, 1, k.skin);
    if (mug)
      mugAt(r, 16, 20 + o);
  }
  if (k.staff && !mug && !sitting) {
    r(18, 10, 1, 19, wood);
    r(17, 8, 3, 3, '#7fd0ff');
  }
}

/** `actor/<id>/<pose>/<step>/<dir>/<mug>`; the feet stand on row 31 of 36. */
function actor([, id, pose, step, dir, mug]: string[]): Canvas {
  const [c, g] = canvas(28, 36);
  if (dir === 'left') {
    g.translate(28, 0);
    g.scale(-1, 1);
  }
  g.translate(2, 2);
  drawBody(g, CAST[id!]!, pose as Pose, Number(step), dir === 'left' ? 'right' : dir as Dir, mug === '1');
  return outline(c);
}

// Furniture: each piece gets one extra tile above it, for what stands taller than its tile.

function prop(w: number, draw: (r: Rect, g: Ctx) => void): Canvas {
  const [c, g] = canvas(w * T, 2 * T);
  g.translate(0, T);
  draw(rects(g), g);
  return outline(c, [38, 24, 24]);
}

const WOOD = '#9a6236';
const WOOD_L = '#bd8248';
const WOOD_D = '#6a4024';

function chair(dir: Dir): Canvas {
  return prop(1, (r) => {
    r(4, 5, 8, 5, WOOD_L);
    r(4, 10, 8, 2, WOOD);
    r(4, 12, 2, 3, WOOD_D);
    r(10, 12, 2, 3, WOOD_D);
    if (dir === 'down') {
      r(3, -4, 10, 9, WOOD);
      r(5, -2, 6, 2, WOOD_D);
      r(5, 1, 6, 2, WOOD_D);
    }
    if (dir === 'up') {
      r(3, 5, 10, 9, WOOD);
      r(3, 5, 10, 1, WOOD_L);
      r(5, 8, 6, 2, WOOD_D);
    }
    if (dir === 'right')
      r(2, -4, 3, 15, WOOD);
    if (dir === 'left')
      r(11, -4, 3, 15, WOOD);
  });
}

function bottles(r: Rect, x: number, y: number, n: number): void {
  const colors = ['#4d9c62', '#c2583e', '#d6b04a', '#5a83c4', '#8c5bb0'];
  for (let i = 0; i < n; i++) {
    const c = colors[Math.floor(noise(i, x, y) * colors.length)]!;
    r(x + i * 4, y + 1, 1, 2, '#e8dcc0');
    r(x - 1 + i * 4, y + 3, 3, 4, c);
    r(x - 1 + i * 4, y + 3, 1, 3, shade(c, 0.4));
  }
}

const PROP_ART: Record<string, () => Canvas> = {
  bar: () => prop(8, (r) => {
    r(0, -3, 128, 8, WOOD_L);
    r(0, -3, 128, 1, '#dca566');
    r(0, 4, 128, 1, WOOD_D);
    r(0, 5, 128, 10, WOOD);
    for (let i = 0; i < 8; i++)
      r(3 + i * 16, 7, 10, 6, WOOD_D);
    for (const x of [14, 60, 104]) {
      mugAt(r, x, -5);
    }
    r(82, -4, 7, 3, '#d9d2c2');
  }),
  barside: () => prop(1, (r) => {
    r(0, -3, 12, 19, WOOD_L);
    r(0, -3, 1, 19, '#dca566');
    r(11, -3, 1, 19, WOOD_D);
  }),
  barrel: () => prop(1, (r) => {
    r(3, -3, 10, 17, WOOD);
    r(2, 0, 12, 11, WOOD);
    r(5, -2, 2, 15, WOOD_L);
    r(2, 0, 12, 2, '#6d7480');
    r(2, 9, 12, 2, '#6d7480');
    r(4, -4, 8, 2, WOOD_D);
  }),
  plant: () => prop(1, (r) => {
    r(4, 7, 8, 7, '#b0603c');
    r(3, 6, 10, 2, '#cc7a50');
    r(3, -3, 10, 9, '#3f8a4a');
    r(1, 0, 4, 4, '#56a85c');
    r(11, -1, 4, 5, '#2f6e3c');
    r(6, -6, 4, 6, '#56a85c');
    r(7, -4, 1, 8, '#2f6e3c');
  }),
  shelf: () => prop(2, (r) => {
    r(1, -13, 30, 27, WOOD_D);
    r(1, -13, 30, 2, WOOD_L);
    const colors = ['#a8443c', '#4a6fa8', '#5f8f4a', '#c49a3c', '#77508f', '#d8ccb0'];
    for (let row = 0; row < 3; row++) {
      r(3, -10 + row * 8, 26, 6, '#3a2219');
      let x = 3;
      while (x < 27) {
        const h = 4 + Math.floor(noise(x, row) * 3);
        r(x, -4 + row * 8 - h, 2, h, colors[Math.floor(noise(x, row, 3) * colors.length)]!);
        x += noise(x, row, 5) > 0.75 ? 4 : 2;
      }
    }
  }),
  stool: () => prop(1, (r) => {
    r(5, 8, 2, 6, WOOD_D);
    r(9, 8, 2, 6, WOOD_D);
    r(3, 4, 10, 4, WOOD_L);
    r(3, 7, 10, 2, WOOD);
  }),
  table: () => prop(2, (r) => {
    r(3, 9, 3, 6, WOOD_D);
    r(26, 9, 3, 6, WOOD_D);
    r(1, -3, 30, 11, WOOD_L);
    r(1, -3, 30, 1, '#dca566');
    r(1, 1, 30, 1, '#ad733d');
    r(1, 5, 30, 1, '#ad733d');
    r(1, 8, 30, 3, WOOD);
    r(15, -2, 2, 5, '#f4ead0');
    r(15, -4, 2, 2, '#ffc64a');
    r(13, 3, 6, 1, '#8f8a80');
    r(22, 0, 5, 3, '#d9d2c2');
    r(23, 0, 3, 1, '#c98a4a');
  }),
};

// The map

function drawMap(): Canvas {
  const [c, g] = canvas(W * T, H * T);
  const r = rects(g);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const px = x * T;
      const py = y * T;
      const kind = ground(x, y);
      if (kind === 'grass') {
        r(px, py, T, T, noise(x, y) > 0.5 ? '#4f8a47' : '#4b8443');
        for (let i = 0; i < 4; i++)
          r(px + Math.floor(noise(x, y, i) * 14), py + Math.floor(noise(y, x, i) * 13), 1, 2, '#65a356');
        if (noise(x, y, 9) > 0.86)
          r(px + 6, py + 6, 2, 2, noise(x, y, 8) > 0.5 ? '#f3d25c' : '#e9e2f5');
      }
      else if (kind === 'path') {
        r(px, py, T, T, '#b39465');
        for (let i = 0; i < 5; i++)
          r(px + Math.floor(noise(x, y, i) * 13), py + Math.floor(noise(y, x, i) * 14), 3, 2, i % 2 ? '#c4a878' : '#9c7f53');
      }
      else if (kind === 'stone') {
        r(px, py, T, T, '#777b86');
        const f = (noise(x, y) - 0.5) * 0.14;
        r(px, py, 15, 15, shade('#8b909b', f));
        r(px, py, 15, 1, shade('#a1a6b0', f));
        if (noise(x, y, 4) > 0.8) {
          r(px + 4, py + 8, 4, 1, '#747883');
          r(px + 7, py + 9, 1, 3, '#747883');
        }
      }
      else if (kind === 'wood' || kind === 'door') {
        for (let i = 0; i < 4; i++) {
          r(px, py + i * 4, T, 4, shade('#a8713f', (noise(Math.floor((x + i * 2) / 3), y * 4 + i) - 0.5) * 0.25));
          r(px, py + i * 4 + 3, T, 1, '#855630');
          if ((x + i * 2) % 3 === 0)
            r(px, py + i * 4, 1, 3, '#855630');
        }
        if (kind === 'door')
          r(px, py, T, T, 'rgba(40,20,10,0.25)');
      }
      else if (kind === 'wall') {
        r(px, py, T, T, '#4a3b45');
        r(px + 1, py + 1, 14, 6, '#56464f');
        r(px + 1, py + 8, 6, 7, '#524249');
        r(px + 8, py + 8, 7, 7, '#56464f');
        const below = y + 1 < H ? ground(x, y + 1) : 'grass';
        if (below !== 'wall' && below !== 'face') {
          r(px, py + 6, T, 10, '#d8c49b');
          r(px, py + 6, T, 1, '#7b5a3c');
          r(px, py + 13, T, 3, '#7b5a3c');
        }
      }
      else if (x < 14) {
        r(px, py, T, T, '#b9b2a6');
        for (let i = 0; i < 3; i++) {
          r(px, py + i * 5 + 4, T, 1, '#9b9488');
          r(px + (i % 2 ? 4 : 11), py + i * 5, 1, 4, '#9b9488');
        }
        r(px, py + 14, T, 2, '#6b5d58');
      }
      else {
        r(px, py, T, T, '#dcc79c');
        r(px, py, T, 2, '#7b5a3c');
        r(px, py + 11, T, 5, '#7b5a3c');
        r(px, py + 11, T, 1, '#9a7450');
        if (x % 4 === 3)
          r(px + 6, py, 4, 16, '#7b5a3c');
      }
    }
  }
  // Soft shade at the foot of the walls
  for (let x = 2; x < 30; x++) {
    if (x !== 14)
      r(x * T, 3 * T, T, 3, 'rgba(20,10,30,0.22)');
  }

  // Rug
  r(7 * T, 5 * T, 32, 9 * T - 4, '#8f2f3a');
  r(7 * T + 2, 5 * T + 2, 28, 9 * T - 8, '#b24048');
  for (let i = 0; i < 8; i++) {
    r(7 * T + 13, 5 * T + 10 + i * 16, 6, 6, '#e2b45a');
    r(7 * T + 15, 5 * T + 12 + i * 16, 2, 2, '#8f2f3a');
  }
  r(7 * T, 5 * T, 32, 1, '#e2b45a');
  r(7 * T, 14 * T - 5, 32, 1, '#e2b45a');

  // Banners
  for (const x of [5, 10]) {
    r(x * T + 3, 2 * T - 6, 10, 17, '#36589a');
    r(x * T + 4, 2 * T + 11, 3, 3, '#36589a');
    r(x * T + 9, 2 * T + 11, 3, 3, '#36589a');
    r(x * T + 3, 2 * T - 6, 10, 2, '#e2b45a');
    r(x * T + 6, 2 * T, 4, 6, '#e2b45a');
  }

  // Quest board
  r(6 * T, 2 * T - 7, 64, 21, '#4d2e1c');
  r(6 * T + 1, 2 * T - 6, 62, 19, '#8a5a34');
  r(6 * T + 3, 2 * T - 4, 58, 15, '#c29058');
  const papers = [[5, -2, 8, 10], [16, -3, 9, 7], [17, 5, 7, 5], [28, -2, 8, 11], [39, -3, 7, 8], [48, -2, 9, 10], [40, 6, 6, 4]] as const;
  for (const [x, y, w, h] of papers) {
    r(6 * T + x + 1, 2 * T + y + 1, w, h, 'rgba(50,25,10,0.5)');
    r(6 * T + x, 2 * T + y, w, h, '#f5ecd2');
    for (let l = 2; l < h - 1; l += 2)
      r(6 * T + x + 1, 2 * T + y + l, w - 2 - (l % 4 ? 0 : 2), 1, '#9d8c6c');
    r(6 * T + x + Math.floor(w / 2), 2 * T + y, 1, 1, '#d33f3f');
  }

  // Fireplace
  r(17 * T - 2, T + 4, 36, 28, '#6f6a72');
  r(17 * T, T + 6, 32, 2, '#918b95');
  r(17 * T + 5, 2 * T - 1, 22, 17, '#1d1418');
  r(17 * T + 8, 3 * T - 4, 16, 3, '#5a3420');

  // Bottles behind the bar
  for (const y of [2 * T - 5, 2 * T + 4]) {
    r(24 * T, y + 7, 72, 2, WOOD_D);
    bottles(r, 24 * T + 3, y, 17);
  }

  // Windows on the outer walls light up the front
  for (const x of [4, 11, 17, 25]) {
    r(x * T + 2, 14 * T + 7, 12, 6, '#7b5a3c');
    r(x * T + 3, 14 * T + 8, 10, 4, '#ffd97a');
    r(x * T + 7, 14 * T + 8, 1, 4, '#7b5a3c');
  }
  return c;
}

// Effects

function flame(step: number): Canvas {
  const [c, g] = canvas(16, 24);
  const r = rects(g);
  const layers = [['#c93a1c', 12, 15], ['#f47b20', 8, 11], ['#ffc83c', 5, 7], ['#fff4b8', 2, 3]] as const;
  for (const [color, w, h] of layers) {
    for (let x = 0; x < w; x++) {
      const mid = 1 - Math.abs((x + 0.5) / w - 0.5) * 1.5;
      const lick = 0.55 + 0.75 * noise(x + w, step, 2);
      const tall = Math.max(1, Math.round(h * mid * lick));
      r(8 - Math.floor(w / 2) + x, 22 - tall, 1, tall, color);
    }
  }
  return c;
}

function blob(size: number, bands: [string, number][]): Canvas {
  const [c, g] = canvas(size, size);
  const r = rects(g);
  for (const [color, radius] of bands) {
    for (let y = 0; y < size; y++) {
      const dy = y + 0.5 - size / 2;
      const half = radius * radius > dy * dy ? Math.round(Math.sqrt(radius * radius - dy * dy)) : 0;
      if (half > 0)
        r(size / 2 - half, y, half * 2, 1, color);
    }
  }
  return c;
}

function bang(): Canvas {
  const [c, g] = canvas(10, 12);
  const r = rects(g);
  r(1, 1, 8, 8, '#fff6dc');
  r(4, 9, 2, 1, '#fff6dc');
  r(4, 2, 2, 4, '#d5342b');
  r(4, 7, 2, 1, '#d5342b');
  return outline(c);
}

export function drawPixel(frame: string): Canvas {
  const parts = frame.split('/');
  switch (parts[0]) {
    case 'actor': return actor(parts);
    case 'bang': return bang();
    case 'chair': return chair(parts[1] as Dir);
    case 'dot': return blob(4, [[parts[1]!, 2]]);
    case 'fireball': return blob(12, [['#c93a1c', 5.8], ['#f47b20', 4.8], ['#ffc83c', 3.4], ['#fff7cf', 1.9]]);
    case 'flame': return flame(Number(parts[1]));
    case 'glow': return blob(64, [['rgba(255,150,50,0.07)', 32], ['rgba(255,160,60,0.08)', 24], ['rgba(255,180,80,0.1)', 16], ['rgba(255,200,110,0.12)', 9]]);
    case 'map': return drawMap();
    case 'ring': {
      const c = blob(64, [['#ffe9a8', 31]]);
      const g = c.getContext('2d')!;
      g.globalCompositeOperation = 'destination-out';
      g.drawImage(blob(64, [['#000', 28]]), 0, 0);
      return c;
    }
    case 'scorch': {
      const [c, g] = canvas(20, 20);
      const r = rects(g);
      for (let y = 0; y < 20; y += 2) {
        for (let x = 0; x < 20; x += 2) {
          const edge = Math.max(Math.abs(x - 9), Math.abs(y - 9)) / 10;
          if (noise(x, y) > edge * edge)
            r(x, y, 2, 2, noise(y, x) > 0.5 ? 'rgba(26,14,14,0.5)' : 'rgba(26,14,14,0.36)');
        }
      }
      return c;
    }
    case 'shadow': {
      const [c, g] = canvas(14, 6);
      const r = rects(g);
      r(2, 0, 10, 6, 'rgba(15,8,20,0.3)');
      r(0, 1, 14, 4, 'rgba(15,8,20,0.3)');
      return c;
    }
    default: return PROP_ART[frame]!();
  }
}
