# Idle Adventurer Guild

An idle RPG you watch: up to twenty adventurers live at their guild, set out on
quests in parties, buy gear and die for good. The simulation is a deterministic,
DOM-free core; the map and the panels only draw it.

## Features

- A self-running guild: adventurers with classes, stats and levels take quests,
  fight, earn gold, get wounded and sleep it off; recruits drift in to replace the
  dead.
- A sourced economy: quest loot goes to the party, who keep their upgrades and sell
  the rest to the guild's second-hand market, where others buy it.
- The guild's rooms drawn as a map that fills the screen, with day and night.
  Adventurers drink at the tavern, read the quest board, shop and sleep there, and a
  party gathers in the hall before walking out by the door.
- Drag to look around, and scroll or pinch to zoom. Point at someone to see who they
  are and what they are doing, and click or tap an adventurer to open their sheet.
- Over the map, movable windows for the roster, quest board, market, narrated
  chronicle, adventurer sheets and quest details, with speed controls. A narrow
  screen stacks them under the map.
- The guild pauses while its tab is hidden.

## Quick start

```sh
npm install      # installs deps + links the local @pierre/ecs and @pierre/winkit
npm run dev      # the game at http://localhost:5210
npm test         # headless determinism tests
```

## Architecture in one breath

- **`src/sim/`** — the deterministic core. `Simulation` owns the ECS world, a
  single seeded RNG, the tick counter, and the Chronicle. It never touches the
  DOM, timers, or `Math.random`.
- **Drivers** decide *when* ticks fire: `SimDriver` (real-time, with speed
  controls) in the browser; a manual step loop in tests.
- **Observers** (`src/observers/`), the map (`src/scene/`) and the panels
  (`src/ui/`) read state / subscribe to the Chronicle to render. Deleting them
  leaves sim behaviour identical.

Built on the sibling `@pierre/ecs` engine. The game design lives in
[docs/design/](docs/design/index.md), the build order in
[docs/roadmap.md](docs/roadmap.md), and agent conventions in [AGENTS.md](AGENTS.md).

## Art licences

The art is other people's work, under its own licences. **Credits** in the game
lists every author and licence, from
[src/scene/art/credits.json](src/scene/art/credits.json).
