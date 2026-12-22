import type { Pointed } from '../../scene/scene.ts';
import { useSignal } from '@preact/signals';

import { useEffect, useRef, useState } from 'preact/hooks';
import { showScene } from '../../scene/scene.ts';
import { cx } from '../format.ts';
import { sceneFrame, toggleSheet } from '../state.ts';
import styles from './guild-map.module.css';
import { MapTooltip } from './map-tooltip.tsx';

/** The guild drawn as a place, by the header's clock: the main view. */
export function GuildMap() {
  const stage = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const pointed = useSignal<Pointed | undefined>(undefined);

  useEffect(() => {
    const leaving = new AbortController();
    const listener = {
      // As their card in the roster does, which is also how a sheet closes on a narrow screen.
      onClick: toggleSheet,
      onPoint: (next: Pointed | undefined) => {
        pointed.value = next;
      },
    };
    showScene(stage.current!, sceneFrame, listener, leaving.signal).catch((error: unknown) => {
      console.error(error);
      setFailed(true);
    });
    return () => leaving.abort();
  }, []);

  return (
    <div class={styles.frame}>
      <div ref={stage} aria-label="Map of the guild" class={styles.stage} role="img" />
      <MapTooltip pointed={pointed} />
      {failed && <p class={cx('empty', styles.message)} role="alert">A picture failed to load, so the map cannot be shown.</p>}
    </div>
  );
}
