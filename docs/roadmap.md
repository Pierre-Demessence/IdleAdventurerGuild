# Roadmap

How the project is built and in what order. Everything not yet scheduled lives in
[backlog.md](backlog.md); per-system design lives in [design/](design/), and the
catalog of big axes and their north stars in [design/index.md](design/index.md).

Next ID: S6

## Guiding principles (load-bearing)

- **Headless-first.** The simulation is a pure, deterministic function of
  `(seed + state + ticks)`. It runs identically in the browser, in Node, and in
  tests. One seeded RNG owned by the sim — never `Math.random()` scattered around.
- **Graphics are observability, never a dependency.** Delete every observer and
  the sim behaves identically. Observers read state / subscribe to the Chronicle;
  they never write back.
- **Ticks are the only clock.** "Real-time" just means a wall-clock driver fires
  ticks; "step" means a test/button fires them. Same tick function either way.
  One tick is one in-game hour. A fight resolves inside a single tick: its rounds
  order actions within that tick, they are not a second clock (see
  [design/expedition.md](design/expedition.md)).
- **Simulate a world, not a life.** No hunger/thirst/sleep. The fun is dozens
  (target 100–200) of RPG characters doing RPG things.
- **Vertical slices.** Each slice runs fully headless first, then gets its UI.
- **Observability grows with every slice.** Whenever a slice adds a concept, it
  ships the relevant read-only UI alongside it (characters → roster + inspector;
  quests → quest board). UI is never a standalone slice, nor batched into one
  far-off "dashboard" slice.
- **Abstract behind seams, and note the north star.** Most systems start heavily
  abstracted (combat = a stat roll). That is fine *if* (a) the deep end-goal is
  written down as a north star (in that system's [design/](design/) doc once the
  system exists, or in the [axis catalog](design/index.md) until then), and (b) the
  abstraction sits behind a seam so deepening it is an extension, not a rewrite.

## Slices

- **S5 — not chosen yet.** Candidates: traits/relationships, injuries/infirmary,
  guild upgrades, richer combat, world map view — each with its own observability.
