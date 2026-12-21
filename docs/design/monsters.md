# Monsters

Which monsters the world remembers, and which it forgets. This is the game-design
document for the Monsters axis ([index.md](index.md)): who a party fights, which of
those foes outlive the fight, how one becomes a named foe with a story, and how a
named foe leaves the world again. The fight itself is [combat.md](combat.md)'s; the
places they live are [dungeons.md](dungeons.md)'s; the crises that send them at the
guild are [world-pressure.md](world-pressure.md)'s.

> Designed for a world without positions. Where the two disagree,
> [visible-world.md](visible-world.md) holds: a monster stands somewhere on the map
> before anyone meets it, so foes rolled on arrival, foes that vanish after a fight and
> chance meetings with a notable give way.

Most monsters are scenery with teeth: met, fought and gone. A few are characters. The
goblin that finished a rookie, the wyvern that got away with Bran's blood on its claws,
the boss at the bottom of the vault: the guild should be able to say their names, post a
bounty on them, and remember who slew them. The policy is where that line falls. Two
tiers keep the world from needing an ecology: the many are made per fight and thrown
away, and only the few are kept.

- **Rank-and-file:** a monster made for one encounter and discarded after it.
- **Notable:** a named, lasting monster with its own history and renown.
- **Promotion:** a rank-and-file monster earning a name and a place in the world by what
  it did in a fight.
- **Haunt:** the place a notable lives, where it is found when nobody is looking for it.
- **Threat rank:** the rank a contract on a notable is posted at, on the F to SSS scale
  ([parties.md](parties.md)).

## How it works today

Monsters are not creatures yet. A quest has a danger number that is weighed against the
party's strength in one clash, and nothing of what was fought remains
([combat.md](combat.md)). A bounty is rolled like any other contract and has no quarry
behind it ([quests.md](quests.md)).

## One model, two lifetimes

Every monster, notable or not, is a creature built from the one model
([creature-model.md](creature-model.md)): the same layers, with the same decision brain.
That is why a cowardly monster can flee mid-fight, and why a notable needs no special
rules, only layers that fill up. The tiers differ in how long the creature lives, not in
what it is.

| | Rank-and-file | Notable |
| --- | --- | --- |
| **Made** | when a stage's foes roll, from species and archetype tables at the stage's tier | at birth (a boss, a crisis quarry) or by promotion |
| **Lives** | for the fight; discarded after, dead or fled | until it is slain or fades |
| **Name** | none | yes |
| **Layers that accumulate** | none: skills, history and bonds stay empty | all of them: it trains, keeps a record, and is felt in the bonds of those it hurt |
| **Renown** | none | yes, from its deeds, like an adventurer's |

A species table gives each species its tier range, its archetypes (a brute, a skirmisher,
a caster, as adventurers have archetypes) and its personality tendencies. Rolling a foe
is rolling from that table at the stage's tier; adding a species is a new row
([expedition.md](expedition.md) treats quest kinds the same way).

## Where notables come from

Two ways: some are lasting from the start, the rest earn it.

### Born notable

Some foes are lasting by design and start as notables, named, with a haunt:

- **A dungeon's boss,** rolled when the dungeon appears. Its haunt is the deepest floor's
  last room ([dungeons.md](dungeons.md)). It is lasting content, the dungeon's own, so
  it never fades and does not count toward the cap below.
- **A crisis's quarry:** the beast of a Beast crisis, the warlord of a Warband. The
  storyteller either picks an existing notable near the crisis's rank (an open thread,
  see "What a notable gives the world") or makes a new one at that rank
  ([world-pressure.md](world-pressure.md)).
- **A bounty's quarry** when a beat sends "a beast on the roads": the beast is made with
  the beat, so a bounty from the world has someone behind it. The board's routine
  bounties keep a rank-and-file quarry rolled for the contract, which is promoted like
  any other survivor.

### Promoted notable

A rank-and-file monster that survives a fight may be promoted at its end, within the
same tick. What counts is what it did, read off the fight's events, which already name
an actor and a stakes size ([expedition.md](expedition.md)):

| What the most consequential survivor did | Chance it is promoted |
| --- | --- |
| killed an adventurer: finished it, or downed it and the party could not save it | certain |
| downed an adventurer who was saved | likely (about 60%) |
| wounded someone but downed nobody | rare (about 10%) |
| fled or held the field without harming anyone | none |

- **Killing is judged when the fight ends.** A downed member the party still stands to
  carry or stabilise counts as saved; one left behind by a wipe or a rout does not, and
  its death ([expedition.md](expedition.md)) is credited to the monster whose blow
  downed it.
- **One promotion per encounter at most.** The survivor with the most consequence takes
  the single roll, so a goblin pack that beats a party leaves one named chieftain, not
  six named goblins. The others are discarded as usual.
- **Only survivors are promoted.** A monster that finishes an adventurer and is killed
  in the same fight gets no name: the death stays on the adventurer's record and the
  monster is discarded.
- **Its haunt is where it was promoted:** the room in a dungeon, or the named site of
  the quest that met it, such as the ruin a gather was bound for. Until the world map
  gives sites an address, a site is met again by hunts of the notable and by quests of
  the same terrain, with the chance below.
- **What carries over.** A promoted monster keeps the layers it fought with, now
  persistent, and the bonds that adventurers formed to it during the fight. A
  discarded monster takes both with it.
- **Naming.** Its name comes from its species' name table and an epithet from the deed
  that earned it ("Redfang", "the Ruin Gnoll"), the way adventurers' names are rolled.
- **The guild learns when news comes home.** A promotion exists in the world at once
  but reaches the guild only through whoever comes home, as every report does
  ([dungeons.md](dungeons.md)). A party wiped to the last member names nobody; the
  search party that finds the remains may learn the name. Until then the notable is
  real but unreported, and the storyteller can still use it.

## What a notable holds

A notable fills in the layers the model declares, and no more than a system reads:

- **Identity, attributes, skills, personality** are rolled at birth from the species
  table at its tier. Personality does what it does for everyone: a cowardly notable
  flees a bad fight and lives to be hunted, a bold one stands.
- **Condition:** a wounded notable heals on a fixed timer over days, so a hunt that
  follows a fight closely finds it still hurt. It is a timer, not a decision. Lasting
  Injuries stay as scars on its record.
- **History** is its record of deeds, written the same way as an adventurer's:
  adventurers killed, parties beaten, fights survived, its scars, who slew it. Fame is
  read off the record, never stored ([renown.md](renown.md)).
- **Bonds are one-sided.** Adventurers that it hurt, or whose friend it killed, hold a
  negative bond to it, like any bond between creatures. It holds none back: a monster
  appraises nothing in this design.
- **A haunt,** and a short list of kin: the rank-and-file that fill its room or road
  around it, rolled fresh each time like any foes.

### Growth comes only from deeds

A notable gets stronger only by the fights it comes out of alive, beating a party or
beaten off and fleeing. Each such fight gives it experience, and the skills it used
train, through the same layers an adventurer grows by
([skills.md](creature/skills.md)). Idle time changes nothing: a notable nobody fights
does not get stronger. Growth stops at its species' ceiling, so a gnoll that kills
well grows into a fearsome gnoll and never a dragon.

### Power and rank are separate, as for adventurers

A notable's **tier** is its power class, set at birth and raised by growth. Its
**renown** is its fame, read off the deeds the guild has heard of: kills and
survivals, each at the rank of the adventurers it overcame, with the same fading as
anyone's ([renown.md](renown.md)). A hunt the guild posts on it is posted at its
**threat rank**, the higher of its tier's rank and its renown's rank, so a goblin that
killed a D-rank is hunted at D even when its tier is lower. A dungeon boss is not hunted
this way: the dungeon's progression contract keeps its own rank rule
([dungeons.md](dungeons.md)), so a boss's tier never gives away how deep a dungeon goes.
The fight is with the real creature, whatever the guild believes: one that grew quietly
can be stronger than its rank says, and the party finds out the hard way.

### A downed notable

A rank-and-file monster at 0 HP is simply dead and discarded. A notable at 0 HP is downed,
like any creature, and the party chooses whether to finish it, each member by its own
Aggression, as foes choose whether to finish a downed adventurer
([expedition.md](expedition.md)). Finished, it is slain. Left, it recovers and counts as a
fight survived, so a party that downs Redfang and walks past has made it stronger and
leaves a thread open.

## Between fights: dormant

A notable has no life while nobody is dealing with it. It makes no decisions and takes no
trips. What it has is a place and a few timers:

- **It stays at its haunt,** and a fight that ends with it alive sends it home to heal.
- **It is met in two ways:** a party that hunts it, and a party that walks into its haunt.
  A stage in its haunt that rolls foes may roll a promoted notable (with its kin) in
  place of rank-and-file foes, with a small chance that rises when its tier fits the
  stage. A dungeon's boss is always in its room, never rolled. A notable is in one fight
  at a time. When several parties race for it, the first to
  reach it fights it, and the next finds it hurt or already slain, as with a boss
  ([dungeons.md](dungeons.md)).
- **The storyteller may send it out.** Moving a notable to a crisis's stages is world
  content, not a touch on the creature ([world-pressure.md](world-pressure.md)). While
  a crisis holds it, the notable cannot fade, and the standing bounty on it becomes the
  crisis's heart, posted at the crisis's rank whatever the guild's limit. Its growth
  still comes only from the fights at the ladder's stages and at the door. The harm it
  does between them (a hamlet burned) goes on its record as a deed at the crisis's rank,
  which adds to its fame and not to its strength. A crisis ends for the notable in one
  of two ways: broken at the door ("Defended") or slain by the heart, it is slain; if it
  moves on, glutted, or is overrun at the door, it goes back to its haunt, dormant, with
  those deeds on its record.

Dormancy is deliberate. A notable that decided, hunted and moved on its own would need
territory, prey and rivals, which is the whole ecology the two tiers avoid, and it would
become a second source of events beside the storyteller. The storyteller stays the only
one that sets old foes in motion.

## What a notable gives the world

- **A bounty with a name.** Once the guild learns of a notable's harm, it posts a hunt on
  it at its threat rank: "Redfang of the ruin, who killed Pell". Like any bounty it
  stays up until fulfilled, several parties can hold it, it pays more the longer it
  waits ([quests.md](quests.md)), and it is posted only while its rank is within the
  guild's limit ([renown.md](renown.md)). It lapses when the notable fades. A hunt
  fulfilled by the kill earns the contract's fame and not the slaying's as well: a deed
  counts once ([renown.md](renown.md)).
- **Volunteers with a reason.** The friends of those it hurt hold a negative bond to the
  notable, and a friend's killer draws them to the bounty ([parties.md](parties.md)).
- **Open threads for the storyteller.** A notable that beat someone and lives is exactly
  the "foe that beat someone" thread ([world-pressure.md](world-pressure.md)); aiming
  an arc at it is picking a story, and it stays as dangerous to a stranger as to Bran.
- **A notable deed on its death.** Slaying a notable no contract asked for is a deed at
  its threat rank, once in the world, with a standout ([renown.md](renown.md)). Killing a
  dungeon's boss also clears the dungeon ([dungeons.md](dungeons.md)).
- **Loot with an origin.** A slain notable drops loot rolled at its threat rank, richer
  than a rank-and-file monster's by its renown. Where a named foe's drop is a unique
  item, that item's origin and afterlife are [items.md](items.md)'s.
- **Something to follow.** A notable has a name, a record and a place on the world view,
  so the watcher can follow a foe across fights the way it follows an adventurer.

## How a notable leaves

- **Slain.** It is finished in a fight. Its record becomes its epitaph, as for any
  creature ([bonds-history.md](creature/bonds-history.md)), and the bonds adventurers
  hold to it close with it.
- **Fades.** The number of living notables is capped. Dungeon bosses do not count
  toward the cap, and a crisis's quarry cannot be pushed out while its crisis lasts. A
  new notable pushes out the least famous of the others, never the newcomer itself; if
  nobody else can be pushed out, nobody is. The one pushed out moves on. If the guild
  knew of it, a line in the chronicle says it has not been seen since; an unreported one
  fades silently. Fame fades in time, so the forgotten go first. A faded notable does not
  return, leaves no loot and no deed, and its thread is closed, though what it did stays
  on its victims' records.

So a notable lasts as long as people talk about it. A feared name outlasts a lucky
one, and an old one the guild stopped speaking of quietly leaves the world.

## A promotion, worked through

Numbers are illustrative.

Pell, a D-rank rookie, goes with three others on a D-rank gather into an old ruin. A
gnoll pack ambushes them on the way. The events of the fight:

| # | What happens | Actor | Stakes |
| --- | --- | --- | --- |
| 1 | The pack ambushes from the ruin's arch | the pack | none |
| 2 | One gnoll downs Tamsin | gnoll A | high |
| 3 | Another gnoll finishes Pell, who stood in front | gnoll B | death |
| 4 | The two still standing kill three gnolls; the survivors flee | the party | |

Gnoll B killed an adventurer and lived: it takes the encounter's single roll and is
certain to be promoted, as "Redfang". Gnoll A, who only downed Tamsin, is discarded with
the rest. Redfang's haunt is the ruin. One of the two carries Tamsin home, and the news
reaches the guild, which posts a bounty on "Redfang of the ruin, who killed Pell". Its
tier is D, so the bounty is D-rank. Pell's friends weigh the bounty by their bond.

Weeks later, a pick-up party hunts it. Redfang is at its haunt, healed, and it finishes
a second adventurer and beats the party off. It has trained on two fights, so its tier
has risen: the bounty is reposted at C and pays more. Months on,
the storyteller's next crisis is a Beast at C: of the open threads, the gnoll that
killed twice weighs most, and "the Gnoll of the Ruins" climbs its ladder toward
Millbrook.

## What the watcher sees

- **A world view lists the notables the guild knows:** name, species, threat rank as a
  word and a mark (never colour alone), haunt, what it has done, who hunts it and the
  bounty on it. An unreported notable is not shown.
- **Each notable has a sheet,** like an adventurer's: its deeds, scars and the
  adventurers it hurt.
- **The chronicle tells** a promotion ("the thing in the ruin has a name"), a bounty's
  posting, a hunt's outcome, a fade ("Redfang has not been seen since the spring") and
  a slaying, in entries of their own kind the watcher can filter.
- **Rank-and-file monsters appear only inside fights,** in the action log. They have
  no sheet.

## Monsters and determinism

Promotion rolls, names, rolled layers and the pick of the fading notable draw from the
world's single seeded RNG, in a fixed order in the tick (promotion runs after the fight,
before the storyteller). A fade happens when a new notable would exceed the cap, and
ties go to the older notable by id. Healing and fame fading are timers counted in
ticks. Save/load persists every
notable with all its layers, its haunt, whether the guild has heard of it, and its
record; rank-and-file monsters are never saved.

## Design decisions

- **Two tiers.** Rank-and-file monsters are rolled per encounter and discarded; notables
  are named, persistent and have a record. One creature model underneath, so the tiers
  differ in lifetime, not in rules.
- **Notables are born and earned.** Dungeon bosses and crisis quarries are notables from
  the start; any other monster is promoted by what it did (a kill, a victim saved, a
  wound), at most one per encounter, and only if it survives. A dungeon's boss is
  always in its room.
- **A notable grows only by fights it survives,** up to its species' ceiling. Its
  threat rank is the higher of its tier's rank and its renown's rank, and the fight is
  with the real creature, not the rank. A downed notable is finished or left, by the
  party's choice.
- **Notables are dormant between fights.** They hold a haunt and heal on a timer; only
  the storyteller sets them in motion. No ecology.
- **The number of notables is capped, and the least famous fade.** Bosses do not count
  and a crisis's quarry is not pushed out. Fading closes the thread without a deed or a
  drop.
- **A bounty on a notable carries its name,** posted when the guild learns of the harm
  and raised as the notable's rank climbs. Routine board bounties keep a rank-and-file
  quarry.
- **The guild learns of a notable through news home,** and the storyteller can use one
  the guild does not know.

## Open questions

- **The numbers:** the promotion odds, the cap on notables, species ceilings, the healing
  span, how often a haunt's stage rolls its notable, how long a bounty on a faded
  notable lingers.
- **Bands:** whether a warband's lieutenants can be notables beside their warlord, and
  whether killing a notable's kin makes the rest flee.
- **Monster bonds:** whether a notable ever holds a grudge of its own, which would make
  it choose its next fight and break the dormant rule.
- **Names the guild gets wrong:** whether the guild's name for an unreported notable
  can differ from the world's.

## Where it's headed

- Hoards: a notable that kills an adventurer takes its gold and gear into a hoard in its
  haunt, so a recovery contract becomes "kill the thing that holds it"
  ([dungeons.md](dungeons.md)), and the notable becomes a source of provenance for
  items ([economy.md](economy.md)).
- A light life for notables, deciding on a clock (hunting, resting, moving lairs), once
  the world map gives them somewhere to go.
- Rivalries between notables, and a notable's kin that avenge it.
- Notables as the legends of the guild's history (B26), and a slain notable's gear as a
  named item with its own story ([items.md](items.md)).
- Monsters on the world map, with territory and migration.
