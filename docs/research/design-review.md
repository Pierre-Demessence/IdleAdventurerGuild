# Design review

A review of the game's design as if every axis, north star and backlog idea were
already built. It does not judge the current build or its tuning: a finding counts
only if it survives the planned design. Each one names what is still wrong once the
plan exists, and recommends a direction.

Findings carry stable IDs (`R1`…). When a finding is decided, its outcome moves to the
design docs, [decisions.md](../decisions.md) or the [backlog](../backlog.md), and it is
deleted here; the doc is deleted once empty.

The frame: a fully autonomous, zero-player simulation in the spirit of *Progress
Quest*. The watcher's only input is what to look at. Player levers may come later,
carved out of decisions the simulation already makes. The game's value is being worth
watching: stories that emerge on their own and can be found.

## What holds up

- **The creature model's three-way split** — capability, disposition, state — and
  the rule that every attribute and personality axis owns a decision no other one
  reads. It keeps a large model free of dead weight.
- **Weighted-random choice** to stop the roster clumping, and **rank decoupled from
  power**.
- **Causal-chain appraisal** with importance that emerges from consequences: the
  strongest story generator in the design, and reusable beyond bonds (R3).
- **Items as recipes** of orthogonal layers with tag-based compatibility, and
  **opaque modifiers** that let item generation be built before combat defines them.
- **Seams with written north stars**, determinism, and read-only observers: deepening a
  system is an extension, and long runs can be replayed and measured headless.

## The whole game

### R1 — Nothing keeps the world out of equilibrium

Per-creature ceilings are fine. Skills level off at 100, attributes stop at species
caps and class levels cap around 10–20 ([identity.md](../design/creature/identity.md)),
and death, aging and recruitment reset all of them with each generation. The problem is
what never dies. The guild only accumulates: renown banded up to SSS
([bonds-history.md](../design/creature/bonds-history.md)), item stock (R14), gold (R13).
And the pool of authored uniques only empties (R16). Once the guild reaches the top
rank, the board offers the top contracts forever and the world has no reason to change.
World events (B29) and rival guilds (B28) are listed as ideas, but nothing designs them
to answer the guild's situation.

A self-running sim settles into a steady state, and with no player to disturb it, a
steady state is the end of the stories. The design has rich mechanics for single
moments and none for the *shape of a long run*: rise, crisis, decline, recovery.

**Recommendation.**

- Let the guild fall as well as rise: derive renown from recent deeds (R6) and give
  the guild a leadership that changes (R2).
- Add a pacing force, a *storyteller* in the RimWorld sense: a seeded, deterministic
  rule that reads the guild's recent state (prosperity, losses, quiet stretches) and
  schedules world events in a rhythm of build-up, crisis and aftermath, scaled to that
  state. It must be a rhythm, not a thermostat: a force that only pushes back against
  prosperity pins the guild at one level, which is the steady state again. World
  events, notable monsters (R9) and rival guilds become its instruments.
- The storyteller sits in tension with "stories come from creatures making their own
  choices" ([creature-model.md](../design/creature-model.md)). Keep it to setting the
  stage, meaning what the world sends at the guild; every response stays a creature's
  choice.
- Make it an axis in the [catalog](../design/index.md) ("World pressure"): it is the
  system that decides what hour ten of a run looks like.

### R2 — The guild has no mind

Every creature gets a decision brain, but the guild as an institution also decides
things, and nothing makes those decisions: which of the world's requests to take on
and post to its board (adventurers then choose among them, R11), its cut of rewards,
what to build or upgrade (the Guild & facilities axis; presumably paid from the
treasury, though no doc prices facilities), whom to take on as recruits (B20 assumes a
player), how to respond to feuds (B27).
Archetype choice also scores a "party need" ([identity.md](../design/creature/identity.md),
multiclassing) that someone has to state. In an autonomous sim each of these is either
a constant, which tells no story, or the choice of an agent.

**Recommendation.** A guildmaster who is a creature like any other (one model for
all): drawn from the veterans, so retirement (B18, "become trainers") gains a top
rung, and deciding through the same brain with personality weights. A greedy
guildmaster raises the cut and builds the forge first; an altruistic one builds the
infirmary. Succession on death or retirement creates eras the chronicle can name
(R1). It also prepares player levers: each one is already a scored decision with a
defined menu, and a future player replaces the guildmaster instead of bolting controls
onto the sim.

### R3 — At 100–200 adventurers the stories drown

The chronicle is the primary surface. In the full design every decision records its
reason ([personality.md](../design/creature/personality.md): "the reason is a
first-class output"), every notable event is appraised by each creature it touches,
and 100–200 adventurers act continuously. No doc designs a surface that ranks or
threads what happens, so the chronicle becomes a firehose: the stories exist, but
nobody can find them. Observability exists only as a
roadmap principle and four backlog ideas (B30–B33), not as a designed system, yet in a
zero-player game the observer surface *is* the game.

**Recommendation.**

- Reuse the importance model the design already has.
  [bonds-history.md](../design/creature/bonds-history.md) makes an event's weight
  emerge from its consequences along the causal chain; the same score can rank what the
  watcher sees, leading with high-consequence events and threading them into stories
  (a rivalry from first slight to duel) instead of listing every line. Because an
  event's weight is only known once its consequences arrive, the ranking must let an
  old entry rise later: the minor fumble that, an hour on, cost a life.
- Give the watcher units bigger than one adventurer: companies (R11), the guildmaster's
  eras (R2), notable monsters (R9). Thirty companies are watchable; 150 individuals are
  not.
- Add "follow" (pin an adventurer or company) and a "while you were away" digest built
  from the same ranking, so leaving the tab running for hours stays worth it.
- Make "Observability & stories" an axis with its own north star.

### R4 — One clock for a sword swing and a generation

Ticks are the only clock ([roadmap.md](../roadmap.md)). [combat.md](../design/combat.md)
already keeps the fight behind a seam ("a deeper, blow-by-blow version can replace it
later without changing how quests, rewards, or the rest of the world work"), and aims
for moment-to-moment fights with cooldowns, watchable on a grid. Adventurers are meant
to age, retire and, one day, leave lineages
([identity.md](../design/creature/identity.md), B18). Two things stay unfixed: what one
tick is (B11 maps ticks to days and hours but fixes no ratio), and whether a
blow-by-blow fight spends world ticks. If it does, a tick has to be a combat moment and
a career spans hundreds of millions of ticks; if a tick is an hour, a fight cannot
spend them.

**Recommendation.**

- Make explicit what combat.md's seam already leans toward: a fight is atomic. It
  resolves to completion inside one world step, seeded from
  the world's RNG, with its action log kept for the battle viewer to replay (R12). Its
  rounds order actions within that step the way systems already run in a fixed order
  within one step; they are not a second clock the world reads, so "ticks are the only
  clock" holds unchanged.
- Fix the world tick and, from it, the real-time length of a generation: the main
  pacing number of a zero-player game. For example, one tick per in-game hour at 10
  ticks per second makes a year last about 15 real minutes and a 30-year career about
  7 hours at 1×.

## Creatures

### R5 — The decision brain needs a sharpness control and an honest "why"

Every choice scores its options and picks weighted-random rather than the best
([personality.md](../design/creature/personality.md)). That works for small menus
(flee or fight) but not for the large ones the full game has: a full quest board, a
market of hundreds of items, a roster of possible party mates. Sampling in proportion
to score over a long tail picks a mediocre option most of the time, because together
the mediocre ones outweigh the few good ones. One option scored 10 among 50 scored 2
each is picked about 9% of the time.

Second, personality.md wants a noise-driven choice (a coward's lucky moment of courage)
to show in the chronicle, but the brain records only the winning reason. When noise
wins, that reason contradicts the character, and nothing tells the chronicle the
choice was out of character.

**Recommendation.**

- Sample from a shortlist of the best options, or with a sharpness setting (how
  strongly the pick favours higher scores). Wisdom's reserved reader, "insight
  (decision quality)" ([attributes.md](../design/creature/attributes.md)), fits
  exactly: wise creatures choose close to their best option, foolish ones wander. The
  two docs disagree here: personality.md keeps raw capability out of every disposition
  choice, and attributes.md reserves Wisdom for exactly this. Sharpness does not change
  what a creature wants, only how reliably it picks it, so the personality rule can be
  worded to allow it.
- Have the brain report how likely its pick was, and flag unlikely picks as out of
  character. "Uncharacteristically, the fearless Bran turned and ran" is a story beat
  rather than a confusing line.

### R6 — Renown should be derived, not accumulated

Fame and guild renown accumulate forever (history "only accumulates",
[bonds-history.md](../design/creature/bonds-history.md)), and fame draws better
contracts (B19, [quests.md](../design/quests.md)). That is a rich-get-richer loop: the
famous get the best contracts, which make them more famous, while everyone else stays
low-rank. "The strongest adventurer is F-rank" is a good story once, not as the normal
state of most of the roster. At guild level, monotonic renown is half of R1.

**Recommendation.** Keep the deeds ledger monotonic, but derive renown from it with
recency weighting ("what have you done lately"). It follows the model's own rule,
never store what can be derived, and lets a hero or a guild fade, come back, and pass
fame around.

### R7 — Feedback loops the design does not yet watch

- **Survival selects personality.** Personality decides who takes risky contracts and
  who flees, death removes adventurers, and recruits come from the species average. So
  the veterans' personality mix drifts by selection even though each personality is
  fixed: a guild of survivors may become a guild of cowards. That can be a feature (a
  guild culture) or a slow homogeniser; decide which, and make it visible (B30).
- **Bonds saturate.** Bonds never decay and move with every shared event, so pairs who
  quest together for years pin at +100 or −100, where they stop saying anything.
  Diminishing returns near the extremes, as skills have toward 100, keep the no-decay
  stance without saturation.
- **Character arcs need drift, and drift can converge.** With personality fixed, a
  character changes only through bonds and condition; the declared drift seam
  ([personality.md](../design/creature/personality.md)) is what makes arcs possible. If
  drift follows outcomes only (bravery grows with victories), successful veterans all
  converge on the same profile. Drive it with events of both signs (betrayal, trauma,
  a rescue) so it diversifies.

### R8 — Death leaves no room for anyone to act

At 0 HP a creature dies on the spot ([condition.md](../design/creature/condition.md)).
Altruism owns "who to heal or protect, vs saving yourself", and bonds feed "protect or
heal a friend first", so creatures can act while an ally is still standing. At 0 HP
the story stops on the spot: there is no rescue and no carrying the fallen home, and
the moment richest in story offers nobody a choice.

**Recommendation.** A downed state between alive and dead: at 0 HP a creature falls,
and dies only after a delay or further harm unless someone stabilises or carries it.
That is a choice weighed by Altruism, Bravery and the bond, at a real cost to the
rescuer. Its outcomes feed everything downstream: lasting injuries, a bond swing
("saved by her rival"), a deed. Death stays permanent; it becomes something the others
can act on.

### R9 — Monsters: persistent or disposable?

Monsters share the creature model so that, for instance, a cowardly monster can flee
([creature-model.md](../design/creature-model.md)). The vision implies that some
monsters live in the world ([quests.md](../design/quests.md): "a bounty is posted
because a monster is prowling a region"; the "named foes" of
[items.md](../design/items.md)). No doc states the persistence policy: which monsters
outlive their encounter, and how one becomes a named foe. Empty layers cost nothing, so
the issue is not storage. Without a policy, the layers that grow over a life (skills,
bonds, history) never matter on a monster; and if every monster persisted, they would
need a whole ecology.

**Recommendation.** Two tiers. Rank-and-file monsters are spawned per encounter from
species and archetype tables and discarded. A monster that kills an adventurer, or
survives a fight, is promoted to a *notable*: named, persistent, with its own history
and renown. It becomes the origin of a bounty that grows out of the world
([quests.md](../design/quests.md)); its victims' friends are the likeliest volunteers;
its death is where items.md's named foes drop their uniques (R16). This is where the one-model rule
pays off, and it gives the storyteller (R1) its most personal instrument.

## Quests & combat

### R10 — The expedition is undesigned, and it is the hub

[quests.md](../design/quests.md) designs where quests come from;
[combat.md](../design/combat.md) designs the fight. Nothing designs what happens between
leaving and coming home, yet most of the creature model waits on it:

- the profession skills (Herbalism, Lockpicking, Stealth, Searching, Insight) and the
  Roll and Gate read modes ([skills.md](../design/creature/skills.md)) need checks to
  read them;
- the central bonds example, "I took the hit ← the trap sprang ← the Rogue failed the
  check" ([bonds-history.md](../design/creature/bonds-history.md)), is an expedition
  event;
- pushing deeper or retreating (B22) is an expedition decision;
- Stamina's reader waits on the activity systems
  ([condition.md](../design/creature/condition.md));
- the quest kinds (dungeon, escort, gather, bounty, retrieve) only differ if their
  stages differ.

**Recommendation.** Design the expedition as a sequence of stages generated from the
quest kind and location (travel, hazards, checks, fights, finds, decisions to press on
or turn back), each emitting events shaped `{ cause, actor, affected, stakes }`. It
deserves its own design doc in the Quests axis, written before skills or bonds are
built, since both read its events.

### R11 — Autonomous parties need a formation protocol

The design moves party choice from the guild to the adventurers ([quests.md](../design/quests.md):
"one day personalities and relationships will decide who volunteers") and lists the
inputs: Bravery for taking a quest above one's weight, Sociability for solo or group,
bonds for friends and rivals, archetype roles. It does not say how independent agents
end up together in one party with a workable mix. Each picking a quest alone gives
parties of strangers with no healer; the guild assigning contradicts volunteering. And
the "party need" that archetype choice scores has no referent if a party lasts one
quest.

**Recommendation.** A founder-and-invitation protocol: an adventurer who wants a
contract (Diligence, Curiosity, Bravery) founds a party, invites by role need and
bonds, and each invitee accepts or declines by its own scores. Parties that do well
together persist as *companies* with a name and a shared history. Companies give
"party need" a meaning, give bonds a home, and give the watcher a unit to follow (R3).

### R12 — Decide whether position is mechanics or spectacle

The combat north star includes positioning on a grid ([combat.md](../design/combat.md)).
In an autonomous sim most fights are never watched. What produces stories is the
individual action: who struck whom, who shielded whom, who fled, and why. Positioning
mostly produces spectacle, at a high cost: a grid and pathing for every fight of
100–200 adventurers, and abilities authored with spatial rules for every archetype.

**Recommendation.** Make the fight an action-level simulation (actors, targets,
abilities, statuses, reasons) without space, and have the battle viewer (B32) animate
its action log with cosmetic positions. Add spatial rules only where a
story-producing decision needs them (stepping between an ally and a monster). The
viewer then animates a log rather than re-running a fight, which also suits R4.

## Economy & items

### R13 — Gold is created forever and never destroyed

Quest rewards create gold from nothing. The design names sinks for adventurers'
wallets, namely upkeep ("room, board, repairs", [economy.md](../design/economy.md))
and forge enhancement as "a gold sink" ([items.md](../design/items.md)), but not where
that gold goes. Under "money stays in the world" (economy.md: gold "flows round and
round instead of draining out"), the receiver is the guild. That is inferred, since no
doc names another; facility costs, if any, have no named destination either. Then
nothing removes gold from the world at all, and the total grows
with every quest, forever. Once worth comes from supply and demand, more gold chasing
the same goods means prices inflate without end, upkeep stops biting, and the treasury
balloons. What is missing is a designed balance between where gold comes from and
where it goes.

**Recommendation.** Make the outside world a participant in the money loop. Facility
construction and upkeep, materials bought from outside merchants, and dues to a faction
take gold out; quest rewards come from the finite budgets of the regions or factions
that post them, which also ties quests to the world. "Money stays in the world" becomes
"money flows through the world", with both ends designed and sized against each other.

### R14 — Items enter forever and never leave

Loot drops on every success, gear returns to the shelf when its owner dies, and the
forge (B24) adds crafted items; nothing removes any. [decisions.md](../decisions.md)
forbids a cap or a refused sale because items would vanish and break provenance, and
[economy.md](../design/economy.md) expects a priced market to clear the shelf. A price
removes nothing: once everyone is equipped, the surplus has no buyer at any price, and
the stock grows forever. economy.md names "repairs" as an upkeep cost, so wear is
implied, but no doc designs it.

**Recommendation.** Read the rule as "no unexplained vanishing" rather than "no
vanishing", and give items exits that are events with causes:

- wear down to breakage, with repairs as the upkeep economy.md already names;
- salvage at the forge into materials, closing the loop from loot to materials to
  crafting;
- gear lost where its bearer fell, which later becomes the objective of a "retrieve"
  quest: a sink, a provenance chain and a story in one.

### R15 — Scarcity cannot price near-unique items

[items.md](../design/items.md) wants an avalanche of distinct items ("two adventurers
almost never carry the same thing") and worth that comes from scarcity. Scarcity needs
a count of interchangeable goods; when nearly every item is the only one of its kind,
every item is maximally scarce, unless something defines which items count as "the
same", and nothing does. And with the guild as the only buyer and seller, "the market"
is just the guild's pricing rule.

**Recommendation.** Value from the demand side: an item is worth what it adds to the
adventurers who could use it (the best upgrade it offers any potential buyer, computed
through the derive seam), discounted by how many shelf items offer a similar gain. That
is computable, emerges from the roster, works for one-of-a-kind combinations, and turns
items.md's "demand is heterogeneous" directly into prices. A second trading agent later
(rival guilds, towns on the map) lets prices differ by place.

### R16 — Uniques run out, and their afterlife is unwritten

[items.md](../design/items.md) plans authored uniques that each drop once, ever, with
named foes as the source of specific ones, and lists "a unique's afterlife" as a
direction (also reserved in [bonds-history.md](../design/creature/bonds-history.md)).
Two gaps remain. Over a long run the authored pool empties, and later eras get no new
landmarks. And the afterlife is undesigned: items.md points it toward "fame and guild
history", but the only written fate for a fallen bearer's gear is the general rule that
it returns to the guild stores ([economy.md](../design/economy.md)), which would put
*The Bear's Fang* second-hand among hundreds of plain items.

**Recommendation.**

- Let uniques also be born from history: an ordinary item that takes part in a notable
  deed (slays a notable monster, R9, or is carried through a famous career) earns a
  name and its story. Uniques then never run out, and each one is a story. It needs
  per-item history, the point [decisions.md](../decisions.md) names for items to become
  entities.
- Design the afterlife so uniques never reach the shelf: a bonded ally inherits them,
  the guild hall keeps them as legacy, or they are lost where the bearer fell (R14) and
  become a quest.

## Smaller points

- **R17 — Luck breaks the attribute rule.** [attributes.md](../design/creature/attributes.md)
  says no two attributes share a reader, yet Luck tilts hit and crit (Perception's),
  dodge (Dexterity's) and recruit rolls (Charisma's recruiting). Either declare Luck the
  one exempt global tilt, or narrow it to rolls no other attribute owns (loot quality,
  rare events). A tilt on every roll is also the stat every power-based choice favours.
- **R18 — Keep sex pure flavour.** [personality.md](../design/creature/personality.md)
  reserves a mild sex bias on the personality roll, and
  [identity.md](../design/creature/identity.md) asks whether any bias is worth
  modelling. Recommend no: no decision needs it, and in a chronicle that explains
  choices by personality, a sex-linked lean risks reading as a stereotype.
- **R19 — Rarity reads as colour.** [items.md](../design/items.md) names five bands
  but specifies their readout as colour (grey, green, blue, purple, gold). Grey/green
  and blue/purple are the pairs red-green colour weakness confuses; show the band's
  name or a mark with the colour.
- **R20 — History needs a forgetting rule.** [bonds-history.md](../design/creature/bonds-history.md)
  already turns a dead creature's history into an epitaph; the bond graph and the
  causal chains have no such rule. In a world that runs for weeks with generational
  turnover, save size and the browsable past grow without bound. Since appraisal
  happens when an event occurs, a causal chain can be dropped at the end of its episode
  (a quest), a dead creature's bonds can close with its epitaph, and only legends (B26)
  are kept verbatim.

## Consequences for the order of work

- **New axes for the catalog:** World pressure (R1) and Observability & stories (R3);
  the guildmaster (R2) inside Guild & facilities.
- **Designed before they are built on:**
  - the expedition (R10) and party formation (R11), before skills, personality-driven
    questing or bonds, since they produce the events those systems read;
  - the tick unit (R4), before aging or deeper combat;
  - the money and item loops (R13, R14), before cost of living, the priced market or
    the forge;
  - the story ranking (R3), alongside bonds, which multiply the chronicle's volume.

## Open decisions

- A storyteller-style pacing force, and how far it may steer (R1).
- A guildmaster agent for the guild's decisions (R2).
- The tick unit and the real-time length of a generation (R4).
- Renown derived with recency instead of accumulated (R6).
- A downed state before death, which changes condition.md's "0 HP → permanent death"
  (R8).
- Monsters: disposable, persistent, or two tiers (R9).
- Fight positions: mechanics or cosmetic (R12).
- "No unexplained vanishing" in place of "no vanishing" for items (R14), which changes
  a [decisions.md](../decisions.md) entry.
- Demand-side valuation in place of scarcity for item worth (R15).
- Uniques born from deeds, and where a unique goes when its bearer falls (R16).
