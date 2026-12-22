# The visible world

What the watcher sees: a top-down map where every adventurer and monster is a character
with a place, and what happens to them happens there, on screen. This is the
game-design document for the rule every other design follows, so it comes before the
[axes](index.md): when it disagrees with another design doc, this one holds.

The goal is to be believable, not realistic. A tabletop does it with round tokens and a
drawn floor: nobody mistakes it for a tavern, and everybody can tell who is sitting
with whom.

## How it works today

The clock is built (a day lasts about twelve minutes at normal speed), and the guild is
drawn, day and night: a hall, a tavern, a shop, a dormitory and the road out. Adventurers
have a position there. They walk about, drink in the tavern, sit in the hall, step outside
for air, read the quest board, buy at the shop and sleep in their own beds, where the
wounded stay until healed. A tavern keeper and a shopkeeper work behind their counters
from 07:00 to 23:00. A party meets in the hall, a "!" over each member, walks off along
the road and comes back by it. Pointing at someone tells who they are and what they are
doing, and clicking or tapping an adventurer opens their sheet. The rest of the game is
panels of names, bars and a written log, a journey is a countdown, and a fight is one
roll.

## If it happens, it happens somewhere

Everyone and everything that matters has a position on a map, and the world's rules use
it. This replaces a good deal of invention: what the design would otherwise roll or
declare follows from who is standing where.

| What happens | Without a map | On the map |
| --- | --- | --- |
| Finding someone injured in the forest | an event drawn at random | they fell there, and someone walked close enough to see them |
| Choosing a quest | a match made by the guild | walking to the board, reading it, taking a contract down |
| An ambush | a roll per leg of travel | a monster was near the path and noticed the party first |
| Who witnessed a deed | everyone in the party | whoever was in sight of it |
| Two parties meeting | a rule saying they do | they were in the same corridor |
| Rescue in time or too late | a timer | how far the healer had to run |

Chance stays where the world itself is uncertain or a creature is making up its mind:
whether a blow lands, whether a lock opens, what a coward does. Chance does not decide
*who happens to be there*.

**Nothing is different off screen.** Characters live the same way whether or not the
camera is on them, so whatever the watcher finds on arriving really came about.

## Three ways to show a thing

Not everything belongs on the map. *RimWorld* is the reference: much of its depth, such
as relations and stats, lives in menus.

| Way | For | Examples |
| --- | --- | --- |
| **Acted out** | what a character *does* | walking, sitting, drinking, reading the board, buying, sleeping, fighting, casting, carrying a friend |
| **Shown as a sign** | a state that explains what they do | a health bar, a bandage, a held weapon, a small icon overhead for anger, fear or a new idea |
| **In a panel** | what a character *is* or *has been* | attributes, skills, personality, bonds, fame, history, money |

**The rule: what a character does is acted out; what a character is can stay in a
panel.** An action with nothing to show for it is not ready to be built. Words over a
head never stand in for the act: a fireball is a ball of fire that crosses the room and
bursts.

A panel trait still earns its place by changing something visible: a coward runs, and
rivals sit at different tables.

## A small kit of visual pieces

The fear with visible-first is that each new spell needs its own drawing and
animation. Most do not, because actions are assembled from a small set of reusable
pieces:

| Piece | Used by |
| --- | --- |
| **Move** (walk, run, lunge, get knocked back) | everything; a melee hit is a short lunge |
| **Pose** (sitting, lying, crouching, working) | tavern, beds, downed, forge, searching |
| **Held thing** (weapon, mug, book, herb, a carried friend) | fights, tavern, shop, rescue |
| **Projectile** (a thing that flies from A to B) | arrow, thrown knife, fireball, ice bolt |
| **Beam** (a line between two characters) | healing, lightning, draining |
| **Burst** (particles at a spot) | hit, explosion, heal, a lock springing open |
| **Ground area** (a patch that lasts) | fire, poison cloud, blessing, a trap |
| **Glow** (a ring or tint on a character) | shield, poison, stun, rage |
| **Overhead icon** | mood, a question, an alarm |
| **Prop** (furniture and objects that change state) | board, chest, door, bed, anvil |

A fireball is a projectile, a burst and a ground area in orange. An ice bolt is the same
projectile and burst in pale blue, then a glow on its target. Adding a spell like these
is filling in a line of data; only a new *piece* is real drawing work.

Color never carries the meaning alone: fire and poison also differ by shape or motion.

## What gets built first

Every idea is judged by what it costs to show, next to what it adds to watch. The
[backlog](../backlog.md) marks each one:

- **`easy`:** uses pieces and places that exist or are already scheduled.
- **`new piece`:** needs one new reusable piece, which later ideas get for free.
- **`costly`:** needs drawings or places of its own that little else will use.
- **`panel`:** lives in a panel, and waits until something on the map shows its effect.

Between two ideas of equal interest, the one that is cheaper to show goes first.

## The world is one map

- **The guild and the land around it are one continuous map:** the guild hall, the
  tavern, the road, the forest, the ruins. Buildings are drawn without roofs, so going
  in is walking through a door. The camera slides and zooms over it.
- **Distances are shortened,** as in most games: the forest is about a minute's walk
  from the tavern at normal speed. The trip is real, and short enough to follow.
- **A dungeon floor is a map of its own,** reached by its stairs. Rooms nobody from the
  guild has seen are dark.
- **The map is a grid; the walking is smooth.** Characters occupy tiles, which makes
  chairs, doors, paths, reach and sight simple to decide, and they glide from one tile
  to the next instead of hopping. A tile holds one character. Steps go in eight
  directions, but never cut the corner of a table or a door frame.

## Time is watchable

- **The world moves ten times a second at normal speed,** and a character crosses a few
  tiles in that second. Each of those moves is a tick.
- **A day lasts about twelve minutes at normal speed,** so an in-game hour is about
  thirty seconds. Faster speeds shorten both.
- **Everything takes the time it takes to watch.** A fight, a drink and a walk are
  measured on the same clock, and the rest of the world goes on around them.

## A small guild

About twenty adventurers at the most: few enough to recognise by sight and to care
about, and enough to fill a tavern.

**Idle time becomes life at the guild.** An adventurer with nothing to do sits at the
tavern, trains in the yard, browses the shop, reads the board or sleeps at night. These
are habits, not survival needs: nobody starves for missing a meal. Who chooses what is
where personality and friendship first show.

## Fights happen where they start

- **On the same map, in the same time.** No separate battle screen: a fight breaks out
  on the forest path, and anyone nearby can see it, join it or run.
- **Position is real.** Melee needs to be next to its target, arrows and spells need to
  see theirs, a doorway can be held, and shielding a friend is standing in the way.
- **Actions have a rhythm:** each takes a moment to prepare and a moment to recover
  from, so a watcher can read who is doing what.
- **Falling is visible.** The downed lie where they fell until someone reaches them.

## Where to look

A live world happens in several places at once, and the watcher sees one of them.

- **Follow a character or a party:** the camera stays with them.
- **The chronicle leads to the place.** Clicking a line moves the camera to where it
  happened or to who did it.
- **The map is the main view.** The roster, the quest board, the market and the
  character sheets remain, opened over it when wanted.

## What this changes in the other designs

The docs below were designed for a world without positions. Their stories, choices and
stakes stand; the parts listed here give way to this doc. Each is reworked when the
[slice](../roadmap.md) that needs it is planned.

| Doc | Gives way | Stands |
| --- | --- | --- |
| [expedition.md](expedition.md) | one tick per hour, a fight inside one tick, stages rolled one after another, two ranks, rolled ambushes, everyone in the party as witness | the choices (press on, turn back, carry, break ranks), downed and rescued, how skills are checked, events with a cause |
| [dungeons.md](dungeons.md) | rooms as a chain with no map, an hour between rooms, occupants rolled as a party walks in, parties that never meet | floors and rooms that last, refilling, unknown depth, the guild's knowledge, rescue and search |
| [parties.md](parties.md) | forming a party in one hourly turn, thirty companies among a hundred and fifty adventurers | who asks whom and why, answering, companies, leaders |
| [world-pressure.md](world-pressure.md) | the pace, set for a year of fifteen minutes | the rhythm, the crisis ladder, the storyteller |
| [renown.md](renown.md) | the pace of fading, and any number set for a large guild | deeds, ranks, what a failure costs |
| [monsters.md](monsters.md) | foes rolled when a party arrives and gone after the fight, a notable met by a small chance, timers in fast days | the two tiers, promotion, growth, how a notable stays at its haunt and how it leaves the world, bounties |

## Design decisions

- **What a character does is acted out;** what it is can stay in a panel.
- **Position drives events:** meetings, witnesses, ambushes and rescues follow from who
  is where, not from a draw.
- **Actions are assembled from a small kit of visual pieces,** so new content is mostly
  data.
- **The cost of showing an idea is part of its priority.**
- **One continuous map with shortened distances,** a separate map per dungeon floor, and
  no difference between on screen and off.
- **Small pixel characters on a pixel-art map,** seen from above with their front, back
  and sides drawn. Sitting, drinking and turning away read at a glance. Round portrait
  tokens would be cheaper, one picture per monster, but a token can only slide, tilt and
  point. The price is that each new body shape (a wolf, a spider) needs its own walking
  and fighting drawings, which counts in what it costs to show.
- **The art is third-party, free and openly licensed, never generated,** by code or by an
  image model. An idea no pack has drawings for is `costly`. Effects made of particles
  (sparks, smoke, a glow) are not drawings and stay in code.
- **The art comes from the Liberated Pixel Cup collection (LPC):** 32-pixel tiles and
  layered characters (body, hair, clothes, hat) that walk, sit, cast, strike, shoot and
  fall, with a matching [tavern set](https://opengameart.org/content/lpc-tavern). Its
  licences ask for every author to be credited where a player can find it, and, for much
  of it, that changed drawings are shared under the same licence. Packs with no such
  duties, such as Ninja Adventure, do not list a sitting pose.
- **A grid underneath, smooth movement on top.** Free movement would need its own
  answers for crowding, chairs, doors and reach, and would look nearly the same.
- **A tick is a tenth of a second and a day about twelve minutes** at normal speed.
- **About twenty adventurers at the most.**
- **Fights are played on the map, in the world's own time.**

## Open questions

- **The calendar:** how many days make a year. At twelve minutes a day, a year of 365
  would take three days of watching, so careers, fading fame and the storyteller's
  crises need a much shorter one.
- **Far places:** whether anything ever lies beyond the map, and what the watcher sees
  of a party that goes there.
- **Fast speeds:** what is still readable at 16×, and whether the game should slow down
  by itself when something important starts.
- **The land's map:** the guild is drawn by hand; whether the land around it is drawn
  too or generated from the seed.
