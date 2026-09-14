import type { EquipSlot, ItemMods } from '../sim/economy/items.ts';

import type { AdventurerSnapshot, QuestSnapshot } from '../sim/snapshot.ts';
import { chronicle, roster, select, selectedId, setSpeed, speed } from './state.ts';

const SPEEDS = [0, 1, 4, 16];

const EQUIP_SLOTS: readonly EquipSlot[] = ['weapon', 'armor', 'accessory'];

function modSummary(mods: ItemMods): string {
  const parts: string[] = [];
  if (mods.attack)
    parts.push(`+${mods.attack} ATK`);
  if (mods.defense)
    parts.push(`+${mods.defense} DEF`);
  if (mods.maxHp)
    parts.push(`+${mods.maxHp} HP`);
  if (mods.speed)
    parts.push(`+${mods.speed} SPD`);
  return parts.join(' · ');
}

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
        {snap.guild.gold}
        {'g · '}
        {snap.guild.questsCompleted}
        {' quests · '}
        {snap.guild.rosterSize}
        {' adventurers · second-hand '}
        {snap.guild.shopStock}
        {' · tick '}
        {snap.tick}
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
      <td class={`activity ${a.activity}`}>{a.activity === 'onQuest' ? 'on quest' : a.activity}</td>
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
          <th>Status</th>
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

function QuestRow({ q }: { q: QuestSnapshot }) {
  const phase = q.phase === 'open' ? 'open' : q.phase === 'outbound' ? 'travelling' : q.phase === 'returning' ? 'returning' : 'done';
  return (
    <li class="quest">
      <span class="quest-title">
        T
        {q.tier}
        {' '}
        {q.type}
      </span>
      <span class="muted quest-meta">
        {q.partySize > 0 ? `party ${q.partySize} · ` : ''}
        {phase}
        {' · '}
        {q.rewardGold}
        g
      </span>
      <Meter kind="xp" max={1} value={q.progress} />
    </li>
  );
}

function QuestBoard() {
  return (
    <section class="quest-board">
      <h3>Quest board</h3>
      <ul>
        {roster.value.quests.map(q => <QuestRow key={q.id} q={q} />)}
      </ul>
    </section>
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
      <div class="gear">
        <h3>
          Gear
          <span class="muted">
            {' · '}
            {a.gold}
            g
          </span>
        </h3>
        <ul>
          {EQUIP_SLOTS.map((slot) => {
            const item = a.equipment[slot];
            return (
              <li key={slot}>
                <span class="muted gear-slot">{slot}</span>
                {item
                  ? (
                      <span>
                        {item.name}
                        {' '}
                        <span class="muted">{modSummary(item.mods)}</span>
                      </span>
                    )
                  : <span class="muted">—</span>}
              </li>
            );
          })}
        </ul>
      </div>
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
        <div class="left-column">
          <RosterTable />
          <QuestBoard />
        </div>
        <Inspector />
      </main>
      <ChronicleLog />
    </div>
  );
}
