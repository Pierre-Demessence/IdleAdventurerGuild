# Skills

The learned proficiencies a creature builds up through doing — narrow, many, and
earned. Skills are the fourth layer of the [creature model](../creature-model.md),
and the one layer with a foot in **both** camps: the hub lists their reader as
*"derived stats in context **+** decisions."*

Where [Attributes](attributes.md) were grounded in combat and
[Personality](personality.md) in the decision brain, Skills answer to **both** at
once — a skill is the specific multiplier inside a combat number *and* the thing a
skill-check rolls against. That dual reader is the character of this layer.

## The boundary (already drawn)

Attributes.md pinned the three-way split, so we don't re-litigate it:

> *broad, innate, few* = **attribute** · *narrow, learned, many* = **skill** ·
> *computed, combat-facing* = **derived stat**. "If it names a specific activity it
> is a skill."

And [identity.md](identity.md) already decided skills are **not classes**: "a
level-2 rogue can still be a superb herbalist." Class levels cap low; skills do not.
Skills are the **cross-cutting layer** that makes two same-class characters
distinct — the real payoff of the low class-level cap.

## A skill is just a value

The whole skill layer stores **one thing per skill: a 0–100 learned value.** That is
all a skill *is*. It carries no attribute, no formula, no behaviour.

This matters because attributes.md says a sword's damage is `Strength × Blades ×
gear` — but that multiplication is the **derive seam's** job, a *consumer*, not part
of the Blades skill. Blades is just "how trained you are, 0–100." When combat needs
your sword damage, *it* reaches for your Strength (raw muscle), your Blades
(technique), and your gear, and combines them. The skill never "knows" about
Strength.

Plain example: a strong brute with Blades 0 still hits hard-ish (muscle, no
technique); a trained duelist with Blades 100 but weak arms has lovely form and no
power; best is strong *and* trained. **Two separate inputs the consumer combines** —
the skill is not carrying the attribute around.

So a skill has **no stored attribute**. There is a *conventional* pairing (Blades↔
Strength, Evocation↔Intelligence) that the combat config uses, listed below for
coherence — but it lives in the consumer, not on the skill. This is the
model's "skills are just values, consumers decide" rule applied honestly.

## The registry

Unlike the fixed nine attributes, skills are "many" — so they live in an
**open-ended data table**, not an enumerated constant. Each row is
`{ id, category, conventional attribute }`; a new weapon family or profession is a
new row, not new code. Per declare-then-allocate, the taxonomy is named now and a
skill is wired only when a reader for it exists.

| Category | Members (illustrative) | Conventional attribute | Reader |
| --- | --- | --- | --- |
| **Weapon families** | Blades, Blunt, Ranged, Unarmed | STR (DEX for Ranged/finesse) | combat (M), in context |
| **Magic schools** | Evocation, Healing (more later) | INT (arcane) / WIS (divine) | combat (M) |
| **Professions** | Herbalism, Lockpicking, Stealth, Haggling, Medicine, Crafting, Searching, Insight | INT / WIS / DEX / CHA / PER | checks (R, G, M) |

This registry is shared **skill-definition config**, not creature state — the
`conventional attribute` column is a consumer-side default kept here for reference,
which is why it does not contradict "a skill carries no attribute": a *creature*
still stores nothing but the bare 0–100 value per skill.

Weapon families are **per-family**, not per-weapon — Blades covers every blade — so
they are intended to map onto the item base-type **tags** from
[items.md](../items.md) (only `bladed` exists there today) without exploding. The
first combat pass wires one weapon family and one magic school; the rest stay
declared-but-unwired rows.

**Context.** A combat skill only feeds the derive seam *in its context* — Blades
applies only with a blade equipped, which the seam reads off the item's tags. That
is the "derived stats **in context**" phrase made literal.

## The three ways a consumer may read a skill

A bare value is only safe if the ways of reading it are a **closed set** — otherwise
every system invents its own, and we get fifty bespoke skill formulas. So a consumer
**must** read a skill through one of exactly three modes, or a documented
composition of them. Nothing else is allowed.

| Mode | Question it answers | Shape | Determinism | Example |
| --- | --- | --- | --- | --- |
| **M — Modifier** | *how well?* | value → factor (≈×0.5 at 0 … ×2.0 at 100) | deterministic | attack/spell power, herb yield, haggle price, heal size, recovery speed, craft quality |
| **R — Roll** | *does this attempt succeed?* | seeded `roll(1..value) ≥ difficulty` | seeded RNG | pick a lock, dodge an ambush, spot hidden loot |
| **G — Gate** | *am I eligible at all?* | `value ≥ threshold` → allowed | deterministic | learn an ability, know a recipe, accept a gated quest, wield a legendary |

The split that keeps **R** and **G** from collapsing into one is *whether luck
applies* — and intent decides which you want. **Roll is an attempt** you *do* (it
adds a seeded roll, so you can fail and retry); **Gate is an eligibility** you either
meet or not (no roll — you do not "gamble" on being allowed to learn a spell). Strip
the roll from R and it *is* G, so the seeded roll is the whole difference. Four clean
Gate cases — learn-ability, know-recipe, quest-eligibility, wield-requirement — earn
it its own mode.

Rules that keep the set closed:

- **The mode is a property of the reader, not the skill.** Herbalism-the-skill is
  just a number; the gather-quest declares "I read it as **M** (yield)," the sealed
  vault declares "**G** (threshold)."
- **"Degree of success" is not a fourth mode** — it is the composition **R → M**:
  roll to succeed, then how far you cleared the bar scales the quality. Compositions
  are allowed but must be built from the three primitives, never bespoke.
- Same discipline as the item **modifier bundle** (see [items.md](../items.md)):
  generation makes an opaque token, and a small fixed set of interpreters consumes
  it. Combat interprets a skill via M; checks via R or G.

## Growth

- **Purely use-based.** Using a skill trains it — swing a blade and Blades creeps up,
  gather herbs and Herbalism does. There is no XP pool to spend on skills; the doing
  *is* the training.
- **Archetype gives a leg up, two possible shapes** — a **head-start** (a Warrior
  begins with some Blades) and/or a **faster learn rate** in its favoured skills.
  Which of the two (or both) is a tuning call; either makes identity.md's "archetype
  grants skills" promise real.
- **Learn rate leans on Intelligence** — the "learn rate" non-combat reader
  attributes.md reserved for INT scales how fast use converts to growth.
- **Diminishing returns toward 100** — early gains are quick, 90→100 is brutal, so
  mastery is a long investment. The 0–100 number asymptotes; it never exceeds 100.
- **No global cap.** There is no level-tied budget across skills — given enough time
  a creature *can* train everything. Build identity comes from **what a creature
  actually uses**, not from a spend limit. (Whether disuse slowly decays a skill is
  an open question; default is no.)

## Skills and determinism

The **R** mode rolls through the single seeded RNG — the sim's core invariant — so a
lucky lockpick or a botched ambush-dodge replays identically from a seed, and the
notable ones surface in the chronicle rather than being an invisible fudge. **M** and
**G** are pure deterministic reads and add no entropy.

## Design decisions

- **A skill is a bare 0–100 value** — no stored attribute, no behaviour. Consumers
  combine it with attributes and gear; the attribute pairing is a consumer
  convention, not a field.
- **Exactly three read-modes — Modifier, Roll, Gate — plus documented compositions.**
  A closed vocabulary is what stops fifty bespoke skill formulas; the mode belongs to
  the reader, not the skill.
- **Roll is an attempt (luck); Gate is eligibility (no luck)** — the intent split
  that lets both coexist.
- **Open-ended registry, per-family weapon skills** — a data table keyed to item
  tags, not an enumerated constant; declared now, wired per reader.
- **Growth is purely use-based**, sped by an archetype head-start / learn bonus and
  by Intelligence, with diminishing returns toward 100 and **no global cap**.
- **Skills are not classes** — the cross-cutting layer that distinguishes
  same-archetype creatures.

## Open questions

- The exact curves — the **M** multiplier shape, the **R** roll formula, the **G**
  thresholds — block on the combat/stats pass; the structure does not.
- May a check fold in an attribute as well as the skill (Haggling **and** Charisma),
  and if so is that pairing per-check config or promoted to a skill convention?
- Are magic schools fine-grained (Evocation, Abjuration…) or coarse (Arcane, Divine)
  — waits on combat depth.
- Does disuse decay a skill over a life, or is growth monotonic?
- Do tools feed checks (a lockpick set adding to a Lockpicking roll), mirroring how
  gear feeds combat — declared as a seam, unwired for now.
