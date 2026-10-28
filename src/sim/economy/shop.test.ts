import type { EntityId } from '@pierre/ecs/entity-id';

import type { CreatureView } from '../creature.ts';
import type { EquipmentSet, Item } from './items.ts';

import { describe, expect, it } from 'vitest';

import { sellValue } from './items.ts';
import { choosePurchase, shouldKeepLoot } from './shop.ts';

function item(id: number, slot: Item['slot'], score: number, price: number): Item {
  return { id, mods: { attack: score, defense: 0, maxHp: 0, speed: 0 }, name: `#${id}`, price, slot, tier: 1 };
}

function creatureWith(gold: number, equipment: EquipmentSet = {}): CreatureView {
  return {
    activity: 'idle',
    archetype: 'warrior',
    combat: { attack: 0, defense: 0, maxHp: 0, speed: 0 },
    equipment,
    gold,
    hp: 10,
    id: 1 as EntityId,
    level: 1,
    maxHp: 10,
    name: 'Tester',
    stats: { dex: 0, int: 0, str: 0, vit: 0 },
    xp: 0,
  };
}

describe('choosePurchase', () => {
  it('returns undefined when nothing is affordable', () => {
    const stock = [item(1, 'weapon', 5, 100)];
    expect(choosePurchase(creatureWith(10), stock)).toBeUndefined();
  });

  it('buys the strongest affordable item for an empty slot', () => {
    const stock = [item(1, 'weapon', 3, 10), item(2, 'weapon', 6, 20)];
    expect(choosePurchase(creatureWith(50), stock)?.id).toBe(2);
  });

  it('only buys a real upgrade over the currently equipped item', () => {
    const equipped: EquipmentSet = { weapon: item(9, 'weapon', 5, 0) };
    const worse = [item(1, 'weapon', 3, 10)];
    expect(choosePurchase(creatureWith(50, equipped), worse)).toBeUndefined();
    const better = [item(2, 'weapon', 8, 10)];
    expect(choosePurchase(creatureWith(50, equipped), better)?.id).toBe(2);
  });

  it('breaks ties by cheaper price, then lower id', () => {
    const stock = [item(2, 'weapon', 5, 20), item(3, 'weapon', 5, 10), item(4, 'weapon', 5, 10)];
    expect(choosePurchase(creatureWith(50), stock)?.id).toBe(3);
  });
});

describe('shouldKeepLoot', () => {
  it('keeps a looted item that upgrades the slot', () => {
    const equipped: EquipmentSet = { weapon: item(9, 'weapon', 5, 0) };
    expect(shouldKeepLoot(item(1, 'weapon', 8, 10), creatureWith(0, equipped))).toBe(true);
  });

  it('sells a looted item that is no better than what is carried', () => {
    const equipped: EquipmentSet = { weapon: item(9, 'weapon', 5, 0) };
    expect(shouldKeepLoot(item(1, 'weapon', 5, 10), creatureWith(0, equipped))).toBe(false);
    expect(shouldKeepLoot(item(2, 'weapon', 3, 10), creatureWith(0, equipped))).toBe(false);
  });

  it('keeps anything that fills an empty slot', () => {
    expect(shouldKeepLoot(item(1, 'armor', 1, 10), creatureWith(0))).toBe(true);
  });
});

describe('sellValue', () => {
  it('pays a fraction of the nominal price, never nothing', () => {
    expect(sellValue(item(1, 'weapon', 5, 20), 0.5)).toBe(10);
    expect(sellValue(item(1, 'weapon', 5, 1), 0.5)).toBe(1);
  });
});
