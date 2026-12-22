import type { Archetype, Role } from '../sim/character/archetypes.ts';
import type { StaffRole } from '../sim/character/staff.ts';
import type { ActivityState } from '../sim/components/activity.ts';
import type { EquipSlot, ItemMods } from '../sim/economy/items.ts';
import type { Action } from '../sim/place/plan.ts';
import type { QuestPhase, QuestType } from '../sim/quest/quests.ts';
import type { ChronicleKind } from './narrate.ts';

import { clockOf } from '../sim/config.ts';

/**
 * Display labels live here, not in `src/sim/`: the sim holds data, and its words
 * are the UI's.
 */

export const EQUIP_SLOTS: readonly EquipSlot[] = ['weapon', 'armor', 'accessory'];

/** Filter order for the log — the streams you watch most come first. */
export const CHRONICLE_KINDS: readonly ChronicleKind[] = ['quest', 'combat', 'adventurer', 'economy', 'guild'];

/** Joins truthy class names, skipping `false`/`undefined` from conditionals. */
export function cx(...parts: (false | string | undefined)[]): string {
  return parts.filter(Boolean).join(' ');
}

/** Thousands-separated whole number, so digit grouping stays consistent. */
export function formatNumber(value: number): string {
  return value.toLocaleString();
}

/** A tick on the guild's clock, to the hour: `Day 1, 08:00`. */
export function formatTime(tick: number): string {
  const { day, hour } = clockOf(tick);
  return `Day ${formatNumber(day)}, ${String(hour).padStart(2, '0')}:00`;
}

/** What a credit's source link shows: an OpenGameArt page by its name, any other address without its scheme. */
export function sourceLabel(url: string): string {
  return url.replace(/^https?:\/\/(opengameart\.org\/content\/(?=.))?/, '');
}

const ARCHETYPE_LABELS: Record<Archetype, string> = {
  cleric: 'Cleric',
  mage: 'Mage',
  ranger: 'Ranger',
  rogue: 'Rogue',
  warrior: 'Warrior',
};

const ROLE_LABELS: Record<Role, string> = {
  dps: 'Damage',
  healer: 'Healer',
  support: 'Support',
  tank: 'Tank',
};

const ACTIVITY_LABELS: Record<ActivityState, string> = {
  idle: 'Idle',
  onQuest: 'On quest',
  resting: 'Resting',
};

const ACTION_LABELS: Record<Action, string> = {
  arriving: 'Arriving',
  browsing: 'Browsing the shop',
  comingHome: 'Coming home',
  drinking: 'Having a drink',
  goingHome: 'Going home',
  goingToBed: 'Going to bed',
  joiningParty: 'Joining a party',
  lookingAround: 'Looking around',
  ordering: 'Getting a drink',
  readingBoard: 'Reading the board',
  settingOut: 'Setting out',
  sitting: 'Sitting',
  sleeping: 'Sleeping',
  takingAir: 'Taking the air',
  tendingBar: 'Tending the bar',
  tendingShop: 'Minding the shop',
};

const STAFF_LABELS: Record<StaffRole, string> = { keeper: 'Tavern keeper', shopkeeper: 'Shopkeeper' };

const QUEST_TYPE_LABELS: Record<QuestType, string> = {
  clearDungeon: 'Clear a dungeon',
  escort: 'Escort a caravan',
  gather: 'Gather rare herbs',
  huntBounty: 'Hunt a bounty',
  retrieve: 'Retrieve an artifact',
};

const QUEST_PHASE_LABELS: Record<QuestPhase, string> = {
  done: 'Resolved',
  gathering: 'Gathering',
  open: 'Open',
  outbound: 'Travelling out',
  returning: 'Returning',
};

const CHRONICLE_KIND_LABELS: Record<ChronicleKind, string> = {
  adventurer: 'Adventurers',
  combat: 'Combat',
  economy: 'Economy',
  guild: 'Guild',
  quest: 'Quests',
};

export function archetypeLabel(archetype: Archetype): string {
  return ARCHETYPE_LABELS[archetype];
}

export function roleLabel(role: Role): string {
  return ROLE_LABELS[role];
}

export function staffLabel(role: StaffRole): string {
  return STAFF_LABELS[role];
}

export function actionLabel(action: Action): string {
  return ACTION_LABELS[action];
}

/** What an adventurer is up to: what they are at on the map, or why they are not on it. */
export function doingLabel({ action, activity }: { readonly action?: Action; readonly activity: ActivityState }): string {
  return action ? ACTION_LABELS[action] : ACTIVITY_LABELS[activity];
}

export function questTypeLabel(type: QuestType): string {
  return QUEST_TYPE_LABELS[type];
}

export function questPhaseLabel(phase: QuestPhase): string {
  return QUEST_PHASE_LABELS[phase];
}

export function chronicleKindLabel(kind: ChronicleKind): string {
  return CHRONICLE_KIND_LABELS[kind];
}

/** Human-readable list of an item's flat bonuses, e.g. `+4 ATK · +2 DEF`. */
export function modSummary(mods: ItemMods): string {
  const parts: string[] = [];
  if (mods.attack)
    parts.push(`+${mods.attack} ATK`);
  if (mods.defense)
    parts.push(`+${mods.defense} DEF`);
  if (mods.maxHp)
    parts.push(`+${mods.maxHp} HP`);
  if (mods.speed)
    parts.push(`+${mods.speed} SPD`);
  return parts.length > 0 ? parts.join(' · ') : 'no bonuses';
}

/**
 * Fill of a meter in percent, clamped to `0..100`. Not rounded, so a slow bar
 * moves smoothly; round it to print it.
 */
export function percent(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0)
    return 0;
  return Math.max(0, Math.min(100, (value / max) * 100));
}

export type MeterTone = 'crit' | 'ok' | 'warn' | 'xp';

/** HP meter colour band: green above half, amber above a fifth, else red. */
export function hpTone(hp: number, maxHp: number): MeterTone {
  const ratio = maxHp > 0 ? hp / maxHp : 0;
  if (ratio <= 0.2)
    return 'crit';
  if (ratio <= 0.5)
    return 'warn';
  return 'ok';
}

export type BadgeTone = 'accent' | 'danger' | 'gold' | 'idle' | 'muted' | 'ok' | 'warn';

export function activityTone(activity: ActivityState): BadgeTone {
  switch (activity) {
    case 'onQuest':
      return 'accent';
    case 'resting':
      return 'warn';
    case 'idle':
      return 'idle';
  }
}

export function questPhaseTone(phase: QuestPhase): BadgeTone {
  switch (phase) {
    case 'open':
      return 'accent';
    case 'gathering':
    case 'outbound':
    case 'returning':
      return 'warn';
    case 'done':
      return 'ok';
  }
}

/**
 * Each stream reads as its own colour, so a glance at the log separates the
 * story beats from the bookkeeping.
 */
export function chronicleKindTone(kind: ChronicleKind): BadgeTone {
  switch (kind) {
    case 'quest':
      return 'accent';
    case 'combat':
      return 'danger';
    case 'adventurer':
      return 'ok';
    case 'economy':
      return 'gold';
    case 'guild':
      return 'muted';
  }
}

const TIER_TONES: readonly BadgeTone[] = ['muted', 'ok', 'accent', 'warn', 'gold', 'danger'];

/** Rarity ramp for quest tiers 1..5 — higher tier reads hotter. */
export function tierTone(tier: number): BadgeTone {
  return TIER_TONES[Math.max(0, Math.min(TIER_TONES.length - 1, tier))] ?? 'muted';
}
