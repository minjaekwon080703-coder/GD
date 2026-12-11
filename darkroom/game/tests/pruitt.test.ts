// Harold Pruitt's card rules (Card pool - Harold Pruitt.md): lines of questioning, sealed facts, Objections, Fees, street halving.
import { describe, expect, it } from 'vitest';
import { PRUITT_REWARDS, PRUITT_STARTING_DECK, pruittId } from '../src/data/pruitt';
import { factsHeld } from '../src/data/pruitt-night';
import { cardCost, fightResult, whyNot } from '../src/engine/fight';
import { act, begin, end, hand, hp, play, shows, tweak } from './helpers';

const P = pruittId;
const pruitt = (o: Parameters<typeof begin>[0] = {}) => begin({ hero: 'pruitt', cards: [...PRUITT_STARTING_DECK], ...o });
const tough = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = 500; e.maxHp = 500; } });
const moreau = (o: Parameters<typeof begin>[0] = {}) => tough(pruitt({ encounter: 'moreau', holds: factsHeld('moreau'), ...o }));

describe("Pruitt's cards as data", () => {
  it('has 12 starters and 80 reward cards on the agreed papers', () => {
    expect(PRUITT_STARTING_DECK.length).toBe(12);
    expect(PRUITT_REWARDS.length).toBe(80 + 3); // + 3 combo cards (Dec 11, 2026)
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => PRUITT_REWARDS.filter((c) => c.paper === p).length)).toEqual([34, 31 + 1, 10 + 2, 5]);
    expect(new Set(PRUITT_REWARDS.map((c) => c.id)).size).toBe(80 + 3);
    expect(PRUITT_REWARDS.every((c) => c.hero === 'pruitt' && !c.dirty)).toBe(true);
  });
});

describe('Lines of questioning', () => {
  it('Foundation, Leading, Question: the Question deals more per step, and the suspect says a sealed fact', () => {
    let f = hand(moreau(), P('Where were you?'), P("Isn't it true"), P('Yes or no?'));
    f = play(f, P('Where were you?'));
    expect(f.line).toEqual({ open: true, steps: 0 });
    f = play(f, P("Isn't it true"));
    expect(f.line!.steps).toBe(1);
    expect(500 - hp(f)).toBe(3);
    f = play(f, P('Yes or no?'));
    expect(500 - hp(f)).toBe(3 + 5 + 3);
    expect(f.line!.open).toBe(false);
    expect(f.said).toEqual([4]); // Moreau's hour: twenty to three
    expect(fightResult({ ...f, outcome: 'won' }).said).toEqual([4]);
  });
  it('a closed line with no steps says nothing (the visitor’s pass lets one through, once)', () => {
    let f = hand(moreau(), P('Where were you?'), P('Yes or no?'));
    f = play(play(f, P('Where were you?')), P('Yes or no?'));
    expect(f.said).toEqual([]);
    let g = hand(moreau({ keepsakes: ['visitors-pass'], pass: true }), P('Where were you?'), P('Yes or no?'));
    g = play(play(g, P('Where were you?')), P('Yes or no?'));
    expect(g.said).toEqual([4]);
    expect(g.passUsed).toBe(true);
  });
  it('a lie told breaks the open line; Under oath keeps it once', () => {
    let f = shows(hand(moreau(), P('Where were you?')), 'small-lie');
    f = end(play(f, P('Where were you?')));
    expect(f.line!.open).toBe(false);
    expect(f.lineWas).toBe(0);
    let g = shows(hand(moreau(), P('Where were you?'), P('Under oath')), 'small-lie');
    g = end(play(play(g, P('Where were you?')), P('Under oath')));
    expect(g.line).toEqual({ open: true, steps: 1 });
  });
  it('a hit that gets through Calm breaks it; one Calm stops does not', () => {
    let f = tough(shows(hand(pruitt(), P('Where were you?')), 'swing')); // the dock thug swings for 6 (7 scaled); Calm 3
    f = end(play(f, P('Where were you?')));
    expect(f.line!.open).toBe(false);
    let g = tough(shows(hand(pruitt(), P('Where were you?'), P('Hat in hand'), P('Hat in hand')), 'swing'));
    g = end(play(play(play(g, P('Where were you?')), P('Hat in hand')), P('Hat in hand')));
    expect(g.line!.open).toBe(true);
  });
  it('Leading the witness counts Leading as 2 steps; Breaking point says 2 facts at 3 steps', () => {
    let f = hand(tough(pruitt({ encounter: 'vivian', holds: factsHeld('vivian') })), P('Leading the witness'), P('Where were you?'), P("You'd agree"), P('Breaking point'));
    f = tweak(f, (g) => { g.nerve = 9; });
    f = play(play(play(f, P('Leading the witness')), P('Where were you?')), P("You'd agree"));
    expect(f.line!.steps).toBe(2);
    f = tweak(f, (g) => { g.line!.steps = 3; });
    f = play(f, P('Breaking point'));
    expect(f.said).toEqual([6, 7]);
  });
  it('in a street fight, line cards deal two thirds; Coyle’s blackjack gives full damage for 3 turns', () => {
    let f = tough(hand(pruitt(), P("Isn't it true"), P('Briefcase')));
    f = play(f, P('Briefcase'));
    expect(500 - hp(f)).toBe(5); // Out of his depth: never halved
    f = tweak(f, (g) => { g.line = { open: true, steps: 0 }; });
    const was = hp(f);
    f = play(f, P("Isn't it true"));
    expect(was - hp(f)).toBe(2); // 3, two thirds, rounded down
    let g = tough(hand(pruitt({ keepsakes: ['blackjack'] }), P("Isn't it true")));
    g = play(g, P("Isn't it true"));
    expect(500 - hp(g)).toBe(3);
  });
});

describe('Objections', () => {
  it('are set face-down and spring on the matching move', () => {
    let f = tough(shows(hand(pruitt(), 'p-objection-start'), 'swing'));
    f = play(f, 'p-objection-start');
    expect(f.set!.length).toBe(1);
    f = end(f);
    expect(f.minutesLost).toBe(0);
    expect(f.set!.length).toBe(0);
  });
  it('wait for their kind of move, and at most 2 are set', () => {
    let f = tough(shows(hand(pruitt(), 'p-objection-start', P('Objection'), P('Sustained')), 'grab'));
    f = tweak(f, (g) => { g.nerve = 5; g.enemies[0]!.queue = ['swing']; });
    f = play(play(f, 'p-objection-start'), P('Objection'));
    expect(whyNot(f, f.hand[0]!)).toMatch(/2 Objections/);
    let g = shows(hand(moreau(), P('Hearsay')), 'fuss');
    g = end(play(g, P('Hearsay')));
    expect(g.set!.length).toBe(1); // a Stall is no lie
  });
  it('Strike that: the lie is never told, and they take 6', () => {
    let f = shows(hand(moreau(), P('Strike that')), 'small-lie');
    f = end(play(f, P('Strike that')));
    expect(f.enemies[0]!.told.length).toBe(0);
    expect(500 - hp(f)).toBe(6);
  });
});

describe('Fees', () => {
  it('Billable cards add to their column; Itemized counts them', () => {
    let f = hand(moreau(), P("The friend's envelope"), P('Retainer'), P('Itemized'));
    f = play(play(play(f, P("The friend's envelope")), P('Retainer')), P('Itemized'));
    const r = fightResult({ ...f, outcome: 'won' });
    expect([r.deacon, r.friend]).toEqual([2, 2]);
    expect(500 - hp(f)).toBe(6);
  });
  it('Hand that feeds: the first Billable each turn costs 0', () => {
    let f = hand(moreau(), P('Hand that feeds'), P('Expense account'));
    f = play(f, P('Hand that feeds'));
    expect(cardCost(f, f.hand[0]!)).toBe(0);
  });
  it('the record cards read the facts on it', () => {
    let f = hand(moreau({ facts: 3 }), P('Read it back'));
    f = play(f, P('Read it back'));
    expect(500 - hp(f)).toBe(3 + 6);
  });
});

describe('Keepsakes and items', () => {
  it('the cigarette case cancels a shown move once a fight; the aspirin bottle is +2 Nerve', () => {
    let f = tough(shows(pruitt({ keepsakes: ['cigarette-case'] }), 'swing'));
    f = act(f, { t: 'pruitt-keep', id: 'cigarette-case' });
    expect(f.enemies[0]!.cancelled).toBe(true);
    expect(() => act(f, { t: 'pruitt-keep', id: 'cigarette-case' })).toThrow();
    const n = f.nerve;
    f = act(f, { t: 'pruitt-item', id: 'aspirin-bottle' });
    expect(f.nerve).toBe(n + 2);
  });
  it('the Deacon’s envelope ends a street fight for +5 Deacon', () => {
    let f = pruitt();
    f = act(f, { t: 'pruitt-item', id: 'deacons-envelope' });
    expect(f.outcome).toBe('escaped');
    expect(fightResult(f).deacon).toBe(5);
  });
});
