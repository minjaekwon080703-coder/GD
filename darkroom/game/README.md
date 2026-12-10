# Darkroom: the game

The real game's code. The first milestone is **Prototype 1, one full loop** (a whole night, 10:00 pm to 6:00 am, then dawn into the next loop). The spec is `../docs/Prototype 1 brief.md`.

## How to run it

You need [Node.js](https://nodejs.org) 20 or newer. In a terminal, from this folder (`darkroom/game/`):

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints (usually http://localhost:5173). To run the rule tests:

```bash
npm test
```

`npm run build` checks the code and writes a ready-to-host copy into `dist/`.

## Fonts

Top Secret is in `../art/fonts/`, and Courier Prime ships in `src/ui/fonts/`. **Boston Traffic** and **28 Days Later** have no licence file, so they are not in the repo: put your own copies in `../art/fonts/` under the names in `../art/README.md`. Without them the game falls back to a monospace font.

## Where things are

| Folder | What it holds |
|---|---|
| `src/engine/` | The rules only: no screen code, no timers. The game state is plain data, and every action turns a state into a new state plus a list of events. The seeded random numbers live in the state, so a night can be replayed. |
| `src/data/` | Content as data: cards, enemies, Moreau, stops, keepsakes, items, the map layout, every tunable number. |
| `src/ui/` | Draws the state on screen and reads the events to animate. It never changes the state itself. |
| `src/dev/` | The developer test panel, the seed field and "replay this night". |
| `tests/` | The rule tests. |
| `tools/` | Helper scripts (for example, lifting the art boards into game screens). |

The art is not copied: the game reads images and fonts straight from `../art/` (`../art/game/` holds the puppet pieces, backdrops and paper kit under readable names; `../art/cards/card-<card id>.webp` is each card's art window).

## Milestones

- [x] **M0 setup:** project scaffold, fonts and art folder wired in.
- [x] **M1 fight engine:** all cards, enemies and Moreau as data; fight rules with 92 tests. Nothing new on screen yet.
- [x] **M2 fight screen:** the title screen, then a test menu (NEW NIGHT) to fight any street enemy or Moreau, at any hour and loop, with any deck. Real boards, puppets and card art; tutorial, help and settings.
- [x] **M3 the night:** NEW NIGHT starts a real night. The pin-board map is rolled from the seed (split, bridge, chokepoints, studio and pub rows), you walk forward only, the clock runs to 6:00, Heat brings ambushes, fights pay cash and a card, and Moreau keeps his hours. FIGHT TEST on the title screen is the old fight menu.
- [x] **M4 stops:** pub, chapel, doctor, gym, darkroom, Flashback, evidence room, quiet booth, pawn shop, diner; the 10 keepsakes and 5 items. Small TEST buttons on the map (cash, clock, Heat, dawn, choose the next row) until the full test panel in M5.
- [x] **M5 the loop:** dawn and the loop summary, what resets and what stays, +10% per loop, memory cards, the remembered schedule, title screen to a new night. The TEST PANEL (bottom right of the night map): seed box, new night, replay this night, show Guilt, Nerve 3 or 4, draw 5 or 6, clock +30, cash +10, set Heat, skip to dawn, choose the next row. Loop tests, and one whole scripted night checked against a saved record (`tests/__snapshots__`).
- [x] **After M5:** 3:15 and 6:00 marked as fixed events; Vivian Lark, Lyle Whitcomb, the Deacon (with bodyguards) and the Choirboy, each on a schedule; DRAW 1 in a fight (1 Nerve, once a turn). See `spec/README.md`.
- [x] **M6 playtest notes:** `PLAYTEST.md`.
- [x] **Puppets from the boards:** every street enemy now has its own puppet and moves (`scripts/rigs.py`).
- [x] **Loose ends (December 10):** CONTINUE on the title puts you back on the last pin of the saved night (it is saved in the browser each time you stand on the map). The settings form's paper motion LESS (nothing sways or drifts; the dawn reel runs fast), screen shake and safelight glow now do what they say. The fight test menu has the suspects, both Deacon tables and the Choirboy. Music, sound and shapes with colors are still remembered only: there are no sound files or clue-shape art yet.
