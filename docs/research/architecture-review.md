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
split by reusability; decisions and debt already recorded. The remaining weak
points are the chronicle's prose built inside the sim (F3) and the smaller findings
below; the sim is already split into grouped state, one creature module and ordered
systems.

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

### F3 Record events as data; render prose only in the UI

Today a chronicle entry is `{ tick, kind, message }`
([chronicle.ts:18-22](../../src/sim/chronicle.ts#L18-L22)), and the message is English
built inside the simulation at twelve `chronicle.record` call sites.

Target: the simulation records typed events, and the prose exists only in the UI.

- **Shape.** A discriminated union, one member per thing that happens, carrying the
  facts needed to tell it: `{ id, tick, type: 'adventurerFell', adventurer, name,
  questType }`, `{ type: 'partyDeparted', quest, members, questType, tier }`, and so on.
  `id` is a monotonic counter, which also fixes B2.
- **Narration is a UI concern.** A pure `narrate(event)` next to the labels in
  `src/ui/format.ts` turns an event into a sentence; `kind` (the filter and colour
  category) becomes a UI mapping from event type, so it leaves the sim entirely.
  `questLabel()` and its table disappear from `src/sim/quest/quests.ts`, which removes
  the label duplication `format.ts` currently explains.
- **Retroactive prose.** Because saves store events, not sentences, a later update can
  fix a typo or reword a line, and old saves render with the new text.
- **The sim may read events; it never reads prose.** Bonds are moved by appraising
  attributed events with a cause, deeds and legends are event records, and the decision
  brain records why it chose
  ([bonds-history.md](../design/creature/bonds-history.md),
  [personality.md](../design/creature/personality.md)). Those consumers live in the sim,
  so the AGENTS.md invariant "the Chronicle never feeds back" becomes: events are
  deterministic sim data and may feed the sim; prose is UI-only.
- **Consequences to design for.**
  - The event union becomes part of the save format: a renamed or removed field needs a
    migration (the engine's `@pierre/ecs/modules/save` has a `MigrationRegistry`). Keep
    events small and grow them additively.
  - Anything not captured in an event cannot be shown later, so payloads hold the facts
    a sentence needs, as data.
  - Events hold ids, so whatever they reference must stay resolvable. Today a fallen
    adventurer's entity is destroyed (`removeAdventurer`). Instead, a fall strips the
    components that make a creature act (`vitals`, `activity`, `assignment`) and adds a
    `fallen` component (death tick, cause); identity, attributes and progress stay. The
    id stays valid, the narrator looks the name up, and this is the record the legacy
    seam in [bonds-history.md](../design/creature/bonds-history.md) needs anyway
    ("history survives death"). Systems never touch a fallen creature because they walk
    the living roster or query components it no longer has; the snapshot gains a name
    lookup that includes the fallen. Cost: one small entity per death for the whole
    game, in memory and in saves; pruning records nothing references is possible later.
  - Quests and items are short-lived and are not story subjects: an event copies their
    facts (quest type, tier, item name) into its payload instead of keeping them alive.
  - Retention: the in-memory log is a 1000-entry ring
    ([chronicle.ts:31](../../src/sim/chronicle.ts#L31)). How much of it a save keeps,
    and whether permanent history (deeds, legends, B26) is a separate curated store, is
    open (Q3).
- **Verification path.** The reference is seed 42's chronicle text,
  `src/sim/__snapshots__/golden-seed-42.chronicle.txt`; after converting, `narrate()` over seed 42's events must reproduce it
  exactly. That proves the conversion lost nothing, then the reference switches to the
  event sequence.

## Findings — with the feature that needs them

### F6 The item model hard-codes what the design says is opaque

- `CombatMods` ([derive.ts:15](../../src/sim/character/derive.ts#L15)) and `ItemMods`
  ([items.ts:8](../../src/sim/economy/items.ts#L8)) are the same type twice; the four
  modifier names are spelled out in `equipMods`, `itemScore`, `deriveCombat` and
  `modSummary`.
- The slot list exists four times: `SLOTS`
  ([items.ts:36](../../src/sim/economy/items.ts#L36)), `EQUIP_SLOTS`
  ([format.ts:14](../../src/ui/format.ts#L14)), and two literal arrays in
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

### F7 Tests check outcomes on one seed, not the rules

- "does not let the category affect the simulation"
  ([simulation.test.ts:50-54](../../src/sim/simulation.test.ts#L50-L54)) is a copy of
  the determinism test and cannot fail for the reason it names.
- "reflects gear on an equipped adventurer's combat stats"
  ([simulation.test.ts:159-166](../../src/sim/simulation.test.ts#L159-L166)) asserts
  nothing when no adventurer holds a weapon.
- Most long-run tests assert `> 0` on seed 5, so tuning changes can flip them without a
  bug.
- No unit tests for `resolveEncounter`, `chooseParty`, `rollQuest`, `makeItem` or
  `rollLoot`; B5 lists the missing quest-loop tests.

Recommendation: an invariant harness that runs several seeds and checks, every tick:
each item id appears exactly once across equipment and shelf; treasury ≥ 0; every
`onQuest` adventurer has an assignment to a live quest; gold changes only through
quest rewards. These catch cross-system bugs as systems multiply. Drafting the gold rule
surfaced B36 in the backlog (a fallen adventurer's gold vanishes).

### F8 Config is a module-level global

- `SimConfig` ([config.ts](../../src/sim/config.ts)) is imported directly, so a test or
  a headless balance run cannot vary a tunable without editing the file. Pass it through
  `SimulationOptions` (defaulting to `SimConfig`).
- The `questBoardTarget` comment says "Idle adventurers to keep on the quest board"; it
  counts open quests ([config.ts:3](../../src/sim/config.ts#L3)).
- Several tunables live elsewhere despite the file's "tweak here" header: failure XP
  fraction (`src/sim/systems/expeditions.ts`), idle training XP
  (`src/sim/systems/training.ts`), loot drop chance
  ([items.ts:95](../../src/sim/economy/items.ts#L95)). Formula constants inside a seam
  can stay there; cross-system knobs belong in the config.

## Findings — small

- **F9 Coarse UI refresh.** `startUi` copies the whole world into one signal every
  200 ms ([state.ts:107-109](../../src/ui/state.ts#L107-L109)), paused or not, and
  `App` reads it, so the whole tree re-renders five times a second; the market view
  re-sorts the whole shelf each time, and the shelf grows without bound (B3). Fine
  today; once the map redraws every frame, refresh only when the tick changed and split the
  snapshot into `computed` slices. The chronicle signal updates per entry
  ([state.ts:104-106](../../src/ui/state.ts#L104-L106)), so the log can report a death
  up to 200 ms before the roster shows it.
- **F10 Per-entity window keys leak.** Window geometry is persisted under
  `iag.window.adventurer.${id}` and `iag.window.quest.${id}`
  ([app.tsx:117](../../src/ui/app.tsx#L117), [:132](../../src/ui/app.tsx#L132)).
  winkit writes on mount and on unmount (`Window.tsx`, persist effects), and ids are
  never reused, so every quest window ever opened leaves a `localStorage` key forever.
  Key by window kind, or remove the key on close.
- **F11 Misleading snapshot names.** `RosterSnapshot` and the `roster` signal hold the
  whole world ([snapshot.ts:49](../../src/sim/snapshot.ts#L49),
  [state.ts:19](../../src/ui/state.ts#L19)); `WorldSnapshot` / `world` is cheaper to
  rename before more views read it.
- **F12 Module-level session.** `state.ts` builds the simulation at import time with
  seed 1 and `rosterSize: 8` ([state.ts:16](../../src/ui/state.ts#L16)), overriding
  `SimConfig.startingRoster` (6). New game and load need a session object; do it with
  B8.
- **F13 Console observer in the browser.** `startUi` attaches the console observer
  ([state.ts:103](../../src/ui/state.ts#L103)), which logs every entry: dozens per
  second at 16×. Gate it behind `import.meta.env.DEV` or keep it for headless runs only.
- **F14 Ticks versus milliseconds.** The engine's `timer` and `cooldown` modules count
  `dtMs`; the sim counts ticks. Fix a tick-to-time convention before B13 uses cooldowns;
  B11 (ticks to in-world days) needs the same convention.

## Suggested order

3. F3: convert to events, prove `narrate()` reproduces the reference, switch the
   reference to events.
4. F6–F14 with the features that touch them.

## Open questions

- **Q3** How much event history a save keeps, and whether permanent history (deeds,
  legends) is a separate store from the rolling log (F3).
