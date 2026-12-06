# Darkroom: build prompt for Claude Code

Paste everything below the line into Claude Code, run from a clone of the GD repo
(https://github.com/minjaekwon080703-coder/GD), with the `darkroom` branch checked out.
Before running it, put your copies of the Boston Traffic and 28 Days Later fonts in `darkroom/art/fonts/` (file names in `darkroom/art/README.md`).

---

You're building **Darkroom**, a time-loop noir deckbuilder (Slay the Spire–style turn fights on a night map against the clock). This is the start of the **real game**, not a throwaway: the first milestone is **Prototype 1, one full loop** (a whole night, 10:00 pm to 6:00 am, then dawn into the next loop), and the codebase must be the one the full game grows from.

## Read first
- `darkroom/docs/Prototype 1 brief.md`: **the spec for this milestone.** Follow its scope, rules, numbers and test panel exactly. It points into the other docs for tables.
- `darkroom/docs/Gameplay.md`: the rules and numbers (starting deck, keepsakes, rewards, Nerve growth, enemies, the night map, time, Heat, cash, shops, items, memory cards, Moreau's moves and schedule). Build what the brief puts in scope; leave clean hooks for the rest.
- `darkroom/docs/Night map layout.md`: the night map's shape rules, stop weights, enemy odds by lane and the reserved-row table, written to become a data file.
- `darkroom/docs/Card pool.md`: all 81 reward cards and the memory cards, with their current numbers.
- `darkroom/docs/Look.md` and `darkroom/art/README.md`: the look, and the finished art to reuse.

## Stack
- **TypeScript + Vite**, strict mode. **Vitest** for tests. No UI framework: plain DOM and CSS, because the art is DOM/CSS paper cut-outs (the boards in `darkroom/art/boards/` are HTML and CSS you can lift from).
- Code goes in `darkroom/game/`. Work on a new branch `darkroom-game` off `darkroom`; commit at each milestone with clear messages.

## Architecture (keep these apart)
1. **`src/engine/`: pure rules.** No DOM, no timers. The run (loop state), the night (clock, map position, Heat, cash, deck, keepsakes, items) and each fight are plain, serializable state. Every action (walk, enter a stop, buy, play a card, end turn, use a keepsake or item) is a function from state + action to new state plus a list of events (for the UI to animate and the logs to print). A **seeded RNG** lives in the state, so a whole night can be replayed from its seed and action list.
2. **`src/data/`: content as data.** Cards, enemies and their move patterns, Moreau, stops, keepsakes, items, the map layout and every tunable number. Card effects are built from small reusable effect pieces (damage, Calm, draw, Wound, Guilt, Burn, Hold, Opener, Fades, Habit, Edge, Cool, Echo, statuses, lie cancel and tear-down…). Adding a card or a stop should almost never need new engine code. The real map layout will arrive from another chat later, so the layout must be one swappable data file.
3. **`src/ui/`: DOM rendering** of the state, plus input: title screen, night map, fight screen, stop screens (shop, pub, chapel, upgrade, card pick), loop summary. It reads events to animate and never changes state directly. Use the real art per the brief; placeholders elsewhere.
4. **`src/dev/`: the test panel** from the brief, plus a seed field and "replay this night".

## Tests
- Unit tests for every keyword and tricky rule: Burn, Hold, Opener, Fades, Habit, Edge, Cool, statuses and their countdown, echoes (ghost copies, echoes of echoes, echoed Dirty cards adding Guilt again, echoed Strikes counting), Dirty Strikes counting toward chains, hand limit 10, reshuffle, the knockout count vs the 3-minute ticks, Calm resetting each turn, mixed-deck cards greyed out, told lies (oldest first), cancel vs tear-down (half bonus), Moreau cracking at 3 caught lies, honest vs dirty catches making memories.
- Night rules: walking times (lane vs crossing, cab fare), ambush rolls (2% per Heat, crossings roll twice), Heat changes, shop prices at Heat 7+, Moreau's schedule and the warned rule, 6:00 ending a fight, knockout → +30 minutes.
- Loop rules: what resets and what stays at dawn, +10% per loop, Flashback Nerve once per loop and capped at 6, memory cards joining only Moreau's interrogations.
- One full scripted night (fixed seed and actions) checked against a saved snapshot.

## How to work with me
- **Plan first.** Before writing code, show me the plan: folders, the state shape, the effect pieces, how the map and stops are data, how you'll reuse the art boards, and the build order. Wait for my OK.
- **Ask, don't decide.** Where a rule is unclear or two readings are possible, ask me as lettered options (a, b, c) with your pick marked, instead of choosing yourself. Many numbers in the brief are marked draft: use them, and list any you had to invent.
- **No native dropdown menus** (`<select>`) anywhere in the UI; use buttons or custom lists.
- **Never put my name** in code, comments, commits or docs.
- Show calculations with at least 6–7 significant figures before rounding, if any come up (balance math, odds).
- Keep it runnable at every commit: `npm run dev` plays, `npm test` passes.

## Milestones (stop after each one and let me play it)
1. **M0 setup:** Vite + TS + Vitest scaffold, folders above, a README with how to run, the fonts and art folder wired in.
2. **M1 fight engine:** fight state, turn loop, Nerve, draw/discard/reshuffle, the knockout count, Calm, the shown move, all keywords and statuses, lies, the lighter. All 81 cards, the starting deck, the six street enemy types (and their after-1:00 versions), the Deacon's men and Moreau as data. Tests green.
3. **M2 fight screen:** the real fight screen and puppets, playable from a dev menu against any enemy or Moreau.
4. **M3 the night:** the night map (layout as data, forward-only movement, walking time, face-down pins, cab fare), the clock to 6:00, ambushes, Heat, cash, rewards, Moreau's schedule, warned rule.
5. **M4 stops:** pub, chapel, doctor, gym, darkroom, Flashback, evidence room, quiet booth, pawn shop, diner; keepsakes and items.
6. **M5 the loop:** dawn, the loop summary, what resets and what stays, +10% per loop, memory cards, remembered schedule, title screen → New night. The test panel.
7. **M6 playtest notes:** a short `PLAYTEST.md` built from the brief's "What to judge" list, then stop and hand back to me.

When M6 is done, list anything in the brief you couldn't follow and why, and every draft number you used.
