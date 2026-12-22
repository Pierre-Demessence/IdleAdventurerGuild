import { describe, expect, it } from 'vitest';

import { runGuild } from './test-runs.ts';

describe('quest loop', () => {
  it('always keeps the quest board topped up', () => {
    const snap = runGuild({ seed: 5 }, 2);
    const open = snap.quests.filter(q => q.phase === 'open').length;
    expect(snap.quests.length).toBeGreaterThanOrEqual(open);
    expect(open).toBeGreaterThan(0);
  });

  it('completes quests and grows the treasury over time', () => {
    const snap = runGuild({ seed: 5 }, 20);
    expect(snap.guild.questsCompleted).toBeGreaterThan(0);
    expect(snap.guild.gold).toBeGreaterThan(0);
  });

  it('grows an empty guild through recruitment', () => {
    const snap = runGuild({ rosterSize: 0, seed: 5 }, 5);
    expect(snap.guild.rosterSize).toBeGreaterThan(0);
  });

  it('is deterministic in guild outcomes for a seed', () => {
    const a = runGuild({ seed: 21 }, 20);
    const b = runGuild({ seed: 21 }, 20);
    expect(a.guild).toEqual(b.guild);
    expect(a.guild).not.toEqual(runGuild({ seed: 22 }, 20).guild);
  });
});
