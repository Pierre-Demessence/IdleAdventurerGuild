# Backlog

Everything not done. One line each; a slice tag (`[S5]`) when scheduled. Work that
becomes real moves into a plan in `docs/plans/`; the build order lives in
[roadmap.md](roadmap.md).

Next ID: B40

## Bugs & balance

- B1 Progress bars advance in visible chunks because the UI mirrors a snapshot every ~200 ms; the CSS transition only softens it. Interpolate between snapshots or drive fills off a continuous value — `MeterLine` in `src/ui/primitives/meter.tsx`.
- B2 Chronicle rows are keyed by `tick` + index, so every drop-off from the sliding buffer re-creates all visible rows; give `ChronicleEntry` a monotonic `id` — `src/sim/chronicle.ts`, `Chronicle` view in `src/ui/views/chronicle.tsx`.
- B3 The second-hand shelf grows without bound: only purchases remove stock, so once the roster is kitted out it piles up (seed 5: 427 items after 20 000 ticks). A cap would break provenance; the fix is a priced market (see [design/economy.md](design/economy.md)) — `sellToGuild` in `src/sim/systems/economy.ts`.
- B4 Long-run loot tuning: with no conjured stock, the shop depends entirely on quest success rate and `rollLoot`'s 50% drop chance — `src/sim/economy/items.ts`, `src/sim/config.ts`.

## Tests & tech debt

- B5 Missing quest-loop tests: a death removes the adventurer, and wounds persist then heal through resting — `src/sim/simulation.test.ts`.
- B6 Show who is on a quest: `QuestSnapshot` exposes `partySize` only; the quest detail needs a `party` field — `src/sim/snapshot.ts`, `QuestDetail` view.
- B7 Adopt the engine `Scheduler` for `step()` once the ordered systems warrant a DAG instead of hand-ordered calls — `SYSTEMS` and `Simulation.step` in `src/sim/simulation.ts`.
- B8 Save/load: `EcsWorld` `toJSON`/`loadJSON` (they preserve entity ids, so `Assignment.questId` and the equipment map keys stay valid) plus the rest of `SimState` (guild gold, quests completed and shelf, the ordered `roster` and `quests` lists, the equipment map as entries, `nextItemId`, `tick`), `Simulation`'s `SeededRng` state (`rng.state`, assigned back on load) and the Chronicle log. No save API exists yet; New game and load also need a session object instead of the module-level simulation in `src/ui/state.ts` — `src/sim/state.ts`, `Simulation`.

## Ideas

The unfiltered wishlist: nothing here is a commitment. Big axes and their north stars are in [design/index.md](design/index.md).

### World & structure

- B9 The guild as a persistent hub with reputation and facilities (training yard, infirmary, tavern, forge, library) that passively buff the roster and gate progression.
- B10 A world map of locations (dungeons, wilds, towns, ruins) with danger tier and biome; an abstract graph or list first, not a tile grid, to stay cheap at 100–200 agents. Dungeons are designed as lasting places in [design/dungeons.md](design/dungeons.md).
- B11 Show the in-world day and hour (one tick is one hour, see [roadmap.md](roadmap.md)), and check that the per-tick rates read sensibly as hourly (rest healing, recruitment chance, quest travel) — `src/sim/config.ts`, `rollQuest`.
- B12 Quests tied to the world: biome, reputation and faction state shape which quests appear — see [design/quests.md](design/quests.md).

### Adventurers

- B13 Skills and spells: learnable, levelled, cooldown-gated (the engine has a cooldown module) — see [design/creature/skills.md](design/creature/skills.md).
- B14 Personality traits that bias behaviour (a coward flees earlier, a greedy one hoards loot) — see [design/creature/personality.md](design/creature/personality.md).
- B15 Relationships (friendships, rivalries, romances) feeding morale and who teams up — see [design/creature/bonds-history.md](design/creature/bonds-history.md).
- B16 Injuries that need infirmary recovery, beyond lost HP — see [design/creature/condition.md](design/creature/condition.md).
- B17 Needs-lite drives (morale, stamina, greed, ambition) behind autonomous choices — not survival needs.
- B18 Aging and retirement: veterans retire, become trainers, or die of old age. Decide the in-game year's length first: at one tick per hour and 10 ticks per second, a 365-day year lasts about 15 minutes at 1× and a 30-year career about 7 hours.
- B19 Fame that draws recruits to the guild and newcomers to famous companies; earned titles. Fame itself, its fading and its falls are designed in [design/renown.md](design/renown.md).
- B20 The player hires newcomers who appear at the tavern.

### Combat & economy

- B21 Monsters with stats and abilities, and boss encounters; the origin of themed loot. Which of them persist is designed in [design/monsters.md](design/monsters.md).
- B22 Push deeper or retreat mid-run, driven by traits and current HP — designed in [design/expedition.md](design/expedition.md).
- B23 Loot tables with equipment, gold, materials and rare artifacts — see [design/items.md](design/items.md).
- B24 Forge: craft and upgrade gear — see [design/items.md](design/items.md).
- B25 Cost of living: adventurers pay upkeep, so money becomes a need — see [design/economy.md](design/economy.md).
- B35 Replaced gear is kept or sold, never given away: an adventurer who replaces an item, bought or looted, either carries the old one or sells it. Today a purchase puts the old item on the shelf for nothing, a looted upgrade sells it, and nobody carries spares; needs a carried inventory and a keep-or-sell choice (greed, see [design/creature/personality.md](design/creature/personality.md)) — `buyAndEquip` and `keepLoot` in `src/sim/systems/economy.ts`, `equip` in `src/sim/creature.ts`, `shouldKeepLoot`.
- B36 A fallen adventurer's gold and gear stay where they fell, as loot a later party can find; today the gold vanishes with the entity and the gear goes back on the guild shelf. Needs a place that holds loot between quests (see B10); designed for dungeons in [design/dungeons.md](design/dungeons.md) — `removeAdventurer` in `src/sim/systems/recruitment.ts`.

### Emergent life

- B26 Legends: notable events recorded permanently as a readable guild history — see [design/creature/bonds-history.md](design/creature/bonds-history.md).
- B27 Inter-adventurer conflict: duels, rival guilds, factions.
- B28 Several guilds competing on one world map.
- B29 World events (invasions, festivals, plagues) that come in a rhythm of build-up, crisis and aftermath, sized to the guild — designed in [design/world-pressure.md](design/world-pressure.md).
- B37 Trips adventurers start on their own, without a contract: training on a known dungeon's refilling floors, hunting its treasure, exploring (Diligence, Greed, Curiosity) — see [design/dungeons.md](design/dungeons.md) and [design/parties.md](design/parties.md). Comes with personality-driven questing.
- B38 Knowledge per adventurer: each one holds what it saw, and reporting it to the guild is a choice, so a greedy party can keep a vault to itself and come back for it first — see [design/dungeons.md](design/dungeons.md).
- B39 Parties that meet inside a dungeon help, race or rob each other — see [design/dungeons.md](design/dungeons.md).

### Observability

- B30 Charts of the guild over time.
- B31 A 2D map view with adventurers moving between locations (engine canvas renderer).
- B32 A battle view that replays a fight from its action log, showing the two ranks; any movement is for show only — see [design/expedition.md](design/expedition.md).
- B33 Item rarity in the UI once items carry it — see [design/items.md](design/items.md).
