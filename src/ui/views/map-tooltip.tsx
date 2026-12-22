import type { ReadonlySignal } from '@preact/signals';
import type { Pointed } from '../../scene/scene.ts';

import { useLayoutEffect, useRef } from 'preact/hooks';
import { actionLabel, archetypeLabel, staffLabel } from '../format.ts';
import styles from './map-tooltip.module.css';

/** The room kept between the tooltip and the edges of the map. */
const MARGIN = 4;

/** Who is pointed at on the map: over their head, or under their feet at the top edge. */
export function MapTooltip({ pointed }: { readonly pointed: ReadonlySignal<Pointed | undefined> }) {
  const box = useRef<HTMLDivElement>(null);
  const at = pointed.value;

  // Placed once its size is known, so that it stays inside the map.
  useLayoutEffect(() => {
    const tip = box.current;
    const map = tip?.parentElement;
    if (!at || !tip || !map)
      return;
    const half = tip.offsetWidth / 2;
    const over = at.above - tip.offsetHeight - MARGIN;
    tip.style.left = `${Math.max(half + MARGIN, Math.min(map.clientWidth - half - MARGIN, at.x))}px`;
    tip.style.top = `${over >= MARGIN ? over : at.below + MARGIN}px`;
  });

  if (!at)
    return null;
  const { actor } = at;
  return (
    <div ref={box} class={styles.tip} role="tooltip">
      <strong class={styles.name}>{actor.name}</strong>
      <span class={styles.doing}>
        {actor.staff ? staffLabel(actor.staff) : archetypeLabel(actor.archetype)}
        {' · '}
        {actionLabel(actor.action)}
      </span>
    </div>
  );
}
