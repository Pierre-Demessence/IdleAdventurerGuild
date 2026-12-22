// Long runs that watch every tick, in a file of their own so they run in parallel.
import type { ChronicleEvent } from './chronicle.ts';
import type { Furniture, FurnitureUse } from './place/guild-map.ts';
import type { Action } from './place/plan.ts';
import type { ActorSnapshot } from './snapshot.ts';

import { beforeAll, describe, expect, it } from 'vitest';

import { clockOf, TICKS_PER_DAY, TICKS_PER_HOUR } from './config.ts';
import { FURNITURE, groundAt, isBlocked } from './place/guild-map.ts';
import { Simulation } from './simulation.ts';

const SEEDS = [1, 2, 3, 5, 42];
const DAYS = 2;
/** Longer than anyone waits for a tile, so whoever stays put this long is at what they do. */
const SETTLED = 30;

function at(use: FurnitureUse, { x, y }: ActorSnapshot): Furniture | undefined {
  return FURNITURE.find(item => item.use === use && item.x === x && item.y === y);
}

/** Where each action is done, and how it looks there. */
const PLACES: Record<Exclude<Action, 'lookingAround'>, (actor: ActorSnapshot) => boolean> = {
  readingBoard: actor => !!at('boardSpot', actor) && actor.pose === 'stand' && actor.facing === 'up',
  sitting: actor => !!at('seat', actor) && groundAt(actor.x, actor.y) === 'hall' && actor.pose === 'sit',
  takingAir: actor => !!at('airSpot', actor) && actor.pose === 'stand',
};

/** Everything a run does against the rules of the map and of going on a quest. */
function watch(seed: number): { departures: number; done: Set<Action>; faults: string[] } {
  const sim = new Simulation({ seed });
  const faults: string[] = [];
  const done = new Set<Action>();
  const events: ChronicleEvent[] = [];
  sim.chronicle.subscribe(event => events.push(event));

  let before = new Map<number, ActorSnapshot>();
  const stillSince = new Map<number, number>();
  /** Who has sat on the seat they are on. */
  const seated = new Set<number>();
  const parties = new Map<number, readonly number[]>();
  const cameHome = new Map<number, number>();
  let departures = 0;

  for (let i = 0; i < DAYS * TICKS_PER_DAY; i++) {
    sim.step();
    const { actors, tick } = sim.scene();
    const fault = (what: string): void => void faults.push(`tick ${tick}: ${what}`);
    const now = new Map(actors.map(actor => [actor.id, actor]));

    if (new Set(actors.map(a => `${a.x},${a.y}`)).size !== actors.length)
      fault('two share a tile');
    for (const actor of actors) {
      const { id, pose, x, y } = actor;
      if (isBlocked(x, y) && !at('seat', actor))
        fault(`${id} stands on a blocked tile ${x},${y}`);

      const last = before.get(id);
      const moved = !last || last.x !== x || last.y !== y;
      if (moved)
        stillSince.set(id, tick);
      if (last && moved) {
        const [dx, dy] = [x - last.x, y - last.y];
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1)
          fault(`${id} jumps from ${last.x},${last.y} to ${x},${y}`);
        if (dx && dy && (isBlocked(last.x + dx, last.y) || isBlocked(last.x, last.y + dy)))
          fault(`${id} cuts the corner from ${last.x},${last.y} to ${x},${y}`);
        if (at('seat', last) && !seated.has(id))
          fault(`${id} walks through the seat at ${last.x},${last.y}`);
        seated.delete(id);
      }
      if (pose === 'sit')
        seated.add(id);

      if (actor.action !== 'lookingAround' && tick - stillSince.get(id)! >= SETTLED) {
        if (PLACES[actor.action](actor))
          done.add(actor.action);
        else
          fault(`${id} is ${actor.action} at ${x},${y}, ${pose}`);
      }
    }
    before = now;

    const fresh = events.splice(0);
    const hourly = tick % TICKS_PER_HOUR === 0;
    if (!hourly && !fresh.some(e => e.type === 'partyDeparted' || e.type === 'partyReturned'))
      continue;

    const { adventurers } = sim.snapshot();
    const onMap = adventurers.filter(a => a.activity !== 'onQuest').map(a => a.id);
    if (onMap.join() !== actors.map(a => a.id).join())
      fault('the map does not show exactly those at home');
    for (const a of adventurers) {
      const action = now.get(a.id)?.action;
      if (a.activity === 'resting' && action !== 'sitting' && action !== 'lookingAround')
        fault(`${a.id} is wounded and ${action}`);
    }

    for (const event of fresh) {
      if (event.type === 'partyReturned') {
        for (const id of parties.get(event.quest)!) {
          const actor = now.get(id);
          if (!actor)
            continue;
          cameHome.set(id, tick);
          if (groundAt(actor.x, actor.y) !== 'path')
            fault(`${id} comes back away from the road, at ${actor.x},${actor.y}`);
        }
      }
      if (event.type !== 'partyDeparted')
        continue;
      departures++;
      parties.set(event.quest, event.members);
      const { hour } = clockOf(tick);
      if (hour < 7 || hour >= 15)
        fault(`a party leaves at ${hour}:00`);
      if (onMap.length < Math.ceil(adventurers.length / 3))
        fault(`${onMap.length} of ${adventurers.length} are left at home`);
      for (const id of event.members) {
        const member = adventurers.find(a => a.id === id)!;
        if (member.hp < member.maxHp)
          fault(`${id} leaves wounded`);
        if (tick - (cameHome.get(id) ?? -Infinity) < 6 * TICKS_PER_HOUR)
          fault(`${id} leaves again too soon`);
      }
    }
  }
  return { departures, done, faults };
}

describe.each(SEEDS)('the guild watched tick by tick, seed %i', (seed) => {
  let run: ReturnType<typeof watch>;
  beforeAll(() => {
    run = watch(seed);
  }, 60_000);

  it('keeps everyone to the rules of the map and of going on a quest', () => {
    expect(run.faults.slice(0, 10)).toEqual([]);
    expect(run.departures).toBeGreaterThan(0);
  });

  it('has people reading the board, sitting and taking the air', () => {
    expect([...run.done].sort()).toEqual(['readingBoard', 'sitting', 'takingAir']);
  });
});

describe('the scene', () => {
  it('is the same for the same seed', () => {
    const scenes = (): unknown[] => {
      const sim = new Simulation({ seed: 42 });
      return Array.from({ length: 24 }, () => {
        for (let i = 0; i < TICKS_PER_HOUR; i++) sim.step();
        return sim.scene();
      });
    };

    expect(scenes()).toEqual(scenes());
  });

  it('opens with everyone already there, in the middle of something', () => {
    const { actors } = new Simulation({ seed: 42 }).scene();

    expect(actors).toHaveLength(8);
    expect(actors.filter(actor => !PLACES[actor.action as keyof typeof PLACES]?.(actor))).toEqual([]);
  });
});
