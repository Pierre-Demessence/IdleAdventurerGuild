import type { BadgeTone } from '../format.ts';
import type { ChronicleKind } from '../narrate.ts';
import { useEffect, useRef } from 'preact/hooks';

import { CHRONICLE_KINDS, chronicleKindLabel, chronicleKindTone, cx, formatNumber } from '../format.ts';
import { eventKind, narrate } from '../narrate.ts';
import { chronicle, chronicleKinds, toggleChronicleKind } from '../state.ts';
import styles from './chronicle.module.css';

/** How close to the bottom counts as "still following the live feed". */
const PIN_THRESHOLD_PX = 24;

const DOT_CLASS: Record<BadgeTone, string> = {
  accent: styles.dotAccent,
  danger: styles.dotDanger,
  gold: styles.dotGold,
  idle: styles.dotMuted,
  muted: styles.dotMuted,
  ok: styles.dotOk,
  warn: styles.dotGold,
};

const ALL_KINDS: readonly ChronicleKind[] = CHRONICLE_KINDS;

/**
 * Content only — the host decides the frame. Owns its own scroll container and
 * follows the newest entry until the reader scrolls away.
 */
export function Chronicle() {
  const active = chronicleKinds.value;
  const events = chronicle.value.filter(event => active.length === 0 || active.includes(eventKind(event)));

  const scroller = useRef<HTMLDivElement>(null);
  const following = useRef(true);

  useEffect(() => {
    const body = scroller.current;
    if (body && following.current)
      body.scrollTop = body.scrollHeight;
  }, [events]);

  function handleScroll(): void {
    const body = scroller.current;
    if (!body)
      return;
    following.current = body.scrollHeight - body.scrollTop - body.clientHeight <= PIN_THRESHOLD_PX;
  }

  return (
    <div class={styles.root}>
      <div aria-label="Filter by category" class={styles.filters} role="group">
        {ALL_KINDS.map(kind => (
          <button
            key={kind}
            aria-pressed={active.includes(kind)}
            class={cx(styles.filter, active.includes(kind) && styles.on)}
            type="button"
            onClick={() => toggleChronicleKind(kind)}
          >
            {chronicleKindLabel(kind)}
          </button>
        ))}
      </div>

      <div
        ref={scroller}
        aria-live="off"
        class={styles.log}
        role="log"
        tabIndex={0}
        onScroll={handleScroll}
      >
        {events.length > 0
          ? events.map(event => (
              <p key={event.id} class={styles.row}>
                <span aria-hidden="true" class={cx(styles.dot, DOT_CLASS[chronicleKindTone(eventKind(event))])} />
                <span class={styles.tick}>{formatNumber(event.tick)}</span>
                <span class={styles.text}>{narrate(event)}</span>
              </p>
            ))
          : <p class="empty">Nothing to show for that filter.</p>}
      </div>
    </div>
  );
}
