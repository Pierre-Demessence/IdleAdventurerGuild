import type { CreatureView } from '../creature.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { clockOf, TICKS_PER_HOUR } from '../config.ts';
import { creature, partyOf, setActivity } from '../creature.ts';
import { joinTasks } from '../place/journey.ts';
import { interrupt } from '../place/walking.ts';
import { chooseParty } from '../quest/party.ts';
import { rollQuest } from '../quest/quests.ts';

/** Tops the board up to its target number of open quests. */
export const postQuests: SimSystem = (state, ctx) => {
  const open = state.quests.filter(id => state.stores.quest.get(id)?.phase === 'open').length;
  for (let i = open; i < ctx.config.questBoardTarget; i++) {
    const spec = rollQuest(ctx.rng);
    const id = state.world.spawn({
      name: 'quest',
      components: { quest: { ...spec, phase: 'open', succeeded: 0, ticksRemaining: 0 } },
    });
    state.quests.push(id);
  }
};

/** Who can be called: in from the road, awake, healthy, and home long enough. Newcomers have not been away yet. */
function readyToLeave(state: SimState, ctx: SimContext): CreatureView[] {
  const restTicks = ctx.config.restedAfterHours * TICKS_PER_HOUR;
  return state.roster.flatMap((id) => {
    const back = state.returnedAt.get(id);
    const action = state.plans.get(id)?.task?.action;
    const busy = !state.stores.body.has(id) || action === 'sleeping' || action === 'arriving';
    if (busy || state.stores.activity.get(id)?.state !== 'idle' || (back !== undefined && state.tick - back < restTicks))
      return [];
    const view = creature(state, id);
    return view ? [view] : [];
  });
}

/**
 * Calls a party to the hall for the first open quest one can be found for. One
 * party gathers at a time, in the day, and never so many that the guild is left
 * with less than its share of the roster.
 */
export function proposeQuest(state: SimState, ctx: SimContext): void {
  const { departFromHour, departUntilHour, stayHomeOneIn } = ctx.config;
  const { hour } = clockOf(state.tick);
  if (hour < departFromHour || hour >= departUntilHour)
    return;
  if (state.quests.some(id => state.stores.quest.get(id)?.phase === 'gathering'))
    return;
  const atHome = state.roster.filter(id => !state.stores.assignment.get(id)).length;
  const canLeave = atHome - Math.ceil(state.roster.length / stayHomeOneIn);
  const ready = readyToLeave(state, ctx);

  for (const questId of state.quests) {
    const quest = state.stores.quest.get(questId);
    if (!quest || quest.phase !== 'open')
      continue;
    const members = chooseParty(ready, { ...quest, maxParty: Math.min(quest.maxParty, canLeave) });
    if (!members)
      continue;
    for (const id of members) {
      state.stores.assignment.set(id, { questId });
      setActivity(state, id, 'onQuest');
    }
    partyOf(state, questId).forEach((id, place) => interrupt(state, id, joinTasks(place)[0]));
    quest.phase = 'gathering';
    quest.ticksRemaining = TICKS_PER_HOUR;
    state.stores.quest.set(questId, quest);
    return;
  }
}

/** Destroys quests that have finished. */
export const cleanupQuests: SimSystem = (state) => {
  for (const questId of [...state.quests]) {
    if (state.stores.quest.get(questId)?.phase !== 'done')
      continue;
    state.world.destroyEntity(questId);
    const index = state.quests.indexOf(questId);
    if (index >= 0)
      state.quests.splice(index, 1);
  }
};
