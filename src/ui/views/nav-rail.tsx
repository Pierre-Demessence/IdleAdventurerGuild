import type { ViewId } from '../state.ts';
import { cx } from '../format.ts';
import { activeView, chronicleOpen, resetWindowLayout, showView } from '../state.ts';
import { useIsNarrow } from '../use-media-query.ts';
import styles from './nav-rail.module.css';

const VIEWS: readonly { id: ViewId; label: string }[] = [
  { id: 'guild', label: 'Guild' },
  { id: 'roster', label: 'Roster' },
  { id: 'quests', label: 'Quests' },
  { id: 'market', label: 'Market' },
  { id: 'credits', label: 'Credits' },
];

export function NavRail() {
  const narrow = useIsNarrow();

  return (
    <nav aria-label="Views" class={cx('rail', styles.rail)}>
      {VIEWS.map(view => (
        <button
          key={view.id}
          aria-current={activeView.value === view.id ? 'page' : undefined}
          class={cx(styles.button, activeView.value === view.id && styles.active)}
          type="button"
          onClick={() => showView(view.id)}
        >
          {view.label}
        </button>
      ))}

      <div class={styles.divider} />

      {/*
       * The chronicle is a closable window, so it needs a way back. It is a
       * toggle rather than a view, because it sits beside whatever view is open
       * rather than replacing it.
       */}
      <button
        aria-pressed={chronicleOpen.value}
        class={cx(styles.button, chronicleOpen.value && styles.active)}
        type="button"
        onClick={() => {
          chronicleOpen.value = !chronicleOpen.value;
        }}
      >
        Chronicle
      </button>

      {/*
       * The escape hatch for floating windows: geometry persists, so without this
       * a messy arrangement would be permanent. It is hidden when panels are
       * docked, because there is no geometry to reset.
       */}
      {!narrow && (
        <button class={cx(styles.button, styles.reset)} type="button" onClick={resetWindowLayout}>
          Reset windows
        </button>
      )}
    </nav>
  );
}
