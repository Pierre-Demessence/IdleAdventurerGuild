import type { ComponentChildren } from 'preact';

import styles from './section-title.module.css';

/** Sub-heading inside a panel. One level below the panel's own heading. */
export function SectionTitle({ children }: { readonly children: ComponentChildren }) {
  return <h4 class={styles.title}>{children}</h4>;
}
