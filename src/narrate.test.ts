// Outside `sim/` and `ui/`: it runs the simulation and reads the UI's wording,
// which neither lint boundary allows from the other side.
import type { ChronicleEvent, ChronicleFact } from './sim/chronicle.ts';
import type { ChronicleKind } from './ui/narrate.ts';

import { describe, expect, it } from 'vitest';
import { Simulation } from './sim/simulation.ts';
import { eventKind, narrate } from './ui/narrate.ts';

const tell = (fact: ChronicleFact): string => narrate({ ...fact, id: 1, tick: 0 });

describe('narration', () => {
  it('tells each type of event', () => {
    const cases: Record<ChronicleEvent['type'], [ChronicleFact, string]> = {
      adventurerFell: [{ adventurer: 1, name: 'Mara', type: 'adventurerFell' }, 'Mara falls in battle.'],
      adventurerJoined: [{ adventurer: 1, name: 'Mara', type: 'adventurerJoined' }, 'Mara joins the guild.'],
      adventurerLevelled: [{ adventurer: 1, level: 3, name: 'Mara', type: 'adventurerLevelled' }, 'Mara reaches level 3.'],
      adventurerRecovered: [{ adventurer: 1, name: 'Mara', type: 'adventurerRecovered' }, 'Mara has fully recovered.'],
      encounterResolved: [{ quest: 2, success: true, type: 'encounterResolved' }, 'The encounter is won; the party heads home.'],
      guildOpened: [{ adventurers: 8, type: 'guildOpened' }, 'The guild opens its doors with 8 adventurers.'],
      itemBought: [{ adventurer: 1, itemName: 'Fine Bow', name: 'Mara', price: 40, type: 'itemBought' }, 'Mara buys Fine Bow (40g).'],
      itemSold: [{ adventurer: 1, itemName: 'Fine Bow', name: 'Mara', paid: 20, type: 'itemSold' }, 'Mara sells Fine Bow to the guild (20g).'],
      lootKept: [{ adventurer: 1, itemName: 'Fine Bow', name: 'Mara', type: 'lootKept' }, 'Mara keeps Fine Bow from the haul.'],
      partyCalledOff: [{ quest: 2, questType: 'escort', type: 'partyCalledOff' }, 'The party to escort a caravan is called off.'],
      partyDeparted: [{ members: [1, 3], quest: 2, questType: 'escort', tier: 4, type: 'partyDeparted' }, 'A party of 2 sets out to escort a caravan (tier 4).'],
      partyLost: [{ quest: 2, questType: 'gather', type: 'partyLost' }, 'A whole party is lost trying to gather rare herbs — none return.'],
      partyReturned: [{ quest: 2, questType: 'retrieve', rewardGold: 75, success: true, type: 'partyReturned' }, 'The party returns victorious from the quest to retrieve an artifact (+75g).'],
    };

    for (const [type, [fact, sentence]] of Object.entries(cases))
      expect(tell(fact), type).toBe(sentence);
  });

  it('tells a defeat and a nameless death', () => {
    expect(tell({ adventurer: 1, type: 'adventurerFell' })).toBe('An adventurer falls in battle.');
    expect(tell({ quest: 2, success: false, type: 'encounterResolved' })).toBe('The party is beaten back and retreats.');
    expect(tell({ quest: 2, questType: 'huntBounty', rewardGold: 75, success: false, type: 'partyReturned' }))
      .toBe('The party returns empty-handed from the quest to hunt a bounty.');
  });

  // Recorded while the simulation is built, so no subscriber ever hears it.
  it('records the opening of the guild', () => {
    const [opening] = new Simulation({ seed: 42 }).chronicle.recent();

    expect(opening).toEqual({ adventurers: 8, id: 1, tick: 0, type: 'guildOpened' });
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
      partyCalledOff: 'quest',
      partyDeparted: 'quest',
      partyLost: 'combat',
      partyReturned: 'quest',
    };

    for (const [type, category] of Object.entries(categories))
      expect(eventKind({ type } as ChronicleEvent), type).toBe(category);
  });
});
