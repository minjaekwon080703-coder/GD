// Silver odds (Dec 18): how often a reward screen offers a silver card, by fight side. Exact copy of rollCards' paper roll
// (re-roll when a paper has nothing left), Kessler's pool. SETS='{"x":{"street":[...],"interrogation":[...]}}' adds trial odds.
// Run: npx vitest run --config tools/sim/sim.config.ts tools/sim/silver.sim.ts
import { test } from 'vitest';
import { PAPER_ODDS } from '../../src/data/night';
import { REWARD_POOL } from '../../src/data/cards';
import type { CardDef } from '../../src/engine/types';
const sideOk = (d: CardDef, side: string | null) => !side || d.side === side || d.side === 'both';
function screen(odds: [string, number][], side: string, count = 3): string[] {
  const out: CardDef[] = [];
  const tot = odds.reduce((a, b) => a + b[1], 0);
  for (let i = 0; i < count; i++) {
    let pick: CardDef | undefined;
    for (let t = 0; t < 30 && !pick; t++) {
      let r = Math.random() * tot, paper = odds[0][0];
      for (const [p, w] of odds) { if ((r -= w) < 0) { paper = p; break; } }
      const pool = REWARD_POOL.filter((d) => d.paper === paper && sideOk(d, i < 2 ? side : null) && !out.includes(d));
      if (pool.length) pick = pool[Math.floor(Math.random() * pool.length)];
    }
    out.push(pick!);
  }
  return out.map((d) => d.paper);
}
const SETS: Record<string, Record<string, [string, number][]>> = {
  now: PAPER_ODDS as unknown as Record<string, [string, number][]>,
  ...JSON.parse(process.env.SETS ?? '{}'),
};
test('silver', () => {
  const c: Record<string, number> = {};
  for (const d of REWARD_POOL) c[d.paper + '/' + d.side] = (c[d.paper + '/' + d.side] ?? 0) + 1;
  process.stderr.write("\n" + JSON.stringify(c));
  const N = 200000;
  for (const [name, s] of Object.entries(SETS)) for (const side of ['street', 'interrogation']) {
    const k: Record<string, number> = {}; let any = 0;
    for (let i = 0; i < N; i++) { const p = screen(s[side]!, side); p.forEach((x) => (k[x] = (k[x] ?? 0) + 1)); if (p.includes('silver')) any++; }
    process.stderr.write("\n"+[name, side, 'screen w/ silver %', (100 * any / N).toFixed(4), 'per-slot %', Object.entries(k).map(([a, b]) => a + ' ' + (100 * b / N / 3).toFixed(3)).join(' | ')].join(' '));
  }
});
