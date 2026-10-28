import type { CreatureView } from '../creature.ts';
import type { SimState, SimSystem } from '../state.ts';

import { SimConfig } from '../config.ts';
import { creature, setActivity } from '../creature.ts';
import { chooseParty } from '../quest/party.ts';
import { questLabel, rollQuest } from '../quest/quests.ts';

/** Tops the board up to its target number of open quests. */
export const postQuests: SimSystem = (state, ctx) => {
  const open = state.quests.filter(id => state.stores.quest.get(id)?.phase === 'open').length;
  for (let i = open; i < SimConfig.questBoardTarget; i++) {
    const spec = rollQuest(ctx.rng);
    const id = state.world.spawn({
      name: 'quest',
      components: { quest: { ...spec, phase: 'open', succeeded: 0, ticksRemaining: 0 } },
    });
    state.quests.push(id);
  }
};

function idleCandidates(state: SimState): CreatureView[] {
  const out: CreatureView[] = [];
  for (const id of state.roster) {
    if (state.stores.activity.get(id)?.state !== 'idle')
      continue;
    const view = creature(state, id);
    if (view)
      out.push(view);
  }
  return out;
}

/** Sends the best available idle adventurers out on each open quest. */
export const formParties: SimSystem = (state, ctx) => {
  const idle = idleCandidates(state);
  if (idle.length === 0)
    return;
  for (const questId of state.quests) {
    const quest = state.stores.quest.get(questId);
    if (!quest || quest.phase !== 'open')
      continue;
    const members = chooseParty(idle, quest);
    if (!members)
      continue;
    for (const id of members) {
      state.stores.assignment.set(id, { questId });
      setActivity(state, id, 'onQuest');
      const spent = idle.findIndex(c => c.id === id);
      if (spent >= 0)
        idle.splice(spent, 1);
    }
    quest.phase = 'outbound';
    quest.ticksRemaining = quest.travelTicks;
    state.stores.quest.set(questId, quest);
    ctx.chronicle.record(
      state.tick,
      'quest',
      `A party of ${members.length} sets out to ${questLabel(quest.type)} (tier ${quest.tier}).`,
    );
  }
};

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
