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
  system exists, or in the list below until then), and (b) the abstraction sits
  behind a seam so deepening it is an extension, not a rewrite.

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
- [ ] **Slice 4+** — traits/relationships, injuries/infirmary, guild upgrades,
  richer combat, world map view — each with its own observability.

> UI is never a standalone slice — per "observability grows with every slice" it is
> folded into each slice above.

## North stars — not yet detailed

Deep end-goals for systems we have **not** started. Each stays a one-liner here
until a slice builds a first abstraction, at which point it graduates into a
`design/<axis>.md`. (Built systems' north stars already live in
[design/](design/): combat, quests, economy, adventurers.)

- **World map** — a spatial world with travel time, biomes, territory. Now: quests
  carry only an abstract danger tier; there is no map.
- **Skills & spells** — learnable, leveled, cooldown-gated abilities (engine has a
  cooldown module). Now: none.
- **Personality traits** — greedy/cowardly/brave/loyal/reckless bias autonomous
  choices (a coward flees earlier; a greedy one hoards loot). Now: none.
- **Relationships** — friendships, rivalries, romances → morale + who teams up. Now: none.
- **Injuries & infirmary** — wounds needing facility recovery, distinct from HP. Now:
  only HP damage + resting-lite (see [design/adventurers.md](design/adventurers.md)).
- **Aging / retirement** — veterans retire, become trainers, or die of old age. Now: none.
- **Fame / reputation** — per-adventurer and per-guild; fame attracts better quests
  and recruits. Now: none.
- **Guild upgrades / facilities** — training yard, infirmary, tavern, forge, library
  that passively buff the roster. Now: the guild is treasury + roster only.
- **Legends / history** — notable events recorded permanently → readable guild history.
  Now: the Chronicle is an in-memory rolling log only.
- **Monsters & bosses** — encounters as real stat-bearing foes with abilities. Now:
  an encounter is a single difficulty number.
