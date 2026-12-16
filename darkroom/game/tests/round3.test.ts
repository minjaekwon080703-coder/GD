// Round 3 playtest fixes (Dec 17): story flow at the waterfront, the Deacon's back room, an early Flashback,
// Ray's street sides after a shuffle, John drunk at the table, and the harsher knockout.
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { FIGHT } from '../src/data/tuning';
import { JOHN_STARTING_DECK, johnId } from '../src/data/john';
import { RAY_STARTING_DECK } from '../src/data/ray';
import { faceOf } from '../src/engine/fight';
import { newNight, newRun } from '../src/engine/night';
import { stopAt } from '../src/engine/map';
import { begin, end, hand, hp, play, tweak } from './helpers';
import { SET, go, lose, night, visit, win } from './night-helpers';

describe('the Flashback is within reach on the first two nights', () => {
  it('sits on the earliest chokepoint on loops 1 and 2, anywhere after', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      for (const loop of [1, 2]) {
        const n = newNight({ ...newRun(), loop }, seed, SET);
        const early = [...n.map.chokes].sort((x, y) => x - y).find((r) => stopAt(n.map, r, 'street')?.kind !== 'studio')!;
        expect(n.map.flashback).toBe(early);
        expect(stopAt(n.map, early, 'street')!.kind).toBe('flashback');
        expect(n.map.flashback).toBeLessThanOrEqual(8);
      }
    }
  });
});

describe('the Deacon after the Choirboy', () => {
  it('beating the Choirboy opens the back room even after the night’s one interrogation, and it doesn’t use it up', () => {
    let n = visit(night(), 'jazz', 'downtown', (c) => { c.slots = { talk: 'vivian' }; });
    n = go(win(go(n, { t: 'stop', do: 'choirboy' })), { t: 'take', i: 0 });
    expect(n.mode.m === 'stop' && n.mode.s.kind).toBe('jazz');
    const q = go(n, { t: 'stop', do: 'question', id: 'deacon' });
    expect(q.fight!.table).toBe(true);
    expect(q.slots!.talk).toBe('vivian');
  });
});

describe('Ray after a shuffle', () => {
  it('his played cards come back round showing the street side in a street fight', () => {
    let f = begin({ hero: 'ray', cards: [...RAY_STARTING_DECK], keepsakes: [] });
    f = tweak(f, (g) => { for (const e of g.enemies) { e.hp = 900; e.maxHp = 900; } });
    for (let t = 0; t < 6; t++) {
      // every two-sided card he draws in a street fight shows its street side, whatever turn it is
      for (const c of f.hand.filter((x) => !x.turned && CARDS[x.id]?.twin)) expect(faceOf(c)).toBe('s');
      f = end(tweak(f, (g) => { g.minutesLost = 0; g.discard.push(...g.hand.map((c) => { delete c.showing; return c; })); g.hand = []; }));
    }
  });
});

describe('John drunk', () => {
  const john = (o: Parameters<typeof begin>[0] = {}) => begin({ hero: 'john', cards: [...JOHN_STARTING_DECK], ...o });
  const tough = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = 500; e.maxHp = 500; } });
  it('deals less across a table and more on the street', () => {
    const was = { table: FIGHT.drunkTable, street: FIGHT.drunkStreet };
    Object.assign(FIGHT, { drunkTable: 0.7, drunkStreet: 2 });
    try {
      let t = tough(hand(john({ encounter: 'moreau', drink: 6 }), johnId('Talk it out')));
      t = play(t, johnId('Talk it out'));
      expect(500 - hp(t)).toBe(3); // (8 - 3) x 0.7, rounded down
      let sober = tough(hand(john({ encounter: 'moreau', drink: 0 }), johnId('Talk it out')));
      sober = play(sober, johnId('Talk it out'));
      expect(500 - hp(sober)).toBeGreaterThan(500 - hp(t));
    } finally { Object.assign(FIGHT, { drunkTable: was.table, drunkStreet: was.street }); }
  });
});

describe('a harsher knockout', () => {
  it('costs the sleep and a Wound card', () => {
    const was = FIGHT.knockoutWound;
    (FIGHT as Record<string, unknown>).knockoutWound = true;
    try {
      const start = visit(night(), 'fight');
      const before = start.deck.filter((c) => c.id === 'wound').length;
      const after = lose(start);
      expect(after.deck.filter((c) => c.id === 'wound').length).toBeGreaterThan(before);
      expect(after.clock).toBeGreaterThanOrEqual(start.clock + FIGHT.knockoutSleep);
    } finally { (FIGHT as Record<string, unknown>).knockoutWound = was; }
  });
});
