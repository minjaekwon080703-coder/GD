// Each hero's own stances (data/stances.ts), held the whole fight, against no stance. Not a pass/fail test.
// Run: RUNS=30 npx vitest run --config tools/sim/sim.config.ts tools/sim/stances.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, playFight, TABLE_FIGHTS } from './bot';

const RUNS = Number(process.env.RUNS ?? 30);
const HEROES = ['kessler', 'ray', 'nora', 'john', 'pruitt'] as const;

test('stances by hero', () => {
  const lines: string[] = [];
  const f = (n: number, d = 1) => n.toFixed(d).padStart(6);
  for (const hero of HEROES.filter((h) => !process.env.HEROES || process.env.HEROES.split(',').includes(h))) for (const stance of [undefined, 'lean', 'sit', 'stand'] as const) {
    let t = 0, lo = 0, w = 0, k = 0, drink = 0, und = 0;
    for (const fight of TABLE_FIGHTS) for (let i = 0; i < RUNS; i++) {
      const r = playFight({ encounter: fight, deck: builtDeck(seedRng(i), 8, 2, 'interrogation', hero)[0], seed: 6000 + i, loop: 1, hero, ...(stance ? { stance } : {}) });
      t += r.turns; lo += r.minutesLost; w += r.outcome === 'won' ? 1 : 0; k++;
      drink += (r as { drink?: number }).drink ?? 0; und += (r as { undertow?: number }).undertow ?? 0;
    }
    lines.push(`${hero.padEnd(8)} ${(stance ?? 'none').padEnd(6)} turns${f(t / k)}  lost${f(lo / k)}  win${f((w / k) * 100, 0)}%` + (hero === 'john' ? `  drink${f(drink / k)}` : hero === 'nora' ? `  undertow${f(und / k)}` : ''));
  }
  writeFileSync(process.env.HEROES ? '/tmp/stances-part.txt' : 'tools/sim/stances-sim.txt', lines.join('\n') + '\n');
  console.log(lines.join('\n'));
}, 900_000);
