// Per-card power check: the starting deck plus 3 copies of one card, against a fixed set of fights.
// Lower clock = stronger card. Prints the list sorted, with the median, to spot outliers. Not a pass/fail test.
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { REWARD_POOL, STARTING_DECK } from '../../src/data/cards';
import { playFight } from './bot';

const RUNS = Number(process.env.RUNS ?? 40);
test('card report', () => {
  const rows: [string, number][] = [];
  for (const d of REWARD_POOL) {
    const fights = d.side === 'street' ? ['dock-thug', 'crooked-cop', 'hired-muscle'] : d.side === 'interrogation' ? ['moreau', 'whitcomb', 'vivian'] : ['dock-thug', 'crooked-cop', 'moreau', 'whitcomb'];
    let clock = 0, n = 0;
    for (const enc of fights) for (let i = 0; i < RUNS; i++) {
      const ids = [...STARTING_DECK, d.id, d.id, d.id];
      const r = playFight({ encounter: enc, deck: ids.map((id, k) => ({ uid: k + 1, id, ...(k >= 12 && process.env.UP ? { up: true } : {}) })), seed: 500 + i });
      clock += r.minutes; n++;
    }
    rows.push([`${d.side.padEnd(13)} ${d.name}`, clock / n]);
  }
  // the baseline per side: the starting deck alone
  rows.sort((a, b) => a[1] - b[1]);
  writeFileSync(process.env.OUT ?? '/tmp/cards.txt', rows.map(([k, v]) => `${v.toFixed(1).padStart(6)}  ${k}`).join('\n'));
});
