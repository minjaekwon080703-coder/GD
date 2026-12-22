// John's five and Pruitt's five own enemies (Dec 22): each one leans on that hero's build. Real numbers, like builds.test.ts.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FACES } from '../src/data/faces';
import { ENCOUNTERS, NEW_FACES } from '../src/data/enemies';
import { JOHN_STARTING_DECK, johnId } from '../src/data/john';
import { PRUITT_STARTING_DECK, pruittId } from '../src/data/pruitt';
import { FIGHT } from '../src/data/tuning';
import { fightResult, incoming } from '../src/engine/fight';
import { newNight, newRun, streetCrew } from '../src/engine/night';
import type { Fight } from '../src/engine/types';
import { begin, end, hand, hp, play, shows, tweak } from './helpers';
import { SET } from './night-helpers';
import { REAL_STRENGTHS } from './setup';

const J = johnId, P = pruittId;
beforeAll(() => { FACES.on = true; Object.assign(FIGHT as Record<string, unknown>, REAL_STRENGTHS); });
afterAll(() => { FACES.on = false; Object.assign(FIGHT as Record<string, unknown>, { rayStreet: 0, drunkDeal: 1, drunkTake: 1, calmKept: 0, tableLines: 1, noraPrice: 1 }); });

const ready = (g: Fight): void => { g.nerve = 9; g.calm = 0; };
const john = (encounter: string, drink: number, cards: string[] = [], heat = 0): Fight => tweak(hand(begin({ encounter, hero: 'john', cards: [...JOHN_STARTING_DECK], keepsakes: [], drink, heat }), ...cards), ready);
const pruitt = (encounter: string, cards: string[] = []): Fight => tweak(hand(begin({ encounter, hero: 'pruitt', cards: [...PRUITT_STARTING_DECK], keepsakes: [] }), ...cards), ready);
const minutes = (f: Fight): number => end(f).minutesLost - f.minutesLost;
const said = (f: Fight): number => incoming(f).reduce((a, r) => a + r.minutes, 0);
const has = (f: Fight, id: string): number => f.hand.filter((c) => c.id === id).length;

describe('John’s own', () => {
  it('temperance man pours his glass out, the big spender fills it', () => {
    expect(end(shows(john('temperance', 6), 'pours-out')).drink).toBe(6 - FACES.pourOut);
    expect(end(shows(john('big-spender', 4), 'next-round')).drink).toBe(4 + FACES.buysRound);
  });

  it('bounty man: 1 more for each Heat; beaten, Heat drops', () => {
    expect(minutes(shows(john('bounty-man', 0, [], 0), 'blackjack'))).toBe(4);
    expect(minutes(shows(john('bounty-man', 0, [], 5), 'blackjack'))).toBe(9);
    const won = play(tweak(john('bounty-man', 0, [J('Haymaker')], 5), (g) => { g.enemies[0]!.hp = 1; }), J('Haymaker'));
    expect(won.outcome).toBe('won');
    expect(fightResult(won).heat).toBe(-FACES.bountyHeat);
  });

  it('bottle thrower: throw it back, or keep it and drink it', () => {
    const f = tweak(end(shows(john('bottle-man', 2), 'lobs-one')), ready);
    expect(has(f, 'loose-bottle')).toBe(1);
    const back = play(f, 'loose-bottle');
    expect(hp(f) - hp(back)).toBe(FACES.bottleHit);
    expect(has(back, 'loose-bottle')).toBe(0);
    const kept = end(shows(f, 'breaks-one'));
    expect(kept.drink).toBe(2 + FACES.bottleDrink);
    expect([...kept.hand, ...kept.discard, ...kept.draw].some((c) => c.id === 'loose-bottle')).toBe(false);
  });

  it('the man you see twice: one while he is sober, two while he is drunk, on both ends', () => {
    const sober = shows(john('seen-twice', 0), 'left-one'), drunk = shows(john('seen-twice', 6), 'left-one');
    expect(minutes(sober)).toBe(6);
    expect(minutes(drunk)).toBe(Math.floor(6 * FIGHT.drunkTake) * 2);
    const one = john('seen-twice', 6, [J('Haymaker'), J('Bar brawl')]);
    expect(hp(one) - hp(play(one, J('Haymaker')))).toBe(12);
    expect(hp(one) - hp(play(one, J('Bar brawl')))).toBe(12); // 4, half again, on both of him
  });
});

describe('Pruitt’s own', () => {
  it('heckler: half of what he saved is gone', () => {
    const saved = (enc: string): number => end(tweak(shows(pruitt(enc), enc === 'heckler' ? 'throws-fruit' : 'swing'), (g) => { g.calm = 40; g.enemies[0]!.cancelled = true; })).calm;
    expect(saved('dock-thug')).toBe(20);
    expect(saved('heckler')).toBe(10);
  });

  it('windmill: every swing his Calm stops whole costs the man Grit', () => {
    const f = tweak(shows(pruitt('windmill'), 'six-swings'), (g) => { g.calm = 7; }), g = end(f);
    expect(g.minutesLost).toBe(5);
    expect(hp(f) - hp(g)).toBe(3 * FACES.swingCost); // three whole swings; the fourth only half
    const k = end(tweak(shows(pruitt('windmill'), 'six-swings'), (x) => { x.calm = 99; x.enemies[0]!.hp = 3; }));
    expect(k.outcome).toBe('won');
  });

  it('loudmouth: two moves in the open, and an Objection that catches one costs him the next', () => {
    let f = pruitt('loudmouth', [P('Objection!')]);
    expect(f.enemies[0]!.seen).toBe(2);
    expect(f.enemies[0]!.queue.length).toBe(2);
    f = play(tweak(f, (g) => { g.enemies[0]!.queue = ['big-one', 'big-one']; }), P('Objection!'));
    f = end(f);
    expect(f.enemies[0]!.skipNext).toBe(true);
    expect(f.enemies[0]!.seen).toBe(2);
    expect(said(f)).toBe(0);
    const lost = f.minutesLost;
    f = end(tweak(f, (g) => { g.set = []; g.hand = []; }));
    expect(f.minutesLost).toBe(lost);
    expect(f.enemies[0]!.skipNext).toBeFalsy();
  });

  it('process server: Papers cost minutes every turn until he signs them', () => {
    let f = end(shows(pruitt('process-server'), 'served'));
    expect(has(f, 'papers')).toBe(1);
    const quiet = (g: Fight): Fight => tweak(g, (x) => { x.enemies[0]!.cancelled = true; x.calm = 0; x.nerve = 9; });
    const lost = f.minutesLost;
    f = end(quiet(f));
    expect(f.minutesLost - lost).toBe(FACES.papersMinutes);
    expect(has(f, 'papers')).toBe(1);
    f = end(quiet(play(tweak(f, (g) => { g.nerve = 1; }), 'papers')));
    expect(f.minutesLost - lost).toBe(FACES.papersMinutes);
    expect([...f.hand, ...f.discard, ...f.draw].some((c) => c.id === 'papers')).toBe(false);
  });

  it('old client: still standing after his turns, he sits down and it is a win', () => {
    let f = pruitt('old-client');
    for (let i = 0; i < FACES.clientTurns; i++) { expect(f.outcome).toBeNull(); f = end(tweak(f, (g) => { g.calm = 60; g.hand = []; })); }
    expect(f.outcome).toBe('won');
    expect(fightResult(f).reward).toBe(true);
  });
});

it('the clock agrees with what every one of them does', () => {
  for (const x of NEW_FACES.filter((y) => y.hero === 'john' || y.hero === 'pruitt')) {
    const f = x.hero === 'john' ? john(x.id, 6, [], 3) : pruitt(x.id);
    for (const m of f.enemies[0]!.moves) { const g = tweak(shows(f, m.id), (y) => { y.hand = []; }); expect(minutes(g), `${x.id} ${m.id}`).toBe(said(g)); }
  }
});

describe('who meets whom', () => {
  const crews = (hero: 'john' | 'pruitt' | undefined, loop: number, seeds: number): string[][] => Array.from({ length: seeds }, (_, s) => {
    const n = newNight({ ...newRun(hero), loop }, `own${s}`, SET);
    return Array.from({ length: 5 }, (_x, i) => streetCrew(n, (['docks', 'street', 'downtown'] as const)[i % 3]!));
  });
  it('only their own hero meets them, each from its loop, about one a night', () => {
    const own = NEW_FACES.filter((x) => x.hero === 'john' || x.hero === 'pruitt');
    expect(own.length).toBe(10);
    for (const x of own) expect(ENCOUNTERS[x.id]).toBeTruthy();
    for (const hero of ['john', 'pruitt', undefined] as const) for (const loop of [1, 2, 3, 4, 7]) {
      const all = crews(hero, loop, 200), met = new Set(all.flat());
      for (const x of own) expect(met.has(x.id), `${x.id} ${hero} loop ${loop}`).toBe(x.hero === hero && loop >= x.from);
      const ids = new Set(own.map((x) => x.id)), perNight = all.flat().filter((id) => ids.has(id)).length / 200;
      if (hero && loop > 2) { expect(perNight).toBeGreaterThan(.7); expect(perNight).toBeLessThan(1.4); }
    }
  });
});
