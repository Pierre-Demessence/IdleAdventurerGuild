import type { PrimaryStat } from '../../sim/character/archetypes.ts';
import type { AdventurerSnapshot } from '../../sim/snapshot.ts';
import type { StatCell } from '../primitives/index.ts';
import { useEffect } from 'preact/hooks';

import { ARCHETYPES } from '../../sim/character/archetypes.ts';
import { activityLabel, activityTone, archetypeLabel, EQUIP_SLOTS, formatNumber, hpTone, modSummary, percent, roleLabel, tierTone } from '../format.ts';
import { Badge, MeterLine, SectionTitle, StatGrid } from '../primitives/index.ts';
import { closeSheet, roster } from '../state.ts';
import styles from './adventurer-sheet.module.css';

/** What each attribute actually feeds today, per `deriveCombat()`. */
const ATTRIBUTE_TITLES: Record<PrimaryStat, string> = {
  dex: 'Dexterity — drives attack for rangers and rogues, and is the base of speed',
  int: 'Intelligence — drives attack for clerics and mages',
  str: 'Strength — drives attack for warriors, and contributes to defense',
  vit: 'Vitality — the main driver of max HP, and contributes to defense',
};

const COMBAT_TITLES: Record<'attack' | 'defense' | 'maxHp' | 'speed', string> = {
  attack: 'Attack — adds to party power when an encounter is resolved',
  defense: 'Defense — adds half to party power, and reduces damage taken',
  maxHp: 'Maximum health — an adventurer who reaches 0 HP dies',
  speed: 'Speed — not read by encounters yet; reserved for turn order',
};

function attributeCells(adventurer: AdventurerSnapshot): readonly StatCell[] {
  const attackStat = ARCHETYPES[adventurer.archetype].attackStat;
  const order: readonly PrimaryStat[] = ['str', 'dex', 'int', 'vit'];
  return order.map(stat => ({
    emphasis: stat === attackStat,
    label: stat.toUpperCase(),
    title: ATTRIBUTE_TITLES[stat],
    value: adventurer.stats[stat],
  }));
}

/**
 * Content only — the host decides the frame (a floating window when there is
 * room, a docked panel when there is not).
 */
export function AdventurerSheet({ id }: { readonly id: number }) {
  const adventurer = roster.value.adventurers.find(a => a.id === id);

  // Adventurers die permanently and leave the roster. Without this the window
  // would sit there for the rest of the session, unnamed and unclosable in bulk.
  useEffect(() => {
    if (!adventurer)
      closeSheet(id);
  }, [adventurer, id]);

  if (!adventurer)
    return <p class="empty">That adventurer is no longer with the guild.</p>;

  const { combat } = adventurer;
  const xpPercent = Math.round(percent(adventurer.xp, adventurer.xpForNext));

  return (
    <>
      <div class={styles.identity}>
        <p class={styles.meta}>
          {archetypeLabel(adventurer.archetype)}
          {' · '}
          {roleLabel(adventurer.role)}
          {' · level '}
          {adventurer.level}
        </p>
        <div class={styles.badges}>
          <Badge tone={activityTone(adventurer.activity)}>{activityLabel(adventurer.activity)}</Badge>
          <Badge tone="gold">
            {formatNumber(adventurer.gold)}
            g
          </Badge>
        </div>
      </div>

      <div class={styles.vitals}>
        <MeterLine label="Health" max={adventurer.maxHp} tone={hpTone(adventurer.hp, adventurer.maxHp)} value={adventurer.hp} />
        <MeterLine
          label="Experience"
          max={adventurer.xpForNext}
          tone="xp"
          value={adventurer.xp}
          valueText={`${formatNumber(adventurer.xp)} / ${formatNumber(adventurer.xpForNext)} · ${xpPercent}%`}
        />
      </div>

      <SectionTitle>Attributes</SectionTitle>
      <StatGrid stats={attributeCells(adventurer)} />

      <SectionTitle>Derived combat</SectionTitle>
      <StatGrid
        stats={[
          { label: 'ATK', title: COMBAT_TITLES.attack, value: combat.attack },
          { label: 'DEF', title: COMBAT_TITLES.defense, value: combat.defense },
          { label: 'SPD', title: COMBAT_TITLES.speed, value: combat.speed },
          { label: 'HP', title: COMBAT_TITLES.maxHp, value: combat.maxHp },
        ]}
      />

      <SectionTitle>Equipment</SectionTitle>
      <ul class={styles.gear}>
        {EQUIP_SLOTS.map((slot) => {
          const item = adventurer.equipment[slot];
          return (
            <li key={slot} class={styles.gearRow}>
              <span class={styles.gearSlot}>{slot}</span>
              {item
                ? (
                    <span class={styles.gearItem}>
                      <span class={styles.gearName}>
                        {item.name}
                        <Badge tone={tierTone(item.tier)}>
                          T
                          {item.tier}
                        </Badge>
                      </span>
                      <span class={styles.gearMods}>
                        {modSummary(item.mods)}
                        {' · '}
                        {formatNumber(item.price)}
                        g
                      </span>
                    </span>
                  )
                : <span class={styles.gearEmpty}>empty</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
