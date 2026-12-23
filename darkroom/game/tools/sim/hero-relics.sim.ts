// How much easier exhibits make a night for each hero, against how much tougher the later loops get for them (Dec 23, 2026).
// Exhibits held: about two a night and one from a boss on loops 3, 5 and 7, all kept. Not a pass/fail test.
// Run: HERO=ray RUNS=20 OUT=/tmp/ray.txt npx vitest run --config tools/sim/sim.config.ts tools/sim/hero-relics.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { NIGHT } from '../../src/data/night';
import { RELICS_WAITING, relicPool } from '../../src/data/relics';
import { seedRng, shuffle } from '../../src/engine/rng';
import { STREET_FIGHTS, TABLE_FIGHTS, builtDeck, playFight } from './bot';

RELICS_WAITING.clear();
const RUNS = Number(process.env.RUNS ?? 20), HERO = (process.env.HERO ?? 'ray') as 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt', TOUGH = Number(process.env.TOUGH ?? NIGHT.relicTough);
const held = (loop: number, seed: number): string[] => {
  const pick = (kind: 'plain' | 'boss', n: number): string[] => shuffle(seedRng(`${kind}/${seed}`), relicPool(HERO).filter((r) => r.kind === kind).map((r) => r.id))[0].slice(0, n);
  return [...pick('plain', 2 * (loop - 1)), ...pick('boss', [3, 5, 7].filter((l) => l < loop).length)];
};
test('exhibits per hero', () => {
  const out: string[] = [];
  for (const [side, fights] of [['street', STREET_FIGHTS], ['table', TABLE_FIGHTS]] as const) for (const loop of [2, 5, 8]) for (const ex of [false, true]) {
    let won = 0, lost = 0, k = 0;
    for (const encounter of fights) for (let i = 0; i < RUNS; i++) {
      const [deck] = builtDeck(seedRng(`hr/${i}`), 6, 2, 'mixed', HERO);
      const r = playFight({ encounter, deck, seed: 100 + i, loop, hero: HERO, ...(ex ? { relics: held(loop, i), tough: TOUGH * (loop - 1) } : {}) });
      won += r.outcome === 'won' ? 1 : 0; lost += r.minutesLost; k++;
    }
    out.push(`${HERO.padEnd(8)} ${side.padEnd(6)} loop ${loop} ${ex ? 'exhibits' : 'none    '} won ${((won / k) * 100).toFixed(4)}%  minutes lost ${(lost / k).toFixed(4)}  (${k} fights)`);
  }
  writeFileSync(process.env.OUT ?? '/tmp/hero-relics.txt', out.join('\n') + '\n');
}, 600000);
