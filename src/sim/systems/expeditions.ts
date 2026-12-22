import type { EntityId } from '@pierre/ecs/entity-id';

import type { Quest } from '../components/quest.ts';
import type { EncounterMember } from '../quest/encounter.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { addGold, creature, grantXp, partyOf, setActivity } from '../creature.ts';
import { setOutTasks, waitedAt } from '../place/journey.ts';
import { interrupt } from '../place/walking.ts';
import { resolveEncounter } from '../quest/encounter.ts';
import { distributeLoot } from './economy.ts';
import { removeAdventurer } from './recruitment.ts';

/** How long a party stands together before it sets off, so that it is seen to meet. */
const MEET_TICKS = 15;

/** The party walks out: the journey starts here, and they are off the map within it. */
function setOff(state: SimState, ctx: SimContext, questId: EntityId, quest: Quest, members: readonly EntityId[]): void {
  members.forEach((id, place) => interrupt(state, id, setOutTasks(state.stores.body.get(id)!, place)[0]));
  quest.phase = 'outbound';
  quest.ticksRemaining = quest.travelTicks;
  ctx.chronicle.record(state.tick, { type: 'partyDeparted', members, quest: questId, questType: quest.type, tier: quest.tier });
}

/** The members are free again, and the quest is back on the board. */
function callOff(state: SimState, ctx: SimContext, questId: EntityId, quest: Quest, members: readonly EntityId[]): void {
  for (const id of members) {
    state.stores.assignment.delete(id);
    setActivity(state, id, 'idle');
    interrupt(state, id);
  }
  quest.phase = 'open';
  quest.ticksRemaining = 0;
  ctx.chronicle.record(state.tick, { type: 'partyCalledOff', quest: questId, questType: quest.type });
}

/** A gathering party sets off once all have met, and is called off if an hour has not brought them together. */
function gather(state: SimState, ctx: SimContext, questId: EntityId, quest: Quest): void {
  const members = partyOf(state, questId);
  const waits = members.map((id, place) => waitedAt(state.stores.body.get(id)!, place, state.tick));
  if (waits.every(wait => wait !== undefined && wait >= MEET_TICKS))
    setOff(state, ctx, questId, quest, members);
  else if (quest.ticksRemaining <= 0 && waits.includes(undefined))
    callOff(state, ctx, questId, quest, members);
  else
    quest.ticksRemaining--;
  state.stores.quest.set(questId, quest);
}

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
      ctx.chronicle.record(state.tick, { type: 'adventurerFell', adventurer: outcome.id, name: identity?.name });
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
    ctx.chronicle.record(state.tick, { type: 'partyLost', quest: questId, questType: quest.type });
  }
  else {
    quest.phase = 'returning';
    // Return leg takes the same time as the outbound leg.
    quest.ticksRemaining = quest.travelTicks;
    ctx.chronicle.record(state.tick, { type: 'encounterResolved', quest: questId, success: result.success });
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
    state.arrivals.push(id);
    state.returnedAt.set(id, state.tick);
  }
  if (quest.succeeded) {
    // Guild keeps a cut; the party splits the rest into their personal wallets.
    const guildCut = Math.round(quest.rewardGold * ctx.config.guildCutFraction);
    const pool = quest.rewardGold - guildCut;
    const share = survivors.length > 0 ? Math.floor(pool / survivors.length) : 0;
    for (const id of survivors) addGold(state, id, share);
    state.guild.gold += quest.rewardGold - share * survivors.length;
    state.guild.questsCompleted++;
    distributeLoot(state, ctx, survivors, quest.tier);
  }
  ctx.chronicle.record(state.tick, {
    type: 'partyReturned',
    quest: questId,
    questType: quest.type,
    rewardGold: quest.rewardGold,
    success: quest.succeeded === 1,
  });
  quest.phase = 'done';
  state.stores.quest.set(questId, quest);
}

/** Moves parties along: from their meeting to their journey, the encounter at its end and the return. */
export const advanceExpeditions: SimSystem = (state, ctx) => {
  for (const questId of [...state.quests]) {
    const quest = state.stores.quest.get(questId);
    if (quest?.phase === 'gathering') {
      gather(state, ctx, questId, quest);
      continue;
    }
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
