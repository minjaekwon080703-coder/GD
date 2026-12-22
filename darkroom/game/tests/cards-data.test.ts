import { describe, expect, it } from 'vitest';
import { ALL_CARDS, CARDS, RETIRED, REWARD_POOL, SPIRE_CARDS, STARTING_DECK } from '../src/data/cards';
import { resolve } from '../src/engine/cards';

// Card pool.md's 81; the 12 combo cards (Dec 11, 2026, family 'returns') are checked on their own below.
// So are the Slay the Spire style cards (Dec 22, 2026), which pushed 7 of the 81 out of the pool.
const BASE = REWARD_POOL.filter((c) => c.family !== 'returns' && !SPIRE_CARDS.includes(c)).concat([...RETIRED].map((id) => CARDS[id]!));
const count = (fn: (c: (typeof REWARD_POOL)[number]) => boolean) => BASE.filter(fn).length;

describe('the card pool as data', () => {
  it('has 81 reward cards: 33 street, 27 interrogation, 21 both', () => {
    expect(BASE.length).toBe(81);
    expect(REWARD_POOL.length).toBe(81 + 12 - RETIRED.size + SPIRE_CARDS.length);
    expect(SPIRE_CARDS.length).toBe(23);
    expect(count((c) => c.side === 'street')).toBe(33);
    expect(count((c) => c.side === 'interrogation')).toBe(27);
    expect(count((c) => c.side === 'both')).toBe(21);
  });

  it('splits the papers 36 / 28 / 13 / 4, by side as in Card pool.md', () => {
    const by = (side: string, paper: string) => count((c) => c.side === side && c.paper === paper);
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => count((c) => c.paper === p))).toEqual([36, 28, 13, 4]);
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => by('street', p))).toEqual([17, 10, 6, 0]);
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => by('interrogation', p))).toEqual([12, 9, 3, 3]);
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => by('both', p))).toEqual([7, 9, 4, 1]);
  });

  it('has 12 Dirty cards and 6 Evidence cards, with unique names', () => {
    expect(count((c) => !!c.dirty)).toBe(12);
    expect(count((c) => c.type === 'evidence')).toBe(6);
    expect(new Set(ALL_CARDS.map((c) => c.id)).size).toBe(ALL_CARDS.length);
  });

  it('uses only letters, digits and spaces in card names', () => {
    for (const c of ALL_CARDS) expect(c.name).toMatch(c.hero === 'pruitt' ? /^[A-Za-z0-9 '?!]+$/ : c.hero ? /^[A-Za-z0-9 ']+$/ : /^[A-Za-z0-9 ]+$/); // typed cards may carry an apostrophe; Pruitt's questions their marks
  });

  it('has the 12-card starting deck', () => {
    expect(STARTING_DECK.length).toBe(12);
    for (const id of STARTING_DECK) expect(CARDS[id]).toBeDefined();
  });

  it('reads every card both normal and upgraded, with no loose pairs or braces', () => {
    for (const c of ALL_CARDS) {
      for (const up of [false, true]) {
        const r = resolve(c.id, up);
        expect(r.text).not.toMatch(/[{}|]/);
        expect(JSON.stringify(r.fx)).not.toMatch(/"n":\[/);
        expect(r.cost === 'X' || Number.isInteger(r.cost)).toBe(true);
      }
    }
  });

  it("uses Card pool.md's current numbers", () => {
    expect(resolve('haymaker').cost).toBe(5);
    expect(resolve('haymaker').text).toContain('45 damage');
    expect(resolve('uppercut', true).cost).toBe(3); // a Heavy upgrade
    expect(resolve('uppercut', true).text).toBe('26 damage. Costs 1 less for each turn of Dazed on him');
    expect(resolve('brace', true).cost).toBe(2);
    expect(resolve('dossier', true).kw.opener).toBe(true);
    expect(resolve('jab', true).up).toBe(false); // starting cards don't upgrade
  });
});
