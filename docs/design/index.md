# Design axes

The big systems the game is built out of — its "north stars." Each axis is a
long-term direction, not a to-do. This page is the single catalog: one line per axis,
whether it is built yet, and a link to its full design doc once one exists.

- **Built axes** have a `design/<axis>.md` with their current behaviour and where they
  are headed.
- **Planned axes** have no doc until they are designed; a drafted doc stays marked
  "not implemented" until a [slice](../roadmap.md) builds its first abstraction.
- Granular, unfiltered ideas that feed these axes live in the [backlog](../backlog.md);
  the order we build them in lives in the [roadmap](../roadmap.md).

Cutting across the axes is the [creature model](creature-model.md) — the shared data
spine every creature (adventurer or monster) is built from. It is a substrate the
axes read, not an axis of its own.

## The game

A fully autonomous, zero-player simulation of an adventurer guild, in the spirit of
*Progress Quest*: the watcher's only input is what to look at. Its value is being worth
watching — stories that emerge from creatures making their own choices, and a view that
lets the watcher find them. Every axis serves that. Player levers may come later,
carved out of decisions the simulation already makes; until then, no system is designed
around player input.

## The axes

| Axis | Status | North star | Doc |
|---|---|---|---|
| Adventurers | Built · fame drafted, not implemented | Characters with real depth — skills & spells, personalities, relationships, injuries, aging & retirement, hard-earned fame | [adventurers.md](adventurers.md) · [renown.md](renown.md) |
| Quests | Built (one clash per trip) · expedition, dungeons and parties drafted, not implemented | Contracts that grow out of the world — bounties, escorts, and reputation-gated jobs pinned to a map | [quests.md](quests.md) · [expedition.md](expedition.md) · [dungeons.md](dungeons.md) · [parties.md](parties.md) |
| Combat | Built | Moment-to-moment tactical fights with abilities, targeting, and status effects | [combat.md](combat.md) |
| Economy | Built | A supply-and-demand market fed entirely by sourced loot, with crafting and cost-of-living pressure | [economy.md](economy.md) |
| Items &amp; equipment | Placeholder built (flat mods, baked price) · deep design drafted, not implemented | Every item has an origin — loot, crafting, rarity, and worth set by scarcity | [items.md](items.md) |
| Monsters | Planned · persistence policy drafted, not implemented | Encounters as real stat-bearing foes and bosses with their own tricks, a few of them named and remembered — and the origin of themed loot | [monsters.md](monsters.md) |
| Guild &amp; facilities | Planned | Training yard, infirmary, tavern, forge, and library that passively buff the roster and gate progression | — |
| World map | Planned | A spatial world with travel time, biomes, and territory that quests pin to | — |
| World pressure | Planned · drafted, not implemented | A world that never settles — crises, windfalls and shifts in a rhythm of build-up, crisis and aftermath, sized to the guild, so a long run rises, falls and recovers | [world-pressure.md](world-pressure.md) |
