/** A tick is a tenth of a second at 1×, so an in-game hour takes 30 seconds to watch. */
export const TICKS_PER_HOUR = 300;
export const HOURS_PER_DAY = 24;
export const TICKS_PER_DAY = TICKS_PER_HOUR * HOURS_PER_DAY;
/** How long a mug is at the mouth: the drawing raises and lowers it over this. */
export const SIP_TICKS = 11;

/** The hour of day 1 at tick 0. */
const OPENING_HOUR = 8;

/** The day (from 1) and the hour of the day (0 to 23) a tick falls in. */
export function clockOf(tick: number): { day: number; hour: number } {
  const hours = OPENING_HOUR + Math.floor(tick / TICKS_PER_HOUR);
  return { day: Math.floor(hours / HOURS_PER_DAY) + 1, hour: hours % HOURS_PER_DAY };
}

/** The hour of the day a tick falls in, with the part of it gone by: 8.5 is 08:30. */
export function hourAt(tick: number): number {
  return clockOf(tick).hour + (tick % TICKS_PER_HOUR) / TICKS_PER_HOUR;
}

/**
 * How many whole units of a per-hour rate fall due on this tick, so that a
 * whole-numbered pool such as HP can grow at any rate.
 */
export function dueThisTick(perHour: number, tick: number): number {
  return Math.floor(tick * perHour / TICKS_PER_HOUR) - Math.floor((tick - 1) * perHour / TICKS_PER_HOUR);
}

export interface SimTunables {
  /** Open quests to keep on the quest board. */
  readonly questBoardTarget: number;
  /** HP a resting adventurer recovers an hour. */
  readonly restHealPerHour: number;
  /** Chance an hour that one of the idle adventurers trains a little while waiting. */
  readonly idleTrainChancePerHour: number;

  /** Recruitment: the chance an hour ∝ (1 − roster/softCap), never above hardCap. */
  readonly recruitChancePerHour: number;
  readonly rosterSoftCap: number;
  readonly rosterHardCap: number;
  /** Adventurers the guild opens with. */
  readonly startingRoster: number;

  /** Fraction of an item's nominal price the guild pays when buying it back. */
  readonly sellFraction: number;
  /** Fraction of a quest's gold the guild keeps; the rest is split among the party. */
  readonly guildCutFraction: number;

  /** Parties set out from this hour of the day, and no longer from `departUntilHour`. */
  readonly departFromHour: number;
  readonly departUntilHour: number;
  /** Hours an adventurer spends at home after a quest before being called again. */
  readonly restedAfterHours: number;
  /** One adventurer in this many, rounded up and counting the wounded, always stays home. */
  readonly stayHomeOneIn: number;
}

/** Central tunables for the simulation. Tweak here, not scattered in systems. */
export const SimConfig: SimTunables = {
  questBoardTarget: 5,
  restHealPerHour: 10,
  idleTrainChancePerHour: 0.25,
  recruitChancePerHour: 0.1,
  rosterSoftCap: 14,
  rosterHardCap: 20,
  startingRoster: 8,
  sellFraction: 0.5,
  guildCutFraction: 0.4,
  departFromHour: 7,
  departUntilHour: 15,
  restedAfterHours: 6,
  stayHomeOneIn: 3,
};
