# Darkroom: gameplay

How Darkroom plays: the deck, keepsakes, cards, fights, enemies, the night map, the clock, Heat, items and the loop. **Moved out of Concept v1.md on December 6, 2026.** The story, the case and the look stay in **Concept v1.md**. The full card list is in **Card pool.md**, the night map's data spec is in **Night map layout.md**, and the first build is in **Prototype 1 brief.md**. **Reference games:** Slay the Spire, and Inscryption (added December 6, 2026); a few gimmicks also come from Return of the Obra Dinn, Disco Elysium, Hades, Balatro and Darkest Dungeon (see Drafts).

## Decided

### Starting deck (Kessler, 12 cards)
Card numbers are carried over from the test deck and will be tuned after the prototype.

| Card | Copies | Type | Cost | Effect | Works in |
|---|---|---|---|---|---|
| Jab | 4 | Strike | 1 | 6 damage to Grit | Street |
| Lean in | 2 | Pressure | 1 | 6 damage to Composure | Interrogation |
| Keep cool | 3 | Calm | 1 | Prevent 6 minutes this turn | Both |
| Matchbook | 1 | Evidence (**Means** tag) | 1 | 4 Composure damage; if the shown move is a Means lie, cancel it and deal +8 more | Interrogation |
| Déjà vu | 1 | Echo | 1 | At the start of next turn, replay the last card you played this turn | Both |
| Lean on him | 1 | Strike or Pressure (**Dirty**) | 0 | 10 damage (Grit or Composure); +1 hidden Guilt | Both |

- **Size: 12 cards.** Memory cards don't sit in the night deck: they join only their own fights (see Memory cards).
- **Leans street** (4 Jab to 2 Lean in): a night has about 7 street fights to about 4 interrogations, and the Shaw gate is a pure brawl.
- **Matchbook keeps its Means tag** (see the story tie-in under Drafts).
- **Lean on him is in the starting deck:** he starts as a bad man, so his deck does too. Removing it at the chapel can be a quiet redemption moment, and **since December 7, 2026 it also takes 1 Guilt off** (once a loop; see Stops). **Since Dirty became a flag (December 6, 2026), it counts as a Strike in street fights and Pressure in interrogations**, so it feeds Strike chains from the first night.
- **Déjà vu is in the starting deck**, so the loop theme is in your hand from the first turn. On the card it keeps its accents if 28 Days Later has é and à; otherwise it's printed "Deja vu".
- **Kessler also starts every night with the lighter** (see Keepsakes).

### Keepsakes
Keepsakes last for the night, like Spire's relics, and reset at dawn. **Kessler starts every night with the lighter.** The **pawn shop has 2 for sale each visit, $30 each**, and **each mini boss drops its own signature keepsake**. You carry **up to 4 at a time, the lighter included**, so you can even trade the lighter away. **At the pawn shop, trading one of yours in takes $15 off a new one.** If a mini boss drops a keepsake when you're full, you **leave one of yours behind** for the night. **8 keepsakes in all** (cut from 12 on December 10, 2026: the hip flask, cigarette case, ferry timetable and rosary moved to other characters; see below). **The game code still has all 12 until the build catches up.**

**More ways to get keepsakes (picked December 10, 2026, for every character, options B and C):** **off a broken suspect**: breaking a suspect cleanly (no Dirty catch) lets you take something off their table, one keepsake from your own pool; and **a stranger's trade**: a random face-down stop where someone offers a keepsake for a card from your deck, $10, or +2 Heat. Both draw from the character's own keepsakes. Option not picked: marked toughs (elite street fights).

| Keepsake | Name of the effect | Effect |
|---|---|---|
| **The lighter** (Kessler's own; the starting keepsake) | **Burn it** | Once per fight, burn a card from your hand: it's gone until the fight ends. Clears a Wound or Doubt, or a Dirty card you don't want to be tempted by. Echoes the Burned ending |
| **The pocket watch** (stopped at 3:15, the night of the forgery) | **Rewind** | Once per fight, when a hit would cost you minutes, rewind it: you lose nothing. But the opponent **repeats the same move next turn**, because time just looped back. The whole game's loop in miniature |
| **The dead informant's notebook** | **Dirt on everyone** | Once per interrogation, cancel or tear down any lie, whatever its clue tag, but take **+1 hidden Guilt** for using a dead man's dirt. Helps the starting deck, which is thin in interrogations |

- **Rewind (decided):** it undoes the whole hit, including any Wound it would add, and it also works on a suspect's Stall. A rewound Heavy swing comes again next turn, so Rewind buys a turn to prepare rather than skipping the move.

| Keepsake | Where from | Effect |
|---|---|---|
| ~~**Hip flask**~~ (moved to the framed suspect, December 10, 2026) | Pawn shop | +1 Nerve on the first turn of every fight, until it runs dry at 3:00 am |
| ~~**Cigarette case**~~ (moved to the lawyer, December 10, 2026) | Pawn shop | At the start of each fight, a **Smoke** card goes into your hand (0 Nerve, prevent 4 minutes, Fades) |
| **Old badge** (from his years on the force with Shaw) | Pawn shop | Street fights you choose add no Heat until Heat reaches 4 |
| **Lucky silver dollar** | Pawn shop | Card rewards offer 4 cards instead of 3 |
| ~~**Ferry timetable**~~ (moved to Malone's sister, December 10, 2026) | Pawn shop | Your first lane crossing each night is free, and later crossings take 10 fewer minutes |
| ~~**Rosary**~~ (moved to Malone's sister, December 10, 2026) | Pawn shop | Whenever you remove a card at the chapel, also remove a Wound |
| **The clipping** (the Courier's front page from Abrams's trial) | Pawn shop | Memory cards deal +4 damage |
| **Cargo hook** | Iron Mike Coyle drops it | +1 Edge in every street fight |
| **Hymnal** | The Choirboy drops it | Whenever a card echoes, prevent 2 minutes that turn |

- The pocket watch and the notebook are sold at the pawn shop too.

### Reward card pool
Cards you win or buy during a night, on top of the starting deck. **The card list is in Card pool.md.**

- **Base numbers:** **3 Nerve and 5 cards drawn per turn** (Spire's numbers) to start; **max Nerve can grow to 6 across loops** (see Nerve growth). The pool is costed around them; they get tuned again after Prototype 1.
- **Size:** **81 cards** for Kessler (about the size of one Spire character's pool).
- **Split by where they work:** **33 street, 27 interrogation, 21 both** (the first 77 plus four finishers added with Nerve growth: 2 street, 1 interrogation, 1 both).
- **About 12 Dirty cards**, spread across the three.
- **Card fields (decided December 6, 2026, from comparing Inscryption and Slay the Spire):** a card's **type** says only what it does; **Dirty** is a separate flag (its number is hidden Guilt, never printed), **tag** is an Evidence card's clue, and **time cost** (minutes paid to play it) is printed as a clock stamp beside the Nerve cost. Details in Card pool.md (Card fields).
  - **Dirty cards have real types:** Cheap shot, Tire iron and the other Dirty Strikes **count toward Strike chains**. A card that hits in both fights (Rough him up, Lean on him) is a **Strike in street fights and Pressure in interrogations**.
  - **Printed tribes:** only **Dirty** and **Echo** are read by other cards. The other families stay design labels for Kessler; printed tribes are kept as an idea for the other playable characters.
- **Costs run 0–6:** most cards cost 0–2, with a **finisher band at 4–6** for loops with more Nerve. A few cards have a **heavy upgrade** that raises their Nerve cost for a much bigger effect (see Card pool.md).
- **Five archetypes** (families of cards that combo together):

  | Archetype | What it does | Mostly works in |
  |---|---|---|
  | **Contradictions** (his signature) | Cards that force or reveal lies, and payoffs for cancelling them | Interrogation |
  | **Echoes** | Replays that stack on replays | Both |
  | **Dirty work** | Cheap, brutal cards, plus payoffs for playing more of them. The price is Guilt | Both |
  | **One-two** | Chains of Strikes: each Strike this turn hits harder | Street |
  | **Against the clock** | Cards that grow stronger the more minutes you've lost, and risky trades of time for power | Both (leans street) |

  - Kessler also gets some plain Strike and Evidence cards so both sides of his deck work.
  - **Deductions** (Motive + Means + Opportunity in one turn → Accusation) is **not** one of Kessler's families; it stays the crime reporter's engine. Kessler gets **one** Deduction: his three clue memories in the final fight (see Memory cards).
- **Rarity: four tiers, shown by the card's paper:** **newsprint** (common), **case-file paper** (uncommon), **photo paper** (rare) and **silver print** (the top tier, hard to get; added December 6, 2026). No text labels.
- **Rarity odds** (newsprint / case-file / photo paper / silver print): street fights **50 / 40 / 9 / 1**, interrogations **30 / 50 / 17 / 3**. Richer than Spire's, because the deck resets every night. **The mini bosses always offer one silver-print card** (in place of the photo-paper card they used to guarantee).
- **Silver print isn't sold in shops;** besides rewards, only the pub's card game can pay one out (see Cash and shops).
- **Rewards lean toward their source:** **2 of the 3 cards come from the source's side** ("Both" cards count for either side), and 1 can be anything. Street fights lean street; interrogations lean interrogation.
- **The evidence room** offers mostly interrogation cards, especially Evidence, to balance the street-heavy night.
- **Interrogations give cards too:** after a win, pick 1 of 3 with **better rarity odds** (like Spire's elites), on top of clues and memories.
- **No skipping:** after a fight you must take one of the three cards.
- **Every reward card can be upgraded** (memory cards never are): the **gym** upgrades any card that works in street fights, the **darkroom** any card that works in interrogations, and "Both" cards go to either. **One upgrade a visit, or two if you stay 10 more minutes** (decided December 6, 2026). **Dirty cards upgrade only at the pawn shop, for +1 hidden Guilt.**
- **Endless combos are allowed:** if you build an engine that never stops, you earned it. Fallback if playtests show they make fights trivial: each echo replay costs 1 minute.
- **Keywords:** **Burn** (once played, it's gone until the fight ends; Spire's Exhaust), **Hold** (stays in your hand at the end of the turn; Retain), **Opener** (always in your first hand of a fight; Innate) and **Fades** (burned if it's still in your hand at the end of the turn; Ethereal).
- **Statuses are separate for each kind of fight:** **Dazed** (takes 50% more Grit damage) and **Winded** (their Swings cost you 25% fewer minutes) in street fights; **Sweating** (takes 50% more Composure damage) and **Flustered** (their lies block 25% less, their Stalls cost you 25% fewer minutes) in interrogations. The number after a status is how many turns it lasts.
- **Kessler's stacking buffs:** **Edge** (+1 damage per point, to Grit or Composure) and **Cool** (+1 minute prevented per point on every Calm card).
- **An echoed Dirty card adds Guilt again:** the past repeats, and so does the sin.
- **An echo is a ghost copy:** the original card goes to the discard pile (or Burns) as usual, and the echo replays without it.
- **Hand limit: 10 cards;** anything drawn past 10 is skipped.
- **The card list is drafted and reviewed in Card pool.md:** 36 newsprint, 28 case-file, 13 photo-paper and 4 silver-print cards. Rules settled there: no utility card type (draw and discard ride on cheap Calm cards); "minutes lost this fight" counts every minute lost in the fight, including your own costs, but not the clock between turns; echoed Strikes count toward the next turn's chain; 6 Evidence cards are enough because memory cards add more; Frame him stays as drafted (now a silver print).

### Nerve growth
Decided December 6, 2026 (the Flashback's numbers and place too, later that day).

- **Nerve starts at 3 a turn.** Kessler can raise his **max Nerve by 1, at most once per loop**, and **it stays across loops** like a memory card. **Cap: +3**, so 6 Nerve at most, in the late loops.
- **The only source is the Flashback stop:** Kessler relives a piece of the forgery night. It **costs 20 minutes and +1 hidden Guilt**, and grants the +1. Once you've taken it this loop, it does nothing for the rest of that loop.
- **Where it is:** the Flashback sits on **one of the night's three one-lane chokepoints** (see Night map), so it **always appears and everyone walks through it**. Reliving it is optional: walking past costs only the usual 5 minutes.
- **Seven scenes** (decided December 7, 2026): each relive plays **the next unseen scene** of the forgery night (one beat each, in order; see Writing.md), one for each loop of a full case. **Once max Nerve is at 6, reliving still plays the next scene, for 20 minutes and no Guilt**: the Guilt pays for the nerve, not the story. So the Flashback adds **at most 3 Guilt** across a whole case.
- **A seen scene leaves a note on the case board** (decided December 8, 2026): a bone note naming the lie of his it breaks (Story.md, topic 6, The lies he tells: scenes 2, 4, 6 and 7), pinned beside that lie's suspect or place. No new rules: it ties the past to the detective work.
- **Why this way:** the card pool's 4–6 cost finishers come online as the loops go on, while enemies get stronger every loop too (see Enemies get stronger every loop). Paying in Guilt for nerve fits a man who steadies himself by facing what he did, and it keeps the growth a choice.
- **In Prototype 1** (the brief was rewritten to one full loop, with the Flashback in).

### Enemies get stronger every loop
Decided December 6, 2026. Mickey Shaw already had his own scaling; this is for everyone else.

- **+10% Grit and Composure each loop** after the first: loop 2 is +10%, loop 7 is +60%. It stacks with the after-1:00 toughening and with warned suspects.
- **New moves at loops 3 and 5:** each regular enemy and suspect gains an extra move at loop 3, and another at loop 5, like the after-1:00 moves. **Each enemy gets whatever fits it** (decided December 6, 2026): the moves for the street enemies, the Deacon's men and Moreau are under **Loop 3 and loop 5 moves**, below, and **Vivian's, Whitcomb's, the Deacon's and the nobody's joined them on December 7, 2026**.
- **The mini bosses scale too, but only in numbers** (decided December 7, 2026): **Iron Mike Coyle, his dockhands and the Choirboy get the +10% a loop**, and **no new moves**: their cycles stay the same every loop, so they can still be learned. At loop 7: Coyle Grit 144, his dockhands 29 each, the Choirboy 160.
- **The final boss doesn't scale by loop** (decided December 7, 2026): Kessler's old self already grows with the night's Dirty cards (see Concept v1.md), and he only shows up in the late loops.
- **Mickey Shaw keeps his own scaling** (+15 Grit each time he comes back, plus your remembered cards).

### Time in fights
- **Clock between turns: 2 minutes per fight turn** (was 3; changed December 10, 2026 so nights feel less rushed), on top of whatever hits and Stalls cost. It doesn't count toward "minutes lost this fight".
- **The budget for a clean night** (18 stops: 13 fights including Coyle and Shaw, about 5 turns each):

  | Where the 480 minutes go | Minutes |
  |---|---|
  | Walking (16 steps down a lane, 2 crossings) | 120 |
  | Other stops (5, about 10 minutes each) | 50 |
  | Fight turns (about 65, at 2 minutes each) | 130 |
  | Hits and Stalls (about 9 net per fight) | 115 |
  | Spare (more stops, about 3 or 4) | 65 |
  | **Total** | **480** |

  A rough night reaches about 14 stops. Since the harder fights (December 10, 2026, see Harder fights and reward choices), the spare shrinks to roughly 25-40 minutes.
- **Knockouts:** if one fight costs you **60 minutes** (the same count Against the clock cards read: hits, Stalls and your own costs, not the clock between turns), you're **knocked out**. The fight ends with no reward, and you wake up **30 minutes later** in the same spot. In an interrogation, the suspect **walks instead** (a failed interrogation). Prototype 1's per-fight budget becomes 60 minutes to match.

### Harder fights and reward choices
Decided December 10, 2026 (plan A: a steeper curve, more ways to change the deck). Numbers tuned with the balance bot (game/tools/sim).

- **Tougher opponents:** on top of the move lists below, every street enemy has **+10% Grit**, every suspect **+15% Composure**, and every hit and Stall costs **+10% minutes** (rounded, so small hits often stay the same). Per-loop growth (+10% a loop) stacks on top. The move text shows the scaled minutes.
- **Every reward screen has two paper slips beside the cards:** **SHARPEN ONE** (leave the cards and upgrade one card already in your deck, either side; not a Dirty card or a starter) and **CUT ONE** (leave the cards and cut one card from your deck; not a Wound, and the deck never goes below **8 cards**). Taking a card is still the default; nothing is skipped. A Dirty card cut this way doesn't take Guilt off (the chapel stays Guilt's one way down).
- **What the bot measured** (a careful but simple player, whole nights of 11 fights): nights cost about **+25 minutes at loop 1, +35 at loop 3 and +40 at loop 5** compared with before, so the 65 spare minutes from the slower clock shrink to roughly 25-40. Early fights take about 6 more minutes in total; the late, bigger fights carry most of the extra. Using the slips saves about 6 minutes a night over always taking a card. A real player using memory cards should land lower.
- **Watch in playtests:** whether the cop and a thug together (the hardest regular fight) now knocks too many players out, and whether CUT ONE makes the chapel feel pointless (the chapel still takes Guilt off for a Dirty card).

### Street enemies
Move lists with numbers are under **Street enemy move lists**, below.

- **Six regular types**, mixed into singles, pairs and groups:

  | Enemy | What makes them different |
  |---|---|
  | **Dock thug** | The basic brawler: Swing, Heavy swing, Grab (Prototype 1's enemy) |
  | **Hired muscle** | Slow and huge. He Winds up, then his next Swing hits double |
  | **Pickpocket** | Lifts some of your cash and Runs. Beat him within 3 turns or the cash is gone |
  | **Knife man** | Small cuts that add Wounds to your deck |
  | **Crooked cop** | Calls backup, and Flashes the badge: +1 Heat unless you beat him that turn |
  | **Corner boys** | Three weak enemies at once, where Bar brawl and Clear the room shine |

- **Who you meet depends on the lane** (decided December 6, 2026): the Docks run to dock thugs and hired muscle, Downtown to crooked cops and pickpockets, the Market to pickpockets, the Hills to knife men and corner boys. **After 1:00 the big men come out:** dock thug −10% and hired muscle +10% in every lane. The odds are under **Street fight odds by lane**, below.
- **Ambushes:** who comes **depends on Heat**, not the lane: muggers at low Heat, crooked cops in the middle, **the Deacon's men** at high Heat. **Ambushers act first.** Heat levels and ambush odds are under **Heat**.
- **Tougher through the night: two tiers.** After **1:00**, tougher versions show up, with more Grit and an extra move.
- **Tougher every loop:** +10% Grit a loop, and new moves at loops 3 and 5 (see Enemies get stronger every loop).
- **Iron Mike Coyle** (waterfront mini boss): Coyle plus two dockhands. **Another dockhand arrives every 2 turns** (never more than **4 at once**) until Coyle falls, and **beating Coyle ends the fight**.
- **The Choirboy** (jazz club mini boss): a **counter-puncher who sings**. Some turns he shows **Counter** and hits back once for every Strike you play; between rounds he sings a **verse**, and each verse makes his punches harder.
- **Mickey Shaw** (middle boss): **he remembers.** Each loop he adds your **most-played card from the night before** to his own moves, so he fights more and more like you, on top of coming back stronger every loop.

### Night map
Decided December 6, 2026; **rewritten later that day** with the layout. **The data spec (rules, weights and the 40-row table) is in Night map layout.md.**

- **Shape: branching paths, like Slay the Spire.** You only move forward, row by row, from 10 pm toward dawn. **40 rows**, more than anyone can reach: even a route that skips every fight costs about 12.5 minutes a row.
- **Lanes are districts.** Usually **three lanes: Docks, Downtown, Hills.**
  - **Docks:** the waterfront (Crane at 3:15, behind Iron Mike Coyle), the pub.
  - **Downtown:** the hotel bar (Vivian), the Courier building (Whitcomb), the jazz club (the Deacon, behind the Choirboy), and the police precinct (after 3:15, once you've made the accusation on the case board; where you turn yourself in).
  - **Hills:** Moreau's photo studio, the chapel.
  - **The Market** (a fourth lane, random stops only) splits off Downtown in the busy middle of the night.
- **The shape is rolled every night** (from the night's seed):
  - **The split:** Downtown splits off the Market for **5 rows**, starting in rows **4–8**.
  - **The swing bridge:** only the Docks and the Hills are open for **2 rows**, starting in rows **9–14** (Downtown merges into the Docks). At a clean pace it falls around 3:00: the squeeze toward the waterfront.
  - **Three chokepoints:** single rows where the whole city narrows to one street, one in each of rows **3–8, 9–16 and 17–24**. **One holds the Flashback;** the other two draw a random stop, face-up, and **later hold the main story events**.
  - Following a split, a merge or a chokepoint counts as staying in your own lane (5 minutes), so a chokepoint is also a free way to change lanes.
- **Main-case places:** **Moreau's studio and the pub are on random rows each night** in their lane (the first in rows 1–3, then one every 3–5 rows), **always face-up**. The places that come later (waterfront, hotel bar, Courier building, jazz club, precinct, a fixed chapel) keep **one pin every 6 rows**, but **where each lane's pattern starts is rolled each night** (decided December 7, 2026): a shift of 0–5 rows per lane, with Downtown's four shifting together so they never share a row (Night map layout.md). Once they're built, **the studio or pub rolls again** if it lands on one of their rows. In the prototype they're still random stops, so nothing shifts yet. Either way a place repeats down its lane, so you can't get locked out of it.
- **Rows are steps, not times. The clock decides what's happening.** Arrive at the hotel bar at 11:40 and Vivian is there; arrive at 1:30 and she's gone. Be on the waterfront before 3:15 to save Crane. **6:00 ends the night wherever you are.**
- **Walking time depends on distance:** walking down your own lane is short (**5 minutes**); crossing to another lane is long (**20 minutes per lane**). Cab fare crosses lanes for free.
- **What stays every loop:** the number of rows, the lanes and their districts, the rules, and the story places' spacing (one every 6 rows). **What changes every night:** the shape, the studio and pub rows, where the story places' rows start, and which random stops appear where.
- **Suspects keep schedules:** each one moves between **2–3 places** over the night. Learning the schedules across loops is part of the detective work (times and places under **Suspect schedules**).
- **What you can see:** main-case places and chokepoints are always visible. **Random stops are face-down pins** until you're on a stop next to them, or something reveals them (the late edition: the next 5 rows; a tip from the informant or a quiet booth at Heat 0: the next 3 rows).
- **Random stop weights:** street fight **45%**, pawn shop 7%, diner 7%, chapel 7%, doctor 6%, gym 7%, darkroom 7%, evidence room 7%, quiet booth 7%.
- **Street fights:** stops you choose to visit, **plus ambushes on the way** that get more likely as Heat rises.

### Turn and encounters
- **Encounters:** two kinds. **Street fights** are the regular encounters (thugs, ambushes). **Interrogations** are the big encounters, like Spire's elites.
- **Mini bosses** at **fixed story places** (how they fight: see Street enemies):
  - **The Choirboy** (the Deacon's enforcer) guards the jazz club; beat him to reach the Deacon.
  - **Iron Mike Coyle** (the dock gang boss) stands between you and Crane on the waterfront before 3:15, so **saving Crane needs a fight**. It's a brawl where backup arrives in waves.
  - **After a warning** (when the murder moves), Coyle stays on the waterfront and **a new random tough guards the new spot**.
- **Failed interrogation:** the suspect walks and is warned, leaving for their next place on their schedule. They're harder for the rest of the night, and word spreads, so other suspects get tougher too. Lies you already exposed still become memories.
- **Deck:** one deck with mixed cards. Street cards are dead weight in interrogations and the other way round, so every card you add has a cost.
- **Dirty cards + hidden Guilt:** strong dirty cards (threaten, bribe, plant evidence) add **Guilt**. **Guilt is hidden: there's no meter.** Players only sense it: **card art darkens, red creeps in** (see the color scheme in Look.md) and **Kessler's dialogue gets crueler** as it rises. Guilt shapes which endings are possible, and it makes the final fight against his old self harder.
- **Wound cards (healing):** big hits add a junk **Wound** card to your deck as well as costing time. "Healing" means removing Wounds at certain stops or with certain items.
- **Energy:** called **Nerve**. **3 Nerve and 5 cards drawn per turn** to start; max Nerve grows by at most 1 a loop, up to 6 (see Nerve growth).
- **Calm (block):** resets every turn.

### Night
- **Health:** time is the only health. Getting hit costs minutes on the clock ("you got knocked out and woke up at 3:40"). When the clock reaches dawn, the loop resets.
- **Night length:** about 40 real minutes (480 in-game minutes), from 10pm to the 6:00 execution.
- **Walking:** 5 minutes down a lane, 20 per lane crossed (see Night map). A night has **about 18 stops** as a target (see Time in fights). Your route is part of the strategy.
- **Stop mix:** **about 7 street fights, about 4 interrogations, about 7 other stops**.
- **Heat:** failed interrogations raise it, and street fights raise it a little (noise draws attention). High Heat also means more ambushes on the way, worse ambushers and higher prices (numbers under **Heat**).
- **Stop effects** (decided December 6, 2026): see **Stops**, below.
- **Cash and shops:** cash from thugs' pockets, spent at shops (numbers under **Cash and shops**).
- **Items:** single-use things carried in **3 pocket slots**. **The all-night diner sells food and drink items** (like coffee); **the pawn shop sells the rest** (see Items).

### Stops
Decided December 6, 2026. Service stops take **10 minutes**.

| Stop | What it does |
|---|---|
| **Pub** (pick one) | **Gossip** (free): the next time you face Moreau, his first **two** moves are shown · **the card game:** bet $9, 50% to pick 1 of 3 photo-paper cards, and **10% of the time a silver print replaces one of the three** · **a bar fight** (a dock thug, $5 if you win, +1 Heat) · while Moreau is there, **interrogate him** |
| **Chapel** | **Remove 1 card** from your deck; **if it's a Dirty card, take 1 hidden Guilt off** (once a loop; decided December 7, 2026) |
| **Doctor's back room** | **Remove every Wound** |
| **Boxing gym** | Upgrade 1 card that works in street fights; **stay 10 more minutes to upgrade a second** |
| **Darkroom** | Upgrade 1 card that works in interrogations; **stay 10 more minutes to upgrade a second**, or to fuse two copies or push an upgraded card for a finish (any card that isn't Dirty; see Darkroom finishes, after the planned work) |
| **Evidence room** | Pick 1 of 3 cards, at least 2 of them interrogation cards and at least 1 Evidence |
| **Quiet booth** | **−3 Heat**; at Heat 0, a **tip** instead: flip the face-down pins in the next 3 rows |
| **Pawn shop** | Keepsakes, cards, items; **a tip ($4): flip the face-down pins in the next 3 rows**; paying off the informant (−2 Heat for $6); upgrading a Dirty card (+1 hidden Guilt) |
| **All-night diner** | Coffee |
| **Flashback** (on a chokepoint) | Relive it: **+1 max Nerve** (once a loop, kept across loops, up to 6) for **20 minutes and +1 hidden Guilt**, and the next of its seven scenes; **once Nerve is at 6, the next scene for 20 minutes and no Guilt**; or walk past for nothing |

- **Stop screen rules** (decided December 7, 2026, with the stop screens in Look.md): **the pawn shop's shelf holds 3 cards, one each of newsprint, case-file and photo paper** (silver is never sold). **Walking into a stop and leaving without using it still costs the stop's 10 minutes.** **At the evidence room you must take one of the three cards**, as with fight rewards. **The pub has its own stop screen** (gossip, the card game, a bar fight, Moreau while he's there), like the other service stops.
- **Guilt's one way down** (decided December 7, 2026): removing a **Dirty** card at the chapel takes **1 hidden Guilt off** (if there's any), **once a loop**. Removing any other card doesn't touch Guilt. Everything else only raises it (Dirty cards, the Flashback while it still gives Nerve, the notebook, Dirty upgrades). **Not in Prototype 1:** its brief keeps the chapel as card removal only. See Known risks.

### Loop
- **At dawn the deck goes back to the starting deck.** Classic roguelike: every night is a fresh build. Memory cards stay through every loop and join only their own fights (see Memory cards). **Max Nerve gained at the Flashback stays too, and so do the Flashback scenes you've seen.**
- **Enemies and suspects get stronger every loop** (see Enemies get stronger every loop).
- **The night is partly fixed:** main-case events always happen at the same time and place, **unless there has been a warning** (see Case in Concept v1.md). The map's shape, street fights and other stops change every night.
- **No early restart:** a night always runs until dawn.
- **Guidance:** at the start of each loop, **the voice hints at your next step**.

### Darkroom finishes (fuse, push it)
Decided December 8, 2026, from three of the picked gimmicks (Push your luck, Double exposure and print finishes), merged into one system. **Built after the planned work; numbers set then.**

- **Finishes are the system:** a card can carry **one finish** on top of its upgrade. There are three, each a real darkroom accident:

  | Finish | How you get it | Effect |
  |---|---|---|
  | **Double-exposed** | **Fuse:** two copies of the same card become one (two negatives on one print). Always works; you give up a card | Its effect repeats the first time it's played each fight |
  | **Solarized** | **Push it** (1 in 3) | +50% to its numbers once you've lost 30 minutes this fight (the counter Against the clock cards read) |
  | **Fogged** | **Push it** (1 in 3) | Costs 1 less, and Fades (on a 0-cost card that's a pure loss: part of the gamble) |

- **Push it (over-developing):** an **upgraded** card goes back in the tray: **1 in 3 solarized, 1 in 3 fogged, 1 in 3 ruined.** A **ruined print goes black and counts as a Wound for the night**, so the doctor, the bandage, Wrong crowd and Scar tissue handle it with no new card state.
- **Where and what it costs:** **the darkroom only**, on **any card that isn't Dirty or a memory**, street cards included (it gives street decks a reason to visit the darkroom). Fusing or pushing **uses the second-upgrade slot** (the SECOND ONE strip, 10 more minutes).
- **Never in rewards or the pawn shop**, like upgrades. Everything resets at dawn with the deck.
- **For the look chat:** three card looks that must not read as an Echo (a photo negative; Déjà vu's art is already double-exposed), must stay grey (solarizing brightens and fog lightens; never white) and must not hide the restamped numbers. Double-exposed as two offset positives, never inverted.

### Sell out and the dead night's card
Decided December 8, 2026. **Built after the planned work; numbers set then.**

- **Sell out** (a keyword, from Inscryption's blood cost): to play the card, **burn another card from your hand**. It goes on **Tire iron, Rough him up and Frame him** (decided December 10, 2026: one street, one both, one interrogation), which **cost 0 Nerve**: the burned card is the price. **The card you burn must be a real card, not a Wound, Doubt or Regret**, so the betrayal costs something and it never becomes a free Wound cleaner.
- **A card from a dead night** (from Inscryption's death cards): at dawn, pick one card from the night's deck. **Next night it's one of the three cards in your first reward**, on its plain side (no upgrades or finishes in rewards). It's offered, not given, so every night still starts from the same twelve cards. It shows in the dawn sequence's KEPT row.

### His old self's voice (Guilt in play)
Decided December 8, 2026, from three of the picked gimmicks: his old self cutting in and the talking card are kept as **one voice, his old self's**; bad habits are dropped. **Built after the planned work; numbers set then.**

- **His old self cuts in** (from *Disco Elysium*'s inner voices): **at most once per interrogation**, with **odds that rise with hidden Guilt** (rare at low Guilt, likely at high), so the temptation grows without a visible switch. He offers **a copy of a random Dirty card from the pool, at 0 Nerve, with Fades**, **drawn even when your hand is full** (past the 10-card limit). Played, it adds its Guilt and **joins his deck in the final fight** like any Dirty card played that night. Left alone, it Fades.
- **The talking card** (from Inscryption's Stoat): **Lean on him speaks in the same voice**, one line when it's drawn. **Silent at low Guilt**; from the middle tier it talks, crueler at high. Its silence is the reward for staying clean.
- **Built December 10, 2026** (first pass, placeholder lines): cut-in odds a turn from turn 2 by Guilt tier 4 / 12 / 25 / 40% (draft numbers); the blessing's envelope $15 / $10 / $6 / $4 by tier, and only two tips (the chapel and the envelope) at high Guilt; the free upgrade is the next gym or darkroom upgrade at no time; the dead night's card is picked at 6:00 in Kessler's own words and sits in the KEPT row.
- **For the writing chat:** Lean on him's lines (middle and high tiers) and his old self's cut-in lines, in the voice of Writing.md's high tier.

### The blessing at dusk
Decided December 8, 2026 (from Slay the Spire's Neow). **Built after the planned work; numbers set then.**

- **From loop 2 on**, the 10:00 call ends with **a choice of 1 of 3 small boons:** a free upgrade, a removed card, or a little cash. Loop 1 stays the bare night for learning it.
- **In-world, not a gift:** each boon arrives as a tip the voice passes on ("the gym on Third keeps a light on for you"), so the voice points and the city gives. The supernatural stays a hint.
- **Better boons at low Guilt**, so clean runs get a little help against the enemies' per-loop scaling (see Known risks, Growth vs. scaling).
- **Never Nerve** (the Flashback stays its only source) and **never Guilt off**: a card removed this way doesn't touch Guilt, even a Dirty one (the chapel stays Guilt's one way down).
- **On screen** (changed December 10, 2026): the call rings on **the phone in the walkable room** (his office), and the three boons are **tips you pick up as objects on the desk**, one per boon. Introduced by the call itself, never by a tutorial prompt.

### Kessler's office
Decided December 8, 2026 (from Inscryption's cabin). **The last thing built:** after the planned work and after every other gimmick here.

- **A small room of riddles:** Inscryption-style puzzles (a safe, a cipher, a hidden compartment) that stand on their own and don't need the case. Grounded objects only, so the supernatural stays a hint.
- **What a solved riddle unlocks:** **hints**, and **keepsakes**. An unlocked keepsake **joins what the pawn shop can sell**, and you may also **start a night carrying one unlocked keepsake**, picked before 10:00. **Only one, and it takes one of the four slots** beside the lighter, so the pawn shop and the mini bosses' drops still matter.
- **When you can visit:** **free between loops** (after the rewind, before the 10:00 call), and **during a night as a face-up pin on Downtown** (like the studio), costing the usual walk plus **10 minutes**, like any service stop. Which rows it sits on is set with the night map when it's built (Night map layout.md).
- **The case board hangs on his office wall.**
- **The four riddles, a chain** (decided December 10, 2026; each opens the next, and nothing tells you how: only what's written on the objects):
  1. **Shelf crossword** (right half of the shelf): 14 Across, circled in pencil, "Falls on this city every night and never runs dry. (4)" with "Dial it." under it. Answer RAIN. **Reward: the street map goes up on the office wall; every night from then on starts with the first 6 rows of pins face-up.**
  2. **Wall safe** (wall right of the door): an old letter telephone dial glued over the lock. RAIN dialed is 7246. **Reward: the brass key, and the lucky silver dollar (keepsake).**
  3. **Corner cabinet** (front right corner, opened with the brass key): four cut-apart frames, each with a clock in the picture (11:35, 5:35, 10:20, 3:15); put back in the order of the night (10:20, 11:35, 3:15, 5:35). **Reward: a fourth item pocket, for good, and the screwdriver.**
  4. **Loose floorboard** (under the table, pried with the screwdriver). **Reward: the clipping (keepsake), and an old notebook page that pins one suspect's hours on the case board** (the first of Vivian, Whitcomb, the Deacon not yet sighted).
- **The two office keepsakes stay out of the pawn shop until their riddle is solved.** Solved riddles stay solved across loops. As built, a solved keepsake goes straight into a free keepsake slot. **(DRAFT, invented when built:** riddles are worked from the room while on the map, for no time.)
- **The office is the walkable room** (decided December 10, 2026): the riddles sit hidden in its free spots (the front right corner, the wall right of the door, the right half of the shelf, under the table). Other gimmicks stay on the map and in fights, except the blessing's call (above).

### People remember failure
Decided December 10, 2026 (from *Hades*). **Mostly writing; built with the gimmicks.** Only Shaw truly remembers the loop (Concept v1.md), so failure is carried by **Kessler**, and the others only **sense** it.

- **Kessler remembers:** when an earlier loop went badly with someone (you failed their interrogation, they got away, they warned off, or Crane died on your watch), **his opening narration line changes** the next time you meet them ("Last time she walked out on me. Not tonight."). One line per suspect per kind of failure, kept to the last failure only.
- **They sense it:** from **loop 5** (when their new moves already "leak through"; Writing.md), suspects and street enemies who beat you before get an **uneasy déjà vu line** ("Have we done this before?"). They never know why, and never say "loop".
- **Shaw speaks openly:** he remembers, so his lines name past nights outright, and grow surer each loop ("You always come down this street.").
- **After the bad ending** (Too many loops), the restart's new déjà vu lines (Concept v1.md, Loop limit) use the same set.
- **No mechanics:** nothing changes in the fight itself; the per-loop scaling and loop 3/5 moves already do that.
- **For the writing chat:** Kessler's failure openers (per suspect: failed, got away, warned off, Crane died), the loop 5 déjà vu lines, Shaw's remembering lines.
- **Built December 10, 2026** (first pass, placeholder lines in src/data/remember.ts): each run keeps the last failure with each suspect, the Choirboy and each street crew (beaten, walked or got away), cleared by a win or a payoff. On a **later loop** his changed opener shows as the fight opens; from loop 5 their déjà vu line follows it. **Not built yet:** Shaw's lines and the Crane-died opener (Shaw and the 3:15 scene aren't in the game yet), and the restart after the bad ending.

### Side cases
Decided December 10, 2026 (structure C, Concept v1.md). **Built after the gimmicks; numbers set then.**

- **Small cases inside the main run**, grown from the night map's **witness** and **stray clue** spots: a witness's problem or a stray clue opens a small mystery (a missing person, a stolen camera, a shakedown) that takes **a few loops** to close, since the night repeats and what you learn carries over on the case board.
- **Shape: a small trail** (decided December 10, 2026): **a witness** tells you a problem; **a stray clue on a later loop** points to a place and an hour; **you go there and settle it** (about 2 to 3 loops). The main case in miniature, using the schedules and the case board.
- **How many** (decided December 10, 2026): **not fixed: each game holds between 1 and 5**, picked at random from a larger pool, so replays differ. (Working assumption, not yet confirmed: one open at a time, the next opening once one closes.)
- **On the case board** (decided December 10, 2026): **one small index card in a corner per open side case**: the witness's problem, then the clue's place and hour once found.
- **In the office room too** (decided December 10, 2026): once read, **the note stays pinned on the wall by the door** where it came in; **the clue gets pinned beside it, with string between**. Clicking either opens the case so far.
- **Rewards: cash or keepsakes**, never main-case clue memories, Nerve or Guilt off, so they help the run without solving the story. *(Replaced December 11, 2026: see "Much stronger rewards" below.)*
- **Much stronger rewards** (person asked December 11, 2026, picked A "a favor owed for good"): closing a case pays **$40 to $60** and the witness **owes you a favor for the rest of the game, kept every loop, for all five heroes**. Still never clues or Guilt off. Kessler also gets the case's keepsake when it has one (they are his; the other heroes no longer get them). Favors (DRAFT numbers, tuned with the balance bot, tools/sim/owed.sim.ts):
  - The stolen camera, **Hirsch's early prints**: the first 4 rows of the map start face-up every night, fog or not.
  - The missing sister, **Dot's coat check**: carry 5 keepsakes instead of 4.
  - The shakedown, **Russo's coffee**: +1 Nerve on the first turn of every street fight.
  - The widow's watch, **Mrs. Feld's nephew**: the first knockout each night costs no time.
  - The ferryman's debt, **Gus's ferry**: once a night, cross to another lane with no walking time.
  - The bent badge, **Doyle's old beat**: ambushes (and John's patrol catches) are half as likely.
  - The love letters, **an envelope that smells of violets**: +$20 at the start of every night.
  - The fixed fight, **Danny Kowalski**: every street fight, the first of them starts with 10 less Grit.
  - The poor box, **Father Quinlan's prayers**: the first Wound each night is struck out.
  - The barman's stock, **Mac's first round**: +1 Nerve on the first turn of every fight.
  - Hidden: the switchboard girl, every interrogation starts with 12 less Composure; Room 512, +1 maximum Nerve every night (the strongest, kept because it takes the matchbook hunt).
  - The case board shows an **[OWED]** index card under the side card: favor names, with what each does in the hover note. Bot (loop 3): a single favor saves about 10 to 45 minutes a night (Room 512 more), five together 120 to 200.
- **Kept apart from the main case** (Concept v1.md: main-case memories stay separate from general loop rewards): their notes sit on a corner of the case board, not tied to the WHO slot.
- **Built December 10, 2026** (first pass, placeholder writing in src/data/sides.ts, DRAFT numbers): a pool of 10 (the stolen camera, the missing sister, the shakedown, the widow's watch, the ferryman's debt, the bent badge, the love letters, the fixed fight, the poor box, the barman's stock; 10 asked for by the person to reduce overlap). A new game picks 1 to 5; one is open at a time. **The note comes under the office door** (the walkable room); reading it opens the case. **On a later loop**, visiting the clue's stop (pawn shop, diner, booth, evidence room, chapel or doctor) finds the clue: a place and an hour (about an hour wide). Walking into that place in that hour starts a street fight; a win pays the case's keepsake (cash if you can't carry it) or cash, and the next note comes under the door. A loss keeps the trail open. Its corner card on the case board shows the case and, once found, the place and hour.
- **To set when built:** how many side cases a game holds and how they're picked (random per game), how a side case opens and closes, their notes on the case board, and the other playable characters' place, since they were parked until side cases exist.

### Weather at the window
Picked December 10, 2026 (second gimmick batch, F). **Built the same day, DRAFT numbers.** Seen from the office window in the walkable room; the voice mentions rain or fog on the 10:00 call, so the rules are taught by the story.

- **Each night rolls its weather** (loop 1 is always clear): clear 4, rain 4, fog 2 (weights).
- **Clear:** you see one row further: arriving at a row flips the row after next face-up too.
- **Rain:** each lane crossed takes **5 more minutes**, but nobody looks twice in the rain: **ambush odds are halved**.
- **Fog:** every pin past the first row starts **face-down**, the regular places too (the office street map still flips its rows).

### Matchbooks
Picked December 10, 2026 (G). **Built the same day, DRAFT rewards.** Walking into a place pockets its matchbook, **kept for good across loops**; they sit in a glass bowl on the office desk (the overlay "matchbooks").

- **Three sets of three**, each paying something for good once complete: **The bars** (pub, hotel bar, jazz club): +$5 at the start of every night. **The all-nighters** (diner, pawn shop, doctor's back room): every night starts with one coffee. **The rackets** (boxing gym, quiet booth, darkroom): your first fight each night starts with +1 Nerve.
- **Matchbook phone numbers** (picked December 10, 2026, K; reward picked: a hidden side case; built the same day, placeholder lines): **the jazz club's and the hotel bar's matchbooks have a number pencilled inside** (shown on the matchbook in the bowl). **Dialing it on the office phone** (the overlay "phone", a rotary dial) opens a **hidden side case** (The switchboard girl, Room 512) that is never picked at random and sits on top of the game's 1 to 5: the call is its note, and it comes next after the case you're on. Their rewards are bigger ($40, or the dead informant's notebook). A wrong number just rings out.

### Stances in interrogations
Picked December 10, 2026 (I). **Built the same day, DRAFT numbers.** Three paper tabs over END TURN in interrogations; **once a turn, no Nerve**; none until you pick one. The first-person view moves with his body (closer when leaning in, higher when standing).

- **Lean in:** Pressure cards deal **+2**; his hits cost you **1 more minute**.
- **Sit back:** his hits cost **1 minute less**; Pressure cards deal **1 less**.
- **Stand up:** Evidence cards deal **+2**; **no Calm cards**.

### The stray cat
Picked December 10, 2026 (second batch, N). **Built the same day, DRAFT numbers, placeholder lines.** A black cat sits on one stop's step each night (past the first rows; never a street fight, the Flashback or the pier). Only the pin's hover note says so ("A black cat sits on the step"); the art for the cat is still to come.

- **Walk into its stop to follow it**, once a loop. The third time, it leads you to **the stash: $30 and a torn diary page that pins one suspect's hours on the case board** (the first of Vivian, Whitcomb, the Deacon not yet sighted). Then it's gone for the game.

### Four hidden gimmicks (picked and built December 10, 2026: A, B, D, I)
Subtle, animated, never named on screen (like weather and matchbooks). **Lines DRAFT.** Code: src/data/office-signs.ts, room.ts, sweat() in app.ts.

- **Sweat bead (A):** when a suspect tells a lie (the red slip becomes a told lie), one bead of white paper runs down the side of his face. It sits at the temple, never near the eyes.
- **Shadows on the blinds (B):** the office window has paper blinds. Every 30 to 60 seconds a shadow passes behind them: nobody on loops 1 and 2; **two men in flat caps** from loop 3, after a warning, or once a street crew has beaten you; **Shaw's wide hat** once he has come for you, and he stops in the middle a beat, as if he can see in.
- **The photo on the table (D):** the forged hill-street print in a stand-up frame, back left on the table. Loop 1 whole; loop 2 the pasted man's edge lifts; loops 3 and 4 he is gone, a ghost of the paste's edge left; loop 5 on the lamp goes out too. **Once the accusation is made it is the honest print: one man under the lamp.**
- **The office radio (I):** a radio (drawn paper shape, no photo licensed yet) on the filing cabinet reads the ten o'clock news about Abrams. The last sentence follows what changed: the accusation made, Shaw beaten, Crane dead last night, a wrong accusation, or just "no comment for some time" from loop 2.
- **Content note:** a paper sheet before the title screen on the first start, and a CONTENT NOTE page under HOW TO PLAY (wording DRAFT).

### The four planned pieces (built December 10, 2026)
Found in the plans but never built; the person said build all four. **DRAFT numbers, PLACEHOLDER lines.**

- **Carry one office keepsake from 10:00** (Kessler's office): keepsakes won back for good (the office riddles' silver dollar and clipping, side case keepsakes) go on **the shelf by the office door** (the overlay "shelf"). Before the first step of a night, take **one** of them; it takes a keepsake slot and **comes with him every night until put back**.
- **The phone booth** (Map stops): **an unskippable stop on a chokepoint** (the person, December 10, 2026): every night, one of the chokepoints that isn't the Flashback's is the phone booth, so every route walks past it. (This leaves one chokepoint for a story beat, where Night map details planned two; revisit when the story beats are built.) **It rings as you walk past** (5 minutes): the voice says one true thing sideways: a hint to read a matchbook's cover (a hidden case), a stray clue, or the next 3 rows turned face-up. **At Heat 3 or more, one call in three is a favor instead:** say yes and Heat drops by 3, for **+2 hidden Guilt**; hang up and nothing happens.
- **Starting deck story bits** (Starting deck story tie-ins): **the first suspect you sit down with notices the lighter and the matchbook** he never uses, with a line of their own (once a game). **The first time you leave Lean on him on the chapel rail**, Kessler notices, and **at the next interrogation his old self answers** ("You left me on a rail with the candles...").
- **Stray clues from street fights** (Street fight): a won street fight has a **15%** chance of a stray clue from their pockets: it moves an open side case on to its clue, or pins a suspect's hours on the case board.

### Street enemy move lists
Decided on December 6, 2026: the hit sizes, how each enemy picks its moves, and the rules under each list. The numbers are sized to the time budget (about 9 net minutes lost per fight) and get tuned after Prototype 1. They're **loop 1 numbers**: Grit goes up 10% a loop (see Enemies get stronger every loop). **Odds** means the enemy picks its shown move at random with those odds and never shows the same move three turns running. **Cycle** means a fixed order you can learn.

**Dock thug** · Grit 40 (after 1:00: 55) · odds
| Move | Odds | Effect |
|---|---|---|
| Swing | 50% | 6 minutes |
| Heavy swing | 20% | 11 minutes and a Wound |
| Grab | 30% | One card in your next hand can't be played |
| *After 1:00:* Dirty boot | joins the mix | 5 minutes that Calm can't stop |

**Hired muscle** · Grit 60 (after 1:00: 85) · cycle: Shove → Wind up → Swing
| Move | Effect |
|---|---|
| Shove | 4 minutes; discard one random card from your next hand |
| Wind up | Nothing now; his next Swing hits double |
| Swing | 9 minutes (18 after a Wind up, plus a Wound) |
| *After 1:00:* Bear hug | Joins the cycle after Swing: two cards in your next hand can't be played |

**Pickpocket** · Grit 22 (after 1:00: 32) · cycle: Lift → Jab → Run
| Move | Effect |
|---|---|
| Lift | Takes $5 of your cash (or all you have if less) |
| Jab | 4 minutes |
| Run | Gets away at the end of the turn with your cash and the reward |
| *After 1:00:* Trip | Replaces Jab: 3 minutes, and one card in your next hand can't be played |

Beat him first and you get your cash back, plus whatever he was carrying.

**Knife man** · Grit 30 (after 1:00: 44) · odds
| Move | Odds | Effect |
|---|---|---|
| Cut | 40% | 4 minutes, plus a Wound if Calm didn't stop all of it |
| Feint | 30% | Nothing now; his next Cut ignores Calm |
| Lunge | 30% | 10 minutes |
| *After 1:00:* Twist | joins the mix | 6 minutes, +2 for each Wound in your deck |

**Crooked cop** · Grit 45 (after 1:00: 65) · odds
| Move | Odds | Effect |
|---|---|---|
| Nightstick | 40% | 7 minutes |
| Flash the badge | 30% | +1 Heat unless you beat him this turn |
| Call backup | 30% (once a fight) | A dock thug joins |
| *After 1:00:* Cuffs | joins the mix | Two cards in your next hand can't be played |

**Corner boys** · three of them, Grit 14 each (after 1:00: 20 each) · each picks on his own, odds
| Move | Odds | Effect |
|---|---|---|
| Jab | 60% | 3 minutes |
| Mouth off | 25% | Next turn, every corner boy's Jab costs 2 more minutes |
| Scatter | 15%, only when one is left | He Runs: gone next turn, with the reward |
| *After 1:00:* Gang up | — | If all three Jab in the same turn, you also take a Wound |

**The Deacon's men** (ambush only, at high Heat) · two of them, Grit 35 each (after 1:00: 50 each) · odds
| Move | Odds | Effect |
|---|---|---|
| Sap | 45% | 8 minutes |
| Hold him | 35% | Two cards in your next hand can't be played |
| Message from the Deacon | 20% | +1 Heat and a Wound |
| *After 1:00:* Work him over | joins the mix | 5 minutes, twice |

**Street fight odds by lane** (decided December 6, 2026) · in %: dock thug / hired muscle / pickpocket / knife man / crooked cop / corner boys
| Lane | Before 1:00 | After 1:00 |
|---|---|---|
| Docks | 40 / 20 / 10 / 10 / 5 / 15 | 30 / 30 / 10 / 10 / 5 / 15 |
| Downtown | 15 / 10 / 25 / 15 / 25 / 10 | 5 / 20 / 25 / 15 / 25 / 10 |
| Market | 15 / 10 / 30 / 15 / 15 / 15 | 5 / 20 / 30 / 15 / 15 / 15 |
| Hills | 20 / 10 / 15 / 25 / 5 / 25 | 10 / 20 / 15 / 25 / 5 / 25 |
| A chokepoint | 30 / 15 / 15 / 15 / 10 / 15 | 20 / 25 / 15 / 15 / 10 / 15 |

The pub's bar fight is always a dock thug.

**Who ambushes you**
| Heat | Ambushers (they act first) |
|---|---|
| 0 | No ambushes |
| 1–3 | Muggers: a pickpocket, a knife man or corner boys |
| 4–6 | A crooked cop, often with a dock thug |
| 7–10 | The Deacon's men |

**Loop 3 and loop 5 moves** (decided December 6, 2026; each enemy gets what fits it; the last four suspects added December 7, 2026). They join from that loop on, on top of the after-1:00 moves.
| Enemy | Loop 3 | Loop 5 |
|---|---|---|
| Dock thug | **Bottle** joins the mix (15%): 8 minutes and a Wound | **Knows your hook** (always on): your first Strike each turn deals half damage |
| Hired muscle | **Shrug it off:** on his Wind up turns he takes half damage | **Charge** joins the cycle after Swing: 14 minutes, and Calm stops only half of it |
| Pickpocket | **Quick hands:** Lift takes $8 | **Knows the alleys:** his cycle becomes Lift → Run, so you have 2 turns to beat him |
| Knife man | **Open the old cut:** Cut costs 2 more minutes for each Wound in your deck | **Bleed** (always on): each Wound in your hand at the end of your turn costs 2 minutes |
| Crooked cop | **Write you up:** Flash the badge is +2 Heat | **Call it in:** Call backup can happen twice a fight |
| Corner boys | **Another one:** a fourth corner boy joins on turn 2 | **Mouth off** also makes one card in your next hand unplayable |
| The Deacon's men | **Hold him** also adds a Wound | **Message received:** Message from the Deacon is +2 Heat |
| Felix Moreau | **Burn the negatives** joins the mix (15%, a Stall): 8 minutes, and Evidence cards cost 1 more next turn | **I've told this before:** he opens every interrogation with his first lie already told |
| Vivian Lark | **His last story** joins the cycle after Hard look (a Push back): adds a Regret, and Dirty cards cost 1 less Nerve next turn | **She's waited years** (always on): each Regret costs 3 minutes when you draw it, instead of 2 |
| Lyle Whitcomb | **Run it in the late edition** joins the mix (15%): +1 Heat unless you deal him 10 Composure damage that turn | **Lawyer on retainer** (always on): he walks out after 6 turns instead of 7 |
| The Deacon | **Another chair at the table:** a third bodyguard (Grit 30) sits in from turn 1, so his Sermons block 5 more while that guard stands | **Absolution** (always on): whenever a bodyguard falls, the Deacon gets back 10 Composure |
| The random nobody | **Shout for help** joins the mix (15%, once a fight): a dock thug runs in; street cards hit the thug, and while he stands the nobody's lie blocks 4 more | **Knows the way out** (always on): Bolt gets him away in 1 turn instead of 2 |

- Moreau's other odds shrink to fit Burn the negatives. His lies stay the same, so loop 5 still has two lies to catch and memories still work.
- **The other suspects follow Moreau's pattern** (decided December 7, 2026): a move that joins at loop 3 shrinks the other odds to fit (or slots into the cycle), the loop 5 rule is always on, and **their lies never change**, so memory cards keep working. Vivian's cycle from loop 3: Silence → Hard look → His last story → He was a good man → Composes herself. **His last story is a temptation:** Dirty cards get cheaper against the one suspect who doubles their Guilt (it's Edmund's unfinished story about Kessler). The Deacon's third guard sits in only in the jazz club's back room: at the chapel he still has two, so the late route stays the easier way in. The third guard gets the +10% a loop like the other two. The nobody's dock thug is a plain dock thug at that loop's strength; when the nobody breaks, he runs.
- **The mini bosses get no new moves**, only the +10% a loop, and **the final boss doesn't scale by loop** (decided December 7, 2026; see Enemies get stronger every loop).

**Iron Mike Coyle** (waterfront mini boss) · Grit 90 (+10% a loop: 144 at loop 7) · cycle: Hook → Iron grip → Rally → Haymaker
| Move | Effect |
|---|---|
| Hook | 12 minutes |
| Iron grip | 6 minutes, and two cards in your next hand can't be played |
| Rally | Every dockhand's Swing costs 3 more minutes this turn |
| Haymaker | 20 minutes and a Wound |

- **Dockhands:** Grit 18 each (+10% a loop); one move, Swing (5 minutes). Two at the start, and **another every 2 turns**, with **no more than 4 at once**. When Coyle falls, the rest scatter and the fight is won.

**The Choirboy** (jazz club mini boss) · Grit 100 (+10% a loop: 160 at loop 7) · cycle: Jab → Counter → Hook → Verse
| Move | Effect |
|---|---|
| Jab | 6 minutes, twice |
| Counter | This turn, every Strike you play costs you 5 minutes as he hits back (echoed Strikes count) |
| Hook | 14 minutes |
| Verse | He sings between rounds: +2 minutes on all his punches for the rest of the fight (stacks) |

- **Counter only answers clean Strikes.** Calm and Echo cards don't set it off, and **neither does any Dirty card, Dirty Strikes included** (decided December 6, 2026, when Dirty became a flag), so a Dirty card slips past him: a deliberate temptation.

**Mickey Shaw** (middle boss, after 3:15) · Grit 80, +15 each time he comes back · cycle: Nightstick → Grapple → Shoulder charge → his remembered moves, one per cycle
| Move | Effect |
|---|---|
| Nightstick | 9 minutes |
| Grapple | Two cards in your next hand can't be played |
| Shoulder charge | 12 minutes and a Wound |

- **He remembers:** after each night, your most-played card from that night becomes one of his moves, and remembered moves stack across loops (one a night). How a card turns into his move:

  | Your card | His version |
  |---|---|
  | **Any Dirty card** (whatever its type; checked first) | His version of it, plus a Wound |
  | Strike | Hits you for the card's damage, in minutes |
  | Calm | He blocks that much damage this turn |
  | Pressure or Evidence | "I know that trick": one card in your next hand can't be played |
  | Echo | He repeats his last move |
  | Habit | +2 minutes on all his hits for the rest of the fight |

### Interrogations and suspects
Decided on December 6, 2026. Move lists with numbers are under **Suspect move lists**, below.

- **Told lies stay up:** a lie you don't cancel while it's shown gets told, and then it **blocks the next X Composure damage, however long that takes**. Told lies stack around the suspect like red bubbles. **Matching Evidence can also tear down a lie that's already been told**, on any later turn, as well as cancelling the lie he's showing. Tearing one down gives **half the bonus** that cancelling it in time would have, so reading the shown move still pays. Torn-down lies count as caught for every card and rule that counts cancelled lies.
- **Usual clue tags** (used by Let him talk and Polygraph): Vivian **Motive**, Moreau **Means**, Whitcomb **Opportunity**, and the random nobody **Opportunity** (their lies are about where they were at 3:15). **The Deacon has none:** his lies cycle Motive → Means → Opportunity, because he knows the whole old case.
- **Vivian:** Guilt stays in your hands. **Dirty cards played against her add double Guilt**, and her Push back adds **Regret**, a heavier Doubt that costs you 2 minutes each time you draw it (3 from loop 5).
- **Moreau cracks:** catch him in **3 lies in one interrogation** (cancelled or torn down) and he **breaks on the spot**, whatever his Composure.
- **Whitcomb's envelope:** he slides a 0-cost Dirty **Envelope** card into your hand. Play it and the interrogation ends as a win with **$20**, but **no clue, no memory, and +2 Guilt**.
- **The Deacon's table:** his bodyguards sit in on the interrogation. **Street cards hit the guards, interrogation cards hit him,** and **each guard still standing makes his lies block 5 more**.
- **Warned suspects:** after a failed interrogation, that suspect **leaves for their next place right away** (or goes home if it was their last), has **+25% Composure** for the rest of the night and **opens with a lie already told**. Word spreads: **the other suspects get +10% Composure**.
- **Tougher every loop:** +10% Composure a loop, and new moves at loops 3 and 5 (see Enemies get stronger every loop; every suspect's are under Loop 3 and loop 5 moves).

### Suspect move lists
Decided on December 6, 2026: Composure, moves and the rules under each list. The numbers are sized so an interrogation takes about 5–7 turns with a mid-night deck, and get tuned after Prototype 1. They're **loop 1 numbers** (+10% Composure a loop). **Odds** and **cycle** mean the same as for street enemies. **Blocks X** means that once told, the lie blocks the next X Composure damage.

**Felix Moreau** (Means) · Composure 36 · odds
| Move | Odds | Effect |
|---|---|---|
| Small lie (Means) | 45% | Blocks 4 |
| Fake alibi (Means) | 20% | Blocks 8 |
| Fuss with the trays (Stall) | 20% | 6 minutes |
| Ask for a lawyer | 15%, once | He walks out in 5 turns unless you break him first |

- **Cracks:** catch him in 3 lies in one interrogation and he breaks.
- **Loop 3 and loop 5:** Burn the negatives, then I've told this before (see Loop 3 and loop 5 moves).

**Vivian Lark** (Motive) · Composure 50 · cycle: Silence → Hard look → He was a good man → Composes herself
| Move | Effect |
|---|---|
| Silence (Stall) | 8 minutes |
| Hard look (Push back) | Adds a Regret to your deck |
| He was a good man (Motive lie) | Blocks 12 |
| Composes herself | Gets back 6 Composure |

- **Dirty cards against her add double Guilt.**
- **Loop 3 and loop 5:** His last story, then She's waited years (see Loop 3 and loop 5 moves).

**Lyle Whitcomb** (Opportunity) · Composure 45 · odds · **his lawyer is already on the way: he walks out after 7 turns**
| Move | Odds | Effect |
|---|---|---|
| Smooth lie (Opportunity) | 40% | Blocks 8 |
| Make a call (Stall) | 25% | 7 minutes |
| The envelope | 20%, at most twice | Puts an **Envelope** in your hand (0 Nerve, Dirty, Fades): play it to end the interrogation as a win with $20, but no clue, no memory and +2 Guilt |
| Hurry the lawyer | 15% | His lawyer arrives a turn sooner |

- **Loop 3 and loop 5:** Run it in the late edition, then Lawyer on retainer (see Loop 3 and loop 5 moves).

**The Deacon** (the negative) · Composure 70 · cycle: Sermon → Nod to the boys → Pour a drink → Leverage
| Move | Effect |
|---|---|
| Sermon (a lie; its tag cycles Motive → Means → Opportunity) | Blocks 10, plus 5 for each guard still standing |
| Nod to the boys | Every bodyguard hits you this turn |
| Pour a drink (Stall) | 8 minutes |
| Leverage (Push back) | Adds a Doubt to your deck |

- **Two bodyguards:** Grit 30 each; odds: Swing 60% (6 minutes), Grab 40% (one card in your next hand can't be played). When the Deacon breaks, they fold and the fight is won.
- **Loop 3 and loop 5:** Another chair at the table (a third bodyguard, in the jazz club's back room only), then Absolution (see Loop 3 and loop 5 moves).

**The random nobody** (Opportunity) · Composure 24 · odds
| Move | Odds | Effect |
|---|---|---|
| I was home all night (Opportunity lie) | 40% | Blocks 6 |
| Clam up (Stall) | 30% | 5 minutes |
| Bolt | 30% | He runs: gets away in 2 turns unless you break him first. If he gets away, you've missed the catch this loop (a failed interrogation) |

- **Loop 3 and loop 5:** Shout for help, then Knows the way out (see Loop 3 and loop 5 moves).

### Memory cards
Decided on December 6, 2026. Memory cards are what Kessler carries from loop to loop. The cards are drafted in **Card pool.md** (Memory cards), printed on bone paper, the color of the past (see the color scheme in Look.md).

- **Three kinds:** **lie memories** (from exposed lies), **clue memories** (Motive, Means and Opportunity, from breaking Vivian, Moreau and Whitcomb) and **the Negative** (taken from the Deacon).
- **They only join their own fights:** when you face a suspect, that suspect's lie memories are shuffled into your deck, and they leave when the fight ends. Clue memories and the Negative join only the final fight. So they're never dead weight in street fights or other interrogations.
- **What exposes a lie:** any **honest catch**, cancelled or torn down, by an Evidence card, Proof sheet, Airtight case or a memory. A **dirty catch** (Plant evidence, the notebook) still cancels the lie but **makes no memory**: you can't remember a truth you faked. Moves turned into lies by Let him talk or Polygraph aren't on the list below, so catching them makes no memory either.
- **One memory for each different lie, earned once** (8 in all):

  | Suspect | Lie | Memories |
  |---|---|---|
  | Felix Moreau | Small lie, Fake alibi | 2 |
  | Vivian Lark | He was a good man | 1 |
  | Lyle Whitcomb | Smooth lie | 1 |
  | The Deacon | Sermon (Motive), Sermon (Means), Sermon (Opportunity) | 3 |
  | The random nobody | I was home all night | 1 |

- **Lie memories are sure and strong:** **0 Nerve, Opener and Hold**, so a memory waits in your hand until its lie shows up or gets told. Each one **cancels or tears down its own lie** and deals **12 damage** (a tear-down gives half, 6, by the usual rule), then **Burns**. So each one works once per fight. This is the late-loop power moment the concept promises.
- **Clue memories** sit on the case board for accusing (you need all three; see Case board and accusing, below), and they're **cards only in the final fight**, where each one cancels one of his denials in phase 1. They're **drawn normally (not Openers) and Hold**, so you can collect all three for the Accusation, or spend one early on a denial; each one Burns.
- **Their own card type, Memory:** no other card reads them (Airtight case, Dossier and Say that again skip them), and they **never upgrade**.
- **Kessler's one Deduction:** playing **all three clue memories in one turn** of the final fight makes an **Accusation**, a huge hit to his Composure in phase 1.
- **A failed interrogation** still turns the lies you exposed into memories; **Whitcomb's envelope** doesn't (no clue, no memory).
- **After a warning** (a wrong accusation changes the killer), **the nobody's memory is lost**: it was about a man who no longer kills.

### Case board and accusing
Decided December 7, 2026, with the case board screen (Look.md). This makes the *Return of the Obra Dinn* idea under Drafts real.

- **You accuse on the case board.** It has a **WHO slot**: pin a photo there and tie your **Motive, Means and Opportunity** clue memories to it with **white string**. **All three are needed** (it was 2 of the 3; Concept v1.md, Case: rules).
- **His photo goes up at two clues:** once you hold two clue memories, the WHO slot takes one more photograph, his own, and the player pins it there (Story.md, The turn, step 3). Pinning it isn't the accusation; the string from the third clue is.
- **The accusation opens the precinct:** with all three clues tied to his photo, the accusation is made, and **the police precinct opens to him after 3:15**. Until then its pin can be walked past but not used.
- **A wrong accusation:** tying the three clues to anyone else's photo (Vivian, Moreau, Whitcomb, the Deacon, Shaw or the nobody) is the wrong accusation: **the warning** fires and the killer changes (Concept v1.md), and the precinct stays shut.
- **The accusation stays made across loops** (decided December 10, 2026): like the rest of the board, the strings stay, so **the precinct opens after 3:15 on every later loop**. Nothing to redo; walking in is still your choice each night.
- **The clue memories stay on the board** as cards for the final fight (Memory cards); tying them to his photo doesn't spend them.
- **Flashback notes** (December 8, 2026): each seen Flashback scene that breaks one of his lies pins a bone note on the board naming it (see Nerve growth).
- **The board hangs on his office wall** (December 8, 2026; see Kessler's office).

### Cash and shops
Decided on December 6, 2026. Cash resets at dawn like everything else in the night, so it's spent the night it's earned.

- **Money is 1940s dollars, in whole dollars** (no cents).
- **Where cash comes from:**

  | Source | Cash |
  |---|---|
  | A street fight (the thugs' pockets) | $2–5 |
  | A mini boss (Coyle, the Choirboy) | $15 |
  | The pub's bar fight | $5 |
  | Whitcomb's envelope | $20 (and +2 Guilt, no clue, no memory) |

  **Interrogations pay in cards, clues and memories, not cash.** A clean night brings in about **$40–55**.
- **Shop prices are high: about one big buy a night.**

  | Bought | Price |
  |---|---|
  | A card: newsprint / case-file / photo paper (silver print is never sold) | $6 / $9 / $18 |
  | A keepsake (2 for sale each visit) | $30 ($15 if you trade one of yours in) |
  | Coffee (diner) | $5 |
  | Cab fare (or a cable car ticket, a ferry token) | $5 |
  | A bandage | $4 |
  | The snub-nose .38 | $6 |
  | The late edition | $3 |
  | A tip from the informant | $4 |
  | Paying off the informant (−2 Heat) | $6 |

  At **Heat 7 or more**, shops charge **$2 more** on everything except paying off the informant (see Heat).

- **Service stops cost only the stop's time** (10 minutes, already in the time budget; 20 if you take a second upgrade at the gym or darkroom), no cash: the gym, darkroom, doctor, chapel and evidence room. Cash is for the shops, the pub and informants. (The Flashback costs time and hidden Guilt, no cash.)
- **The pickpocket's Lift takes $5** ($8 from loop 3), or all you have if less. Beat him first and you get it back, plus his own pockets.
- **The pub's card game with the sailors:** bet **$9**. Win (50%) and you pick 1 of 3 photo-paper cards; lose and the $9 is gone. On average a photo card costs $18 there, the same as at the pawn shop. **10% of the time one of the three is a silver print instead** (decided December 6, 2026). It's the only place outside rewards to get one.

### Heat
Decided on December 6, 2026. Heat is how warned the night is: a **visible meter of 10 pips (0–10)**. It starts at 0 and resets at dawn, so the worst case is one rough night.

- **What raises it:**

  | Cause | Heat |
  |---|---|
  | A street fight you choose to visit (noise draws attention) | +1 |
  | An ambush (they found you) | +0 |
  | A failed interrogation | +3 |
  | The crooked cop's Flash the badge (if you don't beat him that turn) | +1 (+2 from loop 3) |
  | Message from the Deacon (the Deacon's men) | +1 (+2 from loop 5) |
  | Whitcomb's Run it in the late edition (from loop 3, unless you deal him 10 Composure damage that turn) | +1 |

  Without a quiet booth, a typical night ends around Heat 5–10.
- **What lowers it:** the **quiet booth, −3** (it costs the stop's time; at Heat 0 it gives a tip instead: the face-down pins in the next 3 rows flip), and **paying off the informant, −2 for $6**.
- **Who ambushes you:** Heat 0, nobody; **1–3** muggers; **4–6** a crooked cop, often with a dock thug; **7–10** the Deacon's men (see Who ambushes you).
- **How often:** each walk between stops rolls **2% per Heat point** for an ambush, and **a lane crossing rolls twice**. An ambush costs about 24 minutes (about 5 turns at 3 minutes, plus about 9 from hits). At a steady Heat 4 that's about 1.6 ambushes a night (about 40 minutes); at Heat 8, about 3.2 (about 75 minutes).
- **High Heat also raises prices:** at **Heat 7 or more**, shops charge **$2 more** for everything they sell (cards, keepsakes, items and tips), but **not for paying off the informant**, so paying Heat down never costs more (word's out you're trouble).

### Suspect schedules
Decided on December 6, 2026. Schedules are **the same every loop**. Between places a suspect is on the move and can't be found.

| Suspect | Where and when |
|---|---|
| **Vivian Lark** | Hotel bar (Downtown) **10:00 pm–1:00 am**, alone · the chapel (Hills) **1:30–3:30 am**, lighting a candle for Edmund · then home (gone) |
| **Felix Moreau** | His photo studio (Hills) **10:00 pm–1:00 am**, developing late · the pub (Docks) **1:30–3:00 am**, drinking his nerves down · the studio again **3:45–6:00 am** |
| **Lyle Whitcomb** | The Courier building (Downtown) **10:00 pm–2:00 am**, presses rolling the late edition · the jazz club's **front room** (Downtown) **2:30–5:00 am**, drinking with the Deacon's crowd (the Choirboy only guards the back room, so no fight to reach him) · then gone |
| **The Deacon** | The jazz club's **back room** (Downtown) **10:00 pm–4:00 am**, behind the Choirboy · the chapel (Hills) **4:30–6:00 am**, dawn prayers, with only his two bodyguards: an easier way in, but late |
| **The random nobody** | Before 3:15, somewhere that fits his kind (the drunk at the pub, the gang member on a Docks corner, the cop on his beat Downtown). You can **spot** him there (a case-board note) but not catch him · **the scene, 3:15–3:45**: the only place to catch him |
| **Mickey Shaw** | After 3:15 only. Early loops: right after you catch the nobody. Late loops: on the steps of the **police precinct**, to stop your confession |

- **The police precinct:** a Downtown stop, open after 3:15 **once the accusation is made on the case board** (see Case board and accusing; its rows in Night map layout.md). It's where Kessler turns himself in.
- **Remembered schedules:** once you've seen a suspect at a place, every pin of that place shows their window on later loops ("Vivian, hotel bar, 10:00–1:00"), like a note on the case board. Since every place's rows move each night, the note follows the place, not the row.
- **Warned suspects** (after a failed interrogation) leave for their next place right away, or go home if it was their last, and they're tougher there.
- **How much fits in a night:** a sharp route can catch Vivian, Whitcomb and Moreau and still beat Coyle before 3:15, but only just. Most nights manage two.

### Items
Decided December 6, 2026. Single use, **3 pocket slots**. Prices are under Cash and shops.

| Item | Sold at | Price | Effect |
|---|---|---|---|
| Coffee | Diner | $5 | **+1 Nerve on the first turn of your next 2 fights** |
| Cab fare / cable car ticket / ferry token | Pawn shop | $5 | Cross to another lane with no walking time |
| The late edition | Pawn shop | $3 | **Flip the face-down pins in the next 5 rows** |
| Bandage | Pawn shop | $4 | **Remove 1 Wound card on the spot** (usable mid-fight) |
| Snub-nose .38 | Pawn shop | $6 | End a street fight at once, with no card and no cash, for +2 Heat and +1 Guilt; not against mini bosses or Shaw. If items use the card font, it's printed "Snub nose 38" |

### The ending path, as built (Dec 10, 2026)
Code: GD repo branch `claude/project-thread-mspaiw` (not merged into darkroom-game yet). Numbers marked DRAFT were invented for the build and tuned with the balance bot.
- **The precinct** is a Downtown place (rows 14, 20, 26, 32, 38). It does nothing until the accusation is made and 3:15 has passed. Then: Shaw on the steps if he is not down tonight; past him, TURN YOURSELF IN starts the final fight. No 10-minute cost.
- **The accusation** is made on the case board (his own photo in WHO, all three clue strings tied). It stays made across loops. A wrong photo is the warning: a different nobody kills from then on, the old nobody's memory card is lost, and the board comes down for another try. **From then on a new random tough stands over the nobody at the scene** (built December 10, 2026: one of dock thug, hired muscle, knife man, crooked cop, corner boys, or cop and thug; re-picked at each warning): a street fight first, and beating him goes straight into the questioning.
- **Iron Mike Coyle** (waterfront, before 3:15): a boss, Grit 75 (DRAFT), with one dockhand (Grit 18, Swing 4). Every other turn another dockhand walks up, up to 3 (DRAFT). Cycle: Hook 9, Iron grip 5 + 1 card locked, Rally (dockhands +2 this turn), Haymaker 15 + Wound. Beat Coyle and the rest run. Win: $15, the cargo hook keepsake (+1 Edge in street fights), a silver print after Crane's scene. Bot (L1): 37% win with the starter deck, 63-68% with a built deck.
- **Crane saveable on any loop** (picked: A). CARRY IT IN keeps him alive past 3:15 (the nobody does not come); SIT ON IT = Half truth; SHUT HIM UP = Silenced (+5 Guilt, DRAFT).
- **Mickey Shaw**: walks up right after the nobody is caught (stage 1), and waits on the precinct steps after (stage 2). Grit 80, +15 each time he comes back (DRAFT). He remembers: your most-played card each night becomes one of his moves (Strike = a hit, Calm = a Guard, Echo = repeat, Habit = +2 on his hits, anything else = a lock; Dirty adds a Wound). Beat him once and stage 2 starts. Lose on the steps and he holds the door till dawn. Bot: about 92-100% on his first fight (he is a gate, not a wall; he grows each time).
- **The final call** (picked: A) rings at 5:00 am once Crane is dead and the accusation stands, once a night: HANG UP = Silent dawn, STAY ON THE LINE = the night goes on.
- **The Deacon's drawer**: breaking the Deacon after 3:15 with Crane dead opens a choice: CARRY IT (the Negative card), BURN IT (Burned), and at Guilt 75+ SIT IN CRANE'S CHAIR (The new fixer).
- **The final fight** (picked: Confession needs no Guilt limit, A): Denial (Composure 80, twelve lies, two then a Lean in Stall) then Anger (Grit 100, plus every Dirty card played tonight as an 8-minute hit with a Wound, DRAFT). Clue memories cancel or tear down a lie of their tag for 15; the third clue in a turn is the accusation hit (40, DRAFT). The Negative drops every denial, then 30. The arena is the forged photo of the hill street; it tears in six pieces as he gives way, showing the negative underneath. Losing = Erased. Winning = the Confess card: CONFESS (Confession if Crane is alive, Too late if not) or PUT THE PEN DOWN (Half truth / Silent dawn).
- **Seven loops**: dawn of loop 7 ends the case (Too many loops; Erased at Guilt 75+).
- **Voice hints added**: after a warning; Crane saved; Shaw beaten first time; nobody caught but lost to Shaw; and (invented, DRAFT) "Three strings and one empty slot on your wall, Walter. Pin somebody to it." when all three clues are found and nothing is accused.
- **Shaw's lines on the steps** are invented (DRAFT): "Not in there, Walt. Whatever you think you're carrying, you're not carrying it past me." The final scene's narration (the sergeant's pen) is invented too.
- Not built yet: the content note at the start of the game, the precinct and the final fight inside the 3D room (the room thread will place them).

## Drafts (not decided yet)

### Starting deck story tie-ins (draft)
- **The Matchbook:** Kessler has carried a matchbook from Moreau's photo studio since the night of the forgery. His narration never says where it's from (the unreliable narrator again). The Means was in his own pocket all along, and using it on Moreau is the first crack in his denial.
- **Proposal:** the Matchbook cancels Means lies but **doesn't count as the Means clue for accusing**. That clue still comes from breaking Moreau, so the starting deck doesn't hand over part of the case.
- **Lean on him:** removing it at the chapel could get its own short scene: the first time Kessler chooses not to be that man.
- **The lighter and the matchbook:** Kessler carries both a lighter and a matchbook he never uses. A sharp-eyed suspect could ask why.

### Flashback stop (details)
- **Name: Flashback** (final, decided December 10, 2026). "Darkroom flashback" would collide with the **darkroom** stop (interrogation upgrades) and the game's title.
- **Seven scenes, one beat of the forgery night each** (decided December 7, 2026; see Nerve growth and Writing.md). **What each shows and what happens after the seventh are decided in Story.md (topic 7):** the seven beats run across both nights in order (the Larks' table, the booth, the lamp with a torn hole, Abrams handing over his camera, the Deacon's back room, Moreau's studio, the witness box, where the hole fills), and **after the seventh the chokepoint is just a street**, an ordinary walk-through under a lamp with one plain line from him. (Synced here December 8, 2026. Its numbers and place were decided December 6, 2026: see Nerve growth.)

### Night map details
- **Chokepoints and the story** (decided December 10, 2026): once the story is built, **the two chokepoints without the Flashback hold the main story beats**, so the case's big beats are ones every route passes through. On a night with no beat due, they draw a random face-up stop as now (Night map layout.md).
- **No ambush marks** (decided December 10, 2026): the map only goes forward and reshapes every night, so a marked string would never be walked again.

### Game flow in numbers (targets)
**Decided December 10, 2026: these are tuning targets, checked after playtests, not hard rules.**
- **The whole case:** about 7 loops (about 5 hours). A typical good run: loop 1 learn the night · loop 2 stage 1 · loops 3–5 stage 2 · loops 6–7 stage 3.
- **One night:** about 18 stops; about 12 before 3:15 (end on the waterfront, through Iron Mike Coyle, to save Crane) and about 6 after (Shaw, then the suspects or your confession).
- **One stop:** 5 in-game minutes of walking down a lane (20 per lane crossed), plus 3 in-game minutes per fight turn, plus extra minutes from hits and stalls. A clean night reaches about 18 stops; a rough one about 14.

### Map stops (the full game)
| Stop | What you do there |
|---|---|
| Street fight | A regular encounter; pick 1 of 3 cards (mostly street cards) |
| Interrogation | A big encounter; win clues, memories and pick 1 of 3 cards (mostly interrogation cards, better odds), but failing raises Heat |
| Mini boss | The Choirboy (jazz club) or Iron Mike Coyle (waterfront); each drops its own keepsake and offers one silver-print card |
| Witness | A story event with a choice to make |
| Pub | Gossip · the card game · a bar fight (see Stops) |
| Chapel | Confess: remove a card; costs time; a Dirty card also takes 1 Guilt off (once a loop) |
| Doctor's back room | Patch up: remove every Wound |
| Boxing gym | Spar: upgrade a card that works in street fights (a second for 10 more minutes) |
| Darkroom | Develop: upgrade a card that works in interrogations (an Evidence card develops into a sharper photo; a second for 10 more minutes) |
| Flashback | Relive a piece of the forgery night: +1 max Nerve (once a loop, kept across loops), for 20 minutes and +1 hidden Guilt (20 minutes only once Nerve is at 6); each relive plays the next of seven scenes; on a chokepoint |
| Evidence room | Add a new card (mostly interrogation cards, especially Evidence) |
| Quiet booth | Lower Heat by 3, or a tip at Heat 0 (flips the next 3 rows) |
| Phone booth | The voice calls with a cryptic hint, and sometimes a choice |
| All-night diner (shop) | Buy food and drink items |
| Pawn shop / informant (shop) | Buy other items, keepsakes (2 for sale each visit; swap one of yours here), cards and tips; pay off the informant (−2 Heat for $6); upgrade a Dirty card (+1 Guilt) |
| The scene | Where Crane is murdered at 3:15 (on the waterfront) |
| Police precinct | After 3:15, once you've accused yourself on the case board: turn yourself in (Shaw waits on the steps in late loops) |

**Keepsakes:** see Decided. Three keepsake ideas moved elsewhere (decided): the **.38** became an item (see Items), and the **press pass** and **trench coat** became cards (see Card pool.md).

### Gimmicks from other games (picked December 6, 2026; built after the planned work)
Picked to keep, but **not a priority**: they wait until the planned work (Prototype 1, the puppets, the ending photos, the card art) is done, and stay drafts until then.

**From Inscryption**
- **A talking card** (the talking Stoat): **decided December 8, 2026**, as his old self's voice (see His old self's voice).
- **Sell out** (sacrifice costs, Inscryption's blood): **decided December 8, 2026** (see Sell out and the dead night's card).
- **Push your luck** (the survivors' campfire) and **Double exposure** (the Mycologists): **decided December 8, 2026**, merged with print finishes as Push it and Fuse (see Darkroom finishes).
- **A card from a dead night** (death cards): **decided December 8, 2026** (see Sell out and the dead night's card).
- **Kessler's office between loops** (the cabin): **decided December 8, 2026**, built last (see Kessler's office).
- **The voice as game master** (Leshy): **dropped December 8, 2026** (see Superseded).

**From other games**
- **The case board is the accusation** (*Return of the Obra Dinn*): **decided December 7, 2026**, as one WHO slot with the three clues tied to it in white string (see Case board and accusing).
- **His old self cuts in** (*Disco Elysium*'s inner voices): **decided December 8, 2026** (see His old self's voice).
- **People remember failure** (*Hades*): **decided December 10, 2026**, as Kessler remembering and the others sensing it (see People remember failure).
- **Print finishes** (*Balatro*'s editions): **decided December 8, 2026**, as the system that Fuse and Push it feed (see Darkroom finishes).
- **A blessing at dusk** (*Slay the Spire*'s Neow): **decided December 8, 2026** (see The blessing at dusk).
- **Bad habits** (*Darkest Dungeon*'s afflictions): **dropped December 8, 2026** (see Superseded).

### Other playable characters (unlock after the first solve)
**Picked December 10, 2026 (structure A): the same night, through their eyes.** Each one plays **Kessler's night** (same map, stops, enemies and suspects, same 10:00 to 6:00 clock and **the same number of loops**), but with **their own story, their own reason to save Abrams, their own goal, their own deck and their own office-room equivalent**. **Fewer endings than Kessler's 9 is fine.** **The side cases stay the same for everyone** (the shared pool of 10). The crime reporter is **out of this roster**: see Sol Abrams, a separate game, below.

**Each character's kit, built like Kessler's:** a 12-card starting deck, a reward pool of about 80 cards in about five families, a starting keepsake (Kessler's is the lighter), a room between loops with its own riddles, and their own Guilt-like pressure (or none). Puppets (standing, table, first-person hands), card art and every suspect's lines toward them are new work for each.

**Roster (December 10, 2026): four, not three.** The inspector and the framed suspect drafts were liked; for a new character the person picked **both** the appeal lawyer and Malone's sister. **Each needs a twist as strong as Kessler's dark past and the voice** (the person, December 10). **Giving every one a secret plus a voice of their own was turned down as repetitive; the hidden meters were liked** (draft meters: the inspector's **Loyalty** to Shaw, the framed suspect's **Drink**, the lawyer's **Fees** from both sides, Malone's sister's **Undertow**). Each character is now designed in its own thread.

**Drafts (not decided yet):**

| Character | Why they want Abrams saved | Goal tonight | Combo lean | Weakness | Room |
|---|---|---|---|---|---|
| Walt Kessler (main) | His own sin | See the main case | Contradictions | Dirty cards; Guilt | His office |
| Ray Doyle, suspended homicide inspector (Shaw's son) | Suspended for asking about the log they typed as a cadet. **Twist (picked December 10, 2026): they start the night hunting Kessler**, sure their father is clean and Kessler alone framed Abrams; every clue that clears Kessler points at Shaw's log | Find Abrams's lost statement and the roll's tag, and make them reach the governor | Strike combos that **carry over between turns** (Kessler's reset every turn); printed One-two tribe | Suspects won't talk to a cop: interrogations start harder; carrying a badge they're not allowed to carry | Their old bedroom in Shaw's house (picked) |
| John Doe, the framed suspect (a nobody; all 20 topics picked December 10, 2026) | Tonight the Deacon pins Crane's killing on them, every loop; Crane alive is both their alibi and Abrams's pardon. **Twist (picked December 10, 2026): it's Kessler's loop, not theirs**; they only loop because he does | Keep Crane alive and get him talking before the police get them | Sober and drunk card text (picked) | Wanted on the map, and not believed while drunk (picked) | The precinct drunk tank (picked) |
| Harold Pruitt, Abrams's appeal lawyer (picked as a fourth; all 20 topics picked December 10, 2026) | Three years of losing his appeals; paid by an anonymous friend (secretly Kessler). **Twist (picked December 10, 2026): privilege.** Crane, also their client, confesses everything to them at 10:00; they know the whole case and can't legally say it | A stay of execution before 6:00: get Crane's confession said on the record by others before the 5:00 hearing | Lines of questioning (picked) | Weak in street fights (picked) | The prison attorney room (picked) |
| Nora Malone, Dewey Malone's sister (picked as a fifth) | Malone lied in court about taking the picture and was pulled from the bay. **Twist (picked December 10, 2026): Dewey isn't dead**; she named the wrong body | Learn who drowned her brother; then find Dewey and decide whether he recants | Owed marks, called in by Blackmail cards (picked) | A big hit wipes her Owed marks (picked) | The church counting room (picked) |

- **The inspector's twist (picked December 10, 2026, option B):** they are hunting Kessler, not saving Abrams at first. Kessler is a figure they chase across the map; the clues that clear him lead back to their father's rewritten log. Hidden **Loyalty** (to Shaw) sets who they end up arresting. Options not picked: being the leak who tells Shaw everything each dawn (why he remembers your moves); Kessler being their real father.
- **How the inspector chases Kessler (picked December 10, 2026, option C):** a cold trail most of the night (suspects he already broke are shaken, fights he won leave hurt enemies, and his route is read from the wreckage), plus **one face-to-face a night** at a stop and hour the player has to work out, played as an interrogation with Kessler as the suspect. Options not picked: a moving pin on the map; the trail alone.
- **The inspector's Loyalty (picked December 10, 2026, options B and C, loosely):** Loyalty rises when they protect Shaw (pocketing a clue about the log, covering for him to a suspect) and falls when they push a clue against him. It is read at the end (high: they arrest Kessler; low: they arrest Shaw), and **the precinct reacts during the night**: high Loyalty, Shaw calls off patrols (slower Heat, a uniform may back them up); low Loyalty, Shaw sends men after them. **Their deck has two kinds of cards, badge cards (clean cop moves) and street cards (picked up on Kessler's trail)**; the person likes the two kinds but **they need not be tied closely to Loyalty**. Option not picked: endings only.
- **Badge and street cards (picked December 10, 2026, option C):** every inspector card has **two sides, a badge side and a street side**, and the player picks which one when playing it. The Strike chains that carry between turns stay. Options not picked: the two kinds working best in different fights; badge cards going dead once the badge is lost.
- **The inspector's weakness (picked December 10, 2026, B leading to A):** playing a card's badge side in an interrogation hits hard but makes the suspect clam up (a little added to their next lie's block); the street side doesn't. **Word spreads:** the badge flashes add up, so later interrogations that night start harder (more Composure, or a lie already told). Option not picked: no Dirty cards at all.
- **The inspector's room (picked December 10, 2026, option B):** their old bedroom in Shaw's house; they moved back home after the suspension. Shaw sits at the kitchen table downstairs every dawn, and what he says shifts with Loyalty. Riddles hide in a cadet footlocker; the log's carbon copy is somewhere in the house. Options not picked: the rented room over the boxing gym; the precinct records room after hours.
- **The inspector's endings (picked December 10, 2026, option C, five):** **Wrong man** (they arrest Kessler; Shaw shakes their hand; Abrams still hangs), **Father's name** (they arrest Shaw; Abrams goes free; the family is gone), **Like father** (they burn the log's carbon copy to save Shaw, making his 3:15 choice, and make sergeant on it), **Two names** (the true ending: in the last face-to-face Kessler tells them everything and they walk both men into the precinct, the same dawn as Kessler's Confession from the other side of the desk), and **Too many loops**. Options not picked: the first three alone; four without Two names.
- **Why the inspector is in the loop (picked December 10, 2026, option A): his hand is on the lie.** He typed the false 3:15 into the log as a cadet. The loop is that lie replaying, and everyone whose hand is on it relives the night: Kessler, Shaw and him. This is also why Shaw remembers the loops in Kessler's game. Every dawn he wakes with carbon-paper ink on his fingers. Options not picked: standing too close to Kessler when the phone rang; Abrams's unopened letter.
- **The inspector's name (picked December 10, 2026, option B): Ray Doyle.** He joined the academy under his late mother's name so nobody would say he got in on his father's badge; few people know he is Shaw's son, which is how a lieutenant could quietly suspend his own boy. Suspects who learn who he is can turn on him mid-interrogation. Options not picked: Danny Shaw; Tom Shaw called "Typist".
- **Ray's card look (picked December 10, 2026, option A): typed index cards.** Precinct file cards, typed on the badge side, with pencil notes scrawled on the back for the street side. Options not picked: a form and its carbon copy; pages torn from his notebook.
- **Keepsakes for the other characters: 8 each, not 12** (the person, December 10, 2026).
- **Ray's keepsakes (all 8 picked December 10, 2026):**

  | Keepsake | Where from | Effect |
  |---|---|---|
  | **The badge he shouldn't carry** (starting keepsake) | Starts every night | **Flash it:** once a fight, a badge-side play doesn't make the suspect clam up and doesn't add to the word spreading |
  | **His father's police whistle** | Pawn shop | Once a fight, blow it: a uniform steps in and takes one hit for him. At low Loyalty, nobody comes |
  | **A pencil stub** | Pawn shop | Once a fight, rewrite a card: swap the numbers on its badge side and its street side for this fight |
  | **Taped knuckles** (from the academy ring) | Pawn shop | Every fight starts with a Strike chain of 1 already going |
  | **Call-box key** | Pawn shop | Once a night, call in from a police box: the trail shows Kessler's next stop and hour |
  | **His mother's St. Michael medal** | Pawn shop | Once a night, the first Wound he would take is ignored |
  | **Coyle's brass knuckles** | Iron Mike Coyle drops it | A hit no longer breaks his carried-over Strike chain |
  | **The Choirboy's pitch pipe** | The Choirboy drops it | Once a fight, play both sides of one card (pay its cost once) |
- **Ray's finishes (picked December 10, 2026, option A): typewriter finishes at an all-night typing pool.** For Ray the darkroom stop is a stenographers' office, with the same rules as the darkroom finishes: **Carbon copy** (fuse two copies; plays twice the first time each fight), **Red ribbon** (retyped in red; +50% once the fight has gone long), **Struck out** (a line x'd out; costs 1 less but Fades). Options not picked: cornerman finishes at the gym; pencil notes at home between loops.
- **Each character's Nerve gets its own look** (the person, December 10, 2026; Kessler's is matches).
- **Ray's Nerve (picked December 10, 2026, option A): rounds in a revolver cylinder.** Six chambers, loaded as Nerve fills, spent ones clicking empty as he plays; the gun a suspended cop should have turned in. Options not picked: cigarettes in a crushed pack; typewriter keys.
- **Kessler's keepsakes cut to 8 (picked December 10, 2026, option A, spread by fit):** the **hip flask** goes to the framed suspect (it feeds Drink), the **cigarette case** to the lawyer, the **ferry timetable** and the **rosary** to Malone's sister. Kessler keeps the lighter, pocket watch, notebook, old badge, silver dollar, clipping, cargo hook and hymnal. Their effects can be rewritten by each character's thread. Options not picked: all four to the framed suspect; all four to the lawyer. **Built in the game December 10, 2026:** the four are gone from Kessler's pawn pool with their effects, and the four side cases that gave them (the missing sister, the ferryman's debt, the fixed fight, the barman's stock) now pay $25 cash instead, with their closing lines reworded (DRAFT).
- **What Ray carries between loops (picked December 10, 2026, option B): trail cards, not lie memories.** What he learns about Kessler's route each loop becomes a card that joins only his face-to-face with Kessler. He keeps no lie memories, so the shared suspects stay as hard in late loops as in early ones. Options not picked: yellowed 1945 file cards working like Kessler's memories; both.
- **Ray's items (all 5 picked December 10, 2026; 3 pocket slots like Kessler):**

  | Item | Sold at | Price | Effect |
  |---|---|---|---|
  | Speed loader | Pawn shop | $5 | Mid-fight, reload 2 rounds (+2 Nerve this turn) |
  | Patrol car lift | Pawn shop | $5 | Cross to another lane with no walking time; at low Loyalty the car also adds +1 Heat |
  | Teletype slip | Pawn shop | $3 | Shows Kessler's last stop on the trail and flips the face-down pins in the next 3 rows |
  | Smelling salts | Diner | $4 | Remove 1 Wound card on the spot (usable mid-fight) |
  | Handcuffs | Pawn shop | $6 | End a street fight at once, with no card and no cash, for +2 Heat; not against mini bosses or Shaw |
- **Ray's card families (picked December 10, 2026, option A):** **Held chains** (signature), **By the book** (badge-side payoffs), **Off the books** (street-side payoffs), **Turnover** (play one side now, the other next turn) and **The trail** (grows with Kessler's route learned tonight); "Badge" and "Street" are printed so cards can read them. Rarity on the card stock: white, ruled buff, manila, red-edged priority. Options not picked: three families only; Kessler's five reworked. **The full list (12 starters, 80 rewards, 7 trail cards) is drafted in Card pool - Ray Doyle.md.**
- **Ray's card list approved as a draft** (December 10, 2026): Card pool - Ray Doyle.md, numbers to tune in playtests.
- **Ray's room riddles (all 4 picked December 10, 2026):** four, chained like Kessler's, in his old bedroom in Shaw's house. Solved riddles stay solved across loops.
  1. **The class photo** (wall above the bed): his academy class of 1945, his face scratched out. The cadet numbers on the caps, read in the order of the men still on the force, open **the footlocker's padlock**. **Reward: the call-box key (keepsake, onto his shelf) and his cadet notebook: the trail marks in the next 6 rows show face-up every night.**
  2. **The radio** (bedside Philco): his mother's recipe card on the nightstand has a number pencilled in the margin; tuned to it, the set picks up the police band. **Reward: his mother's St. Michael medal (keepsake, from inside the radio's back) and Shaw's patrols show on the night map every night.**
  3. **The portable typewriter** (desk): the last ribbon still carries what was typed on it, backwards. Held to the shaving mirror it reads a word that unlocks the desk drawer. **Reward: the pencil stub (keepsake) and a fourth item pocket.**
  4. **The ceiling hatch** (closet, opened with the drawer's hook): **the carbon copy of the 1945 log, in Shaw's hand where he corrected it. Reward: the carbon copy on his case board; it is what Like father burns and what Father's name hands in.**
- **Ray's look (picked December 10, 2026, option A): the kid in his father's suit.** Mid-twenties, cadet-short hair, an off-duty grey suit a size too big (it was Shaw's), tie loosened, the badge clipped inside his jacket, **no hat** (his outline must not read as Kessler's fedora). Paper-cutout puppet from licensed photos like the others; not built yet. Options not picked: the boxer in a pea coat; a young Shaw in a pressed suit and fedora.
- **Malone's sister's twist (picked December 10, 2026, option A): Dewey isn't dead.** The body pulled from the bay was too far gone to know, and she is the one who named it, by his coat. Dewey took the Deacon's money to vanish and let her bury a stranger. Partway through her loops she sees him alive on tonight's map. Then she must choose: drag him into court to recant (saves Abrams, sends Dewey to prison for perjury) or let him stay gone. **This changes Story.md's "Dewey Malone (dead)" only in her game**: Kessler and the Deacon's other men believe he drowned; the Deacon knows. Options not picked: she logged his drowning in the Deacon's ledger herself, in code ("a bay fee"); she is the price (Dewey lied so the Deacon would look after her).
- **How finding Dewey plays (picked December 10, 2026, option A): he's always one stop ahead.** Dewey is in the loop too, because his hand is on the lie (he swore to the picture; Ray's rule). Once she has seen him, he remembers her every loop and moves his hiding place to dodge whatever she did last loop. She follows what he leaves behind (a wet coat, a ferry stub, his handwriting on a matchbook). To corner him she needs his dirt, which takes her deeper into the Deacon's world and raises the Undertow. Options not picked: a fixed stop and hour to work out; Dewey secretly helping her until the last loops.
- **Malone's sister's Undertow (picked December 10, 2026, option A): the bay takes her cards, and opens Dewey's trail.** It rises when she uses Dewey's dirt (blackmail cards, taking the Deacon's money, working his books for a tip) and falls when she lets something go (a clean break, the rosary, sparing a suspect). Past 30, each turn the bay pulls one card from her hand under for the rest of the fight. Past 60, each dawn it keeps one card from her deck for good. The deeper she goes, the more of Dewey's hiding places show on the map, so she has to sink to find him and surface to win fights. Options not picked: the tide flooding low stops on the shared map; read only at the end.
- **Malone's sister's card mechanic (picked December 10, 2026, option A): debts that come due.** Many of her cards don't hit now: they put **Owed** marks on the opponent, like ledger entries. Her blackmail cards **call in** every Owed mark at once for a big hit, and blackmail raises the Undertow, so every big payoff pulls her deeper. Options not picked: cards she sinks on purpose that resurface stronger; a hidden secret per suspect dug up piece by piece.
- **Malone's sister's weakness (picked December 10, 2026, option A): a big hit settles the account.** When an opponent lands a hit that gives her a Wound, they wipe all their Owed marks, so she has to read the opponent's showing move and call in before a big swing lands. Options not picked: the Deacon hearing about each blackmail and taking something back at dawn; not a street fighter.
- **Malone's sister's room (picked December 10, 2026, option B): the church counting room.** Where she keeps the Deacon's books after hours: the ledgers, the safe, a window onto the chapel. The Deacon passes through at dawn. Options not picked: Dewey's flat, still rented, with something moved each dawn; her own flat over a laundry by the water.
- **Malone's sister's endings (picked December 10, 2026, option A, six):** **Stranger's grave** (she never finds him; Abrams hangs; flowers on a grave she now knows is wrong), **The ferry** (she finds him and lets him go on the dawn boat; Abrams hangs), **Called in** (she blackmails Dewey onto the stand; Abrams goes free, Dewey goes to prison and never speaks to her again), **The new books** (Undertow at its highest: she takes over the Deacon's ledger as her own), **He walks in** (the true ending: with a low Undertow she corners him without his dirt, he chooses to recant, and they walk into the courthouse together the same dawn as Kessler's Confession) and **Too many loops**. Option not picked: four (no Called in or The new books).
- **Why Malone's sister is in the loop (picked December 10, 2026, option C): the six o'clock prayer.** Every morning she kneels beside the Deacon at dawn prayers, praying for Dewey's soul, at the minute Abrams dies. Her prayer is for the wrong man, and the night won't let it through. This breaks from Ray's "hand on the lie" rule on purpose (Dewey still loops under that rule). Options not picked: her signature on the death certificate; a ledger line that hid Dewey's payment.
- **Malone's sister's name (picked December 10, 2026, option A): Nora Malone.** At the church they call her "Sister Nora", half a joke, because she's there more than the nuns; suspects use it to needle her, and Dewey is the only one who ever called her plain Nora. Options not picked: Kathleen Keane, born Malone (a war widow's name); Bridie Malone.
- **Nora's card look (picked December 10, 2026, option A): holy cards.** Small devotional prayer cards with gilt edges and a painted, saint-style picture of the move, with her neat bookkeeper's notes on the back. Blackmail cards are the same holy cards with a dirty secret pencilled over the prayer. Options not picked: strips torn from a ledger; church offering envelopes.
- **Nora's starting keepsake (picked December 10, 2026, option A): Dewey's funeral card.** The memorial card she had printed for the stranger she buried ("In loving memory of Dewey Malone"). **Once a fight, call in all Owed marks at half value without a blackmail card**, so no Undertow. Options not picked: the counting-room key; the rosary as her starter.
- **Nora's keepsakes (all 8 picked December 10, 2026):**

  | Keepsake | Where from | Effect |
  |---|---|---|
  | **Dewey's funeral card** (starting keepsake) | Starts every night | Once a fight, call in all Owed marks at half value without a blackmail card (no Undertow) |
  | **Ferry timetable** (from Kessler) | Pawn shop | First lane crossing each night is free; crossing at a ferry stop shows Dewey's nearest trail mark |
  | **Rosary** (from Kessler) | Pawn shop | Once a fight, lower the Undertow by 5 and keep the bay from taking a card this turn |
  | **Her red-ink fountain pen** | Pawn shop | Every fight starts with 1 Owed mark on the opponent |
  | **Dewey's fake press card** | A stranger's trade (the stranger's face is never shown; a hint it's Dewey) | The first card the bay takes each fight comes back next turn |
  | **Whitcomb's cufflink** | Off Whitcomb's table, broken cleanly | Calling in Owed marks also pays $1 per mark |
  | **Vivian's hatpin** | Off Vivian's table, broken cleanly | Once a fight, a big hit wipes only half her Owed marks |
  | **Coyle's tide chart** | Iron Mike Coyle drops it | The bay starts taking cards at 45 Undertow instead of 30 |
- **Nora's finishes (picked December 10, 2026, option A): the holy-card printer's shop.** An all-night church-supply printer takes the darkroom's place, same rules: **Two-colour print** (fuse two copies; plays twice the first time each fight), **Gilt edge** (gold-leafed; +50% once the fight has gone long), **Overprinted** (a secret pencilled over the prayer; costs 1 less but raises the Undertow by 2 each play). Options not picked: blessed at the chapel; ledger work in the counting room between loops.
- **Nora's Nerve (picked December 10, 2026, option A): votive candles in a little iron rack.** They light as Nerve fills and gutter out as she plays; when the bay takes a card, a drip of water hisses on the rack. Options not picked: coins on a collection plate; ticks in a ledger column.
- **What Nora carries between loops (picked December 10, 2026, option A): old debts.** What she reads about a suspect in the Deacon's books stays with her: **each suspect she has broken carries Owed marks into every later loop**, so they start in her debt. No memory cards of her own; the books remember. Options not picked: drowned cards (what the bay kept, back stronger but raising the Undertow); sighting cards for the Dewey fight.
- **Nora's items (all 5 picked December 10, 2026; 3 pocket slots like Kessler):**

  | Item | Sold at | Price | Effect |
  |---|---|---|---|
  | Candle stub | Chapel | $3 | Mid-fight, light two more candles (+2 Nerve this turn) |
  | Sealed envelope | Pawn shop | $5 | Put 2 Owed marks on the opponent at once |
  | Holy water | Chapel | $4 | Remove 1 Wound on the spot (usable mid-fight) |
  | Lost-and-found slip | Diner | $3 | Shows Dewey's last stop and flips the face-down pins in the next 3 rows |
  | Hush money | Pawn shop | $6 | End a street fight at once, with no card and no cash, for +5 Undertow; not against mini bosses |
- **Nora's card families (picked December 10, 2026, option A):** **Entries** (signature: Owed marks), **Calling in** (Blackmail payoffs; raise the Undertow), **Penance** (clean plays that lower it), **Deep water** (stronger the deeper she is; work with the bay taking cards) and **The search** (grows with Dewey's trail found tonight); "Owed" and "Blackmail" are printed so cards can read them. Rarity in the printing: plain sepia, hand-tinted, gilt-edged, die-cut lace. Option not picked: three families only. **The full list (12 starters, 80 rewards) is drafted in Card pool - Nora Malone.md.**
- **Nora's card list approved as a draft** (December 10, 2026): Card pool - Nora Malone.md, numbers to tune in playtests.
- **Nora's room riddles (all 4 picked December 10, 2026):** four, chained like Kessler's, in the church counting room. Solved riddles stay solved across loops.
  1. **The hymn board** (wall by the chapel window): Sunday's hymn numbers, looked up in the hymnal's index, give the first lines; their first letters spell the cash box's word. **Reward: the rosary (keepsake) and a tide line on the window that shows her Undertow every night** (otherwise hidden).
  2. **The adding machine:** the last total on its tape is one she never punched, 5508, which reads BOSS upside down, the label on the Deacon's locked drawer. **Reward: her red-ink fountain pen (keepsake) and $10 of petty cash every night, which raises the Undertow by 2 if she takes it.**
  3. **The chapel window:** each dawn the votives in the chapel rack are lit in a new pattern (Dewey, looping too, lights them). Read as numbers, the pattern is a page in the drawer's ledger. **Reward: the ferry timetable (keepsake, tucked in that page) and every night starts with 1 Sighting.**
  4. **The Deacon's private ledger** (behind that page): one monthly line in the Deacon's hand, "D.M., passage and keep." **Reward: proof Dewey is alive and where the money goes; it pins to her board, opens Called in and He walks in, and lands the twist if she hasn't seen him yet.**
- **Nora's look (picked December 10, 2026, option A): mourning that never ended.** About thirty; black wool coat, a black lace church scarf over pinned hair (a soft, peaked outline that can't read as Kessler's fedora or Ray's bare head), a plain dark dress, ink on the side of her right hand from the ledgers, the rosary wound round her wrist. Paper-cutout puppet from licensed photos like the others; not built yet. Options not picked: the bookkeeper in grey with cat-eye glasses; a plain coat with Dewey's knitted scarf.
- **The lawyer's twist (picked December 10, 2026, option A): privilege, they know and can't say.** The lawyer also takes the Deacon's retainer to represent Crane. At 10:00 Crane, dying, confesses everything to his own lawyer (Whitcomb's money, the call from the booth, the street and the hour), so **they know the whole case from the first minute and can't legally say any of it.** Each loop is about getting the truth said by someone else. A card for breaking privilege is always there: it wins the night fast, but they're disbarred and lose the right to file the stay, which leads to its own ending. **Fees** stays as the meter: money from the Deacon (for Crane) and from the anonymous friend (for Abrams); the higher it climbs, the more they're owned. This mirrors Kessler: he can't see the truth, they can't say it. Options not picked: bought both ways (throwing the appeals for Whitcomb, and his lawyer in the interrogation; too close to Kessler's guilty secret); the street kid from Abrams's first famous photograph, whose law school he paid for.
- **How privilege plays (picked December 10, 2026, option C): sealed facts, plus a witness for Crane once a night.** The lawyer's case board starts each night with Crane's confession split into about seven **sealed facts**, each pinned beside the suspects who also know it (Story.md, "What each suspect knows"). In an interrogation they win by steering the suspect until the suspect **says the fact themselves**, which puts it **on the record**. At 5:00 the night judge hears the stay petition at his house (a new stop), and only facts on the record count. **The one big move each night:** walk a witness (Vivian, a priest or a court stenographer) to Coyle's pier so Crane says it in front of them before he dies. These characters unlock after Kessler's first solve, so the player already knows the truth: the puzzle is getting it said. Options not picked: sealed facts alone; the witness walk alone.
- **The lawyer's Fees (picked December 10, 2026, option B): two columns, the Deacon and the friend.** **Deacon money** comes from taking his envelopes and doing his small jobs (it is the retainer for Crane). It lets the lawyer onto Coyle's pier without a fight, but **past 30 his men shadow them and can break up the witness walk**. **Friend money** is an envelope left at stops through a blind (Kessler, unnamed). It pays for filings that **buy back minutes**, and **past 30 the friend starts to show**: the handwriting, then the blind, then Kessler himself at a stop. At dawn, whichever column is higher steers the ending. Options not picked: Fees as spendable cash that makes witnesses clam up; Fees read only at the end.
- **The lawyer's card mechanic (picked December 10, 2026, option B): lines of questioning.** Cards are steps: a **Foundation** card ("Where were you at 2:40?") opens a line, **Leading** cards push it along, and a **Question** card closes it. If the line is unbroken, the suspect says the sealed fact it was aimed at (onto the record), with damage on top. A hit from the opponent, or a lie they tell, breaks the open line, so the player reads the shown move before committing. Playing cards in order is new to the roster (Kessler pairs, Ray chains Strikes, Nora stacks Owed marks). Options not picked: objections set face-down that spring on the opponent's turn (may return as a card family); motions that spend and win back clock time.
- **The lawyer's weakness (picked December 10, 2026, option A): no good in a street fight.** Toughs don't answer questions: lines of questioning do half damage in street fights, so the lawyer avoids them, or pays their way past. Options not picked: Slips (each broken line adds one; at 3 a sealed fact leaks from their own mouth as a bar complaint); both.
- **The lawyer's room (picked December 10, 2026, option B): the prison attorney room.** Each dawn they wait for Abrams's last visit. **His silhouette sits behind the frosted glass and never comes through** (this is one place the person's "silhouette, no more" for Abrams can live). Options not picked: their law office, files to the ceiling, the friend's envelope under the door; the courthouse law library a floor below the night judge.
- **The lawyer's endings (picked December 10, 2026, option A, five):** **Stay granted** (the judge signs the stay at 5:00 on a full enough record; Abrams lives another month; Kessler is never named), **Out of turn** (they tell the judge Crane's confession themselves and are disbarred on the spot; Abrams hangs, but the story is in the morning papers), **On retainer** (the Deacon column wins and they take his work for good; Abrams hangs), **The friend's name** (the true ending: the friend column leads them to Kessler, and they walk him to the judge's house to say it himself, the same dawn as Kessler's Confession seen from the judge's hall) and **Too many loops**. Options not picked: four without Out of turn; six with Paid in full (both columns' money given back, watching Abrams led out alone and clean).
- **Why the lawyer is in the loop (picked December 10, 2026, option B): a promise at the glass.** Every dawn, behind the frosted glass of the attorney room, Abrams says "come back tomorrow", and they promise. The night keeps them to it: there is no tomorrow until the promise is kept or broken. Options not picked: a sealed truth (the night won't end while the whole truth is locked in one mouth); on Kessler's payroll (his loop carries them, like John Doe).
- **The lawyer's name (picked December 10, 2026, option B): Harold Pruitt.** Tired and middle-aged; the courthouse calls him **"Three-Years Pruitt"** for the appeals he keeps losing, and suspects use it. Options not picked: Ida Rosen, one of the few women at the 1948 bar; Leo Sachs, young, from Abrams's own block.
- **Pruitt's card look (picked December 10, 2026, option B): trial transcript pages.** Pages of Abrams's 1946 trial, Q and A lines typed, with Pruitt's pencil marks in the margins. Foundation, Leading and Question cards read as Q lines, so a finished line of questioning looks like testimony on the page. Options not picked: yellow legal pad pages; stamped court exhibit tags.
- **Pruitt's starting keepsake (picked December 10, 2026, option C): the cigarette case** (from Kessler's 12). The anonymous friend's first envelope came inside it, Kessler's own case, sent by mistake; Pruitt has carried the clue to the friend from the first minute without knowing. **Once a fight, offer a smoke: the suspect skips their next move, so no line breaks that turn.** Options not picked: his bar card; Abrams's visitor's pass.
- **Pruitt's keepsakes (all 8 picked December 10, 2026):**

  | Keepsake | Where from | Effect |
  |---|---|---|
  | **Cigarette case** (starting keepsake, from Kessler) | Starts every night | Once a fight, offer a smoke: the suspect skips their next move |
  | **Law school ring** | Pawn shop | Every fight starts with a Foundation card in hand |
  | **Half-moon spectacles** | Pawn shop | Once a fight, see the opponent's next two moves, not one |
  | **Stenographer's pencil** | Stranger's trade | Once a fight, a broken line picks up again next turn where it stopped |
  | **Abrams's visitor's pass** | Room riddle | Once a night, put a sealed fact on the record with a two-card line |
  | **Moreau's loupe** | Off Moreau's table, broken cleanly | Leading cards deal +2 |
  | **Vivian's calling card** | Off Vivian's table, broken cleanly | Walking Vivian to the pier as the witness costs no extra time |
  | **Coyle's blackjack** | Iron Mike Coyle drops it | In street fights, lines deal full damage for the first 3 turns |
- **Pruitt's finishes (picked December 10, 2026, option A): an all-night court reporter.** For Pruitt the darkroom stop is a court reporter's office that types through the night, with the same rules as the darkroom finishes: **Certified copy** (fuse two copies; plays twice the first time each fight), **Read back** (+50% once the fight has gone long), **Stricken from the record** (costs 1 less but Fades). Options not picked: the courthouse night clerk's stamps (Filed, Notarized, Under seal); annotating in the law library between loops.
- **Pruitt's Nerve (picked December 10, 2026, option A): aspirin in a tin.** A flat tin of tablets; they fill in as Nerve comes, and he shakes one out and swallows it dry with each play. Options not picked: the two columns' coins in stacks (would muddle Fees); minute ticks on a court clock (clashes with the night clock).
- **What Pruitt carries between loops (picked December 10, 2026, option A): the record stays.** Sealed facts put on the record stay on it in every later loop, so the stay petition grows night by night until the 5:00 hearing can win. No memory cards of his own. Options not picked: prior testimony cards ("As you told me before..."); both.
- **Pruitt's items (all 5 picked December 10, 2026; 3 pocket slots like Kessler):**

  | Item | Sold at | Price | Effect |
  |---|---|---|---|
  | Aspirin bottle | Diner | $3 | Mid-fight, two more tablets (+2 Nerve this turn) |
  | Taxi fare | Pawn shop | $5 | Cross to another lane with no walking time, with a witness too |
  | Subpoena | Pawn shop | $6 | A suspect stays at their stop an extra hour instead of moving on |
  | Iodine and gauze | Doctor | $4 | Remove 1 Wound on the spot (usable mid-fight) |
  | The Deacon's envelope | Pawn shop | $6 | End a street fight at once, with no card and no cash, for +5 on the Deacon column; not against mini bosses |
- **Pruitt's card families (picked December 10, 2026, option A):** **Lines** (signature: Foundation, Leading and Question steps, printed so cards can read them), **Objections** (set face-down, spring on the opponent's shown move), **Billable** (printed Deacon or Friend; feed that Fees column), **On the record** (grow with facts on the record, which carry across loops) and **Out of his depth** (street-fight cards, never halved). Rarity on the paper: carbon copy on onionskin, typed original, certified page with an embossed seal, red-ruled exhibit page. Option not picked: three families only. **The full list (12 starters, 80 rewards) is drafted in Card pool - Harold Pruitt.md.**
- **Pruitt's card list approved as a draft** (December 10, 2026): Card pool - Harold Pruitt.md, numbers to tune in playtests.
- **Pruitt's room riddles (all 4 picked December 10, 2026):** four, chained like Kessler's, in the prison attorney room. Solved riddles stay solved across loops.
  1. **The guard's sign-in book:** three years of Pruitt's Thursday visits, with three Thursdays missing; the day numbers of the missing dates open his briefcase lock. **Reward: Abrams's visitor's pass (keepsake) and the witness list: the three possible witnesses for the pier show their stop and hour on the map every night.**
  2. **The frosted glass:** each dawn Abrams's silhouette draws a number backwards on the fogged glass; read in the mirror of the cigarette case, it is a page in the 1946 transcript. **Reward: a fourth item pocket.**
  3. **The transcript box:** that page is Kessler's testimony, and the court reporter pencilled "3:15?" in the margin with her initials. **Reward: the court reporter's stop shows face-up every night, and his first finish there each night is free.**
  4. **The cigarette case lining:** her initials match the maker's mark inside the case; under the lining, "W.K." is engraved. **Reward: proof the friend is Kessler; it pins to his board, opens The friend's name, and the friend starts to show at 20 instead of 30.**
- **Pruitt's look (picked December 10, 2026, option A): hat in hand.** Fifties, heavy, balding, round spectacles, a rumpled three-piece suit with a watch chain, a stuffed briefcase; **he carries his hat and never puts it on** (a bald head and a hat held low, so the outline can't read as Kessler's fedora, Ray's bare head or Nora's scarf). Paper-cutout puppet from licensed photos like the others; not built yet. Options not picked: thin and grey in a belted raincoat and bow tie; an overcoat over pyjamas, called out of bed.
- **Dialogue scripts for all four (approved as drafts December 10, 2026, all picks A):** Script - Ray Doyle.md, Script - Nora Malone.md, Script - John Doe.md and Script - Harold Pruitt.md (openings that teach the gimmicks through story, dawn and room lines, meter-tier lines, the shared cast's lines to each, riddles, keepsakes, items, finishes, and every ending as film-strip frames). Builds use these lines instead of placeholders. Picks made there: Kessler knew Ray as a baby and Shaw remembers in Ray's game (his breakfast warnings are Ray's hints); Ray has an unseen sister; Kessler gets five face-to-face lies. Nora's hints are a ledger line each night; calling in Dewey's dirt leads to Called in, a clean low-Undertow break to He walks in, a clean deep one to The ferry; Crane and Coyle hint Dewey is alive from loop 3; her first sighting is at Undertow 30 or loop 3. John's hints are the desk sergeant's blotter; new minor characters the desk sergeant and Charlie the bartender (his finishing stop); John can stop the 3:15 killer himself; Whitcomb half-recognises him from loop 3. Pruitt's seven sealed facts and their holders are set (Kessler is in none); his hints are the friend's notes; new names Edith Pell (court reporter, the E.P. initials) and Father Keane (priest witness); in The friend's name the door by the glass opens and the strip ends before Abrams is seen.
- **Kessler shows up in their nights** as a figure they meet (draft), so the main story is seen from outside.
- **Kessler also has One-two** (chains of Strikes): the draft answer is that the inspector's chains carry over between turns and Kessler's don't.
- **Printed tribes (idea, December 6, 2026):** Kessler's cards only print Dirty and Echo; the others could each get printed tribes of their own, Inscryption-style.
- **The framed suspect's twist (picked December 10, 2026, option B): it's Kessler's loop, not theirs.** They only loop because Kessler does, and they are the one other person who notices. Their nights reset when his do, so in the end they have to keep him going, or stop him. Options not picked: they are the nobody who kills Crane at 3:15 in Kessler's game (blackout, the Deacon aimed them); Crane hired them to kill him so the Deacon hangs; Crane is their father.
- **How the framed suspect's twist plays (picked December 10, 2026, option B): they steer Kessler with notes.** They can't talk to him, so they leave things where he will walk: a note under his office door, a matchbook at a stop, a tip with a bartender. Next loop his route changes, and the map shows his likely path in faint pencil. They stage-manage his night toward Crane while the police hunt them. Some of the side-case notes under Kessler's door in his own game were theirs. Options not picked: Kessler losing a fight once a night that they must reach or the night resets early; both.
- **The framed suspect's Drink (picked December 10, 2026, option C): courage with blackouts.** Drink rises from the hip flask, bar stops and some cards, and falls slowly through the night. High Drink makes their hits stronger. Past a line they black out: they lose 30 to 60 minutes of the clock and wake at a random stop, and sometimes find a note to Kessler they don't remember writing, which sends him the wrong way. Options not picked: Dutch courage and the shakes (garbled notes when drunk, less Nerve when sober); the bottle as the only way they see the loop.
- **The framed suspect's deck (picked December 10, 2026, option B): sober and drunk text.** Every card has two printings. Once Drink passes half, the whole hand flips to its drunk text, wilder and stronger with a catch; below half it reads sober again. The night decides the side, not the player (unlike Ray's badge and street sides). Options not picked: Heat cards that grow as Heat rises plus Hide cards that buy minutes; tearing any card off as a note to Kessler; Heat cards plus tearing.
- **The framed suspect's weakness (picked December 10, 2026, option C): wanted, and nobody believes a drunk.** They start every night with high Heat, and patrol pins walk the lanes looking for them; getting caught is a hard fight against two uniforms that costs an hour even if won. In interrogations their truths land softer while their hand reads drunk text, so they sober up to break suspects and drink to fight. Options not picked: wanted alone; not believed alone.
- **The framed suspect's room (picked December 10, 2026, option C): the drunk tank.** Every loop ends with them arrested, and they wake in the precinct's drunk tank, let out at 10:00 pm because the desk sergeant doesn't know yet. They scratch a tally mark on the wall each loop, and the marks stay even though the night resets. It puts them under Shaw's roof every dawn. Options not picked: the net loft on Coyle's pier over Crane; a flophouse cot.
- **The framed suspect's endings (picked December 10, 2026, five):** **Cleared** (Crane lives and names the Deacon; they walk out free; Abrams freed; Kessler never named), **Stopped** (they stop Kessler, turning him in or facing him at 3:15, and the loop ends where it stands; Crane dead, the charge sticks to them), **The last note** (the true ending: their final note is what makes Kessler add his own name; the same dawn as Kessler's Confession, seen from the drunk tank, with no new tally mark), **Took the fall** (they sign for Crane's killing so the loop has a guilty man and stops; Abrams goes free and they hang in his place) and **Too many loops**. Option not picked: **Last call** (keep Kessler looping for good, free inside a night that never reaches dawn).
- **Why the framed suspect is in the loop (picked December 10, 2026, option A): they saw the call.** On the night Lark died in 1945 they were sleeping off a drunk on the bench across from the Courier, watched Kessler make the call from the booth, then blacked out and forgot it. The loop takes in everyone whose hand or eye is on the lie, and staying silent counts (Ray's hand, their eye). It is also why the Deacon frames them: he knows they saw. Options not picked: Kessler's pawned hip flask carries his loop to whoever drinks from it; Kessler's first note under their door on loop 1.
- **The framed suspect's name (the person, December 10, 2026): John Doe, a nobody.** No job or backstory beyond the bench in 1945; the drunk tank books him as John Doe every dawn because he gives no name. Options not picked: Jimmy Hale, the Courier's night pressman; Augie Benn, a longshoreman; Rose Kelly, a cigarette girl.
- **John Doe's card look (picked December 10, 2026, option A): bar napkins.** Each card is a cocktail napkin with the move scrawled in pencil. When the hand flips to drunk text, the napkins take a wet glass ring, the pencil smears and the drunk words are scrawled over it. Options not picked: peeled whiskey labels; torn Courier scraps.
- **John Doe's starting keepsake (picked December 10, 2026, option A): the hip flask.** Kessler's old flask, bought cheap from the pawn shop years ago. Once a fight, a swig: +2 Drink and draw a card. Refills at any bar stop. Options not picked: a dime for the phone; the drunk tank's property envelope.
- **John Doe's keepsakes (all 8 picked December 10, 2026):**

  | Keepsake | Where from | Effect |
  |---|---|---|
  | **Kessler's old hip flask** (starting keepsake) | Starts every night | Once a fight, a swig: +2 Drink and draw a card. Refills at any bar stop |
  | **A dime for the phone** | Stranger's trade | Once a night, leave Kessler a note from any phone booth without walking to the stop |
  | **A wristwatch stopped at 2:20** | Pawn shop | Blackouts cost 30 minutes, never 60. He doesn't know why it stopped at that minute |
  | **Peppermints** | Diner | Once a fight, the hand reads sober text for one turn, so he is believed |
  | **A church key** (bottle opener) | Pawn shop | The catch on drunk text is ignored on his first drunk turn each fight |
  | **Vivian's handkerchief** | Off her table, after breaking her clean | Once a fight, one truth lands at full strength even while drunk |
  | **Coyle's net needle** | Iron Mike Coyle drops it | Once a night, cut loose from a patrol's catch fight without losing the hour |
  | **His own wanted poster** | Stranger's trade | Heat starts 2 lower. The face drawn on it is the wrong man |
- **John Doe's finishes (picked December 10, 2026, option A): behind the bar.** For John the darkroom stop is an all-night bar where the bartender owes him and rewrites his napkins, with the same rules as the darkroom finishes: **A double** (fuse two copies; plays twice the first time each fight), **Neat** (keeps its sober text even when he is drunk), **On the rocks** (costs 1 less but Fades). Options not picked: scratched in the drunk tank between loops; the Courier's press room.
- **John Doe's Nerve (picked December 10, 2026, option A): shot glasses on the bar.** A row of shot glasses fills as Nerve comes in, and each play knocks one back empty. Options not picked: nickels on the counter; cigarette butts in an ashtray.
- **What John Doe carries between loops (picked December 10, 2026, option A): morning-after cards.** He keeps lie memories like Kessler's, but half-remembered: their sober text works in full, their drunk text is blank. The more he drinks, the less of past loops he can use. Options not picked: answered notes (a note that changed Kessler's route returns as a card, no lie memories); morning-after cards plus each blackout erasing one for good.
- **John Doe's items (all 5 picked December 10, 2026; 3 pocket slots like Kessler):**

  | Item | Sold at | Price | Effect |
  |---|---|---|---|
  | Black coffee | Diner | $2 | Drink -3 at once, usable mid-fight |
  | A pint of rye | Pawn shop | $3 | Drink +3 at once, usable mid-fight |
  | A borrowed hat | Pawn shop | $4 | The next patrol he would run into walks past him |
  | Notepaper and an envelope | Diner | $2 | Leave a second note for Kessler at the same stop tonight |
  | Aspirin | Diner | $3 | Remove 1 Wound card on the spot (usable mid-fight) |
- **John Doe's card families (picked December 10, 2026, option A):** **Last round** (signature: drunk-text payoffs that grow with Drink), **Dry spell** (sober-text payoffs, being believed), **On the run** (Heat: Lay low, buy minutes, hit harder when hot), **Back of the napkin** (notes to Kessler) and **Blackout** (Haze, lost time). Rarity on the napkin stock: plain paper, printed bar napkin, linen club napkin, a napkin with a lipstick kiss. Options not picked: three families; four without Blackout. **The full list (12 starters, 80 rewards, morning-after cards) is drafted in Card pool - John Doe.md.**
- **John Doe's card list approved as a draft** (December 10, 2026): Card pool - John Doe.md, numbers to tune in playtests.
- **John Doe's room riddles (all 4 picked December 10, 2026):** four, chained like Kessler's, in the drunk tank. Solved riddles stay solved across loops.
  1. **The tally wall:** among his tally marks are older scratches from other drunks, names and dates; the one dated 1945 is signed "J.D." and points to a brick ("third from the drain"). **Reward: a bent spoon from behind the brick (opens riddle 4), and one more note a night.**
  2. **The loose brick:** a 1945 Courier page with the crossword half done in his own hand; finished, the answers spell a booking number. **Reward: the page on his wall; suspects' hours show on the map (like Kessler's clipping).**
  3. **The property envelope** (on the sergeant's desk outside the bars, hooked in with his belt by that booking number): his own 1945 booking card, picked up at 2:55 am off the bench across from the Courier. **Reward: a fourth item pocket, and the booking card on his case board as proof he was there.**
  4. **The drain grate** (opened with the spoon, bolts turned in the order of the booking card's digits): a matchbook from the booth with his own 1945 scrawl inside, "the tall one in the booth. 2:20." **Reward: Kessler's likely route shows in ink, not faint pencil, every night; the matchbook opens The last note (the true ending).**
- **John Doe's look (picked December 10, 2026, option C): face in shadow.** A flat cap pulled low so only the stubbled chin catches the light, a stained overcoat with the collar up, the flask's neck showing in the pocket. The flat cap keeps his outline from reading as Kessler's fedora. Paper-cutout puppet from licensed photos like the others; not built yet. Options not picked: reusing table nobody 1 (the drunk), whose face can be Crane's killer in Kessler's game; a new forgettable face with no hat.

### Sol Abrams (a separate game, like a DLC)
**Picked December 10, 2026:** the crime reporter idea becomes **Sol Abrams as the main character of a separate game with its own kind of play.** He is the Courier's photographer (not a reporter). It is the one place the player meets him; in the base game the player still never does (Story.md, topic 4). **No puppet exists for him yet.** **Parked December 10, 2026 for later** (the person: being a photographer doesn't change the plan). **In the base game the player now sees his silhouette** (in Flashbacks 3 and 4 and in the endings, picked December 10, 2026; see Story.md topic 4); no appearance at all felt anticlimactic.

**Designed December 11, 2026 as "Darkroom: Exposure"** (full design in **Sol Abrams - Exposure.md**, lines in **Script - Sol Abrams.md**, cards in **Card pool - Sol Abrams.md**; all drafts). In short:
- **No time loops.** Any flashbulb near him throws Sol, unwillingly, between the 1945 night Lark dies and his 1948 execution night (10:00 pm to 6:00 am, the same night as Kessler's). The 1945 jumps close in on the 2:40 lamp while 1948 runs toward six; the game opens on the last walk at 5:59 and ends where both moments meet.
- **1945 is a side-scroller** (the Courier, the diner, the Deacon's back room, Kessler's precinct desk, the hill street): he frames photos by hand, fights with fists, the camera and the shutter freeze, and stays out of the light, because being seen adds to the prosecution's story.
- **1948 is a roguelike card game in the prison** (he never leaves it): his prints are the cards (Who, When, Where marks), played against four interrogators (chaplain, warden, Shaw, the governor's clemency man) as answers and as a timeline row against the court's, forged 3:15 print included. Helpers (the guard Augie Bell, Pruitt, Vivian) fetch what he hid in 1945.
- **Twist:** he chose the shot over warning Lark, and the man beside Lark was his friend Kessler. **Meter:** Exposure (hidden). **Resource:** one roll of 36 shots.
- **Six endings:** Six o'clock, Morning edition, Stay, The shout, Between, and Both frames (best: Lark saved and the clemency interview won). Both frames rewrites history only in his game.
- **Unlocks** after a base ending where Abrams goes free (Confession or Half truth); about 3 to 4 hours.
- **Look:** a silhouette at first; the paper peels back as the truth comes out, never the eyes. Puppet draft 1 (licensed Stock 496363585 body, 416697461 hat, 455646532 Graflex camera): **profile view picked** (December 12, 2026), so he faces the way he walks.
- **Build rule (December 11, 2026):** it is built as a separate artifact on its own branch, merged into the main game only when the person says so.

### Turn
| Step | What happens |
|---|---|
| 1. Start | Draw 5 cards; Nerve refills to your max (3 to start, up to 6) |
| 2. Read | The opponent's next move is already showing |
| 3. Play | Spend Nerve on cards |
| 4. End | Cards you didn't play are discarded; echoes wait to replay next turn; the clock moves 3 minutes |
| 5. Opponent acts | Interrogation: Lie (once told, blocks the next X Composure damage until it's used up or torn down), Stall (costs time), Push back (adds a useless Doubt card to your deck). Street fight: Swing (costs time; big swings add a Wound), Grab (locks a card in your hand), Run (escapes, and you lose the reward), Call backup (adds an enemy) |

| Card type | What it does | Where it works | Spire equivalent |
|---|---|---|---|
| Strike | Damages the opponent in a street fight | Street only | Attack |
| Pressure | Damages composure | Interrogation only | Attack |
| Evidence | Carries a clue tag and cancels a matching lie | Interrogation only | New |
| Calm | Stops this turn's time loss (and carries draw and utility) | Both | Block |
| Echo | Replays on a later turn | Both | New |
| Habit | Lasts the whole fight | Depends on the card | Power |
| Wound | Junk card from a big hit; does nothing, clogs your hand | — | Curse |
| Memory | Bone-paper cards Kessler keeps between loops (lie memories, clue memories, the Negative). They join only their own fights, no other card reads them, and they never upgrade (decided; see Memory cards) | Their own suspect, or the final fight | New |
| The Negative | A huge card; once taken from the Deacon, it stays as a memory card in every later loop | Final fight | New |
| Confess | Appears only at the end of the final fight; play it to confess | Final fight only | New |

- **Dirty is a flag on top of a type, not a type** (decided December 6, 2026): very strong cards (threaten, bribe, plant evidence) that add hidden Guilt. A Dirty card is still a Strike, Pressure, Evidence, Calm or Habit (see Card pool.md).

How to keep the mixed deck from feeling unfair (draft): cards that work in both, a night map that shows what's coming so you can plan, and cards that let you discard and draw.

The real starting deck is under Decided; **Prototype 1 brief.md** uses it too (since December 6, 2026).

### Street fight
- Opponents: the six regular types under Street enemies (by lane), plus ambushers (see Who ambushes you).
- Rewards: pick 1 of 3 new cards (mostly street cards; no skipping); sometimes a stray clue or cash falls out of their pockets.

### Interrogation
| Slay the Spire | This game |
|---|---|
| Enemy health | The suspect's composure. Break it and they tell the truth |
| Enemy's shown next move | The lie or tactic they'll use next turn (fake alibi, changing the subject, asking for a lawyer in 3 turns) |
| Your health | Time left before dawn |
| Relics | Keepsakes |
| Potions | Items |

### Where combos come from
- **Contradictions:** play the evidence that disproves the lie the suspect showed to cancel it and deal bonus damage.
- **Deductions:** a Motive, a Means and an Opportunity clue played in one turn merge into a big Accusation. (The crime reporter's engine; not one of Kessler's card families. Kessler gets one, in the final fight: see Memory cards.)
- **Echoes:** some cards replay on later turns, and echoes of echoes keep stacking.
- **Memory between loops:** an exposed lie becomes a memory card that stays through every loop and joins its own suspect's interrogation (see Memory cards). Each one only works against its own lie, so memories break the main case without making everything easy. Late loops are the game-breaking power moment.

### Loop
| Resets at dawn | Stays |
|---|---|
| The clock, Heat, cash, items, keepsakes (the lighter comes back each night), Wounds, your route, **the map's shape** (split, bridge, chokepoints, the studio and pub rows, where the story places' rows start), which random stops are where, the deck (back to the starting deck), suspects' warnings | The map's rules, lanes and the story places' spacing; memory cards (including the Negative, once taken); **max Nerve gained at Flashback stops, and the Flashback scenes seen**; **the card from a dead night** (offered in the first reward only); the case board (clues and notes you've found); Shaw's growing strength and remembered moves; **every enemy's loop strength** (+10% a loop; new moves at loops 3 and 5 for regular enemies and suspects; the mini bosses get the +10% only); **the contact sheets** (every card and enemy unlocked; see Contact sheets.md) |

- A bad night is still useful: because main-case events are fixed, you can spend it watching them and learning, even if you can't win fights.

## Known risks
- Random card draws can clash with a fixed solution.
- Two encounter types mean two systems to build and balance.
- A mixed deck can produce dead hands.
- **The starting deck is thin in interrogations:** only 4 of the 12 cards hurt Composure (2 Lean in, Matchbook, Lean on him), and the 4 Jabs are dead there. That makes Lean on him very tempting at the table, which fits the theme, but early interrogations could drag or feel unfair. Watch for it in playtests. (The notebook helps, at the cost of Guilt.)
- **Keepsake power:** the lighter's Burn and the watch's Rewind both work every fight, and a free Burn makes Lean on him easy to bin. Watch in playtests whether they make early fights too easy.
- **The deck drifts street-heavy:** with about 7 street fights to 4 interrogations a night (and street fights now 45% of random pins), rewards that lean toward their source and no skipping, the deck grows by about 11 cards a night, most of them street cards. That makes the thin-interrogation and dead-hand risks worse. Two levers are now set (one card in every reward can be anything, and the evidence room offers mostly interrogation cards), and chapel removals help too. Watch in playtests whether that's enough.
- **Endless combos are allowed,** so a strong engine can win a fight in one turn. That's the fun of it, but watch whether fights stop mattering; the fallback is a minute per echo replay.
- **The time budget is tight:** 18 stops only fit if fights average about 5 turns and about 9 net minutes lost. Slow decks will see fewer stops; watch whether that feels like pressure or punishment.
- **The darkroom could become a must-visit** (December 8, 2026): with finishes for every non-Dirty card, a darkroom pin may beat every other service stop. Watch it; and watch that ruined prints (Wounds) don't feed the Wound pile-up below, and that double-exposed engine cards don't make fights trivial on top of echoes.
- **The blessing can hint at Guilt** (December 8, 2026): better boons at low Guilt mean a player who compares nights can read their tier from the call. Keep the difference small (better versions of the same three boons, not new ones).
- **His old self's odds read Guilt too:** cut-ins that come more often at high Guilt are a signal, on purpose, but they must not feel like a meter. Keep the odds smooth rather than stepped by tier.
- **The office's head start** (December 8, 2026): starting a night with an unlocked keepsake makes late loops easier on top of memory cards. It's limited to one, in one of the four slots; watch that the late loops keep their bite.
- **Wounds pile up:** big hits, the knife man, Coyle and the Deacon's men all add Wounds that last the night, and there's no skipping and few places to remove them. A Wound-heavy night can snowball (the knife man's Bleed from loop 5 makes it worse).
- **Ambushers act first:** at high Heat, an ambush that hits before your first turn can feel unfair. Keep their first moves readable, and watch it in playtests.
- **Shaw copies your best card:** if your most-played card is a game-breaker, his version of it could be brutal. Keep his conversions readable and beatable.
- **The Choirboy's Counter hits One-two decks hard,** and Dirty cards (even Dirty Strikes) slip past it. That's a deliberate temptation, but it shouldn't feel like the only answer.
- **Dirty Strikes feed Strike chains,** so a One-two deck gets stronger by going dirty. On purpose, but check that clean One-two decks still keep up.
- **Finishers in early loops:** at 3 Nerve, 4–6 cost cards are hard to play, so early rewards offering them can feel dead. Watch it, and consider weighting rewards by your max Nerve if it bites.
- **Growth vs. scaling:** enemies get +10% a loop (+60% by loop 7) while Kessler gets at most +3 Nerve, and only if he pays Guilt at the Flashback. A clean, low-Guilt run (the true ending's path) might fall behind the curve. Watch the late loops for this; memory cards are the clean player's power. **Since December 7, 2026,** a Dirty card removed at the chapel can pay the Flashback's Guilt back, and the mini bosses scale too: Coyle has Grit 144 at loop 7, he's the gate to saving Crane, and memories don't help against him.
- **Guilt's one way down** (December 7, 2026), checked against the ending map: only three endings read Guilt. Confession needs low Guilt, The new fixer appears only at the highest, and Erased comes from losing to his old self or the last loop ending at the highest. The Flashback adds at most 3 Guilt across a case (none once Nerve is at 6), and removing a Dirty card at the chapel takes 1 off once a loop, so a player who takes all three Nerve points and stays off Dirty cards can still reach Confession. **Watch:** Lean on him is in the starting deck every night, so removing it every loop is a steady −1 a loop. That's the redemption path working, but check it doesn't let a Dirty-heavy player wash their Guilt away. Set the Guilt tiers with this in mind (Writing.md, Open).
- **Forward-only map plus a clock:** you can arrive at a suspect's place after they've left, or end up in the Hills at 2:50 with Crane dying on the docks at 3:15. That tension is the point, but first-time players need enough hints (the voice, remembered schedules) to plan better next loop rather than feel cheated.
- **A new map shape every night:** it keeps routes fresh, but it weakens "learn the night": a route that worked last loop may not exist tonight. The fixed schedules, the face-up studio and pub, and remembered schedules carry the learning; watch in playtests whether planning still feels possible. The story places shift too (December 7, 2026), but always keep one pin every 6 rows.
- **Moreau's places on random rows:** a night can roll the studio far up the Hills lane, so reaching him in his window may come down to luck. The first studio is always in rows 1–3, but watch the later windows (the pub at 1:30–3:00).
- **Late loops get easy on purpose:** with every memory found, the Deacon's three Sermons and Moreau's two lies fall fast (and two caught lies put Moreau one away from cracking), and the clipping adds +4 to every memory. That's the promised power moment; watch that the last loops still have some bite (Heat, Shaw, the clock, the per-loop enemy scaling, and the loop 3 and 5 moves).
- **Shops are pricey:** a clean night's $40–55 buys about one keepsake, or a couple of cards. Watch that a shop still feels worth the walk, and that a pickpocket's $5 ($8 from loop 3) doesn't feel like it ruined the night.
- **High Heat hits twice:** at Heat 7+ you get the worst ambushers, more of them, and $2 more at every shop. Paying the informant down is the way out; watch that a hot night doesn't spiral (the cop's and the Deacon's men's later moves add more Heat).
- The warning rule can snowball a bad night (Heat is the safety valve).
- With no early restart, a hopeless night can drag on (fixed events keep it useful).
- A hidden Guilt meter can feel unfair when an ending locks. The darkening card art, creeping red and colder dialogue have to be clear enough to read.
- The Shaw fight is a pure street brawl, so a deck built for interrogations can stall at the stage 1 gate. Give the map enough street fights before him to build for it.
- With about 15 kinds of stops and about 18 stops a night, players see only some of them each night. That's good for variety, but key ones (shops, healing) shouldn't be too rare.
- **The suspects' late-loop moves** (December 7, 2026): Whitcomb's 6-turn clock at loop 5 is tight without his Smooth lie memory; the Deacon's Absolution can make clearing his three guards a trap for street-heavy decks; Vivian's cheaper Dirty cards are bait for double Guilt, so the red on the cards has to read. Watch all three once they're built.
- The Confession path after 3:15 is packed (a stronger Shaw, then a three-phase final fight) inside about 6 stops. Keep enough time after 3:15 for all of it.

## Open
- The picked gimmicks (Inscryption and other games; see Drafts): build them after the planned work, and set their numbers then. **Decided so far** (December 8, 2026): Darkroom finishes, Sell out, the dead night's card, his old self's voice (cutting in and the talking card), the blessing at dusk and Kessler's office (built last); bad habits and the voice as game master dropped. **Sound and music** are in **Sound.md**. The Flashback scenes leave case-board notes; the other playable characters are parked until side cases exist. **Every idea on the list has now been discussed** (December 8, 2026). **December 10, 2026:** People remember failure, side cases, the final fight extras, the Flashback name, the flow numbers as targets, the night map drafts and the accusation across loops are all decided
- **The office:** whether it still needs a Downtown pin now that it is the walkable room, and how long a riddle takes during a night (built as no time, DRAFT)
- **For the writing chat:** Lean on him's lines and his old self's cut-in lines (see His old self's voice); the blessing's tip lines, one per boon
- After Prototype 1 is played: Nerve and draw (3 and 5, or 4 Nerve, or 6 cards), and the answers to the brief's "What to judge" list
- How the suspended inspector stays distinct now that Kessler also has One-two (draft: their Strike chains carry over between turns)
- **The voice's hint "Crane saved, no confession yet"** (Writing.md) says the precinct opens after a quarter past three; with the accusation rule it may need a word about the board (the writing chat)

## Superseded
- "Where side case notes also sit in the office room" → **pinned on the wall by the door, the clue beside the note with string** (December 10, 2026). Options not picked: a folder on his desk; in his coat on the hook.
- "Where a side case's notes sit" → **a small index card in a corner of the case board** (December 10, 2026). Options not picked: a separate notebook page; a pin note on the night map.
- "How many side cases a game holds" → **not fixed, 1 to 5 a game** (December 10, 2026, the person's own answer). Options not picked: 3 per game, one at a time; 1 per game; up to 2 open at once.
- "How a side case opens and closes" → **a small trail: witness, a stray clue on a later loop, then the catch at a place and hour** (December 10, 2026). Options not picked: one culprit to catch at his place and hour; collecting three clues and bringing them back to the witness.
- "The office riddles' rewards" → **one per riddle, more unique: the street map on the wall (6 rows face-up every night), the brass key + lucky silver dollar, a fourth pocket + the screwdriver, the clipping + a suspect's hours on the case board** (December 10, 2026). Option not picked: the first draft (two keepsakes and plain hints).
- "Which 2 or 3 Dirty cards get Sell out" → **Tire iron, Rough him up and Frame him, at 0 Nerve plus a burned card** (December 10, 2026). Options not picked: Tire iron and Frame him only; keeping their Nerve cost with the burn on top and bigger numbers.
- "Which gimmicks live in the walkable room" → **the office riddles and the blessing at dusk's call (the phone rings, boons are desk objects)** (December 10, 2026). Options not picked: the riddles only; the dead night's card hidden in the room as well.
- "Whether the accusation stays made across loops" → **it stays: the precinct opens after 3:15 on every later loop** (December 10, 2026). Options not picked: re-tying the strings each night; staying made but cuttable on the board.
- "Night map details (draft): ambushes marked on the string; the two other chokepoints holding the story" → **no ambush marks; the two non-Flashback chokepoints hold the main story beats, else a random face-up stop** (December 10, 2026). Options not picked: both kept as drafted; both dropped.
- "Flashback: name clash to settle, called Flashback for now" and "Game flow in numbers (draft)" → **Flashback is the final name; the flow numbers (about 7 loops, about 18 stops a night, 12 before 3:15) are tuning targets checked after playtests** (December 10, 2026). Options not picked: renaming it Under the lamp; the numbers as hard rules.
- "Random side cases (structure C), added later" → **small cases inside the main run, from the witness and stray-clue spots, paying cash or keepsakes** (December 10, 2026). Options not picked: a separate after-solve mode of short generated cases; both, in-run first.
- "People remember failure: suspects and Shaw react to how earlier loops went" → **Kessler remembers (his opener changes after a failure), suspects and street enemies only sense it with déjà vu lines from loop 5, Shaw speaks openly; writing only** (December 10, 2026). Options not picked: everyone saying it outright from loop 2; Shaw only.
- "The other six Flashback scenes" → **outlined in Story.md (topic 7); a seen scene also pins a bone note on the case board naming the lie it breaks** (December 8, 2026). Options not picked: a relived lie blocking less in the final fight's Denial phase; story and Nerve only.
- "Other playable characters unlock after the first solve" → **parked until side cases exist** (December 8, 2026). Options not picked: cutting to one (the crime reporter); keeping all three as drafted; dropping them.
- "What a run as another character is" → **the same night through their eyes: own story, goal, deck, room, the same loops, fewer endings, shared side cases; the crime reporter moves out to a separate Sol Abrams game, and a new fourth character is drafted** (December 10, 2026). Options not picked: a plain character swap with the same goal; a separate after-solve mode of short cases.
- "Kessler's office between loops: a small puzzle room that unlocks hints or keepsakes" → **kept, built last: Inscryption-style riddles; unlocks hints and keepsakes, which join the pawn shop's stock, and one can be carried from 10:00 in one of the four slots; free between loops, or a face-up Downtown pin for the walk plus 10 minutes during a night; the case board hangs on its wall** (December 8, 2026). Options not picked: dropping it, with the case board on his wall; a small office with no puzzles (story objects only); keepsakes only in the pawn shop, or hints only; riddles drawn from the case (a drawer set to 3:15, the pawn ticket); visits only on certain loops; any time from the map for 5 or 10 minutes; one carried keepsake on top of the four slots, or every unlocked one.
- "A talking card", "his old self cuts in" and "bad habits" (three ways Guilt shows in play) → **one voice, his old self's: he cuts in once per interrogation at most, with odds rising with Guilt, offering a random Dirty card from the pool at 0 Nerve with Fades (drawn past the hand limit); Lean on him speaks in that voice when drawn, silent at low Guilt** (December 8, 2026). **Bad habits dropped:** a habit switching on at high Guilt works like a meter. Options not picked: all three as drafted; his old self cutting in alone; cut-ins in every interrogation from the middle tier, or always; one fixed card of his own, or a Dirty card chosen to answer the shown move; Lean on him speaking in every tier, or only when played.
- "A blessing at dusk: 1 of 3 small boons on the voice's call" → **from loop 2 on, the boons arrive as in-world tips, better at low Guilt; never Nerve, never Guilt off** (December 8, 2026). Options not picked: as drafted (same odds whatever the Guilt, given by the voice); dropping it; every night including loop 1.
- "The voice as game master: one rule a night, such as rain making walks longer" → **dropped** (December 8, 2026): the night repeating is the premise ("Same rain"; Writing.md), the map shape already varies, and a voice that sets the weather is more than a hint. Options not picked: world events instead of the voice (a fog advisory, a dock strike, a police sweep, read on the late edition); keeping it as drafted.
- "Push your luck, Double exposure and print finishes" (three separate gimmicks) → **one system, Darkroom finishes: Fuse gives double-exposed, Push it gives solarized, fogged or ruined (1 in 3 each)**; a ruined print counts as a Wound; the darkroom only, any card but Dirty and memory cards; the second-upgrade slot; solarized is +50% once 30 minutes are lost in the fight (December 8, 2026). Options not picked: all three kept as separate systems (Push your luck needing a second upgrade for each of the 81 cards, the fused card renamed); dropping all three; a ruined print losing its upgrade, or gone for the night; both stops, by side; solarized after 5:00 am.
- "Sell out: a Dirty-work keyword" → **on 2 or 3 strong Dirty cards, burning a real card only** (December 8, 2026). Options not picked: Wounds and Doubts counting as the burned card; dropping it.
- "A card from a dead night: offered in your first reward" → **kept as drafted: one of the three in the first reward next night, plain side** (December 8, 2026). Options not picked: the card starting in your deck; dropping it.
- "The Flashback's seven scenes and what happens after the seventh: open" → **synced from Story.md, topic 7** (December 8, 2026).
- "Accusing needs 2 of the 3 clue memories; where you accuse is not said" and the draft "the case board is the accusation, with who, how and where slots" → **all 3 clues, tied with white string to a photo in one WHO slot on the case board; his photo opens the precinct, anyone else's is the wrong accusation** (December 7, 2026). His photo is still pinned at two clues. Options not picked: accusing at the precinct stop, or with an ACCUSE strip anywhere; keeping 2 of 3; pinning his photo only at the third clue, or at the first; the accusation as a record only, or as what unlocks the Confess card; wrong accusations only in stage 1, or none at all.
- Stop screen rules, options not picked (December 7, 2026): 3 pawn-shop cards rolled like a reward, or 5; leaving an unused stop for only the walk (5 minutes); leaving the evidence room with no card; leaving the pub for the backdrops round.
- "The loop 3 and loop 5 moves for Vivian, Whitcomb, the Deacon and the nobody: designed with them" → **decided December 7, 2026** (see Loop 3 and loop 5 moves). Options not picked: for Vivian, Turns her ring (a Stall: 6 minutes and +4 Composure) with Composes herself healing 12, or Say his name (two Regrets) with Behind the veil (Pressure deals 2 less); for Whitcomb, a $35 Envelope offered three times with one already in your opening hand, or Make a call at 10 minutes with a failed interrogation costing +5 Heat; for the Deacon, Collection plate ($8, or +2 Heat) with Leverage adding two Doubts, or Laying on of hands (two cards locked) with Nod to the boys hitting twice; for the nobody, Swings at you (6 minutes and a Wound) with Panics (always Bolts below half Composure), or Clam up at 8 minutes with his lie already told at the start.
- "Guilt has no way down (the chapel only removes cards)" → **removing a Dirty card at the chapel takes 1 Guilt off, once a loop** (December 7, 2026). Options not picked: no way down, with the low Guilt tier set wide enough for all three Flashbacks plus a few slips; redemptive acts as the way down (saving Crane −2 and a Dirty removal −1, each once a loop); taking the Guilt off the Flashback (30 minutes instead).
- "The Flashback's scene for each loop: open" → **seven scenes, the next unseen one each relive; once Nerve is at 6, 20 minutes and no Guilt** (December 7, 2026). Options not picked: three scenes, one per Nerve point (a walk-past once capped); seven scenes with +1 Guilt every relive, capped or not.
- "Whether the per-loop scaling also applies to the mini bosses and the final boss: open" → **the mini bosses get +10% a loop and no new moves; the final boss doesn't scale by loop** (December 7, 2026). Options not picked: everyone the same (+10% and new moves at loops 3 and 5); the mini bosses with both and the final boss unscaled; none of them scaling.
- "The later main-case places keep reserved rows for now; decide when they're built" → **one pin every 6 rows, each lane's pattern shifted by a roll of 0–5 rows each night** (Downtown's four together), and **the studio or pub rolling again** if it lands on one of their rows once they're built (December 7, 2026). Options not picked: keeping the fixed rows; the studio's rule (every 3–5 rows) for all six; fixed rows for the waterfront and precinct only, with the studio's rule for the rest; the studio or pub taking the row.
- "The layout is the same for the whole game" and "lanes split or merge at fixed points" → **the shape is rolled every night** (December 6, 2026): 40 rows; a 5-row split where Downtown splits off the Market (starting in rows 4–8); a 2-row swing bridge (starting in rows 9–14); 3 one-lane chokepoints a night. Spec in **Night map layout.md**. Options not picked: 28 or 36 rows; three lanes all night; a split with no bridge; a shape rolled once per game and kept every loop; a split and bridge rolled each night within ranges only.
- "Moreau's studio in the Hills every 4 rows, the pub on the Docks every 4 rows (offset by 2)" → **random rows each night, always face-up** (first in rows 1–3, then every 3–5 rows). The empty studio is a walk-through. Options not picked: fixed rows; fully random weights (possibly long gaps); every 3 rows; the empty studio working as a darkroom.
- "Flashback: draft 20 minutes and +1 Guilt; a random stop (7%)" → **20 minutes and +1 Guilt, on one of three one-lane chokepoints** (December 6, 2026), optional to relive. Options not picked: a random face-down pin; random but always face-up; fixed rows rotating lanes; a single one-lane bridge row; 30 minutes and +1 Guilt; 15 minutes and +2 Guilt; the other chokepoints as street fights (a toll).
- "Random stop weights: street fight 40%, pawn 7, diner 6, chapel 6, doctor 6, gym 7, darkroom 7, evidence 7, quiet booth 7, Flashback 7" → **street fight 45%**, pawn 7, diner 7, chapel 7, doctor 6, gym 7, darkroom 7, evidence 7, booth 7 (the Flashback moved to a chokepoint). Options not picked: 40% or 35% fights.
- "Chapel: remove a card and quietly lower Guilt (draft −1)" → **remove 1 card only.** Options not picked: Guilt −1 as well; a choice of one. (Since December 7, 2026, a **Dirty** card removed there takes 1 Guilt off, once a loop.)
- Doctor, gossip, tips and upgrades (decided December 6, 2026): **every Wound**; **Moreau's first two moves**; **both tips flip the next 3 rows**; **1 upgrade, or 2 for 10 more minutes**. Options not picked: up to 2 Wounds, or all Wounds or 1 other card; three moves, or two moves every turn; the booth showing Moreau's next place, or 5 rows; the informant also marking fights in 6 rows; 2 upgrades flat.
- "The pub's silver print: how often is open" → **10%.** Options not picked: 5%, 20%.
- "Street fight enemy odds (draft): dock thug 30, hired muscle 15, pickpocket 15, knife man 15, crooked cop 10, corner boys 15" → **odds by lane**, with **dock thug −10 and hired muscle +10 after 1:00** (December 6, 2026); the old odds stay for chokepoints. Options not picked: one set of odds everywhere; even odds; a softer or stronger lane bias; shifting with Heat, or with Heat and time; no shift at all.
- "New moves at loops 3 and 5: still to design" → **designed for the street enemies, the Deacon's men and Moreau, mixed by enemy** (see Loop 3 and loop 5 moves). Options not picked: every enemy's moves counter a player habit; plain bigger hits; softer loop 5 moves at 15% in the mix.
- Item effects (draft) → **decided:** coffee +1 Nerve on the first turn of the next 2 fights; the late edition flips the next 5 rows; the bandage removes 1 Wound, mid-fight too. Options not picked: coffee as +1 Nerve every turn of one fight, or +1 Nerve and a draw for 3 fights; the late edition flipping your whole lane; the bandage removing 2 Wounds.
- "Rarity: three tiers (newsprint, case-file, photo paper)" → **four tiers, with silver print on top** (December 6, 2026), holding Airtight case, Polygraph, Frame him and Round and round. Odds street 50 / 40 / 10 → **50 / 40 / 9 / 1**, interrogations 30 / 50 / 20 → **30 / 50 / 17 / 3**; the mini bosses' photo-paper guarantee → **a silver-print card**. Options not picked: a bottom tier for generated cards, or both; brand-new silver cards, or a mix; the names Front page and Glass plate; silver from mini bosses only, or shop only; no street odds, or the same 3%; silver on top of the photo card; silver sold at the pawn shop ($36), or nowhere at all.
- "Dirty is a card type" → **Dirty is a flag on top of a real type** (December 6, 2026). Dirty Strikes count toward chains; Bribe and Look the other way are Calm; Rough him up and Lean on him are Strike or Pressure; the Choirboy's Counter still ignores Dirty cards; Shaw checks Dirty first. Options not picked: a Cost-type column only, or no change; Dirty breaking chains; Bribe as Pressure, or typeless; always a Strike, or typeless, for Rough him up and Lean on him; Dirty Strikes setting off Counter.
- "Costs are only Nerve, in the rules text" → **time cost printed as a clock stamp**; Guilt stays hidden. Options not picked: an unnumbered Guilt mark; printing the Guilt number; time cost as a tooltip, or as card text.
- "Families are design labels" → **only Dirty and Echo are printed and read**; others kept for the other characters. Options not picked: printing all five; labels only.
- "3 Nerve per turn, always" → **max Nerve grows +1 a loop at most, kept across loops, up to 6, only from the Flashback stop** (December 6, 2026), with **costs 0–6** and **fixed heavy upgrades** on a few cards. Options not picked: a Nerve ramp each fight turn (Inscryption Act III), growth through the night, or both; growth that resets at dawn, or a random grant once a loop; mini boss rewards, gym training, a pawn-shop keepsake or a blessing at dusk as sources; Clean break (winning without Dirty cards), Abrams calling from death row, or Close call (winning near a knockout) as the new source; shifting every cost up, or capping at 4; choosing between a normal and a heavy upgrade; testing it in Prototype 1.
- "Enemies toughen only after 1:00 (and Shaw each loop)" → **every enemy and suspect gets +10% a loop and new moves at loops 3 and 5** (December 6, 2026). Options not picked: only one of the two.
- "Ideas from Inscryption (parked)" → **Gimmicks from other games** (December 6, 2026): all seven Inscryption ideas kept, plus the case board as the accusation, his old self cutting in (always drawn, even with a full hand), people remembering failure, print finishes, a blessing at dusk and bad habits at high Guilt. All drafts, after the planned work. Options not picked: notes on his hand (*Memento*), a time-slowing keepsake (*Majora's Mask*), spotting the forgery in the darkroom (*Papers, Please*); putting the picks straight into the decided rules.
- "Gameplay inside Concept v1.md" → moved to **Gameplay.md** (December 6, 2026). Options not picked: keeping everything in Concept v1.md; putting only new gameplay work here.
- "About 5 in-game minutes per fight turn (draft)" → **3 minutes per fight turn.** Options not picked: 5 minutes (a clean night only fits about 14 stops); no clock between turns.
- Knockout options not picked: no knockouts; a knockout at 45 minutes.
- "Opponents: thugs, hired muscle, a crooked cop, a getaway driver (a chase)" → **six regular types** (dock thug, hired muscle, pickpocket, knife man, crooked cop, corner boys). Not picked: the getaway driver (a chase) and the bouncer.
- Ambush options not picked: any regular enemy acting first; ambushes that play like chosen street fights.
- Toughening options not picked: a steady ramp every hour after midnight; no ramp (only Heat).
- Coyle options not picked: three waves, then Coyle alone; Coyle alone, calling backup below half Grit.
- Choirboy options not picked: Counter only; verses only.
- Shaw options not picked: reading your hand each turn; immunity to the first card of each type.
- Enemy move list options not picked: Prototype 1's hit sizes (Swing 8, Heavy swing 14) or lower ones (5 and 9); every enemy picking by odds, or every enemy on a fixed cycle; every Cut adding a Wound, or only the Lunge; no cap on Coyle's dockhands; Counter answering Dirty cards too; Shaw mirroring your card exactly, or learning only Strike and Calm cards; pairs of crooked cops instead of the Deacon's men.
- "Lie (blocks composure damage)" → **told lies stay up** until used up, and matching Evidence can tear them down later. Options not picked: a lie that blocks only during your next turn; a shield that only the shown-lie cancel can stop.
- Usual clue tag options not picked: a fourth **Proof** tag, or Means, for the Deacon; a random tag each game, or no lies at all, for the nobody.
- "Vivian's moves add hidden Guilt" → **Guilt stays in your hands** (double Guilt for Dirty cards against her; Regret). Options not picked: her moves adding Guilt directly; no Guilt link at all.
- Moreau options not picked: Sweating 2 for each lie cancelled; double bonus damage on cancelled lies.
- Whitcomb options not picked: an envelope that heals his Composure; no bribes at all.
- Deacon options not picked: two phases (the guards, then the talk); guards who step in only below half Composure; a third bodyguard at the chapel too from loop 3 (the phone call's "only two men go with him" would need rewording).
- Warned-suspect options not picked: +25% Composure with no spreading; opening with two told lies.
- "Memory cards: you start the next loop with them" → **memory cards join only their own fights.** Options not picked: in your deck all night (with or without burning a dead one to draw another); dirty catches making memories, or only tag-matched Evidence counting; one memory per suspect that grows, or a new one for every catch; memories as plain 1-Nerve Evidence, or firing on their own; clue memories as Evidence in every interrogation (against anyone, or only their own suspect); no Deduction for Kessler; the nobody's memory turning into plain Opportunity Evidence, or working on the new killer.
- Memory card detail options not picked: no Hold, or Hold that Fades by turn 3; clue memories as Openers, or drawn without Hold; memories counting as Evidence, with or without darkroom upgrades.
- "Cash from thugs' pockets, spent at shops" → **Cash and shops** numbers. Options not picked: Spire-sized dollars, or period-exact cents; $3 for each interrogation won, or $1 for each lie caught; mini bosses at $10; coffee at $1; middle prices (cards $4 / $6 / $12, keepsakes $15–20) or cheap ones (cards $3 / $4 / $8, keepsakes $10); cash for service stops ($3 each), or free only the first time each night; a Lift of $3, a third of your cash, or everything; a pub bet with a choice of risk, or a sure photo card for $15.
- Item and pub options not picked: every item at $5, or cheaper extras (late edition $2, bandage and cab fare $3, tips $3); keeping the pub's bet at $6 (a bargain), or $6 for a single photo card.
- Heat draft ("a visible meter"; "keep the Heat from street fights small, or interrogations late in the night get too hard"; "the Heat levels are still to set") → **Heat** numbers. Options not picked: a 0–5 or 0–20 scale; Heat only from street fights that run past 5 turns, or +1 for every fight including ambushes with +2 for a failed interrogation; a quiet booth that resets Heat to 0 (with −1 for $3 from the informant), or −5 with no informant payoffs; calmer bands (none until Heat 3), or odds that shift with no hard bands; 1% or 3% ambush odds per Heat point; Heat doing nothing besides ambushes, or toughening suspects (+2% Composure per point).
- High-Heat price options not picked: pocket items only; everything including the informant's payoff.
- "More keepsakes beyond the first three" → **12 keepsakes** (see Keepsakes). Options not picked: 1 for sale each visit, or a keepsake for every main-suspect interrogation won; random keepsakes from mini bosses, or none; the press pass, the .38 and the trench coat as keepsakes (moved out, to place elsewhere); the .38 working on mini bosses, or only against ambushes; no carry limit, or 3; prices by power ($20 / $30 / $40), or $5 more for each one bought that night; Rewind sparing the Wound, or working only in street fights.
- "Echoes as ghost copies (proposal)" → **decided**. Option not picked: the real card waiting in a next-turn slot. Hand limit options not picked: no limit, or 8 cards. The .38's price options not picked: $4 or $10.
- "Prototype 1 brief.md to bring in line" → **rewritten on December 6, 2026** (see the brief). Options not picked: only a 60-minute count with no clock, or one 90-minute pool for both fights; any loss ending the run; the brief's old 5-card reward, or the whole pool; no keepsakes, or switches for the watch and the notebook; Nerve and draw fixed at 3 and 5.
- Keepsake follow-up options not picked: the press pass and the trench coat as single-use items, or cutting all three left-out keepsakes; the lighter not taking a slot; no trade-in value, or a mini-boss drop waiting at the pawn shop until you have room.
- "Remembered schedules (proposal)" and "the suspects' actual schedules" → **Suspect schedules**. Options not picked: nothing shown on the map, or every schedule shown from the first loop; Vivian at the chapel first and the hotel bar after midnight, or at the Courier first; Moreau delivering prints to the jazz club, or at the chapel; Whitcomb at the pub on the Docks (a red herring), or at the hotel bar first; the Deacon at an evening service, or watching from his car on the waterfront; a nobody found only at the scene, or with a second chance at the pub; turning yourself in at the chapel, or from any phone booth; warned suspects going home, or staying put.
- Suspect move list options not picked: Composure about 25% higher or 20% lower; the full bonus, or no bonus, for tearing down a told lie; Whitcomb asking for a lawyer partway through, or a 5-turn clock; no healing, or 10, for Vivian; having to beat the Deacon's guards too; a nobody who can't bolt.
- "Starting deck: test deck only" → the real 12-card starting deck (4 Jab, 2 Lean in, 3 Keep cool, Matchbook, Déjà vu, Lean on him). Options not picked: 10 or 15 cards; an even or interrogation-heavy split; a tagless "Hunch" Evidence card; no Dirty card; no Echo card.
- "Draw 5 cards; Nerve refills to 3 (still a draft)" → decided: **3 Nerve, draw 5**, tuned again after Prototype 1 (and since December 6, 2026, max Nerve can grow to 6 across loops). Options not picked: 3 Nerve and draw 6; 4 Nerve and draw 5.
- "Gym: upgrade a Strike card; darkroom: upgrade an Evidence card" → **every card can be upgraded**: the gym for street-side cards, the darkroom for interrogation-side cards, "Both" cards at either, Dirty cards at the pawn shop for +1 Guilt. Options not picked: only Strike and Evidence cards upgrading; Dirty cards never upgrading.
- Reward card pool options not picked: a pool of about 30, 45 or 60 cards; plain rarity labels, or no rarity; any 3 from the whole pool, or one card guaranteed for each side; no cards from interrogations, or a card only for a win without Dirty cards; skipping a reward, with or without cash; echo replays costing a minute, or a cap on echoes per turn; Deductions as a Kessler family.
- "Rewards lean toward their source; how strongly is open" → 2 of the 3 from the source's side, 1 from anywhere. Options not picked: all 3 from the source's side; weighted odds only.
- Card pool building blocks, options not picked: an evidence room offering any card, or a side you pick first; a 25/25/25 or 25/30/20 split; about 8 or about 18 Dirty cards; Spire's rarity odds, or rares only from interrogations and mini bosses; Rattled and Off balance shared by both kinds of fight, or no statuses; Edge split into Muscle and Leverage, or no stacking buffs; echoed Dirty cards adding no Guilt.
- "Example cards (draft)" in Concept v1.md → moved into **Card pool.md** with the full list; "Nobody's watching" renamed **No witnesses** (card names can't have apostrophes).
- Card list review, options not picked: only Dazed and Sweating, or Flustered weakening only lies; a utility card type (Hunch); "minutes lost" counting only the opponent's moves, or also the clock between turns; only Strikes from your hand counting toward chains; a second Evidence card for each tag; Frame him banned on main-case suspects, or cut; keeping 11 rares; renaming Déjà vu.
- "Keepsake effects to design" → decided. Options not picked: lighter (+1 Nerve on turn 1; first Calm card doubled); pocket watch (first hit −5 minutes; win in 3 turns for +10 minutes; see the next two moves; Borrowed time once a night at 6:00; cheaper walking; cheaper cards in the last hour); notebook (reveal 2 hidden stops; an Evidence card drawn at the start of interrogations); no starting keepsake, or picking one each night.
- "Keepsake: an old partner's notebook" → renamed to a dead informant's notebook, since the old partner is alive and a suspect.
- "Night map structure: undecided" → branching paths with district lanes. Options not picked: a free city map; districts alone; a new layout per game or per night (later changed: the shape is now rolled every night); suspects staying in one place all night; everything visible, or only neighboring stops; flat walking time; street fights only as chosen stops; each row as a fixed time slot; always exactly four lanes.
- "Walking costs about 10 minutes per stop" → about 5 minutes down a lane, 20 or more across lanes (now exactly 5 and 20 per lane).
- "Cab fare skips the walking time to one far stop" → cab fare crosses to another lane with no walking time.
- "Evidence room: add, upgrade or remove a card" → the evidence room only adds new cards; upgrades and removals happen at the gym, darkroom, chapel and doctor.
- "About 15 stops, 15 minutes of walking" → about 18 stops, 10 minutes of walking (now about 5 down a lane, 20+ across).
- "Visible Guilt and a Confession card shown by Guilt" → Guilt is hidden; only card art, creeping red and dialogue hint at it.
