// John Malone against Kessler: the same fights, the same bot, decks built the same way. Not a pass/fail test.
// Run: RUNS=40 npx vitest run --config tools/sim/sim.config.ts tools/sim/john.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, deckOf, playFight, STREET_FIGHTS, TABLE_FIGHTS } from './bot';
import { STARTING_DECK } from '../../src/data/cards';
import { JOHN_STARTING_DECK } from '../../src/data/john';

const RUNS = Number(process.env.RUNS ?? 40);
type Hero = 'kessler' | 'john';

test('John vs Kessler balance', () => {
  const lines: string[] = [];
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  const decks: [string, (h: Hero, s: number) => ReturnType<typeof deckOf>][] = [
    ['starter', (h) => deckOf(h === 'john' ? JOHN_STARTING_DECK : STARTING_DECK)],
    ['early (+4)', (h, s) => builtDeck(seedRng(s), 4, 0, 'mixed', h)[0]],
    ['mid (+8, 2 up)', (h, s) => builtDeck(seedRng(s), 8, 2, 'mixed', h)[0]],
    ['late (+12, 4 up)', (h, s) => builtDeck(seedRng(s), 12, 4, 'mixed', h)[0]],
  ];
  for (const [label, make] of decks) for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
    for (const hero of ['kessler', 'john'] as Hero[]) {
      let t = 0, lo = 0, w = 0, k = 0, u = 0;
      for (const fight of fights) for (let i = 0; i < RUNS; i++) {
        const r = playFight({ encounter: fight, deck: make(hero, i), seed: 2000 + i, loop: 1, hero });
        t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++; u += (r as { drink?: number }).drink ?? 0;
      }
      lines.push(`${label.padEnd(17)} ${kind.padEnd(6)} ${hero.padEnd(8)} turns${f(t / k)}  lost${f(lo / k)}  win${f((w / k) * 100, 0)}%` + (hero === 'john' ? `  drink after${f(u / k)}` : ''));
    }
  }
  // Drink: the same mid deck starting dry, lit (Drink 6) and near the edge (Drink 8)
  for (const drink of [2, 6, 8]) for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
    let lo = 0, w = 0, t = 0, k = 0, bo = 0;
    for (const fight of fights) for (let i = 0; i < RUNS; i++) {
      const r = playFight({ encounter: fight, deck: builtDeck(seedRng(i), 8, 2, 'mixed', 'john')[0], seed: 4000 + i, loop: 1, hero: 'john', drink });
      t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++; bo += (r as { blackout?: boolean }).blackout ? 1 : 0;
    }
    lines.push(`mid deck, Drink ${drink}, ${kind.padEnd(6)}   turns${f(t / k)}  lost${f(lo / k)}  win${f((w / k) * 100, 0)}%  blackouts${f((bo / k) * 100, 0)}%`);
  }
  console.log(lines.join('\n'));
  writeFileSync(process.env.OUT ?? '/tmp/john-sim.txt', lines.join('\n'));
});

