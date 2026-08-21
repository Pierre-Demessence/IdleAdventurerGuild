import type { AdventurerSnapshot } from '../sim/snapshot.ts';

import { chronicle, roster, select, selectedId, setSpeed, speed } from './state.ts';

const SPEEDS = [0, 1, 4, 16];

function Meter({ value, max, kind }: { kind: string; max: number; value: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div class="meter">
      <div class={`meter-fill ${kind}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function Controls() {
  const snap = roster.value;
  return (
    <header class="controls">
      <strong>Idle Adventurer Guild</strong>
      <div class="speed-buttons">
        {SPEEDS.map(s => (
          <button
            key={s}
            class={speed.value === s ? 'active' : ''}
            onClick={() => setSpeed(s)}
          >
            {s === 0 ? 'Pause' : `${s}×`}
          </button>
        ))}
      </div>
      <span class="status">
        tick
        {' '}
        {snap.tick}
        {' · '}
        {snap.adventurers.length}
        {' adventurers'}
      </span>
    </header>
  );
}

function RosterRow({ a }: { a: AdventurerSnapshot }) {
  return (
    <tr class={selectedId.value === a.id ? 'selected' : ''} onClick={() => select(a.id)}>
      <td>{a.name}</td>
      <td class="muted">
        {a.archetype}
        {' · '}
        {a.role}
      </td>
      <td class="num">{a.level}</td>
      <td>
        <Meter kind="hp" max={a.maxHp} value={a.hp} />
      </td>
      <td>
        <Meter kind="xp" max={a.xpForNext} value={a.xp} />
      </td>
    </tr>
  );
}

function RosterTable() {
  return (
    <table class="roster">
      <thead>
        <tr>
          <th>Name</th>
          <th>Class</th>
          <th class="num">Lv</th>
          <th>HP</th>
          <th>XP</th>
        </tr>
      </thead>
      <tbody>
        {roster.value.adventurers.map(a => <RosterRow key={a.id} a={a} />)}
      </tbody>
    </table>
  );
}

function Inspector() {
  const a = roster.value.adventurers.find(x => x.id === selectedId.value);
  if (!a)
    return <aside class="inspector empty">Select an adventurer to inspect.</aside>;
  return (
    <aside class="inspector">
      <h2>{a.name}</h2>
      <p class="muted">
        {a.archetype}
        {' · '}
        {a.role}
        {' · level '}
        {a.level}
      </p>
      <dl class="stat-grid">
        <div>
          <dt>STR</dt>
          <dd>{a.stats.str}</dd>
        </div>
        <div>
          <dt>DEX</dt>
          <dd>{a.stats.dex}</dd>
        </div>
        <div>
          <dt>INT</dt>
          <dd>{a.stats.int}</dd>
        </div>
        <div>
          <dt>VIT</dt>
          <dd>{a.stats.vit}</dd>
        </div>
        <div>
          <dt>ATK</dt>
          <dd>{a.combat.attack}</dd>
        </div>
        <div>
          <dt>DEF</dt>
          <dd>{a.combat.defense}</dd>
        </div>
        <div>
          <dt>SPD</dt>
          <dd>{a.combat.speed}</dd>
        </div>
        <div>
          <dt>HP</dt>
          <dd>
            {a.hp}
            /
            {a.maxHp}
          </dd>
        </div>
      </dl>
      <div class="inspector-bar">
        <span class="muted">
          XP
          {' '}
          {a.xp}
          {' / '}
          {a.xpForNext}
        </span>
        <Meter kind="xp" max={a.xpForNext} value={a.xp} />
      </div>
    </aside>
  );
}

function ChronicleLog() {
  return (
    <section class="chronicle">
      {chronicle.value.map((e, i) => (
        <div key={`${e.tick}-${i}`}>
          <span class="tick">
            t
            {e.tick}
          </span>
          {'  '}
          {e.message}
        </div>
      ))}
    </section>
  );
}

export function App() {
  return (
    <div class="app">
      <Controls />
      <main class="layout">
        <RosterTable />
        <Inspector />
      </main>
      <ChronicleLog />
    </div>
  );
}
