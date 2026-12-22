# Quests

How work reaches the guild and how adventurers are sent to do it. This is a
game-design document: it describes the quest cycle as it plays out in the world. The
fight at the heart of a quest is its own topic — see [combat.md](combat.md) — and so
is the journey between leaving and coming home — see [expedition.md](expedition.md).
Who sets out together, and who leads them, is [parties.md](parties.md)'s.

A quest, or contract, is a job the guild posts on its board: a kind, a rank, a reward
and a party size. An expedition is one party's trip on the road, whether for a
contract or on its own account.

## The vision

Quests that grow out of the world rather than appearing from nowhere: a bounty is
posted because a monster is prowling a region, an escort is offered because a faction
needs a road guarded, and the toughest, most rewarding contracts only open up once the
guild has earned the reputation to be trusted with them.

## How it works today

- **The board stays busy.** The guild's quest board always keeps a handful of open
  contracts waiting to be taken.
- **Each quest has a character.** A contract has a kind — clear a dungeon, escort a
  caravan, gather rare herbs, hunt a bounty, retrieve an artifact — along with a danger
  level, how many adventurers it needs, how long the journey takes, and the gold and
  experience it pays.
- **Parties are called from the board.** An adventurer who finishes reading it puts
  forward the first open contract a party can be found for, among those who are awake,
  healthy and have been home for six hours (newcomers count as rested). The strongest
  join first, until there are enough of them and they match the danger, or no more may
  join: a party too weak for it still goes. Parties are called between 07:00 and 15:00,
  one gathering at a time, and a third of the roster, rounded up and counting the wounded,
  always stays home.
- **A party gathers, then sets out.** Those called drop what they do, meet in the hall
  and leave together by its door, along the road and off the map. If one of them has not
  arrived after an hour, the party is called off and the contract is open again.
- **A quest unfolds over time.** The party travels out, faces what awaits, and travels
  home — win, wounded, or lost. Each way takes two to six hours, longer for a more
  dangerous contract. Survivors come back along the road, one after another. Setting out,
  the fight, the return and a party called off are told in the guild's running chronicle.

## Design decisions

- **Quests stand alone for now.** Each is generated on its own, unconnected to any
  wider world; world- and faction-driven quests are the long-term goal.
- **Parties are matched by strength.** The guild fields its strongest suitable members
  for the danger. Adventurers gathering their own parties, by personality, friendship
  and rank, is designed in [parties.md](parties.md).
- **A third of the roster stays home.** Without this rule the guild stands empty for
  hours at a time, and an empty guild gives nothing to watch.

## Where it's headed

- Expeditions of stages (travel, camps, hazards, fights, finds) with choices to press
  on or turn back, in place of one clash (see [expedition.md](expedition.md)).
- Dungeons as lasting places that contracts point at, explored floor by floor with
  their depth unknown (see [dungeons.md](dungeons.md)).
- Contracts that stay on the board until fulfilled: several parties can hold the same
  dungeon, bounty or gathering contract at once, the first to fulfil it is paid, and
  the others keep what they found. An escort stays one party's, since its client is
  one. Everyone can see how many parties hold a contract, and a crowded one draws fewer
  newcomers unless its reward is large (see [parties.md](parties.md)).
- Contracts that change on the board. One that nobody takes pays more the longer it
  waits, until someone bites. One that party after party fails is raised in rank, so
  the rank gate keeps weaker parties away, and it pays as its new rank does.
- World events that bring crises, windfalls and shifts to the board in a rhythm,
  sized to the guild: a crisis climbs from step to step toward the guild's door unless
  parties hold it off, until one slays it (see [world-pressure.md](world-pressure.md)).
- A world map that quests are pinned to (see the [axis catalog](index.md)).
- Reputation shaping which quests appear: the guild's rank caps the board at one rank
  above it, and when the guild falls, the contracts above its new limit that nobody
  holds are taken back (see [renown.md](renown.md)). Factions shape it later too.
- Adventurers gathering their own parties, and parties that stay together as companies
  (see [parties.md](parties.md)).
