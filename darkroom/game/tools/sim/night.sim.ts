// A whole night in fights: about 11 fights (7 street, 4 at the table), the deck growing after each one.
// Compares the old rules (no difficulty scales, take a card every time) with the new ones
// (scaled opponents, the old SHARPEN ONE / CUT ONE slips used; "take-only" is the game since Dec 11, 2026). Prints minutes per fight and per night. Not a pass/fail test.
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { FIGHT } from '../../src/data/tuning';
import { seedRng } from '../../src/engine/rng';
import { nightDeck, playFight } from './bot';

const NIGHTS = Number(process.env.NIGHTS ?? 80);
// The order fights come in a rough night (the story's suspects in the middle and late).
const ORDER = ['dock-thug', 'pickpocket', 'nobody-1', 'knife-man', 'crooked-cop', 'moreau', 'corner-boys', 'hired-muscle', 'whitcomb', 'cop-and-thug', 'vivian'];
const STOP_UPS = [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3]; // gym/darkroom upgrades by then

function run(scales: { g: number; c: number; h: number }, choices: boolean, loop: number) {
  Object.assign(FIGHT as Record<string, unknown>, { gritScale: scales.g, composureScale: scales.c, hitScale: scales.h });
  const per = ORDER.map(() => ({ clock: 0, lost: 0, turns: 0, win: 0 }));
  for (let k = 0; k < NIGHTS; k++) {
    ORDER.forEach((enc, i) => {
      const [deck] = nightDeck(seedRng(`${k}/${i}`), i, choices, STOP_UPS[i]);
      const r = playFight({ encounter: enc, deck, seed: k * 100 + i, loop });
      const p = per[i]!; p.clock += r.minutes; p.lost += r.minutesLost; p.turns += r.turns; p.win += r.outcome === 'won' ? 1 : 0;
    });
  }
  return per.map((p) => ({ clock: p.clock / NIGHTS, lost: p.lost / NIGHTS, turns: p.turns / NIGHTS, win: p.win / NIGHTS }));
}

test('night report', () => {
  const env = process.env.SCALES?.split(',').map(Number);
  const orig = { gritScale: FIGHT.gritScale, composureScale: FIGHT.composureScale, hitScale: FIGHT.hitScale };
  const real = env ? { g: env[0]!, c: env[1]!, h: env[2]! } : { g: FIGHT.gritScale, c: FIGHT.composureScale, h: FIGHT.hitScale };
  const out: string[] = [];
  for (const loop of (process.env.LOOPS ?? '1,3,5').split(',').map(Number)) {
    const old = run({ g: 1, c: 1, h: 1 }, false, loop), now = run(real, true, loop), nowTakeOnly = run(real, false, loop);
    out.push(`LOOP ${loop}   (scales grit ${real.g} composure ${real.c} hits ${real.h})`);
    out.push('fight            old: clock turns win  | new: clock turns win | new, take-only: clock win');
    ORDER.forEach((e, i) => {
      const a = old[i]!, b = now[i]!, c = nowTakeOnly[i]!;
      out.push(`${e.padEnd(15)} ${a.clock.toFixed(1).padStart(6)} ${a.turns.toFixed(1).padStart(5)} ${(a.win * 100).toFixed(0).padStart(3)}% | ${b.clock.toFixed(1).padStart(6)} ${b.turns.toFixed(1).padStart(5)} ${(b.win * 100).toFixed(0).padStart(3)}% | ${c.clock.toFixed(1).padStart(6)} ${(c.win * 100).toFixed(0).padStart(3)}%`);
    });
    const sum = (x: { clock: number }[], from = 0, to = 99) => x.slice(from, to).reduce((s, r) => s + r.clock, 0).toFixed(1);
    out.push(`NIGHT TOTAL     old ${sum(old)}   new ${sum(now)}   new take-only ${sum(nowTakeOnly)}`);
    out.push(`  first 4 fights old ${sum(old, 0, 4)}   new ${sum(now, 0, 4)}  | last 4 old ${sum(old, 7)}   new ${sum(now, 7)}`);
    out.push('');
  }
  Object.assign(FIGHT as Record<string, unknown>, orig);
  writeFileSync(process.env.OUT ?? '/tmp/night.txt', out.join('\n'));
});
