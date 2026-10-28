# Identity

The fixed, categorical labels that say *what a creature is*. Identity is the first
layer of the [creature model](../creature-model.md) and the least volatile: it is
rolled once at creation and, for now, never changes.

Its structural job is unlike the other layers. A couple of these labels are pure
flavour, but the rest are **tuning keys** — they do not act on their own, they
*reshape how the later layers roll and behave*. Getting that split right is the
whole content of this layer.

## The members

| Member | Role | Flavour or tuning key |
| --- | --- | --- |
| **Name** | display / story | pure flavour — no mechanics |
| **Species** | *what* it is — human, goblin, dragon… | **tuning key** |
| **Archetype** | *what it does* — the unified class / monster-role | **tuning key** |
| **Sex** | display + a mild bias | mostly flavour |
| **Birth date** | when it was born | the seed for *derived* age |

## Tuning keys vs. flavour

A **flavour** field is read only by the observer — a name or a sex changes what a
human sees, not what the sim does. A **tuning key** is read by the *generators* of
the other layers: it shifts the odds and leanings of attributes, personality, and
skills before they are rolled. Species and archetype are tuning keys; name and sex
are flavour. Keeping the two kinds apart is what lets us add a new species as a
small table of leanings rather than a new code path.

### Species

Species is *what a creature is* — human for most adventurers, goblin or dragon for
monsters. It is the primary tuning key:

- It sets the per-species **medians and caps** the later layers roll within (a
  dragon's strength median sits far above a goblin's).
- It carries the **body plan** later, when the optional anatomy substrate exists.
- For monsters it feeds **loot provenance** later — what a kind of foe tends to
  drop (see [items.md](../items.md)).

Species applies to every creature, adventurer and monster alike — it is the field
that makes the unified model pay off.

### Archetype

Archetype is *what a creature does*, and it **unifies the adventurer's class with
the monster's role** — a warrior or mage and a brute or caster play the exact same
structural part. An archetype:

- **leans** the attribute roll (a warrior toward physical, a mage toward mental),
- **grants** skills and, later, active abilities the combat layer consumes,
- **sets** the combat role (tank, damage, heal, support).

**Today it is a single, fixed archetype.** But the field is designed as a seam that
widens later: once multiclassing exists, archetype becomes a **multiset — a set of
archetypes, each with its own level** (the level counts live in the progression
layer, not here). That single change is what carries a lot of the long-term vision:

- **Per-level choice.** Each level, a creature spends the level in *one* archetype
  (the D&D model). Class levels cap low (~10–20), so there is no level-100 single
  class — a creature is a *blend*, plus skills that are not classes at all (a
  level-2 rogue can still be a superb herbalist). Small numbers, deep characters.
- **Personality-driven, anti-clumping selection.** Which archetype a level goes
  into is chosen by the shared decision brain: score each archetype by *fit*
  (personality + attributes + party need + noise) and pick **weighted-random**, not
  best-fit. Sampling instead of maximising is what stops every empathetic
  adventurer from becoming a healer. Party need is the roles missing from the
  creature's company ([parties.md](../parties.md)).
- **Active abilities** belong to the combat layer, seeded by archetype — they land
  with the combat pass, not here.

None of that is built now; the point is that the Identity field holds *an*
archetype in a way that can become *a set of levelled archetypes* without a
rewrite.

### Sex

Sex is mostly flavour: it changes display and, optionally, applies a mild bias to
the personality roll, and it feeds relationships far later. It is not a tuning key
in the strong sense — no capability hangs off it.

### Birth date, and why age is derived

A creature stores its **birth date** (in practice a birth tick), rolled to a
plausible spread at creation. It never changes — which is exactly why it sits in
this fixed layer. **Age is not stored; it is derived** as `current date − birth
date`, read on demand like a combat stat. The only prerequisite is a world clock,
which is free — it is a function of the tick count the sim already keeps.

Age is cosmetic for now and nothing dies of it. But because the stored fact is a
fixed birth date, the far-future weight — aging, retirement, death, lineage — hangs
off the same field with no rework.

## Design decisions

- **Class and monster-role are one concept: archetype.** One structural part, one
  code path, honouring the one-model-for-all-creatures rule.
- **Archetype is single and fixed for now**, but shaped as a seam that widens to a
  multiset of levelled archetypes for later multiclassing.
- **Species and archetype are tuning keys; name and sex are flavour.** Tuning keys
  reshape the later layers' rolls; flavour is observer-only.
- **Birth date is stored (fixed); age is derived.** No mutable age field.

## Where it's headed

- **Multiclassing** — archetype becomes a set of levelled archetypes, chosen per
  level by the decision brain (weighted by personality, with variance to spread the
  roster).
- **Active abilities** per archetype, consumed by the combat layer.
- **Aging** — age drives retirement and, in the far future, death and lineage, all
  off the stored birth date.

## Open questions

- Can archetype change at all before full multiclassing (a one-time respec), or is
  it strictly fixed until then?
- Is sex binary, and does it carry any bias worth modelling now, or is it pure
  flavour until relationships exist?
- Do names come from per-species pools (so a goblin reads differently from a human)?
