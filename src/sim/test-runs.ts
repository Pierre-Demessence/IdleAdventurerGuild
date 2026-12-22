import type { Furniture, FurnitureUse } from './place/guild-map.ts';
import type { Action } from './place/plan.ts';
import type { SimulationOptions } from './simulation.ts';
import type { ActorSnapshot, RosterSnapshot } from './snapshot.ts';

import { TICKS_PER_DAY } from './config.ts';
import { FURNITURE, groundAt } from './place/guild-map.ts';
import { Simulation } from './simulation.ts';

/** The furniture of one use that someone is on. */
export function at(use: FurnitureUse, { x, y }: ActorSnapshot): Furniture | undefined {
  return FURNITURE.find(item => item.use === use && item.x === x && item.y === y);
}

export const seatedIn = (actor: ActorSnapshot): boolean => actor.pose === 'sit' || actor.pose === 'drink';

/** Where each action is done, and how it looks there. */
export const PLACES: Record<Exclude<Action, 'lookingAround'>, (actor: ActorSnapshot) => boolean> = {
  browsing: actor => !!at('shopSpot', actor) && actor.pose === 'stand' && actor.facing === 'up',
  joiningParty: actor => !!at('meetingSpot', actor) && actor.pose === 'stand',
  // Ways to go: nobody stays put on one.
  arriving: () => false,
  comingHome: () => false,
  goingHome: () => false,
  goingToBed: () => false,
  settingOut: () => false,
  sleeping: actor => !!at('bed', actor) && actor.pose === 'sleep',
  tendingShop: actor => actor.staff === 'shopkeeper' && !!at('serveSpot', actor) && groundAt(actor.x, actor.y) === 'shop' && actor.pose === 'stand',
  drinking: actor => !!at('seat', actor) && groundAt(actor.x, actor.y) === 'tavern' && seatedIn(actor) && actor.held === 'mug',
  ordering: actor => !!at('barSpot', actor) && actor.pose === 'stand' && actor.facing === 'up',
  readingBoard: actor => !!at('boardSpot', actor) && actor.pose === 'stand' && actor.facing === 'up',
  sitting: actor => !!at('seat', actor) && groundAt(actor.x, actor.y) === 'hall' && actor.pose === 'sit',
  takingAir: actor => !!at('airSpot', actor) && actor.pose === 'stand',
  tendingBar: actor => actor.staff === 'keeper' && !!at('serveSpot', actor) && groundAt(actor.x, actor.y) === 'tavern' && actor.pose === 'stand',
};

/** Steps a simulation through whole in-game days, for the tests. */
export function runDays(sim: Simulation, days: number): void {
  for (let i = 0; i < days * TICKS_PER_DAY; i++) sim.step();
}

/** The guild a fresh run ends up with after some days. */
export function runGuild(options: SimulationOptions, days: number): RosterSnapshot {
  const sim = new Simulation(options);
  runDays(sim, days);
  return sim.snapshot();
}
