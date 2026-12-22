import type { MeterTone } from '../format.ts';
import { cx, formatNumber, percent } from '../format.ts';
import styles from './meter.module.css';

const TONE_CLASS: Record<MeterTone, string> = {
  crit: styles.fillCrit,
  ok: styles.fillOk,
  warn: styles.fillWarn,
  xp: styles.fillXp,
};

interface MeterProps {
  /**
   * Renders the bar as presentational. Use inside a control that already has its
   * own accessible name, where a nested progressbar would be ignored anyway.
   */
  readonly decorative?: boolean;
  readonly label: string;
  readonly max: number;
  readonly tone?: MeterTone;
  readonly value: number;
}

/**
 * Phrasing content only, so it stays valid inside a `<button>`.
 */
function Meter({ decorative, label, max, tone = 'ok', value }: MeterProps) {
  const width = `${percent(value, max)}%`;
  if (decorative) {
    return (
      <span aria-hidden="true" class={styles.meter}>
        <span class={cx(styles.fill, TONE_CLASS[tone])} style={{ width }} />
      </span>
    );
  }
  return (
    <span
      aria-label={label}
      aria-valuemax={max}
      aria-valuemin={0}
      aria-valuenow={Math.round(value)}
      class={styles.meter}
      role="progressbar"
    >
      <span class={cx(styles.fill, TONE_CLASS[tone])} style={{ width }} />
    </span>
  );
}

interface MeterLineProps {
  readonly decorative?: boolean;
  readonly label: string;
  readonly max: number;
  readonly tone?: MeterTone;
  readonly value: number;
  /** Overrides the default `value / max` readout. */
  readonly valueText?: string;
}

/** A labelled meter with a tabular readout above it. */
export function MeterLine({ decorative, label, max, tone, value, valueText }: MeterLineProps) {
  return (
    <span class={styles.line}>
      <span class={styles.lineHead}>
        <span class={styles.lineLabel}>{label}</span>
        <span class={styles.lineValue}>{valueText ?? `${formatNumber(value)} / ${formatNumber(max)}`}</span>
      </span>
      <Meter decorative={decorative} label={`${label}: ${Math.round(value)} of ${max}`} max={max} tone={tone} value={value} />
    </span>
  );
}
