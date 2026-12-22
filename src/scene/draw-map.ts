/** Everything flat on the map, painted once: the ground, the walls and what hangs on them. */
import type { Ground } from '../sim/place/guild-map.ts';

import type { Box } from './canvas.ts';
import type { Images, PackName } from './images.ts';

import { FURNITURE, groundAt, MAP_HEIGHT, MAP_WIDTH } from '../sim/place/guild-map.ts';
import { blit, canvas, noise, TILE as T } from './canvas.ts';

type Painter = (pack: PackName, box: Box, dx: number, dy: number) => void;
type Around = (dx: number, dy: number) => boolean;

/** The height of a north wall's front, in tiles. */
const FACE_TILES = 3;

const FLOORS: Partial<Record<Ground, number>> = { dorm: 1248, hall: 1824, shop: 1120, tavern: 1184 };

const isPath = (x: number, y: number): boolean => ['door', 'path'].includes(groundAt(x, y) ?? 'path');
const isWall = (x: number, y: number): boolean => groundAt(x, y) === 'wall';

/** The top of a wall: dark, with a beam along each side where the wall ends. */
function drawWallTop(g: CanvasRenderingContext2D, paint: Painter, x: number, y: number, wall: Around): void {
  const [ox, oy] = [128, 224];
  g.fillStyle = '#322125';
  g.fillRect(x, y, T, T);
  const [up, down, left, right] = [wall(0, -1), wall(0, 1), wall(-1, 0), wall(1, 0)];
  if (!left)
    paint('walls', [ox, oy + 32, 12, 32], x, y);
  if (!right)
    paint('walls', [ox + 84, oy + 32, 12, 32], x + 20, y);
  if (!up)
    paint('walls', [ox + 32, oy, 32, 16], x, y);
  if (!down)
    paint('walls', [ox + 32, oy + 80, 32, 16], x, y + 16);
  for (const [side, beside, fromX, toX] of [[-1, left, 0, 0], [1, right, 84, 20]] as const) {
    if (!up && !beside)
      paint('walls', [ox + fromX, oy, 12, 16], x + toX, y);
    if (!down && !beside)
      paint('walls', [ox + fromX, oy + 80, 12, 16], x + toX, y + 16);
    const inner = side < 0 ? ox + 32 : ox + 84;
    if (up && beside && !wall(side, -1))
      paint('walls', [inner, 160, 12, 16], x + toX, y);
    if (down && beside && !wall(side, 1))
      paint('walls', [inner, 208, 12, 16], x + toX, y + 16);
  }
}

function drawPath(paint: Painter, tx: number, ty: number): void {
  const path: Around = (dx, dy) => isPath(tx + dx, ty + dy);
  const [x, y] = [tx * T, ty * T];
  const col = !path(-1, 0) ? 0 : !path(1, 0) ? 2 : 1;
  const row = !path(0, -1) ? 0 : !path(0, 1) ? 2 : 1;
  if (col !== 1 || row !== 1)
    paint('terrain', [col * T, 64 + row * T, T, T], x, y);
  else if (!path(-1, -1))
    paint('terrain', [64, 32, T, T], x, y);
  else if (!path(1, -1))
    paint('terrain', [32, 32, T, T], x, y);
  else
    paint('terrain', [noise(tx, ty) < 0.3 ? 0 : 64, 160, T, T], x, y);
}

function drawGround(paint: Painter, x: number, y: number): void {
  // An outside door has the floor of the room it opens from.
  const ground = groundAt(x, y) === 'door' ? groundAt(x, y - 1)! : groundAt(x, y)!;
  if (ground === 'face' || ground === 'wall')
    return;
  const floor = FLOORS[ground];
  if (floor !== undefined) {
    paint('floors', [(ground === 'hall' ? 416 : 0) + (x % 2) * T, floor, T, T], x * T, y * T);
    return;
  }
  paint('terrain', [32, 320, T, T], x * T, y * T);
  const n = noise(x, y);
  if (n < 0.45)
    paint('terrain', [Math.floor(n / 0.15) * T, 384, T, T], x * T, y * T);
  if (ground === 'path')
    drawPath(paint, x, y);
}

/** The fronts of the north walls, a different one for each room. */
function drawFaces(paint: Painter, top: number): void {
  const y = top * T;
  // Shop: one long plank wall, its framed ends around as much middle as the room needs.
  for (let x = 2; x < 15; x++)
    paint('walls', [128 + (x === 2 ? 0 : x === 14 ? 64 : 32), 1984, T, FACE_TILES * T], x * T, y);
  for (let x = 16; x < 28; x += 3)
    paint('walls', [128, 640, 96, FACE_TILES * T], x * T, y);
  for (let x = 29; x < 44; x += 3)
    paint('walls', [1024, 1792, 96, FACE_TILES * T], x * T, y);
}

function drawQuestBoard(paint: Painter, x: number, y: number): void {
  paint('board', [0, 0, 64, 64], x, y);
  paint('board', [32, 0, 64, 64], x + 64, y);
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
    paint('papers', box, x + dx, y + dy);
}

/** Arms for sale, hung along the shop's wall. */
function drawShopWall(paint: Painter, top: number): void {
  const y = top * T + 18;
  const arms: Box[] = [
    [288, 1280, T, T],
    [208, 1408, T, T],
    [384, 1280, T, T],
    [64, 1312, T, T],
    [32, 1408, T, T],
    [448, 1280, T, T],
  ];
  arms.forEach((box, i) => paint('deco', box, (2.6 + i * 2.15) * T, y));
}

function drawHallWall(paint: Painter, x: number, top: number): void {
  const y = top * T;
  paint('floors', [0, 928, 96, 128], x + 4.5 * T, y + 5.2 * T);
  drawQuestBoard(paint, x + 4 * T, y + 14);
  paint('deco', [384, 1311, 32, 63], x + 2.5 * T, y + 10);
  paint('deco', [448, 1311, 32, 63], x + 8.5 * T, y + 10);
}

/** The fireplace in its furniture's place, and the bar's shelves at the far end. */
function drawTavernWall(paint: Painter, middle: number, top: number): void {
  const y = top * T;
  paint('cooking', [129, 85, 94, 75], middle - 47, y + 26);
  paint('deco', [419, 1094, 86, 55], middle - 43, y + 3.4 * T);
  paint('deco', [132, 1088, 24, 31], middle + 2.6 * T, y + 22);
  paint('deco', [36, 1092, 24, 24], middle - 2.6 * T, y + 26);
  for (const shelf of [12, 46]) {
    paint('furniture', [128, 142, 96, 17], middle + 5 * T, y + shelf + 28);
    paint('furniture', [128, 142, 96, 17], middle + 8 * T, y + shelf + 28);
    for (let i = 0; i < 6; i++)
      paint('deco', [(4 + (i * 5 + (shelf > 20 ? 7 : 0)) % 12) * T, 704, T, T], middle + (5 + i) * T, y + shelf);
  }
}

export function drawMap(images: Images): HTMLCanvasElement {
  const [c, g] = canvas(MAP_WIDTH * T, MAP_HEIGHT * T);
  const paint: Painter = (pack, box, dx, dy) => blit(g, images, pack, box, dx, dy);
  const hearth = FURNITURE.find(item => item.kind === 'hearth')!;
  const questBoard = FURNITURE.find(item => item.kind === 'questBoard')!;
  const top = questBoard.y - FACE_TILES + 1;

  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++)
      drawGround(paint, x, y);
  }
  drawFaces(paint, top);
  for (let y = 0; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      if (isWall(x, y))
        drawWallTop(g, paint, x * T, y * T, (dx, dy) => isWall(x + dx, y + dy));
    }
  }
  // Walls darken the floor beside them
  g.fillStyle = 'rgba(30,16,28,0.28)';
  for (let y = 1; y < MAP_HEIGHT; y++) {
    for (let x = 0; x < MAP_WIDTH; x++) {
      const above = groundAt(x, y - 1);
      if ((above === 'wall' || above === 'face') && FLOORS[groundAt(x, y)!] !== undefined)
        g.fillRect(x * T, y * T, T, 6);
    }
  }

  drawShopWall(paint, top);
  drawHallWall(paint, (questBoard.x - 4) * T, top);
  drawTavernWall(paint, (hearth.x + hearth.w / 2) * T, top);
  return c;
}
