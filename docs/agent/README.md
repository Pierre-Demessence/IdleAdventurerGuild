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
  Timers and the DOM live only in drivers/observers/entry (`src/main.ts`).
- **Observers are read-only.** Anything under `src/observers/` (and UI) may read
  state and subscribe to the Chronicle, but must never mutate the simulation.
- **Ticks are the clock.** One `step()` = one atomic unit of sim time. Drivers
  decide when to call it; the sim never reads wall-clock time.

## Key paths

- `src/sim/simulation.ts` — the core; owns world, RNG, tick counter, Chronicle,
  and `snapshot()` (the engine-free view the UI reads).
- `src/sim/driver.ts` — real-time `SimDriver` (fixed-tick + speed multiplier).
- `src/sim/chronicle.ts` — narrated event log (primary observability surface).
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
  shop stock, guild cut, shop browse chance).
- `src/sim/components/` — ECS component definitions (identity, stats, progress,
  vitals, activity, assignment, quest, wallet).
- `src/sim/snapshot.ts` — plain DTOs; the engine/UI boundary.
- `src/ui/` — Preact observability app (`state.ts` signals, `app.tsx`, `styles.css`).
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
