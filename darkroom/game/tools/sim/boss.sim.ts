// Boss check (Dec 17, longer runs): win % and minutes for each boss, with the decks a night builds by the time you
// reach him (a few wins in, deck resets each dawn). Not a pass/fail test.
// Run: OUT=/tmp/boss.txt npx vitest run --config tools/sim/sim.config.ts tools/sim/boss.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, playFight } from './bot';

const N = Number(process.env.N ?? 40);
const BOSSES: [string, number[]][] = [['coyle', [3, 6, 9]], ['deacon', [3, 6, 9]], ['shaw', [6]], ['old-self-denial', [6]], ['old-self-anger', [6]], ['shaw-patrol', [3, 6]], ['moreau', [2, 5]], ['vivian', [3, 6]], ['whitcomb', [3, 6]], ['nobody-1', [6]]];
test('bosses', () => {
  const out: string[] = [];
  for (const [enc, loops] of BOSSES) for (const loop of loops) for (const [label, adds, ups] of [['3 wins', 3, 1], ['6 wins', 6, 2], ['9 wins', 9, 3]] as const) {
    let won = 0, mins = 0, wonMins = 0, stall = 0;
    for (let i = 0; i < N; i++) {
      const [d] = builtDeck(seedRng(`b${i}/${loop}`), adds, ups, 'mixed');
      const deck = enc === 'old-self-denial' ? [...d, ...['how-i-did-it', 'why-i-did-it', 'when-i-did-it'].map((id, k) => ({ uid: 950 + k, id }))] : d;
      let r: ReturnType<typeof playFight>;
      try { r = playFight({ encounter: enc, deck, seed: 7000 + i, loop }); } catch { stall++; continue; } // the bot stalled out (no result)
      mins += r.minutes; if (r.outcome === 'won') { won++; wonMins += r.minutes; }
    }
    out.push(`${enc.padEnd(16)} loop ${loop} ${label}: won ${Math.round((100 * won) / N)}%, ${(mins / N).toFixed(0)} min a fight (${won ? (wonMins / won).toFixed(0) : '-'} when won)${stall ? `, bot stalled ${stall}` : ''}`);
  }
  writeFileSync(process.env.OUT ?? '/tmp/boss.txt', out.join('\n') + '\n');
});
