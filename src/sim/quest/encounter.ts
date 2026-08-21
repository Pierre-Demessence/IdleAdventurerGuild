import type { EntityId } from '@pierre/ecs/entity-id';
import type { RandomFn } from '@pierre/ecs/modules/rng';

export interface EncounterMember {
  readonly attack: number;
  readonly defense: number;
  readonly hp: number;
  readonly id: EntityId;
}

export interface MemberOutcome {
  readonly died: boolean;
  readonly hpAfter: number;
  readonly id: EntityId;
}

export interface EncounterResult {
  readonly outcomes: readonly MemberOutcome[];
  readonly success: boolean;
}

/**
 * SEAM: abstract encounter resolution — one party-power-vs-difficulty roll, then
 * HP attrition spread across members (tankier members take less). Overwhelmed
 * members (HP to 0) die. North star: per-tick tactical combat with skills,
 * targeting, and status effects. `party` must be in a stable order for
 * determinism.
 */
export function resolveEncounter(
  party: readonly EncounterMember[],
  quest: { readonly difficulty: number },
  rand: RandomFn,
): EncounterResult {
  const partyPower = party.reduce((sum, m) => sum + m.attack + m.defense * 0.5, 0);
  const success = partyPower * (0.6 + rand() * 0.8) >= quest.difficulty;
  const perMember = (quest.difficulty * (success ? 0.45 : 1.15)) / Math.max(1, party.length);

  const outcomes = party.map((m) => {
    const dmg = Math.round(perMember * (0.5 + rand()) * (12 / (12 + m.defense)));
    const hpAfter = Math.max(0, m.hp - dmg);
    return { died: hpAfter <= 0, hpAfter, id: m.id };
  });

  return { outcomes, success };
}
