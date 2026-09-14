import type { RandomFn } from '@pierre/ecs/modules/rng';

import { pick, randomInt } from '@pierre/ecs/modules/rng';

export type EquipSlot = 'accessory' | 'armor' | 'weapon';

/** Flat combat modifiers an item contributes; all default to 0. */
export interface ItemMods {
  readonly attack: number;
  readonly defense: number;
  readonly maxHp: number;
  readonly speed: number;
}

/** An item without its instance id — the pure output of loot/shop generation. */
export interface ItemSpec {
  readonly mods: ItemMods;
  readonly name: string;
  readonly price: number;
  readonly slot: EquipSlot;
  readonly tier: number;
}

/** A concrete item instance; `id` is assigned by the Simulation (never RNG). */
export interface Item extends ItemSpec {
  readonly id: number;
}

/** What an adventurer has equipped — at most one item per slot. */
export interface EquipmentSet {
  accessory?: Item;
  armor?: Item;
  weapon?: Item;
}

const SLOTS: readonly EquipSlot[] = ['accessory', 'armor', 'weapon'];

const QUALITIES: readonly string[] = ['Cracked', 'Plain', 'Fine', 'Sturdy', 'Gleaming', 'Runed', 'Ancient'];

const NOUNS: Record<EquipSlot, readonly string[]> = {
  accessory: ['Ring', 'Amulet', 'Charm', 'Cloak', 'Band'],
  armor: ['Mail', 'Plate', 'Robe', 'Leathers', 'Cuirass'],
  weapon: ['Sword', 'Axe', 'Dagger', 'Staff', 'Bow', 'Mace'],
};

/** A single scalar for comparing items — how much combat value they carry. */
export function itemScore(mods: ItemMods): number {
  return mods.attack + mods.defense + mods.maxHp * 0.25 + mods.speed;
}

function priceFor(mods: ItemMods, tier: number): number {
  return Math.max(1, Math.round(itemScore(mods) * (3 + tier)));
}

/**
 * SEAM: what the guild pays for an item it buys back second-hand. North star:
 * market valuation from scarcity and demand; now a flat fraction of the item's
 * nominal price, never nothing.
 */
export function sellValue(item: Item, fraction: number): number {
  return Math.max(1, Math.floor(item.price * fraction));
}

function rollMods(rand: RandomFn, slot: EquipSlot, tier: number): ItemMods {
  const roll = (base: number): number => Math.round(base * tier * (0.6 + rand() * 0.8));
  switch (slot) {
    case 'accessory':
      return { attack: roll(0.6), defense: roll(0.6), maxHp: roll(1), speed: 1 + roll(0.6) };
    case 'armor':
      return { attack: 0, defense: 1 + roll(1.4), maxHp: roll(4), speed: 0 };
    case 'weapon':
      return { attack: 1 + roll(2), defense: 0, maxHp: 0, speed: roll(0.3) };
  }
}

/**
 * SEAM: generates one item for a slot at a tier from the seeded RNG. North star:
 * loot tables keyed to monster/biome with rarity tiers and affixes. Now: flat
 * per-slot mod rolls with a quality-word name.
 */
export function makeItem(rand: RandomFn, tier: number, slot?: EquipSlot): ItemSpec {
  const chosen = slot ?? pick(SLOTS, rand) ?? 'weapon';
  const mods = rollMods(rand, chosen, tier);
  const quality = QUALITIES[Math.min(QUALITIES.length - 1, tier - 1 + randomInt(2, rand))] ?? 'Plain';
  const noun = pick(NOUNS[chosen], rand) ?? 'Trinket';
  return { mods, name: `${quality} ${noun}`, price: priceFor(mods, tier), slot: chosen, tier };
}

/**
 * SEAM: what a successful quest drops into the shop. North star: proper loot
 * tables with rarity and materials. Now: a ~50% chance of one item at the quest
 * tier (occasionally two on higher tiers).
 */
export function rollLoot(rand: RandomFn, tier: number): ItemSpec[] {
  if (rand() >= 0.5)
    return [];
  const items = [makeItem(rand, tier)];
  if (tier >= 4 && rand() < 0.3)
    items.push(makeItem(rand, tier));
  return items;
}
