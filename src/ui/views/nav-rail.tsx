import type { PanelId } from '../state.ts';
import { cx } from '../format.ts';
import { openPanels, resetWindowLayout, togglePanel } from '../state.ts';
import { useIsNarrow } from '../use-media-query.ts';
import styles from './nav-rail.module.css';

const PANELS: readonly { id: PanelId; label: string }[] = [
  { id: 'roster', label: 'Roster' },
  { id: 'quests', label: 'Quests' },
  { id: 'market', label: 'Market' },
  { id: 'credits', label: 'Credits' },
  { id: 'chronicle', label: 'Chronicle' },
];

export function NavRail() {
  const narrow = useIsNarrow();

  return (
    <nav aria-label="Panels" class={cx('rail', styles.rail)}>
      {PANELS.map((panel) => {
        const open = openPanels.value.includes(panel.id);
        return (
          <button
            key={panel.id}
            aria-pressed={open}
            class={cx(styles.button, open && styles.active)}
            type="button"
            onClick={() => togglePanel(panel.id)}
          >
            {panel.label}
          </button>
        );
      })}

      {/*
       * The escape hatch for floating windows: geometry persists, so without this
       * a messy arrangement would be permanent. It is hidden when panels are
       * docked, because there is no geometry to reset.
       */}
      {!narrow && (
        <>
          <div class={styles.divider} />
          <button class={cx(styles.button, styles.reset)} type="button" onClick={resetWindowLayout}>
            Reset windows
          </button>
        </>
      )}
    </nav>
  );
}
