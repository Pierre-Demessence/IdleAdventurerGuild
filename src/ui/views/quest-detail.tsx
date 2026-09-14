import { useEffect } from 'preact/hooks';

import { formatNumber, questPhaseLabel, questPhaseTone, questTypeLabel, tierTone } from '../format.ts';
import { Badge, MeterLine } from '../primitives/index.ts';
import { closeQuest, roster } from '../state.ts';
import styles from './quest-detail.module.css';

/**
 * Content only — the host decides the frame.
 *
 * It cannot name the party yet: `QuestSnapshot` carries a party *size*, not the
 * members. Showing who is out is a snapshot change, not a layout one.
 */
export function QuestDetail({ id }: { readonly id: number }) {
  const quest = roster.value.quests.find(q => q.id === id);

  // A resolved quest leaves the board within the same tick, so an open detail
  // window would otherwise linger forever showing nothing.
  useEffect(() => {
    if (!quest)
      closeQuest(id);
  }, [quest, id]);

  if (!quest)
    return <p class="empty">That quest has been resolved and left the board.</p>;

  const percentComplete = Math.round(quest.progress * 100);

  return (
    <>
      <div class={styles.header}>
        <Badge tone={tierTone(quest.tier)}>
          T
          {quest.tier}
        </Badge>
        <span class={styles.type}>{questTypeLabel(quest.type)}</span>
        <Badge tone={questPhaseTone(quest.phase)}>{questPhaseLabel(quest.phase)}</Badge>
      </div>

      <dl class={styles.facts}>
        <div class={styles.fact}>
          <dt>Party</dt>
          <dd>{quest.partySize > 0 ? `${quest.partySize} adventurers` : 'not assigned'}</dd>
        </div>
        <div class={styles.fact}>
          <dt>Reward</dt>
          <dd class={styles.reward}>
            {formatNumber(quest.rewardGold)}
            g
          </dd>
        </div>
      </dl>

      <MeterLine
        label="Progress"
        max={100}
        tone={quest.phase === 'done' ? 'ok' : 'xp'}
        value={percentComplete}
        valueText={`${percentComplete}%`}
      />
    </>
  );
}
