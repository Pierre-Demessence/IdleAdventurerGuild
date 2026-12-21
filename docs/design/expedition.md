# Expedition

Everything that happens between a party leaving the guild and coming home: the road,
the nights in camp, the traps and locked doors, the fights, the things found along the
way, and the choice to press on or turn back. This is a game-design document in the
[Quests](quests.md) axis: quests.md covers where contracts come from and who takes them,
[combat.md](combat.md) covers the fight, and this doc covers the journey that holds
both.

> Designed for a world without positions. Where the two disagree,
> [visible-world.md](visible-world.md) holds: the party walks a real map in watchable
> time, so the hourly tick, fights inside one tick, rolled stages, the two ranks and
> rolled ambushes give way.

The expedition is where most of the [creature model](creature-model.md) gets read.
Profession skills need checks to roll against, bonds need events to appraise, Stamina
needs exertion to drain it, and personality needs choices to make. The expedition
supplies all four, so it is designed before skills, bonds or personality-driven
questing are built: each of them consumes the events it emits.

## How it works today

A quest has one middle: the party travels out, meets one clash on arrival
([combat.md](combat.md)), and travels back. That is the simplest route this design
allows: one travel stage, one fight, one travel stage home.

## Time

- **One tick is one in-game hour.** A day is 24 ticks, and the hour of day is read off
  the tick count. At the default 10 ticks per second, a three-day expedition (72 ticks)
  plays out in about 7 seconds at 1×.
- **Stages spend hours; moments take one.** Marching and camping last many ticks. A
  check, a find or a fight is a moment: it starts and finishes within one tick, and
  uses up that hour.
- **A fight resolves to completion inside one tick.** Its rounds order the actions
  within that tick, the way the world's systems already run in a fixed order within one
  step; they are not a second clock anything else reads. The fight keeps its action
  log, so a battle view can replay it blow by blow.
- **Days have a rhythm.** Parties march by day and camp by night, so a longer or slower
  journey means more nights in the open. Camp is where Stamina comes back, not a need
  to sleep: the world simulates no survival needs.

## The route

An expedition is a **route of stages**, walked one at a time, with a **choice point**
between each two.

- **The skeleton is fixed at departure:** how many legs lead to the site, where the
  objective sits, whether optional stages lie beyond it, and how far home is. It is
  what tells the party, and the watcher, how far along they are.
- **Some stages repeat.** Tracking a quarry or searching for herb patches goes on until
  it succeeds or the party gives up, and foes met on the road interrupt a travel leg
  with an encounter. The skeleton fixes the order of the stages, not how often one
  repeats or what interrupts it.
- **Each stage's content is rolled when the party enters it:** which foes, which trap,
  what lies in the side chamber. Rolling late lets the world as it is *then* shape what
  the party meets.
- **In a dungeon, the route is the dungeon's own layout,** and a room holds what the
  dungeon remembers: a room cleared days ago is still quiet, a vault another party
  opened is empty ([dungeons.md](dungeons.md)). The party and the watcher see only the
  floors the guild knows of.
- **The way home is the way back.** A party that turns back walks home the distance it
  has covered, through the same terrain; one that completes the objective walks the
  full distance home. The return has its own nights and its own ambushes.

### Five stage types

Every stage is one of five types, a closed set, for the same reason skills have three
read modes ([skills.md](creature/skills.md)): a new quest kind composes them and never
invents a sixth.

| Stage | What happens | Duration | Reads |
| --- | --- | --- | --- |
| **Travel** | a leg of the march over some terrain; foes met on the way interrupt it as an encounter | hours | Stamina; Perception of whoever walks point |
| **Camp** | the night: rest, tend wounds, stand watch | the night | Medicine; Perception of whoever is on watch |
| **Hazard** | a trap, a lock, a seal, a river, a collapsed passage | a moment per attempt | profession skills, as checks |
| **Encounter** | foes ahead: fight, slip past, or turn back | a moment | combat; Stealth; Bravery |
| **Find** | a cache, a patch of herbs, a side chamber, a quarry's trail | a moment, or hours of searching (a trail, a patch of herbs) | Searching, Insight, Herbalism, Luck; Greed, Curiosity and Bravery for a risky one |

A river or a collapsed passage is not a check: crossing it or going round costs hours
and Stamina.

### How checks read skills

Every check reads a skill through one of the three modes in
[skills.md](creature/skills.md):

- **Roll** (an attempt that can fail): searching for traps, picking a lock, slipping
  past foes, stabilising the downed, finding a trail or a patch of herbs.
- **Gate** (a threshold, no luck): a sealed vault or a master lock opens only to a
  member whose Lockpicking reaches its threshold; a party without one goes round it or
  turns back.
- **Modifier** (how well): Medicine's speed-up of recovery at camp.
- **Roll then Modifier** (skills.md's degree of success): gathering, where a Herbalism
  roll finds a patch and Herbalism then sets how much it yields.

**The objective is a role, not a type.** The stage that completes the contract is one
of the five, flagged as the goal: a fight for a bounty, a find for a retrieval, a
hazard then a find for a sealed vault.

### Quest kinds are route templates

A quest kind differs from another by its route; that is what makes the five kinds play
differently rather than being five names for one fight. Templates are data, like the
skill registry: a new kind is a new row, not new rules.

| Kind | Route | Objective | Leans on |
| --- | --- | --- | --- |
| **Explore a dungeon** | travel to the site, then floor by floor through its rooms of fights, hazards and finds ([dungeons.md](dungeons.md)); floors past the objective are optional | the next unknown floor, or the boss of the deepest one | combat, Searching, Lockpicking |
| **Escort** | long travel, few hazards, frequent ambushes | reach the destination with the client alive | Perception, covering the client |
| **Gather** | travel into the wilds, then search for patches until the contract's quantity is gathered | the last patch harvested | Herbalism |
| **Hunt a bounty** | travel, then follow the quarry's trail (finds that take hours, repeated until found) | the fight with the quarry, which may flee and send the party back to the trail | Searching, Insight (asking locals) |
| **Retrieve** | travel to a guarded place; get in quietly or by force | the find, behind a lock or seal | Stealth, Lockpicking |

- **The client is a creature, not a party member.** An escort's client is built from
  the same model as everyone else: it has health, can be downed, and can panic and run.
  It walks in the back rank and does not fight, lead, carry or count toward a wipe, but
  it witnesses what happens. Covering or carrying it is a choice the party makes, not
  an automatic rule.
- **Terrain stands in for location.** Until the world map exists, each quest carries a
  terrain (road, forest, swamp, cave, ruin…) that biases what its stages roll: ambushes
  on roads, traps in ruins, herbs in forests.
- **Tier sets difficulty, distance sets length.** A quest's tier sets how hard its
  checks and foes are, and reads out as its rank ([parties.md](parties.md)); its
  distance sets how many travel legs and nights the route holds.

## The party on the road

### Marching order

The party walks in two ranks, front and back, and keeps them when a fight breaks out:
melee foes reach the back rank only once nobody in the front rank is standing, while
ranged attacks and spells reach either. Foes stand in two ranks by the same rule.

- **Who walks in front is a choice.** Each member scores a wish to take the front from
  Bravery (facing danger first) and Altruism (shielding the others), plus a party-need
  term for its role (a tank belongs there). Front places, half the party rounded up,
  are drawn weighted-random by that wish, as every choice is
  ([personality.md](creature/personality.md)), and point is drawn the same way among
  the front rank. **Point** walks first in line.
- **Point is where hazards land.** A trap the search missed springs on whoever walks
  point, and an ambush from ahead hits the front rank first. An ambush from behind swaps the
  ranks for the fight, so the back rank is never simply safe.
- **The order is re-chosen at every choice point,** so a wounded front-liner can drop
  back and a friend can step up in their place.

### Who attempts a check

- **A deliberate check goes to the party's best.** Searching a room for traps, picking
  a lock, reading a trail: the member with the highest relevant skill attempts it. That
  is competence, not a choice, since personality never weighs ability.
- **Traps are searched for, never noticed in passing.** Every hazard stage that may
  hide a trap opens with the party's best searcher making a Searching roll. A found
  trap is disarmed (a Lockpicking roll) or gone round for an hour; a missed one springs
  on point.
- **Personality can overrule it.** The chosen member may balk at a dangerous attempt
  (low Bravery), and an eager one may push in first (high Bravery, or Diligence chasing
  the credit). Either is a recorded choice the chronicle can tell: "the eager novice
  snatched the lockpicks from the Rogue."
- **Spotting foes needs no volunteer.** Foes ahead are spotted, or not, by the
  Perception of whoever walks point by day, and of whoever is on watch at night. The
  watch rotates through the party.
- **A failed lock or disarm can be retried for an hour;** failing by a wide margin
  springs the trap or raises the alarm instead.

### Meeting foes

- **Spotted foes give a choice:** fight with the first strike, slip past, or turn back.
  Engaging at all is Bravery's decision ([personality.md](creature/personality.md)),
  taken by the leader. Slipping past is a Stealth roll the party passes only as well as
  its least stealthy member; failing it starts the fight with the foes alert.
- **Unspotted foes strike first.**
- **The fight itself is combat's.** The expedition hands it the party in its ranks with
  their current condition, and takes back who was harmed, downed or fled, any loot, and
  the action log. Today's single clash returns only a win or a loss and each member's
  harm; it gains downed, fled and a log when combat deepens, and the rest of the
  expedition can be built before then.
- **A member at 0 Stamina still fights,** with only the actions that are not
  strenuous; combat decides which those are.

### Press on or turn back

At each choice point every member scores the two options from its own personality and
state:

- **Turning back** gains weight with danger to oneself (low Health, Stamina or Morale,
  scaled by Bravery, as with flight), with wounded or downed friends who need to get
  home (Altruism and the bond), and with distance from home.
- **Pressing on** gains weight with the job not yet done (Diligence) and, for optional
  stages past the objective, with the unknown (Curiosity) and the loot still ahead
  (Greed). Each axis answers its own question, as on the quest board: risk, work,
  novelty, gold.
- **The leader's choice is the party's.** The leader scores the options from its own
  wish and the members', counting each member's wish by how warmly it regards that
  member. Who leads is [parties.md](parties.md)'s, which also names a stand-in when
  the leader goes down on the road.
- **A member can break ranks.** A member who wants to turn back strongly enough while
  the party presses on leaves and walks home alone: a solo route with its own ambushes,
  and an event every remaining member appraises. A member who flees a fight rejoins the
  party if it wins, and walks home alone if it loses.
- **Turning back before the objective fails the quest,** and the party keeps what it
  found and still reports what it saw. Turning back after it is simply going home with
  the contract done.

### Downed, rescued, carried or left

At 0 HP a creature is **downed**, not dead: a status that 0 HP triggers, the way other
pool floors trigger statuses ([condition.md](creature/condition.md)). It is out of the
fight and cannot walk. Death stays permanent; it becomes something the others can act
on. One clock decides it:

- **The clock.** A downed creature dies a few hours after falling, or at once if it
  takes more harm.
- **Stabilising stops the clock for good.** It takes an hour of an ally's time and a
  Medicine roll, or a healing spell's Mana. A stabilised creature stays down for the
  rest of the expedition and carries a lasting Injury home.
- **Carrying pauses the clock** for as long as someone carries it, so a party without a
  healer can still race a friend home. Each member chooses whether to carry from
  Altruism and its bond to the fallen, against its own Health and Stamina. A carrier
  spends Stamina faster, and every carried member slows the march (less with a strong
  carrier), which means more hours, more nights and more ambushes on the way home.
- **In a fight,** a carried creature is set down in the back rank. Foes may finish any
  downed creature, a choice their own Aggression makes (monsters included). An ally
  may cover it instead, a choice of Altruism and the bond: foes must strike the
  coverer first, and covering moves the ally to the front rank if the fallen lies
  there.
- **Left behind is dead, except in a dungeon.** A downed creature that nobody carries
  when the party moves on dies where it lies, since it cannot walk home alone. In a
  dungeon, one that was stabilised lies where it was left until its room refills and
  the newcomers find it, and its rescue becomes a contract ([dungeons.md](dungeons.md));
  there, it counts as left behind once the party leaves the dungeon without it.
  Each member who could have carried it and didn't is recorded as a choice of its own.
- **A wipe,** with every member downed or fled, ends the expedition: nobody is left to
  carry the downed, so they are left behind as above, and any who fled carry the news
  home.

### Stamina, Morale and recovery

- **Marching spends Stamina** by the hour; carrying spends it faster, Constitution
  slows the drain, and strenuous actions (a hard strike, forcing a door) spend it in chunks.
  A member at 0 Stamina can take no strenuous action
  ([condition.md](creature/condition.md)), so on the march the party halts to rest
  until it can go on, standing watch as it would at camp.
- **Camp restores** Stamina and Mana, and a little Health; Medicine speeds the healing
  of a member's Injuries. Full recovery still happens at the guild.
- **Morale moves with the road:** a friend going down drains it, a won fight or a rich
  find lifts it, and low Morale weighs toward turning back.

## Events

Every stage reports what happened as **events**, all of one shape:

| Field | What it holds |
| --- | --- |
| **cause** | the earlier event that led to this one; none for a stage's own start |
| **actor** | the creature that did it; none when the world did (a trap, the weather) |
| **affected** | the creatures it landed on |
| **stakes** | the size of its direct effect, on one scale shared by every event, with a death at the top |

Each event also carries its tick, its stage and its kind, and two optional details: a
check's roll (skill used, difficulty, margin, so the chronicle can say "barely") and a
choice's recorded reason ([personality.md](creature/personality.md): "the reason is a
first-class output").

The kinds, grouped:

- **Checks:** an attempt and its result.
- **Harm and recovery:** damage, a status gained or cleared, a pool change worth telling.
- **Downed, stabilised, carried, left behind, died.**
- **Fights:** the fight as one event, and its actions (who struck whom, who covered
  whom, who fled) as events caused by the fight or by an earlier action (a cover
  caused by a downing).
- **Finds and loot.**
- **Choices:** marching order, attempt or balk, fight or slip past, press on or turn
  back, carry or not, cover or finish, take or leave a risky find, break ranks.
- **Milestones:** a stage entered, the objective met or failed, the party home.

### A chain, worked through

The central example of [bonds-history.md](creature/bonds-history.md), as an expedition
produces it. Kael the Rogue searches a ruin corridor for traps; Bran walks point.

| # | Event | Cause | Actor | Affected | Stakes |
| --- | --- | --- | --- | --- | --- |
| 1 | the party enters the corridor | none | none | party | none |
| 2 | Kael's search fails, short by 3 | 1 | Kael | none | low |
| 3 | the trap springs on Bran | 2 | none | Bran | medium |
| 4 | Bran is downed | 3 | none | Bran | high |
| 5 | Ysolde stabilises Bran | 4 | Ysolde | Bran | high |
| 6 | the party turns back: "Bran is down, the vault is far" | 4 | Ysolde (leader) | party | medium |
| 7 | Tamsin chooses to carry Bran home | 6 | Tamsin | Bran | medium |

Bran walks back from what happened to him: "I went down ← the trap sprang ← Kael failed
the search." A calm Bran stops at the trap and blames luck; an aggressive one reaches
Kael. Kael's small fumble inherits the weight of a downing, which is the emergent
importance bonds-history.md describes, and events 5 and 7 are deeds Bran appraises
warmly.

### Who reads the events

| Reader | What it takes from the expedition |
| --- | --- |
| **Skills** ([skills.md](creature/skills.md)) | every check trains the skill it used, success or not, since growth is use-based |
| **Bonds** ([bonds-history.md](creature/bonds-history.md)) | each party member appraises the events it witnessed, those that landed on it hardest, walking back the cause chain |
| **History** | high-stakes deeds (a boss slain, a friend carried home, a unique found) and the quest's outcome as the final event |
| **Condition** ([condition.md](creature/condition.md)) | harm, pool changes, statuses gained and cleared |
| **The guild's map** ([dungeons.md](dungeons.md)) | what returning members saw in a dungeon: floors, rooms, obstacles, the fallen |
| **The chronicle** | stage outcomes and high-stakes events (below) |
| **A battle view** | each fight's action log, to replay |

- **Witnesses are the party members present,** downed ones included; a member who
  broke ranks sees nothing after leaving.
- **Cause chains live within one expedition.** The chain's job is attribution inside an
  episode, and appraisal happens as each consequence arrives, so nothing needs a chain
  once the party is home. What carries a story from one quest to the next is the bonds
  and deeds it moved.

### The expedition log and the chronicle

Every event goes on the expedition's own log, which the quest detail shows in full. The
guild chronicle prints a line per stage outcome and the events above a stakes
threshold, so a hundred expeditions under way stay readable. Ranking stories across
the whole guild is the observer surface's job, not this one's.

## What the watcher sees

The quest detail shows the route as a track: each past stage with an outcome mark and
a word (cleared, failed, avoided), never colour alone; the current stage with its
progress; and the rest of the skeleton as unknown markers. Beside it, the party in its
two ranks with their pools, and the expedition log. A fight's entry opens its replay
once a battle view exists.

## Expeditions and determinism

The skeleton rolls at departure and each stage's content on entry (a dungeon rolls its
own, see [dungeons.md](dungeons.md)), both from the world's single seeded RNG, as do
every check, ambush, fight and the noise in every choice. An expedition therefore
replays identically from a seed. A battle view replays
a fight by reading its log, never by rolling it again.

## Design decisions

- **One tick is one in-game hour.** Stages spend hours; checks, finds and fights happen
  within one tick.
- **A fight is atomic:** it resolves inside one tick, its rounds order actions within
  it, and its log is kept for replay.
- **A route of stages of five closed types** (Travel, Camp, Hazard, Encounter, Find),
  with the objective a role, not a type.
- **The skeleton is fixed at departure; content rolls on entry,** except in a dungeon,
  whose layout and contents are the dungeon's own.
- **Quest kinds are route templates** in a data table.
- **Every check reads its skill as a Roll, a Gate or a Modifier,** or Roll then
  Modifier for gathering; crossing rough ground is not a check.
- **Two ranks, front and back,** drawn from Bravery, Altruism and role; point takes
  what a missed trap and a frontal ambush bring, and fights keep the same ranks.
- **The best-skilled member attempts a deliberate check,** and personality may make it
  balk or let another push in. Traps are only ever found by searching.
- **The leader decides whether to press on,** listening to the members it likes; **a
  member can break ranks** and go home alone.
- **0 HP downs a creature,** which dies to further harm or after a few hours;
  stabilising stops that clock and carrying pauses it. A creature left behind dies,
  unless it was stabilised inside a dungeon.
- **One event shape,** `{ cause, actor, affected, stakes }` plus the roll or the reason;
  **cause chains live within one expedition.**
- **The expedition log keeps everything; the chronicle prints stage outcomes and
  high-stakes events.**

## Open questions

- **One cause or several.** A Bran hurt by a trap and then downed by an orc has two
  causes; with one cause per event, the trap's share of the blame is lost. A list of
  causes (the chain-or-graph question in bonds-history.md) fixes it, at the cost of a
  branching walk.
- **The stakes scale:** what one point of stakes is, and how damage, gold and lost time
  convert to it.
- **The numbers:** time to bleed out, carry slowdown, Stamina drain, camp recovery,
  route lengths per tier. They wait on the combat and condition numbers.
- **Breaking ranks the other way:** whether a member may press on alone when the party
  turns back.
- **Night marches:** whether a party may push through the night (Diligence against
  Stamina) or always camps.
- **What remains where a creature fell outside a dungeon:** its body and gear, which
  wait on the world map to give roads and wilds a memory.
- **How long a finished expedition's log is kept,** once its deeds and bond changes are
  recorded.

## Where it's headed

- The world map supplies each quest's location, terrain and real distance.
- World events ([world-pressure.md](world-pressure.md)) and notable monsters shape
  what a stage meets, since stage content rolls on entry.
- Rescue and recovery outside dungeons, once the world map gives every place a memory.
- A battle view replays any fight from its log.
