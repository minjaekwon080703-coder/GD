# Darkroom: Prototype 1 brief (one street fight + one interrogation)

Part of **Darkroom**, the time-loop noir deckbuilder (design in **Concept v1.md**, **Gameplay.md** and **Card pool.md**). Hobby project, built in **Claude Code** in its own project folder. **Rewritten on December 6, 2026** to match the decided design. This brief is self-contained: everything the build needs is here.

## Goal
Find out whether the core card fight is fun before building anything else. Nothing more.

## Scope
- **In:** one street fight (a dock thug), then a pick-1-of-3 card reward, then one interrogation (Felix Moreau). Back to back, in the browser. Kessler's starting keepsake, **the lighter**.
- **Look:** plain placeholder boxes and text only. No photos, no collage, no sound.
- **Out (later prototypes):** the night map, walking, Heat, cash, shops, items, other keepsakes, memory cards, loops, story, upgrades, real art.

## Core rules
| Rule | Prototype 1 |
|---|---|
| Health | **Time.** Each fight has a **knockout count of 60 minutes**: the minutes you lose in that fight from hits, Stalls and your own card costs. At 60 you're knocked out |
| Night clock | Always on screen, starting at **11:00 pm**. It moves **3 minutes at the end of every turn**, plus every minute you lose. The 3-minute ticks **don't** count toward the knockout |
| Nerve | **3** per turn (the test panel can switch it to 4) |
| Hand | Draw **5** each turn (the test panel can switch it to 6). Unplayed cards are discarded at the end of the turn, except Hold cards. **Hand limit 10:** anything drawn past 10 is skipped. When the draw pile runs out, shuffle the discard pile into it |
| Calm | Prevents minutes lost this turn; resets every turn |
| Opponent's next move | Always shown before you play: what it will do and how much |
| Mixed deck | Street cards can't be played in interrogations and the other way round (show them greyed out) |
| Damage | Hits Grit in the street fight and Composure in the interrogation |
| Hidden Guilt | Dirty cards add Guilt. **Not shown to the player**; a developer toggle shows it |
| Wound | Junk card from big hits; can't be played; clogs your hand. Wounds from the street fight stay in the deck for the interrogation |

### Keywords and card rules
- **Burn:** once played, it's gone until the fight ends.
- **Hold:** stays in your hand at the end of the turn.
- **Habit:** lasts the rest of the fight once played.
- **Edge:** +1 damage per point on every hit, for the rest of the fight.
- **Echoes:** an echoed card replays **at the start of your next turn, after you draw, for free**. The echo is a **ghost copy**: the original card goes to the discard pile (or Burns) as usual, and the echo replays without it. Echoes of echoes are allowed. **An echoed Dirty card adds Guilt again.** An echoed Strike counts toward that turn's Strike count. Echoes don't carry over from one fight to the next.
- **Counters some cards read:** **Strikes played this turn** (echoed Strikes count), and **minutes lost this fight** (hits, Stalls and your own costs such as Pay in blood, but not the 3-minute ticks).

### The lighter (keepsake)
**Burn it:** once per fight, burn a card from your hand; it's gone until the fight ends. It clears a Wound, or a Dirty card you don't want to be tempted by.

## Starting deck (12 cards)
| Card | Copies | Type | Cost | Effect | Works in |
|---|---|---|---|---|---|
| Jab | 4 | Strike | 1 | 6 damage | Street |
| Lean in | 2 | Pressure | 1 | 6 damage | Interrogation |
| Keep cool | 3 | Calm | 1 | Prevent 6 minutes | Both |
| Matchbook | 1 | Evidence (**Means** tag) | 1 | 4 damage. If the shown move is a Means lie, cancel it and deal +8. Or tear down a told Means lie for +4 | Interrogation |
| Déjà vu | 1 | Echo | 1 | At the start of next turn, replay the last **other** card you played this turn (checked at the end of the turn; if there's none, nothing happens) | Both |
| Lean on him | 1 | Dirty | 0 | 10 damage. +1 Guilt | Both |

## Fight 1: street fight (dock thug)
- **Grit 40.** Reduce it to 0 to win.
- He picks his shown move at random with these odds, and **never shows the same move three turns running**:

  | Move | Odds | Effect |
  |---|---|---|
  | Swing | 50% | 6 minutes |
  | Heavy swing | 20% | 11 minutes, and a Wound goes into your deck |
  | Grab | 30% | One random card in your next hand can't be played |

- **Knockout** (60 minutes lost): you lose this fight and get no reward. The clock jumps **30 minutes** (you wake up later), and you go on to the interrogation.

## Reward (after winning the street fight)
- **Pick 1 of 3, no skipping.**
- **Two offers come from the street side** (Street or Both cards), and **one can be anything** in the slice below.
- For each offer, roll its paper first: **newsprint 50%, case-file 40%, photo 10%**. If the slice has no card of that paper on that side (or only one already offered), roll again. No duplicates in one reward.

**Reward slice (13 cards, at least one from each card family):**

| Card | Paper | Type | Cost | Effect | Works in | Family |
|---|---|---|---|---|---|---|
| Uppercut | Newsprint | Strike | 2 | 14 damage | Street | Plain |
| One two | Newsprint | Strike | 1 | 4 damage twice | Street | One-two |
| Follow through | Newsprint | Strike | 1 | 5 damage. It echoes next turn | Street | Echoes |
| Pay in blood | Newsprint | Strike | 0 | Lose 6 minutes. 12 damage | Street | Against the clock |
| Cheap shot | Newsprint | Dirty | 0 | 6 damage. Draw 1. +1 Guilt | Street | Dirty work |
| Guard up | Case-file | Habit | 1 | Whenever you play a Strike, prevent 2 minutes this turn | Street | One-two |
| Haymaker | Photo | Strike | 3 | 30 damage. Costs 1 less for each Strike you've played this turn | Street | One-two |
| Brace | Newsprint | Calm | 1 | Prevent 10 minutes | Both | Plain |
| Twice told | Case-file | Echo | 0 | Replay the last card you played this turn. Burn | Both | Echoes |
| Get mean | Case-file | Habit | 1 | Gain 2 Edge | Both | Plain |
| Old photo | Newsprint | Evidence (**Means** tag) | 1 | 6 damage. If the shown move is a Means lie, cancel it and deal +10. Or tear down a told Means lie for +5 | Interrogation | Contradictions |
| Cold stare | Newsprint | Pressure | 1 | 4 damage. Draw 1 | Interrogation | Plain |
| Press pass | Case-file | Pressure | 1 | 4 damage. See the suspect's next two moves after the shown one | Interrogation | Contradictions |

## Fight 2: interrogation (Felix Moreau)
- **Composure 36.** Reduce it to 0 and he talks: you win. His usual clue tag is **Means**.
- He picks his shown move at random with these odds, and never shows the same move three turns running:

  | Move | Odds | Effect |
  |---|---|---|
  | Small lie (a Means lie) | 45% | Once told, blocks the next 4 Composure damage |
  | Fake alibi (a Means lie) | 20% | Once told, blocks the next 8 Composure damage |
  | Fuss with the trays (a Stall) | 20% | 6 minutes |
  | Ask for a lawyer | 15%, once per fight | He walks out in 5 turns unless you break him first (show the countdown) |

- **Told lies stay up:** a lie you don't cancel while it's shown gets **told** when he acts. It then sits around him as a red bubble and **blocks the next X Composure damage, however long that takes**. Told lies stack; damage uses them up **oldest first** before it reaches Composure.
- **Cancelling:** a matching Evidence card (Means) played while the lie is shown cancels it, so it's never told, and deals the card's bonus.
- **Tearing down:** a matching Evidence card can instead **tear down a told lie** with its tag, removing whatever block it has left, for **half the bonus** (rounded down). If both are possible, the player picks which, with buttons (never a dropdown).
- **Moreau cracks:** catch him in **3 lies in one interrogation** (cancelled or torn down) and he breaks on the spot, whatever his Composure.
- **Failing:** a **knockout** (60 minutes lost) means he walks, and so does the lawyer's countdown reaching 0. Either way the run ends.

## End of the run
A summary screen: each fight's result, minutes lost in each, the clock time at the end, the card you picked, lies caught, Wounds taken, and Guilt (only with the developer toggle on). A **play again** button.

## Test panel (developer)
- **Show Guilt** (a toggle).
- **Nerve per turn: 3 or 4**, and **cards drawn: 5 or 6**, set between runs with buttons, never a dropdown.

## Build notes
- Keep every card and enemy as **data** (one easy-to-edit file), so numbers can be tweaked without touching code. This also matches the plan to build suspects from reusable parts.
- A short text log of what happened each turn, including the odds rolls.
- Clear win/lose screens and a "play again" button.
- **No native dropdown menus anywhere**; use buttons.
- Don't put the designer's name in the game or the code.
- Plan first and ask before big choices (for example, the tech setup).
- **Rule calls made for this prototype** (easy to change later): told lies are used up oldest first; Déjà vu skips itself; echoes replay after the draw.

## What to judge after playing
1. Is a fight fun for several turns, or does it feel solved?
2. Is "time as health" easy to read, with both the knockout count and the clock?
3. Does the mixed deck feel tense, or just unfair (dead hands)?
4. Does cancelling a lie with the right Evidence card feel satisfying? Do told lies piling up, and tearing them down, read clearly?
5. Are the Dirty cards and the Echo cards tempting?
6. Do 3 Nerve and 5 cards feel right, or better with 4 Nerve or 6 cards?
7. Does the lighter make dead hands feel fair, or too easy?
8. Is the 60-minute knockout ever close, or never a threat?

## Changes from the first draft
- **Time:** one 90-minute pool → a 60-minute knockout count per fight, plus a night clock that ticks 3 minutes a turn.
- **Deck:** the test deck (3 Jab, 3 Lean in) → the real starting deck (4 Jab, 2 Lean in).
- **Enemies:** the decided move lists. The dock thug's hits are 6 and 11 (were 8 and 14). Moreau has Composure 36 (was 45), two kinds of Means lie that stay up once told, a 6-minute Stall (was 10), a 5-turn lawyer (was 4), no Push back (so no Doubt cards), and he cracks after 3 caught lies.
- **Reward:** the old 5-card pool → a 13-card slice of Card pool.md with the real reward rules.
- **Added:** the lighter, the hand limit, echoes as ghost copies, a knockout that doesn't end the run in the street fight, and the test panel.
