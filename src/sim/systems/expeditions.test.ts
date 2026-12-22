import type { SimContext } from '../state.ts';

import { makeSeededRng } from '@pierre/ecs/modules/rng';
import { describe, expect, it } from 'vitest';

import { Chronicle } from '../chronicle.ts';
import { SimConfig, TICKS_PER_HOUR } from '../config.ts';
import { partyOf } from '../creature.ts';
import { placeBody } from '../place/walking.ts';
import { createSimState } from '../state.ts';
import { liveAtGuild } from './daily-life.ts';
import { advanceExpeditions } from './expeditions.ts';
import { postQuests, proposeQuest } from './quest-board.ts';
import { spawnAdventurer } from './recruitment.ts';

/** Six adventurers in the hall at 08:00, and two quests at the top of the board that take two each. */
function guildInTheHall() {
  const state = createSimState();
  const ctx: SimContext = { chronicle: new Chronicle(), config: SimConfig, rng: makeSeededRng(1) };
  for (const x of [17, 19, 21, 23, 25, 27])
    placeBody(state, spawnAdventurer(state, ctx), { x, y: 8 }, 'down');
  postQuests(state, ctx);
  for (const questId of state.quests.slice(0, 2))
    Object.assign(state.stores.quest.get(questId)!, { difficulty: 1, maxParty: 2, minParty: 2 });
  const questId = state.quests[0]!;
  return {
    ctx,
    quest: () => state.stores.quest.get(questId)!,
    questId,
    state,
    step: () => {
      state.tick++;
      liveAtGuild(state, ctx);
      advanceExpeditions(state, ctx);
    },
  };
}

describe('a called party', () => {
  it('is the only one gathering', () => {
    const { ctx, state } = guildInTheHall();

    proposeQuest(state, ctx);
    proposeQuest(state, ctx);

    expect(state.quests.map(id => state.stores.quest.get(id)!.phase).filter(phase => phase === 'gathering')).toHaveLength(1);
  });

  it('is called off when a member walled in has not arrived after an hour', () => {
    const { ctx, quest, questId, state, step } = guildInTheHall();
    proposeQuest(state, ctx);
    advanceExpeditions(state, ctx);
    const members = partyOf(state, questId);
    // Others stand on every tile around one of them, and never move.
    placeBody(state, members[1]!, { x: 22, y: 13 }, 'down');
    for (const x of [21, 22, 23]) {
      for (const y of [12, 13, 14]) {
        if (x !== 22 || y !== 13)
          placeBody(state, state.world.createEntity(), { x, y }, 'down');
      }
    }

    while (state.tick < TICKS_PER_HOUR - 1) step();
    expect(quest().phase).toBe('gathering');
    step();

    expect(quest().phase).toBe('open');
    expect(partyOf(state, questId)).toEqual([]);
    expect(members.map(id => state.stores.activity.get(id)!.state)).toEqual(['idle', 'idle']);
    expect(members.map(id => state.plans.get(id)!.task)).toEqual([undefined, undefined]);
    expect(ctx.chronicle.recent().filter(event => event.type === 'partyDeparted')).toEqual([]);
    expect(ctx.chronicle.recent().at(-1)).toMatchObject({ quest: questId, type: 'partyCalledOff' });
  });
});
