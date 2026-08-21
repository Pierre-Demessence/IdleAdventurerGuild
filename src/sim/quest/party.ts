import type { EntityId } from '@pierre/ecs/entity-id';

export interface PartyCandidate {
  readonly id: EntityId;
  readonly power: number;
}

export interface PartyRequest {
  readonly difficulty: number;
  readonly maxParty: number;
  readonly minParty: number;
}

/**
 * SEAM: greedy power-matching. Adds the strongest idle adventurers until the
 * party is both big enough (`minParty`) and strong enough (`difficulty`), capped
 * at `maxParty`. Returns undefined when too few are available. North star:
 * trait/relationship-aware volunteering and desperate, broke risk-takers.
 */
export function chooseParty(
  idle: readonly PartyCandidate[],
  quest: PartyRequest,
): EntityId[] | undefined {
  if (idle.length < quest.minParty)
    return undefined;

  const ranked = [...idle].sort((a, b) => b.power - a.power || a.id - b.id);
  const members: EntityId[] = [];
  let power = 0;
  for (const candidate of ranked) {
    if (members.length >= quest.maxParty)
      break;
    members.push(candidate.id);
    power += candidate.power;
    if (members.length >= quest.minParty && power >= quest.difficulty)
      break;
  }
  return members.length >= quest.minParty ? members : undefined;
}
