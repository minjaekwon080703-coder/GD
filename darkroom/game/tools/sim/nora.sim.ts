// Nora Malone against Kessler: the same fights, the same bot, decks built the same way. Not a pass/fail test.
// Run: RUNS=40 npx vitest run --config tools/sim/sim.config.ts tools/sim/nora.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, deckOf, playFight, STREET_FIGHTS, TABLE_FIGHTS } from './bot';
import { STARTING_DECK } from '../../src/data/cards';
import { NORA_STARTING_DECK } from '../../src/data/nora';

const RUNS = Number(process.env.RUNS ?? 40);
type Hero = 'kessler' | 'nora';

test('Nora vs Kessler balance', () => {
  const lines: string[] = [];
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  const decks: [string, (h: Hero, s: number) => ReturnType<typeof deckOf>][] = [
    ['starter', (h) => deckOf(h === 'nora' ? NORA_STARTING_DECK : STARTING_DECK)],
    ['early (+4)', (h, s) => builtDeck(seedRng(s), 4, 0, 'mixed', h)[0]],
    ['mid (+8, 2 up)', (h, s) => builtDeck(seedRng(s), 8, 2, 'mixed', h)[0]],
    ['late (+12, 4 up)', (h, s) => builtDeck(seedRng(s), 12, 4, 'mixed', h)[0]],
  ];
  if (!process.env.DEWEY_ONLY) for (const [label, make] of decks) for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
    for (const hero of ['kessler', 'nora'] as Hero[]) {
      let t = 0, lo = 0, w = 0, k = 0, u = 0;
      for (const fight of fights) for (let i = 0; i < RUNS; i++) {
        const r = playFight({ encounter: fight, deck: make(hero, i), seed: 2000 + i, loop: 1, hero });
        t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++; u += (r as { undertow?: number }).undertow ?? 0;
      }
      lines.push(`${label.padEnd(17)} ${kind.padEnd(6)} ${hero.padEnd(8)} turns${f(t / k)}  lost${f(lo / k)}  win${f((w / k) * 100, 0)}%` + (hero === 'nora' ? `  undertow after${f(u / k)}` : ''));
    }
  }
  // Dewey, cornered: mid deck, at each Undertow tier
  for (const under of [10, 40, 70]) for (const seen of [0, 2, 4]) {
    let lo = 0, w = 0, t = 0;
    for (let i = 0; i < RUNS; i++) {
      const deck = builtDeck(seedRng(i), 8, 2, 'mixed', 'nora')[0];
      const r = playFight({ encounter: 'dewey', deck, seed: 3000 + i, loop: 3, hero: 'nora', undertow: under, sightings: seen });
      t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0;
    }
    lines.push(`dewey mid deck, undertow ${String(under).padStart(2)}, ${seen} sightings   turns${f(t / RUNS)}  lost${f(lo / RUNS)}  win${f((w / RUNS) * 100, 0)}%`);
  }
  console.log(lines.join('\n'));
  writeFileSync(process.env.OUT ?? '/tmp/nora-sim.txt', lines.join('\n'));
});
