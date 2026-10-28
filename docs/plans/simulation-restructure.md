# F1 F2 F4 Simulation restructure

Status: R5 done; next open item R6 (remaining methods move to src/sim/systems/).

## Goal

Split the `Simulation` god class into grouped state, one way to read and change a
creature, and ordered systems, without changing anything the game does, so S5 and
the planned creature axes add fields and systems instead of growing one class.
Source: findings F1, F2 and F4 (state grouping) in
[architecture-review.md](../research/architecture-review.md), "Suggested order" steps 1–2.

## Acceptance criteria

1. WHEN R1 lands, `src/sim/golden.test.ts` records seed 42 (`rosterSize: 8`, 5000
   ticks) into committed files: every chronicle entry as one `tick kind message` line,
   and `snapshot()` at ticks 1000, 2500 and 5000 as JSON. Check: `npm test`.
2. WHEN any later item lands, the golden files are byte-identical to R1's commit and
   `npm test` passes without `-u`. Check: `git diff <R1 commit> -- src/sim/__snapshots__/`
   is empty. A golden failure means the item is wrong; never regenerate the reference.
3. Existing tests keep their expectations; only `derive.test.ts` and `shop.test.ts`
   change, and only how they build inputs. Check: diff review.
4. `Simulation`'s public surface is unchanged (`new Simulation({ seed, rosterSize })`,
   `step()`, `tick`, `snapshot()`, `chronicle`, `world`). Check: `npm run build`, and no
   diff under `src/ui/`, `src/runtime/`, `src/observers/`.
5. `Simulation` holds its RNG as the engine's `SeededRng`. Check: build.
6. `deriveCombat` takes one input object and is called only from `src/sim/creature.ts`,
   `spawnAdventurer` and `derive.test.ts`. Check: grep.
7. Only `refreshDerived` writes `Vitals.maxHp` after spawn, and only `equip` writes an
   equipment slot. Check: grep for `maxHp =` and `[item.slot] =`.
8. `src/sim/simulation.ts` holds no game rule: constructor, `tick`, `step()` as an
   ordered system list, `snapshot()`. Check: read the file.
9. `npm run lint` and `npm run build` are clean. Check: commands.

## Design

- **Reference first.** R1 runs on today's code and its files are the spec for R2–R6.
  `expect(text).toMatchFileSnapshot(...)` keeps them as readable text diffs
  (`__snapshots__/golden-seed-42.chronicle.txt`, `golden-seed-42.snapshots.json`;
  ~70 KB). 5000 ticks covers deaths, level-ups, loot, buy-back, purchases and
  recruitment (seed 42: 1286 entries, 37 quests completed).
- **Move code verbatim.** Determinism depends on RNG call order and iteration order,
  so every moved function keeps its loops, early returns (e.g. `shopping` returns
  before any RNG draw when the shelf is empty), iteration over copies
  (`[...quests]`), and component registration order.
- **`src/sim/state.ts` (F4).** `SimState`: `world`, `stores` (the eight component
  stores), `roster` and `quests` (ordered id lists, kept because iteration order is part
  of determinism), `equipment: Map<EntityId, EquipmentSet>`,
  `guild: { gold, questsCompleted, shopStock }`, `tick`, `nextItemId`.
  `createSimState()` builds the world and registers components in today's order.
  `SimContext`: `{ rng: RandomFn, chronicle: Chronicle }`; `SimConfig` stays a direct
  import (F8 is out of scope). `SimSystem = (state, ctx) => void`. `Simulation` keeps
  the `SeededRng` itself, so B8 can later save `world.toJSON()` + the other state fields
  (equipment as entries) + `rng.state` + the log. No save API is added here.
- **`deriveCombat(input)` (F2).** `DeriveInput { archetype, stats, level, mods? }`, so
  later inputs (attributes, statuses) add fields instead of touching call sites.
- **`src/sim/creature.ts` (F2).** The one place that reads and changes a creature:
  - `CreatureView` (readonly): `id, archetype, name, stats, level, xp, hp, maxHp, gold,
    equipment, activity, combat`. `creature(state, id)` returns it, or `undefined`
    when identity, stats, progress or vitals is missing. Every adventurer has all four,
    so `power()` starting to require vitals changes nothing (the golden run checks this).
  - `partyOf(state, questId)` (was `partyMembers`), `equipMods` (private).
  - `refreshDerived(state, id)`: the single owner of the cached `maxHp`; replaces
    `refreshMaxHp` and its copy in `grantXp` (which writes `progress` and `stats` back
    before calling it).
  - `equip(state, id, item)`: fills the slot, refreshes, returns the displaced item. The
    callers keep their two different treatments of it (sold vs shelved, B35 out of scope).
  - `grantXp(state, ctx, id, amount)`, `addGold`, `setActivity`.
- **Decision seams take the view (F2).** `chooseParty(idle: readonly CreatureView[], quest)`
  ranks by `combat.attack + combat.defense`, then id; `shouldKeepLoot(item, holder)` and
  `choosePurchase(buyer, stock)` read `equipment` and `gold` from the view.
  `PartyCandidate` is deleted. The views are built once per `formParties` call, as power
  is today.
- **`src/sim/systems/` (F1).** `quest-board.ts` (`postQuests`, `formParties`,
  `cleanupQuests`), `expeditions.ts` (`advanceExpeditions`, with encounter resolution and
  return), `recovery.ts` (`restAdventurers`), `economy.ts` (`shopping`; exports
  `distributeLoot`), `recruitment.ts` (`recruit`; exports `seedRoster`,
  `spawnAdventurer`, `removeAdventurer`), `training.ts` (`trainIdle`). `step()` increments
  `state.tick`, then runs `SYSTEMS` in today's order: postQuests, formParties,
  advanceExpeditions, cleanupQuests, restAdventurers, shopping, recruit, trainIdle. No
  engine `Scheduler` (B7 stays open). `snapshot()` stays in `simulation.ts`, built on
  `creature()`.
- **Out of scope:** F3 events, F6–F14, B35, B36, a save API.
- Run tests from `S:\…`: from the lowercase `s:\…` path Vitest loads twice and every
  suite fails (see the review's Baseline).

## Checklist

- [x] **R1 Golden reference** (mechanical). Add `src/sim/golden.test.ts` and generate its
  files from the current code with `npm test`; commit them with this plan. Verify: a second
  `npm test` passes and the files are unchanged.
  Visible after: nothing: test only. Needs you: nothing.
- [x] **R2 `deriveCombat` input object** (mechanical). `src/sim/character/derive.ts`, its six
  call sites in `simulation.ts`, `derive.test.ts`. Verify: lint, build, tests, golden unchanged.
  Visible after: nothing: refactor. Needs you: nothing.
- [x] **R3 `SimState` and `SeededRng`.** Add `src/sim/state.ts`; replace `Simulation`'s private
  fields with one `state` and type the RNG `SeededRng`; methods stay on the class, reading
  `this.state`. Verify: lint, build, tests, golden unchanged.
  Visible after: nothing: refactor. Needs you: nothing.
- [x] **R4 Creature module.** Add `src/sim/creature.ts` as designed; the class's methods call it;
  `snapshot`, `power`, `resolveEncounterFor` use `creature()`. Verify: lint, build, tests, golden
  unchanged, criteria 6–7 greps.
  Visible after: nothing: refactor. Needs you: nothing.
- [x] **R5 Seams take `CreatureView`.** `quest/party.ts`, `economy/shop.ts`, their callers;
  `shop.test.ts` builds views with a small local helper, expectations unchanged. Verify: lint,
  build, tests, golden unchanged.
  Visible after: nothing: refactor. Needs you: nothing.
- [ ] **R6 Systems.** Move the remaining methods into `src/sim/systems/*.ts` as `SimSystem`
  functions; `simulation.ts` keeps only constructor, `tick`, `step()`, `snapshot()`. Verify:
  lint, build, tests, golden unchanged, criteria 4 and 8.
  Visible after: nothing: refactor. Needs you: nothing.
- [ ] **R7 Docs.** `AGENTS.md`: key paths (`state.ts`, `creature.ts`, `systems/`,
  `simulation.ts`) and a convention that the golden files change only with a deliberate
  behaviour change (`vitest -u`, said in the commit). `docs/decisions.md`: systems are plain
  `(state, ctx)` functions in a hand-ordered list rather than engine systems; the gear map now
  lives on `SimState`. `docs/backlog.md`: re-point `Simulation.*` symbols (B3, B5, B8, B35, B36)
  and fold F4's remaining save notes into B8. Review doc: delete F1, F2, F4 and steps 1–2 of
  "Suggested order". Verify: lint (docs are ignored, so reread links).
  Visible after: nothing: docs. Needs you: nothing.
