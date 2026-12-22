/** The guild's one map, hand-drawn as data. The drawing and the simulation read the same tiles. */

export type Ground = 'door' | 'dorm' | 'face' | 'grass' | 'hall' | 'path' | 'shop' | 'tavern' | 'wall';

export type Facing = 'down' | 'left' | 'right' | 'up';

export type FurnitureKind
  = | 'bar'
    | 'barrel'
    | 'barSide'
    | 'bed'
    | 'cabinet'
    | 'candelabrum'
    | 'chair'
    | 'counter'
    | 'hearth'
    | 'plant'
    | 'questBoard'
    | 'shelf'
    | 'spot'
    | 'stool'
    | 'table';

export type FurnitureUse = 'airSpot' | 'barSpot' | 'bed' | 'boardSpot' | 'exit' | 'meetingSpot' | 'seat' | 'serveSpot' | 'shopSpot';

export interface Furniture {
  /** Nobody walks through it. Whoever uses a seat or a bed still steps onto its tile. */
  readonly blocks: boolean;
  /** Which way whoever uses it looks. */
  readonly facing?: Facing;
  readonly h: number;
  readonly kind: FurnitureKind;
  readonly use?: FurnitureUse;
  readonly w: number;
  /** The top-left tile, which is also the one its user steps onto. */
  readonly x: number;
  readonly y: number;
}

const LEGEND: Readonly<Record<string, Ground>> = {
  '.': 'grass',
  '=': 'path',
  '#': 'wall',
  '^': 'face',
  '+': 'door',
  'd': 'dorm',
  'h': 'shop',
  's': 'hall',
  'w': 'tavern',
};

/**
 * From left to right: the shop above the dormitory, the guild hall, the tavern.
 * `^` is the front of a north wall, `+` a door to the outside.
 */
const ROWS: readonly string[] = [
  '..............................................',
  '..............................................',
  '.############################################.',
  '.#^^^^^^^^^^^^^#^^^^^^^^^^^^#^^^^^^^^^^^^^^^#.',
  '.#^^^^^^^^^^^^^#^^^^^^^^^^^^#^^^^^^^^^^^^^^^#.',
  '.#^^^^^^^^^^^^^#^^^^^^^^^^^^#^^^^^^^^^^^^^^^#.',
  '.#hhhhhhhhhhhhh#ssssssssssss#wwwwwwwwwwwwwww#.',
  '.#hhhhhhhhhhhhh#ssssssssssss#wwwwwwwwwwwwwww#.',
  '.#hhhhhhhhhhhhhhssssssssssss#wwwwwwwwwwwwwww#.',
  '.#hhhhhhhhhhhhhhssssssssssss#wwwwwwwwwwwwwww#.',
  '.#hhhhhhhhhhhhh#ssssssssssss#wwwwwwwwwwwwwww#.',
  '.###############sssssssssssswwwwwwwwwwwwwwww#.',
  '.#ddddddddddddd#sssssssssssswwwwwwwwwwwwwwww#.',
  '.#ddddddddddddd#ssssssssssss#wwwwwwwwwwwwwww#.',
  '.#ddddddddddddddssssssssssss#wwwwwwwwwwwwwww#.',
  '.#ddddddddddddd#ssssssssssss#wwwwwwwwwwwwwww#.',
  '.#ddddddddddddd#ssssssssssss#wwwwwwwwwwwwwww#.',
  '.#ddddddddddddd######++############++########.',
  '.#ddddddddddddd#.....==............==.........',
  '.#ddddddddddddd#....==========================',
  '.###############....==========================',
  '..............................................',
];

export const MAP_WIDTH = ROWS[0]!.length;
export const MAP_HEIGHT = ROWS.length;

/** The ground of a tile, or `undefined` outside the map. */
export function groundAt(x: number, y: number): Ground | undefined {
  return LEGEND[ROWS[y]?.[x] ?? ''];
}

function piece(kind: FurnitureKind, x: number, y: number, more: Partial<Furniture> = {}): Furniture {
  return { blocks: true, h: 1, kind, w: 1, x, y, ...more };
}

function spot(use: FurnitureUse, x: number, y: number, facing: Facing): Furniture {
  return piece('spot', x, y, { blocks: false, facing, use });
}

function seat(kind: 'chair' | 'stool', x: number, y: number, facing: Facing): Furniture {
  return piece(kind, x, y, { facing, use: 'seat' });
}

/** A two-tile table with its chairs; a table against something has none at its ends. */
function table(x: number, y: number, ends = true): Furniture[] {
  return [
    piece('table', x, y, { w: 2 }),
    seat('chair', x, y - 1, 'down'),
    seat('chair', x + 1, y + 1, 'up'),
    ...(ends ? [seat('chair', x - 1, y, 'right'), seat('chair', x + 2, y, 'left')] : []),
  ];
}

/** A row of beds, head to the north. */
function beds(y: number, columns: readonly number[]): Furniture[] {
  return columns.map(x => piece('bed', x, y, { h: 2, use: 'bed' }));
}

const SHOP: readonly Furniture[] = [
  piece('shelf', 2, 6, { w: 2 }),
  piece('cabinet', 13, 6),
  piece('cabinet', 14, 6),
  piece('counter', 5, 8, { w: 7 }),
  // Behind the counter, where the shopkeeper stands.
  ...[5, 6, 7, 8, 9, 10, 11].map(x => spot('serveSpot', x, 7, 'down')),
  spot('shopSpot', 6, 9, 'up'),
  spot('shopSpot', 8, 9, 'up'),
  spot('shopSpot', 10, 9, 'up'),
  piece('barrel', 2, 10),
  piece('barrel', 3, 10),
  piece('plant', 14, 10),
];

const DORMITORY: readonly Furniture[] = [
  ...beds(12, [2, 4, 6, 8, 10, 12, 14]),
  ...beds(15, [2, 4, 6, 8, 10, 12, 14]),
  ...beds(18, [2, 4, 6, 10, 12, 14]),
  piece('candelabrum', 5, 12),
  piece('candelabrum', 11, 12),
  piece('candelabrum', 8, 18),
];

const HALL: readonly Furniture[] = [
  piece('questBoard', 20, 5, { w: 4 }),
  spot('boardSpot', 20, 6, 'up'),
  spot('boardSpot', 21, 6, 'up'),
  spot('boardSpot', 22, 6, 'up'),
  spot('boardSpot', 23, 6, 'up'),
  piece('shelf', 16, 6, { w: 2 }),
  piece('shelf', 26, 6, { w: 2 }),
  piece('plant', 29, 6),
  ...table(17, 12),
  ...table(25, 10, false),
  spot('meetingSpot', 19, 15, 'down'),
  spot('meetingSpot', 20, 15, 'down'),
  spot('meetingSpot', 21, 15, 'down'),
  spot('meetingSpot', 22, 15, 'down'),
  spot('meetingSpot', 23, 15, 'down'),
  spot('meetingSpot', 24, 15, 'down'),
  piece('plant', 16, 16),
  piece('plant', 27, 16),
];

const TAVERN: readonly Furniture[] = [
  piece('hearth', 31, 5, { w: 2 }),
  ...table(31, 9),
  ...table(31, 13),
  ...table(39, 13),
  piece('bar', 36, 8, { w: 8 }),
  // The bar's side stops one tile short of the wall: the way in for whoever serves.
  piece('barSide', 36, 7),
  seat('stool', 37, 9, 'up'),
  seat('stool', 39, 9, 'up'),
  seat('stool', 41, 9, 'up'),
  spot('barSpot', 38, 9, 'up'),
  spot('barSpot', 40, 9, 'up'),
  spot('barSpot', 42, 9, 'up'),
  // Behind the bar, where the keeper stands.
  ...[37, 38, 39, 40, 41, 42].map(x => spot('serveSpot', x, 7, 'down')),
  piece('barrel', 43, 6),
  piece('barrel', 43, 15),
  piece('barrel', 42, 16),
  piece('barrel', 43, 16),
];

const ROAD: readonly Furniture[] = [
  spot('exit', MAP_WIDTH - 1, 19, 'right'),
  spot('exit', MAP_WIDTH - 1, 20, 'right'),
];

/** Where people stand outside to take the air, clear of the two doors. */
const OUTSIDE: readonly Furniture[] = [
  spot('airSpot', 18, 19, 'right'),
  spot('airSpot', 19, 19, 'left'),
  spot('airSpot', 25, 18, 'down'),
  spot('airSpot', 29, 19, 'right'),
  spot('airSpot', 30, 19, 'left'),
  spot('airSpot', 33, 18, 'down'),
  spot('airSpot', 39, 18, 'down'),
  spot('airSpot', 40, 19, 'up'),
];

export const FURNITURE: readonly Furniture[] = [...SHOP, ...DORMITORY, ...HALL, ...TAVERN, ...ROAD, ...OUTSIDE];

const covered = new Set<number>();
for (const item of FURNITURE) {
  if (!item.blocks)
    continue;
  for (let dx = 0; dx < item.w; dx++) {
    for (let dy = 0; dy < item.h; dy++)
      covered.add((item.y + dy) * MAP_WIDTH + item.x + dx);
  }
}

/** Whether nobody can walk through a tile: a wall, blocking furniture or off the map. */
export function isBlocked(x: number, y: number): boolean {
  const ground = groundAt(x, y);
  return ground === undefined || ground === 'wall' || ground === 'face' || covered.has(y * MAP_WIDTH + x);
}
