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

const seatedIn = (actor: ActorSnapshot): boolean => actor.pose === 'sit' || actor.pose === 'drink';

/** Where each action is done, and how it looks there. */
const PLACES: Record<Exclude<Action, 'lookingAround'>, (actor: ActorSnapshot) => boolean> = {
  browsing: actor => !!at('shopSpot', actor) && actor.pose === 'stand' && actor.facing === 'up',
  // Ways to go: nobody stays put on one.
  goingHome: () => false,
  goingToBed: () => false,
  sleeping: actor => !!at('bed', actor) && actor.pose === 'sleep',
  tendingShop: actor => actor.staff === 'shopkeeper' && !!at('serveSpot', actor) && groundAt(actor.x, actor.y) === 'shop' && actor.pose === 'stand',
  drinking: actor => !!at('seat', actor) && groundAt(actor.x, actor.y) === 'tavern' && seatedIn(actor) && actor.held === 'mug',
  ordering: actor => !!at('barSpot', actor) && actor.pose === 'stand' && actor.facing === 'up',
  readingBoard: actor => !!at('boardSpot', actor) && actor.pose === 'stand' && actor.facing === 'up',
  sitting: actor => !!at('seat', actor) && groundAt(actor.x, actor.y) === 'hall' && actor.pose === 'sit',
  takingAir: actor => !!at('airSpot', actor) && actor.pose === 'stand',
  tendingBar: actor => actor.staff === 'keeper' && !!at('serveSpot', actor) && groundAt(actor.x, actor.y) === 'tavern' && actor.pose === 'stand',
};

/** Everything a run does against the rules of the map, of the day and of going on a quest. */
function watch(seed: number): { departures: number; done: Set<Action>; faults: string[]; served: number; sippers: number } {
  const sim = new Simulation({ seed });
  const keeperId = sim.scene().actors.find(actor => actor.staff === 'keeper')!.id;
  /** The bed each sleeper has been seen in. */
  const beds = new Map<number, string>();
  let served = 0;
  const sipped = new Set<number>();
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
      if (isBlocked(x, y) && !at('seat', actor) && !at('bed', actor))
        fault(`${id} stands on a blocked tile ${x},${y}`);
      if (pose === 'sleep') {
        const bed = beds.get(id) ?? `${x},${y}`;
        if (bed !== `${x},${y}` || [...beds].some(([other, taken]) => other !== id && taken === bed && now.has(other) && now.get(other)!.pose === 'sleep'))
          fault(`${id} sleeps in a bed that is not their own, at ${x},${y}`);
        beds.set(id, bed);
      }

      const last = before.get(id);
      const moved = !last || last.x !== x || last.y !== y;
      // Someone who has just taken up something else may stand blocked on their first step there.
      if (moved || last.action !== actor.action)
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
      if (seatedIn(actor))
        seated.add(id);

      if (actor.held === 'mug' && actor.action !== 'ordering' && actor.action !== 'drinking')
        fault(`${id} carries a mug while ${actor.action}`);
      // A mug is only ever picked up off the bar, with the keeper across it.
      if (last?.held === 'nothing' && actor.held === 'mug') {
        const keeper = now.get(keeperId);
        if (!at('barSpot', actor) || keeper?.x !== x || keeper.facing !== 'down' || keeper.pose !== 'stand')
          fault(`${id} takes a mug at ${x},${y} with nobody to hand it over`);
        else
          served++;
      }
      if (pose === 'drink')
        sipped.add(id);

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
    const { hour } = clockOf(tick);
    const staff = actors.filter(actor => actor.staff).length;
    if (hourly && hour >= 8 && hour < 23 && staff !== 2)
      fault(`${staff} of the staff are in at ${hour}:00`);
    // They have left by midnight, and nobody is back before 07:00.
    if (hourly && hour < 7 && staff !== 0)
      fault(`${staff} of the staff are still in at ${hour}:00`);
    if (hourly && hour >= 2 && hour < 5) {
      for (const actor of actors) {
        if (actor.action !== 'sleeping' && actor.action !== 'goingToBed')
          fault(`${actor.id} is up at ${hour}:00, ${actor.action}`);
      }
    }
    if (!hourly && !fresh.some(e => e.type === 'partyDeparted' || e.type === 'partyReturned'))
      continue;

    const { adventurers } = sim.snapshot();
    const onMap = adventurers.filter(a => a.activity !== 'onQuest').map(a => a.id);
    if (onMap.join() !== actors.filter(a => !a.staff).map(a => a.id).join())
      fault('the map does not show exactly those at home');
    for (const a of adventurers) {
      const action = now.get(a.id)?.action;
      if (a.action !== action)
        fault(`${a.id} is ${a.action} in the roster and ${action} on the map`);
      if (a.activity === 'resting' && action !== 'goingToBed' && action !== 'sleeping' && action !== 'lookingAround')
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
  return { departures, done, faults, served, sippers: sipped.size };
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

  it('has people drinking, browsing, reading the board, sitting, taking the air and sleeping, and staff at work', () => {
    expect([...run.done].sort()).toEqual(['browsing', 'drinking', 'ordering', 'readingBoard', 'sitting', 'sleeping', 'takingAir', 'tendingBar', 'tendingShop']);
    expect(run.served).toBeGreaterThan(10);
    expect(run.sippers).toBeGreaterThan(1);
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

    // Eight adventurers, the tavern keeper and the shopkeeper.
    expect(actors).toHaveLength(10);
    expect(actors.filter(actor => !PLACES[actor.action as keyof typeof PLACES]?.(actor))).toEqual([]);
    expect(actors.filter(actor => actor.action === 'drinking').length).toBeGreaterThan(0);
  });
});
