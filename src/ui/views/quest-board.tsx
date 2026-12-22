import type { QuestSnapshot } from '../../sim/snapshot.ts';
import { cx, formatNumber, questPhaseLabel, questPhaseTone, questTypeLabel, tierTone } from '../format.ts';
import { Badge, MeterLine, Panel } from '../primitives/index.ts';
import { openQuests, roster, toggleQuest } from '../state.ts';
import styles from './quest-board.module.css';

function QuestCard({ quest }: { readonly quest: QuestSnapshot }) {
  const percentComplete = quest.progress * 100;
  const settled = quest.phase === 'done';
  const open = openQuests.value.includes(quest.id);
  return (
    <li class={cx(styles.quest, settled && styles.settled)}>
      <button
        aria-pressed={open}
        class={cx(styles.hit, open && styles.open)}
        type="button"
        onClick={() => toggleQuest(quest.id)}
      >
        <span class={styles.top}>
          <Badge tone={tierTone(quest.tier)}>
            T
            {quest.tier}
          </Badge>
          <span class={styles.type}>{questTypeLabel(quest.type)}</span>
          <Badge tone={questPhaseTone(quest.phase)}>{questPhaseLabel(quest.phase)}</Badge>
        </span>
        <span class={styles.meta}>
          <span>{quest.partySize > 0 ? `${quest.partySize} in party` : 'no party assigned'}</span>
          <span class={styles.reward}>
            {formatNumber(quest.rewardGold)}
            g
          </span>
        </span>
        <MeterLine
          decorative
          label="Progress"
          max={100}
          tone={settled ? 'ok' : 'xp'}
          value={percentComplete}
          valueText={`${Math.round(percentComplete)}%`}
        />
      </button>
    </li>
  );
}

export function QuestBoard() {
  const quests = roster.value.quests;
  return (
    <Panel count={quests.length} title="Quest board">
      {quests.length > 0
        ? (
            <ul class={styles.list}>
              {quests.map(quest => <QuestCard key={quest.id} quest={quest} />)}
            </ul>
          )
        : <p class="empty">No quests on the board.</p>}
    </Panel>
  );
}
