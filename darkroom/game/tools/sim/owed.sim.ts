// Side case favors owed (December 11, 2026): how much a night gets easier with them, for all five heroes.
// A rough night of 11 fights (street and table, the deck growing), played by the bot with and without favors.
// Russo: +1 Nerve turn 1 in street fights; Danny -10 Grit every street fight; switchboard -12 Composure every interrogation.
// Map favors are counted in minutes: Gus's ferry saves one lane crossing (20), Mrs. Feld's nephew one knockout (30).
// Run: NIGHTS=40 npx vitest run --config tools/sim/sim.config.ts tools/sim/owed.sim.ts   Not a pass/fail test.
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { FIGHT } from '../../src/data/tuning';
import { NIGHT } from '../../src/data/night';
import { seedRng } from '../../src/engine/rng';
import { builtDeck, playFight } from './bot';

type Hero = 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt';
const NIGHTS = Number(process.env.NIGHTS ?? 30);
const ORDER = ['dock-thug', 'pickpocket', 'nobody-1', 'knife-man', 'crooked-cop', 'moreau', 'corner-boys', 'hired-muscle', 'whitcomb', 'cop-and-thug', 'vivian'];
const TABLE = new Set(['nobody-1', 'moreau', 'whitcomb', 'vivian']);
const GRIT = 10, COMPOSURE = 12;

function night(hero: Hero, owed: string[], loop: number) {
  let clock = 0, wins = 0, kos = 0;
  for (let k = 0; k < NIGHTS; k++) {
    const street = owed.includes('fixed'), table = owed.includes('switchboard'); let ko = false;
    ORDER.forEach((enc, i) => {
      const [deck] = builtDeck(seedRng(`${hero}/${k}/${i}`), i, Math.floor(i / 3), 'mixed', hero);
      const first = (owed.includes('stock') ? 1 : 0) + (owed.includes('shakedown') && !TABLE.has(enc) ? 1 : 0);
      const hp = TABLE.has(enc) ? (table ? -COMPOSURE : 0) : (street ? -GRIT : 0);
      const r = playFight({ encounter: enc, deck, seed: k * 100 + i, loop, hero, maxNerve: 3 + (owed.includes('room512') ? 1 : 0), firstTurnNerve: first, ...(hp ? { extra: { hp } } : {}) });
      clock += r.minutes; wins += r.outcome === 'won' ? 1 : 0;
      if (r.outcome === 'knockedOut') { kos++; if (owed.includes('watch') && !ko) ko = true; else clock += FIGHT.knockoutSleep; }
    });
    if (owed.includes('ferry')) clock -= NIGHT.walkCross;
  }
  return { clock: clock / NIGHTS, win: wins / (NIGHTS * ORDER.length), kos: kos / NIGHTS };
}

test('favors owed', () => {
  const sets: [string, string[]][] = [
    ['none', []], ['Mac (+1 Nerve turn 1)', ['stock']], ['Russo (+1 turn 1, street)', ['shakedown']], ['Danny (-10 Grit, every street)', ['fixed']],
    ['switchboard (-12 Comp., every table)', ['switchboard']], ['512 (+1 max Nerve)', ['room512']], ['Mrs. Feld (KO free)', ['watch']], ['Gus (ferry)', ['ferry']],
    ['3 typical', ['stock', 'shakedown', 'ferry']], ['all fight + map', ['stock', 'shakedown', 'fixed', 'switchboard', 'room512', 'watch', 'ferry']],
  ];
  const out: string[] = [];
  for (const loop of (process.env.LOOPS ?? '3').split(',').map(Number)) for (const hero of (process.env.HEROES ?? 'kessler,ray,nora,john,pruitt').split(',') as Hero[]) {
    const base = night(hero, [], loop);
    out.push(`${hero.toUpperCase()}  loop ${loop}   favor                     night min   saved   win%   knockouts`);
    for (const [label, ids] of sets) {
      const r = ids.length ? night(hero, ids, loop) : base;
      out.push(`  ${label.padEnd(36)} ${r.clock.toFixed(1).padStart(7)} ${(base.clock - r.clock).toFixed(1).padStart(7)} ${(r.win * 100).toFixed(0).padStart(5)}% ${r.kos.toFixed(2).padStart(8)}`);
    }
    out.push('');
  }
  console.log(out.join('\n'));
  writeFileSync(process.env.OUT ?? '/tmp/owed-sim.txt', out.join('\n'));
});
