// Ray Doyle against Kessler: the same fights, the same bot, decks built the same way. Not a pass/fail test.
// Run: RUNS=40 npx vitest run --config tools/sim/sim.config.ts tools/sim/ray.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, deckOf, playFight, STREET_FIGHTS, TABLE_FIGHTS } from './bot';
import { STARTING_DECK } from '../../src/data/cards';
import { RAY_STARTING_DECK } from '../../src/data/ray';

const RUNS = Number(process.env.RUNS ?? 40);
type Hero = 'kessler' | 'ray';

test('Ray vs Kessler balance', () => {
  const lines: string[] = [];
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  const decks: [string, (h: Hero, s: number) => ReturnType<typeof deckOf>][] = [
    ['starter', (h) => deckOf(h === 'ray' ? RAY_STARTING_DECK : STARTING_DECK)],
    ['early (+4)', (h, s) => builtDeck(seedRng(s), 4, 0, 'mixed', h)[0]],
    ['mid (+8, 2 up)', (h, s) => builtDeck(seedRng(s), 8, 2, 'mixed', h)[0]],
    ['late (+12, 4 up)', (h, s) => builtDeck(seedRng(s), 12, 4, 'mixed', h)[0]],
  ];
  if (!process.env.F2F_ONLY) for (const [label, make] of decks) for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
    for (const hero of ['kessler', 'ray'] as Hero[]) {
      let t = 0, lo = 0, w = 0, k = 0;
      for (const fight of fights) for (let i = 0; i < RUNS; i++) {
        const r = playFight({ encounter: fight, deck: make(hero, i), seed: 2000 + i, loop: 1, hero });
        t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++;
      }
      lines.push(`${label.padEnd(17)} ${kind.padEnd(6)} ${hero.padEnd(8)} turns${f(t / k)}  lost${f(lo / k)}  win${f((w / k) * 100, 0)}%`);
    }
  }
  // the face-to-face: Ray's deck plus 0, 3 or 7 trail cards (they join as memories)
  for (const trail of [0, 1, 3, 5, 7]) {
    let lo = 0, w = 0, t = 0;
    for (let i = 0; i < RUNS; i++) {
      const deck = builtDeck(seedRng(i), 8, 2, 'mixed', 'ray')[0];
      const ids = ['r-ten-o-clock', 'r-the-lighter', 'r-vivian-s-door', 'r-the-chapel', 'r-the-waterfront', 'r-the-studio', 'r-shaw-s-steps'].slice(0, trail);
      ids.forEach((id, j) => deck.push({ uid: 900 + j, id }));
      const r = playFight({ encounter: 'kessler-f2f', deck, seed: 3000 + i, loop: Number(process.env.F2F_LOOP ?? 3), hero: 'ray' });
      t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0;
    }
    lines.push(`kessler-f2f mid deck + ${trail} trail cards   turns${f(t / RUNS)}  lost${f(lo / RUNS)}  win${f((w / RUNS) * 100, 0)}%`);
  }
  console.log(lines.join('\n'));
  writeFileSync(process.env.OUT ?? '/tmp/ray-sim.txt', lines.join('\n'));
});
