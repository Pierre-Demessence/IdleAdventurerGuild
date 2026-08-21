# Slice 2 — The quest loop (+ UI)

The first "it's alive" moment: idle adventurers form parties, take quests, travel,
fight an abstract encounter, and come back richer, wounded, or dead — all narrated.

## Goal

A self-sustaining loop that runs forever without intervention: quests appear,
parties form, expeditions resolve, rewards/deaths happen, the roster refills. Every
beat is observable in the Chronicle and the new quest/guild UI.

## The loop (per relevant tick)

1. **Post quests** — the board tops up to a target number of open quests. Each
   quest rolls: type, danger tier, party size (min/max), duration in ticks,
   difficulty, gold + XP reward.
2. **Form parties** — for an open quest, if enough idle adventurers exist, pick a
   party (greedy power-matching to the quest tier). Members become `on-quest`.
3. **Advance expeditions** — each active quest counts down through phases
   (travel-out → encounter → travel-back), one tick at a time.
4. **Resolve encounter** — at the encounter phase, `resolveEncounter(party, quest,
   rng)` computes party power vs difficulty: success/failure, per-member HP loss,
   possible deaths, gold + XP awarded.
5. **Return** — the party comes home. HP damage **persists** (an adventurer is
   only wounded if it actually took damage; a clean run returns unhurt). Survivors
   go `idle`, gain XP (existing level-up path), and the guild treasury gains gold.
   Reward is **not** reduced for being wounded. Dead members are removed
   (permadeath), narrated.
6. **Rest (explicit state)** — an adventurer that returns below full HP enters the
   `resting` state at the guild and heals over ticks until full, then rejoins the
   `idle` pool. Resting adventurers are not eligible for parties. (Cost-of-living
   that makes resting a real trade-off is a later north star; for now it is just
   wait time.)
7. **Recruit (soft equilibrium)** — newcomers join probabilistically, with the
   chance falling off as the roster grows: `chance ∝ (1 − roster/softCap)`. So the
   population regrows briskly from low, nearly stops near the cap, and settles into
   a dynamic balance against the death rate — variable, rarely maxed, can regrow
   from near-zero.

## Data model

- **Quest** = ECS entity with `Quest { type, tier, minParty, maxParty, phase,
  ticksRemaining, difficulty, rewardGold, rewardXp }` (all flat primitives →
  `simpleComponent`). `phase`: `open | travelOut | encounter | travelBack | done`.
- **Assignment** = component on an on-quest adventurer: `Assignment { questId }`.
  Party membership is derived by querying assignments for a questId — avoids
  storing arrays in components.
- **Activity** = adventurer state: `idle | resting | onQuest`. (Dead = entity
  destroyed.) Modelled as a small component `Activity { state }`. Only `idle`
  adventurers are eligible for parties.
- **Guild** = singleton sim state (treasury gold, questsCompleted, reputation
  later). Held on `Simulation`, surfaced in `snapshot()`.

## Seams (pure, deepen later)

- `resolveEncounter(party, quest, rng) → EncounterResult` — north star: per-tick
  tactical combat with skills/targeting/status. Now: one power-vs-difficulty roll
  with HP attrition + death chance for the overwhelmed.
- `rollQuest(rng, context) → quest spec` — north star: quests tied to world/biome/
  reputation/faction state. Now: independent random rolls by tier.
- `chooseParty(idle, quest, rng) → members` — north star: trait/relationship-aware
  volunteering, and broke/wounded adventurers taking desperate risks (see
  cost-of-living). Now: greedy power-match to tier.

## North stars beyond Slice 2 (record, don't build)

- **Cost-of-living → real motivation.** Adventurers periodically pay upkeep. Money
  becomes a *need*, so questing has a reason beyond flavour, and a wounded,
  near-broke adventurer will quest anyway — wounded — and take real risks. This is
  the simplified stand-in for hunger/rest/thirst pressure (without a life sim).
- **Deep resting/recuperation.** Explicit rest/injury states with meaningful
  recovery time, interacting with cost-of-living (rest costs money / time).

## Orchestration

Slice 2 keeps step() calling ordered private methods (postQuests → formParties →
advanceExpeditions → recruit). Adopt the engine `Scheduler` in a later refactor
slice once the number of systems grows — noted, not done now.

## UI (alongside)

- **Quest board panel** — open quests (tier, party size, reward) + active
  expeditions with a phase/progress indicator.
- **Guild header** — treasury gold, roster count, quests completed.
- **Roster** — show each adventurer's activity (idle / on quest: <name>).
- Snapshot gains `guild` + `quests` + per-adventurer `activity`.

## Tasks

- [x] Components: `Quest`, `Assignment`, `Activity` (+ register in Simulation).
- [x] Guild state on Simulation (gold, questsCompleted) + snapshot fields.
- [x] Seams: `rollQuest`, `chooseParty`, `resolveEncounter` (+ `EncounterResult`).
- [x] Quest systems in step(): post, form, advance, resolve, return, rest, recruit.
- [x] Persistent wounds + explicit `resting` state that heals to full, then idles.
- [x] Soft-equilibrium recruitment (`chance ∝ 1 − roster/softCap`, hard cap).
- [x] Permadeath (destroy entity + remove from roster) + narration.
- [x] Snapshot: `guild`, `quests`, adventurer `activity` + HP already present.
- [x] UI: quest board panel, guild header, roster activity column.
- [ ] Tests: full-loop determinism, a quest completes, death removes an adventurer,
      recruitment refills toward equilibrium, treasury grows, wounds persist then
      regen while idle. Keep existing tests green.
- [x] Update `docs/ideas.md` (tick Slice 2) + `docs/agent/README.md`.
- [ ] Peer review, then move this plan to `docs/plans/done/`.

## Decisions (locked)

1. **Recruitment:** soft-equilibrium probability that falls off toward a soft cap,
   with a hard cap ceiling. Population is variable and rarely maxed.
2. **Loot:** gold + XP only this slice; item/equipment loot lands in Slice 3.
3. **Party policy:** greedy power-matching to quest tier; no personality traits yet.
4. **Wounds & rewards:** HP damage persists (wounded only if actually hurt); reward
   is not reduced for being wounded. A returning adventurer below full HP enters an
   explicit `resting` state and heals to full before it can quest again. Full party
   wipes are possible only on badly over-tier quests.
