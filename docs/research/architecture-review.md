# Architecture review

A code and architecture audit of the whole project, checked against where the design
docs say the game is going ([design/index.md](../design/index.md),
[creature-model.md](../design/creature-model.md) and its layer docs,
[items.md](../design/items.md), [economy.md](../design/economy.md),
[combat.md](../design/combat.md)). The game design itself is out of scope; it is read
only to judge whether the code can absorb what is planned.

Findings carry stable IDs (`F1`…). When a finding is decided, its decision moves to
[decisions.md](../decisions.md), its work to a plan or [backlog.md](../backlog.md), and
it is deleted here; the doc is deleted once empty.

## Baseline

- `npm run lint`, `npm run build`: clean.
- `npm test`: 32/32 passing from `S:\Dev\…`. From the lowercase `s:\Dev\…` path the VS
  Code workspace opens with, all three suites fail with `Cannot read properties of
  undefined (reading 'config')`: Vitest gets loaded twice when the drive letter's case
  differs (inferred from the only difference between the two runs). Not a project bug.

## Summary

The foundations are sound: a deterministic, DOM-free core; one seeded RNG; pure seam
functions with their north stars written down; an engine-free snapshot boundary; a UI
split by reusability; decisions and debt already recorded. The sim is split into
grouped state, one creature module and ordered systems, and records its history as
typed events; the weak points are the findings below.

## Strengths worth keeping

- Seams (`chooseParty`, `choosePurchase`, `shouldKeepLoot`, `resolveEncounter`,
  `rollQuest`, `rollLoot`, `deriveCombat`) are pure and take a `RandomFn`, so they are
  unit-testable and deterministic.
- Deterministic tie-breaks throughout (`chooseParty` sorts by power then id,
  `partyOf` sorts ids, `choosePurchase` breaks ties by price then id).
- The UI reads only `snapshot.ts` DTOs; content components own no frame, so the same
  component is hosted in a floating window or a docked panel.
- Entity ids carry a generation, so a recycled slot never collides with an id the UI
  still holds (`@pierre/ecs/entity-id`).

## Findings — before the next slice

None open.

## Findings — with the feature that needs them

### F6 The item model hard-codes what the design says is opaque

- `CombatMods` ([derive.ts:15](../../src/sim/character/derive.ts#L15)) and `ItemMods`
  ([items.ts:8](../../src/sim/economy/items.ts#L8)) are the same type twice; the four
  modifier names are spelled out in `equipMods`, `itemScore`, `deriveCombat` and
  `modSummary`.
- The slot list exists four times: `SLOTS`
  ([items.ts:36](../../src/sim/economy/items.ts#L36)), `EQUIP_SLOTS`
  ([format.ts:16](../../src/ui/format.ts#L16)), and two literal arrays in
  `removeAdventurer` (`src/sim/systems/recruitment.ts`) and `equipMods`
  (`src/sim/creature.ts`). `SLOTS` order feeds `pick()`, so it is
  RNG-relevant; the UI order is display order.
- `item.price` is read directly in `choosePurchase`, `buyAndEquip`, `sellValue` and the
  UI, while items.md says price leaves the item for a market.

Why it matters: items.md plans opaque modifier bundles from four composed layers,
condition.md makes statuses another modifier source, and economy.md plans a priced
market.

Recommendation: one `Modifiers` type with `addModifiers` and `scoreModifiers` helpers,
one exported slot list, and a `priceOf(item)` read, so the items redesign and the
market change stay local.

### F7 Tests check item and gold rules on one seed

- "reflects gear on an equipped adventurer's combat stats"
  ([economy.test.ts:81-87](../../src/sim/economy.test.ts#L81-L87)) asserts
  nothing when no adventurer holds a weapon.
- The economy's long-run tests assert `> 0` on seed 5, so tuning changes can flip them
  without a bug.
- No unit tests for `resolveEncounter`, `chooseParty`, `makeItem` or `rollLoot`, and
  `rollQuest`'s cover journey times only; B5 lists the missing quest-loop tests.

Recommendation: add to the runs that watch several seeds
([guild-life.test.ts](../../src/sim/guild-life.test.ts)) a check, every tick, that each
item id appears exactly once across equipment and shelf; every `onQuest` adventurer has
an assignment to a live quest; gold changes only through quest rewards. These catch
cross-system bugs as systems multiply. Drafting the gold rule surfaced B36 in the
backlog (a fallen adventurer's gold vanishes).

### F8 Some tunables live outside the config

Despite the config's "tweak here" header, the failure XP fraction
(`src/sim/systems/expeditions.ts`), idle training XP (`src/sim/systems/training.ts`)
and the loot drop chance ([items.ts:95](../../src/sim/economy/items.ts#L95)) are set
where they are used. Formula constants inside a seam can stay there; cross-system knobs
belong in the config.

## Findings — small

- **F10 Per-entity window keys leak.** Window geometry is persisted under
  `iag.window.adventurer.${id}` and `iag.window.quest.${id}`
  ([app.tsx:200](../../src/ui/app.tsx#L200), [:216](../../src/ui/app.tsx#L216)).
  winkit writes on mount and on unmount (`Window.tsx`, persist effects), and ids are
  never reused, so every quest window ever opened leaves a `localStorage` key forever.
  Key by window kind, or remove the key on close.
- **F11 Misleading snapshot names.** `RosterSnapshot` and the `roster` signal hold the
  whole world ([snapshot.ts:54](../../src/sim/snapshot.ts#L54),
  [state.ts:20](../../src/ui/state.ts#L20)); `WorldSnapshot` / `world` is cheaper to
  rename before more views read it.

## Suggested order

F6, F7, F8, F10 and F11 with the features that touch them.

## Open questions

- **Q3** How much event history a save keeps, and whether permanent history (deeds,
  legends) is a separate store from the rolling log, which holds the last 1000 events.
