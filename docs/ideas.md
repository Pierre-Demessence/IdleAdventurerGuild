# Idea backlog

A living, unfiltered list of everything we might build. Nothing here is a
commitment — it is the "imagine too much first" pile. Items graduate from here
into `docs/plans/<feature>.md` when we actually build them.

## Guiding principles (the load-bearing ones)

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
  abstracted (combat = a stat roll). That is fine *if* (a) the deep end-goal we may
  never fully reach is written down as a "North star" note, and (b) the abstraction
  sits behind a seam so deepening it is an extension, not a rewrite.

## Slice roadmap (current thinking)

- [x] **Slice 0 — Skeleton.** Vite + TS + `@pierre/ecs`, seeded `Simulation`,
  fixed-tick real-time driver, Chronicle + console/DOM observers, determinism test.
- [x] **Slice 1 — Adventurers with substance (+ UI).** Class/archetype, primary
  stats + derived combat stats, XP/level curve, HP. They still idle — but they are
  *real*. **UI alongside:** Preact roster list + a character inspector panel.
- [x] **Slice 2 — The quest loop (+ UI).** Quest board → parties form → travel →
  resolve an abstract encounter → XP/gold or death → narrated; persistent wounds +
  explicit resting; soft-equilibrium recruitment. **UI alongside:** guild header,
  quest board, roster activity column. First "it's alive" moment.
- [x] **Slice 3 — Economy & gear (+ UI).** Loot tables, shop/forge, adventurers buy
  their own equipment (emergent economy). **UI alongside:** gear on the inspector.
- [ ] **Slice 4+** — traits/relationships, injuries/infirmary, guild upgrades,
  richer combat, world map view — each with its own observability.

> Note: UI is no longer a standalone slice — per the "observability grows with every
> slice" principle it is folded into each slice above.

## North stars (deep end-goals for abstracted systems)

The "turbo mega deep" versions we deliberately defer but must not forget. Each
abstracted system deepens toward its star little by little.

- **Combat** — star: per-tick tactical resolution (positioning, skills on cooldown,
  targeting, status effects) optionally visualised on a grid. Now: a single
  party-power-vs-difficulty stat roll with tick-by-tick HP attrition, behind a
  `resolveEncounter` seam so richer resolvers drop in without touching callers.
- **World map** — star: a spatial world with travel time, biomes, territory. Now:
  an abstract list/graph of locations with a danger tier.
- **Economy** — star: supply/demand-driven prices, crafting chains. Now: fixed
  loot tables + flat shop prices.
- **Cost-of-living → motivation** — star: adventurers pay periodic upkeep, so money
  is a *need* and questing has a real reason; a wounded, near-broke adventurer
  quests anyway and takes desperate risks. A simplified stand-in for hunger/rest/
  thirst pressure without a life sim. Now: adventurers have personal wallets (a cut
  of quest gold) and spend it on gear, but there is no upkeep/pressure yet.
- **Resting/recuperation** — star: explicit rest/injury states with meaningful
  recovery time, interacting with cost-of-living (rest costs money/time). Now:
  slow passive HP regen while idle ("resting-lite").

## World & structure

- The **Guild**: persistent hub — roster, treasury, reputation, facilities
  (training yard, infirmary, tavern, forge, library).
- **World map** of locations (dungeons, wilds, towns, ruins) with danger tier +
  biome. Abstract graph/list first, not a tile grid, to stay cheap at 100–200 agents.
- **Quests**: contracts on a board — clear dungeon, escort, gather, hunt bounty,
  retrieve artifact. Parties get dispatched.
- **Time**: global clock in sim ticks → mapped to in-world days/hours. Keeps
  ticking whether watched or not.

## Adventurers

- Classes/archetypes: warrior, mage, ranger, cleric, rogue… role tendencies
  (tank/dps/healer/support).
- Stats (STR/DEX/INT/VIT…) → derived combat stats (HP, attack, defense, crit, speed).
- Skills & spells: learnable, leveled, cooldown-gated (engine has a cooldown module).
- Levelling & XP from quests/kills.
- **Personality traits** that bias behaviour: greedy, cowardly, brave, loyal,
  reckless, glory-hound (a coward flees earlier; a greedy one hoards loot).
- **Relationships**: friendships, rivalries, romances → morale + who teams up.
- **Injuries & permadeath**: wounds needing infirmary recovery; death is permanent.
- **Aging / retirement**: veterans retire, become trainers, or die of old age.
- **Fame/reputation** per adventurer; famous ones attract better quests/recruits.
- Needs-lite: morale, stamina, greed/ambition drive autonomous choices — NOT survival needs.

## Combat / dungeon runs

- Abstract resolvable combat first (tick/turn math vs monster groups); optional
  spatial grid battle later for spectacle.
- Monsters with stats/abilities; boss encounters.
- Loot tables: equipment, gold, materials, rare artifacts.
- Risk/reward: push deeper vs retreat, driven by traits + current HP.

## Economy & progression

- Equipment: weapons/armor/accessories with modifiers; shop + forge (craft/upgrade).
- Gold flow: quest rewards → guild cut + adventurer pay → adventurers buy gear.
- Guild upgrades: facilities that passively buff the roster.
- Recruitment: newcomers appear at the tavern; hire them.

## Emergent "life" flavour

- **Chronicle**: narrated event stream ("Kara the Bold slew the Ogre King";
  "Finn fled the Crypt, dropping his shield").
- Procedural names + earned titles.
- **Legends/history**: notable events recorded permanently → readable guild history.

## Stretch / "idle MMO" horizon

- Inter-adventurer conflict: duels, rival guilds, factions.
- Multiple guilds competing on one world map.
- World events: invasions, festivals, plagues shifting quest availability.

## Observability tiers (the graphics layer — separate, optional)

- **Tier 0 (built): console + DOM chronicle** — pure data, trivial, great for debug.
- **Tier 1: React/Preact panels** — adventurer cards, quest board, charts over time.
- **Tier 2: 2D map view** — dots moving between locations (engine canvas renderer).
- **Tier 3: grid battle visualizer** for individual dungeon runs.

## Engine leverage (already available in `@pierre/ecs`)

- `EcsWorld` — entities/components/queries + `toJSON`/`loadJSON` (save/load for free).
- `@pierre/ecs/modules/rng` — `makeSeededRng`, `randomInt`, `pick`, `shuffle`.
- `@pierre/ecs/modules/tick` — `ManualTickSource` (headless/step), `FixedIntervalTickSource` (real-time).
- `Scheduler` — DAG-ordered systems; `EventBus` — typed sim events.
- `@pierre/ecs/modules/cooldown`, `easing`, `grid-based` (FOV/LOS), `collision`, `camera`.
