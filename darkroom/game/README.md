# Darkroom: the game

The playable game: a time-loop noir deckbuilder in TypeScript + Vite, with a Three.js 3D office around the night map. The rules are in `../docs/Gameplay.md` (kept current); the look is in `../docs/Look.md`.

## How to run it

You need [Node.js](https://nodejs.org) 20 or newer. From this folder (`darkroom/game/`):

```bash
npm install
npm run dev          # then open the address it prints (usually http://localhost:5173)
npm test             # the rule tests
npm run build        # checks the code, writes the full game to dist/
npm run build:kessler   # the Kessler-only game (the other four heroes left out), to dist-kessler/
```

Address options (dev or built): `?dev` shows the test panel and FIGHT TEST; `?flat` turns the 3D office off and shows the old flat screens; `?clues=0..3` puts clue cards on the case board; `?guilt=N` previews the red safelight at a Guilt level.

The balance bot plays thousands of fights and nights without a screen: `npx vitest run --config tools/sim/sim.config.ts` (one sim: add its file, for example `tools/sim/boss.sim.ts`).

## Fonts

Top Secret is in `../art/fonts/`, and Courier Prime ships in `src/ui/fonts/`. **Boston Traffic** and **28 Days Later** have no licence file, so they are not in the repo: put your own copies in `../art/fonts/` under the names in `../art/README.md`. Without them the game falls back to a monospace font.

## Where things are

| Folder | What it holds |
|---|---|
| `src/engine/` | The rules only: no screen code, no timers. The game state is plain data, and every action turns a state into a new state plus a list of events. The seeded random numbers live in the state, so a night can be replayed. |
| `src/data/` | Content as data: cards, enemies, suspects, stops, keepsakes, items, the five heroes' lines, every tunable number. |
| `src/ui/` | Draws the state and animates the events; it never changes the state itself. `app.ts` runs the screens, `room.ts` is the 3D office and the stop rooms, `screens/` fills the boards lifted from the art (`boards.gen.*`, made by `scripts/screens.py`), `rigs.*` are the paper puppets (`scripts/rigs.py`). |
| `src/dev/` | The developer test panel, the seed field and "replay this night". |
| `tests/` | The rule tests. |
| `tools/` | The balance bot (`tools/sim/`), audio and art helpers. |

The art is not copied: the game reads images and fonts straight from `../art/`. The published game link holds at most 512 files, so small pictures are put into the code as data (the `INLINE` list in `vite.config.ts`).

## Keeping it smooth

The 3D office only redraws when something in it moves, and every picture is sent to the graphics card once and shared (`tex()` in `room.ts`). Lights are never hidden or added after the start, only turned up or down: a change in the number of lights makes every material rebuild its shader, which freezes the game for a moment.
