import { cx, formatNumber } from '../format';
import { roster, setSpeed, speed } from '../state';
import styles from './guild-header.module.css';

const SPEEDS = [0, 1, 4, 16];

function speedLabel(multiplier: number): string {
  return multiplier === 0 ? 'Pause' : `${multiplier}×`;
}

/** `gold` is the only tone with a rule; keep the union narrow so typos fail loudly. */
function GuildStat({ label, tone, value }: { readonly label: string; readonly tone?: 'gold'; readonly value: string }) {
  return (
    <div class={cx(styles.stat, tone === 'gold' && styles.statGold)}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export function GuildHeader() {
  const { guild, tick } = roster.value;
  return (
    <header class={styles.header}>
      <div class={styles.brand}>
        <h1>Idle Adventurer Guild</h1>
        <p>
          tick
          {' '}
          <span class="num">{formatNumber(tick)}</span>
        </p>
      </div>

      <dl class={styles.stats}>
        <GuildStat label="Treasury" tone="gold" value={`${formatNumber(guild.gold)}g`} />
        <GuildStat label="Quests completed" value={formatNumber(guild.questsCompleted)} />
        <GuildStat label="Adventurers" value={String(guild.rosterSize)} />
        <GuildStat label="Second-hand market" value={`${formatNumber(guild.shopStock)} items`} />
      </dl>

      <div aria-label="Simulation speed" class={styles.speed} role="group">
        {SPEEDS.map(multiplier => (
          <button
            key={multiplier}
            aria-pressed={speed.value === multiplier}
            class={cx(styles.speedButton, speed.value === multiplier && styles.active)}
            type="button"
            onClick={() => setSpeed(multiplier)}
          >
            {speedLabel(multiplier)}
          </button>
        ))}
      </div>
    </header>
  );
}
