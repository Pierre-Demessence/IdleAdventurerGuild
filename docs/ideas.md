# Idea backlog

A living, unfiltered list of everything we might build. Nothing here is a
commitment — it is the "imagine too much first" pile. Items graduate from here
into a [slice](ROADMAP.md), a per-system [design doc](design/), or a concrete
[TODO](TODO.md) when we actually commit to them.

> Process principles, the slice roadmap, and per-system north stars have moved out
> of this file — see [ROADMAP.md](ROADMAP.md) and [design/](design/). This file is
> now *only* the wishlist.

## World & structure

- The **Guild**: persistent hub — roster, treasury, reputation, facilities
  (training yard, infirmary, tavern, forge, library).
- **World map** of locations (dungeons, wilds, towns, ruins) with danger tier +
  biome. Abstract graph/list first, not a tile grid, to stay cheap at 100–200 agents.
- **Quests**: contracts on a board — clear dungeon, escort, gather, hunt bounty,
  retrieve artifact. Parties get dispatched.
- **Time**: global clock in sim ticks → mapped to in-world days/hours. Keeps
  ticking whether watched or not.

## Adventurers

- Classes/archetypes: warrior, mage, ranger, cleric, rogue… role tendencies
  (tank/dps/healer/support).
- Stats (STR/DEX/INT/VIT…) → derived combat stats (HP, attack, defense, crit, speed).
- Skills & spells: learnable, leveled, cooldown-gated (engine has a cooldown module).
- Levelling & XP from quests/kills.
- **Personality traits** that bias behaviour: greedy, cowardly, brave, loyal,
  reckless, glory-hound (a coward flees earlier; a greedy one hoards loot).
- **Relationships**: friendships, rivalries, romances → morale + who teams up.
- **Injuries & permadeath**: wounds needing infirmary recovery; death is permanent.
- **Aging / retirement**: veterans retire, become trainers, or die of old age.
- **Fame/reputation** per adventurer; famous ones attract better quests/recruits.
- Needs-lite: morale, stamina, greed/ambition drive autonomous choices — NOT survival needs.

## Combat / dungeon runs

- Abstract resolvable combat first (tick/turn math vs monster groups); optional
  spatial grid battle later for spectacle.
- Monsters with stats/abilities; boss encounters.
- Loot tables: equipment, gold, materials, rare artifacts.
- Risk/reward: push deeper vs retreat, driven by traits + current HP.

## Economy & progression

- Equipment: weapons/armor/accessories with modifiers; shop + forge (craft/upgrade).
- Gold flow: quest rewards → guild cut + adventurer pay → adventurers buy gear.
- Guild upgrades: facilities that passively buff the roster.
- Recruitment: newcomers appear at the tavern; hire them.

## Emergent "life" flavour

- **Chronicle**: narrated event stream ("Kara the Bold slew the Ogre King";
  "Finn fled the Crypt, dropping his shield").
- Procedural names + earned titles.
- **Legends/history**: notable events recorded permanently → readable guild history.

## Stretch / "idle MMO" horizon

- Inter-adventurer conflict: duels, rival guilds, factions.
- Multiple guilds competing on one world map.
- World events: invasions, festivals, plagues shifting quest availability.

## Observability tiers (the graphics layer — separate, optional)

- **Tier 0 (built): console + DOM chronicle** — pure data, trivial, great for debug.
- **Tier 1: React/Preact panels** — adventurer cards, quest board, charts over time.
- **Tier 2: 2D map view** — dots moving between locations (engine canvas renderer).
- **Tier 3: grid battle visualizer** for individual dungeon runs.

## Engine leverage (already available in `@pierre/ecs`)

- `EcsWorld` — entities/components/queries + `toJSON`/`loadJSON` (save/load for free).
- `@pierre/ecs/modules/rng` — `makeSeededRng`, `randomInt`, `pick`, `shuffle`.
- `@pierre/ecs/modules/tick` — `ManualTickSource` (headless/step), `FixedIntervalTickSource` (real-time).
- `Scheduler` — DAG-ordered systems; `EventBus` — typed sim events.
- `@pierre/ecs/modules/cooldown`, `easing`, `grid-based` (FOV/LOS), `collision`, `camera`.
