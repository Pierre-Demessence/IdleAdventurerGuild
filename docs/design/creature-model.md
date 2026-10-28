# Creature model

The shared substrate under every creature in the world — adventurers and monsters
alike. It is the single spine that other systems read from: combat, quest choice,
partying, buying. This is design intent: it describes the *shape* of a creature's
data — the kinds of things it carries — most of which is not built yet.

## Why it exists

A guild sim lives or dies on the roster *telling stories*, and stories come from
creatures making their own choices. So the foundation is not "combat numbers" — it
is the creature itself. Combat is only one of several systems that read a creature;
quest selection, who-parties-with-whom, and save-vs-spend read the same data.
Designing the creature first, and combat as one of its consumers, is what keeps the
whole game coherent.

## One model for every creature

Adventurers and monsters share **one** model. A monster is not a separate type — it
is a creature with different values, and with some categories left empty until a
system needs them. This is cheap now and unlocks emergent behaviour later: a
cowardly monster carrying the same personality axis as an adventurer can flee when
wounded, forcing a chase, with no special-case code. Declaring a category on every
creature costs nothing until a system reads it.

## A note on the word "stats"

"Stats" is overloaded, so this model reserves it for one thing: the **derived
combat numbers** (see below). Everything that *feeds* those numbers gets its own
name — attributes, skills, condition — so we can talk about each without ambiguity.

## The categories

A creature's data splits into layers, each with a different nature. The four
properties that matter are what a layer *is*, how often it *changes*, whether it is
a stored source of truth or *computed* from other layers, and who *reads* it.

| Category | Nature | Volatility | Source of truth? | Primary consumer |
| --- | --- | --- | --- | --- |
| **[Identity](creature/identity.md)** | categorical labels — *what they are* | fixed | stored | tuning/branching + display |
| **[Attributes](creature/attributes.md)** | innate capability (physical + mental) | slow-growing | stored | derived stats + skill checks |
| **[Personality](creature/personality.md)** | dispositions / temperament | ~fixed | stored | the decision brain (weights) |
| **[Skills](creature/skills.md)** | learned proficiencies at activities | grow with use | stored | derived stats in context + decisions |
| **[Condition](creature/condition.md)** | transient state — health, fatigue, morale, injuries | high-churn | stored | both combat and decisions |
| **Derived stats** | the combat-facing numbers | recomputed | computed, not stored | combat |
| **[Bonds & history](creature/bonds-history.md)** | relationships + accumulated record (deeds, XP), with fame read off the deeds | accumulating | stored | partying, fame, leveling — *later* |

Read top to bottom, the stored layers form a **volatility gradient**: fixed
identity, slowly-growing attributes, learned skills, constantly-churning condition.
That gradient is the structure — it says what changes every tick versus once a
life, which is what representation and save/load care about.

Each layer graduates to its own doc under [`creature/`](creature/) as it is
designed in depth, while this doc stays the hub. Designed so far:
[Identity](creature/identity.md), [Attributes](creature/attributes.md),
[Personality](creature/personality.md), [Skills](creature/skills.md),
[Condition](creature/condition.md) — the five stored layers — and
[Bonds & history](creature/bonds-history.md). Every category now has its own doc;
what remains is the **derived-stats** seam, sketched below.

## The distinctions that define the structure

Three orthogonal distinctions cut across the table and are the real "types" of
data.

### Stored vs. derived

Attributes, personality, skills, and condition are **source of truth** — the sim
writes them. The combat stats (attack, defense, speed, and so on) are **derived**:
a pure function of attributes, skills, condition, and gear. They are never stored
as truth; they are recomputed through a seam. This is what lets equipment stay an
opaque bundle of modifiers (see [items.md](items.md)) — gear feeds the derive step,
it never touches stored data.

### Capability vs. disposition vs. state

Three fundamentally different roles, and keeping them apart is what makes behaviour
explainable:

- **Capability** (attributes, skills) — *how good* a creature is at things; feeds
  combat and checks.
- **Disposition** (personality) — *what it wants and how it chooses*; feeds the
  decision brain and never touches raw power.
- **State** (condition) — *how it is right now*; feeds both, because a wounded,
  low-morale creature both fights worse and decides differently.

Separating these is what lets the chronicle say "fled because *cowardly* and
*half-health*, despite being *strong*."

### Interface vs. substrate (optional depth)

Systems read a derived **capability layer**, never a raw substrate beneath it. So
an optional **body/anatomy** layer — bodyparts that produce capacities and take
injuries — can slot *underneath* attributes and condition without any consumer
knowing it exists. The seam is declared now; nothing is built. This is how bodies
stay optional and how depth can grow without rewrites.

## The decision brain

Personality is not read directly by scattered `if` statements — it is the set of
**weights** on a shared decision process: *score the available options by
personality and current condition, then pick weighted-random, and record why.* The
same machinery serves every choice — which quest, which ally, buy or save, flee or
fight, whom to heal — differing only in the menu of options it scores. Designing
the creature first is what maximises this reuse: combat is just another menu the
brain chews on.

## Governing principles

- **Declare the whole taxonomy now; allocate a field only when a system reads it.**
  Naming a category is free; it costs nothing until a consumer exists. This is why
  monsters can "have personality" long before any monster system reads it.
- **One model for all creatures.** Every creature carries the same category set;
  differences are data, not type.
- **Never store what can be derived.** Combat stats are computed through a seam, so
  the stored model stays small and gear stays opaque.

## Where it's headed

The specific members of each category — *which* attributes, *which* personality
axes, *which* skills — are not chosen here. That is the next brainstorm, and it is
deliberately grounded in the systems that will read them: the combat model decides
which capability stats must exist, and the decisions a creature makes decide which
personality axes earn their place. Tuning and the item modifier vocabulary
(see [items.md](items.md)) follow from that pass.
