import type { EntityId } from '@pierre/ecs/entity-id';

import type { Archetype } from './character/archetypes.ts';
import type { CombatMods, CombatStats, Stats } from './character/derive.ts';
import type { ActivityState } from './components/activity.ts';
import type { EquipmentSet, Item } from './economy/items.ts';
import type { SimContext, SimState } from './state.ts';

import { ARCHETYPES } from './character/archetypes.ts';
import { deriveCombat, xpForLevel } from './character/derive.ts';
import { AssignmentDef } from './components/assignment.ts';

/**
 * A creature as the rest of the sim sees it: one consistent, read-only copy of
 * everything stored about it across the component stores, plus its derived
 * combat numbers. Built fresh on each call, so it never goes stale silently.
 */
export interface CreatureView {
  readonly activity: ActivityState;
  readonly archetype: Archetype;
  readonly combat: CombatStats;
  readonly equipment: EquipmentSet;
  readonly gold: number;
  readonly hp: number;
  readonly id: EntityId;
  readonly level: number;
  readonly maxHp: number;
  readonly name: string;
  readonly stats: Stats;
  readonly xp: number;
}

/** Combined combat bonus from everything a creature has equipped. */
function equipMods(state: SimState, id: EntityId): CombatMods {
  const set = state.equipment.get(id);
  const mods = { attack: 0, defense: 0, maxHp: 0, speed: 0 };
  if (!set)
    return mods;
  for (const item of [set.weapon, set.armor, set.accessory]) {
    if (!item)
      continue;
    mods.attack += item.mods.attack;
    mods.defense += item.mods.defense;
    mods.maxHp += item.mods.maxHp;
    mods.speed += item.mods.speed;
  }
  return mods;
}

/** The creature's view, or undefined when it lacks identity, stats, progress or vitals. */
export function creature(state: SimState, id: EntityId): CreatureView | undefined {
  const identity = state.stores.identity.get(id);
  const stats = state.stores.stats.get(id);
  const progress = state.stores.progress.get(id);
  const vitals = state.stores.vitals.get(id);
  if (!identity || !stats || !progress || !vitals)
    return undefined;
  return {
    activity: state.stores.activity.get(id)?.state ?? 'idle',
    archetype: identity.archetype,
    combat: deriveCombat({ archetype: identity.archetype, level: progress.level, mods: equipMods(state, id), stats }),
    equipment: { ...(state.equipment.get(id) ?? {}) },
    gold: state.stores.wallet.get(id)?.gold ?? 0,
    hp: vitals.hp,
    id,
    level: progress.level,
    maxHp: vitals.maxHp,
    name: identity.name,
    stats: { ...stats },
    xp: progress.xp,
  };
}

/** The members of a quest's party, in entity-id order. */
export function partyOf(state: SimState, questId: EntityId): EntityId[] {
  const out: EntityId[] = [];
  for (const [entity, assignment] of state.world.query(AssignmentDef)) {
    if (assignment.questId === questId)
      out.push(entity);
  }
  return out.sort((a, b) => a - b);
}

/**
 * The single owner of the cached `maxHp`: recompute it from stats, level and
 * gear, growing the pool by the increase so wounds are preserved.
 */
export function refreshDerived(state: SimState, id: EntityId): void {
  const view = creature(state, id);
  const vitals = state.stores.vitals.get(id);
  if (!view || !vitals)
    return;
  const gain = Math.max(0, view.combat.maxHp - vitals.maxHp);
  vitals.maxHp = view.combat.maxHp;
  vitals.hp = Math.min(view.combat.maxHp, vitals.hp + gain);
  state.stores.vitals.set(id, vitals);
}

/** Fill the item's slot and refresh derived stats. Returns the item it displaced, if any. */
export function equip(state: SimState, id: EntityId, item: Item): Item | undefined {
  const set = state.equipment.get(id) ?? {};
  const replaced = set[item.slot];
  set[item.slot] = item;
  state.equipment.set(id, set);
  refreshDerived(state, id);
  return replaced;
}

/** Add XP, applying level-ups (stat growth, a bigger HP pool) and narrating each one. */
export function grantXp(state: SimState, ctx: SimContext, id: EntityId, amount: number): void {
  const identity = state.stores.identity.get(id);
  const stats = state.stores.stats.get(id);
  const progress = state.stores.progress.get(id);
  if (!identity || !stats || !progress || !state.stores.vitals.get(id))
    return;

  progress.xp += amount;
  let leveled = false;
  while (progress.xp >= xpForLevel(progress.level)) {
    progress.xp -= xpForLevel(progress.level);
    progress.level++;
    const growth = ARCHETYPES[identity.archetype].growth;
    stats.str += growth.str;
    stats.dex += growth.dex;
    stats.int += growth.int;
    stats.vit += growth.vit;
    leveled = true;
  }

  state.stores.progress.set(id, progress);
  if (!leveled)
    return;
  state.stores.stats.set(id, stats);
  refreshDerived(state, id);
  ctx.chronicle.record(state.tick, { type: 'adventurerLevelled', adventurer: id, level: progress.level, name: identity.name });
}

export function addGold(state: SimState, id: EntityId, amount: number): void {
  const wallet = state.stores.wallet.get(id);
  if (!wallet)
    return;
  wallet.gold += amount;
  state.stores.wallet.set(id, wallet);
}

export function setActivity(state: SimState, id: EntityId, activity: ActivityState): void {
  state.stores.activity.set(id, { state: activity });
}
