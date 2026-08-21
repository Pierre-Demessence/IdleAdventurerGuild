import { attachConsoleObserver } from './observers/console-observer.ts';
import { SimDriver } from './sim/driver.ts';
import { Simulation } from './sim/simulation.ts';

const sim = new Simulation({ rosterSize: 8, seed: 1 });
const driver = new SimDriver(sim);

attachConsoleObserver(sim);

const log = document.querySelector<HTMLDivElement>('#log');
const status = document.querySelector<HTMLSpanElement>('#status');

sim.chronicle.subscribe((entry) => {
  if (!log)
    return;
  const line = document.createElement('div');
  line.innerHTML = `<span class="tick">t${entry.tick}</span>  ${entry.message}`;
  log.append(line);
  log.scrollTop = log.scrollHeight;
});

function refreshStatus(): void {
  if (status)
    status.textContent = `tick ${sim.tick} · speed ${driver.speed}×`;
}

for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-speed]')) {
  button.addEventListener('click', () => {
    driver.setSpeed(Number(button.dataset.speed));
    refreshStatus();
  });
}

setInterval(refreshStatus, 250);
driver.start();
refreshStatus();
