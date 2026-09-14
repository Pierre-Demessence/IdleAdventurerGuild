import type { Item } from '../../sim/economy/items.ts';
import { formatNumber, modSummary, tierTone } from '../format.ts';
import { Badge, Panel } from '../primitives/index.ts';
import { roster } from '../state.ts';
import styles from './market.module.css';

/** Cheapest first: the shelf is a second-hand market, so price is the story. */
function byPrice(a: Item, b: Item): number {
  return a.price - b.price;
}

function MarketRow({ item }: { readonly item: Item }) {
  return (
    <li class={styles.row}>
      <span class={styles.slot}>{item.slot}</span>
      <span class={styles.name}>
        {item.name}
        <Badge tone={tierTone(item.tier)}>
          T
          {item.tier}
        </Badge>
      </span>
      <span class={styles.mods}>{modSummary(item.mods)}</span>
      <span class={styles.price}>
        {formatNumber(item.price)}
        g
      </span>
    </li>
  );
}

/**
 * The guild's second-hand shelf. Every item here came from a quest drop — the
 * guild buys back what the party does not keep — but the item record carries no
 * origin, so the list cannot say *which* quest it came from.
 */
export function MarketView() {
  const stock = [...roster.value.guild.stock].sort(byPrice);
  return (
    <Panel count={stock.length} title="Market">
      {stock.length > 0
        ? (
            <ul class={styles.list}>
              {stock.map(item => <MarketRow key={item.id} item={item} />)}
            </ul>
          )
        : <p class="empty">The shelf is empty — the guild buys back whatever a party does not keep.</p>}
    </Panel>
  );
}
