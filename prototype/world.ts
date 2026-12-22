/**
 * PROTOTYPE: throwaway. Positions, habits and the fireball on a grid, moved ten times a
 * second. Nothing here knows how it is drawn.
 */
import { hasLineOfSight } from '@pierre/ecs/modules/grid-based';
import { findPath } from '@pierre/ecs/modules/pathfinding';
import { makeSeededRng, pick, randomInt } from '@pierre/ecs/modules/rng';

export const W = 32;
export const H = 18;
/** The drawn map is taller than the grid: the north walls rise above it. */
export const TOP = -3;
export const BOTTOM = 19;

export type Dir = 'down' | 'left' | 'right' | 'up';
export type Pose = 'cast' | 'drink' | 'sit' | 'stand' | 'walk';
export type Ground = 'door' | 'face' | 'grass' | 'path' | 'stone' | 'wall' | 'wood';
export interface Tile { x: number; y: number }

export interface Prop extends Tile {
  frame: string;
  w: number;
  /** Seats can be walked onto by whoever sits there; everything else blocks. */
  seat?: Dir;
  tavern?: boolean;
}

const DOORS = ['14,8', '14,9', '7,14', '8,14', '21,14', '22,14'];

export function ground(x: number, y: number): Ground {
  if (DOORS.includes(`${x},${y}`))
    return 'door';
  if (x >= 1 && x <= 30 && y >= -1 && y <= 14) {
    if (x === 1 || x === 30 || x === 14 || y === -1 || y === 14)
      return 'wall';
    if (y <= 2)
      return 'face';
    return x < 14 ? 'stone' : 'wood';
  }
  if ((y === 15 && [7, 8, 21, 22].includes(x)) || ((y === 16 || y === 17) && x >= 6 && x <= 23))
    return 'path';
  return 'grass';
}

function table(x: number, y: number, tavern: boolean, ends = true): Prop[] {
  const chairs: Prop[] = [
    { frame: 'chair/down', seat: 'down', tavern, w: 1, x, y: y - 1 },
    { frame: 'chair/up', seat: 'up', tavern, w: 1, x: x + 1, y: y + 1 },
  ];
  if (ends) {
    chairs.push(
      { frame: 'chair/right', seat: 'right', tavern, w: 1, x: x - 1, y },
      { frame: 'chair/left', seat: 'left', tavern, w: 1, x: x + 2, y },
    );
  }
  return [{ frame: 'table', w: 2, x, y }, ...chairs];
}

export const PROPS: Prop[] = [
  { frame: 'shelf', w: 2, x: 2, y: 3 },
  { frame: 'shelf', w: 2, x: 12, y: 3 },
  ...table(3, 9, false),
  ...table(11, 7, false, false),
  { frame: 'plant', w: 1, x: 2, y: 13 },
  { frame: 'plant', w: 1, x: 13, y: 13 },
  { frame: 'plant', w: 1, x: 15, y: 3 },
  ...table(17, 6, true),
  ...table(17, 10, true),
  ...table(25, 10, true),
  { frame: 'bar', w: 8, x: 22, y: 5 },
  { frame: 'barside', w: 1, x: 22, y: 3 },
  { frame: 'barside', w: 1, x: 22, y: 4 },
  { frame: 'stool', seat: 'up', tavern: true, w: 1, x: 23, y: 6 },
  { frame: 'stool', seat: 'up', tavern: true, w: 1, x: 25, y: 6 },
  { frame: 'stool', seat: 'up', tavern: true, w: 1, x: 27, y: 6 },
  { frame: 'barrel', w: 1, x: 29, y: 3 },
  { frame: 'barrel', w: 1, x: 29, y: 13 },
  { frame: 'barrel', w: 1, x: 28, y: 13 },
  { frame: 'barrel', w: 1, x: 29, y: 12 },
];

const key = (x: number, y: number): string => `${x},${y}`;
const blocked = new Set<string>();
const seats = new Map<string, Prop>();
for (const p of PROPS) {
  for (let i = 0; i < p.w; i++) {
    if (p.seat)
      seats.set(key(p.x, p.y), p);
    else
      blocked.add(key(p.x + i, p.y));
  }
}

export function isFloor(x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < W && y < H && !['face', 'wall'].includes(ground(x, y)) && !blocked.has(key(x, y));
}
export const isSeat = (x: number, y: number): boolean => seats.has(key(x, y));

/** Walls stop a fireball and its fire. */
const SIGHT = {
  blocksSight: (x: number, y: number) => ['face', 'wall'].includes(ground(x, y)),
  isInBounds: (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H,
};

const BOARD: Tile[] = [6, 7, 8, 9].map(x => ({ x, y: 3 }));
const COUNTER: Tile[] = [24, 26, 28].map(x => ({ x, y: 6 }));

type Task
  = | { kind: 'do'; pose: Pose; ticks: number; label: string; facing?: Dir; mug?: boolean }
    | { kind: 'go'; to: Tile; label: string };

export interface Actor {
  id: string;
  name: string;
  role: string;
  /** Ticks to cross one tile. */
  pace: number;
  from: Tile;
  at: Tile;
  stepStart: number;
  stepTicks: number;
  path: Tile[];
  facing: Dir;
  pose: Pose;
  poseSince: number;
  mug: boolean;
  label: string;
  tasks: Task[];
  until: number;
  waited: number;
  alarmUntil: number;
}

export interface Fireball { from: Tile; to: Tile; start: number; ticks: number }
export interface Fire extends Tile { start: number; end: number }
export type WorldEvent = { type: 'boom'; at: Tile } | { type: 'charge'; by: Actor } | { type: 'throw' };

const CAST_TICKS = 9;
const BURN_TICKS = 70;

export class World {
  tick = 0;
  readonly actors: Actor[] = [];
  fires: Fire[] = [];
  ball: Fireball | null = null;
  events: WorldEvent[] = [];
  private readonly rng = makeSeededRng(7);
  private castTarget: Tile | null = null;
  private castAt = 0;
  private wantsCast = false;

  constructor() {
    const mage = this.add('mage', 'Orrin', 'Mage', 7, 3, 4);
    const knight = this.add('knight', 'Brunhild', 'Fighter', 16, 6, 4);
    const ranger = this.add('ranger', 'Wren', 'Ranger', 19, 6, 3);
    const cleric = this.add('cleric', 'Isaura', 'Cleric', 8, 12, 4);
    const rogue = this.add('rogue', 'Vex', 'Rogue', 27, 10, 3);
    const barbarian = this.add('barbarian', 'Torga', 'Barbarian', 25, 9, 3);
    const bard = this.add('bard', 'Pip', 'Bard', 20, 12, 3);
    const dwarf = this.add('dwarf', 'Durn', 'Smith', 25, 6, 5);
    this.add('keeper', 'Marta', 'Tavern keeper', 26, 4, 4);
    // Already settled when the page opens, so there is something to look at from the start.
    mage.tasks = [this.read()];
    for (const a of [knight, ranger, rogue, barbarian, dwarf])
      a.tasks = this.drinks(seats.get(key(a.at.x, a.at.y))!);
    cleric.tasks = [{ kind: 'go', label: 'going to the quest board', to: BOARD[2]! }, this.read()];
    bard.tasks = this.tavernPlan(bard);
  }

  private add(id: string, name: string, role: string, x: number, y: number, pace: number): Actor {
    const a: Actor = {
      alarmUntil: 0,
      at: { x, y },
      facing: 'down',
      from: { x, y },
      id,
      label: '',
      mug: false,
      name,
      pace,
      path: [],
      pose: 'stand',
      poseSince: 0,
      role,
      stepStart: 0,
      stepTicks: 0,
      tasks: [],
      until: 0,
      waited: 0,
    };
    this.actors.push(a);
    return a;
  }

  get casting(): boolean {
    return this.wantsCast || this.castTarget !== null || this.ball !== null;
  }

  requestFireball(): void {
    if (!this.casting)
      this.wantsCast = true;
  }

  burning(x: number, y: number): boolean {
    return this.fires.some(f => f.x === x && f.y === y);
  }

  occupant(x: number, y: number): Actor | undefined {
    return this.actors.find(a => a.at.x === x && a.at.y === y);
  }

  step(): void {
    this.tick++;
    this.fires = this.fires.filter(f => f.end > this.tick);
    this.stepFireball();
    for (const a of this.actors)
      this.stepActor(a);
  }

  // Habits

  private ticks(minS: number, maxS: number): number {
    return Math.round((minS + this.rng() * (maxS - minS)) * 10);
  }

  private read(): Task {
    return { facing: 'up', kind: 'do', label: 'reading the quest board', pose: 'stand', ticks: this.ticks(4, 9) };
  }

  private drinks(seat: Prop): Task[] {
    const out: Task[] = [];
    const sips = 3 + randomInt(4, this.rng);
    for (let i = 0; i < sips; i++) {
      out.push({ facing: seat.seat, kind: 'do', label: 'having a drink', mug: true, pose: 'sit', ticks: this.ticks(1.5, 4.5) });
      out.push({ facing: seat.seat, kind: 'do', label: 'having a drink', mug: true, pose: 'drink', ticks: 11 });
    }
    return out;
  }

  private free(t: Tile, self: Actor): boolean {
    return !this.burning(t.x, t.y) && !this.actors.some((a) => {
      if (a === self)
        return false;
      const goal = a.path.at(-1) ?? a.at;
      const planned = a.tasks.some(k => k.kind === 'go' && k.to.x === t.x && k.to.y === t.y);
      return planned || (goal.x === t.x && goal.y === t.y);
    });
  }

  private tavernPlan(a: Actor): Task[] {
    const seat = pick([...seats.values()].filter(s => s.tavern && this.free(s, a)), this.rng);
    const counter = pick(COUNTER.filter(c => this.free(c, a)), this.rng);
    if (!seat || !counter)
      return [];
    return [
      { kind: 'go', label: 'going to the bar', to: counter },
      { facing: 'up', kind: 'do', label: 'ordering a drink', pose: 'stand', ticks: this.ticks(2, 3) },
      { facing: 'up', kind: 'do', label: 'taking the mug', mug: true, pose: 'stand', ticks: 5 },
      { kind: 'go', label: 'finding a seat', to: seat },
      ...this.drinks(seat),
    ];
  }

  private plan(a: Actor): void {
    if (a.id === 'keeper') {
      const customer = this.actors.find(c => c.label === 'ordering a drink');
      const x = customer ? customer.at.x : 23 + randomInt(6, this.rng);
      a.tasks = [
        { kind: 'go', label: 'tending the bar', to: { x, y: 4 } },
        { facing: customer || this.rng() < 0.6 ? 'down' : 'up', kind: 'do', label: 'tending the bar', pose: 'stand', ticks: customer ? 12 : this.ticks(1, 4) },
      ];
      return;
    }
    const roll = this.rng();
    if (roll < 0.45) {
      a.tasks = this.tavernPlan(a);
    }
    else if (roll < 0.75) {
      const spot = pick(BOARD.filter(t => this.free(t, a)), this.rng);
      if (spot)
        a.tasks = [{ kind: 'go', label: 'going to the quest board', to: spot }, this.read()];
    }
    else if (roll < 0.88) {
      const seat = pick([...seats.values()].filter(s => !s.tavern && this.free(s, a)), this.rng);
      if (seat) {
        a.tasks = [
          { kind: 'go', label: 'going to sit down', to: seat },
          { facing: seat.seat, kind: 'do', label: 'resting', pose: 'sit', ticks: this.ticks(6, 12) },
        ];
      }
    }
    else {
      const to = { x: 6 + randomInt(18, this.rng), y: 16 };
      if (this.free(to, a)) {
        a.tasks = [
          { kind: 'go', label: 'stepping outside', to },
          { facing: 'down', kind: 'do', label: 'getting some air', pose: 'stand', ticks: this.ticks(2, 5) },
        ];
      }
    }
    if (a.tasks.length === 0)
      a.tasks = [{ kind: 'do', label: 'looking around', pose: 'stand', ticks: this.ticks(0.8, 2) }];
  }

  // Moving on the grid

  private route(a: Actor, to: Tile, avoidPeople: boolean): Tile[] | null {
    const inFire = this.burning(a.at.x, a.at.y);
    const open = (x: number, y: number): boolean => {
      if (!isFloor(x, y) || (!inFire && this.burning(x, y)))
        return false;
      if (x === to.x && y === to.y)
        return true;
      return !isSeat(x, y) && !(avoidPeople && this.occupant(x, y));
    };
    return findPath({
      from: a.at,
      // Diagonals only where both corners are open, so nobody cuts through a table edge or a door frame.
      neighbors: (x, y) => {
        const out: Tile[] = [];
        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            if ((dx !== 0 || dy !== 0) && (dx === 0 || dy === 0 || (open(x + dx, y) && open(x, y + dy))))
              out.push({ x: x + dx, y: y + dy });
          }
        }
        return out;
      },
      to,
      traversable: open,
    });
  }

  private setPose(a: Actor, pose: Pose): void {
    if (a.pose !== pose) {
      a.pose = pose;
      a.poseSince = this.tick;
    }
  }

  private face(a: Actor, to: Tile): void {
    const dx = to.x - a.at.x;
    const dy = to.y - a.at.y;
    if (Math.abs(dx) >= Math.abs(dy))
      a.facing = dx >= 0 ? 'right' : 'left';
    else
      a.facing = dy > 0 ? 'down' : 'up';
  }

  private stepActor(a: Actor): void {
    if (this.tick < a.stepStart + a.stepTicks)
      return;
    if (a.id === 'mage' && this.stepCast(a))
      return;
    if (a.path.length > 0) {
      this.takeStep(a);
      return;
    }
    if (this.tick < a.until)
      return;

    let task = a.tasks.shift();
    if (!task) {
      a.mug = false;
      this.plan(a);
      task = a.tasks.shift()!;
    }
    a.label = task.label;
    if (task.kind === 'do') {
      this.setPose(a, task.pose);
      a.mug = task.mug ?? false;
      a.facing = task.facing ?? a.facing;
      a.until = this.tick + task.ticks;
      return;
    }
    const path = this.route(a, task.to, true) ?? this.route(a, task.to, false);
    if (!path) {
      a.tasks = [];
      this.setPose(a, 'stand');
      a.until = this.tick + 5;
      return;
    }
    a.path = path;
    if (path.length > 0)
      this.takeStep(a);
  }

  private takeStep(a: Actor): void {
    const next = a.path[0]!;
    const inFire = this.burning(a.at.x, a.at.y);
    if (this.occupant(next.x, next.y) || (!inFire && this.burning(next.x, next.y))) {
      this.setPose(a, 'stand');
      a.waited++;
      if (a.waited > 3) {
        const detour = this.route(a, a.path.at(-1)!, true);
        if (detour)
          a.path = detour;
        else if (a.waited > 25)
          this.drop(a);
      }
      return;
    }
    a.waited = 0;
    this.face(a, next);
    a.path.shift();
    const diagonal = next.x !== a.at.x && next.y !== a.at.y;
    const hurry = this.tick < a.alarmUntil;
    a.from = a.at;
    a.at = next;
    a.stepStart = this.tick;
    a.stepTicks = Math.max(2, Math.round(a.pace * (diagonal ? 1.4 : 1) * (hurry ? 0.6 : 1)));
    this.setPose(a, 'walk');
  }

  private drop(a: Actor): void {
    a.path = [];
    a.tasks = [];
    a.until = 0;
    a.waited = 0;
    a.mug = false;
    this.setPose(a, 'stand');
  }

  // The fireball

  private aim(mage: Actor): Tile | undefined {
    const people = this.actors.filter(a => a !== mage);
    for (const [min, clear] of [[5, 2.3], [4, 1.5], [3, 1], [2, 0]] as const) {
      const spots: Tile[] = [];
      for (let x = 0; x < W; x++) {
        for (let y = 0; y < H; y++) {
          const d = Math.hypot(x - mage.at.x, y - mage.at.y);
          if (d < min || d > 10 || !isFloor(x, y) || isSeat(x, y) || !hasLineOfSight(SIGHT, mage.at.x, mage.at.y, x, y))
            continue;
          if (people.every(p => Math.hypot(p.at.x - x, p.at.y - y) > clear))
            spots.push({ x, y });
        }
      }
      const spot = pick(spots, this.rng);
      if (spot)
        return spot;
    }
    return undefined;
  }

  /** True while the mage is busy casting. */
  private stepCast(mage: Actor): boolean {
    if (this.castTarget) {
      if (this.tick >= this.castAt) {
        const to = this.castTarget;
        const ticks = Math.max(3, Math.round(Math.hypot(to.x - mage.at.x, to.y - mage.at.y) / 1.1));
        this.ball = { from: mage.at, start: this.tick, ticks, to };
        this.events.push({ type: 'throw' });
        this.castTarget = null;
        mage.until = this.tick + ticks + 12;
        mage.label = 'watching it burn';
      }
      return true;
    }
    if (!this.wantsCast)
      return false;
    this.wantsCast = false;
    const target = this.aim(mage);
    if (!target)
      return false;
    this.drop(mage);
    this.castTarget = target;
    this.castAt = this.tick + CAST_TICKS;
    this.face(mage, target);
    this.setPose(mage, 'cast');
    mage.label = 'casting a fireball';
    this.events.push({ by: mage, type: 'charge' });
    return true;
  }

  private stepFireball(): void {
    const ball = this.ball;
    if (!ball || this.tick < ball.start + ball.ticks)
      return;
    this.ball = null;
    const { x, y } = ball.to;
    this.events.push({ at: ball.to, type: 'boom' });
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        const d = Math.hypot(dx, dy);
        if (d < 2.1 && isFloor(x + dx, y + dy) && !isSeat(x + dx, y + dy) && hasLineOfSight(SIGHT, x, y, x + dx, y + dy))
          this.fires.push({ end: this.tick + BURN_TICKS - Math.round(d * 12) - randomInt(12, this.rng), start: this.tick + Math.round(d * 2), x: x + dx, y: y + dy });
      }
    }
    for (const a of this.actors) {
      const d = Math.hypot(a.at.x - x, a.at.y - y);
      if (d > 6 || a.id === 'mage')
        continue;
      a.alarmUntil = this.tick + 18;
      const next = a.path[0];
      if (d > 3 && !(next && this.burning(next.x, next.y)))
        continue;
      this.drop(a);
      this.face(a, ball.to);
      const refuge = this.refuge(a, ball.to);
      if (refuge) {
        a.tasks = [
          { kind: 'go', label: 'getting away from the fire', to: refuge },
          { kind: 'do', label: 'staring at the fire', pose: 'stand', ticks: this.ticks(1.5, 3) },
        ];
      }
    }
  }

  private refuge(a: Actor, fire: Tile): Tile | undefined {
    let best: Tile | undefined;
    let bestScore = Infinity;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dy = -5; dy <= 5; dy++) {
        const t = { x: a.at.x + dx, y: a.at.y + dy };
        const away = Math.hypot(t.x - fire.x, t.y - fire.y);
        if (away < 3.5 || !isFloor(t.x, t.y) || isSeat(t.x, t.y) || !this.free(t, a))
          continue;
        const path = this.route(a, t, false);
        if (path && path.length < bestScore) {
          bestScore = path.length;
          best = t;
        }
      }
    }
    return best;
  }
}
