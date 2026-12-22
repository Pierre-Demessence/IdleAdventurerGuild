import type { EntityId } from '@pierre/ecs/entity-id';

import type { Archetype } from '../character/archetypes.ts';
import type { SimContext, SimState, SimSystem } from '../state.ts';

import { pick } from '@pierre/ecs/modules/rng';
import { deriveCombat } from '../character/derive.ts';
import { apart, rarestLooks } from '../character/looks.ts';
import { rollAdventurer } from '../character/roll.ts';
import { TICKS_PER_HOUR } from '../config.ts';
import { arriveByRoad } from '../place/walking.ts';
import { settle, takeBed } from './daily-life.ts';

/** The living members of a class, in the order they joined. */
function classmates(state: SimState, archetype: Archetype): EntityId[] {
  return state.roster.filter(id => state.stores.identity.get(id)?.archetype === archetype);
}

const looksOf = (state: SimState, ids: readonly EntityId[]): number[] => ids.map(id => state.stores.identity.get(id)!.look);

export function spawnAdventurer(state: SimState, ctx: SimContext): EntityId {
  const rolled = rollAdventurer(ctx.rng);
  const combat = deriveCombat({ archetype: rolled.archetype, level: 1, stats: rolled.stats });
  const look = pick(rarestLooks(looksOf(state, classmates(state, rolled.archetype))), ctx.rng)!;
  const id = state.world.spawn({
    name: 'adventurer',
    components: {
      activity: { state: 'idle' },
      identity: { archetype: rolled.archetype, look, name: rolled.name },
      progress: { level: 1, xp: 0 },
      stats: rolled.stats,
      vitals: { hp: combat.maxHp, maxHp: combat.maxHp },
      wallet: { gold: 0 },
    },
  });
  state.equipment.set(id, {});
  takeBed(state, ctx, id);
  state.roster.push(id);
  return id;
}

export function seedRoster(state: SimState, ctx: SimContext, count: number): void {
  for (let i = 0; i < count; i++) settle(state, ctx, spawnAdventurer(state, ctx));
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
  const archetype = state.stores.identity.get(id)?.archetype;
  state.world.destroyEntity(id);
  state.equipment.delete(id);
  state.nights.delete(id);
  state.plans.delete(id);
  state.returnedAt.delete(id);
  const index = state.roster.indexOf(id);
  if (index >= 0)
    state.roster.splice(index, 1);
  if (archetype)
    keepApart(state, archetype);
}

/** A death can leave two of a class looking alike while a look goes unworn. */
function keepApart(state: SimState, archetype: Archetype): void {
  const ids = classmates(state, archetype);
  const looks = apart(looksOf(state, ids));
  ids.forEach((id, i) => {
    const identity = state.stores.identity.get(id)!;
    identity.look = looks[i]!;
    state.stores.identity.set(id, identity);
  });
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
  arriveByRoad(state, id);
  const identity = state.stores.identity.get(id);
  if (identity)
    ctx.chronicle.record(state.tick, { type: 'adventurerJoined', adventurer: id, name: identity.name });
};
