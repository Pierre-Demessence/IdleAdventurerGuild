# Slice 3 — Economy & gear (+ UI)

The first *emergent economy*: quests drop loot into a guild shop, adventurers earn a
personal cut of the reward, and — on their own — spend that gold buying gear that makes
them stronger, which makes them better at quests. Money flows in a closed loop and the
roster visibly kits itself out over time.

## Goal

Give adventurers **personal wallets** and let them autonomously buy equipment. Gear feeds
back into combat power through the existing `deriveCombat` seam. No player input required —
it runs headless and self-balances like the rest of the sim.

## The economy loop (per relevant tick)

1. **Restock shop** — the guild shop tops up to a target number of cheap base-tier items so
   there is always something to buy early. (Bootstraps the loop; without stock nobody can
   spend.)
2. **Quest loot** — on a *successful* return, `rollLoot(rand, tier)` may add higher-tier
   items to the shop stock alongside the existing gold reward.
3. **Pay split** — a successful quest's `rewardGold` splits: a guild cut goes to the
   treasury (as today), the remainder is divided among **surviving party members' wallets**.
   This is the only source of personal gold. Failed quests pay nothing (unchanged).
4. **Shopping** — each tick a few idle adventurers consider the shop. `choosePurchase(gold,
   equipped, stock)` picks the best affordable item that upgrades one of their slots. On a
   buy: the item leaves the shop, is equipped, the price is deducted from the wallet and
   added to the **guild treasury** (the guild runs the shop — closing the loop), and the
   replaced item (if any) is discarded.
5. **Gear → combat** — `deriveCombat` gains an optional equipment-mods argument, so equipped
   gear adds to attack/defense/maxHp/speed everywhere combat power is read (party power,
   encounters, snapshot). Equipping/replacing gear adjusts `maxHp` the same way a level-up
   does (grow the pool, preserve existing wounds).

## Data model

- **Item** = plain immutable value object (NOT an ECS entity — cheaper at 100–200 agents;
  can graduate to entities later per the Economy north star):
  `Item { id, name, slot, tier, price, mods }` where `slot ∈ weapon | armor | accessory`
  and `mods = { attack, defense, maxHp, speed }` (flat, default 0). Instance `id` is an
  incrementing counter on `Simulation` — deterministic, never from RNG.
- **EquipmentSet** = `{ weapon?, armor?, accessory? }`, one per adventurer, held in a
  `Map<EntityId, EquipmentSet>` on `Simulation` (consistent with the other non-ECS sim state
  like the quest list; a component schema can't hold nested item objects).
- **Wallet** = ECS component `Wallet { gold }` on each adventurer (primitive → `simpleComponent`).
- **Shop stock** = `Item[]` on `Simulation`.

## Seams (pure, deepen later)

- `rollLoot(rand, tier) → ItemSpec[]` — north star: real loot tables keyed to monster/biome
  with rarity and affixes. Now: 0–1 tier-scaled items with random mods.
- `choosePurchase(gold, equipped, stock) → Item | undefined` — north star: trait/need-driven
  buying (a greedy hoarder, a broke adventurer under cost-of-living pressure). Now: buy the
  best affordable slot upgrade; deterministic tie-break (gain desc, price asc, id asc).
- `deriveCombat(..., mods?)` — the combat seam deepening toward its own north star (equipment
  + status modifiers), exactly as its JSDoc promised. Callers that pass no mods are unchanged.

## North stars beyond Slice 3 (record, don't build)

- **Supply/demand pricing + crafting chains** (the Economy star). Now: flat prices, random mods.
- **Cost-of-living → motivation.** Wallets set this up: once adventurers pay periodic upkeep,
  personal gold becomes a *need* and buying gear competes with survival — a later slice.
- **Forge / crafting & upgrading** existing gear. Now: buy-only from a restocking shop.

## UI (alongside)

- **Inspector** gains the adventurer's **wallet gold** and an **equipment** list (each slot:
  item name + mod summary, or "—" when empty).
- **Guild header** gains a shop-stock count.
- Snapshot gains per-adventurer `gold` + `equipment`, and `guild.shopStock`.

## Tasks

- [x] `src/sim/economy/items.ts`: `Item`/`ItemSpec`/`EquipSlot`/`ItemMods`/`EquipmentSet`,
      item naming, `rollLoot`, base-shop item generation, price/score helpers.
- [x] `src/sim/economy/shop.ts`: `choosePurchase` + `itemScore` (pure, deterministic).
- [x] `src/sim/components/wallet.ts`: `Wallet { gold }` component (+ register in Simulation).
- [x] `deriveCombat(archetype, stats, level, mods?)` — add optional equipment mods.
- [x] Simulation: shop stock, equipment map, item-id counter; give new adventurers a wallet;
      `restockShop`, inline `rollLoot`, pay-split in `completeReturn`, `shopping` system.
- [x] Add an `equipMods(id)` helper so every combat read includes equipment mods (DRY the
      repeated `deriveCombat` calls); `refreshMaxHp(id)` adjusts the HP pool on equip.
- [x] Snapshot: adventurer `gold` + `equipment`; `guild.shopStock`. UI inspector gear + gold.
- [x] `SimConfig`: shop target, guild cut fraction, loot chance, purchase chance, price scale.
- [x] Tests: loot lands in shop, wallets grow, an adventurer buys/equips (power rises),
      treasury still grows, full-loop determinism, empty roster still fine. Keep tests green.
- [x] Update `docs/ideas.md` (tick Slice 3) + `docs/agent/README.md`.
- [ ] Peer review, then move this plan to `docs/plans/done/`.

## Decisions (locked)

1. **Emergent economy via personal wallets** (chosen over guild-funded auto-equip): adventurers
   earn a pay cut and buy their own gear.
2. **Items are value objects**, not ECS entities, stored in an equipment `Map` + shop `Item[]`
   on `Simulation`. Graduate to entities only if a later slice needs it.
3. **Purchase money → guild treasury** (the guild runs the shop), so gold circulates rather
   than leaking out; the replaced item is discarded (no resale market yet).
4. **Gear folds into the existing `deriveCombat` seam** — no new combat path, callers unchanged.
5. **Buy policy:** best affordable slot upgrade, deterministic tie-break. No traits/needs yet.
