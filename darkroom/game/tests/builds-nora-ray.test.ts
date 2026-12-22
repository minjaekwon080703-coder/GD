// Nora's slow debt and Ray's two-step (Dec 22, 2026): marks that make them fold, Chain that grows by changing sides, their
// new cards, the slow start and the once-a-run fights. Real numbers and switches on (tests/setup.ts turns them off).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { ENEMIES } from '../src/data/enemies';
import { NORA_REWARDS, NORA_STARTING_DECK, noraId } from '../src/data/nora';
import { NIGHT } from '../src/data/night';
import { RAY_REWARDS, RAY_STARTING_DECK, rayId } from '../src/data/ray';
import { SIMPLE } from '../src/data/simplify';
import { FIGHT } from '../src/data/tuning';
import { covered, whyNot } from '../src/engine/fight';
import { canLayLow, laterCard, newNight, newRun, type Night } from '../src/engine/night';
import type { Face, Fight, Hero } from '../src/engine/types';
import { act, begin, end, hand, hp, inPile, lastEvents, play, shows, tweak } from './helpers';
import { SET, go, visit } from './night-helpers';
import { REAL_SIMPLE, REAL_STRENGTHS } from './setup';

const was = { ...FIGHT };
beforeAll(() => { Object.assign(FIGHT as Record<string, unknown>, REAL_STRENGTHS, { phases: true }); Object.assign(SIMPLE, REAL_SIMPLE); });
afterAll(() => { Object.assign(FIGHT as Record<string, unknown>, was); for (const k of Object.keys(SIMPLE) as (keyof typeof SIMPLE)[]) (SIMPLE as Record<string, boolean>)[k] = false; });
const N = noraId, R = rayId;
const set = (f: Fight, n: number, owed = 0): Fight => tweak(f, (g) => { for (const e of g.enemies) { e.hp = n; e.maxHp = Math.max(n, 500); e.owed = owed; } g.nerve = 9; });
const nora = (cards: string[], life = 500, owed = 0, o: Parameters<typeof begin>[0] = {}): Fight => hand(set(begin({ hero: 'nora', cards: [...NORA_STARTING_DECK], keepsakes: [], ...o }), life, owed), ...cards);
const ray = (cards: string[], o: Parameters<typeof begin>[0] = {}): Fight => hand(set(begin({ hero: 'ray', cards: [...RAY_STARTING_DECK], keepsakes: [], ...o }), 500), ...cards);
const side = (f: Fight, id: string, face: Face): Fight => play(f, R(id), { face });
const owes = (f: Fight, i = 0): number => f.enemies[i]!.owed ?? 0;
const quiet = (f: Fight): Fight => tweak(f, (g) => { for (const e of g.enemies) { e.queue = [e.queue[0]!]; e.cancelled = true; } });

describe('Nora, slow debt', () => {
  it('whoever owes more than he has left folds at the end of his turn, not before it', () => {
    const f = nora([N('Make a note')], 3 * 6, 4);
    expect(covered(f, f.enemies[0]!)).toBe(false);
    const g = play(f, N('Make a note'));
    expect(covered(g, g.enemies[0]!)).toBe(true);
    expect(g.outcome).toBeFalsy();
    const h = end(quiet(g));
    expect(h.outcome).toBe('won');
    expect(lastEvents.some((e) => e.t === 'fold')).toBe(true);
    expect(end(quiet(nora([], 19, 6))).outcome).toBeFalsy();
  });
  it('Guard does not save him', () => {
    expect(end(quiet(tweak(nora([], 9, 3), (g) => { g.enemies[0]!.cover = 50; }))).outcome).toBe('won');
  });
  it('a boss pays with half of everything the first time, and folds for good the second', () => {
    const boss = Object.values(ENEMIES).find((e) => e.phase2 && e.id === 'coyle') ?? Object.values(ENEMIES).find((e) => e.phase2)!;
    let f = begin({ hero: 'nora', encounter: 'coyle', cards: [...NORA_STARTING_DECK], keepsakes: [] });
    const at = f.enemies.findIndex((e) => e.def === boss.id);
    f = quiet(tweak(f, (g) => { g.enemies[at]!.owed = 99; g.calm = 99; }));
    f = end(f);
    expect(f.outcome).toBeFalsy();
    expect(f.enemies[at]!.hp).toBeLessThanOrEqual(Math.floor(f.enemies[at]!.maxHp / 2));
    expect([f.enemies[at]!.phased, owes(f, at)]).toEqual([true, 0]);
    f = end(quiet(tweak(f, (g) => { g.enemies[at]!.owed = 99; g.calm = 99; })));
    expect(f.enemies[at]!.gone).toBe('beaten');
  });
  it('Pass the plate copies itself; Final notice spends it all; Word gets round reaches everyone', () => {
    let f = nora([N('Pass the plate')]); const had = inPile(f.discard, N('Pass the plate'));
    f = play(f, N('Pass the plate'));
    expect([owes(f), inPile(f.discard, N('Pass the plate')) - had]).toEqual([1, 2]);
    const x = nora([N('Final notice')]); x.nerve = 3;
    f = act(x, { t: 'play', uid: x.hand[0]!.uid, x: 3 });
    expect([owes(f), f.nerve]).toEqual([6, 0]);
    f = play(nora([N('Word gets round')], 500, 0, { encounter: 'corner-boys' }), N('Word gets round'));
    expect(f.enemies.map((e) => e.owed)).toEqual([2, 2, 2]);
  });
  it('Judgement makes a mark worth 4; Black veil prevents; Hand in his pocket grows with the marks', () => {
    let f = play(nora([N('Judgement')], 8, 2), N('Judgement'));
    expect(covered(f, f.enemies[0]!)).toBe(true);
    f = play(nora([N('Black veil'), N('Make a note')]), N('Black veil'));
    const calm = f.calm; f = play(f, N('Make a note'));
    expect(f.calm - calm).toBe(3 + 2);
    f = nora([N('Hand in his pocket')], 500, 5); const c = f.calm;
    expect(play(f, N('Hand in his pocket')).calm - c).toBe(4 + 5);
  });
  it('Wages of sin: he who hurts you owes; Next of kin: the debt is inherited; Frozen account: a Wound can not wipe it', () => {
    let f = play(nora([N('Wages of sin')]), N('Wages of sin'));
    f = end(shows({ ...f, calm: 0 }, 'swing'));
    expect(f.minutesLost).toBeGreaterThan(0);
    expect(owes(f)).toBe(2);
    f = play(nora([N('Next of kin'), N('Prayer card')], 500, 0, { encounter: 'corner-boys' }), N('Next of kin'));
    f = tweak(f, (g) => { g.enemies[0]!.hp = 1; g.enemies[0]!.owed = 7; });
    f = play(f, N('Prayer card'), { target: f.enemies[0]!.key });
    expect(owes(f, 1)).toBe(4);
    const wound = (g: Fight): number => { const e = tweak(g, (d) => { d.calm = 0; d.enemies[0]!.windup = true; d.enemies[0]!.queue = ['swing']; }); return owes(end(e)); };
    const base = nora([N('Frozen account')], 500, 6, { encounter: 'hired-muscle' });
    expect(wound(base)).toBeLessThan(6);
    expect(wound(play(base, N('Frozen account')))).toBe(6);
  });
});

describe('Ray, the two-step', () => {
  it('Chain grows when he changes sides, across turns too, and not when he repeats one', () => {
    let f = ray(Array(5).fill(R('Keep your head')));
    f = side(f, 'Keep your head', 'b'); expect(f.chain ?? 0).toBe(0);
    f = side(f, 'Keep your head', 's'); expect(f.chain).toBe(1);
    f = side(f, 'Keep your head', 's'); expect(f.chain).toBe(1);
    f = side(f, 'Keep your head', 'b'); expect(f.chain).toBe(2);
    f = hand(end(quiet(f)), R('Nightstick')); expect(f.chain).toBe(2);
    expect(side(f, 'Nightstick', 's').chain).toBe(3);
  });
  it('every 3 Chain is 1 more on any hit; a hit that lands halves it', () => {
    const hit = (chain: number): number => 500 - hp(side({ ...ray([R('Nightstick')]), chain }, 'Nightstick', 's'));
    expect(hit(6) - hit(0)).toBe(2);
    const table = (chain: number): number => 500 - hp(side({ ...ray([R('Notebook and pencil')], { encounter: 'moreau' }), chain }, 'Notebook and pencil', 'b'));
    expect(table(6) - table(0)).toBe(2);
    expect(end(shows({ ...ray([]), chain: 9, calm: 0 }, 'swing')).chain).toBe(4);
    const road = side(ray([R('Roadwork')]), 'Roadwork', 's');
    expect(end(shows({ ...road, chain: 9, calm: 0 }, 'swing')).chain).toBe(8);
  });
  it('a side that has no use here is a flash: a little prevented on the street, a little damage at a table', () => {
    let f = ray([R('Nightstick')]); const c = f.calm;
    f = side(f, 'Nightstick', 'b');
    expect([f.calm - c, hp(f)]).toEqual([FIGHT.flash, 500]);
    f = side(ray([R('Nightstick')], { encounter: 'moreau' }), 'Nightstick', 's');
    expect(500 - hp(f)).toBe(FIGHT.flash);
  });
  it('Protect and serve pays for the switch; Plain clothes counts as either; Long arm counts them all', () => {
    let f = side(ray([R('Protect and serve'), R('Protect and serve')]), 'Protect and serve', 'b');
    expect(f.calm).toBe(5);
    expect(500 - hp(side(f, 'Protect and serve', 's'))).toBe(10 + FIGHT.rayStreet);
    f = side(ray([R('Keep your head'), R('Plain clothes'), R('Keep your head')]), 'Keep your head', 'b');
    f = side(f, 'Plain clothes', 'b'); expect(f.chain).toBe(1);
    f = side(f, 'Keep your head', 'b'); expect(f.chain).toBe(2);
    f = side({ ...ray([R('Long arm of the law')]), lastSide: 'b', switchTurn: 2 }, 'Long arm of the law', 's');
    expect(500 - hp(f)).toBe(12 + FIGHT.rayStreet); // three switches, Chain 1
  });
  it('Right behind you comes back once a turn; Night court plays both sides; Double shift, Split knuckles and Keep them guessing answer switches', () => {
    let f = ray([R('Right behind you'), R('Keep your head'), R('Keep your head'), R('Keep your head')]);
    f = side(f, 'Right behind you', 's'); f = side(f, 'Keep your head', 'b');
    expect(inPile(f.hand, R('Right behind you'))).toBe(1);
    f = side(f, 'Right behind you', 's'); f = side(f, 'Keep your head', 'b');
    expect(inPile(f.hand, R('Right behind you'))).toBe(0);
    f = side(ray([R('Night court'), R('Protect and serve')]), 'Night court', 's');
    const c = f.calm; f = side(f, 'Protect and serve', 'b');
    expect(f.calm).toBeGreaterThan(c); expect(hp(f)).toBeLessThan(500);
    f = ray([R('Double shift'), R('Split knuckles'), R('Keep them guessing'), R('Keep your head'), R('Keep your head'), R('Keep your head'), R('Keep your head')]);
    f = side(f, 'Double shift', 'b'); f = side(f, 'Split knuckles', 'b'); f = side(f, 'Keep them guessing', 'b');
    const nerve = f.nerve, calm = f.calm;
    f = side(f, 'Keep your head', 's'); expect(f.nerve).toBe(nerve - 1 + 1); expect(f.calm - calm).toBe(4 + 2);
    f = side(f, 'Keep your head', 'b'); f = side(f, 'Keep your head', 's');
    expect(f.enemies[0]!.statuses.winded).toBeGreaterThan(0);
  });
});

const at = (hero: Hero, loop: number, seed = 's'): Night => newNight({ ...newRun(hero), loop }, seed, SET);
describe('a slow start for them too', () => {
  it('Nora: the bay takes nothing on loop 1; Dewey is loop 3', () => {
    const one = at('nora', 1); one.run.nora!.undertow = 90; one.run.nora!.wentDeep = true;
    const f = visit(one, 'fight').fight!; expect(f.noBay).toBe(true);
    expect(end({ ...f, calm: 99 }).under ?? []).toEqual([]);
    const two = at('nora', 2); two.run.nora!.wentDeep = true; two.clock = 300;
    expect(visit(two, 'pub').mode).not.toMatchObject({ k: 'nora-dewey' });
    const three = at('nora', 3); three.clock = 300;
    expect(visit(three, 'pub').mode).toMatchObject({ k: 'nora-dewey' });
  });
  it('Ray: no Word and no trail on loop 1, the trail on loop 2, Kessler himself on loop 3', () => {
    const go2 = (loop: number, clock: number): Night => { const n = at('ray', loop); n.clock = clock; return visit(n, 'pub'); };
    expect(go2(1, 200).ray!.marks).toEqual([]);
    expect(go2(2, 200).ray!.marks).toEqual(['pub']);
    expect(go2(2, 100).fight?.encounter).toBeUndefined();
    expect(go2(3, 100).fight?.encounter).toBe('kessler-f2f');
    expect(visit(at('ray', 1), 'fight').fight!.noWord).toBe(true);
  });
  it('rewards wait for their rules', () => {
    const later = (h: Hero, loop: number, id: string): boolean => laterCard(at(h, loop).run, CARDS[id]!);
    for (const c of ['Hail Mary', 'Going under', 'Benediction']) expect([c, later('nora', 1, N(c)), later('nora', 2, N(c))]).toEqual([c, true, false]);
    for (const c of ['Wet footprints', 'Asked after him']) expect([c, later('nora', 2, N(c)), later('nora', 3, N(c))]).toEqual([c, true, false]);
    for (const c of ['Footprints', 'Clean record']) expect([c, later('ray', 1, R(c)), later('ray', 2, R(c))]).toEqual([c, true, false]);
    for (const h of ['nora', 'ray'] as const) expect((h === 'nora' ? NORA_REWARDS : RAY_REWARDS).filter((d) => !later(h, 1, d.id)).length).toBeGreaterThan(45);
  });
  it('both can lay low in the phone booth', () => {
    for (const h of ['nora', 'ray'] as const) {
      const n = visit({ ...at(h, 3), heat: 3 }, 'phone');
      expect([h, canLayLow(n)]).toEqual([h, true]);
      const m = go(n, { t: 'scene', pick: 'lay' });
      expect(m.heat).toBeLessThan(3); expect(m.mode.m).toBe('map');
    }
  });
});

describe('their once-a-run fights', () => {
  const find = (h: Hero, prep: (n: Night) => void = () => {}): Night => {
    for (let i = 0; i < 60; i++) { const n0 = at(h, NIGHT.surpriseSure, `q${i}`); n0.heat = 0; prep(n0); const n = visit(n0, 'fight'); if (n.fight?.highTide || n.fight?.lesson) return n; }
    throw new Error('never came');
  };
  it('High tide: ten cards, more Nerve, the kept cards back, and what stays in the hand goes under', () => {
    const kept = N('Make a note'), n = find('nora', (x) => { x.run.nora!.kept = [kept]; });
    let f = n.fight!;
    expect(f.maxNerve).toBe(FIGHT.nerve + FIGHT.highTideNerve);
    expect(f.hand.length).toBe(FIGHT.handLimit);
    expect(f.hand.some((c) => c.id === kept && c.temp)).toBe(true);
    f = end({ ...f, calm: 99 });
    expect(f.under!.length).toBeGreaterThan(5);
    const won = structuredClone(f); won.outcome = 'won'; won.phase = 'over'; for (const e of won.enemies) { e.hp = 0; e.gone = 'beaten'; }
    const after = go({ ...n, fight: won }, { t: 'endFight' });
    expect(after.run.nora!.kept).toEqual([]);
    expect(after.mode.m === 'reward' && after.mode.cards.every((c) => CARDS[c.id]!.paper === 'silver')).toBe(true);
  });
  it('His father’s lesson: Shaw only answers mistakes', () => {
    const n = find('ray'); let f = tweak(n.fight!, (g) => { g.nerve = 9; g.calm = 0; });
    expect([f.encounter, f.lesson]).toEqual(['fathers-lesson', true]);
    f = hand(f, ...Array(4).fill(R('Nightstick')));
    f = side(f, 'Nightstick', 's'); expect(f.minutesLost).toBe(0);
    f = side(f, 'Nightstick', 's'); expect(f.minutesLost).toBe(FIGHT.lessonHit);
    f = side(f, 'Nightstick', 'b'); const lost = f.minutesLost;
    f = end(f); expect(f.minutesLost).toBe(lost);
    f = end({ ...f, calm: 0 }); expect(f.minutesLost).toBe(lost + FIGHT.lessonHit);
    f = hand(f, R('Nightstick')); expect(whyNot(f, f.hand[0]!, 'b')).toBeNull();
  });
});
