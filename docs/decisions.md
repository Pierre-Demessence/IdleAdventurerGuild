# Decisions

Technical choices a reader of the code would question. Game-design decisions live in
each [design/](design/) doc.

## Simulation

- **Gear is plain value objects, not ECS entities.** Equipped sets live in a
  `Map<EntityId, EquipmentSet>` on `SimState` and the shelf is an `Item[]`. A
  component schema holds flat primitives, so it cannot nest item objects, and value
  objects are simple to copy and compare. Items graduate to entities only when a
  feature needs per-item state.
- **Party membership is derived, not stored.** An on-quest adventurer carries
  `Assignment { questId }` and the party is a query over assignments, rather than an
  array on the quest, for the same flat-primitive reason.
- **The second-hand shelf has no cap, and buy-back never refuses an item.** A cap or
  a refused sale would make items vanish and break provenance. When the treasury
  cannot pay the full buy-back price, the seller gets what is there and the item
  still goes on the shelf, so the treasury never goes negative. Clearing the shelf by
  price is the intended fix.

- **Systems are plain `(state, ctx)` functions in a hand-ordered list, not engine
  systems.** Every system draws from the one shared RNG, so their order is part of
  determinism, and a literal `SYSTEMS` array in `simulation.ts` shows that order at a
  glance. The engine `Scheduler` (B7) is for once the order becomes a real dependency
  graph; adopting it earlier adds machinery without removing a hand-written line.

- **Time in the sim is counted in ticks, not with the engine's `timer` or `cooldown`
  modules.** Those count milliseconds, and a tick is the sim's only unit of time: rates
  are written per in-game hour of 300 ticks, and anything timed, a skill's cooldown
  included, counts ticks. Milliseconds belong to the driver and the drawing.

- **The simulation stays DOM-free although the game is visible-first.** Positions,
  paths, reach and sight are simulation state, and the screen only draws them. That
  keeps movement and fights testable without a browser, makes a run replayable from its
  seed, and lets the look change without touching a rule. Letting the drawing own
  movement would be quicker at first, and would tie what happens to the frame rate.

## UI

- **Plain CSS tokens and CSS Modules, no Tailwind or component library.** The panels
  are bespoke widgets (meters, adventurer cards, quest cards, a log) that a kit does
  not provide, and the 200 ms snapshot re-render path stays dependency-free.
- **The UI handles the `done` quest phase although no snapshot contains it.**
  `cleanupQuests()` runs in the same `step()` that sets `done`, so the "Resolved"
  badge, the settled card style and the `ok` meter tone are unreachable today. They
  stay because `QuestPhase` declares `done` and the UI handles every value of the DTO
  contract it reads.
- **Roster cards carry one `aria-label` and decorative meters.** A `<button>` is a
  presentational container, so nested `role="progressbar"` elements are not exposed
  anyway; without the label the card's accessible name was every visible number
  concatenated.
- **The chronicle is `role="log"` with `aria-live="off"` and `tabIndex={0}`.** The
  role's implicit polite live region would announce several lines per tick, and the
  log is meant to be read, not narrated. The tab stop lets keyboard users scroll it
  in browsers that do not focus scrollable regions.
