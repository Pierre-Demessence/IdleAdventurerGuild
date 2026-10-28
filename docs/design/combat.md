# Combat

What happens when a party meets danger on a quest. This is a game-design document: it
describes the fight as the world experiences it, not how it is built.

## The vision

Fights that play out moment to moment — adventurers holding a front and a back rank,
spending special abilities as they come off cooldown, choosing targets, covering a
fallen friend, and suffering status effects. The kind of tactical dungeon run you could
sit and watch, replayed blow by blow. Monsters and bosses are real foes with their own
tricks, not a faceless difficulty.

## How it works today

- **A fight is one decisive clash.** The party's combined strength is weighed against
  the danger of the quest. Stronger parties are more likely to come out on top, but
  it is never certain — there is always an element of luck.
- **Every fight costs something.** Win or lose, the party takes a beating. The harm is
  spread across its members, with the sturdier ones shielding the rest. An adventurer
  whose health runs out falls in battle and is gone for good.
- **Wounds are carried home.** An adventurer is only hurt if they actually took a blow.
  A clean run brings everyone back unharmed, and the reward is never docked for coming
  home wounded.
- **Gear tips the odds.** Better-equipped parties are more likely to overcome the
  danger (see [economy.md](economy.md)).

## Design decisions

- **One clash, for now.** A whole fight resolves in a single reckoning. A deeper,
  blow-by-blow version can replace it later without changing how quests, rewards, or
  the rest of the world work.
- **Wounds and death are real.** A hurt survivor must recover before questing again
  (see [adventurers.md](adventurers.md)), and death is permanent.
- **Total wipes are rare.** A whole party is only lost when it takes on something well
  beyond its strength.
- **A fight happens in one moment of world time.** However many rounds it has, a fight
  starts and ends within one hour of the world's clock; its rounds only order the
  actions inside it. Its blow-by-blow record is kept so it can be replayed.
- **Two ranks, no map.** Fighters stand in a front or a back rank: melee reaches the
  back rank only once the front has fallen, while ranged attacks and spells reach
  either. Where exactly anyone stands is for show. This keeps fights cheap enough for
  every party of a large guild while still giving bravery and loyalty something to
  decide (see [expedition.md](expedition.md)).

## Where it's headed

- Monsters and bosses as real foes with their own abilities.
- A moment-to-moment fight instead of a single clash.
- Falling before dying: an adventurer whose health runs out goes down, and dies only if
  no ally saves them in time (see [expedition.md](expedition.md)).
- An optional battle view to watch a dungeon run unfold.
