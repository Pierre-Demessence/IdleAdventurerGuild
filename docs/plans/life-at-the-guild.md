# S5 Life at the guild

Delivers the [roadmap](../roadmap.md) slice S5 and the backlog entries B1, B2, B11 and
B31. The rule behind it is [visible-world.md](../design/visible-world.md). The look is
settled: `prototype/` (`/prototype/` on the dev server) is the reference for the art, the
movement and the light, not a source of code to keep.

**Goal.** Opening the game shows the guild as a place: adventurers walk, sit, drink,
read the quest board, shop and sleep there, gather for a quest, leave by the door and
come back through it. Ten minutes of watching tells who is doing what with no panel open.

Status: finished, waiting for the user's review.

## Acceptance criteria

Watching

- **AC1** When the game opens, the map is the main view. The roster, quest board, market,
  chronicle, sheets and credits open over it on a desktop, and stack under it below
  1080px. Check: screenshots at 1280×720 and 390×844, against what the user chose in S5e.
- **AC2** While the game runs, each adventurer at the guild stands on one tile, never on
  a blocked one, and no two share a tile. Check: invariant test, every tick of 2 days on
  5 seeds.
- **AC3** When someone moves, they go one tile at a time in eight directions without
  cutting a corner, and glide between tiles on screen. Check: tests for the steps, and
  for the drawn position moving less than a tile between two frames at 1×, 4× and 16×.
- **AC4** Every action in "A day at the guild" happens within 3 days on each of 5 seeds,
  at the place it belongs to (a drink on a seat, sleep in a bed, reading in front of the
  board). Check: test.
- **AC5** When the pointer rests on a character, a tooltip gives the name, class and
  action. A click or a tap on an adventurer opens their sheet, which gives the action
  too; staff have the tooltip only. A drag never counts as a click. Check: tests for the
  hit and the drag threshold, and a headless hover and click.
- **AC6** Over 10 days on 5 seeds, at least half of the roster is on the map on average
  from 08:00 to 22:00, and there is always at least one adventurer. (Today about 10% are
  home.) Check: test.
- **AC7** While fewer than seven living members share a class, no two of them look alike.
  Check: test.

Quests, shop, rest

- **AC8** When a party is called, its members walk to the meeting place, leave together
  by the hall door and vanish at the edge of the map; survivors come back the same way.
  Check: test over the recorded events and positions.
- **AC9** If a called member has not arrived after an in-game hour, the party is called
  off, its members are free again and the quest is open again. Check: test with a member
  walled in.
- **AC10** An item is bought only by someone who has finished browsing at the counter,
  and rest heals only someone lying in their own bed. Check: tests.
- **AC11** Over 10 days on 5 seeds, the roster stays between 5 and 20, the treasury never
  goes negative, and quests are both won and lost. Check: test, in the same runs as AC6.

Core

- **AC12** Same seed, same run: events and positions are identical. Check: golden run.
- **AC13** The simulation records events with no English in them, and `narrate()` over
  seed 42's events gives back today's chronicle file byte for byte. Check: test in S5a,
  before any rule changes; from S5b on, a test of one sentence per event type.
- **AC14** When the browser tab is hidden, the guild pauses; when it is shown again, it
  goes on from the same tick. Check: driver test.
- **AC15** The header and the chronicle give times as a day and an hour, starting at
  day 1, 08:00. Check: test on the formatting.

Art

- **AC16** "Credits" is always visible in the navigation, on desktop and phone, and opens
  a list giving for each work its title, authors, licences (linked), source (linked) and
  what was changed. Check: screenshot; test on the data.
- **AC17** An image file with no credits entry, an entry with a missing field, or a
  source list naming a link the credits lack fails the tests. Check: the test itself.
- **AC18** If an image cannot be loaded, the map area says so and the panels keep
  working. Check: headless run with one image blocked.

## Design

### Clock

A tick is a tenth of a second at 1×; an hour is 300 ticks, a day 7200.
`TICKS_PER_HOUR` and the hour and day helpers live in `src/sim/config.ts`, where rates
are written per hour. The sim counts ticks only; the engine's `dtMs` modules stay in the
drawing (settles F14 of the [architecture review](../research/architecture-review.md)).
`SimulationOptions` takes a partial config (F8), so tests can vary it.

Dividing today's rates by 300 would keep people away for 15 to 45 minutes each way, so
trips are set for watching: a leg takes `1 + 0.8 × tier + up to 1` hours, a round trip 2
to 6 minutes at 1×. Resting heals 10 HP an hour, recruits come at 0.1 an hour times
today's room-left factor, and idle training is unchanged per hour. A trial of these
numbers and the quest rules below on today's systems, without positions (30 days, 5
seeds), gave 4 to 5 trips a day, 57% of the roster home by day, 38 to 48% of quests won,
2 to 4 deaths and a roster of 10 to 14.

### The guild map

One hand-drawn map, as data in `src/sim/place/guild-map.ts`: rows of ground tiles, and a
list of furniture, each with a kind, a tile, a size, whether it blocks, and what it is
for (seat, bed, board spot, bar spot, shop spot, meeting spot, exit). The module is
engine-free, so the drawing reads the same data. It keeps the prototype's hall and
tavern and adds a shop with a counter, a dormitory of 20 beds (the most adventurers there
can be) and a road to the edge of the map. The prototype's art packs already hold beds,
counters, shields and weapons, so no new pack is needed.

### Characters

- New state on `SimState`: a `body` component (tile, previous tile, step start and
  length, facing, pose and since when, held thing) and a `plans` map from id to the path
  and remaining tasks, a map for the reason `equipment` is one. A body exists only while
  its owner is on the map.
- `src/sim/place/` holds the grid: what blocks, routes (engine `findPath`), who occupies
  or has claimed a tile, and stepping. Someone blocked waits, then goes around, then
  gives up and chooses again. A tile takes 3 ticks for rangers and rogues and 4 for
  everyone else, 1.4 times that on a diagonal, as in the prototype.
- `action` (an enum such as `drinking` or `readingBoard`) says what someone does; its
  wording lives in `src/ui/format.ts`. `activity` stays, as who is free for what.
- `look`, 0 to 5, is drawn when an adventurer joins, among the looks that the fewest
  living members of their class wear.
- The tavern keeper and a shopkeeper are staff: bodies with their own short routine, not
  on the roster. They arrive by the road at 07:00 and leave at 23:00.

### A day at the guild

| Action | Where | Rule |
| --- | --- | --- |
| Drink | bar, then a seat | order while the keeper is there, carry the mug, sip; drinks are free |
| Read the board | a board spot | from 07:00; ends by proposing a quest (below) |
| Browse | the shop counter | while the shopkeeper is there; ends by buying what `choosePurchase` picks, if anything |
| Sit, take the air | hall seats, outside | fills the gaps |
| Sleep | their own bed | from about 22:00 to 06:00, shifted up to an hour per person; the wounded go to bed on return and stay until healed |

Chance picks among the actions open at that hour; personality comes later. Loot is still
kept or sold the moment a party is back, and idle training still pays experience unseen.

### Going on a quest

- **Who goes.** Whoever finishes reading proposes the first open quest that `chooseParty`
  can fill from the adventurers who are awake and healthy and have been home for 6 hours.
  Newcomers and the first adventurers count as rested.
- **Who stays.** A third of the roster, rounded up and counting the wounded, is always
  home, which caps the party's size. Without this rule the trial left the guild empty for
  7 to 10 hours.
- **When.** One party gathers at a time, between 07:00 and 15:00, so most are home by
  night.
- **Too-hard quests are still tried** (B45): `chooseParty` is unchanged. In the trial,
  refusing them left no deaths at all in 30 days, and the new pace already wins about
  twice as often as today.
- **What shows.** Called members drop what they do, with a "!" overhead, and meet in the
  hall: a new quest phase, `gathering`, between `open` and `outbound`. Away, today's
  rules apply unseen. Returning members step onto the road one after another, and a
  recruit arrives the same way. When the game opens, the first adventurers are already at
  the guild, in the middle of something.

### Events

F3 of the architecture review, with two choices made: `narrate()` and the event's
category live in `src/ui/narrate.ts`, and events copy names, so a fallen adventurer's
entity can still be destroyed. The chronicle gains one line, for a party called off;
daily actions are seen on the map and not written down.

### Drawing

- `src/scene/` draws the map with the engine's canvas renderer, camera and particles. It
  reads the guild map and `Simulation.scene()`, a DTO of the bodies, and never writes to
  the sim. `src/ui/views/guild-map.tsx` hosts it.
- `SimDriver` advances on animation frames through the engine's fixed accumulator, times
  the speed, and exposes how far it is into the next tick, which the scene uses to glide.
  Panels refresh only when the tick has changed (F9).
- Effects: shadows, flickering hearth and candles, the mug, "!", a light on a level
  gained at the guild, sparks on a purchase. Night is a blue tint under the lights, and
  characters stay easy to tell apart. A sleeper is the front-facing figure under the
  bed's own blanket, since LPC has no lying pose.
- The prototype's fireball is not carried over: nothing throws one until S7, whose
  roadmap entry gets the commit that holds it.
- Camera: opens on the whole map (on a phone, on the tavern at a readable size), zooms by
  wheel or pinch, moves by drag. Following someone is S6.

### Art and credits

- `src/scene/art/packs/` takes the pack images unchanged, `src/scene/art/sources/` the
  packs' own author lists, unmodified, and `src/scene/art/characters/` the composed
  sheets.
- `compose.py` moves to `tools/compose-characters.py`. It makes six looks for each of the
  five classes and the two staff, walking and sitting, and is pinned to one commit of the
  LPC generator. It stops on a layer that lacks a pose or a credit line, or that offers
  none of CC0, CC-BY 3.0, CC-BY-SA 3.0 and OGA-BY 3.0, since the sheets are shared under
  CC-BY-SA 3.0. Looks within a class pass the `color-pairs` skill's check.
- `src/scene/art/credits.json` is the one source of the credits screen: the pack entries,
  each part listed in the packs' author lists, and the character layers, which the
  composer writes with what was changed.
- The README says that the art has its own licences and points to the credits.

### Screen

The map takes the place of the docked view. Roster, Quests, Market and Credits become
windows opened from the rail, as the chronicle is today; only the chronicle is open on a
first run. Below 1080px the map sits on top and the open panels stack under it.

### Project settings this plan changes

Approving the plan approves these:

- **`eslint.config.ts`:** ignore `.playwright-mcp/**` (git-ignored browser logs that make
  lint fail today); let the UI import `sim/place/guild-map`; hold `src/scene/` to the UI's
  boundary, except that it may import `@pierre/ecs` and its `camera`, `lifetime`,
  `motion`, `particles`, `render-canvas2d`, `transform` and `viewport`
  modules.
- **`AGENTS.md`:** headless screenshots of the dev server are allowed, to check how the
  game looks. Playing it stays the user's.

## Checklist

Baseline: 33 tests and the build pass; lint fails only on `.playwright-mcp/`.

- Every item ends with lint, build and tests passing. An item that changes the picture is
  also checked on headless screenshots at 1280×720 and 390×844, side by side with the
  prototype for what the prototype shows.
- S5b and S5f to S5j change the simulation on purpose: each regenerates the golden run,
  reviews its diff and says so in its commit message. No other item may.
- Long runs live in test files of their own, so that they run in parallel.

### S5a Events as data

- [x] Ignore `.playwright-mcp/**` in ESLint.
- [x] Typed events with a counter `id` at every `chronicle.record` call; `kind` and
  `questLabel()` leave the sim. `simulation.test.ts` compares events, and its two category
  tests become one, on the category of each event type.
- [x] `src/ui/narrate.ts`. Its test for AC13 is `src/narrate.test.ts`, outside both lint
  boundaries, since it needs the simulation and the UI. `golden.test.ts` then records
  events; its snapshots file does not change.
- [x] Chronicle rows keyed by `id` (B2). The console observer prints events, in
  development only (F13).

Visible after: nothing: the chronicle reads the same.
Needs you: nothing

### S5b The new clock

- [x] Hour and day helpers, rates per hour, quest durations, partial config, AC15.
- [x] `SimDriver` on animation frames, tested with a fake frame source (AC14). The
  starting roster of 8 moves from `state.ts` to the config.
- [x] Golden run over 2 days; delete the old chronicle file. Test runs are given in days,
  long enough for the progression, quest and economy tests to keep their assertions.
- [x] Quest progress is no longer rounded to 1% in the snapshot, with a test that a bar
  moves by less than 1% between two refreshes at 1× (B1).

Visible after: times read as a day and an hour, and quests take minutes.
Needs you: nothing

### S5c Art and credits

- [x] Move the packs and the author lists; the prototype imports them from there. It
  keeps its own character sheets until S5k, since the new composer no longer makes them.
- [x] Move and extend the composer; compose the looks and the staff.
- [x] `credits.json`, AC17, and the Credits view in the rail (AC16). The README's line on
  the art, and the screenshot line in `AGENTS.md`.

Visible after: "Credits" in the navigation lists everyone whose art the game uses.
Needs you: nothing

Decided during the run: the phone bug B46 (stacked panels cut off with no way to scroll)
is fixed here rather than left for S5e, because it hid every credit but the first on a
phone (AC16). Every stacked panel now takes its full height, and one just opened is
scrolled into view since it would otherwise land below the screen. To go back, remove
`grid-auto-rows` from `.work` in `src/ui/styles/shell.css` and `useScrollToOpened` from
`src/ui/app.tsx`.

Decided during the run: the tavern keeper wears white overalls instead of the prototype's
full apron, because the generator has no sitting frames for any apron and the composer
stops on a layer that lacks a pose. The alternative is that apron, left off her sitting
frames. To switch, change the `keeper` entry of `STAFF` in `tools/compose-characters.py`,
let the composer accept that missing pose, and run it again.

### S5d The picture, standing still

- [x] `guild-map.ts`, with tests that every seat, bed and spot can be reached from the
  exit.
- [x] `src/scene/` draws the map, furniture, lights and night by the header's clock, as a
  new "Guild" view in the rail. Sample characters stand, sit and drink by day, and some
  sleep at night; one row outside shows every look.
- [x] The message when an image cannot be loaded (AC18).

Visible after: a Guild view shows the rooms, with people who do not move.
Needs you: nothing (you judge it with the layout, in S5e)

Decided during the run: the shop and the dormitory form a wing west of the hall, the shop
above, so the hall and the tavern stay as the prototype has them and the whole map keeps a
wide shape for a desktop. The alternative is the dormitory in a wing of its own east of the
tavern, a much wider map; rooms and furniture move in `src/sim/place/guild-map.ts`.

Decided during the run: night falls from 19:00 to 21:00 and lifts from 05:00 to 07:00, so
it is dark when people go to bed at 22:00 and light when the keeper arrives at 07:00. The
alternative is a shorter night matching the sleep hours; change `DUSK`, `DAWN` and
`TWILIGHT_HOURS` in `src/scene/light.ts`.

### S5e The map as the main view

- [x] The layout in "Screen", on desktop and phone (AC1), and the camera.

Visible after: the guild fills the screen.
Needs you: approve the rooms, the looks, the night and the layout (stops the run)

Approved by the user: the rooms, the looks, the night and the layout as built.

Decided during the run: on a first run the chronicle opens small in the bottom left corner,
mostly under the rail (beside it on a screen too short for that), because at its old place
on the right it hid the whole tavern at 1280 × 720; the other rail windows open beside the
rail, and sheets and quest details to their right. The alternative is the old place, on the
right; change `firstRunLayout`, `DETAIL_X` and the sizes in `PANELS` in `src/ui/app.tsx`.

Decided during the run: B47 (a window saved squeezed against the left edge after the screen
turns narrow) is fixed here, because the four new windows had it too. To go back, remove
`windowStorage` from `src/ui/app.tsx`.

### S5f Walking and the quest board

- [x] Bodies, plans, grid, steps, claims, looks and `scene()` in the sim (AC2, AC3, AC7).
- [x] Reading the board, sitting in the hall, taking the air. "Who goes", "Who stays" and
  "When" from "Going on a quest"; members still vanish from where they stand, and
  reappear on the road.
- [x] Gliding and walking on screen. The sample characters go.

Visible after: adventurers walk about, sit and read the board.
Needs you: nothing

Decided during the run: until S5h gives them beds, the wounded only sit in the hall, so
they neither read the board nor go outside. The alternative is that they spend their time
like everyone else; change `choose` in `src/sim/systems/daily-life.ts`.

Decided during the run: when a death leaves two of a class looking alike and the class is
under seven, the one who joined later changes to the look nobody wears, which AC7 needs
after a class has had seven or more. The alternative is that they stay twins until one of
them dies; remove `keepApart` from `src/sim/systems/recruitment.ts`.

The mug's and the sleeper's drawing went with the sample characters; `git show
b24c2cf:src/scene/scene.ts` has them for S5g and S5h.

### S5g The tavern

- [x] The tavern keeper, ordering, finding a seat, sipping.
- [x] Tooltip, click and tap (AC5); the action in the roster and the sheet.

Visible after: adventurers drink at the tavern, and pointing at one tells who it is.
Needs you: nothing

Decided during the run: in the roster and the sheet, the badge of someone on the map gives
their action in place of "Idle" or "Resting" and keeps its colour, so someone wounded
reads "Sitting" in the resting colour, above a health bar that is not full. The alternative
is a second badge beside the old one; change `doingLabel` in `src/ui/format.ts` and its
two views.

Decided during the run: a second click or tap on an adventurer on the map closes their
sheet, as their roster card does and because a docked sheet has no close button. The
alternative is that the map only ever opens it and the docked sheet gets a close control;
change `onClick` in `src/ui/views/guild-map.tsx`.

### S5h The shop and the night

- [x] Browsing and buying at the counter, the shopkeeper, sparks on a purchase.
- [x] Own beds, sleep hours, healing in bed (AC10), staff hours.

Visible after: adventurers shop by day and sleep by night, and the wounded lie in bed.
Needs you: nothing

Decided during the run: two people waiting for each other's tile now change places, because
once beds made the dormitory's one-tile door busy, two meeting there blocked each other,
and whoever came after, for good; on screen they walk through one another for a step. The
alternative is to widen that door and the gaps between beds, which changes the rooms you
approved; to go back, remove `squeezePast` from `src/sim/place/walking.ts`.

### S5i Leaving and coming home

- [x] The `gathering` phase and its label, meeting, leaving, calling off (AC8, AC9).
- [x] Returns and recruits by the road; "!" overhead; the light on a level gained.

Visible after: parties meet, walk out of the door and come back.
Needs you: nothing

Decided during the run: a level brought home from a quest lights up as its owner steps onto
the road, like one gained in training at the guild, because quest experience is paid on
coming home and is where nearly all levels come from. The alternative is a light for
training alone; change `lightLevel` in `src/scene/scene.ts`.

Decided during the run: the "!" stays over each member while they walk to the meeting place
and wait there, and goes when the party sets off, so the watcher can follow who is in it.
The alternative is a short flash at the call; change `raiseAlarm` in `src/scene/scene.ts`.

Decided during the run: nobody takes a way around people that is more than six steps longer
than the straight one, they wait instead, because a party crowding the hall door sent its
last member out by the tavern. This holds for every walk; change `DETOUR` in
`src/sim/place/walking.ts`.

### S5j The pace

- [x] Tests for AC4, AC6 and AC11. Tune the rates and the chance of each action to them,
  and check the result once over 30 days. The golden run also records positions at a
  night, a morning and an afternoon tick (AC12).

Visible after: the guild is as busy as the criteria ask, by day and by night.
Needs you: nothing

Decided during the run: no rate or action weight changes, because AC4, AC6 and AC11 already
hold (58 to 61% of the roster at the guild by day over 30 days). The alternative is a retune
by taste, such as less time at the tavern; change the habit weights in
`src/sim/systems/daily-life.ts` or the rates in `src/sim/config.ts`.

Decided during the run: AC6's "half of the roster on average" is read as one average per seed
over its ten days, so a single day may fall to 46%. The alternative is every day at half or
more, which needs a retune, starting with `stayHomeOneIn` in `src/sim/config.ts`.

### S5k Close the slice

- [x] Delete `prototype/`; put the fireball's commit in the roadmap's S7 entry.
- [x] Docs: "How it works today" in visible-world, adventurers, quests and economy;
  `AGENTS.md` (paths, clock, events, scene boundary); README; the state B8 lists; the
  numbers in B45; the settled findings of the architecture review. Delete S5, B1, B2,
  B11, B31 and this plan.

Visible after: nothing new: the prototype page is gone.
Needs you: watch the guild for ten minutes at 1× with every panel closed, then a minute
at 4× and at 16×; say where you could not tell who was doing what, and whether walking
looks smooth (at the end)

Decided during the run: the explosion art and its credit are deleted with the prototype,
because only its fireball drew them, so Credits no longer lists "LPC explosions". The
alternative is to keep them for S7; restore `src/scene/art/packs/explosion.png` and its
entry in `src/scene/art/credits.json` from commit `c78c24c`.
