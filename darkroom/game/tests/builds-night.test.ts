// The four other heroes' nights with their new builds (Dec 22, 2026): the merged stops, the slow start, the keepsakes kept
// and the fight that breaks their rules. Run with the simplify switches on (tests/setup.ts turns them off).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { johnId } from '../src/data/john';
import { pruittId } from '../src/data/pruitt';
import { NIGHT, type StopKind } from '../src/data/night';
import { FIGHT } from '../src/data/tuning';
import { SIMPLE, bossPlaces, heat5For, mergedStopsFor } from '../src/data/simplify';
import { canLayLow, heroItems, itemAt, johnTank, laterCard, newNight, newRun, nextNight, stepNight, walkOptions, type Night, type NightAction } from '../src/engine/night';
import { stepFight, whyNot } from '../src/engine/fight';
import { nextInt, seedRng } from '../src/engine/rng';
import type { Hero } from '../src/engine/types';
import { REAL_SIMPLE } from './setup';
import { SET, bad, go, visit } from './night-helpers';

beforeAll(() => { Object.assign(SIMPLE, REAL_SIMPLE); });
afterAll(() => { for (const k of Object.keys(SIMPLE) as (keyof typeof SIMPLE)[]) (SIMPLE as Record<string, boolean>)[k] = false; });

const at = (hero: Hero, loop: number, seed = 's'): Night => newNight({ ...newRun(hero), loop }, seed, SET);
const both: Hero[] = ['john', 'pruitt', 'nora', 'ray'];

describe('the same town as Kessler’s', () => {
  it('no diner or quiet booth pins, and what they sold has a counter somewhere else', () => {
    for (const hero of both) for (const seed of ['a', 'b', 'c']) {
      const n = at(hero, 3, seed), kinds = n.map.rows.flat().map((s) => s.kind);
      expect(kinds).not.toContain('diner'); expect(kinds).not.toContain('booth');
      for (const it of heroItems(n)) expect(['diner', 'booth']).not.toContain(itemAt(n, it));
    }
    expect([mergedStopsFor('ray'), mergedStopsFor('nora')]).toEqual([true, true]);
  });
  it('bosses keep their places; John keeps the long Heat meter, the others get the short one', () => {
    expect([bossPlaces('john'), bossPlaces('pruitt'), bossPlaces('ray')]).toEqual([true, true, true]);
    expect([heat5For('john'), heat5For('pruitt'), heat5For('nora'), heat5For('ray')]).toEqual([false, true, true, true]);
  });
  it('laying low in the phone booth takes Heat off, and only with Heat on', () => {
    const n = visit({ ...at('john', 3), heat: 5 }, 'phone');
    expect(canLayLow(n)).toBe(true);
    const m = go(n, { t: 'scene', pick: 'lay' });
    expect(m.heat).toBe(5 - NIGHT.boothHeat);
    expect(m.mode.m).toBe('map');
    expect(canLayLow({ ...n, heat: 0 })).toBe(false);
  });
});

describe('a slow start', () => {
  it('John: no Heat, no blackout and no notes on loop 1; Heat on loop 2; notes on loop 3', () => {
    const one = at('john', 1), two = at('john', 2), three = at('john', 3);
    expect(one.heat).toBe(0);
    expect(two.heat).toBeGreaterThan(0);
    expect(visit(one, 'fight').heat).toBe(0);
    const note = johnId('Napkin note'), has = (n: Night): boolean => n.deck.some((c) => c.id === note);
    expect([has(one), has(two), has(three)]).toEqual([false, false, true]);
    expect(one.deck.length).toBe(three.deck.length);
    const f = visit(one, 'fight').fight!; expect(f.noBlackout).toBe(true);
    expect(johnTank(three.run.john!, 3).blotter.join()).not.toMatch(/Fewer than|didn.t change/);
  });
  it('Pruitt: no envelopes or judge on loop 1, no witness to walk until loop 3', () => {
    expect(bad(at('pruitt', 1), { t: 'envelope', which: 'deacon' })).toBe('Not tonight');
    expect(bad(at('pruitt', 2), { t: 'envelope', which: 'deacon' })).toBe('');
    expect(at('pruitt', 1).deck.some((c) => c.id === pruittId("The friend's envelope"))).toBe(false);
    expect(at('pruitt', 2).deck.some((c) => c.id === pruittId("The friend's envelope"))).toBe(true);
  });
  it('rewards leave out cards whose rule has not come yet', () => {
    const j1 = at('john', 1).run, j2 = at('john', 2).run, j3 = at('john', 3).run, p1 = at('pruitt', 1).run, p3 = at('pruitt', 3).run;
    const later = (r: Night['run'], id: string): boolean => laterCard(r, CARDS[id]!);
    for (const c of ['Desperate swing', 'Lay low', 'Fuzzy', 'Over the line', 'Most wanted', 'Out cold', 'Nothing to lose', 'Scribble', 'Postscript', 'Dead letter']) expect([c, later(j1, johnId(c))]).toEqual([c, true]);
    for (const c of ['Desperate swing', 'Fuzzy']) expect(later(j2, johnId(c))).toBe(false);
    for (const c of ['Scribble', 'He got it']) expect([later(j2, johnId(c)), later(j3, johnId(c))]).toEqual([true, false]);
    for (const c of ['Bleed for it', 'The empties', 'Getting even']) expect(later(j1, johnId(c))).toBe(false);
    for (const c of ['Retainer', 'Cash on the table', 'Behind the witness']) expect([later(p1, pruittId(c)), later(p3, pruittId(c))]).toEqual([true, false]);
    expect(later(p1, pruittId('Wear him down'))).toBe(false);
  });
});

describe('keepsakes through the dawn', () => {
  it('everybody keeps all of them; one traded away stays gone', () => {
    for (const hero of [...both, 'kessler'] as Hero[]) {
      let n = at(hero, 2); const own = n.keepsakes[0]!; n.keepsakes.push('dime', 'loupe'); n = go(n, { t: 'wait' });
      expect(n.mode.m).toBe('over');
      n = nextNight(n, 'x');
      expect(n.keepsakes, hero).toEqual([own, 'dime', 'loupe']);
      n.keepsakes = n.keepsakes.filter((k) => k !== 'dime');
      expect(nextNight(go(n, { t: 'wait' }), 'y').keepsakes, hero).toEqual([own, 'loupe']);
    }
  });
  it('a game saved when only one was kept still gets that one back', () => {
    const r = { ...newRun('john'), loop: 3, oneKept: 'loupe' }, n = newNight(r, 's', SET);
    expect(n.keepsakes).toEqual(['old-flask', 'loupe']);
    expect(nextNight(go(n, { t: 'wait' }), 'x').run.oneKept).toBeUndefined();
  });
});

describe('the fight that breaks the rules, once a case', () => {
  const lost = (): Night => go(at('john', NIGHT.surpriseSure), { t: 'walk', lane: walkOptions(at('john', NIGHT.surpriseSure))[0]!.lane });
  it('John’s lost night: 1:00, further on, three cards more, and a man half beaten who hits harder', () => {
    const was = at('john', NIGHT.surpriseSure), n = lost(), f = n.fight!;
    expect(n.clock).toBe(NIGHT.lostNightTo);
    expect(n.row).toBe(NIGHT.lostNightRow);
    expect(n.deck.length).toBe(was.deck.length + 3);
    expect(f.drink).toBe(NIGHT.lostNightDrink);
    expect(f.lostNight).toBe(true);
    expect(f.enemies[0]!.hp).toBe(Math.ceil(f.enemies[0]!.maxHp * FIGHT.lostNightHp));
    expect(f.enemies[0]!.verse).toBe(FIGHT.lostNightEdge);
    expect(n.run.surpriseDone).toBe(true);
  });
  it('it never comes early, and never twice', () => {
    for (const seed of 'abcdefgh') {
      const early = at('john', NIGHT.surpriseFrom - 1, seed), done = at('john', 9, seed); done.run.surpriseDone = true;
      for (const n of [early, done]) expect(go(n, { t: 'walk', lane: walkOptions(n)[0]!.lane }).fight?.lostNight).toBeUndefined();
    }
  });
  const hearing = (): Night => {
    for (let i = 0; i < 40; i++) { const n = visit({ ...at('pruitt', NIGHT.surpriseSure, `h${i}`), heat: 0 }, 'fight'); if (n.fight?.hearing) return n; }
    throw new Error('no hearing');
  };
  it('Pruitt’s hearing: nothing hurts him; eight turns and it is won', () => {
    const n = hearing(); let f = n.fight!;
    expect(f.hearing).toBe(FIGHT.hearingTurns);
    const hp = f.enemies[0]!.hp;
    f.hand = [{ uid: 900, id: pruittId("Isn't it true") }, { uid: 901, id: pruittId('Slip out the back') }]; f.nerve = 9;
    expect(whyNot(f, f.hand[1]!)).toBe('Not against him');
    f = stepFight(f, { t: 'play', uid: 900 }).state;
    expect(f.enemies[0]!.hp).toBe(hp);
    for (let i = 0; i < FIGHT.hearingTurns; i++) { expect(f.outcome).toBeFalsy(); f = stepFight({ ...f, calm: 99 }, { t: 'end' }).state; }
    expect(f.outcome).toBe('won');
    const after = go({ ...n, fight: f }, { t: 'endFight' });
    expect(after.mode.m).toBe('reward');
    if (after.mode.m === 'reward') expect(after.mode.cards.every((c) => CARDS[c.id]!.paper === 'silver')).toBe(true);
  });
});

describe('whole nights', () => {
  it('a careless walker gets from ten to six on every loop without a dead end', () => {
    const seen = new Set<StopKind>();
    for (const hero of both) for (let seed = 0; seed < 6; seed++) {
      let run = newRun(hero), rng = seedRng(`${hero}${seed}`);
      const pick = <T,>(a: readonly T[]): T => { const [i, r] = nextInt(rng, 0, a.length - 1); rng = r; return a[i]!; };
      let n = newNight(run, `w${seed}`, SET);
      for (let loop = 1; loop <= 7 && !n.ending; loop++) {
        for (let step = 0; step < 900 && n.mode.m !== 'over'; step++) {
          const tryAll = (as: NightAction[]): boolean => as.some((a) => { const r = stepNight(n, a); if (!r.error) n = r.state; return !r.error; });
          const m = n.mode;
          if (m.m === 'map') { const o = walkOptions(n); expect(tryAll(o.length ? [{ t: 'walk', lane: pick(o).lane }] : [{ t: 'wait' }])).toBe(true); const k = n.map.rows[n.row - 1]?.find((s) => s.lane === n.lane)?.kind; if (k) seen.add(k); }
          else if (m.m === 'fight') {
            const f = structuredClone(n.fight!); f.outcome = pick(['won', 'won', 'won', 'escaped', 'knockedOut'] as const); f.phase = 'over'; f.elapsed += 20;
            if (f.outcome === 'won') for (const e of f.enemies) { e.hp = 0; e.gone = 'beaten'; }
            n = { ...n, fight: f }; expect(tryAll([{ t: 'endFight' }])).toBe(true);
          } else if (m.m === 'reward') expect(tryAll([{ t: 'take', i: 0 }, { t: 'leave' }])).toBe(true);
          else if (m.m === 'stop') expect(tryAll([{ t: 'leave' }, ...m.s.cards.map((_c, i): NightAction => ({ t: 'stop', do: 'take', i }))])).toBe(true);
          else expect([m, tryAll(['lay', 'leave', 'hang', 'go', 'no', 'walk', 'back', 'keep', 'fight', 'listen', 'next', 'away', 'on', 'desk', 'not', 'close', 'let', 'pocket', 'push', 'hold'].map((p): NightAction => ({ t: 'scene', pick: p })))]).toEqual([m, true]);
        }
        expect(n.mode.m).toBe('over');
        if (!n.ending) n = nextNight(n, `w${seed}/${loop}`);
        run = n.run;
      }
    }
    expect(seen.size).toBeGreaterThan(8);
  });
});
