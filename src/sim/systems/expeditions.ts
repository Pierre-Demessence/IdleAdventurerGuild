import type { EntityId } from '@pierre/ecs/entity-id';

import type { Quest } from '../components/quest.ts';
import type { EncounterMember } from '../quest/encounter.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { SimConfig } from '../config.ts';
import { addGold, creature, grantXp, partyOf, setActivity } from '../creature.ts';
import { resolveEncounter } from '../quest/encounter.ts';
import { questLabel } from '../quest/quests.ts';
import { distributeLoot } from './economy.ts';
import { removeAdventurer } from './recruitment.ts';

function resolveEncounterFor(state: SimState, ctx: SimContext, questId: EntityId, quest: Quest): void {
  const party: EncounterMember[] = partyOf(state, questId).flatMap((id) => {
    const view = creature(state, id);
    if (!view)
      return [];
    return [{ attack: view.combat.attack, defense: view.combat.defense, hp: view.hp, id }];
  });

  const result = resolveEncounter(party, quest, ctx.rng);
  for (const outcome of result.outcomes) {
    if (outcome.died) {
      const identity = state.stores.identity.get(outcome.id);
      ctx.chronicle.record(state.tick, 'combat', `${identity?.name ?? 'An adventurer'} falls in battle.`);
      removeAdventurer(state, outcome.id);
    }
    else {
      const vitals = state.stores.vitals.get(outcome.id);
      if (vitals) {
        vitals.hp = outcome.hpAfter;
        state.stores.vitals.set(outcome.id, vitals);
      }
    }
  }

  quest.succeeded = result.success ? 1 : 0;
  const survivors = partyOf(state, questId);
  if (survivors.length === 0) {
    quest.phase = 'done';
    ctx.chronicle.record(state.tick, 'combat', `A whole party is lost trying to ${questLabel(quest.type)} — none return.`);
  }
  else {
    quest.phase = 'returning';
    // Return leg takes the same time as the outbound leg.
    quest.ticksRemaining = quest.travelTicks;
    ctx.chronicle.record(
      state.tick,
      'combat',
      result.success ? 'The encounter is won; the party heads home.' : 'The party is beaten back and retreats.',
    );
  }
  state.stores.quest.set(questId, quest);
}

function completeReturn(state: SimState, ctx: SimContext, questId: EntityId, quest: Quest): void {
  const survivors = partyOf(state, questId);
  const xpReward = quest.succeeded ? quest.rewardXp : Math.round(quest.rewardXp * 0.3);
  for (const id of survivors) {
    state.stores.assignment.delete(id);
    grantXp(state, ctx, id, xpReward);
    const vitals = state.stores.vitals.get(id);
    const wounded = vitals ? vitals.hp < vitals.maxHp : false;
    setActivity(state, id, wounded ? 'resting' : 'idle');
  }
  if (quest.succeeded) {
    // Guild keeps a cut; the party splits the rest into their personal wallets.
    const guildCut = Math.round(quest.rewardGold * SimConfig.guildCutFraction);
    const pool = quest.rewardGold - guildCut;
    const share = survivors.length > 0 ? Math.floor(pool / survivors.length) : 0;
    for (const id of survivors) addGold(state, id, share);
    state.guild.gold += quest.rewardGold - share * survivors.length;
    state.guild.questsCompleted++;
    distributeLoot(state, ctx, survivors, quest.tier);
  }
  ctx.chronicle.record(
    state.tick,
    'quest',
    quest.succeeded
      ? `The party returns victorious from the quest to ${questLabel(quest.type)} (+${quest.rewardGold}g).`
      : `The party returns empty-handed from the quest to ${questLabel(quest.type)}.`,
  );
  quest.phase = 'done';
  state.stores.quest.set(questId, quest);
}

/** Moves parties along their journey: resolves the encounter on arrival, settles the return. */
export const advanceExpeditions: SimSystem = (state, ctx) => {
  for (const questId of [...state.quests]) {
    const quest = state.stores.quest.get(questId);
    if (!quest || (quest.phase !== 'outbound' && quest.phase !== 'returning'))
      continue;
    quest.ticksRemaining--;
    if (quest.ticksRemaining > 0) {
      state.stores.quest.set(questId, quest);
      continue;
    }
    if (quest.phase === 'outbound')
      resolveEncounterFor(state, ctx, questId, quest);
    else
      completeReturn(state, ctx, questId, quest);
  }
};
