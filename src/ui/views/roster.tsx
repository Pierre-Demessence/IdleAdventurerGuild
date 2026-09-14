import type { AdventurerSnapshot } from '../../sim/snapshot.ts';
import { activityLabel, activityTone, archetypeLabel, cx, hpTone, roleLabel } from '../format.ts';
import { Badge, MeterLine, Panel } from '../primitives/index.ts';
import { openSheets, roster, toggleSheet } from '../state.ts';
import styles from './roster.module.css';

function AdventurerCard({ adventurer }: { readonly adventurer: AdventurerSnapshot }) {
  const open = openSheets.value.includes(adventurer.id);
  // One concise name for the whole card; the bars below are presentational.
  // Numbers stay ungrouped so a screen reader does not read them as a list.
  const summary = [
    adventurer.name,
    `${archetypeLabel(adventurer.archetype)} ${roleLabel(adventurer.role)}`,
    `level ${adventurer.level}`,
    activityLabel(adventurer.activity),
    `${adventurer.hp} of ${adventurer.maxHp} health`,
    `${adventurer.xp} of ${adventurer.xpForNext} experience`,
    open ? 'sheet open' : 'sheet closed',
  ].join(', ');
  return (
    <li>
      <button
        aria-label={summary}
        aria-pressed={open}
        class={cx(styles.card, open && styles.open)}
        type="button"
        onClick={() => toggleSheet(adventurer.id)}
      >
        <span class={styles.top}>
          <span class={styles.name}>{adventurer.name}</span>
          <span class={styles.level}>
            Lv
            {' '}
            {adventurer.level}
          </span>
        </span>
        <span class={styles.meta}>
          <span class={styles.classLine}>
            {archetypeLabel(adventurer.archetype)}
            {' · '}
            {roleLabel(adventurer.role)}
          </span>
          <Badge tone={activityTone(adventurer.activity)}>{activityLabel(adventurer.activity)}</Badge>
        </span>
        <MeterLine decorative label="HP" max={adventurer.maxHp} tone={hpTone(adventurer.hp, adventurer.maxHp)} value={adventurer.hp} />
        <MeterLine decorative label="XP" max={adventurer.xpForNext} tone="xp" value={adventurer.xp} />
      </button>
    </li>
  );
}

export function Roster() {
  const adventurers = roster.value.adventurers;
  return (
    <Panel count={adventurers.length} title="Roster">
      <ul class={styles.list}>
        {adventurers.map(adventurer => <AdventurerCard key={adventurer.id} adventurer={adventurer} />)}
      </ul>
    </Panel>
  );
}
