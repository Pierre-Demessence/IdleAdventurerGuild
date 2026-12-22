import { useEffect, useRef, useState } from 'preact/hooks';

import { showScene } from '../../scene/scene.ts';
import { MAP_HEIGHT, MAP_WIDTH } from '../../sim/place/guild-map.ts';
import { Panel } from '../primitives/index.ts';
import { roster } from '../state.ts';
import styles from './guild-map.module.css';

/** The guild drawn as a place, by the header's clock. */
export function GuildMap() {
  const stage = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const leaving = new AbortController();
    showScene(stage.current!, () => roster.peek().tick, leaving.signal).catch((error: unknown) => {
      console.error(error);
      setFailed(true);
    });
    return () => leaving.abort();
  }, []);

  return (
    <Panel title="Guild">
      <div class={styles.frame} style={{ aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}>
        <div ref={stage} aria-label="Map of the guild" class={styles.stage} role="img" />
        {failed && <p class="empty" role="alert">A picture failed to load, so the map cannot be shown.</p>}
      </div>
    </Panel>
  );
}
