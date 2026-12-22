# Parties and companies

How adventurers end up on the road together: who starts a party, how the others are
asked and answer, how a party picks its work, which parties stay together as
companies, and who leads them. This is a game-design document in the
[Quests](quests.md) axis: quests.md covers where contracts come from,
[expedition.md](expedition.md) covers the journey, and this doc covers who sets out
together and why.

> Designed for a world without positions. Where the two disagree,
> [visible-world.md](visible-world.md) holds: the guild is about twenty adventurers, and
> forming a party takes watchable time instead of one hourly turn.

Who travels with whom decides much of what the rest of the design reads: which bonds
grow, who is there to carry a friend home, which skills get used, and whether a party
has a healer at all. It also gives the watcher something bigger than one adventurer to
follow: thirty companies can be followed where a hundred and fifty adventurers cannot.

- **Party:** the adventurers on one trip.
- **Founder:** the adventurer who gathers a party for work it wants.
- **Company:** a party that stays together between trips, under a name.
- **Free adventurer:** one who belongs to no company.
- **Guest:** a free adventurer who joins a company for one trip.

## How it works today

The guild forms every party. When an adventurer finishes reading the quest board, it
takes the strongest of those who can leave, one by one, until their combined strength
meets the contract's danger and its minimum size, and sends them off
([quests.md](quests.md) says who can leave, and when). A party breaks up when it comes
home, and nobody leads it: the expedition treats the highest-level member as its leader.

## Standing: how adventurers judge each other

Most choices below weigh danger against someone's worth, so that comes first.

- **Every adventurer has a rank,** F to SSS, read off its own fame the way the guild's
  rank is read off the guild's renown ([renown.md](renown.md)). Rank measures fame,
  not strength, and fame is what it has done lately, so a rank can fall.
- **Danger reads out on the same scale.** A foe's, an obstacle's and a dungeon floor's
  tier ([dungeons.md](dungeons.md)) each read out as a rank, one tier per rank, and a
  contract is posted at the rank of its tier, so "a C-rank contract" and "a C-rank
  wyvern" mean the same danger; the scale stops at SSS, so anything deadlier is SSS
  too. The guild may raise a contract's rank later ([quests.md](quests.md)). A trip
  with no contract is as dangerous as the floors it heads for.
- **Nobody sees true strength.** An adventurer judges another by its rank, raised by
  what it has seen it do: the hardest foe or obstacle it watched it overcome on a
  shared trip. To Bran, a Rogue he watched kill a C-rank wyvern is C-rank, whatever the
  guild's ledger says. That judgement is the Rogue's **standing** in Bran's eyes. Each
  deed in the ledger remembers who witnessed it, so standing is looked up, not stored.
- **Adventurers judge themselves the same way.** A creature always witnesses its own
  deeds, so a monstrously strong F-rank who has only run starter contracts believes it
  is a starter, until the day it beats something big and knows better, before the
  guild promotes it.
- **Standing is history, not capability.** It reads rank and deeds, never attributes
  or skills, so every choice here stays a disposition choice
  ([personality.md](creature/personality.md)): how strong someone is decides whether
  the party wins, never whether it is asked along.
- **Danger is judged against the party one would travel with.** A junior asked onto a
  hard contract by seniors weighs it against them, not against itself alone.

## What the guild still decides

The guild never picks who goes. Its say is limited to:

- **what it posts and what it pays,** and how a contract changes on the board: its pay
  rises while nobody takes it, and its rank rises when party after party fails it
  ([quests.md](quests.md));
- **a rank gate:** a party may take a contract at most one rank above its
  highest-ranked member going. A D-rank can lead a C-rank contract, and a party with
  an A-rank aboard can take an S-rank one, juniors and all;
- **the contract's size:** a party has at least the contract's minimum number of
  members and at most its maximum.

The gate checks a contract when a party takes it; a dungeon's progression contract
carries the rank of the floor it points at. Once out, the party's choices are its own:
one that presses on past its objective to deeper, harder floors answers only to its
own Bravery.

Trips with no contract have no gate. The guild polices only its own contracts: an
F-rank can walk into a deep dungeon on its own, unpaid, and only its own Bravery stops
it.

When an adventurer's fame crosses into the next band, the guild promotes it, and the
chronicle tells it: the day the strongest F-rank finally becomes E-rank. When fame
fades or a failed contract drops it below its band, the guild demotes it, and the gate
closes behind it from the next contract taken; a contract already held is never taken
away ([renown.md](renown.md)).

## Who sets out

### The founder

Every hour, each free adventurer who is home and fit (not recovering at the guild)
takes a turn, in the same shuffled order as company leaders (see "Parties and
determinism"), and weighs staying home, to rest, train or shop, against setting out.
Setting out is one option per piece of work it could take on:

- each contract on the board within its own reach: at most one rank above its own
  rank, since until it gathers anyone, the gate checks only the founder;
- each trip it could start on its own to a dungeon the guild knows: training on its
  refilling floors, or hunting its treasure ([dungeons.md](dungeons.md)).

The decision brain scores the options ([personality.md](creature/personality.md)),
each personality axis answering its own question:

| Axis | Question | How it leans |
| --- | --- | --- |
| **Diligence** | do I want work at all? | toward any trip over staying home, and toward training |
| **Bravery** | is it above my weight? | a brave adventurer shrugs at work above its standing; a cowardly one wants it well below |
| **Curiosity** | have I done this before? | toward a kind of work, or a place, new to it |
| **Greed** | what does it pay? | toward high pay and rich loot, counted at the odds of being paid (below) |

**Pay counts at the odds of being paid.** Everyone can see how many parties already
hold a contract, and only the first party home is paid
([dungeons.md](dungeons.md)), so a contract's pay counts at the odds of getting there
first: one party already on it halves it, three cut it to a quarter. A plain contract
nobody holds beats the same contract three parties hold, but a huge reward still draws
a crowd: a bounty paying ten times the usual, with three parties already on it, is
worth more than twice an untaken plain one. A contract only one party may hold, such as
an escort, leaves the board when taken.

State and bonds add to the scores:

- **Low Morale** makes staying home outscore everything
  ([condition.md](creature/condition.md)).
- **An empty purse** raises the weight of pay, so a broke adventurer takes on
  something reckless.
- **A contract about someone it knows** weighs by the bond: a friend stranded in a
  dungeon draws its friends to the rescue, and a friend's killer draws them to the
  bounty.

The pick is weighted-random, and the reason is recorded, as in every choice.

### Alone or together

Once a founder has picked its work, Sociability decides how many to bring. A solitary
founder goes alone when the contract allows it, or stops inviting at the contract's
minimum; a sociable one fills toward the maximum. A trip with no contract has no
minimum, and is capped at the largest party any contract allows.

### Invitations

The founder fills the seats one at a time. For each seat it scores the free
adventurers who are home, fit and not already spoken for:

- **Role need:** what the party still lacks for this work: someone for the front rank,
  a healer, and the class the route leans on, such as a Rogue for a vault behind a lock
  ([expedition.md](expedition.md)). Class is public, so this reads nothing hidden.
- **Bonds:** friends score up and rivals down, and so does a candidate who is the rival
  of someone already in. Sociability sets how much bonds count against role need.
- **Standing:** a cautious founder (low Bravery) wants companions whose standing makes
  the work safe; a brave one takes whoever fits.

The founder picks weighted-random from a shortlist: the adventurers it knows, plus the
few strangers who fit best. Sampling across a whole guild would pick a poor fit most of
the time.

### Answering

An invitee answers by its own scores, as if it were choosing the work itself (the table
above), with two differences:

- it weighs the danger against the party so far, by their standing in its eyes;
- it weighs the company it would keep: its bonds to the founder and to everyone already
  in, scaled by its Sociability. A friend's invitation is hard to turn down; a rival
  aboard is a reason to.

Staying home is the alternative. The answer is weighted-random with a recorded reason:
"Kael declined: Bran is going."

### When it falls short

Gathering takes one hour: invitations go out in turn and are answered within it. A
founder asks each adventurer at most once, and stops when its shortlist runs out. One
that reaches the contract's minimum sets out; one that cannot releases those who
accepted and gives up on that work for a while, and "Ysolde could find nobody for the
escort" is a line the chronicle can tell.

A party that is not a company breaks up when it comes home. Its members are free again,
and their bonds carry what the trip meant.

## Companies

### How a company is born

- **Only a party that came home whole.** A company is born only from a party nobody
  was lost from: everyone who set out came home alive. The contract need not have been
  met: a party that turned back together, carrying a friend, has been through
  something.
- **The founder proposes.** Once the last of them is home, the founder may propose
  that they stay together. It does when it wants these people again: its bonds to
  them, just moved by the trip, are warm, and a sociable founder proposes more readily
  than a loner. A trip that went well warms them, and so does a friend carried home.
- **Each member answers** from its own bonds to the others, scaled by Sociability: a
  loner prefers to stay free.
- **With at least two in,** founder included, a company is born under a rolled name,
  with the founder as its leader. Those who declined go back to being free.
- **Companies are earned, so they come later.** Friends invite friends, so the same
  people tend to travel together again, and most companies are born on the second or
  third trip a group makes together. Early in a run, every party is a pick-up group.

### Life in a company

- **One company at a time,** and a member goes out only with its company.
- **People first, then work.** A company needs no founder: on its turn in the hour,
  its leader chooses the next trip from the same kinds of work a founder has, staying
  home included (see "The leader"). Its reach is set by the best-ranked member who
  would go, not by the leader's own rank.
- **Who goes is settled first.** For each piece of work, the members who would go are
  the fit ones, minus any who want it little enough to sit it out (the home version of
  breaking ranks), trimmed to the contract's places by leaving home those who want it
  least. The rank gate and the contract's size are checked against them, and work
  they cannot pass, even with guests, is off the menu. Members still recovering stay
  home and rejoin next time.
- **The leader always goes** on a trip it chose. While the leader is recovering, the
  fit members pick a stand-in by the succession rule below, who takes the company's
  turns and leads its trips until the leader is fit again.
- **Guests fill gaps.** When the company lacks a role the work needs, or is short of
  the contract's minimum, the leader invites a free adventurer for one trip, by the
  invitation rules above. A guest is paid like a member.
- **Joining for good.** A company smaller than it wants to be asks a free adventurer
  to join, usually a guest who fitted in. The candidate answers from its bonds to the
  members and its Sociability.
- **Never larger than one party:** a company has at most as many members as the
  largest party a contract allows, so it never splits into two parties.
- **Party need.** A company's missing roles are the party need that archetype choice
  scores at level-up ([identity.md](creature/identity.md)): a company with no healer
  makes its members lean toward healing as they level. A free adventurer has no party
  need.
- **A shared record.** Every deed done on a company's trip is also the company's, and
  the company's fame and rank are read off its deeds the way an adventurer's are
  ([renown.md](renown.md)). A company's rank gates nothing; it is how the watcher
  compares companies.

### Leaving, expulsion and the end

- **Leaving.** After each trip, every member weighs staying against leaving, from its
  bonds to the others (the leader's most of all) and its Sociability. Being overruled
  feeds into it: a leader's choice is an event its members appraise
  ([bonds-history.md](creature/bonds-history.md)), so a cautious member dragged deep
  again and again sours on the leader, and walks.
- **Expulsion.** The leader may expel a member, a choice made like every other choice
  it makes for the company: from its own bond to that member and the others' wishes.
- **The end.** A company lasts while it has a member. A lone survivor keeps the name
  and may rebuild it by asking others to join, or go out alone with guests; the
  company ends when its last member leaves, retires or dies.

## The leader

- **The founder leads** its party, and the company that party becomes.
- **Succession follows friendship.** When a company's leader dies, retires or leaves,
  each member backs the member it likes most, and the most-backed leads; a tie is drawn
  at random among the tied. A company held together by one well-liked leader can split
  when it loses them: members whose bond to the new leader is cool are the next to
  leave.
- **On the road,** when the leader is downed, flees or dies, the same rule picks a
  stand-in among those still standing, for the rest of the trip, in any party; back
  home, a leader who lives leads again. A leader never breaks ranks: what it wants is
  already part of the party's choice.
- **The leader decides for the party** on every choice that binds it: which work to
  take and when, press on or turn back, fight, slip past or turn back
  ([expedition.md](expedition.md)), guests, new members and expulsions. Each member's own
  choices stay its own: where it wants to walk, whether to carry or cover a fallen
  friend, whether to break ranks.
- **It listens to friends.** The leader scores each option from its own wish plus each
  member's, counting a member's wish by how warmly it regards that member: a stranger's
  counts for something, a close friend's nearly as much as its own, a rival's not at
  all. Guests count the same way. Close companies decide smoothly; a leader who ignores
  a rival's fear may see it break ranks on the road or leave at home.
- **Charisma sets how much the leader lifts the party,** through the leadership
  Morale buff ([condition.md](creature/condition.md)). Leadership itself comes from
  founding and from friendship, so a well-liked leader with no Charisma holds a company
  together and still lifts it little.

## Every step is an event

Founding, invitations and answers, a company's birth, successions, departures and
expulsions are events of the expedition's shape ([expedition.md](expedition.md)): a
cause, an actor, the creatures affected, the stakes, and the recorded reason. The
creatures each one lands on appraise it as they appraise anything else: a friend's
refusal stings a little, a company born from a rescue starts with warm bonds, and every
choice a leader makes for the company is weighed by the members it binds.

## A party, worked through

The party whose trip into a ruin [expedition.md](expedition.md) follows, from its
first invitation to the company it becomes.

| # | What happens | Why |
| --- | --- | --- |
| 1 | Ysolde, a C-rank Cleric, home and rested, takes a C-rank retrieval in a ruin | she is driven (Diligence), the work is at her own rank so Bravery has no objection, and it pays well |
| 2 | She gathers a party rather than going alone | she is sociable |
| 3 | She asks Bran, a D-rank Warrior and her friend; he accepts | the party needs a front rank; the work is a rank above Bran, but he weighs it against Ysolde too |
| 4 | She asks Kael, a Rogue she has never travelled with; he accepts | the vault is behind a lock and none of her friends picks locks; Kael is greedy and the pay is good |
| 5 | She asks Tamsin, a Ranger who travelled with her once; she accepts | Tamsin is sociable and likes Ysolde |

The trip goes as expedition.md tells it: Kael's search for traps fails, the trap downs
Bran, Ysolde stabilises him and turns back, and Tamsin carries Bran home.

| # | What happens | Why |
| --- | --- | --- |
| 6 | At home, Ysolde proposes they stay together | everyone came home alive, though the vault was never reached; her bonds to Bran and Tamsin warmed on the road, above all watching Tamsin carry Bran; being calm, she blames nobody for the trap, so Kael stays a neutral stranger to her |
| 7 | Bran and Tamsin accept; Kael declines | Kael is a loner |
| 8 | The Lantern Company is born, three strong, with Ysolde leading | she founded the party |

The company has no Rogue. For a job behind a lock it hires a guest, and when Bran, who
blames Kael for the trap, wants anyone but Kael, Ysolde listens, because Bran is her
friend. Each time one of the three levels up, the missing role leans its choice
toward the Rogue.

## What the watcher sees

- **A company is something to follow.** Each company shows its name, leader, members
  with their ranks, its own rank and record, and whether it is out now.
- **The chronicle tells the social story:** who gathered whom, who declined and why, a
  company's birth, a change of leader, a departure or an expulsion, a promotion.
- **A quest's detail names the party's leader** and marks guests, with a mark and a
  word, never colour alone.

## Parties and determinism

Each hour, free adventurers and company leaders take their turns in one order,
shuffled from the world's single seeded RNG, so nobody always gets the first pick. A
turn runs to its end, invitations included, before the next one starts: an adventurer
who accepts one invitation is spoken for when the next one comes, and a contract only
one party may hold, such as an escort, goes to whoever reaches it first. Every score's
noise, every company name and every tie-break draw from the same RNG, so party
formation replays identically from a seed.

## Design decisions

- **Adventurers form their own parties; the guild never picks who goes.** Its say is
  what it posts and pays, a rank gate and the contract's size.
- **Each adventurer has an F–SSS rank read off its fame,** and danger (a contract, a
  foe, a dungeon floor) reads out on the same scale. A party may take a contract at
  most one rank above its best member going; trips with no contract have no gate.
- **Adventurers judge each other, and themselves, by standing:** rank raised by the
  deeds they witnessed. True strength is never read, so forming a party stays a
  disposition choice.
- **Danger is judged against the party one would travel with.**
- **A contract's pay counts at the odds of being first home,** and everyone sees how
  many parties already hold it.
- **A founder picks the work first, then gathers people:** Sociability sets how many,
  role need, bonds and standing set whom, and each invitee answers by its own scores.
- **Companies are earned:** a party that came home whole, and whose members want each
  other again, may stay together under a name. One company per adventurer, members go
  out only with it, guests join for one trip, and a company is never larger than one
  party.
- **The founder leads and always goes; when a leader is lost, or out of action, members
  back the companion they like most.**
- **The leader decides for the party, counting each member's wish by its bond to that
  member.**
- **A company's missing roles are the party need** that archetype choice scores.
- **Every step of forming, leading and leaving is an event** the creatures it lands on
  appraise.

## Open questions

- **How a witnessed deed becomes standing:** which deeds count, and whether what one
  saw fades.
- **Whether the odds of being paid weigh more than a count,** such as how strong the
  rival parties look and how long ago they set out.
- **How sharply choices favour their best option** on a full board or a long list of
  candidates, and how short the invitation shortlist is.
- **Whether Charisma makes an invitation harder to refuse,** as its recruiting reader
  ([attributes.md](creature/attributes.md)).
- **Pay within a party:** shares are equal; whether a greedy leader takes a larger one,
  since Greed owns how loot is shared.
- **Leadership challenges:** whether a member may contest a living leader, or only
  succeed one.
- **What stands in for bonds until they are built:** with every bond at zero, a leader
  weighs every wish alike and no founder ever wants its party again, so companies need
  a stand-in, such as trips completed together.
- **The numbers:** how warm bonds must be to propose a company, how much a stranger's
  wish counts, how often a free adventurer considers founding.

## Where it's headed

- Companies racing each other for the same contract, and meeting inside a dungeon
  ([dungeons.md](dungeons.md)).
- Companies with property: a shared purse, kit, rooms at the guild.
- Newcomers to the guild drawn to famous companies, and companies known for
  recklessness or caution.
- A veteran founding a company to bring up rookies, through the mentor bond.
