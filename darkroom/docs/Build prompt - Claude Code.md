# Darkroom: build prompt for Claude Code

Paste everything below the line into Claude Code, run from a clone of the GD repo
(https://github.com/minjaekwon080703-coder/GD), with the `darkroom` branch checked out.

---

You're building **Darkroom**, a time-loop noir deckbuilder (Slay the Spire–style turn fights). This is the start of the **real game**, not a throwaway: the first milestone is Prototype 1, but the codebase must be the one the full game grows from.

## Read first
- `darkroom/docs/Prototype 1 brief.md`: **the spec for this milestone.** Follow its rules, numbers, starting deck, the two opponents and the test panel exactly.
- `darkroom/docs/Gameplay.md` and `darkroom/docs/Card pool.md`: the wider design, so the structure leaves room for it (night map, loops, memory cards, Heat, items, keepsakes). Don't build those yet.
- `darkroom/docs/Look.md`: the art direction, for later. Prototype 1 uses placeholder boxes and text only.

## Stack
- **TypeScript + Vite**, strict mode. **Vitest** for tests. No UI framework: plain DOM and CSS (the final art is DOM/CSS paper cut-outs, so keep rendering in DOM).
- Code goes in `darkroom/game/`. Work on a new branch `darkroom-game` off `darkroom`; commit at each milestone with clear messages.

## Architecture (keep these apart)
1. **`src/engine/`: pure rules.** No DOM, no timers. A fight is a plain, serializable state object, and every action (play card, end turn, use keepsake) is a function from state + action to new state plus a list of events (for the UI to animate and the log to print). A **seeded RNG** lives in the state, so any fight can be replayed from its seed and action list.
2. **`src/data/`: content as data.** Cards, opponents, their move patterns and keepsakes are data entries with effects described by small reusable effect pieces (damage, Calm, draw, add Wound, Guilt, Burn, Hold, Habit, Edge, Echo…). Adding a card should almost never need new engine code.
3. **`src/ui/`: DOM rendering** of the state, plus input. Reads events to animate; never changes state directly.
4. **`src/dev/`: the test panel** from the brief (Nerve 3/4, draw 5/6, show hidden Guilt), plus a seed field and a "replay this fight" button.

## Tests
- Unit tests for every keyword and tricky rule in the brief: Burn, Hold, Habit, Edge, Echo (ghost copy, echoes of echoes, echoed Dirty adds Guilt again, echoed Strikes count), hand limit 10, reshuffle, Wounds carrying from the street fight into the interrogation, the knockout count vs the 3-minute ticks, Calm resetting each turn, mixed-deck cards greyed out.
- One full scripted run (fixed seed and actions) through both fights and the reward, checked against a saved snapshot.

## How to work with me
- **Plan first.** Before writing code, show me the plan: folders, the state shape, the effect pieces, and the order you'll build in. Wait for my OK.
- **Ask, don't decide.** Where a rule is unclear or two readings are possible, ask me as lettered options (a, b, c) with your pick marked, instead of choosing yourself.
- **No native dropdown menus** (`<select>`) anywhere in the UI; use buttons or custom lists.
- **Never put my name** in code, comments, commits or docs.
- Show calculations with at least 6–7 significant figures before rounding, if any come up (balance math, odds).
- Keep it runnable at every commit: `npm run dev` plays, `npm test` passes.

## Milestones
1. **M0 setup:** Vite + TS + Vitest scaffold, folders above, a README with how to run.
2. **M1 engine:** fight state, turn loop, Nerve, draw/discard/reshuffle, the clock and knockout count, Calm, the shown opponent move, all keywords, the lighter. Tests green.
3. **M2 content:** the 12-card starting deck, the reward pool, the dock thug and Felix Moreau (Grit vs Composure, lies) as data.
4. **M3 playable:** placeholder UI: hand, piles, clock, Nerve, opponent and shown move, turn log, the reward pick, street fight → reward → interrogation, game over and win screens, the test panel.
5. **M4 playtest notes:** a short `PLAYTEST.md` with what to watch for and a checklist, then stop and hand back to me.

When M4 is done, list anything in the brief you couldn't follow and why.
