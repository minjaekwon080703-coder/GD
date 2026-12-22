// The other four heroes' own enemies, five each (Dec 22): each one leans on that hero's build. Real numbers, like builds.test.ts.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FACES } from '../src/data/faces';
import { ENCOUNTERS, NEW_FACES } from '../src/data/enemies';
import { JOHN_STARTING_DECK, johnId } from '../src/data/john';
import { PRUITT_STARTING_DECK, pruittId } from '../src/data/pruitt';
import { NORA_STARTING_DECK, noraId } from '../src/data/nora';
import { RAY_STARTING_DECK, rayId } from '../src/data/ray';
import { FIGHT } from '../src/data/tuning';
import { fightResult, incoming } from '../src/engine/fight';
import { newNight, newRun, streetCrew } from '../src/engine/night';
import type { Fight } from '../src/engine/types';
import { begin, end, hand, hp, play, shows, tweak } from './helpers';
import { SET } from './night-helpers';
import { REAL_STRENGTHS } from './setup';

const J = johnId, P = pruittId, R = rayId, N = noraId;
beforeAll(() => { FACES.on = true; Object.assign(FIGHT as Record<string, unknown>, REAL_STRENGTHS); });
afterAll(() => { FACES.on = false; Object.assign(FIGHT as Record<string, unknown>, { rayStreet: 0, drunkDeal: 1, drunkTake: 1, calmKept: 0, tableLines: 1, noraPrice: 1 }); });

const ready = (g: Fight): void => { g.nerve = 9; g.calm = 0; };
const john = (encounter: string, drink: number, cards: string[] = [], heat = 0): Fight => tweak(hand(begin({ encounter, hero: 'john', cards: [...JOHN_STARTING_DECK], keepsakes: [], drink, heat }), ...cards), ready);
const pruitt = (encounter: string, cards: string[] = []): Fight => tweak(hand(begin({ encounter, hero: 'pruitt', cards: [...PRUITT_STARTING_DECK], keepsakes: [] }), ...cards), ready);
const ray = (encounter: string, cards: string[] = [], face: 'b' | 's' = 's'): Fight => tweak(hand(begin({ encounter, hero: 'ray', cards: [...RAY_STARTING_DECK], keepsakes: [] }), ...cards), (g) => { ready(g); for (const c of g.hand) c.showing = face; });
const nora = (encounter: string, cards: string[] = [], undertow = 0): Fight => tweak(hand(begin({ encounter, hero: 'nora', cards: [...NORA_STARTING_DECK], keepsakes: [], undertow }), ...cards), ready);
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

describe('Ray’s own', () => {
  it('Patrolman Russo: a badge side gives him Guard, a street side doesn’t', () => {
    expect(play(ray('russo', [R('Keep your head')], 'b'), R('Keep your head')).enemies[0]!.cover ?? 0).toBe(FACES.bookGuard);
    expect(play(ray('russo', [R('Nightstick')], 's'), R('Nightstick')).enemies[0]!.cover ?? 0).toBe(0);
  });

  it('bogus cop: the side that matches his act does half', () => {
    const did = (move: string, enc = 'bogus-cop'): number => { const f = shows(ray(enc, [R('Nightstick')]), move); return hp(f) - hp(play(f, R('Nightstick'))); };
    const kept = (move: string, enc = 'bogus-cop'): number => play(shows(ray(enc, [R('Keep your head')], 'b'), move), R('Keep your head')).calm;
    const s = did('swing', 'dock-thug'), b = kept('swing', 'dock-thug');
    expect([did('flashes-tin'), kept('flashes-tin')]).toEqual([s, Math.floor(b / 2)]);
    expect([did('drops-act'), kept('drops-act')]).toEqual([Math.floor(s / 2), b]);
  });

  it('Internal Affairs man: enough street sides and he leaves with the report', () => {
    const f = tweak(ray('ia-man', [R('Nightstick')]), (g) => { g.enemies[0]!.sigN = FACES.reportAt - 1; g.enemies[0]!.hp = 99; });
    expect(end(f).outcome).toBeNull();
    const g = end(play(f, R('Nightstick')));
    expect(g.outcome).not.toBeNull();
    expect(fightResult(g).reward).toBe(false);
    expect(g.heat - f.heat).toBe(FACES.reportHeat);
    const won = play(tweak(f, (x) => { x.enemies[0]!.hp = 1; }), R('Nightstick'));
    expect(won.outcome).toBe('won');
    expect(fightResult(won).reward).toBe(true);
  });

  it('sergeant and rookie: every second hit lands on the kid; Word gets round if he falls', () => {
    const at = (g: Fight): number => g.enemies.findIndex((e) => e.def === 'sergeant');
    let f = ray('sergeant', [R('Nightstick'), R('Nightstick')]);
    const s = at(f), k = 1 - s, h = f.enemies.map((e) => e.hp);
    f = play(f, R('Nightstick'), { target: s }); expect(f.enemies[s]!.hp).toBeLessThan(h[s]!); expect(f.enemies[k]!.hp).toBe(h[k]);
    const mid = f.enemies[s]!.hp;
    const word = f.word ?? 0;
    const down = play(tweak(f, (g) => { g.enemies[k]!.hp = 1; }), R('Nightstick'), { target: s });
    expect(down.enemies[s]!.hp).toBe(mid);
    expect(down.enemies[k]!.gone).toBe('beaten');
    expect((down.word ?? 0) - word).toBe(FACES.rookieWord);
    const won = play(tweak(ray('sergeant', [R('Nightstick')]), (g) => { g.enemies[s]!.hp = 1; }), R('Nightstick'), { target: s });
    expect(won.outcome).toBe('won');
    expect(won.enemies[k]!.gone).toBe('fled');
  });

  it('palooka: nothing, nothing, then the big one', () => {
    let f = ray('palooka');
    const lost: number[] = [];
    for (let i = 0; i < 3; i++) { const g = end(tweak(f, (x) => { x.hand = []; x.calm = 0; })); lost.push(g.minutesLost - f.minutesLost); f = g; }
    expect(lost).toEqual([0, 0, 22]);
  });
});

describe('Nora’s own', () => {
  const owed = (f: Fight, i = 0): number => f.enemies[i]!.owed ?? 0;
  const calm = (f: Fight): Fight => tweak(f, (g) => { g.calm = 99; g.hand = []; });
  it('deadbeat: marks drop off every turn', () => {
    const f = tweak(nora('deadbeat'), (g) => { g.enemies[0]!.owed = 5; });
    expect(owed(end(calm(f)))).toBe(5 - FACES.skipsMarks);
    expect(owed(end(calm(tweak(f, (g) => { g.enemies[0]!.owed = 1; }))))).toBe(0);
  });

  it('old money: Guard from the first turn, until he owes enough', () => {
    const f = nora('old-money');
    expect(f.enemies[0]!.cover).toBe(FACES.richGuard);
    expect(end(calm(f)).enemies[0]!.cover).toBe(FACES.richGuard);
    expect(end(calm(tweak(f, (g) => { g.enemies[0]!.owed = FACES.richStop; }))).enemies[0]!.cover).toBe(0);
  });

  it('card table: one tab for all of them; each one who falls gives the others Edge', () => {
    const f = nora('card-table', [N('IOU'), N('Prayer card')]);
    const g = play(f, N('IOU'), { target: 0 });
    expect(owed(g)).toBeGreaterThan(0);
    expect(g.enemies.map((e) => e.owed)).toEqual([owed(g), owed(g), owed(g)]);
    const h = play(tweak(g, (x) => { x.enemies[0]!.hp = 1; }), N('Prayer card'), { target: 0 });
    expect(h.enemies.map((e) => e.verse).slice(1)).toEqual([FACES.tableEdge, FACES.tableEdge]);
  });

  it('rival bookkeeper: hits that land put marks on her, and he calls them in', () => {
    const quiet = (g: Fight): Fight => tweak(g, (x) => { x.hand = []; x.calm = 0; });
    let f = end(quiet(shows(nora('rival-books'), 'carry-the-one')));
    expect(f.enemies[0]!.sigN).toBe(3);
    expect(end(calm(shows(f, 'your-column'))).enemies[0]!.sigN).toBe(3); // stopped whole: no mark
    f = quiet(shows(f, 'calls-you-in'));
    expect(said(f)).toBe(3 * FACES.tabMinutes);
    const g = end(f);
    expect(g.minutesLost - f.minutesLost).toBe(3 * FACES.tabMinutes);
    expect(g.enemies[0]!.sigN).toBe(0);
  });

  it('man in the wet coat: her Undertow is his Edge; beaten, it drops', () => {
    const of = (u: number): number => { const f = tweak(shows(nora('wet-coat', [], u), 'pulls-you-in'), (g) => { g.hand = []; g.calm = 0; }); expect(minutes(f)).toBe(said(f)); return said(f); };
    expect(of(25) - of(0)).toBe(2);
    const f = tweak(nora('wet-coat', [N('Prayer card')], 25), (g) => { g.enemies[0]!.hp = 1; });
    expect((play(f, N('Prayer card')).undertow ?? 0) - (f.undertow ?? 0)).toBe(-FACES.tideDrop);
  });
});

it('the clock agrees with what every one of them does', () => {
  for (const x of NEW_FACES.filter((y) => y.hero && y.hero !== 'kessler')) {
    const f = x.hero === 'john' ? john(x.id, 6, [], 3) : x.hero === 'ray' ? ray(x.id) : x.hero === 'nora' ? nora(x.id, [], 15) : pruitt(x.id);
    for (const m of f.enemies[0]!.moves) { const g = tweak(shows(f, m.id), (y) => { y.hand = []; y.calm = 0; }); expect(minutes(g), `${x.id} ${m.id}`).toBe(said(g)); }
  }
});

describe('who meets whom', () => {
  const crews = (hero: 'ray' | 'nora' | 'john' | 'pruitt' | undefined, loop: number, seeds: number): string[][] => Array.from({ length: seeds }, (_, s) => {
    const n = newNight({ ...newRun(hero), loop }, `own${s}`, SET);
    return Array.from({ length: 5 }, (_x, i) => streetCrew(n, (['docks', 'street', 'downtown'] as const)[i % 3]!));
  });
  it('only their own hero meets them, each from its loop, about one a night', () => {
    const own = NEW_FACES.filter((x) => x.hero && x.hero !== 'kessler');
    expect(own.length).toBe(20);
    for (const x of own) expect(ENCOUNTERS[x.id]).toBeTruthy();
    for (const hero of ['ray', 'nora', 'john', 'pruitt', undefined] as const) for (const loop of [1, 2, 3, 4, 7]) {
      const all = crews(hero, loop, 200), met = new Set(all.flat());
      for (const x of own) expect(met.has(x.id), `${x.id} ${hero} loop ${loop}`).toBe(x.hero === hero && loop >= x.from);
      const ids = new Set(own.map((x) => x.id)), perNight = all.flat().filter((id) => ids.has(id)).length / 200;
      if (hero && loop > 2) { expect(perNight).toBeGreaterThan(.7); expect(perNight).toBeLessThan(1.4); }
    }
  });
});
