// John Doe's card rules (Card pool - John Doe.md): Drink flips the hand, Nobody believes a drunk, Heat, Notes.
import { describe, expect, it } from 'vitest';
import { JOHN_REWARDS, JOHN_STARTING_DECK, drunkId, johnId } from '../src/data/john';
import { resolve } from '../src/engine/cards';
import { cardCost, fightResult, johnDrunk, whyNot } from '../src/engine/fight';
import { act, begin, end, hand, hp, play, shows, tweak } from './helpers';

const J = johnId;
const john = (o: Parameters<typeof begin>[0] = {}) => begin({ hero: 'john', cards: [...JOHN_STARTING_DECK], ...o });
const tough = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = 500; e.maxHp = 500; } });

describe("John's cards as data", () => {
  it('has 12 starters and 80 reward cards on the agreed napkins', () => {
    expect(JOHN_STARTING_DECK.length).toBe(12);
    expect(JOHN_REWARDS.length).toBe(80 + 3); // + 3 combo cards (Dec 11, 2026); Dec 22: 8 swapped for his all-in build
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => JOHN_REWARDS.filter((c) => c.paper === p).length)).toEqual([32, 33, 13, 5]);
    expect(JOHN_REWARDS.every((c) => c.hero === 'john' && c.twin === drunkId(c.id))).toBe(true);
  });
  it('both texts upgrade together', () => {
    expect(resolve(J('Haymaker'), true).text).toBe('8 damage');
    expect(resolve(drunkId(J('Haymaker')), true).text).toBe('11 damage. Lose 2 minutes');
  });
});

describe('Drink flips the hand', () => {
  it('reads sober below 5 and drunk from 5; Swig raises Drink', () => {
    let f = tough(hand(john({ drink: 3 }), J('Swig'), J('Haymaker')));
    expect(johnDrunk(f)).toBe(false);
    f = play(f, J('Swig'));
    expect(f.drink).toBe(5);
    expect(johnDrunk(f)).toBe(true);
    f = play(f, J('Haymaker'));
    expect(hp(f)).toBe(500 - 8); // drunk Haymaker: 8, and 2 minutes lost
    expect(f.minutesLost).toBe(2);
  });
  it('a blackout at 10 is held till the fight ends', () => {
    let f = tough(hand(john({ drink: 9 }), J('Swig')));
    f = play(f, J('Swig'));
    expect(f.drink).toBe(10);
    expect(f.blackoutAfter).toBe(true);
  });
  it("John can't turn a card over himself", () => {
    const f = hand(john(), J('Haymaker'));
    expect(() => act(f, { t: 'flip', uid: f.hand[0]!.uid })).toThrow();
  });
  it('morning-after memory cards are blank while drunk', () => {
    const f = hand(john({ encounter: 'moreau', drink: 6 }), 'not-so-small');
    expect(whyNot(f, f.hand[0]!)).toMatch(/smear/);
  });
});

describe('Nobody believes a drunk', () => {
  it('drunk Evidence cancels nothing, unless the church key, the handkerchief or leaning in his face says so', () => {
    const cancels = (o: Parameters<typeof begin>[0], change: (g: ReturnType<typeof begin>) => void = () => {}): boolean => {
      let f = tough(hand(john({ encounter: 'whitcomb', ...o }), J('Saw it happen')));
      f = tweak(shows(f, 'smooth-lie'), change);
      f = play(f, J('Saw it happen'));
      return 500 - hp(f) > 6;
    };
    expect(cancels({ drink: 0 })).toBe(true);
    expect(cancels({ drink: 6 })).toBe(false);
    expect(cancels({ drink: 6, keepsakes: ['church-key'] })).toBe(true);
    expect(cancels({ drink: 6 }, (g) => { g.believeNext = true; })).toBe(true);
    expect(cancels({ drink: 6 }, (g) => { g.stance = 'lean'; })).toBe(true);
  });
});

describe('Heat and notes', () => {
  it('Lay low lowers Heat after the fight; Heat cards read Heat now', () => {
    let f = tough(hand(john({ heat: 6 }), J('Lay low'), J('Desperate swing')));
    f = play(f, J('Lay low'));
    expect(f.heat).toBe(-1);
    f = play(f, J('Desperate swing'));
    expect(500 - hp(f)).toBe(3 + 5);
  });
  it('a Note card is left at the stop instead of discarded, one a stop', () => {
    let f = tough(hand(john(), J('Napkin note'), J('Scribble')));
    f = play(f, J('Napkin note'));
    f = play(f, J('Scribble'));
    expect(f.notes!.map((x) => x.id)).toEqual([J('Napkin note')]);
    expect(f.discard.some((c) => c.id === J('Scribble'))).toBe(true);
    f = tweak(f, (g) => { g.enemies[0]!.hp = 0; g.enemies[0]!.gone = 'beaten'; g.phase = 'over'; g.outcome = 'won'; });
    expect(fightResult(f).notes!.length).toBe(1);
  });
  it('costs and the drunk-only Fades', () => {
    const f = hand(john({ drink: 8 }), J('Bottom of the bottle'));
    expect(cardCost(f, f.hand[0]!)).toBe(0);
    let g = tough(hand(john({ drink: 6 }), J('Pocket lint'), J('Elbow')));
    g = end(g);
    expect(g.burned.some((c) => c.id === J('Pocket lint'))).toBe(true);
  });
});
