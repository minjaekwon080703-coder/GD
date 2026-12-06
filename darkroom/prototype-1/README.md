# Darkroom — Prototype 1

One street fight (a dock thug), a pick-1-of-3 reward, then one interrogation (Felix Moreau).
The screens use the collage art from the Design canvas mockups: your title screen, the paper puppets and their moves, the two backdrops, the paper kit and the card template. No sound yet.

## How to open it

Double-click `index.html`. It opens in your browser and runs from the folder: nothing to install, no internet needed.

## How to play

**Your health is time.** Every hit costs minutes off the night.

- The **clock** (top centre) starts at 11:00 pm. By it is a scrap reading **LOST n OF 60**: lose 60 minutes in one fight and you are knocked out. The clock also moves 3 minutes at the end of every turn, but those 3 do not count toward the 60.
- The **slip above the opponent's head** is what he will do when you end your turn. The red stamp by the clock, like `[-6]`, is how many minutes that will cost you after your **Calm**.
- Each turn you get 4 **Nerve** and draw 5 cards. Each match is 1 Nerve; a spent match burns down. Click a card to play it. Point at a card to enlarge it. Click **END TURN** when you are done; unplayed cards are discarded.
- Greyed-out cards belong to the other kind of fight: street cards are dead weight in the interrogation and the other way round.
- **The lighter** (top left): once per fight, click it, then click a card in your hand to burn it (gone until the fight ends). Good for getting rid of a Wound.
- Moves play out as paper-puppet animation. **Click anywhere to skip** to the result. You can switch animations off in the test panel.
- **The notebook** (top left) shows the last three things that happened. Click it for the whole night, including the seed and every odds roll.
- Click the envelope (draw pile) or the spike (discard pile) to see what is in it.

**Street fight.** Bring his Grit to 0. If you are knocked out instead: no reward, the clock jumps 30 minutes, and the night goes on to the interrogation.

**Interrogation.** Bring his Composure to 0, or catch him in 3 lies.

- A lie on his slip (red) is *shown*. If you end the turn, it is *told*: it becomes a red bubble that blocks your damage, oldest bubble first, for as long as it takes.
- An Evidence card with the matching clue tag (Matchbook, Old photo: Means) can **cancel** a shown lie (full bonus damage) or **tear down** a told one (half the bonus, rounded down). If both are possible you are asked which.
- If he asks for a lawyer, a countdown appears. When it runs out he walks, and the run is over. Being knocked out here also ends the run.

**Echoes.** A card that echoes plays again by itself, for free, at the start of your next turn (after you draw). Waiting echoes are listed on a scrap beside Kessler.

## Replaying a run

The seed is the first line of the notebook and is on the summary screen. To replay a run exactly, either type the seed in the box behind **Settings** on the title screen and press **New night**, press **Replay this seed** on the summary, or add it to the address: `index.html?seed=123`.

## Settings, help and the tutorial

- **Settings** (title menu, or the button at the top of a fight): Music and Sound effects (remembered, but there is no sound yet), Animations, Tutorial tips, Full screen, the seed box (title only), and the test panel's **Show Guilt**.
- **How to play** (title menu) / **Help** (in a fight): the rules on four short pages.
- **The tutorial** points at each part of the screen at the start of your first street fight and first interrogation. Skip it any time; **Show the tutorial again** is at the bottom of the help pages.
- Nerve (4) and cards drawn (5) are fixed. To try other numbers, change `nervePerTurn` and `cardsDrawn` in `data.js`.

## The title screen

It is the Title screen board from the Design canvas. **New night** starts a run, **Settings** opens the settings, and **How to play** (a sixth strip added for this prototype) opens the rules. **Continue**, **Case board** and **Endings** are on the menu because the design has them, but Prototype 1 has nothing behind them yet: they only say so.

## Changing the numbers

Every card, enemy, move, odds table and rule number is in **`data.js`**. Open it in any text editor, change a number, save, and reload the page. The words on the cards and on the opponent's slip are written from those numbers, so they always match.

| To change | Look in `data.js` for |
|---|---|
| Nerve, cards drawn, hand limit, the 60-minute knockout, the 3-minute tick, the 11:00 pm start, the 30-minute jump | `rules` |
| The starting deck | `startingDeck` (card id, copies) |
| A card's cost, damage, Calm and so on | `cards` |
| An opponent's Grit or Composure, his moves and their odds | `enemies` |
| Which cards a reward can offer, and the paper odds | `reward` |
| The order of the run | `sequence` |

The top of each section in `data.js` explains what every field means. If you make a typo (say, a card id that does not exist), the page shows a box telling you where to look.

## The files

| File | What it is |
|---|---|
| `index.html` | the page |
| `data.js` | every card, enemy and number |
| `art.js` | which picture each card uses, which puppet move goes with which card type or enemy move, and where the scraps sit |
| `engine.js` | all the rules; nothing in it touches the page |
| `ui.js` | drawing the screen, playing the animations and handling clicks |
| `style.css` | the look of everything except the puppets and the title scene |
| `art/` | every image and font |
| `puppets.css`, `set.js` | **generated**: the puppets, their moves, the backdrops and the title scene, lifted from the mockups. Don't edit by hand |
| `tools/port_mockups.py` | the script that generates those two files and fills `art/`. Only needed again if the mockups change |
| `tests/run.js` | the tests |
| `package.json` | not a package list: one line that tells Node to read these files as plain scripts |

## The art

- **From the mockups, as designed:** the title screen, Kessler, the dock thug and Felix Moreau with all their moves, the waterfront and photo-studio backdrops, the clock, lighter, notebook, envelope, matches and spike, the three card papers and the card shapes (torn = street, cut = interrogation, half and half = both).
- **Card pictures that are final:** Jab, Lean in, Keep cool, Matchbook, Lean on him, Old photo.
- **Card pictures that are stand-ins** (borrowed from other cards on the template until each gets its own): Déjà vu, Uppercut, One two, Follow through, Pay in blood, Cheap shot, Guard up, Haymaker, Brace, Twice told, Get mean, Cold stare, Press pass. To swap one in, see the top of `art.js`.
- **The Wound card** is a flat torn scrap with a rip across it (not crumpled).
- **Lie bubbles** show the lie's name, because no lie sentences are written yet.
- **Fonts:** Top Secret (stamps and numbers), 28 Days Later (names and headlines), Boston Traffic (buttons and labels), and Courier Prime for anything you read. Courier Prime is under the SIL Open Font License.
- **Before any public release**, check the licences of the three display fonts and of the stock and generated images: they are fine for a private prototype, but a public game needs them cleared.

## Running the tests

You need Node installed (any recent version). No packages. From this folder:

```bash
node tests/run.js
```

Each test sets up an exact situation and checks the rule. It should end with `37 of 37 tests passed.`

## Rule calls

Where the brief left something open, these are the calls this build makes.

**Where the repo's design docs overrode the first plan**

- One screen layout for both fights, as the Look doc describes: side view, Kessler on the left, opponent on the right, hand along the bottom. (No first-person table for the interrogation.)
- End of turn follows the Gameplay doc's order: unplayed cards are discarded, echoes wait, the clock moves 3 minutes, *then* the opponent acts.
- Cards never print "+1 Guilt"; Dirty cards only carry the red stain. Keywords are stamps (`[BURN]`), not rules text.

**The clock and knockouts**

- You are knocked out the moment the count reaches 60, even in the middle of your own turn. Pay in blood can knock you out.
- Calm only stops the opponent's minutes. A card's own cost is always paid.
- The count shows the true total (64 / 60) and the clock moves by the full amount.
- The 3-minute tick happens on every End turn. Winning partway through your turn skips that turn's tick.
- The clock has no deadline in this prototype.
- All of the opponent's move still happens on the hit that knocks you out (Heavy swing still gives the Wound).

**Cards and the hand**

- A card skipped because your hand is full stays on top of the draw pile.
- Grab locks one random card in your next hand, chosen after the draw from the cards you could otherwise use. Never a Wound or a greyed-out card.
- The lighter: any time on your turn, free, any card in hand, a grabbed one included. A Wound burned this way comes back next fight.
- Heavy swing's Wound goes to the discard pile.
- Habit cards leave the deck for the rest of the fight once played.
- Edge adds to every hit (One two gets it twice). It does not add to an Evidence bonus.
- Haymaker never costs less than 0.
- A Dirty card that lands the winning blow still adds its Guilt.
- Starting-deck cards are printed on newsprint.

**Echoes**

- Follow through's own echo does not echo again (5 now, 5 next turn, then done). A copy made by Déjà vu or Twice told acts like a fresh play and echoes once more.
- Echoes replay everything on the card: Pay in blood costs 6 again, Get mean adds 2 Edge again, a Dirty card adds Guilt again.
- Echoes and replays count as cards played this turn and as Strikes this turn (so they feed Haymaker and Guard up, and Déjà vu can echo an echo).
- Déjà vu looks at the end of your turn for the last card that is not a Déjà vu.
- Twice told replays the last card that is not itself a replay card. It can replay Déjà vu.
- An echoed or replayed Evidence card cancels the shown lie if it can; otherwise it tears down a told one. (Only a card played from your hand asks.)

**Lies**

- An Evidence card cancels or tears down first; then its damage, bonus included, is dealt as one hit and still runs into any other told lies.
- Tear down takes the oldest told lie with that tag.
- The same lie told twice makes two bubbles.
- A cancelled lie still counts as "shown" for the no-three-in-a-row rule.

**The opponent**

- No move three turns running: the move is left out of that roll and its odds are shared among the rest. The notebook shows the adjusted odds. The lawyer is handled the same way once he has asked.
- The lawyer: after he asks you get 5 full turns (the countdown shows 5, 4, 3, 2, 1). He walks at the end of the fifth, before making another move.
- Press pass shows his real next two moves. They are rolled early and stay on screen until they come up.

**Rewards**

- The two street-side offers are rolled first, then the open one. For each: roll the paper; if no unoffered card of that paper is left on that side, roll again; then pick evenly among the cards that fit.
