import type { EntityId } from '@pierre/ecs/entity-id';

import type { Item, ItemSpec } from '../economy/items.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';
import { pick } from '@pierre/ecs/modules/rng';

import { TICKS_PER_HOUR } from '../config.ts';
import { addGold, creature, equip } from '../creature.ts';
import { rollLoot, sellValue } from '../economy/items.ts';
import { choosePurchase, shouldKeepLoot } from '../economy/shop.ts';

function createItem(state: SimState, spec: ItemSpec): Item {
  return { id: state.nextItemId++, ...spec };
}

/** The guild buys an item into its second-hand stock, paying from the treasury. */
function sellToGuild(state: SimState, ctx: SimContext, id: EntityId, item: Item): void {
  const paid = Math.min(sellValue(item, ctx.config.sellFraction), state.guild.gold);
  state.guild.gold -= paid;
  addGold(state, id, paid);
  state.guild.shopStock.push(item);
  const identity = state.stores.identity.get(id);
  if (identity)
    ctx.chronicle.record(state.tick, { type: 'itemSold', adventurer: id, itemName: item.name, name: identity.name, paid });
}

/** Equip a looted item, trading whatever it displaces back to the guild. */
function keepLoot(state: SimState, ctx: SimContext, id: EntityId, item: Item): void {
  const replaced = equip(state, id, item);
  const identity = state.stores.identity.get(id);
  if (identity)
    ctx.chronicle.record(state.tick, { type: 'lootKept', adventurer: id, itemName: item.name, name: identity.name });
  if (replaced)
    sellToGuild(state, ctx, id, replaced);
}

/**
 * A successful quest's drop goes to the party that earned it: each item is
 * handed to one member, who keeps it if it upgrades the slot and sells it to
 * the guild otherwise. Nothing reaches the shelf without being carried first.
 */
export function distributeLoot(state: SimState, ctx: SimContext, party: readonly EntityId[], tier: number): void {
  for (const spec of rollLoot(ctx.rng, tier)) {
    const id = pick(party, ctx.rng);
    if (id === undefined)
      return;
    const item = createItem(state, spec);
    const holder = creature(state, id);
    if (holder && shouldKeepLoot(item, holder))
      keepLoot(state, ctx, id, item);
    else
      sellToGuild(state, ctx, id, item);
  }
}

function buyAndEquip(state: SimState, ctx: SimContext, id: EntityId, item: Item): void {
  const index = state.guild.shopStock.indexOf(item);
  if (index < 0)
    return;
  state.guild.shopStock.splice(index, 1);
  addGold(state, id, -item.price);
  // The guild runs the shop, so the payment returns to the treasury.
  state.guild.gold += item.price;
  const replaced = equip(state, id, item);
  // The displaced gear goes back on the shelf rather than vanishing.
  if (replaced)
    state.guild.shopStock.push(replaced);
  const identity = state.stores.identity.get(id);
  if (identity)
    ctx.chronicle.record(state.tick, { type: 'itemBought', adventurer: id, itemName: item.name, name: identity.name, price: item.price });
}

/** Idle adventurers spend their own gold on the best affordable slot upgrade. */
export const shopping: SimSystem = (state, ctx) => {
  if (state.guild.shopStock.length === 0)
    return;
  const chance = ctx.config.shopBrowseChancePerHour / TICKS_PER_HOUR;
  for (const id of state.roster) {
    if (state.stores.activity.get(id)?.state !== 'idle')
      continue;
    if (ctx.rng() >= chance)
      continue;
    const buyer = creature(state, id);
    if (!buyer)
      continue;
    const item = choosePurchase(buyer, state.guild.shopStock);
    if (item)
      buyAndEquip(state, ctx, id, item);
  }
};
