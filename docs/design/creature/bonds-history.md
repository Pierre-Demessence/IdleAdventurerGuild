# Bonds & history

The record a creature accumulates as it lives — who it has come to love or loathe,
and everything it has done. Bonds & history is the sixth and last category of the
[creature model](../creature-model.md), and the one marked *later*: this doc
declares its **shape** so the rest of the model can point at it, but almost none of
it is built yet.

It is really **two things** the hub bundles under one trait — they only ever grow:

- **Bonds** — the *only relational* data in the model. Every other layer lives
  *inside* one creature; a bond lives *between two*, an edge in a graph.
- **History** — the *only monotonically accumulating* data. This is the sharp line
  against [Condition](condition.md): condition **churns** (a wound heals, morale
  rebounds), history **accumulates** (a slain dragon stays slain, every deed stays on
  the record). Same "changes over time," opposite shape.

Together they are the layer that turns a roster into **stories** — adventurers.md's
"relationships that steer their choices" and "fame earned the hard way," quests.md's
"friendships and rivalries" and "reputation-gated jobs."

## Bonds

### Shape: a signed axis plus a type

A bond reuses the observer-band pattern personality validated — **one number
encoding both direction and magnitude, read out as bands** — plus an orthogonal
label:

- **Valence + strength on one axis**: rivalry (−100) ↔ neutral (0) ↔ friendship
  (+100). One number says both *which way* and *how strong*, read out as bands
  (*Nemesis / Rival / Acquaintance / Friend / Boon-companion*), cutoffs = tuning.
- **A type tag** (peer, mentor, kin, romance-later) — the *kind* of tie, orthogonal
  to its warmth, the way identity splits flavour from tuning-keys.
- **Directional** — each creature holds its *own* view of the other, because
  appraisal (below) is inherently per-observer: A's feeling toward B and B's toward
  A are two half-edges that update independently. They often converge (shared
  experiences appraise alike) but can diverge — *"A admires B, B is indifferent"*
  for free.
- **No decay.** Bonds persist untouched until an event moves them. Decay is a
  chore-mechanic for active social sims (keep messaging your friends); in an idle
  guild sim it would only erode stories for no gain.
- **Lives in a pair-keyed bond store** (a graph), *not* a field on the creature —
  the one piece of creature data that cannot sit inside a creature.

### How a bond changes: two channels

**1. Compatibility baseline (slow).** A gentle pull from how two personalities fit —
and pointedly **not pure similarity**. The pull is **per-axis**: some axes
attract-alike (two aggressives grind toward rivalry), others attract-opposite (a
selfish creature warms to a selfless one who carries it). Which axes reward likeness
versus complementarity is tuning; the structure is "a per-axis compatibility
function," not "closer personalities = friends."

**2. Event appraisal (sharp).** This is the **decision brain run in reverse**. The
brain scores options to *pick an action*; appraisal scores an attributed event to
*emit a bond delta* — same personality weights, same seeded noise:

> `bondΔ(observer → actor) = Σ(observer.axis × event-feature) + seeded noise`

A failed check nudges everyone's bond to the fumbler down; a party wipe pins extra
blame; and whoever the event *landed on* appraises it hardest.

### Attribution is a causal chain, and personality decides how far back you look

Events do not carry flat blame — each event references **a cause** (a prior event),
forming a chain. A creature remembers what happened *to it* and walks back:

> *I took the hit ← the trap sprang ← the Rogue failed the check.*

**Where a creature stops walking is character**, and it reads two personality axes in
their *relational* form:

- A **charitable / calm** creature stops at the impersonal proximate cause — *"bad
  luck, the trap got me"* — and blames no one.
- A **vindictive / aggressive** creature traces to the root actor — *"the Rogue did
  this to me."*

So **Aggression** — its social-friction face — governs how far up the chain (and how
hard) blame flows, and **Altruism** the charity that stops it early. No new axis:
the same dispositions, read in the relational domain, now controlling *reach* as
well as *intensity*.

### Importance is emergent, not tagged

Because blame flows along the chain, an event's weight comes from **what it caused
downstream**, not from a fixed "important vs optional" label. The Rogue's *nominally
optional* fumble that sprang the trap that nearly killed an ally is heavy — it
inherits the near-death it led to. An optional chest that harms no one stays
weightless. So an action that *becomes* important in context is handled
automatically, and there are **no important/optional buckets** — the causal chain is
the importance system. Each event carries only a **stakes/severity** magnitude (the
size of its direct effect); consequence propagates the rest.

Quest success or failure is just a **terminal high-stakes event** appraised at the
end. A simple first cut — sum each adventurer's successes and failures over the
quest and appraise the totals — generalises into the same event+stakes model without
rework.

### What appraisal needs, and how it deepens

The only requirement on the event system is that events carry
`{ cause, actor, affected, stakes }`, and appraisal reads
[Condition](condition.md) events too ("A got hurt" = A took damage / an Injury).
Implementation can **start flat** (blame the proximate actor) and **deepen** to full
chain-walking when bonds come online — declare-then-allocate, same as everywhere.

### What bonds feed

Party formation (prefer friends, avoid rivals — joining Sociability at that
decision; a leader also weighs each member's wish by its bond, see
[parties.md](../parties.md)), **Morale** (a bonded ally falling is an event that
*depletes* the Morale pool, which may then proc a Despair status via its floor — see
[condition.md](condition.md)), in-fight priority (protect or heal a friend first —
Altruism × bond strength), and the chronicle.

## History

A per-creature accumulating ledger, three members — declared now, only the first
wired:

- **XP / level** — already built (the `progress` component). The record that
  *drives* capability growth (attribute, skill, and archetype leveling). The one
  mechanical reader live today.
- **Fame / renown** — **read off the deeds, never stored**: recent deeds count, old
  ones fade and failed contracts subtract, so fame is what a creature has done lately
  ([renown.md](../renown.md)). Three readers of one record: an adventurer's own
  fame, its company's, and the **guild-level** renown — the guild "earning the
  reputation to be trusted" with tougher contracts, since its rank caps the board.
  An adventurer's own rank decides how far above it the guild lets its party reach
  ([parties.md](../parties.md)).
- **Deeds / record** — a log of notable events: bosses slain, quests completed and
  failed, unique items found (ties to items.md's *unique-item afterlife-on-death*),
  kill counts. Mostly story/observer-facing, and it *feeds* fame. Each deed remembers
  who witnessed it, which is how adventurers judge each other
  ([parties.md](../parties.md)).

### Guild rank, and why rank ≠ power

Guild renown, and each adventurer's own fame, read out as **ranks — F, E, D, C, B,
A, S, SS, SSS** — bands over the underlying number, cutoffs = tuning. The important
structural fact: **rank measures renown, not strength.** A creature's *innate power*
is attributes × skills (gear and statuses add on top in the derive seam); its *rank*
is fame and deeds; nothing forces them to correlate. An adventurer who
trains monstrously hard but only ever runs starter contracts stays F-rank and
terrifying — *"the strongest adventurer is F-rank"* falls out for free. Keeping the
two axes independent is what makes that story possible.

### Legacy — history outlives the creature

History is the one layer that **survives death**. On a creature's fall it becomes an
epitaph, a named unique's afterlife (items.md), and — far later — lineage, hanging
off the stored birth-date from [identity.md](identity.md). Declared as a seam,
unwired.

## Bonds & history and determinism

Appraisal's noise and any renown/deed rolls draw from the single seeded RNG, never
`Math.random()`, so friendships, feuds, and fame replay identically from a seed and
surface in the chronicle. Because this layer only accumulates, save/load must persist
all of it — the full bond graph and every creature's ledger.

## Design decisions

- **Two things, one trait** — Bonds (relational) and History (per-creature) share
  only that they accumulate; both are declared now, mostly wired later.
- **A bond is a −100…+100 axis (direction + magnitude) + an orthogonal type tag**,
  banded for the observer, **directional** (per-observer half-edges), and it **never
  decays**.
- **Bonds change by two channels** — a per-axis compatibility baseline (some
  attract-alike, some attract-opposite) and event **appraisal** (the decision brain
  in reverse).
- **Appraisal walks a causal chain**, and personality sets how far — **Aggression**
  traces blame to the root actor, **Altruism** stops early with charity. No new
  axes.
- **Importance is emergent** — an event's weight is inherited from its downstream
  consequences via the chain; there are no important/optional buckets, only a stakes
  magnitude per event.
- **Bonds live in a pair-keyed graph**, not on the creature.
- **History is XP/level + Fame + Deeds**, with guild renown and each adventurer's
  fame read off recent deeds, fading with time and falling with failed contracts,
  banded into F→SSS ranks and **rank decoupled from power**, and a legacy seam that
  outlives death.

## Open questions

- If playtest makes appraisal feel flat, add a dedicated **Forgiveness / grudge**
  personality axis — deferred deliberately (the seven are frozen) rather than added
  on a hunch.
- Exactly which axes attract-alike versus attract-opposite in the compatibility
  baseline — tuning that waits on the bond system being read.
- How far blame **attenuates per hop** along the causal chain, beyond the
  personality-driven stopping point.
- The concrete **event model** (`{ cause, actor, affected, stakes }`) and whether
  the chain is a strict list or a DAG (one effect, several causes).
