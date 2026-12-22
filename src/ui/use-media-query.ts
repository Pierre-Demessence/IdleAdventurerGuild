import { useEffect, useState } from 'preact/hooks';

/**
 * The width below which the app stops floating panels and docks them instead.
 * Mirrors the `max-width: 1080px` breakpoint in `styles/shell.css` — the two must
 * stay in step, since CSS decides where things sit and this decides what is
 * rendered at all.
 */
const NARROW_QUERY = '(max-width: 1080px)';

/** Whether the screen is narrow right now, for code that cannot wait for a redraw. */
export function isNarrow(): boolean {
  return window.matchMedia(NARROW_QUERY).matches;
}

/**
 * Reactive `matchMedia`.
 *
 * Used to host the same panel content differently by width: floating windows when
 * there is room, docked stacked panels when there is not. Rendering *both* and
 * hiding one with CSS would leave two live copies of every panel.
 */
export function useIsNarrow(): boolean {
  const [narrow, setNarrow] = useState(isNarrow);

  useEffect(() => {
    const list = window.matchMedia(NARROW_QUERY);
    const update = (): void => setNarrow(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, []);

  return narrow;
}
