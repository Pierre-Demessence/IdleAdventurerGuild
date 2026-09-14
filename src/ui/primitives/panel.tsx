import type { ComponentChildren } from 'preact';
import styles from './panel.module.css';

interface PanelProps {
  readonly children?: ComponentChildren;
  /** Small counter shown next to the title. */
  readonly count?: number;
  readonly title: string;
}

/**
 * A dashboard region: fixed header + a body that owns its scrolling. The body is
 * the scroll container, which is what keeps regions from fighting over height.
 */
export function Panel({ children, count, title }: PanelProps) {
  return (
    <section class={styles.panel}>
      <header class={styles.head}>
        <h2 class={styles.title}>{title}</h2>
        {count !== undefined && <span class={styles.count}>{count}</span>}
      </header>
      <div class={styles.body}>{children}</div>
    </section>
  );
}
