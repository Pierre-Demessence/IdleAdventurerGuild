# Attributes

The innate capabilities a creature is born with — broad, foundational, and few.
Attributes are the second layer of the [creature model](../creature-model.md): they
grow slowly over a life and are read by almost everything else, from combat to skill
checks to economy.

## The boundary that keeps this layer clean

Three things are constantly confused; pinning them apart is the point of this layer:

- **Attribute** — *broad, innate, few.* One attribute is reused across many
  activities (Strength feeds melee, carrying, and intimidation). This layer.
- **Skill** — *narrow, learned, many.* One skill is one activity (Swordsmanship,
  Herbalism). A later layer, stacked on top of attributes.
- **Derived stat** — *computed, not stored.* The combat-facing number (Attack,
  Defense) is a function of attributes, skills, and gear (see the derived-stats seam
  in the [creature model](../creature-model.md)).

Rule of thumb: *if it names a specific activity it is a skill; if many things read
it, it is an attribute; if combat reads it, it is derived.* Keeping attributes
broad-and-few is what keeps numbers small and stops the layers overlapping.

## The nine

Each attribute earns its place by having at least one reader, and **no two share a
reader** — that is what stops any of them becoming a dump stat.

| Attribute | Group | Combat reader | Non-combat reader |
| --- | --- | --- | --- |
| **Strength** | physical | melee damage | carry capacity, intimidation |
| **Constitution** | physical | max HP, physical defense, poison/disease resist | stamina, enduring hardship |
| **Dexterity** | physical | evasion, attack speed, finesse/ranged damage | stealth, lockpicking |
| **Intelligence** | mental | arcane spell power, mana pool | learn rate, arcana, crafting |
| **Wisdom** | mental | divine / healing power | insight (decision quality), medicine |
| **Willpower** | mental | resist mental/fear effects, concentration | resolve, morale floor |
| **Charisma** | social | support / morale (leadership) buffs | haggling (economy), recruiting |
| **Perception** | senses | accuracy (to-hit), crit chance, initiative | detect ambush/traps, spot valuable loot |
| **Luck** | fortune | tilts *all* combat rolls (crit, dodge, hit) | tilts loot rarity, rewards, recruit rolls |

Read down the two reader columns and you have the first draft of the combat-stat
vocabulary the [combat](../combat.md) axis will formalise — attack (physical and
arcane), defense, max HP, evasion, accuracy, crit, initiative, healing,
resistances, and a mana resource — plus the non-combat hooks into economy and
recruitment.

## The separations that make all nine earn their keep

- **Dexterity dodges; Perception aims.** Evasion hangs off Dexterity; to-hit and
  crit hang off Perception. The "dodger vs. aimer" split is what keeps the two
  physical/senses attributes from reading the same thing.
- **Wisdom heals; Willpower resists.** Wisdom is healing/divine power and insight;
  Willpower is resisting fear/charm and holding concentration. No shared reader.
- **Willpower (attribute) is not Bravery (personality).** Willpower is the
  *capability* to resist a fear effect; a future brave ↔ cowardly **personality**
  axis is the *disposition* to flee. Capability versus disposition — the core split
  of the creature model — so the two coexist without redundancy.

## Attributes × skills in a fight

A derived combat number is **attributes × skills × gear**, not attributes alone.
Attributes are the broad base; skills are the specific multiplier layered on top. A
strong novice hits hard-ish; a strong *and* trained swordsman hits hardest. That
keeps both layers meaningful and non-overlapping.

## Scale, distribution, and growth

- **Scale + distribution.** Integer range, drawn from a bell curve (median common,
  extremes rare), with **per-species medians and caps** supplied by the Species
  tuning key from [identity.md](identity.md). A dragon rolls Strength on a higher
  curve than a goblin for free. (This mirrors the sibling LifeSim model so the two
  can converge on a shared sampler later.)
- **Growth.** Attributes grow *slowly*, biased by **archetype** — leveling a
  Warrior nudges the physical attributes, a Mage the mental ones — which ties growth
  to the archetype/multiclass seam rather than a separate system.

## Declare all nine; wire them as readers land

Per the model's declare-then-allocate principle, all nine are named now but only
wired when a system reads them: Strength / Constitution / Dexterity / Perception for
the combat pass first; Charisma once economy haggling exists; Luck once loot-rarity
rolls exist. Declaring is free; allocation waits for a reader.

## Luck and determinism

Luck is the one attribute that is not a *capability* in the usual sense — it is a
**probability tilt**. It must respect the sim's core invariant: all randomness flows
through the single seeded RNG, so Luck **biases the existing seeded rolls**, it never
introduces new entropy (no `Math.random()`). A lucky escape or a lucky find still
replays identically from a seed — and both should surface in the chronicle so Luck
is *visible* rather than an invisible fudge.

## Design decisions

- **Nine attributes, three physical (STR/CON/DEX), three mental (INT/WIS/WIL), plus
  Charisma (social), Perception (senses), and Luck (fortune).**
- **Every attribute has a reader, and no two share one** — the rule that keeps any
  from becoming a dump stat.
- **Dexterity dodges, Perception aims; Wisdom heals, Willpower resists** — the
  reader assignments that de-overlap the close pairs.
- **Derived combat numbers are attributes × skills × gear**, so attributes stay the
  broad base and skills the specific multiplier.
- **Attributes roll on a per-species bell curve and grow slowly, biased by
  archetype.**
- **Luck tilts seeded rolls only** — deterministic, and surfaced in the chronicle.

## Open questions

- The exact integer range (0–20 D&D-style, 1–100 fine-grained, or other) — waits for
  the combat formulas.
- Whether attack speed and initiative are one derived stat or two, and whether mana
  is Intelligence-only or Intelligence + Willpower.
- How strongly Luck tilts a roll before it stops feeling fair.
