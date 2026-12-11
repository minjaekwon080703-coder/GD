// Nora Malone's card rules (Card pool - Nora Malone.md): Owed marks, calling in, the Undertow and the bay.
import { describe, expect, it } from 'vitest';
import { NORA_REWARDS, NORA_STARTING_DECK, noraId } from '../src/data/nora';
import { FIGHT } from '../src/data/tuning';
import { resolve } from '../src/engine/cards';
import { fightResult, whyNot } from '../src/engine/fight';
import { act, begin, end, hand, hp, play, shows, tweak } from './helpers';

const N = noraId;
const nora = (o: Parameters<typeof begin>[0] = {}) => begin({ hero: 'nora', cards: [...NORA_STARTING_DECK], ...o });
const tough = (f: ReturnType<typeof begin>) => tweak(f, (g) => { g.enemies[0]!.hp = 500; g.enemies[0]!.maxHp = 500; });
const owed = (f: ReturnType<typeof begin>, k = 0) => f.enemies[k]!.owed ?? 0;

describe("Nora's cards as data", () => {
  it('has 12 starters and 80 reward cards in the agreed printings', () => {
    expect(NORA_STARTING_DECK.length).toBe(12);
    expect(NORA_REWARDS.length).toBe(80 + 3); // + 3 combo cards (Dec 11, 2026)
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => NORA_REWARDS.filter((c) => c.paper === p).length)).toEqual([34, 31 + 1, 10 + 2, 5]);
    expect(NORA_REWARDS.every((c) => c.hero === 'nora')).toBe(true);
  });
  it('upgrades numbers by about a third but not Owed counts', () => {
    expect(resolve(N('Prayer card'), true).text).toBe('7 damage');
    expect(resolve(N('Make a note'), true).text).toBe('2 Owed. Prevent 4 minutes');
  });
});

describe('Owed marks and calling in', () => {
  it('Entries put marks on; Blackmail calls them in for damage per mark, then wipes them', () => {
    let f = tough(hand(nora(), N('Make a note'), N('Make a note'), N("Dewey's dirt")));
    f = play(f, N('Make a note'));
    f = play(f, N('Make a note'));
    expect(owed(f)).toBe(4);
    f = play(f, N("Dewey's dirt"));
    expect(hp(f)).toBe(500 - 16);
    expect(owed(f)).toBe(0);
    expect(f.undertow).toBe(3); // Blackmail raises the Undertow by 3
    expect(f.blackmailFight).toBe(1);
  });
  it('calling in works across the table too (as Pressure)', () => {
    let f = tough(hand(nora({ encounter: 'moreau' }), N('Make a note'), N("Dewey's dirt")));
    f = play(f, N('Make a note'));
    f = play(f, N("Dewey's dirt"));
    expect(500 - hp(f)).toBeGreaterThan(0);
  });
  it('a hit that wounds her settles the account', () => {
    let f = tough(hand(nora(), N('Make a note')));
    f = play(f, N('Make a note'));
    expect(owed(f)).toBe(2);
    f = tweak(f, (g) => { g.calm = 0; g.enemies[0]!.moves.push({ id: 'cut', name: 'Cut', kind: 'swing', fx: [{ k: 'hit', n: 2, wound: true }], text: '' } as never); g.enemies[0]!.queue = ['cut']; });
    f = end(f);
    expect(owed(f)).toBe(0);
  });
  it("Vivian's hatpin keeps half the marks once", () => {
    let f = tough(hand(nora({ keepsakes: ['hatpin'] }), N('Make a note'), N('Make a note')));
    f = play(f, N('Make a note')); f = play(f, N('Make a note'));
    f = tweak(f, (g) => { g.enemies[0]!.moves.push({ id: 'cut', name: 'Cut', kind: 'swing', fx: [{ k: 'hit', n: 2, wound: true }], text: '' } as never); g.enemies[0]!.queue = ['cut']; });
    f = end(f);
    expect(owed(f)).toBe(2);
  });
  it('old debts and the red pen start a fight with marks', () => {
    const f = nora({ debts: { 'dock-thug': 3 }, keepsakes: ['red-pen'] });
    expect(owed(f)).toBe(4);
  });
  it("Dewey's funeral card calls in at half value without Undertow", () => {
    let f = tough(hand(nora({ keepsakes: ['funeral-card'] }), N('Make a note'), N('Make a note')));
    f = play(f, N('Make a note')); f = play(f, N('Make a note'));
    f = act(f, { t: 'nora-keep', id: 'funeral-card' });
    expect(hp(f)).toBe(500 - 4 * FIGHT.funeralPerMark);
    expect(f.undertow).toBe(0);
  });
  it('Sins of the fathers doubles a call-in; Squeeze adds 1 per mark', () => {
    let f = tough(hand(nora(), N('Sins of the fathers'), N('Squeeze'), N('Ledger line'), N('Call it in')));
    f = tweak(f, (g) => { g.nerve = 10; });
    f = play(f, N('Sins of the fathers')); f = play(f, N('Squeeze')); f = play(f, N('Ledger line'));
    f = play(f, N('Call it in'));
    expect(hp(f)).toBe(500 - (3 + 1) * 2 * 2);
  });
});

describe('the Undertow and the bay', () => {
  it('past 30 the bay takes a card from her hand at the start of each turn', () => {
    let f = tough(nora({ undertow: 35 }));
    expect(f.under!.length).toBe(1);
    expect(f.hand.length).toBe(4);
    f = end(tweak(f, (g) => { g.enemies[0]!.cancelled = true; }));
    expect(f.under!.length).toBe(2);
  });
  it("Coyle's tide chart holds the bay off till 45", () => {
    const f = nora({ undertow: 35, keepsakes: ['tide-chart'] });
    expect(f.under!.length).toBe(0);
  });
  it('the fake press card gives the first taken card back next turn', () => {
    let f = tough(nora({ undertow: 35, keepsakes: ['press-card'] }));
    expect(f.under!.length).toBe(0);
    expect(f.pressBack!.length).toBe(1);
    f = end(tweak(f, (g) => { g.enemies[0]!.cancelled = true; }));
    expect(f.under!.length).toBe(1);
  });
  it('Penance lowers it, Deep water reads it', () => {
    let f = tough(hand(nora({ undertow: 20 }), N('Hail Mary'), N('Sink or swim')));
    f = play(f, N('Hail Mary'));
    expect(f.undertow).toBe(18);
    f = tweak(f, (g) => { g.undertow = 40; });
    f = play(f, N('Sink or swim'));
    expect(hp(f)).toBe(500 - 7);
  });
  it('the fight result hands back the Undertow and whether the break was clean', () => {
    let f = hand(nora({ encounter: 'moreau' }), N('Spare him'));
    f = tweak(f, (g) => { g.enemies[0]!.hp = 5; g.enemies[0]!.told = []; g.nerve = 3; });
    f = play(f, N('Spare him'));
    const r = fightResult(f);
    expect(r.outcome).toBe('won');
    expect(r.clean).toBe(true);
  });
  it('Same table needs 3 Sightings; Alms needs $3', () => {
    let f = hand(nora({ encounter: 'moreau' }), N('Same table'), N('Alms'));
    expect(whyNot(f, f.hand[0]!)).toMatch(/Sightings/);
    expect(whyNot(f, f.hand[1]!)).toMatch(/cash/);
    f = tweak(f, (g) => { g.sightings = 3; g.cash = 5; });
    expect(whyNot(f, f.hand[0]!)).toBeNull();
    expect(whyNot(f, f.hand[1]!)).toBeNull();
  });
});

describe('items', () => {
  it('hush money ends a street fight for Undertow', () => {
    const f = act(nora(), { t: 'nora-item', id: 'hush-money' });
    expect(f.outcome).not.toBeNull();
    expect(f.undertow).toBe(FIGHT.hushMoney);
  });
  it('the sealed envelope puts 2 Owed on', () => {
    const f = act(nora(), { t: 'nora-item', id: 'sealed-envelope' });
    expect(owed(f)).toBe(2);
  });
  void shows;
});
