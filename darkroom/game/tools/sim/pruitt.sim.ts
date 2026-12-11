// Harold Pruitt against Kessler: the same fights, the same bot, decks built the same way. Not a pass/fail test.
// Run: RUNS=40 npx vitest run --config tools/sim/sim.config.ts tools/sim/pruitt.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, deckOf, playFight, STREET_FIGHTS, TABLE_FIGHTS } from './bot';
import { STARTING_DECK } from '../../src/data/cards';
import { PRUITT_STARTING_DECK } from '../../src/data/pruitt';

const RUNS = Number(process.env.RUNS ?? 40);
type Hero = 'kessler' | 'pruitt';

test('Pruitt vs Kessler balance', () => {
  const lines: string[] = [];
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  const decks: [string, (h: Hero, s: number) => ReturnType<typeof deckOf>][] = [
    ['starter', (h) => deckOf(h === 'pruitt' ? PRUITT_STARTING_DECK : STARTING_DECK)],
    ['early (+4)', (h, s) => builtDeck(seedRng(s), 4, 0, 'mixed', h)[0]],
    ['mid (+8, 2 up)', (h, s) => builtDeck(seedRng(s), 8, 2, 'mixed', h)[0]],
    ['late (+12, 4 up)', (h, s) => builtDeck(seedRng(s), 12, 4, 'mixed', h)[0]],
  ];
  for (const [label, make] of decks) for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
    for (const hero of ['kessler', 'pruitt'] as Hero[]) {
      let t = 0, lo = 0, w = 0, k = 0;
      for (const fight of fights) for (let i = 0; i < RUNS; i++) {
        const r = playFight({ encounter: fight, deck: make(hero, i), seed: 2000 + i, loop: 1, hero });
        t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++;
      }
      lines.push(`${label.padEnd(17)} ${kind.padEnd(6)} ${hero.padEnd(8)} turns${f(t / k)}  lost${f(lo / k)}  win${f((w / k) * 100, 0)}%` );
    }
  }
  // Pruitt across a table: a suspect who holds facts (Whitcomb's 1, 2, 5), with and without a witness, Fees at 0 / 60.
  for (const [lab, extra] of [['holds 3 facts', { holds: [1, 2, 5] }], ['holds 3, witness', { holds: [1, 2, 5], witness: true }], ['Deacon 60', { deacon: 60 }], ['Friend 60', { friend: 60 }]] as const) {
    for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
      let lo = 0, w = 0, t = 0, k = 0;
      for (const fight of fights) for (let i = 0; i < RUNS; i++) {
        const r = playFight({ encounter: fight, deck: builtDeck(seedRng(i), 8, 2, 'mixed', 'pruitt')[0], seed: 4000 + i, loop: 1, hero: 'pruitt', ...extra, holds: 'holds' in extra ? [...extra.holds] : [] });
        t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++;
      }
      lines.push(`mid deck, ${lab.padEnd(16)} ${kind.padEnd(6)} turns${f(t / k)}  lost${f(lo / k)}  win${f((w / k) * 100, 0)}%`);
    }
  }
  console.log(lines.join('\n'));
  writeFileSync(process.env.OUT ?? '/tmp/pruitt-sim.txt', lines.join('\n'));
});

