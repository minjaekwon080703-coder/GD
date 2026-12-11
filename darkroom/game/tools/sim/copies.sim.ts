// The pawn shop's A COPY: the same decks with and without a few copies of the bot's best card for that kind of fight, for all five playables.
// Run: RUNS=40 npx vitest run --config tools/sim/sim.config.ts tools/sim/copies.sim.ts   (writes OUT, default /tmp/copies.txt)
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, playFight, STREET_FIGHTS, TABLE_FIGHTS } from './bot';

const RUNS = Number(process.env.RUNS ?? 40);
const HEROES = ['kessler', 'ray', 'nora', 'john', 'pruitt'] as const;

test('pawn shop copies', () => {
  const lines: string[] = ['deck              side   hero     copies  turns   lost   win'];
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  const decks: [string, number, number, number][] = [['mid (+8, 2 up)', 8, 2, 2], ['late (+12, 4 up)', 12, 4, 3]];
  for (const [label, adds, ups, copies] of decks) for (const [kind, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) {
    for (const hero of HEROES) for (const c of [0, copies]) {
      let t = 0, lo = 0, w = 0, k = 0;
      for (const fight of fights) for (let i = 0; i < RUNS; i++) {
        const r = playFight({ encounter: fight, deck: builtDeck(seedRng(i), adds, ups, 'mixed', hero, c, kind === 'street' ? 'street' : 'interrogation')[0], seed: 2000 + i, loop: 1, hero });
        t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++;
      }
      lines.push(`${label.padEnd(17)} ${kind.padEnd(6)} ${hero.padEnd(8)} ${String(c).padStart(4)}  ${f(t / k)} ${f(lo / k)} ${f((w / k) * 100, 0)}%`);
    }
  }
  writeFileSync(process.env.OUT ?? '/tmp/copies.txt', lines.join('\n'));
});
