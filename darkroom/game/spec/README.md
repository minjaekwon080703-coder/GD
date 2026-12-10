# Spec notes for the build

The game follows the design docs in `../docs/` (Prototype 1 brief, Gameplay, Card pool, Look) **as updated later on December 6, 2026**. That update was pasted into the build chat before it reached the repo, so the parts that changed are written down here until the docs branch has them. If `../docs/` disagrees with this file, the newer one wins.

## What the update changed

- **Night map** (new doc, Night map layout.md): 40 rows; the shape is rolled every night from the seed.
  - Lanes left to right: Docks, Downtown, (Market), Hills. Own lane 5 min, 20 min per lane crossed, cab fare crosses for free.
  - The split: Downtown splits off the Market (random stops only) on a row rolled in 4–8, for 5 rows, then rejoins Downtown.
  - The swing bridge: Docks and Hills only (Downtown merges into the Docks; an open Market rejoins the Hills), starting on a row rolled in 9–14 after the split has ended, for 2 rows.
  - Chokepoints: 3 single one-lane rows a night, one in each band 3–8, 9–16, 17–24, never on a split or bridge row (reroll a band with no free row). Generation order: split, bridge, chokepoints.
  - Following a split, merge or chokepoint counts as your own lane (5 min, one ambush roll), so a chokepoint is a free lane change.
  - Chokepoints are face-up. One (random) is the Flashback; the other two draw a random stop, face-up.
  - Studio (Hills only) and pub (Docks only): face-up, first on a row rolled in 1–3, then one every 3–5 rows (each gap rolled) up to row 40, never on a chokepoint row. Outside Moreau's window the studio is an empty pin (5 min walk, nothing happens). The pub always works as a pub.
  - Reserved rows (random stops in the prototype; the studio or pub wins a clash; skipped if the lane is missing that row): waterfront Docks 3, 9, 15, 21, 27, 33, 39 · hotel bar Downtown 1, 7, 13, 19, 25, 31, 37 · Courier building Downtown 3, 9, 15, 21, 27, 33, 39 · jazz club Downtown 5, 11, 17, 23, 29, 35 · precinct Downtown 14, 20, 26, 32, 38 · chapel Hills 5, 11, 17, 23, 29, 35.
  - Random stop weights: street fight 45, pawn shop 7, diner 7, chapel 7, doctor 6, gym 7, darkroom 7, evidence room 7, quiet booth 7. The Flashback is no longer a random stop.
- **Street fight odds by lane** (dock thug / hired muscle / pickpocket / knife man / crooked cop / corner boys), before 1:00 → after 1:00 (dock thug −10, hired muscle +10):
  - Docks 40/20/10/10/5/15 → 30/30/10/10/5/15
  - Downtown 15/10/25/15/25/10 → 5/20/25/15/25/10
  - Market 15/10/30/15/15/15 → 5/20/30/15/15/15
  - Hills 20/10/15/25/5/25 → 10/20/15/25/5/25
  - Chokepoint 30/15/15/15/10/15 → 20/25/15/15/10/15
  - The pub's bar fight is always a dock thug. Ambushes go by Heat, not lane.
- **Loop 3 and loop 5 moves** (they join from that loop on):

  | Enemy | Loop 3 | Loop 5 |
  |---|---|---|
  | Dock thug | Bottle joins the mix (15%): 8 minutes and a Wound | Knows your hook: your first Strike each turn deals half damage |
  | Hired muscle | Shrug it off: half damage on his Wind up turns | Charge joins the cycle after Swing: 14 minutes, Calm stops only half |
  | Pickpocket | Quick hands: Lift takes $8 | Knows the alleys: cycle becomes Lift → Run |
  | Knife man | Open the old cut: Cut +2 minutes per Wound in your deck | Bleed: each Wound in your hand at the end of your turn costs 2 minutes |
  | Crooked cop | Write you up: Flash the badge is +2 Heat | Call it in: Call backup can happen twice a fight |
  | Corner boys | Another one: a fourth joins on turn 2 | Mouth off also makes one card in your next hand unplayable |
  | The Deacon's men | Hold him also adds a Wound | Message from the Deacon is +2 Heat |
  | Felix Moreau | Burn the negatives joins the mix (15%, a Stall): 8 minutes, Evidence costs 1 more next turn (his other odds shrink to fit) | He opens every interrogation with his first lie already told |

- **Stops:** the chapel removes 1 card and no longer lowers Guilt · the doctor removes every Wound · gym and darkroom: a second upgrade for 10 more minutes (20 in all) · both tips flip the next 3 rows · the pub's silver print replaces one of the three 10% of the time · the Flashback takes 20 minutes only if you relive it.
- **Items:** coffee +1 Nerve on the first turn of your next 2 fights · the late edition flips the next 5 rows · the bandage removes 1 Wound on the spot, mid-fight too. Coffee can also be drunk during a fight or an interrogation: +1 Nerve at once, that turn only (DRAFT, invented).
- **Dawn** also resets the map's shape (split, bridge, chokepoints, studio and pub rows). The remembered schedule follows the place, not the row.
- **Unchanged:** Nerve 3 and draw 5 with test panel switches 3/4 and 5/6.

## Look update (pasted the same day)

- **Card art:** the art window only, 352×248, as `card-<card id>.webp` in `../art/cards/` (22 so far: the starting deck and 16 newsprint street cards). The game builds the frame itself. Cards without art show the frame with an empty window and the name.
- **Silver print:** toned silver gelatin: mid-grey metallic stock (#535353 to #a3a3a3), a broad brushed-silver border with a raised mount line, dark type, a small blind stamp in the bottom corner; never lighter than light grey.
- **Clock stamp (time cost):** a round dark-ink stamp right of the Nerve stamp, four ticks, the minutes inside; a dashed ring when the minutes are paid next turn (Borrowed time). Never red.
- **Upgrades:** improved numbers are struck through with the new number stamped beside them, plus a "[+]" stamp by the name.
- **Nerve:** one match per point of max Nerve, up to six.

## The night and the stops (M3, M4): readings made up where the docs were silent

Every number is in `src/data/night.ts`, marked DRAFT where invented.

- Starting cash is $20 (decided, no longer a draft).
- A studio or pub row that lands on a chokepoint row moves up one row.
- You may walk to any lane on the next row, at 20 minutes per lane crossed (not only to a neighbour).
- A stop costs 10 minutes whether you use it or not (changed December 7, 2026: leaving a service stop unused also costs the 10).
- At the studio you choose: interrogate Moreau or walk on. An empty studio is walked straight through.
- When you arrive at a stop, the whole next row turns face-up.
- The evidence room uses the interrogation paper odds, and you must sign one card out before you can leave (changed December 7, 2026).
- Pawn shop: 3 cards, one each of newsprint, case-file and photo (no silver; changed December 7, 2026); one of each item, one tip and one free Dirty upgrade a visit.
- Coffee goes in a pocket and is drunk from the map.
- Ferry timetable: later crossings take 10 fewer minutes per walk (not per lane).
- The silver dollar adds a fourth card to fight rewards only.
- The pocket watch is used on your turn against the shown hit or Stall.
- The snub nose makes every enemy run.
- Starting cards can not be upgraded (from the card data), so a fresh deck has nothing for the gym.
- If the map runs out before 6:00 you wait for dawn.
- Dawn already carries the run to the next night (memories, Nerve from Flashbacks, where Moreau was seen). The full loop summary is M5.
- Stops with no photograph yet (pawn shop, doctor, gym, darkroom, quiet booth, Flashback) show the blank print with the name typed on it. The evidence room borrows the precinct print.

## The other suspects, 3:15 and the extra draw (added after M5)

The Prototype 1 brief leaves the mini bosses and the suspects other than Moreau out. They were added on request, from Gameplay.md.

- **3:15 and 6:00 are fixed events.** Both are counted down beside the clock. When 3:15 passes, wherever you are, the screen stops for a moment ("On the waterfront, Crane is dead"), the map darkens for the rest of the night, and the line is written in the log. The waterfront itself is not built, so nothing can be done about it yet.
- **Vivian Lark** (Composure 50): hotel bar until 1:00, chapel 1:30 to 3:30. Silence, Hard look, He was a good man, Composes herself, with The last one to know from loop 3. Dirty cards add double Guilt. Breaking her gives *Why I did it*.
- **Lyle Whitcomb** (Composure 45): the Courier until 2:00, the jazz club 2:30 to 5:00. His lawyer arrives after 7 turns (6 from loop 5). The envelope: playing it ends the interrogation as a win with $20 and +2 Guilt, but no clue, no memory and no card.
- **The Deacon** (Composure 70): the jazz club's back room until 4:00 (only once the Choirboy is down), the chapel 4:30 to 6:00. He sits with two bodyguards (Grit 30). Street cards go to the bodyguards, interrogation cards to him. A Sermon blocks 10 plus 5 per bodyguard standing. When he breaks the bodyguards fold. He gives *The negative*.
- **The Choirboy** (Grit 100): Jab 6 twice, Counter (5 minutes for each clean Strike), Hook 14, Verse (+2 on his punches). Beating him pays $15, one silver card and the Hymnal.
- **A failed interrogation** (clock, knockout or lawyer): Heat +3, that suspect is warned (+25%, one lie already told, moves to the next place on the schedule), and every other suspect has +10% Composure for the night.
- **Draw 1** (a button by the draw pile): once a turn, 1 Nerve, draw one more card.

Readings made up where the docs were silent:

- The extra draw costs 1 Nerve and works once a turn (DRAFT, invented).
- The Motive card is *Why I did it* and the Means card is *The negative* (both from the card pool). Whitcomb's card is named *When I did it* (name invented).
- Hotel bar, the Courier and the jazz club are downtown pins and the chapel a hills pin, one of each every 6 rows, always face-up. A row that clashes is rolled again.
- Questioning a suspect costs no stop minutes beyond the interrogation itself.
- The Choirboy can be fought at any hour the club is on your path, even after the Deacon has left.
- The Choirboy's one silver card has to be taken. The Hymnal is only given if a keepsake slot is free.
- An empty hotel bar or Courier is walked straight through, like an empty studio.
- Vivian, Whitcomb and the Deacon have no puppet yet: they borrow the dock heavy. Their rooms borrow the studio wall. The bodyguards use the Deacon's men puppets, and the Choirboy borrows the random tough (a mini boss puppet with stand-in moves) until his own is made.

Built since: Vivian's His last story makes Dirty cards cost 1 less Nerve on the next turn (loop 3); Whitcomb's Run it in the late edition (loop 3, 15% in his mix: +1 Heat unless he takes 10 Composure damage that turn); the Deacon's third bodyguard in the jazz club's back room (loop 3) and Absolution (loop 5: +10 Composure each time a bodyguard falls).

Not built: the waterfront, Crane, Coyle, the precinct, Shaw, the final accusation.

## Opponent puppets from the boards

`python3 scripts/rigs.py` lifts the puppets straight off the Design canvas boards in `../art/boards/` into `src/ui/rigs.ts` and `src/ui/rigs.css` (both generated). Run it again whenever a board changes. In the game now: hired muscle, pickpocket, knife man, crooked cop, the three corner boys, the Deacon's two men, the random tough. Each plays its own board moves (`BOARD_MOVE` in `src/ui/art.ts` says which board move goes with which enemy move). The random tough is shown at 0.37 instead of 0.44 so his hat clears the move slip.

Boards not used yet, because their fights are not built: Coyle's dockhands, the random nobody's two standing boards, Kessler's old self (both boards).

## The random nobody and the scene (added Dec 10)

- A new game picks one of five nobodies (drunk, dock gang, beat cop, sailor, cab driver: Puppet-random-nobody-table-1..5) into `run.nobody`; he stays the same every loop. Picked from the seed plus `/nobody`, so the rest of the night rolls as before.
- The waterfront is now a place: a Docks pin every 6 rows (3, 9, 15... plus the Docks shift), face-up. The pub rolls again rather than sit on its row.
- He is there only 3:15 to 3:45 (the scene). Questioning him is an interrogation (Composure 24, I was home all night, Clam up, Bolt, Shout for help from loop 3). Bolt: gone in 2 turns (1 from loop 5) unless broken; if he gets away it counts as a failed interrogation (Heat +3) and he is gone for the night. Breaking him gives a reward pick and, for an honest catch of his lie, the memory card Nobody home.
- Before 3:15 the waterfront offers WAIT FOR 3:15 (DRAFT, invented): the clock runs to 3:15 and he is there. After 3:45, or once he is caught or gone, the pier is empty.
- Not built: spotting him before 3:15 at a place that fits his kind, Shaw after the catch, Coyle, the warning that changes the killer.
