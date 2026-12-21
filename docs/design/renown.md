# Fame and renown

How adventurers, companies and the guild become famous, and how they stop being
famous: which deeds count, how fame fades, what a failed contract costs and who pays
it, and what a rank opens and closes. This is a game-design document shared by the
[Adventurers](adventurers.md) and [Quests](quests.md) axes. The record it reads is the
History layer ([bonds-history.md](creature/bonds-history.md)); ranks and the rank
gate are [parties.md](parties.md)'s.

> Designed for a world without positions. Where the two disagree,
> [visible-world.md](visible-world.md) holds: the guild is about twenty adventurers, and
> the pace of fading waits on a new calendar (B41 in the [backlog](../backlog.md)).

Fame is what someone has done lately, not everything it has ever done. A deed stays on
the record forever, but its weight in fame fades, and a failed contract takes some
away. So a hero who stops working is slowly forgotten, a rookie taken along on hard
contracts rises fast, and a guild that keeps failing loses the contracts it was once
trusted with. The top ranks belong to whoever is doing great things now, so they keep
changing hands.

- **Record:** every deed and failure an adventurer, company or guild has to its name.
  It only grows.
- **Worth:** how much one deed adds to fame, set by its rank.
- **Fame:** the record's recent worth: deeds fade with time and failures subtract. It
  is read off the record, never stored. The guild's fame is called renown.
- **Rank:** F to SSS, read off fame in bands, with a small margin on the way down.
  Rank measures fame, not strength.

## How it works today

None of it is built: there is no fame, rank or record yet, and the guild matches
parties to contracts by strength ([quests.md](quests.md)).

## What makes fame

### Deeds that count

Fame comes from news the guild hears. Two kinds of deed count:

- **A fulfilled contract,** at the contract's rank.
- **A notable deed,** at the rank of what was overcome: a boss killed, a new floor
  found, a vault or seal opened, a stranded survivor carried home (at the rank of the
  floor it lay on), and, once the [Monsters](monsters.md) axis makes them, a named
  monster slain. Each happens once in the world, so when two parties could both claim
  one, such as a new floor both walked down to, the first home with it earns it.

Routine work earns experience, not fame: ordinary monsters, refilling floors, a trap
disarmed on the way. An adventurer who trains on a dungeon's refilling floors grows
strong without growing famous, so "the strongest adventurer is F-rank" stays possible,
but only for one who never does anything the guild hears about.

- **A deed counts once.** The deed that fulfils a contract is the contract: killing the
  boss a Clear contract asks for earns the contract's fame, not the contract's and the
  boss's. A party that finds two new floors on an Explore contract earns the contract
  for the first and a notable deed for the second.
- **Trips without a contract count too.** A boss killed on a treasure hunt is news
  like any other.
- **Fame counts from the day the news reaches the guild,** whoever carries it
  ([dungeons.md](dungeons.md)): the party, a member who fled or broke ranks, or a
  search party that finds what happened. It goes to those who did the deed, never to
  whoever carried the news. A deed whose news never reaches the guild earns nothing;
  it stays on the doers' records for their epitaphs.

### Worth climbs steeply with rank

Each rank's deeds are worth several times the rank below (three times, as a starting
point). Fame fades at a steady pace, so an adventurer that keeps working at one rank
settles where what it earns balances what fades. The bands sit so that this steady
level falls inside the rank of the work: **an adventurer settles at the rank of the
work it has done lately.**

- **Harder work lifts a rank, more of the same mostly does not.** A rank up is worth
  three times as much, so even doubling the pace of D-rank work only lifts a D-rank
  toward the top of its band. Taking C-rank work makes it C-rank.
- **Rising follows the rank gate.** A party may take a contract one rank above its
  best member ([parties.md](parties.md)), so a D-rank that leads C-rank work settles
  at C, and can then reach for B.

### Sharing within a party

- **Everyone there gets full credit.** Each member present when a deed is done, as
  [expedition.md](expedition.md) counts witnesses (downed members and guests
  included), earns its full worth: a party of six does not split it six ways. A junior
  taken along on hard contracts rises fast.
- **A standout earns extra.** Within a notable deed or a fulfilled contract, the one
  who did the decisive part also earns a share of its worth on its own: the killing
  blow on the boss, the lock that opened the vault, the carrier who brought the
  survivor out. The name the chronicle remembers is the one with the standout.
- **Only those present.** A member who broke ranks shares the deeds done before it
  left, not the ones after, and not the contract if the party fulfils it without it.
- **The company and the guild count each deed once,** however many members earned it,
  and a standout adds to the doer's fame only.

## How fame fades

- **Every deed fades with time.** Its weight in fame halves over a fixed span of
  in-game time, counted from the day its news came home. The record keeps the deed;
  only its weight goes.
- **Fame fades for everyone, busy or not.** The fade is slow next to a recovery and
  quick next to a career: a few weeks laid up with an Injury cost little, a year away
  from work costs two or three ranks.
- **There is no floor.** A legend who stops working fades all the way to F. Its record
  keeps the highest rank it ever held ("once S-rank"), shown on its sheet and carved
  into its epitaph, but that peak opens nothing.

## What a failure costs

### What counts as failing

- **Coming home without the objective,** because the party turned back or because a
  wipe ended the trip ([expedition.md](expedition.md)).
- **Breaking ranks.** A member who leaves its party and walks home alone has failed
  its contract, whatever the party does next: it is charged even when the others come
  home paid. Fleeing a fight is not breaking ranks.
- **Losing the race is not failing.** A party that reaches its objective to find it
  already done, or comes home with it after another party has fulfilled the contract,
  is paid nothing and charged nothing; its notable deeds still count if they were
  firsts. Turning back is a failure whatever other parties do.
- **Leaving a crisis unanswered.** Each step a world crisis climbs because nobody
  answered it ([world-pressure.md](world-pressure.md)) charges the guild alone, as a
  failed contract at the crisis's rank, since nobody took the work. It counts as one
  failed contract wherever the guild's failures count, its track record included. An
  ordinary contract nobody takes costs nothing: its pay rises until someone does
  ([quests.md](quests.md)).

Besides a crisis left unanswered, only contracts can fail. A trip with no contract has
nothing to fail: turning back from a treasure hunt costs no fame.

### How much, and to whom

A failure costs a share of the worth that fulfilling the contract would have earned, at
the contract's rank:

| Charged | Cost |
| --- | --- |
| each member who set out, guests included | half the worth |
| whoever was leading when it failed (in a wipe, the last to lead) | the full worth, in place of its half |
| a member who broke ranks | half the worth, whether the party fails or not |
| the company, on a company's trip | half the worth |
| the guild | half the worth |

- **Rising is faster than falling.** A member loses half of what a success would earn
  it, so one that succeeds more than one time in three gains more than it loses; a
  leader, charged double, needs more than one success in two. Reaching a rank above
  oneself is a gamble that usually pays.
- **The company and the guild are charged once per failed trip,** however many members
  are, and not at all for a member who broke ranks when the party succeeded.
- **The leader carries the call.** It chose the work and the turning back, so it pays
  double. A leader who keeps turning back sinks first, and a stand-in who led while the
  leader was down takes the fall in its place ([parties.md](parties.md)).
- **Fame never drops below nothing.** A failure costs at most the fame one has, and
  the record holds what it actually cost, so a newcomer with none loses nothing but a
  line on its record.
- **The charge lands when the news comes home,** like a deed's fame. Those who come
  home are charged on arrival; a party that never returns is charged when someone
  brings word of it, such as a search party ([dungeons.md](dungeons.md)).
- **Failures fade like deeds,** so an old failure stops mattering at the same pace an
  old triumph does.

## Three readers of one record

| Reader | Its record holds | Bands | What its rank does |
| --- | --- | --- | --- |
| **Adventurer** | the deeds it was present for, its standouts, the failures charged to it | the shared scale | the rank gate, and how others judge it ([parties.md](parties.md)) |
| **Company** | the deeds done on its trips, once each, and its trips' failures | the adventurer's, since a company does one party's work | nothing; it is how the watcher compares companies |
| **Guild** | every deed its adventurers bring home, once each, and every failed contract | the shared scale, but each rank counts only work at that rank or harder (below) | caps the board (see "The guild's rank caps the board") |

- **A company's record starts at its birth;** what its members did before stays
  theirs. A guest's deeds on a company trip count for the company.
- **A hero's deeds outlive the hero.** A dead or retired adventurer's deeds keep
  counting for its company and the guild until they fade: a guild that loses its hero
  does not fall at once, it fades as the hero's deeds do, unless someone takes up work
  at that level.

### The guild is judged by its hardest work

A guild does far more work than one adventurer, so adding it all up would make a guild
famous for its size: ten times the people doing the same work would stand about two
ranks higher, and the board would fill with contracts none of its parties can reach.
The guild is trusted instead with the hardest work it keeps delivering.

- **Each rank counts only work at that rank or harder.** The guild's rank is the
  highest rank where that work adds up to what one party working steadily at that
  rank would earn, the level of an adventurer settled at it. A hundred parties doing
  D-rank work never make a C-rank guild; one company steadily doing B-rank work makes
  a B-rank guild. A bigger guild is not trusted with harder work for being bigger, and
  a rookie who joins does not drag it down.
- **A failure counts against its own rank and every easier one,** at the cost in the
  failure table above: a failed B-rank contract shakes the guild's standing for B-rank
  work and below.
- **Its track record weighs on every rank.** The share of its recent contracts the
  guild failed, easy and hard alike, lowers its standing at every rank: a guild that
  fails one contract in ten barely notices, one that fails one in two looks
  unreliable for any work. Because it is a share and not a count, doubling the guild
  with the same mix of people changes nothing; a guild whose rookies fail often looks
  worse for what they did, not for how many they are.

## When a rank changes

- **A rank changes when fame crosses a band,** with a small margin on the way down: a
  rank is lost only once fame falls a little below its band, so it does not flicker
  between two bands from one day to the next.
- **Promotion and demotion are both news.** The chronicle tells the day the strongest
  F-rank becomes E-rank, and the day a faded hero drops out of S.
- **The rank gate closes behind a fall.** The gate checks a contract when a party
  takes it ([parties.md](parties.md)), so a fallen rank narrows reach from the next
  contract taken: an adventurer who drops from C to D can lead C-rank work, no longer
  B-rank. A contract a party already holds is never taken away. A company's reach
  falls with its best member's rank.
- **Standing can outlast fame.** Others judge an adventurer by its rank raised by the
  deeds they saw it do ([parties.md](parties.md)), so a faded hero keeps its standing
  in the eyes of those who fought beside it at its best. Whether what one saw fades too
  is still open there.

## The guild's rank caps the board

The world trusts the guild with work up to one rank above the guild's own rank, and
contracts above that are not posted. A rising guild sees harder contracts appear; a
falling one loses them.

- **When the guild's rank falls,** a contract above the new limit that nobody holds
  leaves the board: "the merchant takes his caravan to another guild." One that a
  party holds stays with the parties that hold it, but no new party may take it, and
  it leaves the board once none of its holders is still out: each is home without it,
  or long overdue ([dungeons.md](dungeons.md)). If the guild rises again first, it is
  an ordinary contract again, open to all.
- **A contract raised above the limit leaves the same way.** One that party after
  party fails is raised in rank ([quests.md](quests.md)); raised past the guild's
  limit, it follows the rule above.
- **A dungeon posts no progression contract above the limit**
  ([dungeons.md](dungeons.md)): its next floor waits until the guild is trusted with
  it, though any adventurer may still go down on its own, unpaid.
- **The guild's own contracts are never withheld.** Rescue, search and recovery are
  the guild looking after its people, not work the world entrusts to it. Like every
  contract, they carry the rank of the place they point at, which sets their worth.
- **Neither are a crisis's.** In a world crisis the world asks whoever is there, so its
  contracts are posted at their rank whatever the limit
  ([world-pressure.md](world-pressure.md)); the rank gate still keeps weaker parties
  away. Every other contract follows the limit, obstacle contracts included.
- **A hero can outgrow its guild.** An adventurer two ranks above the guild finds
  nothing on the board at its own rank. It can still lead the guild's hardest
  contracts, and the fame they bring lifts the guild.

## A rise and a fall, worked through

The numbers are illustrative: each rank's deeds are worth three times the last (a
C-rank contract is worth 27, a B-rank one 81), an adventurer's bands start at D 18,
C 54 and B 162, and a rank is lost 10% below its band (D below 16.2, C below 48.6).
The trips are days apart, so fading is too small to show.

The party [parties.md](parties.md) follows turns back from its C-rank retrieval after
the trap downs Bran ([expedition.md](expedition.md)). The contract fails, and half its
worth is 13.5:

| Who | Fame before | Charged | Fame after | Rank |
| --- | --- | --- | --- | --- |
| Ysolde, who led | 80 (C) | 27 | 53 | C: under 54, but inside the margin |
| Bran | 22 (D) | 13.5 | 8.5 | demoted to E |
| Kael | 30 (D) | 13.5 | 16.5 | D, barely |
| Tamsin | 40 (D) | 13.5 | 26.5 | D |
| The guild | | 13.5 | | |

It was a pick-up party, so no company is charged. The Lantern Company is born from it,
and Bran, now E-rank, could lead only D-rank work on his own; with Ysolde aboard, the
company still reaches B.

They go back for the vault with Wren, a D-rank Rogue, as their guest, and this time
fulfil the contract, worth 27 to each of them. Wren picks the vault's lock, the
standout, and earns half its worth again:

| Who | Fame before | Earned | Fame after | Rank |
| --- | --- | --- | --- | --- |
| Ysolde | 53 (C) | 27 | 80 | C |
| Bran | 8.5 (E) | 27 | 35.5 | promoted back to D |
| Tamsin | 26.5 (D) | 27 | 53.5 | D, a hair short of C |
| Wren, the guest | 20 (D) | 27 + 13.5 | 60.5 | promoted to C |
| The Lantern Company | 0 | 27 | 27 | D: its record starts at its birth |
| The guild | | 27 | | |

Later, a run of failed contracts drops the guild from C to D, and its limit from B to
C. The B-rank escort nobody had taken leaves the board. The B-rank wyvern bounty the
Lantern Company is out on stays theirs: no new party may join the hunt, and it leaves
the board when they come home, wyvern or no wyvern. Until the guild rises again,
Ysolde's reach to B-rank work is worth nothing, since the board holds none.

## What the watcher sees

- **Every rank shows as a word and a mark,** with a bar toward the next rank and a
  mark when it is close to falling, never colour alone: on adventurer sheets, company
  views and the guild header. A sheet whose peak is higher than its rank shows the
  peak too ("once S-rank").
- **The record lists the deeds and failures behind a rank,** newest first, each with
  what it still adds, so the watcher can see why a rank is falling.
- **The chronicle tells** promotions and demotions, standouts, what a failure cost its
  leader ("Ysolde's retreat cost her dearly"), and the contracts the guild loses when
  it falls.

## Fame and determinism

Fame involves no rolls: it is a sum over the record, faded in steps once per in-game
day, a timer counted in ticks, so it replays identically from a seed. Since every entry
fades at the same pace, each reader's fame can be kept as one running total, scaled
down each day and moved by each new deed or failure, so reading fame never walks the
whole record. The guild keeps one such total per rank, plus faded counts of the
contracts it fulfilled and failed for its track record. That total is only a cache: the record stays the one source of truth,
as the creature model's "never store what can be derived" asks
([creature-model.md](creature-model.md)). Save/load persists the record, each
reader's current rank (the margin makes a rank depend on the one before it) and its
peak; fame is recomputed from the record.

## Design decisions

- **Fame is read off the record, never stored.** The record only grows, but each
  deed's weight halves over a fixed span of in-game time, so fame is what someone has
  done lately.
- **Two kinds of deed count:** fulfilled contracts and notable deeds (a boss, a new
  floor, a vault, a rescue, a named monster), each once, earned by the first party home
  with the news. Routine work gives experience, not fame.
- **Worth climbs steeply with rank,** so an adventurer settles at the rank of its
  recent work, and harder work, not more of it, lifts a rank.
- **Everyone present gets full credit,** a standout earns the doer an extra share, and
  the company and the guild count each deed once.
- **A failed contract costs half its worth** to each member who set out, the full worth
  to whoever led, and half to the company and to the guild. Breaking ranks is a
  failure even when the party succeeds; losing the race home is not. Fame never drops
  below nothing.
- **Only a crisis punishes neglect:** each step a world crisis climbs unanswered costs
  the guild alone, as a failed contract; an ordinary contract nobody takes costs
  nothing.
- **No floor:** a legend fades to F, and its record keeps its peak rank for the
  watcher.
- **One record, three readers:** adventurers, companies and the guild read the same
  deeds, and adventurers and companies share bands.
- **The guild is judged by the hardest work it keeps delivering,** not by its total:
  each rank counts only work at that rank or harder, and the share of contracts it
  failed lately, easy ones included, weighs on every rank. Its size alone never moves
  its rank.
- **Ranks fall with a margin,** and both promotion and demotion are news.
- **A fallen rank narrows reach from the next contract taken;** a held contract is
  never taken away.
- **The guild's rank caps the board at one rank above it.** When it falls, contracts
  above the limit that nobody holds leave the board, and held ones stay with their
  holders until they come home. The guild's own rescue, search and recovery contracts
  are never withheld, and neither are a world crisis's.

## Open questions

- **The numbers:** how much more each rank's deeds are worth than the last, how fast
  fame fades, each reader's bands and the margin below them, a standout's share, and
  how heavily the guild's track record weighs. The fade waits on the in-game year's
  length (B41).
- **Whether fame changes what adventurers want:** Diligence owns how hard a creature
  chases fame ([personality.md](creature/personality.md)), so a driven hero whose
  rank is slipping may take harder work to win it back.
- **Whether losing adventurers costs the guild renown,** beyond the contracts they
  failed.

## Where it's headed

- Fame that draws recruits to the guild and newcomers to famous companies, and titles
  earned by deeds (B19).
- Notable monsters with fame of their own, whose death is a deed worth their rank (the
  [Monsters](monsters.md) axis).
- Rival guilds competing for the world's trust, and a hero who outgrows its guild
  leaving for one that can offer it more (B28).
- Regions and factions that each trust the guild on their own, so a failure in one
  region closes that region's contracts and not another's (B12).
