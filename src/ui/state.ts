import type { ChronicleEvent } from '../sim/chronicle.ts';

import type { RosterSnapshot, SceneSnapshot } from '../sim/snapshot.ts';
import type { ChronicleKind } from './narrate.ts';
import { signal } from '@preact/signals';

import { attachConsoleObserver } from '../observers/console-observer.ts';
import { SimDriver } from '../runtime/driver.ts';
import { Simulation } from '../sim/simulation.ts';

const REFRESH_MS = 200;
const MAX_LOG = 200;

/** Prefix for remembered window geometry, so a layout reset can find every key. */
const WINDOW_STORAGE_PREFIX = 'iag.window.';

const sim = new Simulation({ seed: 1 });
const driver = new SimDriver(sim);

export const roster = signal<RosterSnapshot>(sim.snapshot());
export const chronicle = signal<readonly ChronicleEvent[]>(sim.chronicle.recent(MAX_LOG));
export const speed = signal(driver.speed);

/**
 * What the map draws this frame. It reads the simulation itself: the mirrored
 * signals are too far apart for anyone to glide between them.
 */
export function sceneFrame(): { alpha: number; scene: SceneSnapshot } {
  return { alpha: driver.alpha, scene: sim.scene() };
}

export type PanelId = 'chronicle' | 'credits' | 'market' | 'quests' | 'roster';

/**
 * The panels the rail has open: windows over the map, or stacked under it on a
 * narrow screen. Every one is closable, so what is open has to live somewhere.
 */
export const openPanels = signal<readonly PanelId[]>(['chronicle']);

/** Adventurer ids whose sheet window is open. Several may be open at once. */
export const openSheets = signal<readonly number[]>([]);

/** Quest ids whose detail window is open. */
export const openQuests = signal<readonly number[]>([]);

/**
 * Which chronicle categories the log shows. Empty means everything, which is the
 * default: an idle game's log is for reading, not for configuring.
 */
export const chronicleKinds = signal<readonly ChronicleKind[]>([]);

export function setSpeed(multiplier: number): void {
  driver.setSpeed(multiplier);
  speed.value = driver.speed;
}

function toggled<T>(list: readonly T[], id: T): readonly T[] {
  return list.includes(id) ? list.filter(open => open !== id) : [...list, id];
}

export function togglePanel(id: PanelId): void {
  openPanels.value = toggled(openPanels.value, id);
}

export function closePanel(id: PanelId): void {
  openPanels.value = openPanels.value.filter(open => open !== id);
}

export function toggleSheet(id: number): void {
  openSheets.value = toggled(openSheets.value, id);
}

export function closeSheet(id: number): void {
  openSheets.value = openSheets.value.filter(open => open !== id);
}

export function toggleQuest(id: number): void {
  openQuests.value = toggled(openQuests.value, id);
}

export function closeQuest(id: number): void {
  openQuests.value = openQuests.value.filter(open => open !== id);
}

export function toggleChronicleKind(kind: ChronicleKind): void {
  chronicleKinds.value = chronicleKinds.value.includes(kind)
    ? chronicleKinds.value.filter(active => active !== kind)
    : [...chronicleKinds.value, kind];
}

/**
 * Bumping this remounts the window layer, which is how a layout reset re-reads
 * each window's defaults. A `key` rather than a page reload: a reload would also
 * restart the simulation and close the panels.
 */
export const layoutEpoch = signal(0);

/**
 * Forgets every remembered window position and size and remounts the windows, so
 * they return to their defaults. Window geometry is read once, when a window
 * mounts, so clearing storage alone would not move anything already on screen.
 */
export function resetWindowLayout(): void {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(WINDOW_STORAGE_PREFIX))
      localStorage.removeItem(key);
  }
  layoutEpoch.value += 1;
}

/** Starts the sim and begins mirroring its state into signals. Read-only. */
export function startUi(): void {
  if (import.meta.env.DEV)
    attachConsoleObserver(sim);
  sim.chronicle.subscribe(() => {
    chronicle.value = sim.chronicle.recent(MAX_LOG);
  });
  setInterval(() => {
    // Nothing changes between two ticks, so a paused guild redraws nothing.
    if (sim.tick !== roster.value.tick)
      roster.value = sim.snapshot();
  }, REFRESH_MS);
  driver.start();
}
