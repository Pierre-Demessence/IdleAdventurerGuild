import type { ChronicleEvent } from '../sim/chronicle.ts';
import type { QuestType } from '../sim/quest/quests.ts';

import { questTypeLabel } from './format.ts';

/**
 * Which stream an event belongs to, for the log's filters and colours.
 * Deliberately mirrors the design axes (`docs/design/index.md`) one-for-one, so a
 * new system either lands in an existing category or clearly needs a new axis
 * rather than a new bucket.
 */
export type ChronicleKind = 'adventurer' | 'combat' | 'economy' | 'guild' | 'quest';

const EVENT_KINDS: Record<ChronicleEvent['type'], ChronicleKind> = {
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

export function eventKind(event: ChronicleEvent): ChronicleKind {
  return EVENT_KINDS[event.type];
}

/** The quest type as it reads mid-sentence. */
function questPhrase(type: QuestType): string {
  return questTypeLabel(type).toLowerCase();
}

/** The sentence that tells one event. */
export function narrate(event: ChronicleEvent): string {
  switch (event.type) {
    case 'adventurerFell':
      return `${event.name ?? 'An adventurer'} falls in battle.`;
    case 'adventurerJoined':
      return `${event.name} joins the guild.`;
    case 'adventurerLevelled':
      return `${event.name} reaches level ${event.level}.`;
    case 'adventurerRecovered':
      return `${event.name} has fully recovered.`;
    case 'encounterResolved':
      return event.success ? 'The encounter is won; the party heads home.' : 'The party is beaten back and retreats.';
    case 'guildOpened':
      return `The guild opens its doors with ${event.adventurers} adventurers.`;
    case 'itemBought':
      return `${event.name} buys ${event.itemName} (${event.price}g).`;
    case 'itemSold':
      return `${event.name} sells ${event.itemName} to the guild (${event.paid}g).`;
    case 'lootKept':
      return `${event.name} keeps ${event.itemName} from the haul.`;
    case 'partyCalledOff':
      return `The party to ${questPhrase(event.questType)} is called off.`;
    case 'partyDeparted':
      return `A party of ${event.members.length} sets out to ${questPhrase(event.questType)} (tier ${event.tier}).`;
    case 'partyLost':
      return `A whole party is lost trying to ${questPhrase(event.questType)} — none return.`;
    case 'partyReturned':
      return event.success
        ? `The party returns victorious from the quest to ${questPhrase(event.questType)} (+${event.rewardGold}g).`
        : `The party returns empty-handed from the quest to ${questPhrase(event.questType)}.`;
  }
}
