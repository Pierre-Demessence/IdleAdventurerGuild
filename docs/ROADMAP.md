# Roadmap

How the project is built and in what order. The unfiltered wishlist lives in
[ideas.md](ideas.md); per-system design lives in [design/](design/); concrete
near-term tasks live in [TODO.md](TODO.md).

## Guiding principles (load-bearing)

- **Headless-first.** The simulation is a pure, deterministic function of
  `(seed + state + ticks)`. It runs identically in the browser, in Node, and in
  tests. One seeded RNG owned by the sim — never `Math.random()` scattered around.
- **Graphics are observability, never a dependency.** Delete every observer and
  the sim behaves identically. Observers read state / subscribe to the Chronicle;
  they never write back.
- **Ticks are the only clock.** "Real-time" just means a wall-clock driver fires
  ticks; "step" means a test/button fires them. Same tick function either way.
- **Simulate a world, not a life.** No hunger/thirst/sleep. The fun is dozens
  (target 100–200) of RPG characters doing RPG things.
- **Vertical slices.** Each slice runs fully headless first, then gets its UI.
- **Observability grows with every slice.** Whenever a slice adds a concept, it
  ships the relevant read-only UI alongside it (characters → roster + inspector;
  quests → quest board). UI is never batched into one far-off "dashboard" slice.
- **Abstract behind seams, and note the north star.** Most systems start heavily
  abstracted (combat = a stat roll). That is fine *if* (a) the deep end-goal is
  written down as a north star (in that system's [design/](design/) doc once the
  system exists, or in the [axis catalog](design/index.md) until then), and (b) the
  abstraction sits behind a seam so deepening it is an extension, not a rewrite.

## Slices

- [x] **Slice 0 — Skeleton.** Vite + TS + `@pierre/ecs`, seeded `Simulation`,
  fixed-tick real-time driver, Chronicle + console/DOM observers, determinism test.
- [x] **Slice 1 — Adventurers with substance (+ UI).** Class/archetype, primary
  stats + derived combat stats, XP/level curve, HP. **UI:** Preact roster list +
  character inspector. See [design/adventurers.md](design/adventurers.md).
- [x] **Slice 2 — The quest loop (+ UI).** Quest board → parties form → travel →
  resolve an abstract encounter → XP/gold or death → narrated; persistent wounds +
  explicit resting; soft-equilibrium recruitment. **UI:** guild header, quest board,
  roster activity column. See [design/quests.md](design/quests.md) +
  [design/combat.md](design/combat.md).
- [x] **Slice 3 — Economy & gear (+ UI).** Loot, guild shop, personal wallets,
  adventurers buy their own gear; gear folds into combat. **UI:** gear on the
  inspector. See [design/economy.md](design/economy.md).
- [x] **Slice 4 — Sourced loot.** Every item traces back to a quest drop: loot goes to
  the party, they keep upgrades and sell the rest on, and the guild shop becomes a
  second-hand market rather than a source of goods. **UI:** the market narrated in the
  Chronicle, second-hand stock in the header. See [design/economy.md](design/economy.md).
- [ ] **Slice 5+** — traits/relationships, injuries/infirmary, guild upgrades,
  richer combat, world map view — each with its own observability.

> UI is never a standalone slice — per "observability grows with every slice" it is
> folded into each slice above.

## North stars

The catalog of the game's big axes and their north stars — built and planned — lives
in [design/index.md](design/index.md). Granular ideas that feed them live in
[ideas.md](ideas.md). This file stays focused on *what order* we build them in.
