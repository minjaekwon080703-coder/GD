// How often each fight effect turns up for Kessler (Dec 22, 2026: "I haven't seen Rattled too often").
// Plays fights with decks of 0, 3, 6 and 9 won cards and counts, per effect, the share of fights where it appeared.
// A careful player: the bot's one-step look-ahead, plus a small worth for each turn of a status.
// Run: N=6 OUT=/tmp/effects.txt npx vitest run --config tools/sim/sim.config.ts tools/sim/effects.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { alive, fightResult, incoming, startFight, stepFight } from '../../src/engine/fight';
import { ENCOUNTERS } from '../../src/data/enemies';
import { seedRng } from '../../src/engine/rng';
import type { Event, Fight } from '../../src/engine/types';
import { builtDeck, candidates } from './bot';

const N = Number(process.env.N ?? 6);
const STREET = ['dock-thug', 'pickpocket', 'knife-man', 'crooked-cop', 'corner-boys', 'hired-muscle', 'cop-and-thug', 'washed-up-boxer', 'shutterbug', 'card-sharp', 'the-tail'];
const TABLE = ['moreau', 'vivian', 'whitcomb', 'deacon', 'nobody-1'];

function score(f: Fight): number {
  if ((f.outcome as string) === 'won') return 1e6 - f.minutesLost * 10;
  if (f.outcome) return -1e6;
  const foes = alive(f);
  const st = foes.reduce((s, e) => s + Object.values(e.statuses).reduce((a, n) => a + Math.min(n, 4) * 2.5, 0) + Math.min(e.hp, (e.cracking ?? 0) * ((e.cracking ?? 0) + 1) / 2) * .8, 0);
  return -foes.reduce((s, e) => s + Math.max(0, e.hp), 0) - incoming(f).reduce((s, r) => s + r.lost, 0) * 1.3 + st + f.habitsPlayed.length * 6 + f.edge * 3 + f.cool * 3 + f.hand.length * .5;
}
const nameOf = (e: Event): string | null => {
  if (e.t === 'status') return e.s === 'dazed' || e.s === 'sweating' ? 'Rattled' : e.s === 'winded' || e.s === 'flustered' ? 'Off balance' : e.s;
  if (e.t === 'buff') return e.what === 'edge' ? 'Edge' : e.what === 'cool' ? 'Cool' : null;
  if (e.t === 'crack') return 'Cracking';
  if (e.t === 'onMe') return e.s === 'rattled' ? 'Rattled (you)' : 'Off balance (you)';
  if (e.t === 'enraged') return 'Edge (them)';
  if (e.t === 'wound') return 'Wound';
  if (e.t === 'echo') return 'Echo';
  return null;
};

test('how often each effect turns up', () => {
  const out: string[] = [];
  for (const kind of ['street', 'interrogation'] as const) for (const wins of [0, 3, 6, 9]) {
    const seen: Record<string, number> = {}; let fights = 0, won = 0, minutes = 0, turns = 0;
    for (const enc of (kind === 'street' ? STREET : TABLE).filter((x) => ENCOUNTERS[x])) for (let k = 0; k < N; k++) {
      const [deck] = builtDeck(seedRng(`fx/${enc}/${wins}/${k}`), wins, Math.floor(wins / 3), 'mixed');
      let f = startFight({ encounter: enc, deck, rng: seedRng(k * 77 + wins), minutesLeft: 480, loop: 1 + Math.floor(wins / 3), late: k % 2 === 1 }).state;
      const here = new Set<string>();
      const take = (evs: Event[]): void => { for (const e of evs) { const n = nameOf(e); if (n) here.add(n); } };
      for (let g = 0; g < 600 && f.phase === 'player'; g++) {
        const base = score(f); let best: { s: number; r: { state: Fight; events: Event[] } } | null = null;
        for (const a of candidates(f)) { const r = stepFight(f, a); if (r.error) continue; const s = score(r.state); if (!best || s > best.s) best = { s, r }; }
        const r = best && best.s > base - .01 && g < 560 ? best.r : stepFight(f, { t: 'end' });
        take(r.events); f = r.state;
      }
      fights++; turns += f.turn; if (f.outcome) { const res = fightResult(f); minutes += res.minutes; if (res.outcome === 'won') won++; }
      for (const n of here) seen[n] = (seen[n] ?? 0) + 1;
    }
    out.push(`${kind.padEnd(13)} ${wins} cards won: ${fights} fights, won ${Math.round(won / fights * 100)}%, ${(minutes / fights).toFixed(1)} min, ${(turns / fights).toFixed(1)} turns | ` +
      Object.entries(seen).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${Math.round(c / fights * 100)}%`).join(', '));
  }
  console.log(out.join('\n'));
  if (process.env.OUT) writeFileSync(process.env.OUT, out.join('\n') + '\n');
}, 600000);
