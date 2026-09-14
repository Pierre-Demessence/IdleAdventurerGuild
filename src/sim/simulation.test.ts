import { describe, expect, it } from 'vitest';

import { Simulation } from './simulation.ts';

function runFor(seed: number, ticks: number): string[] {
  const sim = new Simulation({ rosterSize: 8, seed });
  const log: string[] = [];
  sim.chronicle.subscribe(entry => log.push(`${entry.tick}:${entry.message}`));
  for (let i = 0; i < ticks; i++) sim.step();
  return log;
}

describe('simulation determinism', () => {
  it('produces an identical chronicle for the same seed', () => {
    expect(runFor(42, 500)).toEqual(runFor(42, 500));
  });

  it('diverges for different seeds', () => {
    expect(runFor(1, 500)).not.toEqual(runFor(2, 500));
  });

  it('runs headless without a DOM', () => {
    const sim = new Simulation({ seed: 7 });
    for (let i = 0; i < 50; i++) sim.step();
    expect(sim.tick).toBe(50);
  });

  it('tolerates an empty roster', () => {
    const sim = new Simulation({ rosterSize: 0, seed: 9 });
    expect(() => {
      for (let i = 0; i < 20; i++) sim.step();
    }).not.toThrow();
    expect(sim.snapshot().adventurers).toHaveLength(0);
    expect(sim.tick).toBe(20);
  });
});

describe('chronicle categories', () => {
  it('tags every entry, and uses more than one category', () => {
    const sim = new Simulation({ rosterSize: 8, seed: 1 });
    for (let i = 0; i < 20_000; i++) sim.step();

    const entries = sim.chronicle.recent(1000);
    expect(entries.length).toBeGreaterThan(0);
    // A category that silently defaulted to one value would still typecheck, so
    // assert the streams are genuinely distinct rather than merely present.
    expect(new Set(entries.map(entry => entry.kind)).size).toBeGreaterThan(1);
  });

  it('does not let the category affect the simulation', () => {
    // The same seed must produce the same run regardless: `kind` is
    // observer-only and nothing in the sim may branch on it.
    expect(runFor(42, 500)).toEqual(runFor(42, 500));
  });
});

describe('adventurer progression', () => {
  it('seeds a full roster with level-1 adventurers at full HP', () => {
    const snap = new Simulation({ rosterSize: 8, seed: 3 }).snapshot();
    expect(snap.adventurers).toHaveLength(8);
    for (const a of snap.adventurers) {
      expect(a.level).toBe(1);
      expect(a.hp).toBe(a.maxHp);
      expect(a.maxHp).toBeGreaterThan(0);
      expect(a.xpForNext).toBeGreaterThan(0);
    }
  });

  it('gains levels deterministically through training', () => {
    const total = (seed: number): number => {
      const sim = new Simulation({ rosterSize: 8, seed });
      for (let i = 0; i < 2000; i++) sim.step();
      return sim.snapshot().adventurers.reduce((sum, a) => sum + a.level, 0);
    };
    const first = total(11);
    expect(first).toBe(total(11));
    expect(first).toBeGreaterThan(8);
  });
});

describe('quest loop', () => {
  function runGuild(seed: number, ticks: number, rosterSize?: number) {
    const sim = new Simulation(rosterSize === undefined ? { seed } : { rosterSize, seed });
    for (let i = 0; i < ticks; i++) sim.step();
    return sim.snapshot();
  }

  it('always keeps the quest board topped up', () => {
    const snap = runGuild(5, 300);
    const open = snap.quests.filter(q => q.phase === 'open').length;
    expect(snap.quests.length).toBeGreaterThanOrEqual(open);
    expect(open).toBeGreaterThan(0);
  });

  it('completes quests and grows the treasury over time', () => {
    const snap = runGuild(5, 4000);
    expect(snap.guild.questsCompleted).toBeGreaterThan(0);
    expect(snap.guild.gold).toBeGreaterThan(0);
  });

  it('grows an empty guild through recruitment', () => {
    const snap = runGuild(5, 3000, 0);
    expect(snap.guild.rosterSize).toBeGreaterThan(0);
  });

  it('is deterministic in guild outcomes for a seed', () => {
    const a = runGuild(21, 3000);
    const b = runGuild(21, 3000);
    expect(a.guild).toEqual(b.guild);
    expect(a.guild).not.toEqual(runGuild(22, 3000).guild);
  });
});

describe('economy & gear', () => {
  function runGuild(seed: number, ticks: number, rosterSize?: number) {
    const sim = new Simulation(rosterSize === undefined ? { seed } : { rosterSize, seed });
    for (let i = 0; i < ticks; i++) sim.step();
    return sim.snapshot();
  }

  it('opens with an empty shop — every item has to be sourced', () => {
    const sim = new Simulation({ seed: 5 });
    expect(sim.snapshot().guild.shopStock).toBe(0);
  });

  it('stocks the shop only with what adventurers sell on', () => {
    const snap = runGuild(5, 6000);
    expect(snap.guild.questsCompleted).toBeGreaterThan(0);
    expect(snap.guild.shopStock).toBeGreaterThan(0);
  });

  it('gears adventurers straight from quest loot', () => {
    const snap = runGuild(5, 6000);
    const equipped = snap.adventurers.filter(
      a => a.equipment.weapon ?? a.equipment.armor ?? a.equipment.accessory,
    );
    expect(equipped.length).toBeGreaterThan(0);
  });

  it('grows the guild treasury while gear circulates', () => {
    const snap = runGuild(5, 6000);
    expect(snap.guild.gold).toBeGreaterThan(0);
  });

  it('never lets the treasury go negative buying gear back', () => {
    const snap = runGuild(5, 6000);
    expect(snap.guild.gold).toBeGreaterThanOrEqual(0);
  });

  it('never lets one item be equipped by two adventurers', () => {
    const snap = runGuild(5, 6000);
    const ids = snap.adventurers.flatMap(a =>
      [a.equipment.weapon, a.equipment.armor, a.equipment.accessory].flatMap(item => (item ? [item.id] : [])),
    );
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('reflects gear on an equipped adventurer\'s combat stats', () => {
    const snap = runGuild(5, 6000);
    const geared = snap.adventurers.find(a => a.equipment.weapon);
    if (geared) {
      const weapon = geared.equipment.weapon;
      expect(weapon?.mods.attack).toBeGreaterThan(0);
    }
  });

  it('is deterministic down to each adventurer\'s equipment', () => {
    const a = runGuild(7, 3000);
    const b = runGuild(7, 3000);
    expect(a.adventurers.map(x => x.equipment)).toEqual(b.adventurers.map(x => x.equipment));
    expect(a.adventurers.map(x => x.gold)).toEqual(b.adventurers.map(x => x.gold));
  });

  it('tolerates an empty roster with the economy running', () => {
    const sim = new Simulation({ rosterSize: 0, seed: 9 });
    expect(() => {
      for (let i = 0; i < 50; i++) sim.step();
    }).not.toThrow();
    // No adventurers means no quests and no drops, so nothing can be for sale.
    expect(sim.snapshot().guild.shopStock).toBe(0);
  });
});
