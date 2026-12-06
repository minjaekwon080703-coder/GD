# Noir Deck — Prototype 1 (the card fight)

A roguelike deckbuilder with a 1940s noir detective theme. This prototype only tests whether the core card fight is fun:
**one street fight → pick 1 of 3 cards → one interrogation**, then a win or lose screen and "Play again".
Placeholder boxes and text only. No art and no sound.

## Play it
Double-click `noir-deck/index.html` to open it in your browser. That's all you need.

(Or, from the repository folder, run `npm start` and open http://localhost:8080/noir-deck/.)

- **Click a card** to play it. **End turn** (or the E key) lets the enemy act.
- Click **Draw / Discard / Deck** to see what's in each pile.
- Add `?seed=42` to the address to get the same shuffle and enemy moves every time. Handy for comparing changes.
- The small **dev** button in the top-right corner shows the hidden Guilt (it remembers your choice).

## Tweak the numbers
Everything is in **`noir-deck/data.js`**: starting minutes, Nerve, hand size, every card, both enemies,
their moves and how likely each move is, and the reward pool. Change a number, save, reload.
Card text on screen is written from those numbers, so it always matches.
If you break something (say a missing comma), the page shows a red box saying what's wrong.

To see whether a change made the game easier or harder, run
```bash
npm run noir-sim
```
A simple bot plays 1000 runs and prints its win rate, how many minutes it had left, and so on.

## The files
| File | What it is |
|---|---|
| `data.js` | All cards, enemies and numbers: the file you edit |
| `rules.js` | How a fight works: drawing, playing cards, enemy turns, winning and losing. No screen code. |
| `ui.js` | Draws the screens and handles clicks |
| `style.css` | Colours, sizes and layout |
| `../tests/noir.test.js` | Checks that every rule works (`npm test`) |
| `../tools/noir-sim.mjs`, `noir-bot.mjs` | The balance sim and the bot it uses |

## The rules as built
Your calls, from the planning chat:
- **Carry-over:** lost minutes, Wounds and Doubts stay with you from the street fight into the interrogation.
- **Echo:** replays are free. Echo cards skip over each other: "the last card" means the last non-Echo card you played.
  Twice-told played first in a turn copies your last card from the previous turn. With nothing to copy, the log says "Nothing to echo."
- **Guilt:** counted and hidden. It has no effect yet. Only the dev toggle shows it.
- **Enemy moves:** random, never the same move twice in a row. Felix asks for a lawyer at most once per fight.
  The countdown stays on screen, drops by 1 at the end of each of your turns, and can't be stopped: you have 4 turns to break him.
- **Wounds and Doubts** go into your discard pile.
- **Fake alibi:** once it's up, it blocks damage until it has blocked 10. A Means Evidence card can still break it, but without the bonus.
  Catching it while it's the shown move cancels it and gives the bonus.

Claude's calls (change any of them):
- A turn: Calm resets → a waiting Deja vu replays → draw 5 → you play → End turn → the enemy does its shown move (Calm soaks up minutes first) → unplayed cards are discarded → the next move is shown.
- Calm from several cards adds up and works on every way of losing minutes.
- Lean on him hits whichever enemy you're fighting (no target to pick).
- Grab only locks a card you could otherwise play (never a junk or greyed-out card).
- The reward shows 3 different random cards from the 5, plus a Skip button.
- If Felix uses Fake alibi again while one is up, it resets to 10 (it doesn't stack).
- The enemy's next move box also shows how many minutes you'll actually lose after your current Calm.
- The game is a fixed 1280×720 screen scaled to fit the window (no phone layout).
