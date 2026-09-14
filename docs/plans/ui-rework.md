# UI rework — dashboard shell

> **Status:** Stage 3 replaced the Stage 1 shell. The Design, Shell and Visual
> system sections below describe the four-panel dashboard that Stage 1 built and
> that Stage 3 replaced with a nav rail plus floating windows; they are kept as
> the record of how the first pass was reasoned about. The Structure and Stages
> sections describe the current code. Anything still open lives in
> `docs/TODO.md`.

## Problem

The observability UI has outgrown its layout.

1. **The Chronicle collapses.** `.app` is a fixed `100vh` flex column and `.layout`
   is a grid whose implicit row is `min-height: auto`, so the roster/quest block
   cannot shrink below its content. The Chronicle — sized `flex: 1` with a `0`
   basis — receives only what is left over, which is often nothing. It renders
   one line high and is unreadable.
2. **Space is wasted, not shared.** `.app` is capped at `max-width: 960px` and
   centred, so a wide monitor shows a narrow strip of content with large empty
   margins while the content itself is vertically starved.
3. **Most of the snapshot is unshown.** `AdventurerSnapshot` carries activity,
   archetype, role, level, 4 attributes, 4 derived combat stats, HP/max, XP/next,
   gold and 3 equipment slots. The UI surfaces a fraction of it.
4. **Row selection is not keyboard reachable.** Roster rows are `<tr onClick>`
   with no focus or key handling.

## Rules this plan follows

- `docs/ROADMAP.md:12` — *"Graphics are observability, never a dependency."* The
  arrow points sim → UI. Nothing here changes `src/sim/`.
- `docs/ROADMAP.md:51` — *"UI is never a standalone slice."* This pass is scoped
  to **repairing** observability (the Chronicle defect) plus a layout shell. It
  adds no new concept, so it does not create a feature slice. Anything needing
  new sim data is deferred below.
- **Scope: existing snapshot DTOs only.** No `src/sim/` changes. The UI keeps
  reading the `snapshot.ts` boundary and never imports `@pierre/ecs` (nor sim
  modules that transitively pull it — hence UI-local display labels rather than
  reusing `questLabel()`, which would drag `@pierre/ecs/modules/rng` into the
  bundle).

## Design

Approach: **plain CSS design tokens + rebuilt app shell**. No new dependencies.
Selected over Tailwind/component-library because the panels are bespoke widgets
(meters, adventurer cards, quest cards, a log) that a component kit does not
provide, and because the 200 ms snapshot re-render path stays dependency-free.

### Shell

`100dvh` grid: header row + a content grid of four independently-scrolling panels.

| Panel | Role | Content (all existing DTO data) |
|---|---|---|
| Header | always visible | guild name, treasury, quests done, roster size, second-hand stock, tick, speed controls |
| Roster | index | per adventurer: name, level, archetype, role, activity, HP + XP meters |
| Inspector | focus | selected adventurer: identity, vitals, attributes, derived combat, equipment, wallet |
| Quest board | live action | tier, type, phase, party size, reward, progress |
| Chronicle | the story | tick-stamped log, newest at the bottom, sticks to bottom while pinned |

### Layout rules (the actual fix)

- The shell is `min-height: 0`; **every** scroll container down the chain sets
  `min-height: 0` so nothing is forced to its content size.
- Each panel is its own flex column with an internal `overflow-y: auto` body.
  **No panel competes for leftover height** — this is what removes the collapse.
- `grid-template-areas` is declared once and redefined at two breakpoints:
  - **wide** — `roster · inspector · quests · chronicle` (four columns)
  - **medium (≤1500px)** — `roster · (inspector over quests) · chronicle`
  - **narrow (≤1080px)** — single column in DOM order, the shell itself scrolls
- The shell row has a **240px floor**, and the document scrolls if the header alone
  outgrows the viewport, so the viewport can never squeeze the panels to nothing.

### Visual system

Tokenised in `:root` (surfaces, lines, text ramp, accent, semantic colours,
geometry, fonts). Cool/neutral dark surfaces with a single cool-blue accent plus
amber used sparingly as a hot accent (gold, warnings) — per the 60-30-10 rule.
Near-white text on dark, never pure white. Hot colours appear only as small
semantic accents (badge tints, meter fills), never as large surfaces.

- Colour-coded activity/phase badges and tier chips.
- HP meter tone shifts green → amber → red as health drops.
- Meters transition their fill over the 200 ms refresh interval to smooth the
  chunkiness noted in `docs/TODO.md`, disabled under
  `prefers-reduced-motion: reduce`. This softens the jumpiness; it does not
  replace the interpolation item, which stays open.
- Chronicle uses a monospace face and tabular tick column; auto-scroll pauses
  when the reader scrolls away from the bottom.

### Structure

The UI is split by **reusability**: one file per component, each with a
co-located CSS module.

```
src/ui/
  app.tsx                      shell composition only
  state.ts                     signals; the only module that builds the Simulation
  format.ts                    display labels, colour tones, number formatting
  primitives/                  generic — lifts into another app unchanged
    index.ts                   barrel
    badge.tsx       + badge.module.css
    meter.tsx       + meter.module.css        Meter (file-private) + MeterLine
    panel.tsx       + panel.module.css
    section-title.tsx + section-title.module.css
    stat-grid.tsx   + stat-grid.module.css
  views/                       one file per region, each with its own module
    guild-header.tsx + guild-header.module.css
    nav-rail.tsx     + nav-rail.module.css
    roster.tsx       + roster.module.css          docked view
    quest-board.tsx  + quest-board.module.css     docked view
    market.tsx       + market.module.css          docked view
    adventurer-sheet.tsx + adventurer-sheet.module.css   window content
    quest-detail.tsx + quest-detail.module.css           window content
    chronicle.tsx    + chronicle.module.css               window content
  styles/
    tokens.css                 global palette, reset, shared utilities
    shell.css                  the frame (rail | work), breakpoints, winkit theme
```

The rule that keeps the split honest: **a piece is born inside the view that
needs it, and only moves up to `primitives/` when it stops knowing about the
domain.** `primitives/` never imports from `views/`.

Two consequences are load-bearing:

- **CSS Modules scope each component's styling**, so a component cannot style
  another's markup. The genuinely cross-cutting classes stay global on purpose:
  `.num` and `.empty` in `tokens.css`, and the shell's `area-*` region classes in
  `shell.css`.
- **`shell.css` loads last**, so a declaration there wins a tie. That is only
  intended for `grid-area`; the file must never set a property a module also sets,
  because the module could not override it.

## Stages

### Stage 1 — rebuild the layout (done)

Built as one flat `components/` folder plus a single `styles.css`; relocated in
Stage 2. What it established still holds: every region owns its own scroll
container, the roster is keyboard-operable, and the chronicle follows the live
feed until the reader scrolls away.

- [x] Display labels + formatting helpers
- [x] Shared primitives: Panel, Badge, MeterLine, StatGrid, SectionTitle
- [x] Region views: guild header, roster, inspector, quest board, chronicle
- [x] Four-panel shell with per-region scrolling and two breakpoints
- [x] Verify: lint, build, tests, peer review
- [x] Update `docs/agent/README.md`

### Stage 2 — split by reusability (done)

- [x] `primitives/` — one file per component, each with a co-located `*.module.css`
- [x] `views/` — the regions moved, consuming `primitives/index.ts`
- [x] `styles/tokens.css` + `styles/shell.css` — global concerns separated out
- [x] Delete `components/` and the monolithic `styles.css`, with no re-export shim
- [x] Verify: lint, build, tests, and the built stylesheet shows scoped class names
- [x] Peer review

### Stage 3 — shell and floating panels (in progress)

Replaced the four-panel dashboard with a docked spine — header, nav rail, one
active view — plus floating windows from `@pierre/winkit` for the chronicle, the
adventurer sheets and the quest details. Views are for browsing; windows are for
watching or comparing. Windows float over the whole page, including the rail and
header, which is why the rail carries a "Reset windows" escape hatch.

- [x] Docked spine: header + nav rail + one active view
- [x] `views/` gained `nav-rail`; the roster, quest board and market are the views
- [x] Adopt `@pierre/winkit`: chronicle (open by default, right), adventurer
      sheet and quest detail as windows, cascading on open
- [x] Chronicle categories: `kind` in the sim, filter chips and colour in the log
- [x] Market view, backed by a new `stock` field on `GuildSnapshot`
- [x] Reset-windows control, which remounts via `layoutEpoch` rather than reloading
- [x] Auto-close a window whose adventurer died or whose quest left the board
- [ ] Narrow screens: rail → tabs is done; windows still float instead of
      becoming docked stacked panels
- [ ] Raise a newly opened window above ones already on screen — blocked on a
      one-line `@pierre/winkit` change (raise on mount), since a window that
      mounts already-open never fires its open transition. The repo is owned
      separately, so this is a request to that owner, not a local fix
- [ ] Verify + peer review of the remaining items

## Deliberate decisions

- **The `done` quest phase is handled even though the sim never exposes it.**
  `cleanupQuests()` runs in the same `step()` that sets `phase = 'done'`
  (`src/sim/simulation.ts:163,187-196,224,518`), so no snapshot can contain a
  resolved quest and the "Resolved" badge, the `.quest.settled` rule and the `ok`
  meter tone are unreachable today. They stay because `QuestPhase` declares `done`
  and the UI should handle every value in the DTO contract it reads.
- **Roster cards carry a single `aria-label`** and their meters are marked
  `decorative`. A `<button>` is a presentational container, so nested
  `role="progressbar"` elements are not exposed anyway; without this the card's
  accessible name became a long concatenation of every visible number. The label
  covers name, archetype, role, level, activity, health and XP.
- **The chronicle is a `role="log"` with `aria-live="off"`.** The role's implicit
  polite live region would announce several lines per tick; the log is meant to be
  read, not narrated. It also carries `tabIndex={0}` so keyboard users can scroll
  it in browsers that do not auto-focus scrollable regions.

## Out of scope / follow-ups

- **Chronicle categories.** Entries are `{tick, message}` only, so the log cannot
  colour or filter by event kind. Needs a sim-side `kind` field on
  `ChronicleEntry`.
- **Chronicle entry identity.** Without an id on `ChronicleEntry` the log keys rows
  by `tick` + list index. Because the buffer is a sliding window, every drop-off
  shifts the indices and re-creates all visible rows. A monotonically increasing
  `id` on the entry would make the keys stable.
- **Quest party member names.** `QuestSnapshot` exposes `partySize` only;
  showing *who* is on a quest needs a `party` field in `snapshot.ts`.
- **Shop stock listing / item rarity.** The header shows a stock *count*;
  browsing the market needs a stock DTO. Item rarity does not exist in the data
  model yet (`docs/design/items.md` is design-only).
- **Bar interpolation.** The CSS transition smooths the visible chunking; true
  interpolation between snapshots remains open in `docs/TODO.md`.
- Pierre owns the dev server and playtest/E2E on this project; verification here
  is build + lint + tests, not browser E2E.
