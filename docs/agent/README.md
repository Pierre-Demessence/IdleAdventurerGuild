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

- `src/sim/simulation.ts` — the core; owns world, RNG, tick counter, Chronicle.
- `src/sim/driver.ts` — real-time `SimDriver` (fixed-tick + speed multiplier).
- `src/sim/chronicle.ts` — narrated event log (primary observability surface).
- `src/sim/components/` — ECS component definitions.
- `src/observers/` — read-only observability surfaces.
- `docs/ideas.md` — idea backlog + slice roadmap.

## Commands

- `npm run dev` — Vite dev server (port 5210).
- `npm test` — vitest (determinism + headless checks).
- `npm run lint` — eslint (@antfu config).
- `npm run build` — `tsc --noEmit && vite build`.

## Engine discovery

Before hand-rolling a helper, check the engine catalog at
`../Entity-Cornponent-System-Engine/docs/agent/engine-api.md`.
