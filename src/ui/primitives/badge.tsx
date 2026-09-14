import type { ComponentChildren } from 'preact';

import type { BadgeTone } from '../format.ts';
import { cx } from '../format.ts';
import styles from './badge.module.css';

const TONE_CLASS: Record<BadgeTone, string> = {
  accent: styles.accent,
  danger: styles.danger,
  gold: styles.gold,
  idle: styles.muted,
  muted: styles.muted,
  ok: styles.ok,
  warn: styles.warn,
};

interface BadgeProps {
  readonly children: ComponentChildren;
  readonly tone?: BadgeTone;
}

export function Badge({ children, tone = 'muted' }: BadgeProps) {
  return <span class={cx(styles.badge, TONE_CLASS[tone])}>{children}</span>;
}
