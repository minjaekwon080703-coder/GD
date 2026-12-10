// The reworked cards (Dec 10, 2026): statuses, Calm, Edge and Hold now have something that reads them.
import { describe, expect, it } from 'vitest';
import { cardCost } from '../src/engine/fight';
import { begin, end, hand, hp, play, shows, tweak } from './helpers';

const street = () => shows(begin({ cards: ['jab', 'jab', 'jab', 'jab', 'jab', 'jab'] }), 'grab');
const table = () => shows(begin({ encounter: 'whitcomb', cards: ['lean-in', 'lean-in', 'lean-in', 'lean-in', 'lean-in', 'lean-in'] }), 'make-a-call');

describe('status payoffs', () => {
  it('Hook hits harder on a Dazed man, then Dazes him again', () => {
    let f = hand(street(), 'hook', 'hook');
    const h0 = hp(f);
    f = play(f, 'hook'); // 5, then Dazed 1
    expect(h0 - hp(f)).toBe(5);
    const h1 = hp(f);
    f = play(f, 'hook'); // 9, +50% for Dazed = 13
    expect(h1 - hp(f)).toBe(13);
  });
  it('Body shot draws a card when he is already Winded', () => {
    let f = hand(street(), 'body-shot', 'body-shot');
    f = play(f, 'body-shot');
    const n = f.hand.length;
    f = play(f, 'body-shot');
    expect(f.hand.length).toBe(n); // one played, one drawn
  });
  it('Uppercut costs 1 less for each turn of Dazed', () => {
    let f = hand(street(), 'uppercut');
    expect(cardCost(f, f.hand[0]!)).toBe(2);
    f = tweak(f, (g) => { g.enemies[0]!.statuses.dazed = 2; });
    expect(cardCost(f, f.hand[0]!)).toBe(0);
  });
  it('Bright lamp adds 2 for each turn of Sweating; Press him gets cheaper', () => {
    let f = tweak(hand(table(), 'bright-lamp', 'press-him'), (g) => { g.enemies[0]!.statuses.sweating = 2; });
    expect(cardCost(f, f.hand.find((c) => c.id === 'press-him')!)).toBe(0);
    const h0 = hp(f);
    f = play(f, 'bright-lamp');
    expect(h0 - hp(f)).toBe(Math.floor((4 + 4) * 1.5));
  });
  it('Cold stare draws 2 when he is Sweating', () => {
    let f = tweak(hand(table(), 'cold-stare'), (g) => { g.enemies[0]!.statuses.sweating = 1; });
    f = play(f, 'cold-stare');
    expect(f.hand.length).toBe(2);
  });
});

describe('Calm that hits back', () => {
  it('Clinch deals a third of your Calm', () => {
    let f = hand(street(), 'brace', 'clinch');
    f = play(f, 'brace'); // 10 Calm
    const h0 = hp(f);
    f = play(f, 'clinch'); // 16 Calm: 5 damage
    expect(f.calm).toBe(16);
    expect(h0 - hp(f)).toBe(5);
  });
  it('Off the record only bites a Flustered man', () => {
    let f = hand(table(), 'off-the-record', 'off-the-record');
    const h0 = hp(f);
    f = play(f, 'off-the-record');
    expect(hp(f)).toBe(h0);
    f = play(f, 'off-the-record'); // 14 Calm, half is 7
    expect(h0 - hp(f)).toBe(7);
  });
  it('Steel nerves turns each Calm card into 1 Edge', () => {
    let f = hand(street(), 'steel-nerves', 'keep-cool', 'keep-cool');
    f = play(play(play(f, 'steel-nerves'), 'keep-cool'), 'keep-cool');
    expect(f.edge).toBe(2);
    expect(f.calm).toBe(16); // 6 + 2 Cool, twice
  });
  it('Second wind turns Calm into Edge', () => {
    let f = tweak(hand(street(), 'second-wind'), (g) => { g.nerve = 4; });
    f = play(f, 'second-wind'); // 15 Calm: 3 Edge
    expect(f.edge).toBe(3);
  });
});

describe('one-of-a-kind cards', () => {
  it('Trench coat develops while you hold it: +3 Calm a turn', () => {
    let f = hand(street(), 'trench-coat');
    f = end(shows(f, 'grab'));
    f = shows(end(shows(f, 'grab')), 'grab');
    expect(f.hand.find((c) => c.id === 'trench-coat')!.held).toBe(2);
    f = play(f, 'trench-coat');
    expect(f.calm).toBe(6 + 6);
  });
  it('One two counts as two Strikes', () => {
    let f = hand(street(), 'one-two');
    f = play(f, 'one-two');
    expect(f.strikesThisTurn).toBe(2);
  });
  it('Lights out costs 1 less for every 2 cards played this turn', () => {
    let f = tweak(hand(street(), 'take-a-breath', 'take-a-breath', 'lights-out'), (g) => { g.nerve = 3; });
    f = play(play(f, 'take-a-breath'), 'take-a-breath');
    expect(cardCost(f, f.hand.find((c) => c.id === 'lights-out')!)).toBe(3);
  });
  it('Cross examine hits once more for each lie caught', () => {
    let f = tweak(hand(table(), 'cross-examine'), (g) => { g.caught = [{ lie: 'x', honest: true } as never, { lie: 'y', honest: true } as never]; });
    const h0 = hp(f);
    f = play(f, 'cross-examine');
    expect(h0 - hp(f)).toBe(3 * 5);
  });
  it('Get mean makes the next card cost 1 less, this turn only', () => {
    let f = hand(street(), 'get-mean', 'uppercut');
    f = play(f, 'get-mean');
    expect(cardCost(f, f.hand[0]!)).toBe(1);
    f = play(f, 'uppercut');
    expect(f.nerve).toBe(3 - 1 - 1);
    expect(f.discount).toBe(0);
  });
  it('Pay in blood hits harder after 30 minutes lost', () => {
    let f = tweak(hand(street(), 'pay-in-blood'), (g) => { g.minutesLost = 30; });
    const h0 = hp(f);
    f = play(f, 'pay-in-blood');
    expect(h0 - hp(f)).toBe(16);
  });
});
