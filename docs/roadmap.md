# Roadmap

How the project is built and in what order. Everything not yet scheduled lives in
[backlog.md](backlog.md); per-system design lives in [design/](design/), and the
catalog of big axes and their north stars in [design/index.md](design/index.md).

Next ID: S10

## Guiding principles (load-bearing)

- **Visible first.** The game is worth what there is to watch: characters on a map,
  doing things. A feature starts from what the watcher will see, and an action nobody
  can see is not ready to be built. What may stay in a panel, and how the cost of
  showing an idea sets its priority, is in
  [design/visible-world.md](design/visible-world.md).
- **The simulation holds the world; the screen draws it.** Positions, paths, reach and
  sight belong to the simulation, a pure, deterministic function of
  `(seed + state + ticks)` with one seeded RNG and never a `Math.random()`. It runs
  identically in the browser, in Node and in tests, which is how movement and fights
  get tested. The screen reads state and events, smooths and decorates them, and never
  writes back.
- **Ticks are the only clock.** "Real-time" just means a wall-clock driver fires
  ticks; "step" means a test/button fires them. Same tick function either way. It
  fires ten times a second at 1×. Today each tick stands for one in-game hour; from S5
  on, an hour takes about 300 ticks.
- **A small world, lived in.** About twenty adventurers at the most, each recognisable.
  They have habits (a drink, a night's sleep), never survival needs.
- **Vertical slices.** Each slice ships its rules and its visuals together, and ends
  with something new to watch.
- **Abstract behind seams, and note the north star.** A system may start simple (combat
  = a stat roll). That is fine *if* (a) the deep end-goal is written down as a north
  star (in that system's [design/](design/) doc once the system exists, or in the
  [axis catalog](design/index.md) until then), and (b) the abstraction sits behind a
  seam so deepening it is an extension, not a rewrite.

## Slices

In build order. Each one keeps what already works running until its visible version
replaces it.

- **S5 — Life at the guild.** ([Plan](plans/life-at-the-guild.md)) The guild hall and the
  tavern on screen. Adventurers walk
  around them, sit down, drink, read the quest board, browse the shop, sleep, and
  gather before a quest. A party leaves by the door and comes back through it; what
  happens outside still follows today's rules, unseen. Brings positions, the grid,
  pathfinding, the new clock (with the rates in `src/sim/config.ts` and quest durations
  rescaled to it), smooth drawing, and events as data for the screen to draw from (F3
  in [research/architecture-review.md](research/architecture-review.md)). The look
  is pixel characters on a grid, drawn with the LPC art
  [design/visible-world.md](design/visible-world.md) names. The throwaway page in
  `prototype/` (`/prototype/` on the dev server) shows the movement and the effects in the
  chosen art, and is deleted when this slice replaces it.
  *Done when* watching the guild for ten minutes shows who is doing what without
  opening a panel.
- **S6 — The land outside.** The road, the forest and the ruins join the map. Parties
  walk to where the quest is and back, herbs are picked where they grow, and monsters
  stand where they live. A fight is still settled in one roll, on the spot. Brings the
  moving camera, following someone, and chronicle lines that lead to the place.
  *Done when* a party can be followed from the board to its goal and home.
- **S7 — Fights on the map.** Monsters as creatures with stats, fighting in real time
  and real places: melee, arrows, a fireball, a heal. Builds most of the kit of visual
  pieces.
  *Done when* a watcher can tell why a fight was won or lost by looking at it.
- **S8 — The fallen and the found.** At 0 HP an adventurer goes down where they stand.
  Friends stabilise and carry them, a passer-by can find them, and the infirmary has
  beds with people in them. What the dead leave stays where they fell.
  *Done when* a rescue happens because someone was near enough.
- **S9 — Into the dungeon.** Floors as maps: dark rooms that light up when entered,
  doors, traps, vaults, stairs, and the choice to go deeper or turn back.
  *Done when* a dungeon explored by one party is found changed by the next.
