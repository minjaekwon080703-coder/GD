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

  it('all five heroes fight with them', () => {
    for (const hero of ['kessler', 'ray', 'nora', 'john', 'pruitt'] as const) expect(begin({ hero }).effects).toBe(true);
  });

  it('Guard blocks first, and is gone once he moves again', () => {
    let f = end(shows(hand(begin({ encounter: 'hired-muscle' })), 'wind-up'));
    expect(f.enemies[0]!.cover).toBe(6);
    const was = hp(f);
    f = play(hand(f, 'jab'), 'jab');
    expect(hp(f)).toBe(was);
    expect(f.enemies[0]!.cover).toBe(0);
    f = end(shows(tweak(f, (d) => { d.enemies[0]!.cover = 9; }), 'bear-hug'));
    expect(f.enemies[0]!.cover).toBe(0);
  });

  it('a corner boy mouthing off covers all three', () => {
    let f = hand(begin({ encounter: 'corner-boys' }));
    f = shows(shows(shows(f, 'mouth-off', 0), 'jab', 1), 'jab', 2);
    expect(end(f).enemies.map((e) => e.cover)).toEqual([2, 2, 2]);
  });

  it('Bleeding costs its number at the end of your turn, then 1 less; Calm does not stop it', () => {
    let f = tweak(shows(hand(begin()), 'grab'), (d) => { d.me!.bleed = 3; d.calm = 20; });
    f = end(f);
    expect([f.minutesLost, f.me!.bleed]).toEqual([3, 2]);
  });

  it('Blinded lasts through your next turn', () => {
    let f = end(shows(hand(begin({ encounter: 'shutterbug' })), 'flashbulb'));
    expect(f.me!.blind).toBe(1);
    f = end(shows(f, 'elbow'));
    expect(f.me!.blind).toBe(0);
  });

  it('Grief: the third card in a turn costs 2 minutes', () => {
    let f = tweak(hand(begin({ maxNerve: 5 }), 'jab', 'jab', 'jab'), (d) => { d.me!.grief = 1; });
    f = play(play(f, 'jab'), 'jab');
    expect(f.minutesLost).toBe(0);
    expect(play(f, 'jab').minutesLost).toBe(2);
  });

  it('Whitcomb: his lawyer stops 8 of the first hit each turn', () => {
    let f = tweak(hand(begin({ encounter: 'whitcomb', maxNerve: 5 }), 'lean-in', 'lean-in'), (d) => { d.enemies[0]!.told = []; });
    const was = hp(f);
    f = play(f, 'lean-in');
    expect(hp(f)).toBe(was);
    f = play(f, 'lean-in');
    expect(hp(f)).toBeLessThan(was);
  });

  it('the Deacon gets back 3 for each Nerve left over', () => {
    let f = tweak(hand(begin({ encounter: 'deacon' })), (d) => { d.enemies[0]!.hp = 20; d.nerve = 2; });
    f = shows(f, 'leverage');
    expect(hp(end(f))).toBe(26);
  });

  it('Coyle gains Guard while a dockhand stands', () => {
    const f = hand(begin({ encounter: 'coyle' }));
    expect(end(shows(f, 'hook')).enemies[0]!.cover).toBe(EFFECTS.union);
  });

  it('Shaw: the same card twice in a turn hits for half', () => {
    let f = hand(begin({ encounter: 'shaw', maxNerve: 5 }), 'jab', 'jab');
    const was = hp(f);
    f = play(f, 'jab');
    expect(was - hp(f)).toBe(6);
    f = play(f, 'jab');
    expect(was - hp(f)).toBe(9);
  });

  it('his old self gains Edge when you do, and Guard from your Calm', () => {
    let f = play(hand(begin({ encounter: 'old-self-anger' }), 'get-mean'), 'get-mean');
    expect(f.enemies[0]!.verse).toBe(1);
    f = play(hand(begin({ encounter: 'old-self-denial' }), 'keep-cool'), 'keep-cool');
    expect(f.enemies[0]!.cover).toBe(3);
  });

  it('the Choirboy answers every fourth card', () => {
    let f = shows(hand(begin({ encounter: 'choirboy', maxNerve: 9 }), 'jab', 'jab', 'jab', 'jab'), 'jab');
    for (let i = 0; i < 3; i++) f = play(f, 'jab');
    expect(f.minutesLost).toBe(0);
    expect(play(f, 'jab').minutesLost).toBe(3);
  });
});
