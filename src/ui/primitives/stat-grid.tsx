import { cx } from '../format.ts';
import styles from './stat-grid.module.css';

export interface StatCell {
  /** Highlights the cell as the notable one in its grid. */
  readonly emphasis?: boolean;
  readonly label: string;
  /** Tooltip explaining what the number means. */
  readonly title: string;
  readonly value: number | string;
}

export function StatGrid({ stats }: { readonly stats: readonly StatCell[] }) {
  return (
    <dl class={styles.grid}>
      {stats.map(stat => (
        <div key={stat.label} class={cx(styles.cell, stat.emphasis && styles.emphasis)}>
          <dt title={stat.title}>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
