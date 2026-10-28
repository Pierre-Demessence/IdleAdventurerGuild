# Condition

The transient state a creature carries right now — how hurt, how tired, how spent,
how steady. Condition is the fifth **stored** layer of the [creature
model](../creature-model.md), and the highest-churn: where Identity is fixed and
Attributes crawl, Condition can change many times in a single fight.

## The grounding: state, not capability or disposition

The creature model splits a creature into three kinds of thing — **capability**
(attributes, skills: *how good* you are), **disposition** (personality: *what you
want*), and **state** (*how you are right now*). The four layers so far were all
capability or disposition. Condition is the one **state** layer, and its whole job
is to be the **temporary colouring on the others**: a master swordsman (great
skills) who is exhausted and terrified (bad condition) fights *and* chooses like a
lesser creature — until he recovers.

That is why the hub lists its reader as *"both combat and decisions."* Condition is
read by the derive seam **and** by the decision brain — but unlike Skills (a
*capability* both camps read), Condition is the *state* both camps read, and it is
never "better" or "worse" as a design value, only "right now."

## The two shapes

Everything transient a creature carries is one of two shapes:

- **Pools** — continuous resources with a *current* and a *max*: **Health**,
  **Mana**, **Stamina**, **Morale**. Depleted by events, refilled by rest and time.
- **Statuses** — a *list* of discrete, time-limited effects: **injuries**,
  **ailments**, **control**, and temporary **buffs/debuffs**. Each is
  `{ source, effect, duration-or-recovery, category }`.

## Pools straddle the derived seam

A pool's **max is derived** (computed from an attribute through the seam); its
**current is stored state**. So a pool is literally half-derived, half-condition —
which is exactly why Health felt like it belonged in two layers: its *ceiling* and
its *level* are different layers.

| Pool | Max (derived from) | Current (Condition) | Floor event |
| --- | --- | --- | --- |
| **Health** | Constitution | churny stored value | `0 HP` → **downed**, then death unless saved |
| **Mana** | Intelligence (± Willpower, open) | stored value | `0` → cannot cast |
| **Stamina** | Constitution | stored value | `0` → cannot take strenuous action |
| **Morale** | Willpower (floor) + Charisma (buffs) | stored value | low → mental ailment (see below) |

The attribute is the *source that sizes the pool*, not the pool itself — so nothing
volatile lands in the fixed attribute layer, and the volatility gradient stays
intact.

## The architecture: pools are thresholds, statuses are the modifiers

The load-bearing rule of this layer:

> **Pools are literally just pools** — resources and life/death thresholds. They
> **never** modify a combat number. **Statuses are the only thing that modifies the
> derive seam.** Want to change a combat stat? That is a status, never a pool.

- **Pools** are read by: the **decision brain** (situational weight), **action
  gates** (need Mana to cast, Stamina to strike hard), **life/death** (`0 HP`), and
  **pool-threshold triggers** (HP below a fraction → a chance of Injury; Morale below
  a floor → a mental Ailment). Pools are *not* an input to the combat derive seam.
- **Statuses** are the **only** modifier into the derive seam
  (`attr × skill × gear × statuses`), and are *also* read by decisions. They are
  sourced from combat hits, the environment, and pool thresholds.

So pools *trigger* statuses; statuses *do the modifying*. A wounded creature fights
worse not because "low HP = weaker," but because dropping low **inflicted an
Injury**, and the Injury is what the derive seam reads.

## The status list

Mechanically, every status is one shape — an entry in a list, carrying an effect
built from the shared **modifier vocabulary** (the opaque token the item
[modifier bundle](../items.md) uses) plus a duration or recovery track. Injuries,
combat ailments, stuns, and a leadership buff are all the *same* structure.

But they must be **separable** — for the observer, and for recovery, which behaves
differently by kind. So each status carries a **category** discriminant. Unlike a
purely cosmetic label (personality bands, item rarity), category is genuinely
*read*: recovery branches on it (Medicine heals **Injuries**, not stuns) and the UI
groups by it. What stays uniform is the **derive seam** — it interprets every
status's modifier the same way, whatever its category:

| Category | What it is | Typical source & recovery |
| --- | --- | --- |
| **Injury** | a real physical wound | combat / HP-threshold; heals over a long duration, sped by **Medicine** + a future infirmary |
| **Ailment** | poison, disease, despair | combat / environment / Morale-threshold; ticks then clears or is cured |
| **Control** | stun, root | combat; short, expires on its own |
| **Buff / Debuff** | a temporary edge or penalty | leadership (Charisma morale buff), consumables, spells; expires |

The UI groups by `category`, and recovery reads it; the **derive seam** does not —
it treats every status's modifier uniformly.

## How it feeds the readers

- **Combat** reads **statuses only** — they are the *condition* input to the derive
  seam, joining attributes, skills, and gear (the hub's four inputs). Pools stay out
  of the derive step.
- **Decisions** read **both** — pools and statuses set the **situational weights**
  the decision brain reserves. Low Morale and low HP raise the urge to flee; high
  Stamina cost makes "rest" outscore "take a quest"; a fresh Injury makes reckless
  choices less likely.
- **Recovery** — pools regenerate with rest and time (Health at the guild, Morale at
  the future **tavern**); injuries heal over a real duration, sped later by the
  **Medicine** skill and an infirmary, with a cost-of-living price tag per
  [adventurers.md](../adventurers.md). Death is the floor, and it is permanent. At
  `0 HP` a creature is **downed**, a status the floor triggers: it cannot fight or
  walk, and it dies on further harm or after a few hours unless an ally stabilises it;
  being carried pauses that clock ([expedition.md](../expedition.md)). Today's build
  skips the downed step and kills at `0 HP`.

## Morale — what it is for

Morale is the pool that could most easily have become a dump-stat, so its wiring is
pinned down deliberately — three things **read** it, and — on top of the events that
deplete any pool (a rough fight, a bonded ally falling) — three influences **write**
it, none of them Fear. As a rule Morale **colours *voluntary* decisions**, and
nothing else:

- **Flee** blends the two low-state signals — **Morale and Health** — scaling the
  **Bravery** term the decision brain reserves ([personality.md](personality.md)):
  the braver a creature, the lower those must sink before it considers running.
  State times disposition.
- **Quest drive** — low Morale makes resting outscore taking a contract; a fresh
  triumph makes the party eager, giving the guild an emergent rhythm.
- **Mental ailment** — Morale under a floor triggers a Despair/Breakdown *status*
  (the pool→status pattern again).
- **The target of two reserved attribute readers** — Charisma's *leadership morale
  buff* and Willpower's *morale floor* ([attributes.md](attributes.md)) *write* it;
  they have nowhere to act unless Morale exists.
- **Recovery** at the tavern *writes* it, mirroring the infirmary for injuries.

Crucially, **Morale is not Fear.** A Fear effect is an **Ailment** *status* that
**Willpower** resists (capability) and, once it lands, pushes a creature toward
flight until it clears; Morale is a *pool* that makes a creature *choose* to leave.
Two separate systems, no overlap — the Willpower-≠-Bravery split from
[personality.md](personality.md) held exactly. And Morale, being a pool, **never
modifies combat output** — it only feeds decisions and triggers statuses.

## Condition and determinism

Pool changes are deterministic functions of events (damage dealt, mana spent). The
*procs* — a poison landing, an Injury on crossing an HP threshold, a Despair on low
Morale — roll through the single seeded RNG, never `Math.random()`, so a run replays
identically and the notable turns surface in the chronicle. Because Condition is the
highest-churn layer, save/load must persist it — pool *currents* (the maxes
recompute) and the full status list.

## Design decisions

- **Condition is state** — the one layer that is neither capability nor disposition;
  it temporarily colours both and is never "better" or "worse."
- **Four pools** — Health, Mana, Stamina, Morale — each with a **derived max** and a
  **stored current** (pools straddle the derive seam).
- **Pools are thresholds, statuses are the only modifier.** A pool never touches a
  combat number; changing a stat is always a status. Pools trigger statuses.
- **`0 HP` downs, it does not kill outright.** Downed is a status with a death clock
  that stabilising stops and carrying pauses, so a fall is something allies can act
  on; death stays permanent.
- **One status shape, typed by category** — injuries, ailments, control, and buffs
  share one derive-seam mechanic; `category` is a real discriminant that recovery
  and the UI read, while the derive seam treats every status uniformly.
- **Statuses use the shared modifier vocabulary** — the same opaque token the item
  bundle uses, interpreted by the derive seam.
- **Morale colours voluntary decisions only** — flee (`Morale × Bravery`), quest
  drive, a low-Morale ailment, leadership/Willpower readers, tavern recovery — and is
  pointedly *not* Fear and *not* a combat modifier.

## Open questions

- The exact pool maxes, regeneration rates, and trigger thresholds block on the
  combat/stats pass; the structure does not.
- **Stamina** — what depletes it (per-tick activity, per-strike, per-quest) and what
  it gates — waits on the activity/combat systems that would read it.
- Does a low pool slow *other* recovery (cross-pool coupling), or does each pool
  regenerate independently?
- The **injury severity** model — discrete tiers or a continuous scale — and how
  recovery time scales with it.
- How statuses **stack and tick** — per-tick vs per-encounter durations, and whether
  like statuses stack or refresh.
- Morale's baseline **drift** rate, and how far Charisma buffs and the Willpower
  floor move it.
