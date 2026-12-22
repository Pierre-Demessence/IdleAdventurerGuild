// Outside `sim/` and `ui/`: it runs the simulation and reads the UI's wording,
// which neither lint boundary allows from the other side.
import type { ChronicleEvent } from './sim/chronicle.ts';
import type { ChronicleKind } from './ui/narrate.ts';

import { describe, expect, it } from 'vitest';
import chronicleText from './sim/__snapshots__/golden-seed-42.chronicle.txt?raw';
import { Simulation } from './sim/simulation.ts';
import { eventKind, narrate } from './ui/narrate.ts';

const line = (event: ChronicleEvent): string => `${event.tick} ${eventKind(event)} ${narrate(event)}`;

describe('narration', () => {
  it('tells seed 42 exactly as the recorded chronicle does', () => {
    const sim = new Simulation({ rosterSize: 8, seed: 42 });
    const lines: string[] = [];
    sim.chronicle.subscribe(event => lines.push(line(event)));
    for (let i = 0; i < 5000; i++) sim.step();

    // Git may check the file out with CRLF endings.
    expect(`${lines.join('\n')}\n`).toBe(chronicleText.replaceAll('\r\n', '\n'));
  });

  // Recorded while the simulation is built, so no subscriber of the run above hears it.
  it('tells the opening of the guild', () => {
    const [opening] = new Simulation({ rosterSize: 8, seed: 42 }).chronicle.recent();

    expect(line(opening)).toBe('0 guild The guild opens its doors with 8 adventurers.');
  });

  it('files each type of event under its category', () => {
    const categories: Record<ChronicleEvent['type'], ChronicleKind> = {
      adventurerFell: 'combat',
      adventurerJoined: 'adventurer',
      adventurerLevelled: 'adventurer',
      adventurerRecovered: 'adventurer',
      encounterResolved: 'combat',
      guildOpened: 'guild',
      itemBought: 'economy',
      itemSold: 'economy',
      lootKept: 'economy',
      partyDeparted: 'quest',
      partyLost: 'combat',
      partyReturned: 'quest',
    };

    for (const [type, category] of Object.entries(categories))
      expect(eventKind({ type } as ChronicleEvent), type).toBe(category);
  });
});
