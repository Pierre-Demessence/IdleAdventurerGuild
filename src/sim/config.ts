/** Central tunables for the simulation. Tweak here, not scattered in systems. */
export const SimConfig = {
  /** Idle adventurers to keep on the quest board. */
  questBoardTarget: 5,
  /** HP restored per tick to a resting adventurer. */
  restHealPerTick: 3,
  /** Chance/tick an idle adventurer trains a little while waiting. */
  idleTrainChance: 0.25,

  /** Recruitment: chance/tick ∝ (1 − roster/softCap), never above hardCap. */
  recruitBaseChance: 0.03,
  rosterSoftCap: 14,
  rosterHardCap: 20,
  /** Adventurers the guild opens with. */
  startingRoster: 6,

  /** Fraction of an item's nominal price the guild pays when buying it back. */
  sellFraction: 0.5,
  /** Fraction of a quest's gold the guild keeps; the rest is split among the party. */
  guildCutFraction: 0.4,
  /** Chance/tick an idle adventurer browses the shop for an upgrade. */
  shopBrowseChance: 0.35,
} as const;
