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

- **Every item has an origin.** Nothing appears from nowhere. A quest drops loot to the
  party that earned it: each adventurer keeps whatever improves one of their slots, and
  sells the rest to the guild. The guild pays a fraction of the item's price and puts it
  on the shelf, where other adventurers can buy it. Gear also returns to the guild
  stores when its owner falls, so a fallen adventurer's blade can end up in a rookie's
  hands rather than vanishing.
- **Adventurers earn their own money.** When a party completes a quest, the reward is
  shared out: the guild keeps a cut, and the rest is split between the adventurers who
  earned it. That money is theirs.
- **They spend it themselves.** An adventurer buys in person: after looking over the
  shelf at the shop counter, while the shopkeeper is there, they take the best gear they
  can afford that is a real improvement over what they carry, or leave with nothing.
  Nobody hands out equipment from above. Drinks at the tavern are free.
- **Three kinds of gear.** Every adventurer can carry a weapon, a piece of armour, and
  an accessory. Weapons sharpen their attacks, armour keeps them alive, accessories
  add a mix of smaller edges. Better gear means an adventurer hits harder, endures
  more, and survives longer — which makes them better at quests, which earns more
  money. You can watch that loop tighten across the roster over time.
- **Money keeps circulating.** The guild takes a cut of every reward, earns whenever an
  adventurer buys from its shop, and pays out whenever it buys gear back, so gold flows
  round and round instead of draining out of the world.

## Where it's headed — a priced market

The shelves are sourced now, but they are not yet *priced*: a second-hand item keeps a
fixed price, so the shelf only grows — nothing clears, and once the roster is fully
kitted out the stock piles up faster than anyone buys it. The north star is a market
where worth comes from supply and demand: plentiful goods get cheap, a rare find stays
dear, and the item itself carries no price at all (see [items.md](items.md)). What an
adventurer will pay, and what the guild will pay to buy something back, should both
fall out of that market rather than a constant.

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
- **Every item is sourced.** The shop only ever holds gear an adventurer carried and
  sold on; the guild is a market maker that buys second-hand and resells, never a source
  of goods.
- **Buying is need-based for now.** An adventurer buys the best affordable upgrade and
  nothing more; personality-driven habits (a hoarder, a spendthrift) come later.
