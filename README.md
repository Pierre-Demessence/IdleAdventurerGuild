# Idle Adventurer Guild

A headless-first idle / auto RPG that simulates a whole guild of adventurers —
dozens of them going on quests, diving dungeons, buying gear, and dying. The
simulation is a deterministic, DOM-free core; graphics are pure observability
layered on top and are never a dependency of the sim.

## Quick start

```sh
npm install      # installs deps + links @pierre/ecs (sibling repo)
npm run dev      # live observability view at http://localhost:5210
npm test         # headless determinism tests
```

## Architecture in one breath

- **`src/sim/`** — the deterministic core. `Simulation` owns the ECS world, a
  single seeded RNG, the tick counter, and the Chronicle. It never touches the
  DOM, timers, or `Math.random`.
- **Drivers** decide *when* ticks fire: `SimDriver` (real-time, with speed
  controls) in the browser; a manual step loop in tests.
- **Observers** (`src/observers/`) read state / subscribe to the Chronicle to
  render. Deleting them leaves sim behaviour identical.

Built on the sibling `@pierre/ecs` engine. See [docs/INDEX.md](docs/INDEX.md).
