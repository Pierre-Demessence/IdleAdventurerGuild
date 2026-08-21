# Slice 1 — Adventurers with substance (+ UI)

Give the roster real RPG substance so Slice 2's quests have stakes, and stand up
the Preact observability foundation that every later slice grows on.

## Decisions (locked)

- **UI stack:** Preact + `@preact/signals`, hand-rolled CSS. No component lib,
  charts deferred until a slice needs them.
- **Character model:** 5 archetypes (Warrior, Mage, Ranger, Cleric, Rogue),
  primary stats STR/DEX/INT/VIT → derived HP/attack/defense/speed, an XP curve.
- **Combat/XP stay abstract behind seams** (`deriveCombat`, `xpForLevel`).
  North stars recorded in `docs/ideas.md`.

## Design

- **Components (ECS, focused):**
  - `Identity { name, archetype }`
  - `Stats { str, dex, int, vit }`
  - `Progress { level, xp }`
  - `Vitals { hp, maxHp }`
- **Seams (pure functions, easy to deepen):**
  - `deriveCombat(archetype, stats, level) → { maxHp, attack, defense, speed }`
  - `xpForLevel(level) → number` (XP needed to reach the next level)
  - `rollAdventurer(rng) → spawn data` (archetype + varied base stats)
- **Sim behaviour (Slice 1):** they still idle, but *train* — each tick a
  deterministic trickle of XP; crossing the curve triggers a level-up (stat
  growth per archetype, `maxHp` recomputed, narrated in the Chronicle). This
  makes leveling observable now and bridges to Slice 2.
- **Observability seam:** `Simulation.snapshot()` returns plain roster data
  (no ECS/engine types leak to the UI). UI reads it on a timer into a signal.

## Tasks

- [x] Add Preact stack (deps + vite plugin + tsconfig jsx).
- [x] `archetypes.ts` — archetype registry (role, base stats, growth, atk stat).
- [x] Component defs: `identity`, `stats`, `progress`, `vitals`.
- [x] Seams: `deriveCombat`, `xpForLevel`, `rollAdventurer`.
- [x] Rework `Simulation`: register components, seed via `rollAdventurer`,
      training→XP→level-up, `snapshot()`.
- [x] Preact UI: speed controls + roster table + character inspector + chronicle.
- [x] Tests: leveling determinism + snapshot shape; keep chronicle determinism.
- [x] Update `docs/ideas.md` (tick Slice 1) + `docs/agent/README.md`.
- [ ] Peer review, then move this plan to `docs/plans/done/`.
