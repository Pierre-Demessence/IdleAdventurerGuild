/**
 * The Chronicle is the history of the guild: typed events saying who did what.
 * The sim records facts, never prose; `src/ui/narrate.ts` turns an event into a
 * sentence. Observers (console, UI) subscribe and render events. It holds no
 * game logic and never feeds back into the simulation, so deleting every
 * observer leaves the sim behaviour identical.
 */

import type { QuestType } from './quest/quests.ts';

/**
 * What happened, as data. Names are copied rather than looked up by id, so an
 * event can still be told after what it names is destroyed (a fallen
 * adventurer, a finished quest, a sold item).
 */
export type ChronicleFact
  = | { readonly type: 'adventurerFell'; readonly adventurer: number; readonly name?: string }
    | { readonly type: 'adventurerJoined'; readonly adventurer: number; readonly name: string }
    | { readonly type: 'adventurerLevelled'; readonly adventurer: number; readonly level: number; readonly name: string }
    | { readonly type: 'adventurerRecovered'; readonly adventurer: number; readonly name: string }
    | { readonly type: 'encounterResolved'; readonly quest: number; readonly success: boolean }
    | { readonly type: 'guildOpened'; readonly adventurers: number }
    | { readonly type: 'itemBought'; readonly adventurer: number; readonly itemName: string; readonly name: string; readonly price: number }
    | { readonly type: 'itemSold'; readonly adventurer: number; readonly itemName: string; readonly name: string; readonly paid: number }
    | { readonly type: 'lootKept'; readonly adventurer: number; readonly itemName: string; readonly name: string }
    | { readonly type: 'partyCalledOff'; readonly quest: number; readonly questType: QuestType }
    | { readonly type: 'partyDeparted'; readonly members: readonly number[]; readonly quest: number; readonly questType: QuestType; readonly tier: number }
    | { readonly type: 'partyLost'; readonly quest: number; readonly questType: QuestType }
    | { readonly type: 'partyReturned'; readonly quest: number; readonly questType: QuestType; readonly rewardGold: number; readonly success: boolean };

export type ChronicleEvent = ChronicleFact & {
  /** Counts up from 1, so two events of one tick can be told apart. */
  readonly id: number;
  readonly tick: number;
};

export type ChronicleObserver = (event: ChronicleEvent) => void;

export class Chronicle {
  private readonly events: ChronicleEvent[] = [];
  private readonly maxEvents: number;
  private nextId = 1;
  private readonly observers = new Set<ChronicleObserver>();

  constructor(maxEvents = 1000) {
    this.maxEvents = maxEvents;
  }

  record(tick: number, fact: ChronicleFact): void {
    const event: ChronicleEvent = { id: this.nextId++, tick, ...fact };
    this.events.push(event);
    if (this.events.length > this.maxEvents)
      this.events.shift();
    for (const observe of this.observers) observe(event);
  }

  recent(count = 20): readonly ChronicleEvent[] {
    return this.events.slice(-count);
  }

  subscribe(observer: ChronicleObserver): () => void {
    this.observers.add(observer);
    return () => this.observers.delete(observer);
  }
}
