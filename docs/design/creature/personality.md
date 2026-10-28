# Personality

The dispositions that decide *how a creature chooses* — what it wants, what it
fears, what it reaches for. Personality is the third layer of the [creature
model](../creature-model.md), and it is the one layer that never touches raw
power: it feeds the **decision brain**, not the combat maths.

Where [Attributes](attributes.md) were grounded in the combat model — *every
attribute must have a combat or check reader* — Personality is grounded in the
**menu of choices** a creature makes. An axis earns its place only if it tilts a
real decision; a trait no decision reads is a dump trait, exactly what the sibling
rule forbade for attributes.

## The boundary that keeps this layer clean

The whole point of this layer is one distinction, drawn straight from the creature
model: **capability versus disposition.**

- **Capability** (attributes, skills) — *how good* a creature is. Feeds combat and
  checks. Higher is strictly better.
- **Disposition** (personality) — *what a creature wants and how it chooses*. Feeds
  the decision brain. There is no "better" — brave is not superior to cowardly, it
  just chooses differently.

This is why the close pairs from the attribute layer do **not** collide with
personality — they live on opposite sides of the boundary:

- **Willpower** is the *capability* to resist a fear effect; **Bravery** is the
  *disposition* to flee one. A creature can have iron Willpower and still be a
  coward who runs — it *could* hold, it just doesn't want to.
- **Charisma** is the *capability* to persuade or lead; **Sociability** and
  **Greed** are the *dispositions* about seeking company and keeping gold. A
  charming loner is perfectly coherent.

Capability answers *can you?*; disposition answers *will you?* Keeping them apart
is what lets the chronicle say "fled because **cowardly** and **half-health**,
despite being **strong**."

## The seven

Each axis is **bipolar** — a single number from **0 to 100**, with **50 neutral**
— named by its two poles. Each *owns* at least one decision, and no two own the
same one, so none is redundant.

| Axis | Poles (low ↔ high) | Decision it owns | Also leans |
| --- | --- | --- | --- |
| **Bravery** | cowardly ↔ brave | flee-or-fight, and taking a quest above your weight | — |
| **Aggression** | calm ↔ aggressive | who to attack / how hard to press a fight | damage / tank archetype; bond appraisal (blame) |
| **Altruism** | selfish ↔ selfless | who to heal or protect, vs saving yourself | healer / support archetype; bond appraisal (charity) |
| **Greed** | generous ↔ greedy | buy or save, hoard, how loot is shared, how much pay draws you | haggling drive |
| **Sociability** | solitary ↔ sociable | solo or group, who to party with | recruiting, future bonds |
| **Diligence** | easygoing ↔ driven | train vs rest, how hard to chase work and fame | gear upkeep, saving discipline |
| **Curiosity** | set-in-ways ↔ curious | quest variety; specialise vs branch out | multiclass breadth |

Read the "leans" column and you have the personality half of the **multiclass**
seam from [identity.md](identity.md): which archetype a level goes into is scored
by personality fit — an altruistic creature leans healer, an aggressive one leans
damage — then picked weighted-random, which is what stops every kind soul becoming
a cleric.

## The separations that make all seven earn their keep

Same discipline as the attribute layer, where "Dexterity dodges, Perception aims"
kept two close attributes apart. The dangerous overlaps here, pulled apart:

- **Bravery risks; Aggression attacks.** Bravery decides whether to face danger at
  all — flee or fight, take the reckless job or pass. Aggression decides, *once
  committed*, how hard you press and whom you go for. One is *engage or not*, the
  other is *how*. A brave, calm tank walks into the fight and defends; a cowardly,
  aggressive skirmisher avoids fights but fights dirty when cornered.
- **Altruism spends effort; Greed spends gold.** Both sound "generous," so they
  must own different currencies. Altruism risks *yourself* for an ally — a heal, a
  body between the monster and the wounded. Greed is about *coin* — share the loot
  or hoard it, buy an upgrade or sit on the money. A selfless miser dives in to
  save you and still won't lend you a gold piece.
- **Sociability seeks company; Altruism seeks others' good.** A sociable creature
  wants people *around*; an altruistic one wants people *well*. A sociable-but-
  selfish adventurer happily parties up and then lets you bleed.
- **Diligence is amount; Curiosity is flavour.** Diligence is *how much* you work —
  train hard or laze. Curiosity is *what kind* of work — the same safe dungeon
  again, or something new. One dial is effort, the other is variety.
- **Four axes read the quest board, cleanly split.** Taking a contract is scored on
  *risk* (Bravery — is it above my weight?), *variety* (Curiosity — have I done this
  kind before?), *effort* (Diligence — am I chasing work at all?) and *gold* (Greed —
  what does it pay?). Four questions, four axes, no shared reader.

## The decision brain

Personality is never read by scattered `if` statements. Every axis is a **weight**
on one shared process, the same machinery already chosen for multiclass selection:

> Score each available option by `Σ(axis × situational weight) + need terms +
> seeded noise`, then pick **weighted-random** — not the highest score — and record
> the winning reason.

- **Weighted-random, not best-fit.** Sampling instead of maximising is what spreads
  the roster: two equally cowardly adventurers won't both always flee, and healers
  don't clump. This is the same anti-clumping rule the archetype seam relies on.
- **Situational weight is where condition enters.** A low-Bravery creature at full
  health may still fight; the *same* creature at half health flees, because
  [Condition](../creature-model.md) scales the Bravery term. Disposition and state
  combine — raw **capability sits out of disposition choices entirely**: how strong
  you are doesn't sway whether you flee, only whether you win.
- **Archetype-on-level-up is the one menu that also reads capability.** Choosing
  which archetype to level scores *fit* across the **whole personality vector** —
  no single axis owns it — plus attributes and party need, per
  [identity.md](identity.md). It is the exception that proves the rule: every
  *disposition* choice is personality-and-state only.
- **The reason is a first-class output.** The brain emits *why* it chose, and the
  chronicle prints it. A choice with no legible reason is a bug in this layer.

## Scale, distribution, and observability

- **Scale.** Integer **0–100**, **50 = neutral**, drawn from the *same per-species
  bell-curve sampler* the attribute layer uses — no new machine. Species medians
  lean the roll (a goblin sits low on Bravery and high on Greed for free), and Sex
  applies the mild bias [identity.md](identity.md) already reserved.
- **Named bands are observer-only.** Like item **rarity**, the number is the source
  of truth and the label is flavour for the human — Bravery might read *Craven /
  Cowardly / Timid / Steady / Bold / Brave / Fearless*. The band **cutoffs are
  later tuning**, not structure, and the sim ignores the labels entirely.
- **Growth: none, for now.** Personality is **fixed** — rolled once at creation,
  sitting in the low-volatility band beside Identity. A **drift seam** is declared
  but unwired: a life *could* harden a betrayed adventurer callous, or bravery
  *could* grow with victories — later, off the same stored number, no rework. No
  drift code exists now.

## Cross-check against the Big Five

The seven were derived from decisions, not from psychology — but they map cleanly
onto the **OCEAN / Big Five** model, which is a useful *audit*: if a decision-first
set happens to span an established personality model, that is evidence of **no
accidental gap and no accidental duplicate** — the orthogonality rule restated from
the outside.

| Our axis | Big Five factor |
| --- | --- |
| Sociability | Extraversion |
| Diligence | Conscientiousness |
| Curiosity | Openness |
| Bravery | (low) Neuroticism |
| Altruism + Aggression | Agreeableness (split in two) |
| **Greed** | *no Big Five home — a deliberate game-specific axis* |

Big Five is used **only** as this cross-check, never as the spine. Anchoring to it
as the source of truth would tempt us to keep a factor with no decision reader —
the dump trait the whole layer is built to avoid — and force names ("Neuroticism")
that would wreck the chronicle's plain-language flavour. Decision-first naming,
psychology as a sanity check.

## Personality and determinism

The roll and every decision draw from the single seeded RNG — the sim's core
invariant. The scoring noise that makes weighted-random *feel* alive is seeded
noise, never `Math.random()`, so a cowardly adventurer's lucky moment of courage
replays identically from a seed, and shows up in the chronicle rather than being an
invisible fudge.

## Design decisions

- **Seven bipolar axes** — Bravery, Aggression, Altruism, Greed, Sociability,
  Diligence, Curiosity — each a 0–100 number named by its poles.
- **Every axis owns a decision, and none share one** — the disposition-side twin of
  the attribute layer's anti-dump-stat rule.
- **Personality is disposition, never capability** — it weights choices in the
  decision brain and never touches raw combat power. Willpower ≠ Bravery; Charisma ≠
  Sociability/Greed.
- **The brain scores then picks weighted-random, and records why** — the same
  machinery as multiclass selection, which is what de-clumps the roster.
- **Rolled on a per-species bell curve, with a mild sex bias, and fixed for now** —
  reusing the attribute sampler, with a declared-but-unwired drift seam.
- **Named bands are observer-only** — the number is truth, labels are flavour,
  cutoffs are later tuning, exactly like item rarity.
- **Big Five is a cross-check, not the spine.**

## Open questions

- Does **Archetype** lean the personality roll (a warrior slightly braver), or only
  Species and Sex — given that personality is what *drives* archetype choice under
  multiclassing, leaning it back risks a circular feedback.
- Are the axes fully independent at roll time, or lightly correlated (brave *and*
  aggressive tending together), which is more lifelike but muddies orthogonality.
- The exact band cutoffs and pole names per axis — waits until the decision brain
  reads them and we can tune by feel.
- Whether **Greed** and **Diligence** should also gate the future cost-of-living
  pressure (a lazy spendthrift falling into debt), or stay out of it for now.
