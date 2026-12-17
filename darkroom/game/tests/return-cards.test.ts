// The combo cards (Dec 11, 2026): cards that come back to your hand, and what pays off a long turn.
import { describe, expect, it } from 'vitest';
import { cardCost } from '../src/engine/fight';
import { rayId } from '../src/data/ray';
import { noraId } from '../src/data/nora';
import { johnId } from '../src/data/john';
import { pruittId } from '../src/data/pruitt';
import { begin, end, hand, hp, inPile, play, shows, tweak } from './helpers';

const street = () => shows(begin({ cards: ['jab', 'jab', 'jab', 'jab', 'jab', 'jab'] }), 'grab');
const rich = (f: ReturnType<typeof street>) => tweak(f, (g) => { g.nerve = 20; });
const ids = (f: ReturnType<typeof street>) => f.hand.map((c) => c.id);

describe('cards that come back to your hand', () => {
  it('Pick it back up returns the last card played, then burns', () => {
    let f = rich(hand(street(), 'jab', 'pick-it-back-up'));
    f = play(f, 'jab');
    f = play(f, 'pick-it-back-up');
    expect(ids(f)).toEqual(['jab']);
    expect(inPile(f.burned, 'pick-it-back-up')).toBe(1);
  });
  it('upgraded, the returned card costs 1 less this turn', () => {
    let f = rich(hand(street(), 'jab', 'pick-it-back-up+'));
    f = play(f, 'jab');
    f = play(f, 'pick-it-back-up');
    expect(cardCost(f, f.hand[0]!)).toBe(0);
  });
  it('a copy comes back at most twice a turn', () => {
    let f = rich(hand(street(), 'jab', 'pick-it-back-up', 'pick-it-back-up', 'pick-it-back-up'));
    for (let i = 0; i < 3; i++) { f = play(f, 'jab'); f = play(f, 'pick-it-back-up'); }
    expect(ids(f)).toEqual([]); // the third Pick it back up finds nothing it may return
    expect(inPile(f.discard, 'jab')).toBeGreaterThan(0);
  });
  it('never brings back a card that brings cards back', () => {
    let f = rich(hand(street(), 'second-print', 'pick-it-back-up', 'jab'));
    f = play(f, 'jab');
    f = play(f, 'second-print'); // a fading Jab copy
    f = play(f, 'pick-it-back-up'); // skips Second print, takes the Jab
    expect(ids(f).sort()).toEqual(['jab', 'jab']);
    expect(f.hand.filter((c) => c.fades).length).toBe(1);
  });
  it('Old reliable comes back after it is played, twice a turn', () => {
    let f = rich(hand(street(), 'old-reliable'));
    const h0 = hp(f);
    f = play(f, 'old-reliable'); f = play(f, 'old-reliable'); f = play(f, 'old-reliable');
    expect(h0 - hp(f)).toBe(15);
    expect(ids(f)).toEqual([]);
  });
  it('Rewind returns the last 2 cards', () => {
    let f = rich(hand(street(), 'jab', 'hook', 'rewind'));
    f = play(f, 'jab'); f = play(f, 'hook'); f = play(f, 'rewind');
    expect(ids(f).sort()).toEqual(['hook', 'jab']);
  });
  it('Sleight of hand: a returned card costs 0 the next time', () => {
    let f = rich(hand(street(), 'sleight-of-hand', 'uppercut', 'pick-it-back-up'));
    f = play(f, 'sleight-of-hand'); f = play(f, 'uppercut'); f = play(f, 'pick-it-back-up');
    expect(cardCost(f, f.hand[0]!)).toBe(0);
    const n = f.nerve; f = play(f, 'uppercut');
    expect(f.nerve).toBe(n);
  });
  it('Back pocket returns the first card costing 2 or more, once a turn', () => {
    let f = rich(hand(street(), 'back-pocket', 'uppercut', 'uppercut'));
    f = play(f, 'back-pocket'); f = play(f, 'uppercut');
    expect(ids(f)).toEqual(['uppercut', 'uppercut']);
    f = play(f, 'uppercut'); f = play(f, 'uppercut');
    expect(ids(f)).toEqual([]);
  });
  it('Contact sheet and From the top dig into the discard pile', () => {
    let f = rich(hand(street(), 'hook', 'contact-sheet', 'from-the-top'));
    f = play(f, 'hook'); f = play(f, 'contact-sheet');
    expect(ids(f).sort()).toEqual(['from-the-top', 'hook']);
    f = play(f, 'hook'); f = play(f, 'from-the-top');
    expect(ids(f)).toEqual(['hook']); // on top of the draw pile, then drawn
  });
});

describe('payoffs for long turns', () => {
  it('Double down plays the next card twice', () => {
    let f = rich(hand(street(), 'double-down', 'jab'));
    const h0 = hp(f);
    f = play(f, 'double-down'); f = play(f, 'jab');
    expect(h0 - hp(f)).toBe(12);
  });
  it('Momentum: every 4th card gives 1 Nerve', () => {
    let f = tweak(hand(street(), 'momentum+', 'flurry', 'flurry', 'flurry'), (g) => { g.nerve = 0; });
    f = play(f, 'momentum'); f = play(f, 'flurry'); f = play(f, 'flurry');
    expect(f.nerve).toBe(0);
    f = play(f, 'flurry');
    expect(f.nerve).toBe(1);
  });
  it('Pile on deals 2 for every card played this turn', () => {
    let f = rich(hand(street(), 'jab', 'jab', 'pile-on'));
    f = play(f, 'jab'); f = play(f, 'jab');
    const h0 = hp(f); f = play(f, 'pile-on');
    expect(h0 - hp(f)).toBe(6);
  });
  it('Quick hands: a returned card hits harder', () => {
    let f = rich(hand(street(), 'quick-hands', 'jab', 'pick-it-back-up'));
    f = play(f, 'quick-hands'); f = play(f, 'jab'); f = play(f, 'pick-it-back-up');
    const h0 = hp(f); f = play(f, 'jab');
    expect(h0 - hp(f)).toBe(8);
  });
  it('everything resets at the start of the next turn', () => {
    let f = rich(hand(street(), 'double-down', 'jab'));
    f = play(f, 'double-down'); f = end(f);
    expect(f.doubleNext).toBe(0);
  });
});

describe('each hero gets an engine and a finisher', () => {
  it('Ray: Book him cashes the whole Chain, then it drops to 0', () => {
    let f = rich(begin({ hero: 'ray', cards: Array(8).fill(rayId('Nightstick')) }));
    f = tweak(hand(f, rayId('Book him')), (g) => { g.chain = 6; g.enemies[0]!.hp = 500; });
    const h0 = hp(f);
    f = play(f, rayId('Book him'), { face: 's' });
    expect(h0 - hp(f)).toBe(10 * 7 + 3); // a Strike adds 1 Chain first, and Strikes deal +1 per 2 Chain
    expect(f.chain).toBe(0);
  });
  it('Ray: Back on the beat returns the last card other side up', () => {
    let f = rich(begin({ hero: 'ray', cards: Array(8).fill(rayId('Nightstick')) }));
    f = hand(f, rayId('Nightstick'), rayId('Back on the beat'));
    f = play(f, rayId('Nightstick'), { face: 's' });
    f = play(f, rayId('Back on the beat'));
    expect(f.hand[0]!.showing).toBe('b');
  });
  it('Nora: Interest on interest doubles what they owe each turn; the whole debt hits everyone', () => {
    let f = rich(begin({ hero: 'nora', encounter: 'cop-and-thug', cards: Array(8).fill(noraId('Prayer card')) }));
    f = hand(f, noraId('Interest on interest'));
    f = play(f, noraId('Interest on interest'));
    f = tweak(f, (g) => { g.enemies[0]!.owed = 3; g.enemies[0]!.queue = ['nightstick']; g.enemies[1]!.queue = ['grab']; });
    f = end(f);
    expect(f.enemies[0]!.owed).toBe(6);
    f = tweak(hand(f, noraId('Call in the whole debt')), (g) => { g.nerve = 9; g.enemies[1]!.owed = 2; g.enemies[0]!.hp = 500; g.enemies[1]!.hp = 500; });
    const a = hp(f, 0), b = hp(f, 1);
    f = play(f, noraId('Call in the whole debt'));
    expect(a - hp(f, 0)).toBe(60); // Dec 17: 10 per mark (was 7)
    expect(b - hp(f, 1)).toBe(20);
  });
  it('John: Last orders pays per Drink and sobers him up; Bottoms up boosts the next Strike', () => {
    let f = rich(begin({ hero: 'john', drink: 4, heat: 0, cards: Array(8).fill(johnId('Duck')) }));
    f = tweak(hand(f, johnId('Bottoms up'), johnId('Swig'), johnId('Last orders')), (g) => { g.enemies[0]!.hp = 500; });
    f = play(f, johnId('Bottoms up')); f = play(f, johnId('Swig')); // +2 Drink: 6, drunk text from 5
    expect(f.drink).toBe(6);
    const h0 = hp(f);
    f = play(f, johnId('Last orders'));
    expect(h0 - hp(f)).toBe(10 * 6 + 4); // Dec 17: Last orders 10 a Drink, Bottoms up +4
    expect(f.drink).toBe(0);
  });
  it('Pruitt: Long cross keeps the line open once a turn; Back to the witness returns a Leading card for 0', () => {
    let f = rich(begin({ hero: 'pruitt', encounter: 'moreau', cards: Array(8).fill(pruittId('Hat in hand')) }));
    f = hand(f, pruittId('Long cross'), pruittId('Where were you?'), pruittId("Isn't it true"), pruittId('Back to the witness'), pruittId('Yes or no?'), pruittId('Yes or no?'));
    f = play(f, pruittId('Long cross')); f = play(f, pruittId('Where were you?')); f = play(f, pruittId("Isn't it true"));
    f = play(f, pruittId('Back to the witness'));
    expect(cardCost(f, f.hand.find((c) => c.id === pruittId("Isn't it true"))!)).toBe(0);
    f = play(f, pruittId("Isn't it true"));
    expect(f.line!.steps).toBe(4); // two Leading cards, each +1 more with Long cross
    f = play(f, pruittId('Yes or no?'));
    expect(f.line!.open).toBe(true);
    f = play(f, pruittId('Yes or no?'));
    expect(f.line!.open).toBe(false);
  });
});

describe('combo edge cases', () => {
  it('Contact sheet with Quick hands+ survives a reshuffle mid-return', () => {
    let f = rich(hand(street(), 'quick-hands+', 'jab', 'jab', 'contact-sheet+'));
    f = tweak(f, (g) => { g.draw = []; });
    f = play(f, 'quick-hands'); f = play(f, 'jab'); f = play(f, 'jab');
    f = play(f, 'contact-sheet');
    expect(f.hand.length).toBeGreaterThan(0);
  });
});

describe('a boss steadies after a big turn (Dec 17)', () => {
  it('once a fight: past 40 in one turn the rest lands at half, for the rest of that turn only', () => {
    const shaw = () => tweak(rich(begin({ encounter: 'shaw', cards: Array(8).fill('jab') })), (g) => { g.enemies[0]!.hp = 500; });
    let f = hand(shaw(), 'jab', 'jab');
    const h0 = hp(f); f = play(f, 'jab'); const d = h0 - hp(f);
    expect(d).toBeGreaterThan(2);
    f = tweak(hand(shaw(), 'jab', 'jab'), (g) => { g.enemies[0]!.hurtTurn = 38; });
    const a = hp(f); f = play(f, 'jab');
    expect(a - hp(f)).toBe(2 + Math.floor((d - 2) / 2));
    const t = f.turn; expect(f.enemies[0]!.steadied).toBe(t);
    const b = hp(f); f = play(f, 'jab');
    expect(b - hp(f)).toBe(Math.floor(d / 2));
    f = tweak(f, (g) => { g.turn += 1; g.enemies[0]!.hurtTurn = 60; }); // a later turn: full again, and never a second time
    f = hand(f, 'jab'); const c = hp(f); f = play(f, 'jab');
    expect(c - hp(f)).toBe(d);
  });
});
