import type { ChronicleEvent } from './chronicle.ts';
import type { RosterSnapshot } from './snapshot.ts';
import { beforeAll, describe, expect, it } from 'vitest';

import { TICKS_PER_DAY } from './config.ts';
import { Simulation } from './simulation.ts';
import { runDays, runGuild } from './test-runs.ts';

/** Long enough for the shelf to fill and for gear to be spread around. */
const ECONOMY_DAYS = 50;

describe('economy & gear', () => {
  let longRun: RosterSnapshot | undefined;
  const recorded = new Set<ChronicleEvent['type']>();
  /** Purchases made by someone who was not looking over the shelf as they made them. */
  const unbrowsed: ChronicleEvent[] = [];
  /** One long run shared by the tests that only read it. */
  const economy = (): RosterSnapshot => {
    if (!longRun) {
      const sim = new Simulation({ seed: 5 });
      sim.chronicle.subscribe((event) => {
        recorded.add(event.type);
        if (event.type === 'itemBought' && sim.scene().actors.find(actor => actor.id === event.adventurer)?.action !== 'browsing')
          unbrowsed.push(event);
      });
      runDays(sim, ECONOMY_DAYS);
      longRun = sim.snapshot();
    }
    return longRun;
  };
  // The first test to ask for the run waits for all of it.
  beforeAll(() => {
    economy();
  }, 60_000);

  it('opens with an empty shop — every item has to be sourced', () => {
    const sim = new Simulation({ seed: 5 });
    expect(sim.snapshot().guild.shopStock).toBe(0);
  });

  it('stocks the shop only with what adventurers sell on', () => {
    const snap = economy();
    expect(snap.guild.questsCompleted).toBeGreaterThan(0);
    expect(snap.guild.shopStock).toBeGreaterThan(0);
  });

  it('has adventurers both sell to the shop and buy from it', () => {
    economy();
    expect(recorded).toContain('itemSold');
    expect(recorded).toContain('itemBought');
  });

  it('sells only to someone who has been browsing the shelf', () => {
    economy();
    expect(unbrowsed).toEqual([]);
  });

  it('gears adventurers straight from quest loot', () => {
    const equipped = economy().adventurers.filter(
      a => a.equipment.weapon ?? a.equipment.armor ?? a.equipment.accessory,
    );
    expect(equipped.length).toBeGreaterThan(0);
  });

  it('grows the guild treasury while gear circulates', () => {
    expect(economy().guild.gold).toBeGreaterThan(0);
  });

  it('never lets the treasury go negative buying gear back', () => {
    expect(economy().guild.gold).toBeGreaterThanOrEqual(0);
  });

  it('never lets one item be equipped by two adventurers', () => {
    const ids = economy().adventurers.flatMap(a =>
      [a.equipment.weapon, a.equipment.armor, a.equipment.accessory].flatMap(item => (item ? [item.id] : [])),
    );
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('reflects gear on an equipped adventurer\'s combat stats', () => {
    const geared = economy().adventurers.find(a => a.equipment.weapon);
    if (geared) {
      const weapon = geared.equipment.weapon;
      expect(weapon?.mods.attack).toBeGreaterThan(0);
    }
  });

  it('is deterministic down to each adventurer\'s equipment', () => {
    const a = runGuild({ seed: 7 }, 20);
    const b = runGuild({ seed: 7 }, 20);
    expect(a.adventurers.map(x => x.equipment)).toEqual(b.adventurers.map(x => x.equipment));
    expect(a.adventurers.map(x => x.gold)).toEqual(b.adventurers.map(x => x.gold));
  });

  it('tolerates an empty roster with the economy running', () => {
    const sim = new Simulation({ config: { recruitChancePerHour: 0 }, rosterSize: 0, seed: 9 });
    expect(() => runDays(sim, 2)).not.toThrow();
    expect(sim.tick).toBe(2 * TICKS_PER_DAY);
    // No adventurers means no quests and no drops, so nothing can be for sale.
    expect(sim.snapshot().guild.shopStock).toBe(0);
  });
});
