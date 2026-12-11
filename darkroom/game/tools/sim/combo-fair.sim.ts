// Do the combo cards (Dec 11, 2026) make ordinary decks stronger? The same decks built the night's way
// (best of three by a plain rule), with and without the combo cards in the pool, on the same fights and seeds.
// Run: npx vitest run --config tools/sim/sim.config.ts tools/sim/combo-fair.sim.ts. Not a pass/fail test.
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { CARDS } from '../../src/data/cards';
import { builtDeck, isCombo, nightDeck, playFight, STREET_FIGHTS, TABLE_FIGHTS } from './bot';

const RUNS = Number(process.env.RUNS ?? 30);
type Hero = 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt';

test('combo cards vs ordinary decks', () => {
  const out: string[] = [];
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  for (const hero of (process.env.HEROES ?? 'kessler,ray,nora,john,pruitt').split(',') as Hero[]) {
    for (const [label, adds, ups] of [['mid (+8, 2 up)', 8, 2], ['late (+12, 4 up)', 12, 4]] as const) {
      for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
        const row: string[] = [];
        let comboShare = 0;
        for (const off of [true, false]) {
          if (off) process.env.NO_COMBO = '1'; else delete process.env.NO_COMBO;
          let t = 0, lo = 0, w = 0, k = 0, clock = 0;
          for (const fight of fights) for (let i = 0; i < RUNS; i++) {
            const deck = builtDeck(seedRng(i), adds, ups, 'mixed', hero)[0];
            if (!off) comboShare += deck.filter((c) => isCombo(CARDS[c.id]!)).length;
            const r = playFight({ encounter: fight, deck, seed: 7000 + i, loop: 3, hero });
            t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; clock += r.minutes; k++;
          }
          row.push(`${off ? 'without' : 'with   '} clock${f(clock / k)} lost${f(lo / k)} turns${f(t / k)} win${f((w / k) * 100, 0)}%`);
          if (!off) row.push(`combo cards per deck ${(comboShare / k).toFixed(2)}`);
        }
        out.push(`${hero.padEnd(8)} ${label.padEnd(17)} ${kind.padEnd(6)} | ${row.join(' | ')}`);
      }
    }
  }
  delete process.env.NO_COMBO;
  // Kessler's whole night (11 fights), as night.sim builds it.
  const ORDER = ['dock-thug', 'pickpocket', 'nobody-1', 'knife-man', 'crooked-cop', 'moreau', 'corner-boys', 'hired-muscle', 'whitcomb', 'cop-and-thug', 'vivian'];
  for (const off of [true, false]) {
    if (off) process.env.NO_COMBO = '1'; else delete process.env.NO_COMBO;
    let clock = 0, wins = 0, n = 0;
    for (let k = 0; k < RUNS * 2; k++) ORDER.forEach((enc, i) => {
      const [deck] = nightDeck(seedRng(`${k}/${i}`), i, false, [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3][i]);
      const r = playFight({ encounter: enc, deck, seed: k * 100 + i, loop: 3 }); clock += r.minutes; wins += r.outcome === 'won' ? 1 : 0; n++;
    });
    out.push(`kessler whole night, loop 3, ${off ? 'without' : 'with   '} combo cards: ${(clock / (RUNS * 2)).toFixed(1)} min a night, win ${((wins / n) * 100).toFixed(1)}%`);
  }
  delete process.env.NO_COMBO;
  writeFileSync(process.env.OUT ?? '/tmp/combo-fair.txt', out.join('\n'));
});
