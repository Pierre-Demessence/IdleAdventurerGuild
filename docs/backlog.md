# Backlog

Everything not done. One line each; a slice tag (`[S5]`) when scheduled. Work that
becomes real moves into a plan in `docs/plans/`; the build order lives in
[roadmap.md](roadmap.md).

Each idea carries its slice tag, or, while unscheduled, what it costs to show, which
weighs in its priority: `easy`, `new piece`, `costly` or `panel`, defined in
[design/visible-world.md](design/visible-world.md).

Next ID: B47

## Bugs & balance

- B1 `[S5]` Progress bars advance in visible chunks because the UI mirrors a snapshot every ~200 ms; the CSS transition only softens it. Interpolate between snapshots or drive fills off a continuous value — `MeterLine` in `src/ui/primitives/meter.tsx`.
- B2 `[S5]` Chronicle rows are keyed by `tick` + index, so every drop-off from the sliding buffer re-creates all visible rows; give `ChronicleEntry` a monotonic `id` — `src/sim/chronicle.ts`, `Chronicle` view in `src/ui/views/chronicle.tsx`.
- B3 The second-hand shelf grows without bound: only purchases remove stock, so once the roster is kitted out it piles up (seed 7: 300 items after 60 days). A cap would break provenance; the fix is a priced market (see [design/economy.md](design/economy.md)) — `sellToGuild` in `src/sim/systems/economy.ts`.
- B4 Long-run loot tuning: with no conjured stock, the shop depends entirely on quest success rate and `rollLoot`'s 50% drop chance — `src/sim/economy/items.ts`, `src/sim/config.ts`.
- B45 Most quests fail: 13 to 23% succeed over 5000 ticks (seeds 1, 2, 3, 42). Likely cause: `chooseParty` also sends a party that is too weak for the quest once it has the minimum number of members — `src/sim/quest/party.ts`, `resolveEncounter` in `src/sim/quest/encounter.ts`.
- B46 `[S5]` On a phone, stacked panels are squeezed to the screen's height and their content is cut off with no way to scroll to it: with the quest board and the chronicle open at 390 × 844, the board shows 245 of its 780 px — `.work` in `src/ui/styles/shell.css`, `.panel` in `src/ui/primitives/panel.module.css`.

## Tests & tech debt

- B5 Missing quest-loop tests: a death removes the adventurer, and wounds persist then heal through resting — `src/sim/quest-loop.test.ts`.
- B6 `[S6]` Show who is on a quest: `QuestSnapshot` exposes `partySize` only; the quest detail needs a `party` field — `src/sim/snapshot.ts`, `QuestDetail` view.
- B7 Adopt the engine `Scheduler` for `step()` once the ordered systems warrant a DAG instead of hand-ordered calls — `SYSTEMS` and `Simulation.step` in `src/sim/simulation.ts`.
- B8 Save/load: `EcsWorld` `toJSON`/`loadJSON` (they preserve entity ids, so `Assignment.questId` and the equipment map keys stay valid) plus the rest of `SimState` (guild gold, quests completed and shelf, the ordered `roster` and `quests` lists, the equipment map as entries, `nextItemId`, `tick`, and from S5 each creature's position, path and current action), `Simulation`'s `SeededRng` state (`rng.state`, assigned back on load) and the Chronicle log. No save API exists yet; New game and load also need a session object instead of the module-level simulation in `src/ui/state.ts` — `src/sim/state.ts`, `Simulation`.

## Ideas

The unfiltered wishlist: nothing here is a commitment. Big axes and their north stars are in [design/index.md](design/index.md).

### World & structure

- B9 `easy` The guild as a persistent hub with reputation and facilities (training yard, infirmary, tavern, forge, library): rooms on the map that adventurers walk to and use, that passively buff the roster and gate progression. S5 builds the hall and the tavern, S8 the infirmary.
- B10 `[S6]` A world map of locations (dungeons, wilds, towns, ruins) with danger tier and biome: the land around the guild, on the same tile grid. Dungeons are designed as lasting places in [design/dungeons.md](design/dungeons.md).
- B11 `[S5]` Show the in-world day and hour, with day and night on the map, and rescale the per-tick rates (rest healing, recruitment chance, quest travel) to the clock in [design/visible-world.md](design/visible-world.md) — `src/sim/config.ts`, `rollQuest`.
- B12 `easy` Quests tied to the world: biome, reputation and faction state shape which quests appear — see [design/quests.md](design/quests.md).
- B41 `panel` Set the calendar (days in a year) and re-tune what was designed for a year of 15 minutes: careers, how fast fame fades, the pace of crises — [design/visible-world.md](design/visible-world.md), [design/renown.md](design/renown.md), [design/world-pressure.md](design/world-pressure.md).

### Adventurers

- B13 `new piece` Skills and spells: learnable, levelled, cooldown-gated (the engine has a cooldown module), each assembled from the kit of visual pieces; S7 brings the first few — see [design/creature/skills.md](design/creature/skills.md).
- B14 `easy` Personality traits that bias behaviour (a coward flees earlier, a greedy one hoards loot) — see [design/creature/personality.md](design/creature/personality.md).
- B15 `easy` Relationships (friendships, rivalries, romances) feeding morale, who teams up and who sits with whom — see [design/creature/bonds-history.md](design/creature/bonds-history.md).
- B16 `[S8]` Injuries that need infirmary recovery, beyond lost HP — see [design/creature/condition.md](design/creature/condition.md).
- B17 `easy` Needs-lite drives (morale, stamina, greed, ambition) behind autonomous choices — not survival needs.
- B18 `panel` Aging and retirement: veterans retire, become trainers, or die of old age. Needs the calendar first (B41).
- B19 `panel` Fame that draws recruits to the guild and newcomers to famous companies; earned titles. Fame itself, its fading and its falls are designed in [design/renown.md](design/renown.md).
- B20 `easy` The player hires newcomers who appear at the tavern.
- B42 `new piece` Overhead icons for moods and intentions (angry, afraid, has an idea, looking for someone), so a choice can be read off the map.

### Combat & economy

- B21 `[S7]` Monsters with stats and abilities, and boss encounters; the origin of themed loot. Which of them persist is designed in [design/monsters.md](design/monsters.md).
- B22 `[S9]` Push deeper or retreat mid-run, driven by traits and current HP — designed in [design/expedition.md](design/expedition.md).
- B23 `panel` Loot tables with equipment, gold, materials and rare artifacts — see [design/items.md](design/items.md).
- B24 `easy` Forge: craft and upgrade gear — see [design/items.md](design/items.md).
- B25 `easy` Cost of living: adventurers pay upkeep, so money becomes a need — see [design/economy.md](design/economy.md).
- B35 `panel` Replaced gear is kept or sold, never given away: an adventurer who replaces an item, bought or looted, either carries the old one or sells it. Today a purchase puts the old item on the shelf for nothing, a looted upgrade sells it, and nobody carries spares; needs a carried inventory and a keep-or-sell choice (greed, see [design/creature/personality.md](design/creature/personality.md)) — `buyAndEquip` and `keepLoot` in `src/sim/systems/economy.ts`, `equip` in `src/sim/creature.ts`, `shouldKeepLoot`.
- B36 `[S8]` A fallen adventurer's gold and gear stay where they fell, as loot a later party can find; today the gold vanishes with the entity and the gear goes back on the guild shelf. Needs a place that holds loot between quests (see B10); designed for dungeons in [design/dungeons.md](design/dungeons.md) — `removeAdventurer` in `src/sim/systems/recruitment.ts`.

### Emergent life

- B26 `panel` Legends: notable events recorded permanently as a readable guild history — see [design/creature/bonds-history.md](design/creature/bonds-history.md).
- B27 `easy` Inter-adventurer conflict: duels, rival guilds, factions.
- B28 `costly` Several guilds competing on one world map.
- B29 `costly` World events (invasions, festivals, plagues) that come in a rhythm of build-up, crisis and aftermath, sized to the guild — designed in [design/world-pressure.md](design/world-pressure.md).
- B37 `easy` Trips adventurers start on their own, without a contract: training on a known dungeon's refilling floors, hunting its treasure, exploring (Diligence, Greed, Curiosity) — see [design/dungeons.md](design/dungeons.md) and [design/parties.md](design/parties.md). Comes with personality-driven questing.
- B38 `panel` Knowledge per adventurer: each one holds what it saw, and reporting it to the guild is a choice, so a greedy party can keep a vault to itself and come back for it first — see [design/dungeons.md](design/dungeons.md).
- B39 `easy` Parties that meet help, race or rob each other; the meeting itself comes with the map (S6) — see [design/dungeons.md](design/dungeons.md).
- B43 `easy` The dead stay part of the place: graves by the guild, an empty chair, friends who visit.

### Observability

- B30 `panel` Charts of the guild over time.
- B31 `[S5]` A 2D map view with adventurers moving around it, the main view of the game — see [design/visible-world.md](design/visible-world.md).
- B32 `costly` Replay a fight the watcher missed, from its recorded events.
- B33 `panel` Item rarity in the UI once items carry it — see [design/items.md](design/items.md).
- B40 `[S6]` Follow a character or a party with the camera, and click a chronicle line to go to where it happened — see [design/visible-world.md](design/visible-world.md).
- B44 `new piece` Slow down or point the way when something important starts out of view, so a fast-forwarding watcher does not miss it.
