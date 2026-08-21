import type { RandomFn } from '@pierre/ecs/modules/rng';

import { pick, randomInt } from '@pierre/ecs/modules/rng';

export type QuestType = 'clearDungeon' | 'escort' | 'gather' | 'huntBounty' | 'retrieve';

export type QuestPhase = 'done' | 'open' | 'outbound' | 'returning';

const QUEST_TYPES: readonly QuestType[] = ['clearDungeon', 'escort', 'gather', 'huntBounty', 'retrieve'];

export interface QuestSpec {
  readonly difficulty: number;
  readonly maxParty: number;
  readonly minParty: number;
  readonly rewardGold: number;
  readonly rewardXp: number;
  readonly tier: number;
  readonly travelTicks: number;
  readonly type: QuestType;
}

const MAX_TIER = 5;

const QUEST_LABELS: Record<QuestType, string> = {
  clearDungeon: 'clear a dungeon',
  escort: 'escort a caravan',
  gather: 'gather rare herbs',
  huntBounty: 'hunt a bounty',
  retrieve: 'retrieve an artifact',
};

/** Human-readable phrase for a quest type, for the Chronicle. */
export function questLabel(type: QuestType): string {
  return QUEST_LABELS[type];
}

/**
 * SEAM: rolls an independent quest by tier. North star: quests generated from
 * world/biome/reputation/faction state rather than in a vacuum.
 */
export function rollQuest(rand: RandomFn): QuestSpec {
  const tier = 1 + randomInt(MAX_TIER, rand);
  const type = pick(QUEST_TYPES, rand) ?? 'huntBounty';
  return {
    difficulty: Math.round(tier * 30 * (0.8 + rand() * 0.6)),
    maxParty: Math.min(2 + tier, 6),
    minParty: tier <= 2 ? 1 : 2,
    rewardGold: Math.round(tier * 25 * (0.8 + rand() * 0.5)),
    rewardXp: Math.round(tier * 40 * (0.8 + rand() * 0.5)),
    tier,
    travelTicks: 20 + tier * 10 + randomInt(20, rand),
    type,
  };
}
