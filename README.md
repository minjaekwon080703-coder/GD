# 밤포차 — Night Stall (three-night demo)

> **New:** `noir-deck/` holds a separate project, a noir detective deckbuilder (Prototype 1: the card fight). See [`noir-deck/README.md`](noir-deck/README.md). Everything below is about Night Stall.

A cozy pixel-art game: you run a pojangmacha cart on one street, 10pm–4am, for three nights.
Each night has three parts: prep (menu + shopping), a calm ~6-minute shift where you build every bowl by hand, and dawn (earnings + one purchase).
On night 3, the night nurse asks for the dish her grandma made on rainy days.

- The plan: [`docs/night-stall-plan.md`](docs/night-stall-plan.md)
- Every default Claude picked for what the plan left open: [`docs/demo-defaults.md`](docs/demo-defaults.md)

## Play it
Needs Node 18 or newer. There are no packages to install.

```bash
npm start
```

Then open http://localhost:8080. Add `?speed=4` to the URL to make the shift run 4× faster while testing.

The game is played with the mouse (or touch). Space pauses during a shift.

## Layout
```
src/core/      game rules only: no browser code, so a desktop build can reuse them
  data.js        all content and numbers: ingredients, dishes, crowds, prices, the nurse's lines
  game.js        prep, dawn shop, moving between nights
  shift.js       the shift: line, bowls, burners, broth pot
  memory.js      the nurse's memory order
src/render/    drawing and clicks (canvas 480×270, Galmuri pixel font)
src/main.js    boot + loop
assets/        sprites (PNG, one file each) and fonts
tools/         sprite generator, dev server, balance sim, test bot
tests/         rule tests (node --test)
```

## Repainting the art
Every sprite in `assets/sprites/` is a draft drawn by `tools/make-sprites.mjs`. Repaint any PNG in your editor and reload the page.
If you change a sprite's size, update its entry in `assets/sprites/manifest.json`.
**`npm run sprites` overwrites every sprite**, so don't run it after you've started repainting.

## Checks
```bash
npm test
```

```bash
npm run sim
```

`npm test` runs the rule tests, including a full three-night run by a bot. `npm run sim` prints earnings per night, to help with balancing prices.

## Credits
Font: [Galmuri](https://github.com/quiple/galmuri) by Lee Minseo, SIL Open Font License 1.1 (`assets/fonts/Galmuri-LICENSE.txt`).
