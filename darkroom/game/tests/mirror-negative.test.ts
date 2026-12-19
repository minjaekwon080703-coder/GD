// Dec 19: the office mirror (his old self swaps a card in tonight's deck at high Guilt) and the once-a-run fight in
// negative (hits give Calm, Calm hits; winning it pays a pick of silver cards).
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { NIGHT } from '../src/data/night';
import { act, begin, hand } from './helpers';
import { bad, go, night, visit } from './night-helpers';
import { REAL_NEGATIVE_FROM } from './setup';
import type { Night } from '../src/engine/night';

describe('the office mirror', () => {
  it('does nothing below high Guilt', () => {
    const n = night();
    n.run.guilt = NIGHT.highGuilt - 1;
    expect(bad(n, { t: 'mirror' })).toBe('Just the mirror');
  });
  it('at high Guilt swaps one clean card in tonight\u2019s deck for a free Dirty one, once a night', () => {
    const n = night();
    n.run.guilt = NIGHT.highGuilt;
    const s = go(n, { t: 'mirror' });
    expect(s.mirror).toBeTruthy();
    const added = s.deck.find((c) => c.free)!;
    expect(CARDS[added.id]!.dirty).toBeTruthy();
    expect(added.free).toBe(true);
    expect(CARDS[s.mirror!.from]!.dirty).toBeFalsy();
    expect(s.deck.length).toBe(n.deck.length);
    expect(bad(s, { t: 'mirror' })).toBe('Just the mirror');
  });
  it('the swapped card costs 0 in the fight', () => {
    const f = begin({ deck: [{ uid: 1, id: 'brass-knuckles', free: true }, { uid: 2, id: 'jab' }, { uid: 3, id: 'jab' }, { uid: 4, id: 'jab' }, { uid: 5, id: 'jab' }] } as never);
    const c = [...f.hand, ...f.draw].find((x) => x.uid === 1);
    expect(c?.free).toBe(true);
  });
});

describe('the fight in negative', () => {
  it('a Strike gives Calm instead of damage', () => {
    let f = hand(begin({ negative: true }), 'jab');
    const hp = f.enemies[0]!.hp;
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    expect(f.enemies[0]!.hp).toBe(hp);
    expect(f.calm).toBeGreaterThan(0);
  });
  it('a Calm card hits him instead', () => {
    let f = hand(begin({ negative: true }), 'keep-cool');
    const hp = f.enemies[0]!.hp;
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    expect(f.enemies[0]!.hp).toBeLessThan(hp);
    expect(f.calm).toBe(0);
  });
  it('comes once a run, from loop 3, and pays a pick of silver cards', () => {
    (NIGHT as { negativeFrom: number }).negativeFrom = REAL_NEGATIVE_FROM;
    try {
      let n: Night = night('neg');
      n.run.loop = NIGHT.negativeSure; // sure from here
      n = visit(n, 'fight');
      expect(n.fight?.negative).toBe(true);
      expect(n.run.negDone).toBe(true);
      // win it with a Calm card (they hit, in negative)
      const c = structuredClone(n), f = c.fight!;
      for (const e of f.enemies) e.hp = 1;
      f.enemies.slice(1).forEach((e) => (e.gone = 'beaten'));
      const cool = [...f.hand, ...f.draw, ...f.discard].find((x) => x.id === 'keep-cool')!;
      f.hand = [cool, ...f.hand.filter((x) => x !== cool)]; f.draw = f.draw.filter((x) => x !== cool); f.discard = f.discard.filter((x) => x !== cool);
      delete cool.locked; f.nerve = 3;
      const s = go(go(c, { t: 'fight', a: { t: 'play', uid: cool.uid } }), { t: 'endFight' });
      expect(s.mode.m).toBe('reward');
      const cards = (s.mode as { cards: { id: string }[] }).cards;
      expect(cards.length).toBe(3);
      for (const o of cards) expect(CARDS[o.id]!.paper).toBe('silver');
      // and no second one this run
      let t: Night = structuredClone(s); t.mode = { m: 'map' } as never; t.fight = null;
      t = visit(t, 'fight');
      expect(t.fight?.negative).toBeFalsy();
    } finally { (NIGHT as { negativeFrom: number }).negativeFrom = 99; }
  });
});
