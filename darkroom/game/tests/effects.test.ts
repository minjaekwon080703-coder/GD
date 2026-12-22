// More fight effects for Kessler (Dec 22): Rattled and Off balance on him, Cracking, enemies' Edge, a caught lie rattles.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { kesslerDeck } from '../src/data/cards';
import { EFFECTS } from '../src/data/effects';
import { SIMPLE } from '../src/data/simplify';
import { incoming } from '../src/engine/fight';
import { begin, end, hand, hp, play, shows, tweak } from './helpers';

const flag = SIMPLE as { effects: boolean };
beforeAll(() => { flag.effects = true; });
afterAll(() => { flag.effects = false; });

describe('Dec 22 effects', () => {
  it('a heavy swing rattles you: the next hit costs half again, then it wears off', () => {
    let f = end(shows(hand(begin()), 'heavy-swing'));
    expect(f.minutesLost).toBe(11); // the blow that rattles you is itself plain
    expect(f.me!.rattled).toBe(1);
    f = shows(hand(f), 'swing');
    expect(incoming(f)[0]!.minutes).toBe(9); // 6 x 1.5
    f = end(f);
    expect(f.minutesLost).toBe(20);
    expect(f.me!.rattled).toBe(0);
  });

  it('Off balance on you: your cards hit a quarter softer', () => {
    let f = tweak(hand(begin(), 'jab'), (d) => { d.me = { rattled: 0, off: 1 }; });
    const was = hp(f);
    f = play(f, 'jab');
    expect(was - hp(f)).toBe(4); // 6 x 0.75, rounded down
  });

  it('Cracking hurts at the start of his move and drops by 1', () => {
    let f = tweak(shows(hand(begin()), 'grab'), (d) => { d.enemies[0]!.cracking = 3; });
    const was = hp(f);
    f = end(f);
    expect(was - hp(f)).toBe(3);
    expect(f.enemies[0]!.cracking).toBe(2);
  });

  it('Cracking can finish him before he hits, and the clock stamp knows it', () => {
    let f = tweak(shows(hand(begin()), 'swing'), (d) => { d.enemies[0]!.cracking = 3; d.enemies[0]!.hp = 2; });
    expect(incoming(f).reduce((n, r) => n + r.minutes, 0)).toBe(0);
    f = end(f);
    expect(f.outcome).toBe('won');
    expect(f.minutesLost).toBe(0);
  });

  it('winding up gives him Edge: every later hit costs that much more', () => {
    let f = end(shows(hand(begin({ encounter: 'hired-muscle' })), 'wind-up'));
    expect(f.enemies[0]!.verse).toBe(1);
    f = shows(hand(f), 'shove');
    expect(incoming(f)[0]!.minutes).toBe(5); // 4 + 1
  });

  it('a lie you cancel leaves him Rattled', () => {
    let f = shows(hand(begin({ encounter: 'moreau' }), 'matchbook'), 'small-lie');
    f = play(f, 'matchbook');
    expect(f.enemies[0]!.cancelled).toBe(true);
    expect(f.enemies[0]!.statuses.sweating).toBe(EFFECTS.caughtRattles);
  });

  it('his starting twelve can rattle on the street and at a table', () => {
    const ids = kesslerDeck();
    expect(ids).toHaveLength(12);
    expect(ids).toContain('hook');
    expect(ids).toContain('bright-lamp');
  });

  it('the other heroes fight by the old rules', () => {
    const f = begin({ hero: 'ray' });
    expect(f.effects).toBeUndefined();
    expect(f.me).toBeUndefined();
  });
});
