# S6 The land outside

Delivers the [roadmap](../roadmap.md) slice S6 and the backlog entries B6, B10 (all but
its towns) and B40. The rule behind it is [visible-world.md](../design/visible-world.md).

**Goal.** The map goes on past the guild: a road, a forest and old ruins, with monsters
standing where they live. A party walks to the place its quest is about, does the job
there and walks home, and the watcher can follow it all the way.

Status: waiting for approval. Next: S6a.

## Acceptance criteria

The land

- **AC1** When the player drags or zooms out, the map shows the guild, the road, the forest
  and the ruins as one land, and nobody on a way or at a place is hidden behind a tree or
  under the ground, north of the guild included. Check: test on the map data (no tree's
  picture covers a way or a place) and on the drawing order; screenshots.
- **AC2** From the tavern door, a warrior reaches the nearest forest place in 500 to 700
  ticks (about a minute at 1×), and no place takes more than 1,100. Every place, road end
  and door can be reached from every other. Check: test.
- **AC3** While the game runs, S5's rules of movement hold on the whole map: one person or
  monster a tile, never on a blocked one, one tile at a time, no cut corners. Check:
  the every-tick test, 2 days on 5 seeds.
- **AC4** With the whole land in view at 1280×720, a frame takes under 8 ms (median of 300,
  after 60 to warm up, from the start of `draw` until the canvas has been read back), half
  of what 60 frames a second allow. Check: headless script.

Quests

- **AC5** When a quest is posted, it is about one place that has its monsters in, no two
  quests share a place, and the quest's details name it. Check: test; screenshot.
- **AC6** When a party sets off, every member walks from the hall to that place in file, is
  on the map at every tick, and is never more than 8 tiles from the next. Check:
  every-tick test.
- **AC7** When all members are at the place, dust covers both sides for 40 ticks and the
  fight is settled there. The fallen leave the map on that spot. After a win the monsters
  are gone; after a loss they are still there. Check: test over events and positions;
  screenshot of the dust.
- **AC8** After a win, a gathering party picks the herbs and the plants are bare; a
  retrieving party opens the chest; an escorting party walks the merchant to the end of
  the road. After a loss, the survivors turn for home at once. Check: tests, one per kind.
- **AC9** When the last survivor is back in the hall, the reward is shared, and not before;
  until then nobody on a quest goes to bed or takes up anything else. Check: test.
- **AC10** Every party that sets off is home or lost within 10 in-game hours. When a
  member's way is blocked they find another or wait, and the quest still ends. Check: the
  runs of AC13; a unit test with a blocked path.
- **AC11** When the merchant or a member has not come within an hour, the party is called
  off and another can gather. When an escort's quest ends early in any way, the merchant
  walks back west and leaves the map. Check: tests with the merchant walled in, and with
  every member fallen.
- **AC12** A day after a place was beaten, new monsters walk in to it from the edge of the
  land beside it or up from the ruins, and its herbs and chest are back. None appears out
  of nowhere. Check: test.
- **AC13** Over 10 days on 5 seeds, S5's pace holds (half of the roster on the guild's
  grounds by day on average, never nobody, roster 5 to 20, treasury never negative, quests
  won and lost), and the board is never without an open quest. Check: test.

Watching

- **AC14** When "Follow" is pressed in an adventurer's sheet, or "Follow party" in a
  quest's details, the camera goes there and stays with them at every speed, zooming in if
  they would be too small to see, and the map says who is followed. Zooming, pinching and
  a resize keep it; a drag, the ✕ or a second press ends it. Check: camera tests; headless
  run.
- **AC15** When the one followed falls, or the followed party is home, lost or called off,
  following stops and the camera stays where it is. Check: test.
- **AC16** When a chronicle line is clicked, tapped or pressed from the keyboard, the camera
  goes to where it happened and a ring marks the spot. The line of a party setting out
  follows that party while it is out. Check: test; headless run.
- **AC17** On a narrow screen, following and chronicle lines also scroll the map into
  view. With reduced motion asked for, the camera jumps instead of gliding. Check:
  headless runs at 390×844.
- **AC18** When the guild is out of view, a "Back to the guild" button returns to the
  opening view, which is the same as today's. Check: headless run; screenshots at 1280×720
  and 390×844 beside today's.
- **AC19** A quest's details list its party by name, class and health; pressing a name
  opens the sheet, as a roster card does. Check: snapshot test; screenshot with a party of
  six.
- **AC20** Pointing at a monster gives its kind, and at the merchant "Merchant" and what
  they do. Clicking either opens nothing. Check: hit test; headless hover and click.

Core

- **AC21** Same seed, same run, positions of monsters included. Check: golden run.
- **AC22** Every new image has its credits entry. Check: the existing credits test.

## Design

### The land

- **Hand-placed and the same in every game,** so the watcher learns it. This settles
  visible-world's question on the land's map. The scatter of trees comes from a fixed
  integer hash of the tile, in the sim since a trunk blocks, never from the seeded RNG.
- **Nothing the guild does lies beyond the map,** which settles its question on far places.
  Only recruits, staff and merchants come from beyond it.
- About 200 × 95 tiles. The guild keeps its tile coordinates and the land takes the ones
  around it, negative to the west and north, so no furniture, test or recorded position
  moves. Tile keys count from the land's corner.
- `src/sim/place/land.ts` holds it, engine-free: bounds, roads as lines with a width,
  forest areas with clearings, ruins as small tile drawings, and the places. `groundAt`,
  `isBlocked` and the bounds move there and answer for the whole map; `guild-map.ts` keeps
  the rooms.
- **The road** comes in at the west end, 25 tiles from the hall, where recruits, staff and
  merchants enter. It passes the guild and forks: north-east into the forest, on to the
  east end, and south past the ruins to the south end.

### Places

Fourteen, as data: id, quest kinds, range of danger, tiles for a party of six and a
merchant, tiles for monsters, where new ones come from, and any herbs or chest. Their
labels are in `src/ui/format.ts`.

| Places | Quest kind | Who lives there |
| --- | --- | --- |
| Mossy Clearing, Fern Hollow, Moonpetal Glade | gather | goblins, orcs from danger 3 |
| Crooked Den, Bramble Den, Old Oak, Wolf Rock | hunt a bounty | goblins, orcs from danger 3 |
| Broken Stair, Sunken Stair | clear a dungeon | skeletons |
| Ivy Vault, Silent Vault, Fallen Shrine | retrieve | skeletons |
| East Road Camp, South Road Camp | escort | goblins, orcs from danger 3 |

- Farther places are more dangerous, and together they cover 1 to 5 about evenly, as today.
- Each lies at the end of a path of its own; the camps lie beyond the last fork, where only
  escorts pass. New monsters come from the edge of the land right beside their place, or
  up the ruins' stairs. Monsters take no notice of passers-by before S7, and this keeps
  that from showing.
- Two to five monsters, more with the danger. They stand, look around and now and then
  change tile. They are entities with a `body`, a plan and a `monster` component (kind,
  look, place). Stats come in S7. Everyone who walks has a pace of their own kind:
  `paceOn` in `walking.ts` knows monsters and the merchant too.
- `SimState.places` holds each place's danger, monsters, and the tick it was beaten. After
  24 hours (`SimConfig`) new danger is rolled and new monsters walk in.
- **Posting** picks a quest kind among those with a free, occupied place, then the place;
  its danger is the quest's tier. The board holds up to five, fewer if places run out.

### Getting there

- Long walks follow a **distance map** per destination: for every open-air tile, how far it
  is from there, with road cheaper than grass, so people keep to the road. Each is
  computed once, on first use. On a 200 × 100 trial it took 6 ms, where today's route
  search took 17 to 33 ms for each walker.
- Today's search does the last few tiles and everything at the guild, and never looks
  further than a box around its two ends (at the guild, the guild's own rectangle).
- Someone blocked on a long walk goes around and rejoins their own path a few tiles on.
- A party walks at the pace of its slowest living member, in file; whoever is ahead waits
  when the next one falls more than 4 tiles behind.
- What a member does next is worked out from the quest's phase and where they stand, as
  today, so giving up on a blocked tile never loses the journey. Someone on a quest is
  exempt from the rule that sends people to bed.

### The quest on the map

```mermaid
stateDiagram-v2
  open --> gathering: party called
  gathering --> open: called off
  gathering --> outbound: all met
  outbound --> fighting: all there
  fighting --> working: won
  fighting --> returning: lost, some alive
  fighting --> done: all fell
  working --> returning: job finished
  returning --> done: last one in the hall
```

- `travelTicks` goes: the walk itself is the journey. The progress bar shows the share of
  the way walked, counting the step under way, out and then home; it is full in between.
- **The fight** is today's roll, unchanged, under a cloud of dust made of particles. S7
  replaces it.
- **The job:** each member picks the nearest herb until none is left; one opens the chest;
  at a den or a stairway they look around for a moment. Going down is S9.
- **An escort's client is a merchant on foot,** a body and a plan in a
  `SimState.merchants` map from their id to their quest. One comes from the west end when
  the party is called and waits before the hall; the party leaves once they are there,
  and they walk in the middle of the file and stand behind the party in the fight,
  unharmed. After the win all walk on to the road's end, where the merchant leaves the map.
  A merchant whose quest is gone, lost or called off walks back west, whatever happens to
  that quest next; a new call brings a new merchant. The label becomes "Escort a merchant".
- **Home:** those first in wait at six places of their own in the hall, apart from where the
  next party gathers. Once the last is in, gold, experience and loot are shared there, and
  the wounded go to bed.
- Of the guild's people, only staff and the fallen leave the map.

### Watching

- Each event carries `at`, the tile it happened on: the actor's own, the place for a fight
  or a lost party, the west end for a recruit, the middle of the hall for the guild's
  opening and for what a party does there.
- **Follow** is a toggle in the sheet and, while the party is called or out, in the quest's
  details. A chip at the top of the map reads "Following Bran ✕". A party is followed by
  the member in the middle of its file.
- A move of the camera counts as the player's, so a resize no longer brings back the
  opening view; "Back to the guild" does.
- The wheel gains steps between one screen pixel per pixel of the art and the whole land,
  where zooming out stops.
- Who is followed and where the camera looks are UI state, never in the simulation.

### Drawing

- The ground is painted in square pieces, each when first seen, at the art's own size
  rather than the double size of other pictures: about 80 MB for the whole land, where
  double would take 310. The guild's piece stays as it is.
- The ground and the shadows sort below the land's northernmost tile. Trees, ruins and herbs
  are engine sprites sorted by depth; the renderer already skips those out of view.
- `SceneSnapshot` gains lists of its own for monsters and merchants, so nothing takes them
  for adventurers, and says which herbs are picked and which chests are open.

### Art

All from the LPC collection, downloaded and checked for licence and content: "[LPC] Trees",
"[LPC] Conifers", "[LPC] Flowers / Plants / Fungi / Wood", "[LPC] Jungle Ruins" and
"[LPC] Containers" (chests). Goblins, orcs, skeletons and the merchant come from the
character composer at its pinned commit, which also has fighting poses for S7. The
composer learns heads that are not human, and that monsters and the merchant need no
sitting pose.

### Project settings this plan changes

Approving the plan approves this: `eslint.config.ts` lets the UI and the scene import
`sim/place/land`, and `AGENTS.md` lists it. No new dependency.

## Checklist

Baseline: lint and build pass, 133 tests pass in 13 seconds.

- Every item ends with lint, build and tests passing. An item that changes the picture is
  also checked on headless screenshots at 1280×720 and 390×844.
- S6e to S6k change the golden run on purpose: each regenerates it, reviews the diff and
  says so in its commit message. S6a to S6d leave it byte-identical.
- Long runs live in test files of their own, so that they run in parallel.

### S6a The art

- [ ] The five packs in `src/scene/art/packs/`, only the images used, unchanged; their
  author lists in `sources/` (the credits test counts them); entries in `credits.json`,
  with any new licence link.
- [ ] Goblin, orc, skeleton and merchant sheets from `tools/compose-characters.py`, two
  looks for each monster (AC22).

Visible after: only Credits, which lists the new art.
Needs you: nothing

### S6b The land as data

Depends on: S6a (the sizes of the trees)

- [ ] `land.ts` with its tests (AC2 by step count, trees clear of ways and places); the
  bounds' importers follow, the ESLint and `AGENTS.md` lines too.
- [ ] Tile keys and the search's box. People still arrive and leave where they do today:
  those tiles are pinned.

Visible after: nothing: the land is not drawn yet.
Needs you: nothing

### S6c The land, drawn

Depends on: S6b

- [ ] Ground pieces, trees, ruins, herbs, chests, drawing order (AC1, AC4).
- [ ] Camera limits, zoom steps and the opening view (the second half of AC18).

Visible after: the whole land can be explored; parties still vanish where the road used to
end.
Needs you: nothing (you judge it in S6d)

### S6d The look, to be judged

Depends on: S6c

- [ ] Drawn without logic: sample monsters at every place, a sample merchant, the dust, the
  Follow buttons, the chip, "Back to the guild", chronicle lines as buttons, and the quest's
  details with a place and a party of six.

Visible after: the land with its monsters, and where every new control sits.
Needs you: approve the land, the monsters and the controls (stops the run)

### S6e Long walks

Depends on: S6d

- [ ] Distance maps, routes over the land, going around and rejoining, with unit tests.
- [ ] Recruits and staff come and go by the west end. `guild-life.test.ts` follows.

Visible after: recruits and staff walk in from the west along the road.
Needs you: nothing

### S6f Places and monsters

Depends on: S6e

- [ ] `SimState.places`, monsters in the simulation, new ones walking in (AC12), their
  tooltips (AC20), a test of a monster and an adventurer changing places. The samples go.
- [ ] Quests about places, named in the details (AC5). Parties still leave the map and come
  back by the timer; a win empties the place.

Visible after: monsters move about where they live, and vanish when a quest there is won.
Needs you: nothing

### S6g The way out and the fight

Depends on: S6f

- [ ] The walk out in file and the fight on the spot with its dust (AC6, AC7). Every kind of
  quest then looks around for a moment, and until S6h survivors come back by the timer.
- [ ] The every-tick test watches the whole map (AC3) and allows parties out at night; the
  pace test counts as "at the guild" those on its grounds.

Visible after: a party walks to its place and fights there.
Needs you: nothing

### S6h The way home

Depends on: S6g

- [ ] The walk home, waiting in the hall and sharing there, no bed while on a quest (AC9,
  AC10). `travelTicks` and the parties' part of the arrivals queue go; the progress bar and
  its test follow the walk.

Visible after: a party can be watched from the board to its goal and home.
Needs you: nothing

### S6i The job

Depends on: S6h

- [ ] Picking herbs, opening the chest, the merchant from call to road's end, with their
  tooltip and label (AC8, AC11, AC20).

Visible after: each kind of quest looks different at its goal.
Needs you: nothing

### S6j Following and finding

Depends on: S6h

- [ ] `at` on every event; `Chronicle.record` takes it, and every caller gives it.
- [ ] Follow, the chip, going to a place with its ring, chronicle lines, "Back to the guild"
  (AC14 to AC18). `QuestSnapshot.party` and the list in the quest's details (AC19).

Visible after: the camera follows a party all the way, and chronicle lines lead to places.
Needs you: nothing

### S6k The pace

Depends on: S6i, S6j

- [ ] The ten-day runs (AC10, AC13). Tune hours and places' danger to them, and check once
  over 30 days, one process per seed.
- [ ] The golden run records monsters too (AC21). AC4 measured again with everyone out.

Visible after: the guild and the land are both busy by day.
Needs you: nothing

### S6l Close the slice

Depends on: S6k

- [ ] "How it works today" in visible-world, quests, combat, adventurers, expedition,
  dungeons and monsters. In monsters.md, ordinary monsters live at a place until beaten,
  no longer made for one fight. Visible-world's two settled questions; the world map's
  status in `design/index.md`; `AGENTS.md`; what B8 lists; B45's numbers.
- [ ] Delete S6, B6, B40 and this plan; B10 keeps its towns.

Visible after: nothing new.
Needs you: follow one party of each kind from the board and home at 1×, then one at 4×; say
where you could not tell what was going on, and whether the walks feel too long (at the end)
