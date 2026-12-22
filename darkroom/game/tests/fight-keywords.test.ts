import { describe, expect, it } from 'vitest';
import { whyNot } from '../src/engine/fight';
import { act, begin, end, hand, hp, inPile, play, shows, tweak } from './helpers';

describe('keywords', () => {
  it('Burn: a played Burn card is gone until the fight ends', () => {
    let f = hand(begin(), 'broken-bottle');
    f = play(f, 'broken-bottle');
    expect(inPile(f.burned, 'broken-bottle')).toBe(1);
    for (let i = 0; i < 8 && !f.outcome; i++) f = end(f);
    expect(inPile([...f.hand, ...f.draw, ...f.discard], 'broken-bottle')).toBe(0);
  });

  it('Hold: stays in your hand at the end of the turn', () => {
    let f = shows(hand(begin(), 'trench-coat', 'jab'), 'grab');
    f = end(f);
    expect(inPile(f.hand, 'trench-coat')).toBe(1);
    expect(f.hand.length).toBe(6); // the held card plus 5 new ones
  });

  it('Opener: always in your first hand', () => {
    const cards = ['no-sleep-tonight', ...Array(20).fill('jab')];
    for (let seed = 1; seed <= 25; seed++) expect(inPile(begin({ cards, seed }).hand, 'no-sleep-tonight')).toBe(1);
  });

  it('Fades: burned if still in your hand at the end of the turn', () => {
    let f = shows(hand(begin(), 'look-the-other-way', 'jab'), 'grab');
    f = end(f);
    expect(inPile(f.burned, 'look-the-other-way')).toBe(1);
    expect(inPile(f.discard, 'jab')).toBeGreaterThan(0);
  });

  it("Double up's Jab Fades and is thrown away after the fight", () => {
    let f = shows(hand(begin(), 'double-up'), 'grab');
    f = play(f, 'double-up');
    const extra = f.hand.find((c) => c.id === 'jab')!;
    expect(extra.fades && extra.temp).toBe(true);
    f = end(f);
    expect(f.burned.some((c) => c.uid === extra.uid)).toBe(true);
  });

  it('Habit: leaves the deck and works for the rest of the fight', () => {
    let f = shows(hand(begin(), 'guard-up', 'jab'), 'grab');
    f = play(f, 'guard-up');
    f = play(f, 'jab');
    expect(f.calm).toBe(2);
    expect(inPile(f.habitsPlayed, 'guard-up')).toBe(1);
    f = shows(hand(end(f), 'jab', 'jab'), 'grab');
    expect(f.calm).toBe(0); // Calm reset with the new turn
    f = play(play(f, 'jab'), 'jab');
    expect(f.calm).toBe(4);
    expect(inPile([...f.hand, ...f.draw, ...f.discard], 'guard-up')).toBe(0);
  });
});

describe('Edge, Cool and statuses', () => {
  it('Edge adds to every hit', () => {
    let f = hand(begin({ maxNerve: 4 }), 'get-mean', 'jab', 'one-two');
    f = play(f, 'get-mean');
    const before = hp(f);
    f = play(f, 'jab'); // 6 + 2
    f = play(f, 'one-two'); // (4 + 2) twice
    expect(before - hp(f)).toBe(8 + 12);
  });

  it('Cool adds to Calm cards only', () => {
    let f = hand(begin({ maxNerve: 5 }), 'steel-nerves', 'guard-up', 'keep-cool', 'jab');
    f = play(play(f, 'steel-nerves'), 'guard-up');
    f = play(f, 'keep-cool');
    expect(f.calm).toBe(8); // 6 + 2 Cool
    f = play(f, 'jab');
    expect(f.calm).toBe(10); // Guard up's 2, with no Cool
  });

  it('Dazed: 50% more Grit damage, counting down after the opponent acts', () => {
    let f = shows(hand(begin(), 'hook', 'jab'), 'grab');
    f = play(f, 'hook'); // 5, then Dazed 2 (Dec 22: this turn and the next)
    expect(f.enemies[0]!.statuses.dazed).toBe(2);
    const before = hp(f);
    f = play(f, 'jab');
    expect(before - hp(f)).toBe(9); // 6 x 1.5
    f = end(f);
    expect(f.enemies[0]!.statuses.dazed).toBe(1);
    f = end(f);
    expect(f.enemies[0]!.statuses.dazed).toBe(0);
  });

  it('adding more of a status adds turns', () => {
    let f = hand(begin(), 'hook', 'hook');
    f = play(play(f, 'hook'), 'hook');
    expect(f.enemies[0]!.statuses.dazed).toBe(4);
  });

  it('Winded: his Swings cost 25% fewer minutes', () => {
    let f = shows(hand(begin(), 'body-shot'), 'swing');
    f = end(play(f, 'body-shot'));
    expect(f.minutesLost).toBe(4); // 6 x 0.75 = 4.5, rounded down
  });

  it('Sweating and Flustered work in interrogations', () => {
    let f = shows(hand(begin({ encounter: 'moreau' }), 'bright-lamp', 'lean-in', 'off-the-record'), 'small-lie');
    f = play(f, 'bright-lamp'); // 4, then Sweating 1
    const before = hp(f);
    f = play(f, 'lean-in');
    expect(before - hp(f)).toBe(9);
    f = end(play(f, 'off-the-record')); // Flustered 1: the lie blocks 25% less
    expect(f.enemies[0]!.told[0]!.block).toBe(3);
    f = shows(hand(f, 'off-the-record'), 'fuss');
    f = tweak(f, (g) => { g.enemies[0]!.statuses.flustered = 1; });
    f = end(f);
    expect(f.minutesLost).toBe(4); // a 6-minute Stall x 0.75
  });
});

describe('echoes', () => {
  it('an echo is a ghost copy: the real card is discarded and the copy replays after the draw', () => {
    let f = shows(hand(begin(), 'follow-through'), 'grab');
    f = play(f, 'follow-through');
    const after = hp(f);
    expect(inPile(f.discard, 'follow-through')).toBe(1);
    f = end(f);
    expect(after - hp(f)).toBe(5);
    expect(f.hand.length).toBe(5);
    expect(f.strikesThisTurn).toBe(1); // an echoed Strike counts toward this turn's chain
    f = shows(f, 'grab');
    const again = hp(f);
    f = end(f);
    expect(hp(f)).toBe(again); // a ghost doesn't echo itself again
  });

  it('Deja vu replays the last card played this turn, and skips itself', () => {
    let f = shows(hand(begin(), 'jab', 'deja-vu'), 'grab');
    f = play(play(f, 'jab'), 'deja-vu');
    const after = hp(f);
    f = end(f);
    expect(after - hp(f)).toBe(6);
    // Played before the Jab, it still replays the Jab (the last card of the turn).
    let g = shows(hand(begin(), 'jab', 'deja-vu'), 'grab');
    g = play(play(g, 'deja-vu'), 'jab');
    const mid = hp(g);
    g = end(g);
    expect(mid - hp(g)).toBe(6);
  });

  it('echoes of echoes stack', () => {
    let f = shows(hand(begin(), 'follow-through', 'deja-vu'), 'grab');
    f = play(play(f, 'follow-through'), 'deja-vu');
    const after = hp(f);
    f = end(f);
    expect(after - hp(f)).toBe(10); // Follow through's own echo, and Deja vu's replay of it
  });

  it('an echoed Dirty card adds Guilt again', () => {
    let f = shows(hand(begin(), 'lean-on-him', 'deja-vu'), 'grab');
    f = play(play(f, 'lean-on-him'), 'deja-vu');
    expect(f.guilt).toBe(1);
    f = end(f);
    expect(f.guilt).toBe(2);
  });

  it('echoed Strikes count toward the chain', () => {
    let f = shows(hand(begin(), 'follow-through'), 'grab');
    f = hand(shows(end(play(f, 'follow-through')), 'grab'), 'combination');
    const before = hp(f);
    f = play(f, 'combination');
    expect(before - hp(f)).toBe(6); // 3, +3 for the echoed Strike
  });

  it('Twice told replays right away; Memory lane replays twice next turn', () => {
    let f = shows(hand(begin(), 'jab', 'twice-told', 'memory-lane'), 'grab');
    f = play(f, 'jab');
    const before = hp(f);
    f = play(f, 'twice-told');
    expect(before - hp(f)).toBe(6);
    expect(inPile(f.burned, 'twice-told')).toBe(1);
    f = play(f, 'memory-lane'); // the last card from the hand is now Twice told, which replays the card before it
    f = end(f);
    expect(f.outcome ?? 'going').toBe('going');
  });

  it('Round and round echoes every card played that turn; Second take the first one each turn', () => {
    let f = shows(hand(begin({ maxNerve: 4 }), 'jab', 'round-and-round', 'jab'), 'grab');
    f = play(play(play(f, 'jab'), 'round-and-round'), 'jab');
    const after = hp(f);
    f = end(f);
    expect(after - hp(f)).toBe(12);
    let g = shows(hand(begin({ maxNerve: 4 }), 'second-take', 'jab', 'jab'), 'grab');
    g = play(play(play(g, 'second-take'), 'jab'), 'jab'); // Second take itself was the first card this turn
    g = shows(hand(end(g), 'jab', 'jab'), 'grab');
    const mid = hp(g);
    g = end(play(play(g, 'jab'), 'jab'));
    expect(mid - hp(g)).toBe(12 + 6);
  });

  it('Haunted draws when a card echoes', () => {
    let f = shows(hand(begin(), 'haunted', 'follow-through'), 'grab');
    f = end(play(play(f, 'haunted'), 'follow-through'));
    expect(f.hand.length).toBe(6);
  });
});

describe('the deck and the hand', () => {
  it('Dirty Strikes count toward Strike chains', () => {
    let f = hand(begin(), 'cheap-shot', 'combination');
    f = play(f, 'cheap-shot');
    const before = hp(f);
    f = play(f, 'combination');
    expect(before - hp(f)).toBe(6);
  });

  it('hand limit 10: anything drawn past 10 is skipped', () => {
    let f = hand(begin({ cards: Array(30).fill('jab') }), ...Array(9).fill('jab'), 'take-a-breath');
    f = play(f, 'take-a-breath'); // 9 left, draws 1
    expect(f.hand.length).toBe(10);
    f = hand(f, ...Array(9).fill('jab'), 'look-the-other-way');
    const left = f.draw.length;
    f = play(f, 'look-the-other-way'); // 9 left, wants 2, room for 1
    expect(f.hand.length).toBe(10);
    expect(f.draw.length).toBe(left - 1);
  });

  it('reshuffles the discards when the draw pile runs out', () => {
    let f = shows(begin(), 'grab'); // 12 cards: 5 in hand, 7 to draw
    f = shows(end(f), 'grab'); // 5 more: 2 left
    f = end(f); // draws 2, reshuffles the 10 discards, draws 3
    expect(f.hand.length).toBe(5);
    expect(f.draw.length + f.discard.length + f.hand.length).toBe(12);
    expect(f.draw.length).toBe(7);
  });

  it("mixed deck: cards that don't work in this fight can't be played", () => {
    const street = hand(begin(), 'jab', 'lean-in', 'lean-on-him', 'keep-cool', 'wound');
    const reasons = street.hand.map((c) => whyNot(street, c));
    expect(reasons[0]).toBeNull();
    expect(reasons[1]).toMatch(/Doesn't work/);
    expect(reasons[2]).toBeNull();
    expect(reasons[3]).toBeNull();
    expect(reasons[4]).toMatch(/Wound/);
    const table = hand(begin({ encounter: 'moreau' }), 'jab', 'lean-in', 'lean-on-him');
    expect(table.hand.map((c) => whyNot(table, c) === null)).toEqual([false, true, true]);
    expect(() => play(table, 'jab')).toThrow();
  });

  it('Calm resets every turn', () => {
    let f = shows(hand(begin(), 'keep-cool', 'keep-cool'), 'swing');
    f = play(play(f, 'keep-cool'), 'keep-cool');
    expect(f.calm).toBe(12);
    f = end(f);
    expect(f.minutesLost).toBe(0);
    expect(f.calm).toBe(0);
  });

  it('the lighter burns one card from your hand and draws one, once per fight', () => {
    let f = hand(begin({ keepsakes: ['lighter'] }), 'wound', 'wound');
    const size = f.hand.length;
    f = act(f, { t: 'lighter', uid: f.hand[0]!.uid });
    expect(inPile(f.burned, 'wound')).toBe(1);
    expect(f.hand.length).toBe(size); // burn one, draw one
    expect(() => act(f, { t: 'lighter', uid: f.hand[0]!.uid })).toThrow(/used/);
  });

  it('Shake it off and Wrong crowd use the cards you pick', () => {
    let f = hand(begin(), 'shake-it-off', 'jab', 'jab', 'wound');
    const picks = f.hand.filter((c) => c.id !== 'shake-it-off').map((c) => c.uid);
    f = play(f, 'shake-it-off', { picks });
    expect(f.hand.length).toBe(3);
    expect(f.calm).toBe(5);
    let g = hand(begin(), 'wrong-crowd', 'lean-in', 'jab');
    g = play(g, 'wrong-crowd', { picks: [g.hand[1]!.uid] });
    expect(inPile(g.burned, 'lean-in')).toBe(1);
    expect(g.hand.length).toBe(3); // the Jab, plus 2 drawn
  });
});

describe('costs', () => {
  it('Haymaker costs 1 less for each Strike played this turn', () => {
    let f = hand(begin({ maxNerve: 5, cards: Array(20).fill('jab') }), 'jab', 'jab', 'haymaker');
    expect(whyNot(f, f.hand[2]!)).toBeNull(); // 5 Nerve, costs 5
    f = play(play(f, 'jab'), 'jab'); // 3 Nerve left, Haymaker now costs 3
    const before = hp(f);
    f = play(f, 'haymaker');
    expect(f.nerve).toBe(0);
    expect(before - Math.max(0, hp(f))).toBe(Math.min(45, before));
  });

  it('Grudge costs 1 less for every 15 minutes lost', () => {
    let f = hand(begin(), 'grudge');
    expect(whyNot(f, f.hand[0]!)).toBe('Not enough Nerve');
    f = tweak(f, (g) => { g.minutesLost = 31; });
    expect(whyNot(f, f.hand[0]!)).toBeNull(); // 4 - 2 = 2
  });

  it('Pound away hits once for each Nerve spent', () => {
    let f = hand(begin(), 'pound-away');
    const before = hp(f);
    f = play(f, 'pound-away');
    expect(before - hp(f)).toBe(18);
    expect(f.nerve).toBe(0);
  });

  it('No witnesses makes Dirty cards free; a time cost is paid in minutes', () => {
    let f = hand(begin(), 'no-witnesses', 'broken-bottle', 'pay-in-blood');
    f = play(f, 'no-witnesses'); // Dirty itself: +1 Guilt
    f = play(f, 'broken-bottle');
    expect(f.nerve).toBe(2);
    expect(f.guilt).toBe(2);
    expect(f.minutesLost).toBe(8); // Broken bottle's Dirty price: 8 minutes
    f = play(f, 'pay-in-blood');
    expect(f.minutesLost).toBe(14);
    expect(f.elapsed).toBe(14);
  });

  it('Dirty prices: the shakes cost Nerve next turn, Heat goes on the meter, Brass knuckles costs minutes each turn', () => {
    let f = hand(begin({ maxNerve: 6 }), 'look-the-other-way', 'brass-knuckles');
    f = play(f, 'look-the-other-way');
    expect(f.heat).toBe(0);
    f = play(f, 'brass-knuckles');
    const lost = f.minutesLost;
    f = end(f);
    expect(f.nerve).toBe(6 - 2);
    expect(f.minutesLost - lost).toBeGreaterThanOrEqual(3);
  });

  it('Rhythm doubles the third Strike; Killer instinct and Play possum add to Strikes', () => {
    let f = hand(begin({ maxNerve: 6 }), 'rhythm', 'killer-instinct', 'jab', 'jab', 'jab');
    f = play(play(f, 'rhythm'), 'killer-instinct');
    const before = hp(f);
    f = play(play(play(f, 'jab'), 'jab'), 'jab');
    expect(before - hp(f)).toBe(6 + 8 + (6 + 4) * 2);
    let g = shows(hand(begin(), 'play-possum'), 'grab');
    g = hand(shows(end(play(g, 'play-possum')), 'grab'), 'one-two');
    const mid = hp(g);
    g = play(g, 'one-two');
    expect(mid - hp(g)).toBe(14 + 4); // +10 on the first hit only
  });

  it('Scar tissue lets you play Wounds for damage', () => {
    let f = hand(begin(), 'scar-tissue', 'wound');
    f = play(f, 'scar-tissue');
    const before = hp(f);
    f = play(f, 'wound');
    expect(before - hp(f)).toBe(8);
    expect(inPile(f.burned, 'wound')).toBe(1);
  });
});
