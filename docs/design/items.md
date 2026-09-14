# Items &amp; equipment

Where equipment comes from, what it is made of, and why a small amount of authored
content produces an enormous variety of gear. Items are part of the wider
[economy](economy.md) axis; this doc is their own north star until the system is
split out and built for real.

## The vision

An avalanche of distinct equipment generated from a handful of authored building
blocks — `Flaming Mithril Sword of the Bear +2` — where every item traces back to an
origin (a quest drop, later a monster or a forge), and its worth comes from scarcity
rather than a number stamped on it. The fun is in the combinations: two adventurers
almost never carry the same thing.

## How it works today (placeholder)

The current model lives in [`economy.md`](economy.md)'s code and is deliberately thin:

- An item is a flat bundle of four combat mods (attack, defense, max HP, speed), a
  slot, a power `tier`, a cosmetic name, and a **baked-in price**.
- Generation rolls per-slot mods scaled by tier and dresses them with a quality word.
- The guild shop resells what adventurers sell on, so every item traces back to a quest
  drop (see [economy.md](economy.md)).

Two things about this conflict with the vision and drive the redesign: items are a
single power number in a costume (no real variety), and their price is baked in (so
worth can never be emergent).

## The compositional model (target)

An item is a **recipe** of four independent layers. Each layer is a small authored
set; because the layers are orthogonal, the number of possible items is their
*product* — hundreds of thousands of items from a few dozen authored pieces.

| Layer | Authored set | Contributes |
|---|---|---|
| **Base item** | Sword, Dagger, Helmet, Cape… | The *shape* — what kind of stats it leans toward, its slot, and its tags |
| **Material** | Wood, Iron, Mithril, Leather… | The *magnitude* — how strong (wood weak, mithril strong) — and its tags |
| **Affixes** | a prefix pool + a suffix pool | *Extra, independent* bonuses layered on top |
| **Enhancement** | `+1`, `+2`, … | A flat scalar boost over the whole item |

Read together: `[prefix?] Material Base [suffix?] +N` → `Flaming Mithril Sword of the
Bear +2`.

The layers are **orthogonal on purpose**: the base decides the *shape* of an item's
power, the material decides its *magnitude*, affixes add *independent extras*, and the
enhancement *scales* the result. Keeping them independent is what makes the variety
multiply instead of add.

### Tags &amp; compatibility (the scalability engine)

Not every material suits every base — a wooden sword makes sense, an iron cape does
not. Compatibility is **never authored pairwise** (that would explode as
`materials × bases`). Instead:

- Base items carry tags: `Sword → {weapon, bladed}`, `Cape → {armor, cloth}`.
- Materials carry tags: `Iron → {metal}`, `Leather → {hide}`, `Wood → {wood}`.
- A small rule set connects them at the tag level: `bladed` accepts `{metal, wood}`,
  `cloth` accepts `{cloth, hide}`, and so on.

Adding a new material is then a single line (its tags), and it automatically works with
every compatible base. The same tag mechanism generalises for free:

- **Affix applicability** — an affix can require a tag (a bleed affix only rolls on
  `bladed`; an insulation affix only on `armor`).
- **Loot provenance** (later) — a monster or biome's drop table can favour tags (a
  fire creature favours `metal` bases and fire affixes). See the
  [monsters](index.md) axis.

One mechanism, several payoffs.

### Affixes — two disjoint pools

Prefixes and suffixes are **different pools**, not a shared list. An item can carry at
most one of each, and they stack as two independent levers:

- A shared pool would be artificial — `Bear Sword` and `Sword of the Bear` would name
  the same item twice, adding combinations with no mechanical meaning.
- Disjoint pools give `prefixes × suffixes` *meaningful* combinations, unambiguous
  names, and clean comparison. Prefix and suffix draw from distinct families of
  bonuses.

### Enhancement (`+N`)

For now, a drop can arrive already enhanced — generation rolls the `+N`. When the
guild forge exists (the [Guild &amp; facilities](index.md) axis), enhancement can move
there as an earned upgrade and a gold sink; the drop-side roll is easy to remove then.

### Modifiers are opaque (the seam to stats &amp; combat)

Every layer contributes to an abstract **modifier bundle** whose axes are *not named
here*. The recipe defines only how the layers *compose* into a final bundle:

```
final = compose(baseShape, materialMagnitude)   // shape scaled by tier
        + prefixBundle + suffixBundle            // independent extras
        then scaled by (1 + N·k)                 // enhancement
```

This lets the entire generation system — bases, materials, tags, affix pools,
enhancement, and the compose rule — be designed and built while treating a modifier as
an opaque token. What those modifiers actually *mean* (attack? armor? penetration?
crit?) is decided by the [stats](adventurers.md) and [combat](combat.md) axes. In
short: **generation produces a modifier bundle; combat interprets one.** The producer
can be built now; the interpreter fills in the numbers later.

## Value &amp; gating

- **Price is the only gate.** There are no level or stat requirements. A scarce,
  powerful item is simply expensive, which prices out a poor rookie — but a rookie who
  strikes it rich *can* splurge on it early, which is a feature, not a bug.
- **Worth leaves the item.** An item carries only its intrinsic recipe (its parts and
  modifiers), never a fixed price. What it is *worth* is computed by the market from
  scarcity and demand — see [economy.md](economy.md). Until price leaves the item, the
  economy can never be emergent.
- **Demand is heterogeneous.** Because a base leans toward a shape of stats, a drop
  that suits a warrior can be near-useless to a mage — so the warrior sells it and the
  mage buys it. Varied demand is what makes the second-hand market actually flow.

## Rarity

Rarity is an **observer-only** label. The sim's agents choose gear by computed power,
never by a colour, so rarity changes nothing about behaviour — it exists purely to let
a human read an item at a glance.

A rarity band is derived from a single **desirability** scalar that *every* layer feeds
(material magnitude, affix richness, enhancement) — not from affix count alone. That
keeps the colour honest: it tracks *how good* an item is, so a strong plain Mithril
piece is never mislabelled as junk. Five bands, using the near-universal palette so no
one has to learn a new colour language:

| Band | Colour |
|---|---|
| Common | grey |
| Uncommon | green |
| Rare | blue |
| Epic | purple |
| Legendary | gold |

Where each band's cutoff falls on the scalar is pure tuning for later.

## Unique items

Alongside the generated recipes sits a small hand-authored set of **unique items** —
one of a kind, each with its own fixed name, stats, and flavour (`The Bear's Fang`).
They are the world's landmarks and story hooks.

- **Uniqueness is not rarity.** Being one-of-a-kind is orthogonal to power: there are
  humble low-tier uniques and mighty high-tier ones. A unique still has a *computed*
  power and therefore a rarity band like any other item.
- **Only one exists in the world.** Each authored unique can drop at most once, ever;
  once it has entered the world it leaves the drop pool for good. This is world-level
  state the simulation must track — and save/load must preserve — like the item-id
  counter.
- **They skip the recipe, not the seam.** A unique is an *authored* modifier bundle
  with a fixed name rather than a *composed* one, but it still emits the same opaque
  bundle combat reads, so nothing downstream treats it specially.
- **They carry their own display marker.** A low-tier unique would compute to a modest
  band, so uniques get a distinct treatment of their own — an observer should register
  *that* one as special regardless of its power.

## Design decisions

- **Everything is a recipe.** Items are generated by composing authored layers, not
  authored one by one.
- **Compatibility lives on tags, not pairs**, so content scales linearly with authored
  pieces instead of quadratically.
- **Prefix and suffix pools are disjoint**, maximising meaningful combinations and
  avoiding artificial duplicates.
- **Modifiers are opaque to generation**, so the item system can be built ahead of the
  stats/combat vocabulary it will eventually plug into.
- **Price gates; requirements do not.**
- **Rarity is an observer-only readout** of aggregate desirability across all layers,
  in five bands on the conventional palette — it never drives sim behaviour.
- **Uniqueness is orthogonal to power.** Hand-authored one-of-a-kind items can be
  humble or mighty; only one of each ever exists in the world.

## Where it's headed

- **Loot tables with provenance** — drops keyed to what was fought and where, feeding
  the [economy](economy.md)'s sourced-loot market and bridging to the
  [monsters](index.md) axis. Named foes become the source of specific uniques.
- **The forge** — crafting and enhancement as a guild facility (the
  [Guild &amp; facilities](index.md) axis); materials become loot in their own right.
- **Sets** — matching-piece bonuses that reward collecting a full ensemble.
- **A unique's afterlife** — what becomes of a one-of-a-kind item when its bearer falls
  on a quest, feeding fame and guild history.

## Open question

Tuning the actual numbers (what Wood vs Mithril gives, which stats exist, whether
combat has armor or penetration) depends on the **stats &amp; combat** pass. The
*structure* in this doc can be built with opaque modifiers first; the *tuning* waits
for that pass.
