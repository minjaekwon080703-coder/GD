# Darkroom: card pool (draft)

Kessler's reward cards: 81 cards you can win or buy during a night, on top of the starting deck. Built on the decisions under **Reward card pool** in **Gameplay.md**. **Every card here is a draft:** cut, rename or retune any of them.

## Rules the cards use

### Combo rework (decided December 10, 2026)
17 cards were reworked in place (same names and art) so the things cards give have something that reads them. Numbers checked with the balance bot (game/tools/sim/cards.sim.ts); a night comes out about 8-12 minutes faster than with the old text.
- **Statuses pay off:** Hook, Body shot, Uppercut and Bar brawl read **Dazed / Winded**; Bright lamp, Cold stare and Press him read **Sweating**; Off the record reads **Flustered**. "For each turn of" a status means more stacks, more payoff.
- **Calm hits back:** Clinch and Off the record deal damage from your Calm; Steel nerves and Second wind turn Calm into Edge.
- **One of a kind:** Trench coat **develops while held** (+3 Calm a turn in hand), One two **counts as two Strikes**, Lights out gets cheaper with every 2 cards played, Cross examine hits once more per lie caught, Get mean makes your next card cost 1 less, Pay in blood grows once 30 minutes are lost.

### Card fields (decided December 6, 2026)
Taken from the Inscryption / Slay the Spire comparison: keep what a card **does**, where it **works**, what it **costs** and how **rare** it is in separate fields, so the pool can be sorted and read cleanly.

| Field | What it holds | Shown on the card |
|---|---|---|
| **Type** | What the card does: Strike, Pressure, Evidence, Calm, Echo, Habit (plus Memory, Wound and Doubt outside the pool) | The type line (Boston Traffic) |
| **Side** | Where it works: Street, Interrogation or Both (the section each card sits in below) | The card's edge: torn, cut, or half and half |
| **Dirty** | A flag, not a type. The number is the **hidden Guilt** it adds | Only the red stain. **Guilt is never printed** |
| **Tag** | An Evidence card's clue tag: Motive, Means, Opportunity, None or Any | The white clue stamp |
| **Cost** | Nerve | The cost stamp, top left |
| **Time cost** | Minutes you pay to play it | **A printed clock stamp** beside the Nerve cost |
| **Paper** | Rarity: newsprint, case-file, photo paper, silver print | The paper itself |

- **Dirty is a flag:** a Dirty card has a real type too. Cheap shot, Broken bottle, Boot to the ribs and Tire iron are **Strikes**, so they **count toward Strike chains** (Combination, Haymaker, Rhythm) and get Brass knuckles' bonus. Brass knuckles and No witnesses are Habits, Plant evidence is Evidence, and Bribe and Look the other way are Calm (they prevent no minutes, so Cool does nothing for them).
- **Strike or Pressure:** a card that hits in both fights (Rough him up, and Lean on him in the starting deck) counts as a **Strike in street fights and Pressure in interrogations**.
- **The Choirboy's Counter still ignores Dirty cards,** Dirty Strikes included, so a Dirty card still slips past him (see Gameplay.md).
- **Printed tribes:** only **Dirty** (the flag) and **Echo** (the type) are things other cards read (Bad company reads Dirty). The other families (Contradictions, One-two, Against the clock) stay design labels; printed tribes for them are kept for the other playable characters.
- **Time cost is printed, Guilt isn't:** Pay in blood and Borrowed time show their minutes as a clock stamp. No sleep tonight's 5 minutes a turn is an ongoing effect, so it stays in the rules text.

### Nerve and costs (decided December 6, 2026)
- **Nerve starts at 3 a turn and can grow to 6.** Kessler earns **at most +1 max Nerve per loop**, only from the **Flashback** stop, and it **stays across loops** like a memory card (cap +3). Details in Gameplay.md (Nerve growth). Prototype 1 keeps a flat 3.
- **Costs run 0–6.** Most cards stay at 0–2; a **finisher band at 4–6** is there for the loops when Kessler has more Nerve: Haymaker (5), Grudge, Breaking point and Airtight case (4, retuned with bigger numbers), plus four new finishers (Lights out, Last round, The whole story, Second wind).
- **Heavy upgrades:** a few cards' only upgrade **raises their Nerve cost** for a much bigger effect, marked **Heavy** in the Upgraded column: Uppercut, Clear the room, Press him and Brace (drafts). The cost stamp is restamped like any other upgraded number (see Look.md).

### Decided
- **5 cards drawn per turn; Nerve as above.** Calm resets every turn.
- **Where a card works is set per card, not by its type.** Most Calm cards work in both kinds of fight, but a few are street-only or interrogation-only.
- **Every reward card upgrades** (see the Upgraded column; memory cards never do): the gym upgrades street cards, the darkroom upgrades interrogation cards, "Both" cards go to either, and Dirty cards upgrade only at the pawn shop, for +1 hidden Guilt.
- **Keywords:**

  | Keyword | Effect | Spire equivalent |
  |---|---|---|
  | **Burn** | Once played, it's gone until the fight ends (the same word as the lighter's effect) | Exhaust |
  | **Hold** | Stays in your hand at the end of the turn | Retain |
  | **Opener** | Always in your first hand of a fight | Innate |
  | **Fades** | Burned if it's still in your hand at the end of the turn | Ethereal |

- **Kessler's buffs** (both last the fight):
  - **Edge:** +1 damage per point on every hit, to Grit or Composure.
  - **Cool:** +1 minute prevented per point on every Calm card.
- **Echoes:** an echoed card replays at the start of your next turn for free. Echoes of echoes stack, and endless combos are allowed. **An echoed Dirty card adds Guilt again.**
- **An echo is a ghost copy:** the original card goes to the discard pile (or Burns) as usual, and the echo replays without it, so a card is never in two places.
- **Echoed Strikes count toward next turn's Strike chain,** so Follow through feeds One-two.
- **Hand limit: 10 cards.** Anything drawn past 10 is skipped.
- **Tearing down told lies:** a lie the suspect has already told stays up as a shield (see Gameplay.md). Any card or keepsake that cancels a matching shown lie can instead **tear down a told lie with that tag, for half the bonus** (rounded down). Torn-down lies count as caught for every card that counts cancelled lies (Pattern, Caught you).
- **The suspect's usual clue tag** (Let him talk and Polygraph turn moves into lies with it): Vivian **Motive**, Moreau **Means**, Whitcomb **Opportunity**, the random nobody **Opportunity**. The Deacon has none: his lies cycle Motive → Means → Opportunity, so these cards use the next tag in his cycle.
- **Statuses:** a separate pair for each kind of fight.

  | Status | Fight | Effect | Spire equivalent |
  |---|---|---|---|
  | **Dazed** | Street | Takes 50% more Grit damage | Vulnerable |
  | **Winded** | Street | Their Swings cost you 25% fewer minutes | Weak |
  | **Sweating** | Interrogation | Takes 50% more Composure damage | Vulnerable |
  | **Flustered** | Interrogation | Their lies block 25% less, and their Stalls cost you 25% fewer minutes | Weak |

  - The number after a status is how many turns it lasts. It counts down after the opponent acts, and adding more adds turns.
- **Counters the cards read:**
  - **Strikes played this turn** (One-two; Dirty Strikes and echoed Strikes count).
  - **Minutes lost this fight** (Against the clock): every minute you lose in the fight, from hits, Stalls and your own costs (Pay in blood, Borrowed time, No sleep tonight), but not the clock ticking between turns.
  - **Lies cancelled this fight** (Contradictions; torn-down lies count too).
- **No utility card type:** draw and discard effects ride on cheap Calm cards (Take a breath, Shake it off, Wrong crowd) instead of a new type.

### Rewards (decided)
- Pick 1 of 3, no skipping. **2 of the 3 come from the source's side** ("Both" cards count for either side), and 1 can be anything.
- **Four papers:** newsprint (common), case-file (uncommon), photo paper (rare) and **silver print** (the top tier, hard to get).
- **Odds** (newsprint / case-file / photo paper / silver print): street fights **50 / 40 / 9 / 1**, interrogations **30 / 50 / 17 / 3**. If the rolled paper has no card left on that side, roll again (street fights only have Round and round at silver).
- **The mini bosses always offer one silver-print card** (in place of the photo-paper card they used to guarantee).
- **Silver print isn't sold in shops.** The pub's card game can sometimes pay out one (see Gameplay.md).
- **The evidence room** offers mostly interrogation cards, especially Evidence.

## Summary
| Side | Newsprint (common) | Case-file (uncommon) | Photo paper (rare) | Silver print (top) | Total |
|---|---|---|---|---|---|
| Street | 17 | 10 | 6 | 0 | **33** |
| Interrogation | 12 | 9 | 3 | 3 | **27** |
| Both | 7 | 9 | 4 | 1 | **21** |
| **Total** | **36** | **28** | **13** | **4** | **81** |

| Family | Cards | Mostly in |
|---|---|---|
| Contradictions | 15 | Interrogation |
| Dirty work | 13 (the 12 Dirty cards plus Bad company, a payoff) | All three sides |
| Echoes | 10 | Both |
| One-two | 9 | Street |
| Against the clock | 9 | Street and Both |
| Plain (basic damage, Calm, draw, Edge and Cool) | 25 | All three sides |

## Street cards (33)
The **Dirty** column is hidden Guilt (never printed). **Time cost** is printed as a clock stamp.

| # | Card | Paper | Type | Dirty | Cost | Time cost | Effect | Upgraded | Family |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Hook | Newsprint | Strike | | 1 | | 5 damage (9 if he's already Dazed). Dazed 1 | 7 damage (13 if Dazed). Dazed 2 | Plain |
| 2 | Body shot | Newsprint | Strike | | 1 | | 6 damage. If he's already Winded, draw 1. Winded 1 | 8 damage. Winded 2 | Plain |
| 3 | Uppercut | Newsprint | Strike | | 2 | | 14 damage. Costs 1 less for each turn of Dazed on him | **Heavy:** costs 3. 26 damage | Plain |
| 4 | Bar brawl | Newsprint | Strike | | 1 | | 5 damage to every enemy, +2 to each for every turn of Dazed on them | 7 damage | Plain |
| 5 | Chase him down | Newsprint | Strike | | 1 | | 7 damage. If the shown move is Run, cancel it | 10 damage | Plain |
| 6 | Slip the punch | Newsprint | Calm | | 1 | | Prevent 8 minutes. If the shown move is a Swing, Winded 1 | Prevent 11 | Plain |
| 7 | Clinch | Newsprint | Calm | | 1 | | Prevent 6 minutes. If the shown move is Run or Call backup, cancel it. Then deal damage equal to a third of your Calm | Prevent 9 | Plain |
| 8 | One two | Newsprint | Strike | | 1 | | 4 damage twice. Counts as two Strikes | 5 damage twice | One-two |
| 9 | Combination | Newsprint | Strike | | 1 | | 3 damage, +3 for each other Strike you've played this turn | +4 each | One-two |
| 10 | Double up | Newsprint | Strike | | 1 | | 4 damage. Add a Jab to your hand; it Fades | Add 2 Jabs | One-two |
| 11 | Flurry | Newsprint | Strike | | 0 | | 3 damage. If you've played 2 or more other Strikes this turn, draw 1 | 5 damage | One-two |
| 12 | Follow through | Newsprint | Strike | | 1 | | 5 damage. It echoes next turn | 7 damage | Echoes |
| 13 | Last call | Newsprint | Strike | | 1 | | 4 damage, +1 for every 5 minutes lost this fight | 6 damage, +1 per 5 | Against the clock |
| 14 | Pay in blood | Newsprint | Strike | | 0 | 6 | 12 damage (16 once you've lost 30 minutes this fight) | 16 damage (22 after 30 minutes) | Against the clock |
| 15 | Cheap shot | Newsprint | Strike | +1 | 0 | | 6 damage. Draw 1 | 9 damage | Dirty work |
| 16 | Broken bottle | Newsprint | Strike | +1 | 1 | | 12 damage. Dazed 2. Burn | 16 damage. Dazed 3 | Dirty work |
| 17 | Rhythm | Photo | Habit | | 1 | | The third Strike you play each turn deals double damage | Costs 0 | One-two |
| 18 | Guard up | Case-file | Habit | | 1 | | Whenever you play a Strike, prevent 2 minutes this turn | Prevent 3 | One-two |
| 19 | Pound away | Case-file | Strike | | X | | 6 damage, X times (X is the Nerve you spend) | 8 damage, X times | One-two |
| 20 | Clear the room | Case-file | Strike | | 2 | | 9 damage to every enemy. Dazed 1 to all | **Heavy:** costs 3. 16 to every enemy. Dazed 2 to all | Plain |
| 21 | Spite | Case-file | Strike | | 1 | | Hold. Damage equal to the minutes the opponent's last move tried to cost you (before Calm) | +5 damage | Against the clock |
| 22 | Grudge | Case-file | Strike | | 4 | | Hold. 22 damage. Costs 1 less for every 15 minutes lost this fight | 28 damage | Against the clock |
| 23 | Play possum | Case-file | Calm | | 2 | | Prevent 12 minutes. Next turn, your first Strike deals +10 | Prevent 15; +14 | Against the clock |
| 24 | Corner man | Case-file | Habit | | 1 | | At the start of each turn, prevent 3 minutes that turn | Prevent 4 | Plain |
| 25 | Brass knuckles | Case-file | Habit | +1 | 1 | | Your Strikes deal +3 damage | Costs 0 | Dirty work |
| 26 | Boot to the ribs | Case-file | Strike | +1 | 0 | | 8 damage, doubled if the opponent is Dazed | 11 damage | Dirty work |
| 27 | Killer instinct | Photo | Habit | | 2 | | Each Strike you play gives the next Strike this turn +2 damage (stacks) | Costs 1 | One-two |
| 28 | Haymaker | Photo | Strike | | 5 | | 45 damage. Costs 1 less for each Strike you've played this turn | 56 damage | One-two |
| 29 | Scar tissue | Photo | Habit | | 1 | | Wounds can be played for 0: they deal 8 damage, then Burn | 12 damage | Against the clock |
| 30 | Tire iron | Photo | Strike | +1 | 2 | | 24 damage. Dazed 2 | 32 damage | Dirty work |
| 31 | Trench coat | Newsprint | Calm | | 1 | | Hold. Prevent 6 minutes, +3 for each turn you've held it | Prevent 9 | Plain |
| 32 | Lights out | Case-file | Strike | | 4 | | 28 damage. Costs 1 less for every 2 cards you've played this turn | 36 damage | Plain |
| 33 | Last round | Photo | Strike | | 5 | | 20 damage to every enemy. Dazed 2 to all | 26 to every enemy | Plain |

## Interrogation cards (27)
No interrogation card has a time cost, so that column is left out here.

| # | Card | Paper | Type | Dirty | Tag | Cost | Effect | Upgraded | Family |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Cold stare | Newsprint | Pressure | | | 1 | 4 damage. Draw 1 (2 if he's Sweating) | 6 damage | Plain |
| 2 | Old photo | Newsprint | Evidence | | Means | 1 | 6 damage. If the shown move is a Means lie, cancel it and deal +10 | 8 damage; +12 | Contradictions |
| 3 | Hotel register | Newsprint | Evidence | | Opportunity | 1 | 6 damage. If the shown move is an Opportunity lie, cancel it and deal +10 | 8 damage; +12 | Contradictions |
| 4 | Love letter | Newsprint | Evidence | | Motive | 1 | 6 damage. If the shown move is a Motive lie, cancel it and deal +10 | 8 damage; +12 | Contradictions |
| 5 | Bright lamp | Newsprint | Pressure | | | 1 | 4 damage, +2 for each turn of Sweating on him. Sweating 1 | 6 damage. Sweating 2 | Plain |
| 6 | Press him | Newsprint | Pressure | | | 2 | 13 damage. Costs 1 less for each turn of Sweating on him | **Heavy:** costs 3. 24 damage | Plain |
| 7 | Read him | Newsprint | Pressure | | | 0 | See the suspect's move after the shown one. Draw 1 | Draw 2 | Contradictions |
| 8 | Spot the lie | Newsprint | Pressure | | | 1 | 5 damage, +5 if the shown move is a lie | 7 damage, +7 | Contradictions |
| 9 | Loose thread | Newsprint | Evidence | | None | 0 | 3 damage. If the shown move is a lie, draw an Evidence card with its tag from your draw pile | 5 damage | Contradictions |
| 10 | Let it sink in | Newsprint | Pressure | | | 1 | 4 damage. It echoes next turn | 6 damage | Echoes |
| 11 | Off the record | Newsprint | Calm | | | 1 | Prevent 7 minutes. If he's already Flustered, he loses Composure equal to half your Calm. Flustered 1 | Prevent 10. Flustered 2 | Plain |
| 12 | Threaten | Newsprint | Pressure | +1 | | 0 | 9 damage. Sweating 1 | 12 damage. Sweating 2 | Dirty work |
| 13 | Let him talk | Case-file | Pressure | | | 1 | The shown move becomes a lie with the suspect's usual clue tag | Also draw 1 | Contradictions |
| 14 | Plant evidence | Case-file | Evidence | +1 | Any | 1 | Cancel the shown lie, whatever its tag. 8 damage. Burn | Costs 0 | Dirty work |
| 15 | Pattern | Photo | Habit | | | 1 | Whenever you cancel a lie, draw 1 and gain 1 Nerve | Costs 0 | Contradictions |
| 16 | Caught you | Case-file | Pressure | | | 2 | 8 damage, +4 for each lie you've cancelled this fight | +6 each | Contradictions |
| 17 | Cross examine | Case-file | Pressure | | | 1 | 3 damage, 3 times, and once more for each lie you've cancelled this fight | 4 damage each | Plain |
| 18 | Bribe | Case-file | Calm | +1 | | 1 | The shown move doesn't happen. Fades. Burn | Costs 0 | Dirty work |
| 19 | Proof sheet | Case-file | Evidence | | Any | 2 | Cancel the shown lie, whatever its tag. 8 damage. Burn | 12 damage | Contradictions |
| 20 | Dossier | Case-file | Habit | | | 2 | At the start of each turn, draw an Evidence card from your draw pile (if there is one) | Opener | Contradictions |
| 21 | Say that again | Case-file | Echo | | | 1 | The next Evidence card you play this turn echoes next turn | Costs 0 | Echoes |
| 22 | Breaking point | Photo | Pressure | | | 4 | Damage equal to the Composure the suspect has already lost this fight, +10. Burn | Costs 3 | Plain |
| 23 | Airtight case | **Silver print** | Habit | | | 4 | Your Evidence cards cancel any lie, whatever its tag. Draw 2 Evidence cards from your draw pile | Costs 3 | Contradictions |
| 24 | Polygraph | **Silver print** | Habit | | | 2 | Every move the suspect shows is also a lie with their usual clue tag, so matching Evidence cancels it | Costs 1 | Contradictions |
| 25 | Frame him | **Silver print** | Pressure | +2 | | 2 | The suspect loses half their remaining Composure. Burn | Costs 1 | Dirty work |
| 26 | Press pass | Case-file | Pressure | | | 1 | 4 damage. See the suspect's next two moves after the shown one | Costs 0 | Contradictions |
| 27 | The whole story | Photo | Pressure | | | 5 | 25 damage. Every told lie loses its block (they don't count as caught) | 32 damage | Contradictions |

## Cards that work in both (21)
| # | Card | Paper | Type | Dirty | Cost | Time cost | Effect | Upgraded | Family |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Brace | Newsprint | Calm | | 1 | | Prevent 10 minutes | **Heavy:** costs 2. Prevent 22 | Plain |
| 2 | Shake it off | Newsprint | Calm | | 1 | | Prevent 5 minutes. Discard any number of cards, then draw that many | Prevent 8 | Plain |
| 3 | Take a breath | Newsprint | Calm | | 0 | | Prevent 3 minutes. Draw 1 | Draw 2 | Plain |
| 4 | Wrong crowd | Newsprint | Calm | | 1 | | Prevent 6 minutes. Burn a card in your hand that can't be played in this fight (a Wound or Doubt counts), then draw 2 | Prevent 9 | Plain |
| 5 | Old news | Newsprint | Echo | | 1 | | Prevent 5 minutes. At the start of next turn, replay the most expensive card you played this turn | Prevent 8 | Echoes |
| 6 | Borrowed time | Newsprint | Calm | | 0 | 4, next turn | Prevent 12 minutes now | Prevent 15 | Against the clock |
| 7 | Rough him up | Newsprint | Strike or Pressure | +1 | 1 | | 18 damage (Grit or Composure) | 24 damage | Dirty work |
| 8 | Twice told | Case-file | Echo | | 0 | | Replay the last card you played this turn. Burn | Also draw 1 | Echoes |
| 9 | Haunted | Photo | Habit | | 1 | | Whenever a card echoes, draw 1 | Costs 0 | Echoes |
| 10 | Memory lane | Case-file | Echo | | 1 | | Fades. At the start of next turn, replay the last card you played this turn twice | Costs 0 | Echoes |
| 11 | Nothing to lose | Case-file | Habit | | 1 | | Whenever a move costs you 10 or more minutes, gain 1 Edge | Costs 0 | Against the clock |
| 12 | No sleep tonight | Case-file | Habit | | 1 | | Opener. +1 Nerve every turn. At the end of each turn, lose 5 minutes | Lose 3 | Against the clock |
| 13 | No witnesses | Photo | Habit | +1 | 1 | | Dirty cards cost 0 this fight | Opener | Dirty work |
| 14 | Bad company | Case-file | Habit | | 1 | | Whenever you play a Dirty card, gain 1 Edge | Costs 0 | Dirty work |
| 15 | Look the other way | Case-file | Calm | +1 | 0 | | Fades. Gain 2 Nerve and draw 2 | Draw 3 | Dirty work |
| 16 | Steel nerves | Case-file | Habit | | 1 | | Gain 2 Cool. Whenever you play a Calm card, gain 1 Edge | Gain 3 Cool | Plain |
| 17 | Get mean | Case-file | Habit | | 1 | | Gain 2 Edge. Your next card this turn costs 1 less | Gain 3 | Plain |
| 18 | Same old song | Photo | Echo | | 1 | | Next turn, replay every 1-Nerve card you played this turn | Also 0-Nerve cards | Echoes |
| 19 | Second take | Photo | Habit | | 2 | | The first card you play each turn echoes next turn | Costs 1 | Echoes |
| 20 | Round and round | **Silver print** | Echo | | 2 | | Every card you play this turn echoes next turn. Burn | Costs 1 | Echoes |
| 21 | Second wind | Case-file | Calm | | 4 | | Prevent 15 minutes. Gain 2 Cool, then 1 Edge for every 5 Calm you have | Prevent 20 | Plain |

## Memory cards (not in the reward pool)
What Kessler carries from loop to loop. The rules are under **Memory cards** in **Gameplay.md**: they join only their own fights, and only honest catches make them. All printed on **bone paper**, the color of the past. Their type is **Memory**: no other card reads them (Airtight case, Dossier and Say that again skip them), and they **never upgrade**. Names and numbers are drafts.

### Lie memories (8)
0 Nerve, Opener, Hold and Burn (decided), so a memory waits in your hand until its lie shows up or gets told. A tear-down gives half the damage (6) by the usual rule.

| # | Card | From | Effect | Works in |
|---|---|---|---|---|
| M1 | Not so small | Moreau's Small lie (Means) | Opener. Hold. Cancel his Small lie, or tear it down once told. 12 damage. Burn | Moreau's interrogation |
| M2 | Alibi in pieces | Moreau's Fake alibi (Means) | Opener. Hold. Cancel his Fake alibi, or tear it down once told. 12 damage. Burn | Moreau's interrogation |
| M3 | Not a good man | Vivian's He was a good man (Motive) | Opener. Hold. Cancel her He was a good man, or tear it down once told. 12 damage. Burn | Vivian's interrogation |
| M4 | Too smooth | Whitcomb's Smooth lie (Opportunity) | Opener. Hold. Cancel his Smooth lie, or tear it down once told. 12 damage. Burn | Whitcomb's interrogation |
| M5 | Sermon on motive | The Deacon's Sermon (Motive) | Opener. Hold. Cancel his Motive Sermon, or tear it down once told. 12 damage. Burn | The Deacon's interrogation |
| M6 | Sermon on means | The Deacon's Sermon (Means) | Opener. Hold. Cancel his Means Sermon, or tear it down once told. 12 damage. Burn | The Deacon's interrogation |
| M7 | Sermon on opportunity | The Deacon's Sermon (Opportunity) | Opener. Hold. Cancel his Opportunity Sermon, or tear it down once told. 12 damage. Burn | The Deacon's interrogation |
| M8 | Nobody home | The nobody's I was home all night (Opportunity) | Opener. Hold. Cancel his I was home all night, or tear it down once told. 12 damage. Burn. Lost after a warning | The nobody's interrogation |

### Clue memories (3) and the Negative
Kessler's own Motive, Means and Opportunity. On the case board **all three are needed to accuse** (changed December 7, 2026, from 2 of 3; see Gameplay.md, Case board and accusing); as cards they work only in the final fight, against his denials in phase 1.

| # | Card | From | Effect (draft numbers) | Works in |
|---|---|---|---|---|
| C1 | Why I did it | Breaking Vivian (Motive) | Hold. Cancel or tear down one of his Motive denials. 15 damage. Burn | Final fight |
| C2 | How I did it | Breaking Moreau (Means) | Hold. Cancel or tear down one of his Means denials. 15 damage. Burn | Final fight |
| C3 | Where I was | Breaking Whitcomb (Opportunity) | Hold. Cancel or tear down one of his Opportunity denials. 15 damage. Burn | Final fight |
| — | **Accusation** | Playing C1, C2 and C3 in one turn | Kessler's one Deduction: a huge hit to his Composure in phase 1 (draft: **+40 damage**, sized once the final fight has numbers) | Final fight |
| — | The Negative | Taken from the Deacon (instead of burning it) | A huge card; its numbers are set with the final fight | Final fight |

- **Clue memories are drawn normally (not Openers) and Hold** (decided), so you can collect all three for the Accusation, or spend one early on a denial. Each one Burns, so spending one gives up the Accusation that fight.

## Notes
- **Reviewed (decided):** the four statuses as drafted; no utility type; the minutes-lost counter; echoed Strikes counting toward chains; 6 Evidence cards are enough (memory cards add more); **Frame him stays as drafted**; and **Pattern, Haunted, Rhythm and No witnesses moved up to photo paper**. Rows keep their numbers, so a rarer card can sit among case-file rows.
- **Silver print (decided December 6, 2026):** a fourth, top tier. The four cards flagged as built to break fights moved up into it: **Airtight case, Polygraph, Frame him and Round and round**. That left 11 photo-paper cards (13 once the new finishers were added).
- **Card fields split (decided December 6, 2026):** after comparing Inscryption and Slay the Spire, Type now holds only what a card does; Dirty, Tag and Time cost are their own fields (see Card fields). The Dirty cards' types: Cheap shot, Broken bottle, Boot to the ribs, Tire iron (Strike); Brass knuckles, No witnesses (Habit); Threaten, Frame him (Pressure); Plant evidence (Evidence, tag Any); Bribe, Look the other way (Calm); Rough him up (Strike or Pressure).
- **Card names use only letters, digits and spaces,** because card names are set in 28 Days Later. That's why the example "Nobody's watching" became **No witnesses**, Twice-told lost its hyphen, and the card is "One two" while the family stays One-two. The starting deck's **Déjà vu keeps its accents if the font has é and à; otherwise it's printed "Deja vu"** (decided).
- **Names avoid words the game already uses:** Case file became **Dossier** (case-file paper is a rarity), Bad habits became **Bad company** (Habit is a card type), and no card says Heat. Rope-a-dope, a 1970s term, became **Play possum**. **Contact sheet became Proof sheet** (decided December 7, 2026), since the collection screen is now called Contact sheets; a proof sheet is the same darkroom print. Its art export is still named `card-contact-sheet.webp` until it's re-exported as `card-proof-sheet.webp`.
- **From earlier drafts:** all five cards in Prototype 1's draft reward pool are here (Uppercut, Old photo, Cold stare, Brace, Twice told). Twice told now Burns, so it can't loop on its own. The eight example cards are all kept, with Nobody's watching renamed No witnesses.
- **Moved over from the keepsake ideas (December 6):** **Trench coat** (Street 31) and **Press pass** (Interrogation 26), drafted here as cards when they were left out of the keepsakes. Hold on the trench coat lets you keep it for a big hit; the press pass is a stronger, pricier Read him.
- **Evidence in the pool:** 6 cards (Old photo, Hotel register, Love letter, Loose thread, Proof sheet, Plant evidence). Memory cards add more against their own suspects (see Memory cards).
- **Memory card names** keep to letters, digits and spaces too. The three clue memories are in Kessler's own voice (Why I did it, How I did it, Where I was), since they're his own Motive, Means and Opportunity.
- **Built to break fights (watch in playtests):** the four silver prints (Frame him, Polygraph, Airtight case, Round and round), Breaking point late in a long fight, and No witnesses with Look the other way (a free Dirty turn).
- **Nerve growth and the finisher band (decided December 6, 2026):** Haymaker 3 → 5 (30 → 45 damage), Grudge 3 → 4 (16 → 22), Breaking point 3 → 4 (+10 damage), Airtight case 3 → 4 (also draws 2 Evidence). New finishers, all drafts: **Lights out** and **Last round** (street), **The whole story** (interrogation), **Second wind** (both). Heavy upgrades (drafts): Uppercut, Clear the room, Press him, Brace. The pool grows to 81.
- **Watch in playtests:** with only 3 Nerve in early loops, 4–6 cost cards are hard to play (Haymaker and Grudge discount themselves; the others don't). Early-loop rewards could feel dead if they offer too many finishers.
- **Watch in playtests:** Dirty Strikes now feed Strike chains, so a One-two deck gets stronger by going dirty. That's the temptation on purpose; check that clean One-two decks still keep up.

## Open
- **More cards that work in both fights as Strike or Pressure** (like Rough him up): idea to add some, not drafted yet.
- **Rarity split:** keep 36 / 28 / 13 / 4 for Prototype 1, and rebalance after playtests if rewards feel flat.

## New cards from other deck builders (December 22, 2026)

23 cards added for Kessler (code: `SPIRE` in game/src/data/cards.ts). Upgraded numbers in brackets.

### Street fights only

| Card | Nerve | Effect | Inspired by |
|---|---|---|---|
| Every punch I know | 1 | 5 damage, +1 (2) for every other Strike in your deck | Perfected Strike |
| Smash the glass | 1 | 3 (4) damage. Adds 2 (3) Shards to your hand: 0 Nerve, 4 damage, gone after use | Blade Dance and its Shivs |
| Empty his pockets | 2 | 15 (20) damage. If it beats him, you get $10 | Hand of Greed |

### Interrogations only

| Card | Nerve | Effect | Inspired by |
|---|---|---|---|
| Needle him | 0 | 3 (4) damage. Every Needle him deals +2 (3) for the rest of the fight | Claw |
| Raw nerve | 1 | Cracking 3 (5). Then damage equal to his Cracking, straight past lies | Bane and the poison cards |

### Both kinds of fight

| Card | Nerve | Effect | Inspired by |
|---|---|---|---|
| Bad temper | 0 | 5 (7) damage. Puts a copy of itself in your discard pile (copies are gone after the fight) | Anger |
| Slow leak | 1 | Cracking 4 (6) | Deadly Poison |
| Take it on the chin | 1 | Prevents 15 (20) minutes. Adds 2 Wounds to your hand, gone after the fight | Power Through |
| Sore spot | 1 | 6 (8) damage. This card deals +4 (6) for the rest of the fight | Rampage |
| Notches | 1 | 9 (12) damage, Burn. If it beats him, it deals +4 (6) for the rest of the night | Ritual Dagger |
| Full house | 1 | 3 damage, +4 (5) for each card in your hand that you hold two or more of | Our own: pays off copies |
| Twist the knife | 1 | Doubles his Cracking. Burn (upgraded: no longer Burns) | Catalyst |
| Poison pen | 1 | Habit: Cracking 2 (3) on every opponent each turn | Noxious Fumes |
| Ashtray | 1 | Habit: whenever a card Burns on your turn, prevent 3 (4) minutes | Feel No Pain |
| Used to it | 1 (0) | Habit: drawing a card that can never be played, like a Wound, draws 1 more | Evolve |
| Small favor | 1 (0) | A random card in your hand costs 0 for the rest of the fight. Burn | Madness |
| Burn after reading | 2 (1) | Habit: whenever a card Burns on your turn, draw 1 | Dark Embrace |
| Burn the file | 2 | Burns the rest of your hand. 6 (8) damage for each. Burn | Fiend Fire |
| Midnight oil | 0 | Costs 6 minutes. Gain 2 Nerve, draw 2 (3). Burn | Offering |
| Last page | 0 | Only when your draw pile is empty: 28 (36) damage to every opponent | Grand Finale |
| Keep moving | 2 (1) | Habit: every card you play prevents 1 minute | After Image |
| Dripping tap | 2 (1) | Habit: every card you play deals 1 damage to every opponent | A Thousand Cuts |
| Short fuse | 2 | Habit: gain 1 (2) Edge at the start of each turn | Demon Form |

**Retired from rewards** (still real cards): Press pass, Say that again, Last call, Last round, Corner man, Memory lane, Same old song.
