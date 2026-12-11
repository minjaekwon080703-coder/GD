// Ray Doyle's card rules (Card pool - Ray Doyle.md): two sides, clam up and Word, held chains, Turnover, Trail.
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { RAY_REWARDS, RAY_STARTING_DECK, rayId } from '../src/data/ray';
import { resolve } from '../src/engine/cards';
import { fightResult, whyNot } from '../src/engine/fight';
import { act, begin, end, hand, hp, play, shows, tweak } from './helpers';

const R = rayId;
const ray = (o: Parameters<typeof begin>[0] = {}) => begin({ hero: 'ray', cards: [...RAY_STARTING_DECK], ...o });
const street = (f: ReturnType<typeof begin>) => tweak(f, (g) => { g.enemies[0]!.hp = 500; g.enemies[0]!.maxHp = 500; });

describe("Ray's cards as data", () => {
  it('has 12 starters and 80 reward cards, each with a street side', () => {
    expect(RAY_STARTING_DECK.length).toBe(12);
    expect(RAY_REWARDS.length).toBe(80 + 3); // + 3 combo cards (Dec 11, 2026)
    for (const d of RAY_REWARDS) { expect(d.face).toBe('b'); expect(CARDS[d.twin!]!.face).toBe('s'); }
    expect(['newsprint', 'casefile', 'photo', 'silver'].map((p) => RAY_REWARDS.filter((c) => c.paper === p).length)).toEqual([34, 31 + 1, 10 + 2, 5]);
  });
  it('upgrades both sides by about a third', () => {
    expect(resolve(R('Nightstick'), true).text).toBe('7 damage');
    expect(resolve(R('Nightstick') + '.s', true).text).toBe('8 damage');
  });
});

describe('two sides', () => {
  it('plays the badge side by default and the street side when asked', () => {
    let f = street(hand(ray(), R('Nightstick'), R('Nightstick')));
    expect(whyNot(f, f.hand[0]!)).toMatch(/street fight/); // a Pressure side in a street fight
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    expect(hp(f)).toBe(500 - 6);
  });
  it('turning a card over in the hand is free and changes what it plays', () => {
    let f = street(hand(ray(), R('Nightstick')));
    f = act(f, { t: 'flip', uid: f.hand[0]!.uid });
    expect(f.nerve).toBe(3);
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    expect(hp(f)).toBe(500 - 6);
    expect(f.discard.some((c) => c.id === R('Nightstick'))).toBe(true); // the deck keeps the badge id
  });
});

describe('held chains', () => {
  it('every Strike adds 1 Chain, Strikes deal +1 per 2 Chain, and the chain carries to the next turn', () => {
    let f = street(hand(ray(), R('Nightstick'), R('Nightstick'), R('Nightstick')));
    for (let i = 0; i < 3; i++) f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    expect(f.chain).toBe(3);
    expect(hp(f)).toBe(500 - 6 - 7 - 7); // chain 1: +0, chain 2: +1, chain 3: +1
    f = tweak(shows(f, 'swing'), (g) => { g.enemies[0]!.cancelled = true; });
    f = end(f);
    expect(f.chain).toBe(3);
  });
  it('a hit that costs him minutes breaks it; so does a turn without a Strike', () => {
    let f = street(hand(ray(), R('Nightstick')));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    f = end(shows(f, 'swing'));
    expect(f.chain).toBe(0);
    f = tweak(f, (g) => { g.chain = 4; });
    f = end(tweak(shows(f, 'swing'), (g) => { g.enemies[0]!.cancelled = true; }));
    expect(f.chain).toBe(0);
  });
  it("Keep your head's street side keeps the chain through a hit", () => {
    let f = street(hand(ray(), R('Nightstick'), R('Keep your head')));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    f = end(shows(f, 'swing'));
    expect(f.chain).toBe(1);
  });
});

describe('clam up and Word', () => {
  it('a badge side across the table makes the suspect clam up: his next lie blocks 2 more, and Word goes up', () => {
    let f = hand(begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK], keepsakes: [] }), R('Nightstick'));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    expect(f.word).toBe(1);
    f = end(shows(f, 'small-lie'));
    expect(f.enemies[0]!.told[0]!.block).toBe(4 + 2);
  });
  it('the badge keepsake (Flash it) skips both, once a fight', () => {
    let f = hand(begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK], keepsakes: ['badge'] }), R('Nightstick'), R('Nightstick'));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    expect(f.word).toBe(0);
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    expect(f.word).toBe(1);
  });
  it('street sides never clam anyone up', () => {
    let f = hand(begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK], keepsakes: [] }), R('Notebook and pencil'));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    expect(f.word).toBe(0);
    expect(f.enemies[0]!.clammed).toBeFalsy();
  });
  it('Word from earlier tonight: +1 Composure per Word at the start of an interrogation', () => {
    const a = begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK] });
    const b = begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK], word: 3 });
    expect(hp(b) - hp(a)).toBe(3);
  });
  it('the fight reports the Word it added', () => {
    let f = hand(begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK], keepsakes: [] }), R('Nightstick'));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    f = tweak(hand(f, R('Nightstick')), (g) => { g.enemies[0]!.hp = 1; });
    f = act(f, { t: 'play', uid: f.hand[0]!.uid });
    expect(fightResult(f).word).toBe(2);
  });
});

describe('Turnover', () => {
  it('comes back next turn showing its other side, playable once, then goes to the discard', () => {
    let f = street(hand(ray(), R('Feint')));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    expect(f.discard.some((c) => c.id === R('Feint'))).toBe(false);
    f = end(tweak(shows(f, 'swing'), (g) => { g.enemies[0]!.cancelled = true; }));
    const back = f.hand.find((c) => c.id === R('Feint'))!;
    expect(back.turned).toBe('b');
    f = act(f, { t: 'play', uid: back.uid, face: 's' }); // the side is forced: badge, Calm
    expect(f.calm).toBe(5);
    expect(f.discard.some((c) => c.uid === back.uid && !c.turned)).toBe(true);
  });
});

describe("Ray's keepsakes in a fight", () => {
  it('taped knuckles: every fight starts with Chain 1', () => {
    expect(ray({ keepsakes: ['taped-knuckles'] }).chain).toBe(1);
  });
  it("Coyle's brass knuckles: a hit no longer breaks the chain", () => {
    let f = street(hand(ray({ keepsakes: ['coyle-brass'] }), R('Nightstick')));
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' });
    f = end(shows(f, 'swing'));
    expect(f.chain).toBe(1);
  });
  it('the whistle: a uniform takes the next hit, unless Loyalty is low', () => {
    let f = street(hand(ray({ keepsakes: ['whistle'] }), R('Nightstick')));
    f = act(f, { t: 'keep', id: 'whistle' });
    const before = f.minutesLost;
    f = end(shows(f, 'swing'));
    expect(f.minutesLost).toBe(before);
    let g = street(hand(ray({ keepsakes: ['whistle'], loyaltyTier: 0 }), R('Nightstick')));
    g = end(shows(act(g, { t: 'keep', id: 'whistle' }), 'swing'));
    expect(g.minutesLost).toBeGreaterThan(0);
  });
  it('the pitch pipe: both sides at once, for one cost', () => {
    let f = hand(begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK], keepsakes: ['pitch-pipe'] }), R('Notebook and pencil'));
    const was = hp(f);
    f = act(f, { t: 'play', uid: f.hand[0]!.uid, face: 'both' });
    expect(was - hp(f)).toBe(6 + 4);
    expect(f.nerve).toBe(2);
  });
});
