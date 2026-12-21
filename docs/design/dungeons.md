# Dungeons

A dungeon is a place that lasts: floors that stay where they are, monsters that come
back, and things that wait for someone to deal with them — a vault nobody could open,
the boss at the bottom, a fallen adventurer's belongings, a survivor holding out. This
is a game-design document in the [Quests](quests.md) axis: contracts point at a
dungeon, [expedition.md](expedition.md) designs the walk through it, and this doc
designs the place itself.

> Designed for a world without positions. Where the two disagree,
> [visible-world.md](visible-world.md) holds: floors are maps to walk, not chains of
> rooms, and parties inside at the same time can meet.

Most guild stories happen in dungeons, and nearly all of them need the dungeon to
remember something between visits: the race to the bottom, the rescue of a friend left
behind, the locked door a party saw and could not open, the map the guild fills in one
floor at a time. A dungeon rolled fresh for every party would erase all of them.

## How it works today

"Clear a dungeon" is a quest kind with no place behind it: the party travels out, meets
one clash, and comes home. Nothing remains of the dungeon afterwards.

## A dungeon is a place

- **It lasts.** A dungeon enters the world when the guild learns of it, and stays.
- **Floors of rooms.** A dungeon is a stack of floors, and each floor a short chain of
  rooms. A room is one or a few [expedition](expedition.md) stages (a guard post is an
  encounter, a vault a hazard then a find), and the last room of a floor holds the
  stairs down. The deepest floor ends in the dungeon's boss and has no stairs.
- **No map grid.** Walking a floor means going through its chain of rooms, so nothing
  needs to find a path, however many parties are inside.
- **Time inside.** Moving from one room to the next, or down a stair, is a short travel
  leg of an hour, and a party camps in a quiet room when night comes or Stamina runs
  low. Everything else follows the expedition's rules.
- **The layout is fixed when the dungeon appears:** how many floors, how many rooms
  each, and what kind each room is. What a room holds changes; its kind does not.
- **Deeper is harder.** A dungeon has a base tier, and each floor down raises the
  danger of its rooms and the worth of what they hold. A room's own depth sets its
  difficulty, whatever the contract that brought the party there. A floor's danger
  reads out as a rank, F to SSS, on the scale adventurers and contracts use
  ([parties.md](parties.md)).

## What a dungeon remembers

Everything in a dungeon is one of two kinds:

- **Refilling:** ordinary monsters, ordinary loot and re-armed traps. A room a party has
  cleared stays quiet for some days, then refills. A room's occupants are rolled the
  first time a party walks in, and again on the first visit after each refill. The
  second party down a floor that week walks through quiet rooms; the one a month later
  fights again.
- **Lasting:** things that stay until someone deals with them:
  - the boss of the deepest floor, until it is killed;
  - a locked vault or a sealed door, until it is opened;
  - a fallen adventurer's remains, gold and gear, until someone carries them out;
  - a stranded survivor, until rescued or found by the dungeon (see "Stories a
    dungeon starts").

The boss is a notable monster from the day the dungeon appears. Which other monsters
outlive a fight, and how one becomes a named foe with a lair, is
[monsters.md](monsters.md)'s call; a dungeon only gives it somewhere to live.

Parties share the dungeon: a room the first party cleared is quiet for the second, and
a vault the first party opened is empty for everyone after. Parties inside at the same
time never meet yet.

## Depth is unknown

- **Nobody knows how deep a dungeon goes:** not the guild, not the adventurers, not the
  watcher. Its real depth is rolled when it appears and stays hidden.
- **A floor tells its secret in its last room:** stairs going down, or the boss and no
  stairs. The guild learns a dungeon has "at least 4 floors" when someone comes home
  from floor 3's last room having seen stairs.
- **The watcher sees what the guild knows, plus the parties inside.** The dungeon view
  shows "at least 4 floors" and moves to "at least 5" the moment a party walks down to
  floor 5, before anyone is home to tell it. It never shows how many floors are left.

## Contracts on a dungeon

The "Explore a dungeon" quest kind ([expedition.md](expedition.md)) is how a dungeon
asks to be explored. Each dungeon has one such **progression contract** up at a time,
in one of two forms:

- **Explore**, while the bottom is unknown: "find the next floor, or kill the boss."
- **Clear**, once the bottom is known: "kill the boss."

Either form pays when the party comes home, for what it brings back:

- **each new floor it reports** pays the explore rate, so a party that pushes past its
  objective and finds two new floors is paid for both;
- **killing the boss** pays the clear rate, the largest by far and larger in a deeper
  dungeon, whichever form the party held. That is the reason to press on past the next
  floor.

Once a party comes home with news, the contract is posted again for the new deepest
floor, or turns into Clear. It is posted only while its rank is within the guild's
limit ([renown.md](renown.md)): a dungeon whose next floor outranks the guild waits
until the guild rises. Killing the boss **clears** the dungeon: its progression
contracts end. A cleared dungeon keeps its refilling floors and becomes a training
ground and a treasure-hunting spot once adventurers choose their own trips.

Beside the progression contract, a dungeon can post others at any time: rescue,
search, recovery and obstacle contracts (see "Stories a dungeon starts").

**Several parties can hold the same contract.** Like bounties and gathering, a
dungeon's contracts stay on the board until fulfilled ([quests.md](quests.md)). A
contract is fulfilled by the first party to bring the result home: one that reaches the
boss to find it already dead is paid nothing for it, and one that dies on floor 4
reports nothing. The race is won by whoever comes home.

**News comes home whether the contract is paid or not.** A party that turns back early
fails its contract ([expedition.md](expedition.md)) but still reports every room it
saw.

## The guild's map

The guild's map of a dungeon is what it knows, not a drawing:

- the floors reached, and the known minimum depth;
- each room seen, with what was in it the last time anyone looked: quiet, monsters, a
  vault nobody could open, the boss, where Bran fell, a survivor;
- how old that news is, since a room reported quiet may have refilled since.

Knowledge comes home with whoever comes home: a party reports what it saw, a deserter
walking home alone reports what it saw before leaving, and a party that never returns
reports nothing.

The watcher reads the map as a list of floors. Each room shows a mark and a word,
never colour alone: unknown, quiet, occupied, vault, boss, fallen, stranded. Beside
each word is how many days old the news is, and the list also shows the parties inside
and the floor each one is on.

## Stories a dungeon starts

- **Rescue.** A downed adventurer who was stabilised and then left behind in a dungeon
  does not die of it: stabilising stopped its bleeding for good
  ([expedition.md](expedition.md)). It lies where it was left, still on the roster,
  marked stranded, until its room refills and the newcomers find it: it dies at the
  refill, and the next visitors meet the room's new occupants and its remains. That
  refill is the real deadline, and nobody at the guild knows exactly when it falls.
  "Left behind" means the party leaves the dungeon without it: a party that sets a
  friend down on floor 2 and presses on can still carry it out on the way back.
  - When anyone comes home with the news, the guild posts a rescue contract.
  - The contract stays up until someone brings the survivor home, or comes home with
    news of its death.
  - Any party that finds the survivor may carry it out, and is paid the rescue.
- **Search.** A party long past its expected return makes the guild post a search
  contract for it. The searchers may find survivors, remains, gear, or the boss that
  did it.
- **Recovery.** A fallen adventurer's gold and gear wait on the floor where it fell. A
  recovery contract, or any party that passes by, can carry them home: the gold to the
  guild's treasury, the gear to its stores, where a fallen adventurer's gear goes
  ([economy.md](economy.md)). Its remains come home to be buried.
- **An obstacle becomes a contract.** A vault or seal a party could not open goes on
  the map, and the guild posts a contract for it that only someone with enough
  Lockpicking can fulfil (a Gate check, [expedition.md](expedition.md)).

## Dungeons and determinism

A dungeon's layout and hidden depth roll from the world's single seeded RNG when it
appears, and a room's occupants on its first visit and on the first visit after each
refill. Refilling is a timer counted in ticks, so a run replays identically from a
seed.

## Design decisions

- **A dungeon is a lasting place** that contracts point at, with a layout fixed when it
  appears.
- **Floors of rooms, no map grid:** a room is one or a few expedition stages, and
  walking a floor is going through its chain of rooms.
- **Two kinds of content:** ordinary monsters, loot and traps refill after some days;
  bosses, vaults, the belongings of the fallen and stranded survivors last until dealt
  with.
- **Depth is hidden from everyone,** the watcher included, and known only as far as
  someone has seen.
- **One progression contract at a time,** Explore and then Clear: each new floor
  reported pays, killing the boss pays the most and clears the dungeon, and a cleared
  dungeon becomes a training ground. Rescue, search, recovery and obstacle contracts
  are posted beside it.
- **The first party home with the result is paid;** news comes home either way.
- **The map is the guild's knowledge,** brought home by whoever comes home, and it can
  be out of date.
- **A stabilised adventurer left in a dungeon is stranded, not dead,** until its room
  refills; an overdue party starts a search, fallen belongings a recovery, and an
  obstacle nobody could pass a contract of its own.

## Open questions

- **The numbers:** how long a room stays quiet, how deep dungeons go, how pay scales
  with depth.
- **Where dungeons come from:** the guild learns of new ones as windfalls the world
  sends ([world-pressure.md](world-pressure.md)); how often, and how many uncleared
  ones exist at once, wait on its numbers and the world map.
- **How many parties may hold one contract,** and how the board keeps a handful of
  contracts open when they no longer leave it once taken.
- **Retrievals:** whether a retrieval contract is raced like a bounty, since the thing
  to retrieve is one of a kind.
- **When a party is overdue:** how far past its expected return before a search is
  posted.
- **Refilling loot:** refilling floors are a source of items that never runs dry, which
  makes the shop's endless growth worse until items have ways to leave the world.
- **A deeper secret:** whether a cleared dungeon can ever reveal a floor below its
  boss.

## Where it's headed

- The world map places each dungeon somewhere, with real travel to reach it.
- Adventurers start their own trips to a known dungeon, to train on its refilling
  floors or hunt its treasure, once they choose their own work
  ([parties.md](parties.md)).
- Each adventurer holds what it saw, and reporting to the guild is a choice: a greedy
  party keeps a vault to itself and comes back for it first.
- Parties that meet inside a dungeon help, race or rob each other.
- A dungeon that overflows, its monsters spilling onto the roads, as a world crisis
  ([world-pressure.md](world-pressure.md)).
