// Prints a table of how long fights take for a few kinds of deck. Not a pass/fail test.
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, deckOf, playFight, STREET_FIGHTS, TABLE_FIGHTS } from './bot';
import { STARTING_DECK } from '../../src/data/cards';

const RUNS = Number(process.env.RUNS ?? 60);
type Row = { deck: string; loop: number; fight: string; turns: number; elapsed: number; lost: number; win: number };

function measure(label: string, make: (seed: number) => ReturnType<typeof deckOf>, fights: string[], loop: number, rows: Row[]) {
  for (const fight of fights) {
    let t = 0, el = 0, lo = 0, w = 0;
    for (let i = 0; i < RUNS; i++) {
      const r = playFight({ encounter: fight, deck: make(i), seed: 1000 + i, loop });
      t += r.turns; el += r.minutes; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0;
    }
    rows.push({ deck: label, loop, fight, turns: t / RUNS, elapsed: el / RUNS, lost: lo / RUNS, win: w / RUNS });
  }
}

test('balance report', () => {
  const rows: Row[] = [];
  const decks: [string, (s: number) => ReturnType<typeof deckOf>, 'street' | 'interrogation' | 'mixed'][] = [
    ['starter', () => deckOf(STARTING_DECK), 'mixed'],
    ['early (+4)', (s) => builtDeck(seedRng(s), 4, 0, 'mixed')[0], 'mixed'],
    ['mid (+8, 2 up)', (s) => builtDeck(seedRng(s), 8, 2, 'mixed')[0], 'mixed'],
    ['late (+12, 4 up)', (s) => builtDeck(seedRng(s), 12, 4, 'mixed')[0], 'mixed'],
  ];
  for (const loop of (process.env.LOOPS ?? '1').split(',').map(Number))
    for (const [label, make] of decks) { measure(label, make, STREET_FIGHTS, loop, rows); measure(label, make, TABLE_FIGHTS, loop, rows); }
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  const lines = rows.map((r) => `${r.deck.padEnd(17)} L${r.loop} ${r.fight.padEnd(14)} turns${f(r.turns)}  clock${f(r.elapsed)}  lost${f(r.lost)}  win${f(r.win * 100, 0)}%`);
  // Averages per deck
  for (const [label] of decks) for (const kind of ['street', 'table']) {
    const set = rows.filter((r) => r.deck === label && (kind === 'street' ? STREET_FIGHTS : TABLE_FIGHTS).includes(r.fight));
    const avg = (k: keyof Row) => set.reduce((s, r) => s + (r[k] as number), 0) / set.length;
    lines.push(`AVG ${label.padEnd(17)} ${kind.padEnd(6)} turns${f(avg('turns'))}  clock${f(avg('elapsed'))}  lost${f(avg('lost'))}  win${f(avg('win') * 100, 0)}%`);
  }
  console.log(lines.join('\n'));
  writeFileSync(process.env.OUT ?? '/tmp/sim.txt', lines.join('\n'));
});
