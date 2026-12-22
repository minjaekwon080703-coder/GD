// The Dec 22 street enemies next to the older crews: wins, minutes and turns per fight, by deck size and loop (HERO=ray, nora, john or pruitt for their own).
// Run: N=24 OUT=/tmp/faces.txt npx vitest run --config tools/sim/sim.config.ts tools/sim/faces.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { NEW_FACES, PAIRS } from '../../src/data/enemies';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, playFight } from './bot';

const N = Number(process.env.N ?? 24), ONLY = process.env.ONLY?.split(','), HERO = process.env.HERO as 'ray' | 'nora' | 'john' | 'pruitt' | undefined;
const OLD = ['dock-thug', 'hired-muscle', 'pickpocket', 'knife-man', 'crooked-cop', 'corner-boys', 'washed-up-boxer', 'shutterbug', 'card-sharp', 'vice-sergeant'];
const AT: [wins: number, loop: number][] = [[1, 2], [3, 3], [5, 5], [7, 8]]; // cards won so far that night, and the loop

test('faces report', () => {
  const out: string[] = ['encounter          ' + AT.map(([w, l]) => `loop ${l}, ${w} cards won`.padEnd(30)).join('')];
  for (const [name, list] of [['OLD', OLD], ['NEW', [...NEW_FACES.filter((x) => !x.hero || x.hero === (HERO ?? 'kessler')).map((x) => x.id), ...(HERO ? [] : ['list-man'])]], ['PAIRS', [...PAIRS]]] as const) {
    const sum = AT.map(() => [0, 0, 0]);
    for (const enc of list.filter((x) => !ONLY || ONLY.includes(x))) {
      out.push(enc.padEnd(19) + AT.map(([wins, loop], a) => {
        let won = 0, min = 0, turns = 0;
        for (let k = 0; k < N; k++) {
          const [deck] = builtDeck(seedRng(`faces/${wins}/${k}`), wins, Math.floor(wins / 3), 'mixed', HERO);
          const r = playFight({ encounter: enc, deck, seed: k * 31 + loop, loop, ...(HERO ? { hero: HERO } : {}) });
          if (r.outcome === 'won') won++;
          min += r.minutes; turns += (r as unknown as { turns?: number }).turns ?? 0;
        }
        sum[a]![0]! += won / N; sum[a]![1]! += min / N; sum[a]![2]!++;
        return `${Math.round(won / N * 100)}% won, ${(min / N).toFixed(1)} min, ${(turns / N).toFixed(1)} t`.padEnd(30);
      }).join(''));
    }
    if (sum[0]![2]) out.push(`${name} average`.padEnd(19) + sum.map(([w, m, c]) => `${Math.round(w! / c! * 100)}% won, ${(m! / c!).toFixed(1)} min`.padEnd(30)).join('') + '\n');
  }
  writeFileSync(process.env.OUT ?? '/tmp/faces.txt', out.join('\n') + '\n');
}, 600000);
