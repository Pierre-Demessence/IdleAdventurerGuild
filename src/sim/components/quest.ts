import type { QuestPhase, QuestType } from '../quest/quests.ts';

import { simpleComponent } from '@pierre/ecs/component-store';

export interface Quest {
  difficulty: number;
  maxParty: number;
  minParty: number;
  phase: QuestPhase;
  rewardGold: number;
  rewardXp: number;
  /** 0 until resolved, then 1 on success / 0 on failure. */
  succeeded: number;
  /** Of the hour a party has to gather, or of the leg it travels. */
  ticksRemaining: number;
  tier: number;
  travelTicks: number;
  type: QuestType;
}

export const QuestDef = simpleComponent<Quest>('quest', {
  difficulty: 'number',
  maxParty: 'number',
  minParty: 'number',
  phase: 'string',
  rewardGold: 'number',
  rewardXp: 'number',
  succeeded: 'number',
  ticksRemaining: 'number',
  tier: 'number',
  travelTicks: 'number',
  type: 'string',
});
