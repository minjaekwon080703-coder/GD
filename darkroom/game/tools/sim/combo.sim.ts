// One-turn ceiling check (not a pass/fail test): how much damage can a deck deal in its best single turn?
// A beam search plays each turn's cards every way it can (keeping the best few lines) and records the turn's
// top damage to the main opponent; the normal bot then plays the turn for real. A hill climb hunts for the
// deck with the highest ceiling per hero and side. Run: npx vitest run --config tools/sim/sim.config.ts tools/sim/combo.sim.ts
import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
import { CARDS, COMBO_CARDS, REWARD_POOL, STARTING_DECK } from '../../src/data/cards';
import { RAY_REWARDS, RAY_STARTING_DECK } from '../../src/data/ray';
import { NORA_REWARDS, NORA_STARTING_DECK } from '../../src/data/nora';
import { JOHN_REWARDS, JOHN_STARTING_DECK } from '../../src/data/john';
import { PRUITT_REWARDS, PRUITT_STARTING_DECK } from '../../src/data/pruitt';
import { startFight, stepFight } from '../../src/engine/fight';
import { seedRng, nextInt, type Rng } from '../../src/engine/rng';
import { builtDeck, candidates, isCombo } from './bot';
import type { CardDef, CardInst, Fight } from '../../src/engine/types';

type Hero = 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt';
const START: Record<Hero, readonly string[]> = { kessler: STARTING_DECK, ray: RAY_STARTING_DECK, nora: NORA_STARTING_DECK, john: JOHN_STARTING_DECK, pruitt: PRUITT_STARTING_DECK };
// NO_COMBO=1: the pools without the combo cards (Dec 11, 2026), for the before/after.
const off = (p: readonly CardDef[]) => (process.env.NO_COMBO ? p.filter((d) => !isCombo(d)) : p);
const POOL: Record<Hero, readonly CardDef[]> = { kessler: off(REWARD_POOL), ray: off([...RAY_REWARDS, ...COMBO_CARDS]), nora: off([...NORA_REWARDS, ...COMBO_CARDS]), john: off([...JOHN_REWARDS, ...COMBO_CARDS]), pruitt: off([...PRUITT_REWARDS, ...COMBO_CARDS]) };
const W = Number(process.env.BEAM ?? 10), SEEDS = Number(process.env.SEEDS ?? 3), ITERS = Number(process.env.ITERS ?? 50), TURNS = 7;

function begin(hero: Hero, encounter: string, deck: CardInst[], seed: number): Fight {
  return startFight({ encounter, deck, rng: seedRng(seed), minutesLeft: 480, loop: 1, late: false, extra: { hp: 4000 },
    ...(hero === 'ray' ? { hero: 'ray' as const, word: 0, loyaltyTier: 1, medal: true } : {}),
    ...(hero === 'nora' ? { hero: 'nora' as const, undertow: 0, sightings: 0 } : {}),
    ...(hero === 'john' ? { hero: 'john' as const, drink: 2, heat: 4, haze: 0, notesBefore: 0, notesLanded: 0, noteSlots: 1, stopNotes: [], flaskFull: false, keepsakes: ['old-flask'] } : {}),
    ...(hero === 'pruitt' ? { hero: 'pruitt' as const, facts: 0, holds: [], heldOnRecord: false, deacon: 0, friend: 0, witness: false, pass: false, memories: [] } : {}) } as never).state;
}
const hp = (f: Fight) => f.enemies[0]!.hp;
const ownHand = (f: Fight) => f.hand.length;

/** The most damage to the main opponent this turn, over the best W lines of play. */
function bestTurn(f0: Fight): number {
  const hp0 = hp(f0);
  let beam = [f0], best = 0;
  for (let depth = 0; depth < 16 && beam.length; depth++) {
    const next: [number, Fight][] = [];
    for (const s of beam) for (const a of candidates(s)) {
      const r = stepFight(s, a);
      if (r.error) continue;
      const d = hp0 - hp(r.state);
      if (d > best) best = d;
      if (r.state.phase === 'player') next.push([d + r.state.nerve * 5 + ownHand(r.state) * 2 + (r.state.edge ?? 0) * 3, r.state]);
    }
    next.sort((a, b) => b[0] - a[0]);
    beam = next.slice(0, W).map((x) => x[1]);
  }
  return best;
}

/** The bot's ordinary play for one turn (same rule as playFight). */
function botTurn(f: Fight, score: (f: Fight) => number): Fight {
  let guard = 0;
  while (f.phase === 'player' && guard++ < 60) {
    const base = score(f);
    let bestS = -Infinity, bestF: Fight | null = null;
    for (const a of candidates(f)) { const r = stepFight(f, a); if (r.error) continue; const s = score(r.state); if (s > bestS) { bestS = s; bestF = r.state; } }
    if (bestF && bestS > base - 0.01) { f = bestF; continue; }
    break;
  }
  return f.phase === 'player' ? stepFight(f, { t: 'end' }).state : f;
}
// Plain greedy score: damage dealt and resources kept (the full bot also weighs minutes; here the target can't die).
const plain = (f: Fight) => -hp(f) + f.habitsPlayed.length * 6 + (f.edge ?? 0) * 3 + (f.cool ?? 0) * 3 + f.hand.length * 0.5 + (f.hero === 'nora' ? (f.enemies[0]!.owed ?? 0) * 3 : 0) + (f.hero === 'pruitt' && f.line?.open ? 2 + f.line.steps * 2.5 : 0);

/** Best single turn in a fight, and which turn it came. */
const BY = Number(process.env.BY ?? 3); // the turn the big one must come by
function ceiling(hero: Hero, enc: string, deck: CardInst[], seed: number): [number, number] {
  let f = begin(hero, enc, deck, seed), early = 0, top = 0;
  for (let t = 1; t <= TURNS && f.phase === 'player'; t++) {
    const b = bestTurn(f);
    top = Math.max(top, b); if (t <= BY) early = Math.max(early, b);
    f = botTurn(f, plain);
  }
  return [early, top];
}
let lastTop = 0;
const evalDeck = (hero: Hero, enc: string, ids: string[]) => {
  let s = 0; lastTop = 0;
  for (let i = 0; i < SEEDS; i++) { const c = ceiling(hero, enc, ids.map((id, k) => ({ uid: k + 1, id, ...(k >= START[hero].length - cutsOf(hero, ids) && CARDS[id]!.canUpgrade !== false ? { up: true } : {}) })), 900 + i); s += c[0]; lastTop += c[1] / SEEDS; }
  return s / SEEDS;
};
// Added cards sit after the remaining starters; everything added is upgraded.
const cutsOf = (hero: Hero, ids: string[]) => START[hero].length - ids.filter((id, k) => k < START[hero].length && START[hero].includes(id)).length;

let topOfBest = 0;
function climb(hero: Hero, side: 'street' | 'interrogation', enc: string, rng: Rng): [number, string[]] {
  const pool = POOL[hero].filter((d) => (d.side === side || d.side === 'both') && !d.fx.some((e) => e.k === 'loseHalf')).map((d) => d.id);
  const pick = (): string => { let j: number; [j, rng] = nextInt(rng, 0, pool.length - 1); return pool[j]!; };
  // SEED_COMBO=1: start from a deck built around the hero's own combo cards (what a player going for it would do).
  const SEEDS_FOR: Record<Hero, string[]> = {
    kessler: ['haymaker', 'rhythm', 'pick-it-back-up', 'double-down', 'sleight-of-hand', 'cheap-shot'],
    ray: ['r-ride-along', 'r-book-him', 'r-book-him', 'r-back-on-the-beat', 'r-shift-change', 'r-revolving-door', 'pick-it-back-up'],
    nora: ['n-interest-on-interest', 'n-call-in-the-whole-debt', 'n-keep-the-receipt', 'n-the-whole-column', 'n-sins-of-the-fathers', 'double-down'],
    john: ['j-bottoms-up', 'j-last-orders', 'j-same-again', 'j-swig', 'j-hair-of-the-dog', 'double-down'],
    pruitt: ['p-long-cross', 'p-closing-argument', 'p-back-to-the-witness', 'p-isn-t-it-true', 'p-isn-t-it-true', 'p-hand-that-feeds', 'double-down'],
  };
  const seeded = process.env.SEED_COMBO ? SEEDS_FOR[hero].filter((id) => CARDS[id] && (CARDS[id]!.side === side || CARDS[id]!.side === 'both' || CARDS[id]!.twin)) : [];
  let starters = [...START[hero]], adds = [...seeded, ...Array.from({ length: 10 - Math.min(10, seeded.length) }, pick)].slice(0, Math.max(10, seeded.length));
  const make = (s: string[], a: string[]) => [...s, ...a];
  let best = evalDeck(hero, enc, make(starters, adds)); topOfBest = lastTop;
  for (let it = 0; it < ITERS; it++) {
    let s = [...starters], a = [...adds], r: number;
    [r, rng] = nextInt(rng, 0, 9);
    if (r < 2 && s.length > START[hero].length - 5) { let j: number; [j, rng] = nextInt(rng, 0, s.length - 1); s.splice(j, 1); }
    else if (r < 3 && s.length < START[hero].length) s.push(START[hero][s.length]!);
    else { let j: number; [j, rng] = nextInt(rng, 0, a.length - 1); if (r === 9 && a.length < 14) a.push(pick()); else a[j] = pick(); }
    if (a.filter((x) => x === a[0]).length > 2) continue;
    const v = evalDeck(hero, enc, make(s, a));
    if (v >= best) { best = v; starters = s; adds = a; topOfBest = lastTop; }
  }
  return [best, make(starters, adds)];
}

test('one-turn ceiling', () => {
  const heroes = (process.env.HEROES ?? 'kessler,ray,nora,john,pruitt').split(',') as Hero[];
  const lines: string[] = [];
  for (const hero of heroes) for (const [side, enc] of [['street', 'shaw'], ['interrogation', 'kessler-f2f']] as const) {
    // Ordinary decks the way the night builds them: best single turn, averaged.
    const ord: string[] = [];
    for (const [label, adds, ups] of [['mid', 8, 2], ['late', 12, 4]] as const) {
      let s = 0, n = 0, mx = 0, ta = 0;
      for (let i = 0; i < 8; i++) { const d = builtDeck(seedRng(70 + i), adds, ups, side, hero)[0]; const [v, tp] = ceiling(hero, enc, d, 300 + i); s += v; n++; mx = Math.max(mx, v); ta += tp; }
      ord.push(`${label} by t${BY} avg ${(s / n).toFixed(1)} max ${mx} (any turn avg ${(ta / n).toFixed(1)})`);
    }
    const t0 = Date.now();
    const [v, deck] = climb(hero, side, enc, seedRng(hero.length * 31 + side.length));
    const named = deck.map((id) => CARDS[id]!.name).join(', ');
    lines.push(`${hero.padEnd(7)} ${side.padEnd(13)} ordinary: ${ord.join(' | ')} || tuned deck best turn by t${BY} ${v.toFixed(1)} (any turn ${topOfBest.toFixed(1)}) (${((Date.now() - t0) / 1000).toFixed(0)}s)\n    ${named}`);
    console.log(lines[lines.length - 1]);
    writeFileSync(process.env.OUT ?? '/tmp/combo-sim.txt', lines.join('\n'));
  }
});
