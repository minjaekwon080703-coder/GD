# Darkroom: Prototype 1 brief (one full loop)

Part of **Darkroom**, the time-loop noir deckbuilder (design in **Concept v1.md**, **Gameplay.md**, **Card pool.md**, **Look.md** and **Night map layout.md**). Hobby project, built in **Claude Code**. **Rewritten on December 6, 2026: Prototype 1 is now one full loop** (a whole night, 10:00 pm to 6:00 am, then dawn and the next loop), replacing the two-fight version. **Updated later on December 6, 2026** with the gameplay gaps settled (the night map, the Flashback, the stop effects, enemy odds by lane, the loop 3 and loop 5 moves, the items) and the card art. **Updated December 7, 2026:** interrogations are now **first person** (see Art), and the title menu gains **Contact sheets** (a stub here).

## Goal
Find out whether **a whole night** is fun: the card fights, the route on the night map against the clock, the stops between fights, Heat, cash, and dawn resetting the night while some things carry over.

## Scope
- **In:** the night map (three lanes plus the split, the bridge and chokepoints; walking time; cab fare), **street fights and ambushes** (the six regular enemy types and the Deacon's men), **interrogations of Felix Moreau** on his schedule, Heat, cash, the reward pool, keepsakes, items, and these stops: **pub, chapel, doctor's back room, boxing gym, darkroom, Flashback, evidence room, quiet booth, pawn shop, all-night diner**. At **6:00 am** the night ends and **the next loop starts**.
- **Out (later):**
  - **The mini bosses** (Iron Mike Coyle, the Choirboy), **Mickey Shaw**, and **the main suspects other than Moreau** (Vivian, Whitcomb, the Deacon, the random nobody): not designed as puppets yet. So no Crane at 3:15, no precinct, no case board accusation.
  - **All dialogue and story:** no voice calls, no phone booth, no witness events, no Kessler narration. Stops and fights are pure play.
  - The final fight, accusing, and all nine endings.
  - The picked gimmicks (Gameplay.md, Drafts).
  - **The contact sheets** (the card and enemy collection, designed in Contact sheets.md): a menu stub only.
- **Reading of the scope (your call to change):** Moreau stays in because he's the one suspect with a finished puppet and an interrogation board; without him the loop would carry nothing over. If you want street fights only, cut him and the memory cards.

## The night
- **Clock:** 10:00 pm to 6:00 am (480 minutes). Always on screen. **6:00 ends the night wherever you are**, mid-fight included.
- **Walking:** **5 minutes** to the next row in your own lane (following a split, merge or chokepoint counts as your own lane), **20 minutes per lane crossed**. A **cab fare** item crosses lanes with no walking time.
- **Service stops** (pub, chapel, doctor, gym, darkroom, evidence room, quiet booth, pawn shop, diner) take **10 minutes**. The **Flashback** takes **20 minutes** if you relive it, nothing extra if you walk past.
- **Fights:** **3 minutes per fight turn** on the clock, plus every minute you lose. A fight's **knockout count is 60 minutes** lost (hits, Stalls, your own costs; not the 3-minute ticks). Knocked out in a street fight: no reward, and **you wake up 30 minutes later** in the same spot. Knocked out in an interrogation: **Moreau walks** (a failed interrogation).
- **After 1:00 am,** street enemies are the tougher versions (more Grit and an extra move; see Gameplay.md, Street enemy move lists), and the enemy odds shift (see Fights).

## Night map
**The full spec is in Night map layout.md** (shape rules, stop rules, weights, enemy odds by lane and the row table). In short:
- **Branching, forward only, like Slay the Spire:** **40 rows**, bottom to top. From a stop you can move to the next row in your lane or a neighboring lane.
- **The shape is rolled every night from the seed:** three lanes (**Docks, Downtown, Hills**), a **split** where Downtown splits off the **Market** for 5 rows (starting in rows 4–8), a **swing bridge** where only the Docks and the Hills are open for 2 rows (starting in rows 9–14), and **3 one-lane chokepoints** (one in each of rows 3–8, 9–16, 17–24).
- **Chokepoints** are face-up. **One is the Flashback**; the other two draw a random stop, face-up (later: the main story events).
- **Moreau's photo studio** (Hills) and **the pub** (Docks) are face-up, on **random rows each night**: the first in rows 1–3, then one every 3–5 rows. Outside his window the studio is an empty pin.
- **Reserved rows** for later places (waterfront, hotel bar, Courier building, jazz club, precinct, a fixed chapel) are in the data file, but **draw random stops in this prototype**.
- **Random stops are face-down pins** until you're on a stop next to them (or a tip or the late edition flips them). Weights: **street fight 45%**, pawn shop 7%, diner 7%, chapel 7%, doctor 6%, gym 7%, darkroom 7%, evidence room 7%, quiet booth 7%.
- **Ambushes:** each walk between stops rolls **2% per Heat point**; **a lane crossing rolls twice**. Ambushers depend on Heat and **act first** (Gameplay.md, Who ambushes you).

## Moreau
- **Schedule (the same every loop):** his photo studio (Hills) **10:00 pm–1:00 am**, the **pub** (Docks) **1:30–3:00 am**, the studio again **3:45–6:00 am**. Between places he can't be found.
- **His interrogation:** Composure 36 and his move list as in **Gameplay.md (Suspect move lists)**, including **cracks after 3 caught lies**, told lies that stay up, tearing down, Ask for a lawyer, and his **loop 3 and loop 5 moves**.
- **Win:** pick 1 of 3 cards at the interrogation odds, and **every lie you caught honestly becomes a memory card** (his two: Not so small, Alibi in pieces) if you don't have it yet. **Breaking him also earns the Means clue memory** (How I did it), kept for later (it does nothing in this prototype except show on the loop summary).
- **Fail** (knockout or the lawyer): +3 Heat, he's **warned**: he leaves for his next place at once (or goes home if it was his last), with +25% Composure and a lie already told. Lies you exposed still become memories.
- **Once broken, he's done for the night** (his pins show it).
- **At the pub while he's there,** the pub stop offers interrogating him as a fourth choice (instead of gossip, the card game or a bar fight).

## Fights
- **Card rules:** everything in **Gameplay.md** and **Card pool.md** (keywords Burn, Hold, Opener, Fades; Edge and Cool; statuses; echoes as ghost copies; hand limit 10; Dirty as a flag with real types; hidden Guilt; Wounds; mixed deck with cards greyed out where they don't work; told lies; tearing down).
- **Nerve 3 and draw 5** (the test panel switches 3/4 and 5/6). **Max Nerve +1 from the Flashback**, once per loop, kept across loops, up to 6.
- **Card costs and numbers are Card pool.md's current ones** (Haymaker at 5 Nerve and 45 damage, and so on).
- **Starting deck:** the 12 cards in Gameplay.md. **Starting keepsake:** the lighter.
- **Street fights:** the enemy group is rolled **by lane** (odds in % for dock thug / hired muscle / pickpocket / knife man / crooked cop / corner boys): Docks 40 / 20 / 10 / 10 / 5 / 15, Downtown 15 / 10 / 25 / 15 / 25 / 10, Market 15 / 10 / 30 / 15 / 15 / 15, Hills 20 / 10 / 15 / 25 / 5 / 25, chokepoints 30 / 15 / 15 / 15 / 10 / 15. **After 1:00, dock thug −10 and hired muscle +10** everywhere. Their numbers are in Gameplay.md (Street enemy move lists).
- **Loop 3 and loop 5 moves** for every street enemy, the Deacon's men and Moreau are in Gameplay.md (Loop 3 and loop 5 moves). They join from those loops on.
- **Multiple enemies** (corner boys, the cop's backup, the Deacon's men): the player picks a target; cards that hit every enemy do.

## Rewards, cash, Heat, shops
All numbers are in **Gameplay.md**: Reward card pool, Cash and shops, Heat, Stops. In short:
- **Rewards:** pick 1 of 3, no skipping; 2 from the source's side, 1 from anywhere; paper odds street 50 / 40 / 9 / 1, interrogation 30 / 50 / 17 / 3; reroll a paper with nothing left on that side. Use the **whole 81-card pool**.
- **Cash:** $2–5 per street fight, $5 for the pub's bar fight. Interrogations pay no cash.
- **Heat** (0–10): +1 per street fight you choose, +0 ambush, +3 failed interrogation, +1 Flash the badge, +1 Message from the Deacon. Quiet booth −3 (a tip at Heat 0: flips the face-down pins in the next 3 rows), paying off the informant −2 for $6. At Heat 7+, shop prices +$2 (not the payoff).
- **Pawn shop:** 2 keepsakes for sale ($30, $15 off if you trade one in; carry up to 4), cards ($6 / $9 / $18 by paper; never silver), the items, a tip ($4: flips the face-down pins in the next 3 rows), paying off the informant, and **upgrading a Dirty card for +1 hidden Guilt**.
- **Diner:** coffee ($5).
- **Pub** (pick one): **gossip** (free: the next time you face Moreau, his first two moves are shown, not just one), **the card game** (bet $9: 50% to pick 1 of 3 photo-paper cards; **a silver print replaces one of the three 10% of the time**), or **a bar fight** (a street fight against a dock thug, $5 if you win, +1 Heat).
- **Chapel:** remove 1 card from your deck. (It no longer lowers Guilt.)
- **Doctor's back room:** remove every Wound.
- **Gym:** upgrade 1 card that works in street fights. **Darkroom:** upgrade 1 card that works in interrogations. **At either, you can stay 10 more minutes (20 in all) to upgrade a second card.** "Both" cards at either. Dirty cards only at the pawn shop.
- **Evidence room:** pick 1 of 3 cards, at least 2 of them interrogation cards and at least 1 Evidence.
- **Flashback** (on a chokepoint): relive it for **+1 max Nerve** (once per loop, kept across loops, max 6), for **20 minutes and +1 hidden Guilt**; or walk past. Once taken that loop, it does nothing.
- **Keepsakes in this prototype:** the 10 not tied to mini bosses (Gameplay.md, Keepsakes): the lighter, pocket watch, notebook, hip flask, cigarette case, old badge, lucky silver dollar, ferry timetable, rosary, the clipping. (Cargo hook and hymnal come later with the mini bosses.)
- **Items** (3 pocket slots): **coffee** (+1 Nerve on the first turn of your next 2 fights), **cab fare** (cross to another lane with no walking time), **the late edition** (flip the face-down pins in the next 5 rows), **bandage** (remove 1 Wound card on the spot, mid-fight too), **snub-nose .38** (Gameplay.md, Items).

## Dawn and the next loop
- **At 6:00 am** the night ends: a **loop summary** screen (stops visited, fights won and lost, Moreau's result, cash earned, Heat at the end, cards added, memories earned; Guilt only with the developer toggle), then **the next loop starts at 10:00 pm**.
- **Resets:** the clock, Heat, cash, items, keepsakes (back to the lighter), Wounds, the deck (back to the starting deck), **the map's shape** (split, bridge, chokepoints, the studio and pub rows), random stops, Moreau's warning.
- **Stays:** the map's rules and reserved rows, **memory cards** (they join only Moreau's interrogations: shuffled in at the start, gone after), **max Nerve from Flashbacks**, the **remembered schedule** (once you've seen Moreau at a place, its pins show his window in later loops), the loop count, and **hidden Guilt** (it carries over; endings aren't in yet, so it only shows on the developer toggle and in the darkening card art if built).
- **Enemies and Moreau get +10% Grit and Composure each loop** after the first, and **new moves at loops 3 and 5** (Gameplay.md).
- **No limit on loops** in this prototype; show the loop number.

## Art: real where it exists
The finished mockups and every image they use are in **`darkroom/art/`** (see its README). Use them as the look, and placeholder boxes and text everywhere else.
- **Puppets:** Kessler (`Kessler-mix`), the dock heavy (`Puppet-dock-heavy`) and Felix Moreau (`Puppet-moreau`), with their idle and move animations. The puppet scripts and rig data are in `darkroom/puppets/`.
  - **The other street enemies have no puppet yet:** use the dock heavy for the dock thug and the dockhand-like types, and a labeled placeholder silhouette for the rest.
  - **Moreau's first-person puppet isn't built yet:** interrogations need him **front-facing, waist up, behind the table** (Look.md, Interrogation screen: first person). Until that puppet exists, use a labeled placeholder there. `Puppet-moreau` is side-on.
- **Fight screen:** `Fight-street` for street fights (clock as health with the red next-hit stamp, Calm wedge, matches for Nerve, envelope draw pile, spike discards, notebook log, keepsakes on a thread, pocket strip, Grit strip). Make Grit and Composure count down (the mockups don't yet).
  - **Interrogations are first person** (decided December 7, 2026; **Look.md, Interrogation screen: first person**): Kessler's view across a table, the suspect waist up opposite, a low lamp keeping the suspect's eyes dark, **Kessler's hands holding the cards fanned like a poker hand**, a played card **laid face up on the table and slid toward the suspect** (swept onto the spike at the end of the turn), the clock on the wall behind the suspect, the shown move as a slip on the table, told lies as red bubbles beside him, and the Nerve matches and notebook on Kessler's side. **`Fight-interrogation` is the old side-view board:** lift its pieces (lie bubbles, Composure strip, the photo studio) but not its layout. Kessler's hands holding cards have no art yet: placeholder.
- **Night map:** `Night-map` (cork board, torn map lanes, pinned prints, red string to the next stops, white thread for the road walked, fedora on the current stop, undeveloped prints for hidden stops, clock and loop number, the police notice for Heat, cab stubs). The split, the bridge and the chokepoints are new: draw them as torn map lanes joining and parting, with placeholder labels.
- **Cards:** the frame is built by the game from `Cards-template` (paper by rarity, edge by side, cost stamp, keyword stamps, restamped upgrade numbers, the Dirty stain spreading with Guilt) and `Cards-silver-clock` (the **silver-print paper** and the **time-cost clock stamp**, now designed). **Card art:** the **22 finished art windows** are in **`darkroom/art/cards/`** as `card-<name>.webp` (352×248, the photo window only; the starting deck and 16 street cards, see `Cards-art`). Every other card uses the frame with an empty photo window and its name.
- **Title screen:** `Main` (New night starts the loop; the other menu items can be stubs). The menu now reads New night · Continue · Case board · **Contact sheets** · Endings · Settings; the board still shows the old five.
- **Fonts:** Top Secret is in `darkroom/art/fonts/`. Boston Traffic and 28 Days Later aren't in the repo (no license file); the designer adds them locally under the names in the art README. Courier Prime from Google Fonts. Fall back to a monospace font if a file is missing.
- **Look rules:** Look.md (black base, red only for corruption, white only for clues and the white thread, no character's eyes ever shown, light-grey UI highlights, one font per kind of text).

## Test panel (developer)
- **Show Guilt** (a toggle), **Nerve 3 or 4**, **draw 5 or 6**, **seed** (the night's shape and all rolls), **jump the clock** (+30 minutes), **add cash**, **set Heat**, **skip to dawn**. Buttons only, never a dropdown.

## Build notes
- Keep every card, enemy, stop, keepsake, item and the map rules as **data** (Night map layout.md is written for that), so numbers can be tuned without code changes.
- A short **turn log** in fights and a **night log** (where you walked, what each stop did, the odds rolls, and the night's rolled shape).
- **No native dropdown menus anywhere.** Don't put the designer's name in the game or the code.
- **Plan first and ask before big choices.**
- **Rule calls carried over** (easy to change): told lies are used up oldest first; Déjà vu skips itself; echoes replay after the draw.

## What to judge after playing
1. Is a whole night fun, or does it drag in the middle?
2. Does the clock make routing tense (reaching Moreau in time, the studio vs the pub), or just stressful?
3. How many stops fit in a night (target about 18 clean, 14 rough)? Do fights average about 5 turns and about 9 minutes lost?
4. Do Heat and ambushes feel fair? Does a hot night spiral?
5. Are cash and shops worth the walk? Do you get about one big buy a night?
6. Does the deck drift street-heavy, and do interrogations with Moreau feel thin?
7. Does dawn feel like progress (memories, Flashback Nerve, remembered schedule) or like losing everything?
8. Do 3 Nerve and 5 cards feel right, or better with 4 Nerve or 6 cards?
9. Is the 60-minute knockout ever close?
10. Do the Dirty cards tempt you, and does hidden Guilt read through the art?
11. Does a new map shape every night keep routes fresh, or make it hard to plan from loop to loop? Do the chokepoints and the bridge feel like squeezes worth planning around?
12. With 45% street fights and the lane odds, do lanes feel different?
13. Does the first-person interrogation feel different enough from the side-view street fight, in a good way?

## Changes from the previous version (two fights)
- **Scope:** one street fight + reward + one Moreau interrogation → **one full loop**: the night map, every regular street enemy and ambushes, Moreau on his schedule, ten kinds of service stop, cash, Heat, keepsakes, items, Flashback Nerve, and dawn into the next loop.
- **Cards:** the 13-card reward slice → **the whole 81-card pool** at Card pool.md's current numbers (Haymaker 5 Nerve, 45 damage).
- **Art:** placeholder boxes → **the real art where it exists** (`darkroom/art/`), now including 22 card art windows and the silver-print and clock-stamp designs.
- **Out, as before:** dialogue and story; and now explicitly the mini bosses, Shaw and the main suspects other than Moreau.
- **Later on December 6, 2026:** 28 rows and a fixed layout → **40 rows with a shape rolled every night** (Night map layout.md); the studio and pub every 4 rows → **random rows, always face-up**; the Flashback as a 7% random stop → **one of three chokepoints**; street fights 40% → **45%**, with **enemy odds by lane**; the chapel no longer lowers Guilt; a second upgrade for 10 more minutes at the gym and darkroom; the pub's silver print at 10%; the loop 3 and loop 5 moves and the item effects settled.
- **December 7, 2026:** the side-view interrogation → **first person across a table** (Look.md); **Contact sheets** added to the title menu as a stub.
