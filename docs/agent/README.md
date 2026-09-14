# Agent operational notes

Concise, machine-oriented facts for working in this repo.

## What this is

Headless-first idle RPG guild simulation. Vite + TypeScript, consuming the
sibling ECS engine `@pierre/ecs` via `file:../Entity-Cornponent-System-Engine`.

## Invariants (do not break)

- **Determinism.** The sim is a pure function of `(seed + state + ticks)`. All
  randomness flows through the single seeded RNG owned by `Simulation`
  (`makeSeededRng`). Never call `Math.random()` in `src/sim/`.
- **No DOM / timers in `src/sim/`.** The core must run in Node/tests unchanged.
  Timers and the DOM live only in drivers/observers/entry (`src/main.tsx`).
- **Observers are read-only.** Anything under `src/observers/` (and UI) may read
  state and subscribe to the Chronicle, but must never mutate the simulation.
- **Ticks are the clock.** One `step()` = one atomic unit of sim time. Drivers
  decide when to call it; the sim never reads wall-clock time.

## Key paths

- `src/sim/simulation.ts` — the core; owns world, RNG, tick counter, Chronicle,
  and `snapshot()` (the engine-free view the UI reads).
- `src/sim/driver.ts` — real-time `SimDriver` (fixed-tick + speed multiplier).
- `src/sim/chronicle.ts` — narrated event log (primary observability surface).
  Every entry carries a `kind` (`adventurer | combat | economy | guild | quest`)
  that observers can filter or colour by. The set mirrors the design axes, and
  `kind` is observer-only: nothing in the simulation branches on it.
- `src/sim/character/` — archetypes + seams (`deriveCombat`, `xpForLevel`,
  `rollAdventurer`, names). Deepen abstractions here.
- `src/sim/quest/` — quest-loop seams (`rollQuest`, `chooseParty`,
  `resolveEncounter`). Deepen combat/quest generation here.
- `src/sim/economy/` — economy seams: `items.ts` (`makeItem`, `rollLoot`,
  `itemScore`, `sellValue`) and `shop.ts` (`choosePurchase`, `shouldKeepLoot`). Gear is
  plain value objects (not ECS entities); equipped sets live in a `Map` on
  `Simulation`. Every item is sourced: quest loot goes to the party, who keep upgrades
  and sell the rest to the guild, so the shop only ever holds second-hand stock
  (`SimConfig.sellFraction` sets the guild's buy-back price).
- `src/sim/config.ts` — central tunables (board size, recruitment curve, rest rate,
  guild buy-back and cut fractions, shop browse chance).
- `src/sim/components/` — ECS component definitions (identity, stats, progress,
  vitals, activity, assignment, quest, wallet).
- `src/sim/snapshot.ts` — plain DTOs; the engine/UI boundary.
- `src/ui/` — Preact observability app, split by reusability. `state.ts` mirrors
  the sim into signals, is the only module that constructs the simulation, and
  owns UI-only state (active view, which windows are open, the log filter).
  `format.ts` holds display labels, colour tones and number formatting (no JSX, no
  DOM); `app.tsx` is shell composition only. `primitives/` holds generic building
  blocks (Badge, Meter/MeterLine, Panel, SectionTitle, StatGrid) — one file per
  component with a co-located `*.module.css`, re-exported from
  `primitives/index.ts`. `views/` holds one file per region, each with its own
  module: `guild-header`, `nav-rail`, `roster`, `quest-board`, `market`,
  `adventurer-sheet`, `quest-detail`, `chronicle`. `styles/tokens.css` is the
  global palette, reset and the two shared utilities (`.num`, `.empty`);
  `styles/shell.css` owns the frame (rail | work), the breakpoints, and the
  winkit theme variables. `primitives/` must never import from `views/`.
- **UI shape:** a docked spine — header, nav rail, one active view — plus floating
  windows from `@pierre/winkit` for the chronicle, adventurer sheets and quest
  details. Views are for browsing; windows are for watching or comparing. Window
  geometry persists to `localStorage` under `iag.window.*`; the rail's "Reset
  windows" control clears it and remounts the windows via `layoutEpoch`.
- **Widths:** the `1080px` breakpoint is written five times — once as
  `NARROW_QUERY` in `src/ui/use-media-query.ts` and once in each of
  `styles/shell.css`, `primitives/panel.module.css`, `views/nav-rail.module.css`
  and `views/chronicle.module.css`. CSS cannot read a TS constant, so they must be
  changed together. Below it the rail becomes a tab strip and `useIsNarrow` swaps
  the floating windows for docked stacked panels of the *same* content components
  (which is why those components own no frame); the reset control is hidden, since
  nothing has geometry.
- `@pierre/winkit` — a local `file:` dependency at `../../Packages/winkit`, built
  by its own `prepare` script. Import `'@pierre/winkit/styles.css'` before the app
  stylesheets so the app's palette wins. The library is owned separately; do not
  change it from this repo.
- `docs/ROADMAP.md` — principles, slice roadmap, north stars for unbuilt systems.
- `docs/design/` — per-system design (economy, combat, quests, adventurers): each
  holds that axis's north star + current state + locked decisions.
- `docs/ideas.md` — unfiltered idea backlog; `docs/TODO.md` — concrete near-term tasks.

## Commands

- `npm run dev` — Vite dev server (port 5210), Preact observability UI.
- `npm test` — vitest (determinism + progression + headless checks).
- `npm run lint` — eslint (@antfu config).
- `npm run build` — `tsc --noEmit && vite build`.

## Engine discovery

Before hand-rolling a helper, check the engine catalog at
`../Entity-Cornponent-System-Engine/docs/agent/engine-api.md`.
