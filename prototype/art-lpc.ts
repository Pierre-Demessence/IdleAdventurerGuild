/** PROTOTYPE: cuts every picture on the page out of open LPC art: the packs in `src/scene/art/` and the sheets in `assets/`. */
import type { Dir } from './world.ts';

import papers from '../src/scene/art/packs/board-items.png';
import board from '../src/scene/art/packs/board.png';
import explosion from '../src/scene/art/packs/explosion.png';
import floors from '../src/scene/art/packs/floors.png';
import house from '../src/scene/art/packs/house-inside.png';
import shelf from '../src/scene/art/packs/shelf.png';
import cooking from '../src/scene/art/packs/tavern-cooking.png';
import deco from '../src/scene/art/packs/tavern-deco.png';
import furniture from '../src/scene/art/packs/tavern-furniture.png';
import terrain from '../src/scene/art/packs/terrain-v7.png';
import walls from '../src/scene/art/packs/walls.png';
import { BOTTOM, ground, TOP, W } from './world.ts';

export type Canvas = HTMLCanvasElement;
type Ctx = CanvasRenderingContext2D;
type Box = readonly [x: number, y: number, w: number, h: number];

const SHEETS = { board, cooking, deco, explosion, floors, furniture, house, papers, shelf, terrain, walls };
type Sheet = keyof typeof SHEETS;
const people = import.meta.glob<string>('./assets/*.png', { eager: true, import: 'default' });

const images = new Map<string, HTMLImageElement>();
async function load(name: string, url: string): Promise<void> {
  const image = new Image();
  image.src = url;
  await image.decode();
  images.set(name, image);
}
export async function loadArt(): Promise<void> {
  await Promise.all([
    ...Object.entries(SHEETS).map(([name, url]) => load(name, url)),
    ...Object.entries(people).map(([path, url]) => load(path.slice(path.lastIndexOf('/') + 1, -4), url)),
  ]);
}

/** One LPC pixel is one world unit. Pictures are kept at double size, so a zoom between two whole steps stays sharp. */
const DOUBLE = 2;
/** World units per pixel of a picture from `art`. */
export const ART_SCALE = 1 / DOUBLE;
const T = 32;

function canvas(w: number, h: number): [Canvas, Ctx] {
  const c = document.createElement('canvas');
  c.width = w * DOUBLE;
  c.height = h * DOUBLE;
  const g = c.getContext('2d')!;
  g.scale(DOUBLE, DOUBLE);
  g.imageSmoothingEnabled = false;
  return [c, g];
}

/** Stable noise per tile, so the map looks the same on every load. */
export function noise(x: number, y: number, k = 0): number {
  const s = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function blit(g: Ctx, sheet: Sheet, [x, y, w, h]: Box, dx: number, dy: number): void {
  g.drawImage(images.get(sheet)!, x, y, w, h, dx, dy, w, h);
}

// The map

type Around = (dx: number, dy: number) => boolean;
const isWall = (x: number, y: number): boolean => ground(x, y) === 'wall';
const isPath = (x: number, y: number): boolean => ['door', 'path'].includes(ground(x, y));

/** The top of a wall: dark, with a beam along each side where the wall ends. */
function drawWallTop(g: Ctx, x: number, y: number, wall: Around): void {
  const [ox, oy] = [128, 224];
  g.fillStyle = '#322125';
  g.fillRect(x, y, T, T);
  const [up, down, left, right] = [wall(0, -1), wall(0, 1), wall(-1, 0), wall(1, 0)];
  if (!left)
    blit(g, 'walls', [ox, oy + 32, 12, 32], x, y);
  if (!right)
    blit(g, 'walls', [ox + 84, oy + 32, 12, 32], x + 20, y);
  if (!up)
    blit(g, 'walls', [ox + 32, oy, 32, 16], x, y);
  if (!down)
    blit(g, 'walls', [ox + 32, oy + 80, 32, 16], x, y + 16);
  for (const [side, beside, fromX, toX] of [[-1, left, 0, 0], [1, right, 84, 20]] as const) {
    if (!up && !beside)
      blit(g, 'walls', [ox + fromX, oy, 12, 16], x + toX, y);
    if (!down && !beside)
      blit(g, 'walls', [ox + fromX, oy + 80, 12, 16], x + toX, y + 16);
    const inner = side < 0 ? ox + 32 : ox + 84;
    if (up && beside && !wall(side, -1))
      blit(g, 'walls', [inner, 160, 12, 16], x + toX, y);
    if (down && beside && !wall(side, 1))
      blit(g, 'walls', [inner, 208, 12, 16], x + toX, y + 16);
  }
}

function drawPath(g: Ctx, tx: number, ty: number, path: Around): void {
  const [x, y] = [tx * T, ty * T];
  const col = !path(-1, 0) ? 0 : !path(1, 0) ? 2 : 1;
  const row = !path(0, -1) ? 0 : !path(0, 1) ? 2 : 1;
  if (col !== 1 || row !== 1)
    blit(g, 'terrain', [col * T, 64 + row * T, T, T], x, y);
  else if (!path(-1, -1))
    blit(g, 'terrain', [64, 32, T, T], x, y);
  else if (!path(1, -1))
    blit(g, 'terrain', [32, 32, T, T], x, y);
  else
    blit(g, 'terrain', [noise(tx, ty) < 0.3 ? 0 : 64, 160, T, T], x, y);
}

function drawQuestBoard(g: Ctx, x: number, y: number): void {
  blit(g, 'board', [0, 0, 64, 64], x, y);
  blit(g, 'board', [32, 0, 64, 64], x + 64, y);
  const notes: [Box, number, number][] = [
    [[35, 2, 26, 28], 7, 6],
    [[8, 34, 16, 28], 38, 5],
    [[165, 6, 21, 19], 60, 7],
    [[67, 66, 25, 26], 88, 5],
    [[128, 65, 31, 31], 28, 31],
    [[5, 100, 21, 23], 7, 36],
    [[100, 99, 17, 21], 64, 32],
    [[164, 98, 23, 25], 98, 34],
    [[132, 36, 13, 11], 84, 45],
  ];
  for (const [box, dx, dy] of notes)
    blit(g, 'papers', box, x + dx, y + dy);
}

function drawMap(): Canvas {
  const [c, g] = canvas(W * T, (BOTTOM - TOP) * T);
  g.translate(0, -TOP * T);
  for (let y = TOP; y < BOTTOM; y++) {
    for (let x = 0; x < W; x++) {
      const kind = ground(x, y);
      const n = noise(x, y);
      if (kind === 'stone' || (kind === 'door' && x <= 14)) {
        blit(g, 'floors', [416 + (x % 2) * T, 1824, T, T], x * T, y * T);
      }
      else if (kind === 'wood' || kind === 'door') {
        blit(g, 'floors', [(x % 2) * T, 1184, T, T], x * T, y * T);
      }
      else if (kind !== 'face') {
        blit(g, 'terrain', [32, 320, T, T], x * T, y * T);
        if (n < 0.45)
          blit(g, 'terrain', [Math.floor(n / 0.15) * T, 384, T, T], x * T, y * T);
      }
      if (kind === 'path')
        drawPath(g, x, y, (dx, dy) => y + dy >= BOTTOM || isPath(x + dx, y + dy));
    }
  }

  // North walls: 96 pixels high, in pieces three tiles wide
  for (let x = 2; x < 14; x += 3)
    blit(g, 'walls', [128, 640, 96, 96], x * T, 0);
  for (let x = 15; x < 30; x += 3)
    blit(g, 'walls', [1024, 1792, 96, 96], x * T, 0);
  for (let y = TOP; y < BOTTOM; y++) {
    for (let x = 0; x < W; x++) {
      if (isWall(x, y))
        drawWallTop(g, x * T, y * T, (dx, dy) => isWall(x + dx, y + dy));
    }
  }
  // Walls darken the floor beside them
  g.fillStyle = 'rgba(30,16,28,0.28)';
  for (const [x, w] of [[2, 12], [15, 15]] as const)
    g.fillRect(x * T, 3 * T, w * T, 6);

  // Guild hall
  blit(g, 'floors', [0, 928, 96, 128], 6.5 * T, 5.2 * T);
  drawQuestBoard(g, 6 * T, 14);
  blit(g, 'deco', [384, 1311, 32, 63], 4.5 * T, 10);
  blit(g, 'deco', [448, 1311, 32, 63], 10.5 * T, 10);

  // Tavern
  blit(g, 'cooking', [129, 85, 94, 75], 18 * T - 47, 26);
  blit(g, 'deco', [419, 1094, 86, 55], 18 * T - 43, 3.4 * T);
  blit(g, 'deco', [132, 1088, 24, 31], 20.6 * T, 22);
  blit(g, 'deco', [36, 1092, 24, 24], 15.4 * T, 26);
  for (const y of [12, 46]) {
    blit(g, 'furniture', [128, 142, 96, 17], 23 * T, y + 28);
    blit(g, 'furniture', [128, 142, 96, 17], 26 * T, y + 28);
    for (let i = 0; i < 6; i++)
      blit(g, 'deco', [(4 + (i * 5 + (y > 20 ? 7 : 0)) % 12) * T, 704, T, T], (23 + i) * T, y);
  }
  return c;
}

// Things standing on the map: each picture has one extra tile above the tile it stands on

function drawProp(name: string): Canvas {
  const [c, g] = canvas(name === 'bar' ? 8 * T : ['shelf', 'table'].includes(name) ? 2 * T : T, 2 * T);
  switch (name) {
    case 'bar':
      for (let x = 0; x < 256; x += 48)
        blit(g, 'furniture', [8, 130, Math.min(48, 256 - x), 28], x, 36);
      for (let x = 0; x < 256; x += 88)
        blit(g, 'furniture', [132, 142, Math.min(88, 256 - x), 17], x, 21);
      g.fillStyle = '#3b2013';
      g.fillRect(0, 63, 256, 1);
      g.fillRect(0, 21, 1, 43);
      blit(g, 'deco', [64, 544, T, T], 70, 0);
      blit(g, 'deco', [0, 672, T, T], 182, 2);
      break;
    case 'barside':
      blit(g, 'furniture', [0, 204, 32, 32], 0, 21);
      g.fillStyle = '#3b2013';
      g.fillRect(0, 21, 1, 32);
      g.fillRect(31, 21, 1, 32);
      break;
    case 'barrel':
      blit(g, 'deco', [1, 18, 30, 43], 1, 19);
      break;
    case 'chair/down':
      blit(g, 'furniture', [516, 192, 24, 32], 4, 28);
      break;
    case 'chair/left':
      blit(g, 'furniture', [516, 288, 24, 32], 4, 28);
      break;
    case 'chair/right':
      blit(g, 'furniture', [516, 225, 24, 31], 4, 29);
      break;
    case 'chair/up':
      blit(g, 'furniture', [515, 264, 25, 24], 4, 36);
      break;
    case 'plant':
      blit(g, 'house', [225, 224, 30, 52], 1, 11);
      break;
    case 'shelf':
      blit(g, 'shelf', [5, 28, 54, 64], 5, -2);
      break;
    case 'stool':
      blit(g, 'furniture', [581, 209, 24, 31], 4, 31);
      break;
    case 'table':
      blit(g, 'furniture', [64, 200, 64, 42], 0, 20);
      break;
  }
  return c;
}

function cut(name: string, box: Box): Canvas {
  const [c, g] = canvas(box[2], box[3]);
  g.drawImage(images.get(name)!, ...box, 0, 0, box[2], box[3]);
  return c;
}

// Light, shadow and the "!" are effects and text, not drawings, so they are made here

function shadow(): Canvas {
  const [c, g] = canvas(26, 12);
  g.fillStyle = 'rgba(24,14,30,0.32)';
  g.beginPath();
  g.ellipse(13, 6, 13, 6, 0, 0, Math.PI * 2);
  g.fill();
  return c;
}

function glow(): Canvas {
  const [c, g] = canvas(160, 160);
  const light = g.createRadialGradient(80, 80, 0, 80, 80, 80);
  light.addColorStop(0, 'rgba(255,176,80,0.42)');
  light.addColorStop(0.45, 'rgba(255,130,50,0.16)');
  light.addColorStop(1, 'rgba(255,110,40,0)');
  g.fillStyle = light;
  g.fillRect(0, 0, 160, 160);
  return c;
}

function bang(): Canvas {
  const [c, g] = canvas(14, 24);
  g.font = '900 24px system-ui, sans-serif';
  g.textAlign = 'center';
  g.lineWidth = 5;
  g.strokeStyle = '#2a1520';
  g.fillStyle = '#ffd84a';
  g.strokeText('!', 7, 20);
  g.fillText('!', 7, 20);
  return c;
}

const ROW: Record<Dir, number> = { down: 2, left: 1, right: 3, up: 0 };
const GROUP: Record<string, number> = { cast: 8, sit: 4, walk: 0 };

/** Frame names: `map`, a prop's name, `actor/<id>/<cast|sit|walk>/<column>/<dir>`, `<effect>/<step>`. */
function draw(frame: string): Canvas {
  const [name, a, group, column, dir] = frame.split('/');
  const n = Number(a);
  switch (name) {
    case 'actor': return cut(a!, [Number(column) * 64, (GROUP[group!]! + ROW[dir as Dir]) * 64, 64, 64]);
    case 'bang': return bang();
    case 'candle': return cut('deco', [32 + n * T, 384, T, T]);
    case 'explosion': return cut('explosion', [n * T, 0, T, T]);
    case 'flame': return cut('cooking', [384 + n * T, 0, T, T]);
    case 'glow': return glow();
    case 'hearth': return cut('cooking', [64 + n * T, 192, T, T]);
    case 'map': return drawMap();
    case 'mug': return cut('deco', [11, 551, 14, 19]);
    case 'scorch': return cut('floors', [512, 2016, T, T]);
    case 'shadow': return shadow();
    default: return drawProp(frame);
  }
}

const cache = new Map<string, Canvas>();
export function art(frame: string): Canvas {
  let c = cache.get(frame);
  if (!c) {
    c = draw(frame);
    cache.set(frame, c);
  }
  return c;
}
