// More street enemies (Dec 22): one trick each, the pairs, who turns up by loop, and no crew twice in four.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FACES } from '../src/data/faces';
import { ENCOUNTERS, ENEMIES, NEW_FACES, PAIRS } from '../src/data/enemies';
import { fightResult, incoming } from '../src/engine/fight';
import { newNight, newRun, streetCrew } from '../src/engine/night';
import type { Fight } from '../src/engine/types';
import { begin, end, hand, hp, play, shows, tweak } from './helpers';
import { SET } from './night-helpers';

const DIRTY = 'cheap-shot';
/** John's and Pruitt's own are in own-faces.test.ts. */
const KESSLERS = NEW_FACES.filter((x) => !x.hero || x.hero === 'kessler');
const meet = (encounter: string, ...cards: string[]): Fight => tweak(hand(begin({ encounter }), ...cards), (g) => { g.nerve = 9; g.calm = 0; });
const weaken = (f: Fight, i = 0, n = 1): Fight => tweak(f, (g) => { g.enemies[i]!.hp = n; g.enemies[i]!.cover = 0; });

beforeAll(() => { FACES.on = true; });
afterAll(() => { FACES.on = false; });

describe('the new faces, one trick each', () => {
  it('all have an encounter and a puppet of their own', () => {
    for (const { id } of [...NEW_FACES, { id: 'list-man' }]) { expect(ENCOUNTERS[id], id).toBeTruthy(); expect(ENEMIES[ENCOUNTERS[id]!.enemies[0]!]!.puppet).not.toBe('thug'); }
  });

  it('doorman: no single hit takes more than the cap', () => {
    let f = tweak(meet('doorman', 'jab', 'jab'), (g) => { g.edge = 20; });
    const was = hp(f);
    f = play(f, 'jab');
    expect(was - hp(f)).toBe(FACES.doorCap);
    f = play(f, 'jab');
    expect(was - hp(f)).toBe(FACES.doorCap * 2);
  });

  it('watchman: sleeps behind his Guard; a hit that gets through wakes him and costs him that turn', () => {
    let f = meet('watchman', 'jab', 'jab');
    expect(f.enemies[0]!.queue[0]).toBe('snore');
    f = play(f, 'jab'); // 6 damage, all of it into the Guard
    expect(f.enemies[0]!.traits).toContain('asleep');
    f = play(f, 'jab');
    expect(f.enemies[0]!.traits).not.toContain('asleep');
    f = end(f);
    expect(f.minutesLost).toBe(0);
    expect(f.enemies[0]!.queue[0]).toBe('lamp');
  });

  it('watchman: left alone he wakes by himself, swinging', () => {
    let f = meet('watchman');
    for (let i = 0; i < FACES.sleepTurns; i++) { expect(f.enemies[0]!.queue[0]).toBe('snore'); f = end(tweak(f, (g) => { g.hand = []; })); }
    expect(f.minutesLost).toBe(0);
    expect(f.enemies[0]!.queue[0]).toBe('lamp');
  });

  it('tall man: beaten, two small men come out, and the fight goes on', () => {
    let f = play(weaken(meet('tall-man', 'jab')), 'jab');
    expect(f.outcome).toBeNull();
    expect(f.enemies.map((e) => e.def)).toEqual(['tall-man', 'coat-half', 'coat-half']);
    expect(f.enemies[1]!.queue.length).toBeGreaterThan(0);
    f = play(tweak(hand(f, 'jab', 'jab'), (g) => { g.nerve = 9; g.enemies[1]!.hp = 1; g.enemies[2]!.hp = 1; }), 'jab', { target: f.enemies[1]!.key });
    f = play(f, 'jab', { target: f.enemies[2]!.key });
    expect(f.outcome).toBe('won');
  });

  it('dog man: the dog down makes him angry; him down sends the dog home', () => {
    const f = meet('dog-man', 'jab');
    const a = play(weaken(f, 0), 'jab', { target: f.enemies[0]!.key });
    expect(a.enemies[1]!.verse).toBe(FACES.dogEdge);
    const b = play(weaken(f, 1), 'jab', { target: f.enemies[1]!.key });
    expect(b.enemies[0]!.gone).toBe('fled');
    expect(b.outcome).toBe('won');
    expect(fightResult(b).reward).toBe(true);
  });

  it('bookie: feeds his man Edge, and runs once he is alone', () => {
    let f = meet('bookie', 'jab');
    expect(f.enemies[0]!.maxHp).toBe(Math.round(ENEMIES['hired-muscle']!.hp[0] * 0.5));
    expect(f.enemies[1]!.queue[0]).toBe('odds-on');
    f = end(f);
    expect(f.enemies[0]!.verse).toBeGreaterThanOrEqual(1);
    f = play(weaken(tweak(hand(f, 'jab'), (g) => { g.nerve = 9; }), 0), 'jab', { target: f.enemies[0]!.key });
    f = end(f);
    if (f.outcome === null) f = end(f);
    expect(f.enemies[1]!.gone).toBe('fled');
  });

  it('bagman: damage knocks cash loose, kept even if he gets away', () => {
    let f = tweak(meet('bagman', 'jab', 'jab'), (g) => { g.enemies[0]!.hp = 60; });
    f = play(play(f, 'jab'), 'jab'); // 12 damage: one bill's worth
    expect(f.cash).toBe(FACES.spillCash);
    expect(f.enemies[0]!.purse).toBe(FACES.purse - FACES.spillCash);
    for (let i = 0; i < 4 && f.outcome === null; i++) f = end(tweak(f, (g) => { g.hand = []; }));
    expect(f.outcome).not.toBe('won');
    expect(f.cash).toBe(FACES.spillCash);
    const w = play(weaken(meet('bagman', 'jab')), 'jab');
    expect(w.cash).toBe(FACES.purse);
    expect(fightResult(w).bagged).toBe(true);
  });

  it('powder man: throw the stick, or it goes off in your hand', () => {
    let f = end(meet('powder-man'));
    expect(f.hand.some((c) => c.id === 'lit-stick')).toBe(true);
    const was = hp(f), lost = f.minutesLost;
    const thrown = play(f, 'lit-stick');
    expect(was - hp(thrown)).toBe(14);
    const held = end(tweak(shows(f, 'light-it'), (g) => { g.calm = 0; g.hand = g.hand.filter((c) => c.id === 'lit-stick'); }));
    expect(held.minutesLost - lost).toBe(FACES.stickMinutes);
    const covered = end(tweak(shows(f, 'light-it'), (g) => { g.calm = 20; g.hand = g.hand.filter((c) => c.id === 'lit-stick'); }));
    expect(covered.minutesLost).toBe(lost);
  });

  it('fence: takes the dearest card, gives it back sharpened, or keeps it for the night', () => {
    let f = end(shows(begin({ encounter: 'fence', cards: ['jab', 'jab', 'jab', 'haymaker', 'jab', 'jab', 'jab'] }), 'nice-piece'));
    expect(f.enemies[0]!.swiped!.map((c) => c.id)).toEqual(['haymaker']);
    const uid = f.enemies[0]!.swiped![0]!.uid;
    const won = play(weaken(tweak(hand(f, 'jab'), (g) => { g.nerve = 9; })), 'jab');
    expect(fightResult(won).sharpened).toEqual([uid]);
    expect(fightResult(won).removed).not.toContain(uid);
    for (let i = 0; i < 6 && f.outcome === null; i++) f = end(tweak(f, (g) => { g.hand = []; }));
    expect(f.outcome).not.toBe('won');
    expect(fightResult(f).removed).toContain(uid);
  });

  it('street preacher: a Dirty card gives him Edge; beaten clean, Guilt comes off', () => {
    const dirty = play(meet('preacher', DIRTY), DIRTY);
    expect(dirty.enemies[0]!.verse).toBe(FACES.sermonEdge);
    const clean = play(weaken(meet('preacher', 'jab')), 'jab');
    expect(fightResult(clean).guilt).toBe(-FACES.cleanGuilt);
    const not = play(weaken(tweak(hand(dirty, 'jab'), (g) => { g.nerve = 9; })), 'jab');
    expect(fightResult(not).guilt).toBeGreaterThan(0);
  });

  it('a man off Lark’s list: angrier the more Guilt you carry, and Dirty cards cost double Guilt', () => {
    const f = begin({ encounter: 'list-man', guiltTier: 2 });
    expect(f.enemies[0]!.verse).toBe(2);
    const plain = play(meet('dock-thug', DIRTY), DIRTY), him = play(meet('list-man', DIRTY), DIRTY);
    expect(him.guilt).toBe(plain.guilt * 2);
    expect(him.enemies[0]!.maxHp - hp(him)).toBeGreaterThan(plain.enemies[0]!.maxHp - hp(plain));
  });

  it('the clock stamp agrees with what they do', () => {
    for (const id of [...KESSLERS.map((x) => x.id), 'list-man', ...PAIRS]) {
      const f = meet(id);
      const said = incoming(f).reduce((n, r) => n + r.minutes, 0);
      expect(end(tweak(f, (g) => { g.hand = []; })).minutesLost, id).toBe(said);
    }
  });
});

describe('who is out there', () => {
  const crews = (loop: number, seeds: number, hero?: 'nora'): string[][] => Array.from({ length: seeds }, (_, s) => {
    const n = newNight({ ...newRun(hero), loop }, `crew${s}`, SET);
    return Array.from({ length: 8 }, (_x, i) => streetCrew(n, (['docks', 'street', 'downtown'] as const)[i % 3]!));
  });
  it('never one of the last three', () => {
    for (const loop of [1, 2, 5, 9]) for (const row of crews(loop, 40)) row.forEach((id, i) => expect(row.slice(Math.max(0, i - 3), i)).not.toContain(id));
  });
  it('loop 1 has none of them; each comes on its own loop', () => {
    const news = new Set([...NEW_FACES.map((x) => x.id), ...PAIRS, 'list-man'] as string[]);
    expect(crews(1, 60).flat().some((id) => news.has(id))).toBe(false);
    for (const loop of [2, 3, 4, 5]) {
      const met = new Set(crews(loop, 150).flat());
      for (const x of KESSLERS) expect(met.has(x.id), `${x.id} loop ${loop}`).toBe(loop >= x.from);
    }
  });
  it('the preacher and the man off the list are Kessler’s; the list man comes once', () => {
    const nora = crews(6, 80, 'nora').flat();
    expect(nora).not.toContain('preacher'); expect(nora).not.toContain('list-man');
    for (const row of crews(6, 80)) expect(row.filter((id) => id === 'list-man').length).toBeLessThan(2);
  });
});
