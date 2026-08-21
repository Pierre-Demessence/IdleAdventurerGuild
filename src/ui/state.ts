import type { ChronicleEntry } from '../sim/chronicle.ts';

import type { RosterSnapshot } from '../sim/snapshot.ts';
import { signal } from '@preact/signals';

import { attachConsoleObserver } from '../observers/console-observer.ts';
import { SimDriver } from '../sim/driver.ts';
import { Simulation } from '../sim/simulation.ts';

const REFRESH_MS = 200;
const MAX_LOG = 200;

const sim = new Simulation({ rosterSize: 8, seed: 1 });
const driver = new SimDriver(sim);

export const roster = signal<RosterSnapshot>(sim.snapshot());
export const chronicle = signal<readonly ChronicleEntry[]>(sim.chronicle.recent(MAX_LOG));
export const speed = signal(driver.speed);
export const selectedId = signal<number | undefined>(undefined);

export function setSpeed(multiplier: number): void {
  driver.setSpeed(multiplier);
  speed.value = driver.speed;
}

export function select(id: number): void {
  selectedId.value = id;
}

/** Starts the sim and begins mirroring its state into signals. Read-only. */
export function startUi(): void {
  attachConsoleObserver(sim);
  sim.chronicle.subscribe(() => {
    chronicle.value = sim.chronicle.recent(MAX_LOG);
  });
  setInterval(() => {
    roster.value = sim.snapshot();
  }, REFRESH_MS);
  driver.start();
}
