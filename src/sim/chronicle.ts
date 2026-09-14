/**
 * The Chronicle is the narrated history of the guild — the fun-to-read
 * stream of "who did what". It is the primary observability surface:
 * observers (console, UI) subscribe and render entries. It holds no
 * game logic and never feeds back into the simulation, so deleting every
 * observer leaves the sim behaviour identical.
 */

/**
 * Which stream an entry belongs to. Deliberately mirrors the design axes
 * (`docs/design/index.md`) one-for-one, so a new system either lands in an
 * existing category or clearly needs a new axis rather than a new bucket.
 *
 * Observer-only: nothing in the simulation branches on this.
 */
export type ChronicleKind = 'adventurer' | 'combat' | 'economy' | 'guild' | 'quest';

export interface ChronicleEntry {
  readonly kind: ChronicleKind;
  readonly message: string;
  readonly tick: number;
}

export type ChronicleObserver = (entry: ChronicleEntry) => void;

export class Chronicle {
  private readonly entries: ChronicleEntry[] = [];
  private readonly maxEntries: number;
  private readonly observers = new Set<ChronicleObserver>();

  constructor(maxEntries = 1000) {
    this.maxEntries = maxEntries;
  }

  record(tick: number, kind: ChronicleKind, message: string): void {
    const entry: ChronicleEntry = { kind, message, tick };
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries)
      this.entries.shift();
    for (const observe of this.observers) observe(entry);
  }

  recent(count = 20): readonly ChronicleEntry[] {
    return this.entries.slice(-count);
  }

  subscribe(observer: ChronicleObserver): () => void {
    this.observers.add(observer);
    return () => this.observers.delete(observer);
  }
}
