import type { RandomFn } from '@pierre/ecs/modules/rng';

import { pick, randomInt } from '@pierre/ecs/modules/rng';

import { TICKS_PER_HOUR } from '../config.ts';

export type QuestType = 'clearDungeon' | 'escort' | 'gather' | 'huntBounty' | 'retrieve';

export type QuestPhase = 'done' | 'gathering' | 'open' | 'outbound' | 'returning';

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
    // One leg: an hour, plus 0.8 of an hour per tier, plus up to an hour of chance.
    travelTicks: Math.round((1 + 0.8 * tier) * TICKS_PER_HOUR) + randomInt(TICKS_PER_HOUR, rand),
    type,
  };
}
