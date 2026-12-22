# Agent notes

Visible-first idle RPG guild simulation: characters living on a map, over a
deterministic, DOM-free sim core. The sim moves people about a drawn map of the guild,
the main view, with panels over it. Vite + TypeScript + Preact, consuming the sibling
ECS engine `@pierre/ecs` via `file:../Entity-Cornponent-System-Engine`.

## Commands

- `npm run dev` — Vite dev server (port 5210), Preact observability UI.
- `npm test` — vitest (determinism + progression + headless checks).
- `npm run lint` — eslint (@antfu config).
- `npm run build` — `tsc --noEmit && vite build`.
- `python -I tools/compose-characters.py <cache folder>` — rebuilds the character
  sheets and their entries in `credits.json` (needs Pillow).

The user owns playtesting/E2E on this project: verification is lint + build + tests.
Headless screenshots of the dev server are allowed, to check how the game looks;
playing it stays the user's.

## Design rule

**Visible first.** Before designing or building a feature, read
`docs/design/visible-world.md`: what a character does is acted out on the map, what it is
may stay in a panel, and the cost of showing an idea is part of its priority. It holds
over any other design doc that still assumes a world without positions.

## Invariants (do not break)

- **Determinism.** The sim is a pure function of `(seed + state + ticks)`. All
  randomness flows through the single seeded RNG owned by `Simulation`
  (`makeSeededRng`). Never call `Math.random()` in `src/sim/`.
- **No DOM / timers in the sim core.** `Simulation` must run in Node/tests
  unchanged. Timers live only in drivers under `src/runtime/` (and the drawing loop of
  `src/scene/`, which never steps the sim), and the DOM only in observers, the UI, the
  scene and the entry (`src/main.tsx`).
- **Enforced by lint.** The ESLint override `iag/sim-core` in `eslint.config.ts`
  enforces both rules above for `src/sim/`: it bans `Math.random`, wall-clock, timer,
  DOM and I/O globals, and imports of UI libraries, `ui/`, `scene/`, `observers/`,
  `runtime/` and `main.tsx`.
- **The golden run is the behaviour spec.** `src/sim/golden.test.ts` replays seed 42
  (2 days) against the committed files in `src/sim/__snapshots__/`. A pure refactor
  leaves them byte-identical; a failure means the change is wrong, so never regenerate
  to make it pass. They change only with a deliberate behaviour change: run
  `vitest -u`, review the diff, and say so in the commit message. Run tests from the
  `S:\…` path; from lowercase `s:\…` Vitest loads twice and every suite fails.
- **Observers are read-only.** Anything under `src/observers/` (and UI and scene) may
  read state and subscribe to the Chronicle, but must never mutate the simulation.
- **Ticks are the clock.** One `step()` = one atomic unit of sim time, a tenth of a
  second at 1×; an in-game hour is `TICKS_PER_HOUR` (300) ticks, and rates are written
  per hour. Drivers decide when to call it; the sim never reads wall-clock time.
- **The UI reads only `snapshot.ts` DTOs.** Outside `src/ui/state.ts` (which builds
  the simulation), it never imports `@pierre/ecs` (types included),
  `sim/simulation` or `runtime/`, and imports other sim modules as types only,
  except the engine-free `sim/snapshot`, `sim/chronicle`, `sim/config`,
  `sim/character/archetypes` and `sim/place/guild-map`. `src/scene/` is held to the
  same boundary, except that it may import `@pierre/ecs` and its drawing modules. The
  ESLint overrides `iag/ui-boundary` and `iag/scene-boundary` in `eslint.config.ts`
  enforce this; a new engine-free sim module they need as a value goes on the
  allow-list they share.
- **No prose in the sim.** It records typed events; sentences (`narrate()` in
  `src/ui/narrate.ts`) and display labels (`src/ui/format.ts`) live in `src/ui/`. An
  event copies the names it needs, since what it names may be gone when it is told.

## Key paths

- `src/sim/simulation.ts` — the core's shell: constructor, `tick`, `step()` (runs the
  ordered `SYSTEMS` list), `snapshot()` (the engine-free view the UI reads) and
  `scene()` (the bodies the map draws). It owns the `SeededRng` and the Chronicle and
  holds no game rule; a rule goes in a system.
- `src/sim/state.ts` — `SimState` (world, component stores, the ordered `roster` and
  `quests` id lists, the queue of those on their way in, the equipment, plans, nights,
  came-home and staff maps, guild gold/stock, `tick`, `nextItemId`),
  `SimContext` (`rng`, `chronicle`, `config`) and `SimSystem = (state, ctx) => void`. New sim
  state is a field here, not a loose field on `Simulation`.
- `src/sim/creature.ts` — the one place that reads and changes a creature:
  `creature()` returns the readonly `CreatureView`, and `refreshDerived`, `equip`,
  `grantXp`, `addGold`, `setActivity` write. Only `refreshDerived` writes the cached
  `Vitals.maxHp` and only `equip` writes an equipment slot.
- `src/sim/systems/` — one file per phase of a tick (`quest-board`, `expeditions`,
  `recovery`, `recruitment`, `arrivals`, `training`, `staff`, `daily-life`), and `economy`, what
  changes hands. `step()` increments `tick`, then runs the systems in the order
  `SYSTEMS` lists them in `simulation.ts`; the order is part of determinism because
  they share one RNG.
- `src/runtime/driver.ts` — real-time `SimDriver` (animation frames into fixed ticks,
  times the speed).
- `src/sim/chronicle.ts` — the event log (primary observability surface): the union
  of event types and `Chronicle`, which numbers and keeps them.
- `src/sim/character/` — archetypes + seams (`deriveCombat`, `xpForLevel`,
  `rollAdventurer`, names) and who wears which look (`looks.ts`). Deepen abstractions
  here. `staff.ts` names those who work at the guild, who are on the map and never on
  the roster.
- `src/sim/quest/` — quest-loop seams (`rollQuest`, `chooseParty`,
  `resolveEncounter`). Deepen combat/quest generation here.
- `src/sim/economy/` — economy seams: `items.ts` (`makeItem`, `rollLoot`,
  `itemScore`, `sellValue`) and `shop.ts` (`choosePurchase`, `shouldKeepLoot`). Gear is
  plain value objects (not ECS entities); equipped sets live in a `Map` on
  `SimState`. Every item is sourced: quest loot goes to the party, who keep upgrades
  and sell the rest to the guild, so the shop only ever holds second-hand stock
  (`SimConfig.sellFraction` sets the guild's buy-back price).
- `src/sim/config.ts` — the clock (`TICKS_PER_HOUR`, `clockOf`) and the central
  tunables (starting roster, board size, recruitment curve, rest and idle training
  rates, guild buy-back and cut fractions, when parties may leave and how many stay),
  which `SimulationOptions.config` overrides.
- `src/sim/components/` — ECS component definitions (identity, stats, progress,
  vitals, activity, assignment, quest, wallet, body).
- `src/sim/snapshot.ts` — plain DTOs; the engine/UI boundary.
- `src/sim/place/` — `guild-map.ts` is the guild map as data (ground rows and
  furniture), engine-free: the sim and the drawing read the same tiles. `walking.ts`
  owns who holds which tile, routes and steps; `journey.ts` is the walks of going on a
  quest and coming back; `plan.ts` is what someone on the map is doing.
- `src/scene/` — draws the guild on a canvas as engine entities (`showScene` in
  `scene.ts`); `camera.ts` is where the player looks (opening view, drag and zoom);
  `glide.ts` puts someone between two tiles; `hit.ts` says who is under the pointer.
- `src/scene/art/` — the art, under its own licences: pack images (`packs/`), their
  authors' lists (`sources/`, never edited), composed character sheets
  (`characters/`) and `credits.json`, the one source of the Credits view. Every
  image needs an entry there, or the tests fail; the composer
  (`tools/compose-characters.py`) rewrites its `characters` list, so edit that in
  the script.

## UI (`src/ui/`)

- **Split by reusability.** `state.ts` mirrors the sim into signals, is the only
  module that constructs the simulation, and owns UI-only state (which panels,
  sheets and quests are open, the log filter). `format.ts` holds display labels, colour tones
  and number formatting (no JSX, no DOM); `narrate.ts` turns an event into its
  sentence and its category; `app.tsx` is shell composition only.
  `primitives/` holds generic building blocks (Badge, Meter/MeterLine, Panel,
  SectionTitle, StatGrid), re-exported from `primitives/index.ts`. `views/` holds one
  file per region: `guild-header`, `nav-rail`, `guild-map` (hosts the scene),
  `map-tooltip` (who is pointed at, over the map), `roster`, `quest-board`, `market`,
  `adventurer-sheet`, `quest-detail`, `chronicle`, `credits`.
- **A piece is born inside the view that needs it**, and moves up to `primitives/`
  only once it stops knowing about the domain. `primitives/` must never import from
  `views/`.
- **Styling.** One file per component with a co-located `*.module.css`, so a
  component cannot style another's markup. The only global classes are `.num` and
  `.empty` in `styles/tokens.css` (palette, reset, shared utilities) and the frame
  classes `.app`, `.shell`, `.rail`, `.work` in `styles/shell.css` (which also owns
  the breakpoints and the winkit theme variables on `.wk-layer`). `shell.css` loads last and wins ties, so it must never set a property a
  module also sets.
- **Shape:** a docked spine — header, nav rail, the map — plus floating windows from
  `@pierre/winkit`: the rail's panels (roster, quest board, market, credits,
  chronicle), and adventurer sheets and quest details opened from their cards. The
  map is the main view and is never replaced. Window geometry persists to
  `localStorage` under `iag.window.*`, except while the screen is narrow; the rail's
  "Reset windows" control clears it and remounts the windows via `layoutEpoch`.
- **Widths:** the `1080px` breakpoint is written five times — once as
  `NARROW_QUERY` in `src/ui/use-media-query.ts` and once in each of
  `styles/shell.css`, `primitives/panel.module.css`, `views/nav-rail.module.css`
  and `views/chronicle.module.css`. CSS cannot read a TS constant, so they must be
  changed together. Below it the rail becomes a tab strip and `useIsNarrow` swaps
  the floating windows for panels stacked under the map, with the *same* content
  components (which is why those components own no frame); the reset control is
  hidden, since nothing has geometry.
- `@pierre/winkit` — a local `file:` dependency at `../../Packages/winkit`, built
  by its own `prepare` script. Import `'@pierre/winkit/styles.css'` before the app
  stylesheets so the app's palette wins. The library is owned separately; do not
  change it from this repo.

## Docs map

- `docs/roadmap.md` — build principles and the next slice.
- `docs/backlog.md` — everything not done: bugs, tech debt, the idea wishlist.
- `docs/decisions.md` — technical decisions a reader of the code would question.
- `docs/design/` — game design, written for a reader without the code.
  `design/visible-world.md` is the rule every other design follows.
  `design/index.md` is the axis catalog (every big system, built or planned, with
  its north star); one doc per built axis (adventurers, quests, combat, economy,
  items) holds its current behaviour, design decisions and direction, and
  `design/expedition.md`, `design/dungeons.md` and `design/parties.md` design a
  quest's journey, the lasting dungeons it explores and who sets out on it, for the
  Quests axis. `design/renown.md` designs fame and rank for adventurers, companies
  and the guild, shared by the Adventurers and Quests axes.
  `design/world-pressure.md` designs the storyteller that paces world events, for the
  planned World pressure axis.
  `design/monsters.md` designs which monsters outlive a fight and become named foes, for
  the planned Monsters axis.
  `design/creature-model.md` is the data spine shared by every creature, with one
  doc per layer in `design/creature/`.
- `docs/research/` — reviews and research awaiting decisions; deleted once decided.
- `docs/plans/` — plans in progress; deleted when finished.

## Engine discovery

Before hand-rolling a helper, check the engine catalog at
`../Entity-Cornponent-System-Engine/docs/agent/engine-api.md`.
