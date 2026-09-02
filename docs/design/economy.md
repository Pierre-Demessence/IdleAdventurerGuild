# Economy & gear

How money and equipment move through the guild, and why it makes the roster feel
alive. This is a game-design document: it describes *what happens in the world*, not
how it is built.

## The vision

A living economy where the worth of a thing comes from supply and demand rather than a
fixed price tag. Adventurers chase gold because gold buys power. Craftspeople turn raw
materials into finer equipment, guild facilities tilt the local market, and a rare
find is valuable because it is rare — not because a number says so.

## How it works today

- **Adventurers earn their own money.** When a party completes a quest, the reward is
  shared out: the guild keeps a cut, and the rest is split between the adventurers who
  earned it. That money is theirs.
- **They spend it themselves.** An adventurer with money in their pocket decides on
  their own what to buy — each looks for the best gear they can afford that is a real
  improvement over what they already carry. Nobody hands out equipment from above.
- **Three kinds of gear.** Every adventurer can carry a weapon, a piece of armour, and
  an accessory. Weapons sharpen their attacks, armour keeps them alive, accessories
  add a mix of smaller edges. Better gear means an adventurer hits harder, endures
  more, and survives longer — which makes them better at quests, which earns more
  money. You can watch that loop tighten across the roster over time.
- **Money keeps circulating.** The guild takes a cut of every reward and also earns
  whenever an adventurer buys from its shop, so gold flows round and round instead of
  draining out of the world.

## Where it's headed — loot with a source

Today the shop is a placeholder: gear can appear on its shelves without having come
from anywhere. The intended model is that **every item has an origin — nothing is
conjured from thin air**:

1. A quest drops loot to the party that earned it.
2. Each adventurer keeps whatever improves them.
3. They sell the rest back to the guild for coin.
4. Other adventurers browse and buy that second-hand stock.

This turns the guild shop into a genuine marketplace fed entirely by adventuring — the
foundation for real scarcity, and the first step toward supply-and-demand pricing.

## Cost of living — the pressure to come

One day adventurers will pay for their upkeep: room, board, repairs. Money becomes a
*need*, not just a bonus, so questing has a real reason behind it. A near-broke,
wounded adventurer will take a dangerous job anyway because they have to — a gentle
version of the hunger-and-rest pressure of a survival game, without simulating a life.
Today there is no such pressure: money is pure upside.

## Design decisions

- **The economy is emergent.** Adventurers earn and spend their own money and make
  their own buying choices, rather than the guild equipping everyone centrally. The
  interesting behaviour comes from many small independent decisions.
- **Money stays in the world.** What an adventurer spends at the shop returns to the
  guild, so the total pool circulates rather than leaking away.
- **Buying is need-based for now.** An adventurer buys the best affordable upgrade and
  nothing more; personality-driven habits (a hoarder, a spendthrift) come later.
