// John all in, Pruitt the survivor (Dec 22, 2026): the drunk rule, Calm that carries over, and their 15 new cards.
// These run with the real numbers (tests/setup.ts turns them off for the older tests).
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { JOHN_STARTING_DECK, johnId } from '../src/data/john';
import { PRUITT_STARTING_DECK, pruittId } from '../src/data/pruitt';
import { FIGHT } from '../src/data/tuning';
import { incoming, johnDrunk } from '../src/engine/fight';
import type { Fight } from '../src/engine/types';
import { act, begin, end, hand, hp, play, shows, tweak } from './helpers';
import { REAL_STRENGTHS } from './setup';

const J = johnId, P = pruittId;
beforeEach(() => { Object.assign(FIGHT as Record<string, unknown>, REAL_STRENGTHS); });
afterEach(() => { Object.assign(FIGHT as Record<string, unknown>, { rayStreet: 0, drunkDeal: 1, drunkTake: 1, calmKept: 0, tableLines: 1, noraPrice: 1, owedWorth: 0, chainSwitch: false, chainPer: 2 }); });
const tough = (f: Fight): Fight => tweak(f, (g) => { for (const e of g.enemies) { e.hp = 500; e.maxHp = 500; } g.nerve = 9; });
const john = (cards: string[], o: Parameters<typeof begin>[0] = {}): Fight => hand(tough(begin({ hero: 'john', cards: [...JOHN_STARTING_DECK], keepsakes: [], ...o })), ...cards);
const pruitt = (cards: string[], o: Parameters<typeof begin>[0] = {}): Fight => hand(tough(begin({ hero: 'pruitt', cards: [...PRUITT_STARTING_DECK], keepsakes: [], ...o })), ...cards);
const dealt = (f: Fight): number => 500 - hp(f);
/** What the clock says he will cost, then what he does cost. */
const swing = (f: Fight, move = 'swing'): { said: number; lost: number; after: Fight } => {
  const g = shows(f, move), said = incoming(g).reduce((a, r) => a + r.minutes, 0), after = end(g);
  return { said, lost: after.minutesLost - g.minutesLost, after };
};

describe('John, all in', () => {
  it('drunk, he deals and takes half again as much, and the clock says so', () => {
    const sober = play(john([J('Haymaker')], { drink: 0 }), J('Haymaker'));
    const drunk = play(john([J('Haymaker')], { drink: 6 }), J('Haymaker'));
    expect(johnDrunk(drunk)).toBe(true);
    expect(dealt(drunk)).toBe(Math.floor(8 * 1.5));
    expect(dealt(drunk)).toBeGreaterThan(dealt(sober));
    const a = swing(john([], { drink: 0 })), b = swing(john([], { drink: 6 }));
    expect([a.said, a.lost]).toEqual([6, 6]);
    expect([b.said, b.lost]).toEqual([9, 9]);
  });
  it('One more comes back to his hand twice a turn while he is drunk', () => {
    let f = john([J('One more')], { drink: 5 });
    const in3 = (): number => f.hand.filter((c) => c.id === J('One more')).length;
    f = play(f, J('One more')); expect(in3()).toBe(1);
    f = play(f, J('One more')); expect(in3()).toBe(1);
    f = play(f, J('One more')); expect(in3()).toBe(0);
    expect(dealt(f)).toBe(18);
    expect(f.drink).toBe(8);
  });
  it('Every bruise: each card of his own that costs minutes gives 1 Edge', () => {
    let f = john([J('Every bruise'), J('Bleed for it'), J('Bleed for it')], { drink: 0 });
    f = play(play(play(f, J('Every bruise')), J('Bleed for it')), J('Bleed for it'));
    expect(f.minutesLost).toBe(8);
    expect(f.edge).toBe(2);
  });
  it('Lead with the chin: Edge for the turn, no Calm', () => {
    let f = john([J('Lead with the chin'), J('Duck'), J('Haymaker')], { drink: 0 });
    f = play(f, J('Lead with the chin')); expect(f.edgeTurn).toBe(3);
    f = play(f, J('Duck')); expect(f.calm).toBe(0);
    f = end(f); expect(f.edgeTurn).toBe(0);
  });
  it('Glass jaw: 1 more Nerve, and every hit costs 2 more', () => {
    const f = play(john([J('Glass jaw')], { drink: 0 }), J('Glass jaw')), r = swing(f);
    expect([r.said, r.lost]).toEqual([8, 8]);
    expect(r.after.nerve).toBe(r.after.maxNerve + 1);
  });
  it('Throw everything spends all his Nerve, and the next hit is doubled once', () => {
    let f = tweak(john([J('Throw everything')], { drink: 0 }), (g) => { g.nerve = 3; });
    f = play(f, J('Throw everything'));
    expect(dealt(f)).toBe(27);
    expect(f.nerve).toBe(0);
    const r = swing(f);
    expect([r.said, r.lost]).toEqual([12, 12]);
    expect(swing(r.after).lost).toBe(6);
  });
  it('See red doubles his Edge, this turn’s too; Last man standing hits for the minutes lost', () => {
    let f = tweak(john([J('See red'), J('Last man standing')], { drink: 0 }), (g) => { g.edge = 2; g.edgeTurn = 3; g.minutesLost = 25; });
    f = play(f, J('See red'));
    expect([f.edge, f.edgeTurn]).toEqual([4, 6]);
    f = play(f, J('Last man standing'));
    expect(dealt(f)).toBe(25 + 10);
  });
});

describe('John: ideas from other deckbuilders', () => {
  it('The empties: every time Drink goes up, a free bottle to hit with, gone once thrown', () => {
    let f = play(john([J('The empties'), J('Swig')], { drink: 0 }), J('The empties'));
    f = play(f, J('Swig'));
    expect(f.hand.filter((c) => c.id === J('Empty')).length).toBe(1);
    f = play(f, J('Empty'));
    expect(dealt(f)).toBe(5);
    expect(f.burned.some((c) => c.id === J('Empty'))).toBe(true);
  });
  it('Splash of cold water: 2 more Drink sober; drunk, he sobers up for 2 Nerve and a card', () => {
    expect(play(john([J('Splash of cold water')], { drink: 1 }), J('Splash of cold water')).drink).toBe(3);
    const f = play(john([J('Splash of cold water')], { drink: 7 }), J('Splash of cold water'));
    expect([f.drink, johnDrunk(f), f.nerve, f.hand.length]).toEqual([2, false, 11, 1]);
  });
  it('Getting even costs 1 less each time he lost minutes, to a hit or his own card', () => {
    let f = john([J('Bleed for it')], { drink: 0 });
    f = swing(play(f, J('Bleed for it'))).after;
    f = tweak(hand(f, J('Getting even')), (g) => { g.nerve = 3; });
    f = play(f, J('Getting even'));
    expect(f.nerve).toBe(1); // 4 less 2
  });
});

describe('Pruitt, the survivor', () => {
  it('Death by paperwork: every Calm he gains hurts; what carries over does not count again', () => {
    let f = play(pruitt([P('Death by paperwork'), P('Duck')]), P('Death by paperwork'));
    f = play(f, P('Duck'));
    expect(dealt(f)).toBe(3);
    expect(dealt(end(shows(tweak(f, (g) => { g.calm = 30; }), 'swing')))).toBe(3);
  });
  it('Thicker skin: a hit that gets through makes his Calm cards stronger', () => {
    const f = swing(play(pruitt([P('Thicker skin')]), P('Thicker skin'))).after;
    expect(f.cool).toBe(1);
  });
  it('half of the Calm he did not use is there next turn; all of it with Continuance', () => {
    const f = tweak(pruitt([]), (g) => { g.calm = 16; });
    expect(swing(f).after.calm).toBe(5); // (16 - 6) / 2
    const c = tweak(play(pruitt([P('Continuance')]), P('Continuance')), (g) => { g.calm = 16; });
    expect(swing(c).after.calm).toBe(10);
  });
  it('Play dead’s Calm does not carry over or double', () => {
    let f = play(pruitt([P('Play dead'), P('Double jeopardy')]), P('Play dead'));
    f = play(f, P('Double jeopardy'));
    expect(f.calm).toBe(99);
    expect(end(shows(f, 'swing')).calm).toBeLessThanOrEqual(0);
  });
  it('The defense rests hits as hard as his Calm and keeps it; Double jeopardy doubles it', () => {
    let f = tweak(pruitt([P('Double jeopardy'), P('The defense rests')]), (g) => { g.calm = 9; });
    f = play(play(f, P('Double jeopardy')), P('The defense rests'));
    expect(f.calm).toBe(18);
    expect(dealt(f)).toBe(18);
  });
  it('Wear him down lasts all fight, and the clock says so', () => {
    const f = play(pruitt([P('Wear him down')]), P('Wear him down')), r = swing(f);
    expect([r.said, r.lost]).toEqual([4, 4]);
    expect(swing(r.after).lost).toBe(4);
  });
  it('Countersuit answers a hit that Calm stops whole; War of attrition a turn that cost nothing', () => {
    const both = tweak(play(play(pruitt([P('Countersuit'), P('War of attrition')]), P('Countersuit')), P('War of attrition')), (g) => { g.calm = 20; });
    expect(dealt(swing(both).after)).toBe(5 + 8);
    expect(dealt(swing(tweak(both, (g) => { g.calm = 2; })).after)).toBe(0);
  });
  it('Gag order: 1 minute a hit at most for 2 turns, then 1 less Nerve', () => {
    const f = play(pruitt([P('Gag order')]), P('Gag order'));
    const one = swing(f, 'heavy-swing'); expect([one.said, one.lost]).toEqual([1, 1]);
    const two = swing(one.after, 'heavy-swing'); expect(two.lost).toBe(1);
    expect(two.after.nerve).toBe(two.after.maxNerve - 1);
    expect(swing(two.after).lost).toBe(6);
  });
  it('Cease and desist softens the next hit in either kind of fight', () => {
    const f = play(pruitt([P('Cease and desist')]), P('Cease and desist'));
    expect(f.enemies[0]!.statuses.winded).toBe(2);
    expect(play(pruitt([P('Cease and desist')], { encounter: 'moreau' }), P('Cease and desist')).enemies[0]!.statuses.flustered).toBe(2);
  });
});

it('the other heroes are as they were', () => {
  const f = tweak(tough(begin({})), (g) => { g.calm = 20; });
  expect(end(shows(f, 'swing')).calm).toBe(0);
  expect(act(f, { t: 'end' }).calm).toBe(0);
});
