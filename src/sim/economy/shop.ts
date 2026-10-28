import type { CreatureView } from '../creature.ts';
import type { EquipmentSet, Item } from './items.ts';

import { itemScore } from './items.ts';

/** Combat-score improvement `item` would give over whatever fills its slot now. */
export function slotGain(item: Item, equipped: EquipmentSet): number {
  const current = equipped[item.slot];
  return itemScore(item.mods) - (current ? itemScore(current.mods) : 0);
}

/**
 * SEAM: whether an adventurer keeps a looted item or sells it on. Keeps when it
 * is a real upgrade for its slot. North star: need- and personality-driven
 * hoarding (a greedy adventurer keeps spares it cannot use).
 */
export function shouldKeepLoot(item: Item, holder: CreatureView): boolean {
  return slotGain(item, holder.equipment) > 0;
}

/**
 * SEAM: which item (if any) an idle adventurer buys this tick. Picks the
 * affordable stock item that most improves one of its slots over what it already
 * has; a positive improvement is required. Deterministic tie-break: larger gain,
 * then cheaper, then lower id. North star: trait/need-driven buying (a greedy
 * hoarder, or a broke adventurer under cost-of-living pressure taking risks).
 */
export function choosePurchase(
  buyer: CreatureView,
  stock: readonly Item[],
): Item | undefined {
  let best: Item | undefined;
  let bestGain = 0;
  for (const item of stock) {
    if (item.price > buyer.gold)
      continue;
    const gain = slotGain(item, buyer.equipment);
    if (gain <= 0)
      continue;
    if (
      best === undefined
      || gain > bestGain
      || (gain === bestGain && item.price < best.price)
      || (gain === bestGain && item.price === best.price && item.id < best.id)
    ) {
      best = item;
      bestGain = gain;
    }
  }
  return best;
}
