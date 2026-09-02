# Combat

What happens when a party meets danger on a quest. This is a game-design document: it
describes the fight as the world experiences it, not how it is built.

## The vision

Fights that play out moment to moment — adventurers positioning themselves, spending
special abilities as they come off cooldown, choosing targets, and suffering status
effects. The kind of tactical dungeon run you could sit and watch on a grid. Monsters
and bosses are real foes with their own tricks, not a faceless difficulty.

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

## Where it's headed

- Monsters and bosses as real foes with their own abilities.
- A moment-to-moment fight instead of a single clash.
- An optional battle view to watch a dungeon run unfold.
