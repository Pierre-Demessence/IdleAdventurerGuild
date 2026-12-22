import type { EntityId } from '@pierre/ecs/entity-id';

import type { SimContext, SimState, SimSystem } from '../state.ts';

import { deriveCombat } from '../character/derive.ts';
import { rollAdventurer } from '../character/roll.ts';
import { TICKS_PER_HOUR } from '../config.ts';

export function spawnAdventurer(state: SimState, ctx: SimContext): EntityId {
  const rolled = rollAdventurer(ctx.rng);
  const combat = deriveCombat({ archetype: rolled.archetype, level: 1, stats: rolled.stats });
  const id = state.world.spawn({
    name: 'adventurer',
    components: {
      activity: { state: 'idle' },
      identity: { archetype: rolled.archetype, name: rolled.name },
      progress: { level: 1, xp: 0 },
      stats: rolled.stats,
      vitals: { hp: combat.maxHp, maxHp: combat.maxHp },
      wallet: { gold: 0 },
    },
  });
  state.equipment.set(id, {});
  state.roster.push(id);
  return id;
}

export function seedRoster(state: SimState, ctx: SimContext, count: number): void {
  for (let i = 0; i < count; i++) spawnAdventurer(state, ctx);
  ctx.chronicle.record(0, { type: 'guildOpened', adventurers: count });
}

export function removeAdventurer(state: SimState, id: EntityId): void {
  // A fallen adventurer's gear stays in the world, back on the guild's shelves.
  const set = state.equipment.get(id);
  if (set) {
    for (const item of [set.weapon, set.armor, set.accessory]) {
      if (item)
        state.guild.shopStock.push(item);
    }
  }
  state.world.destroyEntity(id);
  state.equipment.delete(id);
  const index = state.roster.indexOf(id);
  if (index >= 0)
    state.roster.splice(index, 1);
}

/** New adventurers drift in; the chance falls to 0 at the soft cap. */
export const recruit: SimSystem = (state, ctx) => {
  if (state.roster.length >= ctx.config.rosterHardCap)
    return;
  // Chance falls to 0 at the soft cap, so population settles below it; the hard cap is a ceiling.
  const chance = (ctx.config.recruitChancePerHour / TICKS_PER_HOUR) * (1 - state.roster.length / ctx.config.rosterSoftCap);
  if (chance <= 0 || ctx.rng() >= chance)
    return;
  const id = spawnAdventurer(state, ctx);
  const identity = state.stores.identity.get(id);
  if (identity)
    ctx.chronicle.record(state.tick, { type: 'adventurerJoined', adventurer: id, name: identity.name });
};
