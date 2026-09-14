# Slice 4 — Sourced loot

An item with no origin is a lie the economy tells. Today the guild shop
conjures cheap base-tier gear from nowhere and quest loot drops straight onto its
shelves. This slice makes **every item trace back to a quest drop**, and turns the
shop into a genuine second-hand market fed by adventurers.

## Goal

Replace the "items from nowhere" placeholder with a sourced market:

quest drops loot to the party → each member keeps what improves them → sells the
rest to the guild → others buy that second-hand stock.

The guild becomes a **market maker with a spread** (buys low, sells at price)
rather than a source of goods. Nothing appears and nothing vanishes.

## The loop after this slice

1. **Quest loot** — on a *successful* return, `rollLoot(rand, tier)` produces the
   drop, and each item is handed to a member of the surviving party.
2. **Keep or sell** — a recipient equips the item when it is a real upgrade for
   its slot (the replaced item is traded in), otherwise sells it to the guild.
3. **Guild buys** — the guild pays the seller `sellFraction × price` out of the
   treasury and puts the item on the shelf as second-hand stock.
4. **Adventurers buy** — unchanged: `choosePurchase` picks the best affordable
   slot upgrade; the payment returns to the treasury.
5. **Trade-ins** — replaced gear (from step 2) and a fallen adventurer's gear
   return to the shelf instead of being destroyed.

## No more conjuring

- Delete `restockShop()` and `makeShopItem()`; drop `SimConfig.shopStockTarget`.
- The shop **starts empty** and bootstraps from the first successful quest. Early
  adventurers have gold and nothing to buy until then — that is the intended
  pressure, not a bug.
- Consequence: with no adventurers, nothing can be in the shop. The "empty roster"
  test asserts exactly that (`shopStock === 0`).

## Data model (shapes unchanged)

- `Item` stays a plain value object: `{ id, name, slot, tier, price, mods }`.
- `price` remains the item's **nominal worth**; `sellFraction` converts it into a
  trade-in value. Worth leaving the item entirely (market pricing) is the later
  compositional-model rework, not this slice — see
  [items.md](../design/items.md) §"Value & gating".
- Sale and purchase both move gold between `Wallet` and the guild treasury, so the
  total money pool still circulates.

## Decisions to lock

1. **Loot goes to the party, not the shop.** Each rolled item is assigned to a
   surviving member by seeded `pick`, so distribution is deterministic and spreads
   across the party.
2. **Keep if it is a real upgrade.** Reuse `itemScore` (already the one scalar for
   comparing items): equip when the score gain for that slot is positive.
3. **The guild buys second-hand at `sellFraction × price`** (new `SimConfig` knob,
   starting at `0.5`), clamped to available treasury gold so the treasury can never
   go negative. The item enters stock regardless of how much was affordable.
4. **Replaced gear is traded in, never destroyed.** Applies to loot-keeps and to
   shop purchases.
5. **A fallen adventurer's gear returns to the shelf.** Nothing vanishes; you may
   later buy a dead comrade's blade.
6. **The Chronicle narrates the market** — loot handed out, sales to the guild,
   and purchases (purchases already narrated).

## Seams

- `rollLoot(rand, tier) → ItemSpec[]` — unchanged shape; now feeds the party.
- **New:** keep-or-sell policy in `src/sim/economy/shop.ts`, next to
  `choosePurchase`, reusing `itemScore`. North star: supply-and-demand valuation
  replacing the flat `sellFraction`.
- `choosePurchase(gold, equipped, stock)` — unchanged.

## UI (alongside)

- Chronicle lines for loot and sales (the primary observability surface).
- Guild header stock count still works; it now means *second-hand* stock. Relabel
  it so the number is not misread.

## Tasks

- [x] `src/sim/economy/shop.ts`: add the keep-or-sell policy (pure, deterministic)
      alongside `choosePurchase`.
- [x] `src/sim/economy/items.ts`: delete `makeShopItem` (now unused).
- [x] `src/sim/simulation.ts`: `completeReturn` assigns loot to survivors and
      resolves keep/sell; delete `restockShop()`; trade in replaced gear in
      `buyAndEquip`; return a fallen adventurer's gear to stock in
      `removeAdventurer`; add the sale chronicle line.
- [x] `src/sim/config.ts`: remove `shopStockTarget`, add `sellFraction`.
- [x] `src/ui/app.tsx`: relabel the guild stock counter as second-hand stock.
- [x] Tests: shop holds only sourced items; loot lands on adventurers; sales move
      gold wallet→treasury (never negative); the empty-roster guild keeps an empty
      shop; determinism and the existing economy tests stay green.
- [x] Docs: update [economy.md](../design/economy.md) "how it works today",
      [agent/README.md](../agent/README.md) economy seams, remove the item from
      [TODO.md](../TODO.md), tick the roadmap.
- [x] Peer review, then move this plan to `docs/plans/done/` in the same commit.

## Risks / open questions

- **Unbounded stock.** Measured over 20 000 ticks (seed 5): 842 quests, 42/42 gear
  slots filled, 157 purchases, 98 keeps, 447 sales, and a shelf that reached 427
  items. The loop is live, but only a purchase removes stock, so the shelf grows ~1
  item per 47 ticks and demand dies once the roster is fully kitted out. A cap would
  break provenance; clearing the market by price is the real fix — see "Where it's
  headed — a priced market" in [economy.md](../design/economy.md).
- **Price is still baked in.** Emergent value waits for the compositional item
  model; `sellFraction` is a deliberate stand-in.
- **Loot scarcity.** With conjured stock gone, the shop's health depends entirely on
  quest success rate and `rollLoot`'s 50% chance — worth a long-run tuning pass.
