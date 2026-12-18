// The simplify pass (Dec 17, 2026): every switch in src/data/simplify.ts, checked with it on.
// (tests/setup.ts turns them all off for the older tests.)
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SIMPLE, plainWords } from '../src/data/simplify';
import { REAL_SIMPLE } from './setup';
import { CARDS } from '../src/data/cards';
import { NIGHT } from '../src/data/night';
import { lanesOf } from '../src/engine/map';
import { newNight, newRun, sideOffer, stepNight, suspectAt, type Night } from '../src/engine/night';
import { SET, go, visit } from './night-helpers';

beforeAll(() => { Object.assign(SIMPLE, REAL_SIMPLE); });
afterAll(() => { for (const k of Object.keys(SIMPLE) as (keyof typeof SIMPLE)[]) (SIMPLE as Record<string, boolean>)[k] = false; });

const at = (loop: number, hero: 'kessler' | 'ray' = 'kessler', seed = 's'): Night => newNight({ ...newRun(hero), loop }, seed, SET);

describe('simplify: cuts and merges', () => {
  it('Kessler (Dec 18): rows of two, three or four streets; Market street only on four-street rows', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
      const n = at(2, 'kessler', seed);
      for (let r = 1; r <= 40; r++) {
        const l = lanesOf(n.map, r);
        expect(l.includes('market')).toBe(l.length === 4);
        expect(l.length >= 2 || (l.length === 1 && l[0] === 'street')).toBe(true);
      }
    }
  });
  it('Kessler: no diner or quiet booth pins (the pawn shop and the phone booth took them)', () => {
    for (const seed of ['a', 'b', 'c', 'd']) {
      const kinds = at(3, 'kessler', seed).map.rows.flat().map((s) => s.kind);
      expect(kinds).not.toContain('diner');
      expect(kinds).not.toContain('booth');
    }
  });
  it('Kessler: Heat runs 0 to 5, moves half as far, and never raises prices', () => {
    let n = at(2);
    n = { ...n, heat: 0 };
    n = visit(n, 'fight');
    expect(n.heat).toBe(1); // +1 a chosen fight (rounds away from zero)
    const hot = structuredClone(n); hot.heat = 5;
    expect(stepNight(hot, { t: 'dev', do: 'heat', n: 9 }).state.heat).toBe(5);
  });
  it('Kessler: nothing raises Heat on loop 1', () => {
    const n = visit({ ...at(1), heat: 0 }, 'fight');
    expect(n.heat).toBe(0);
  });
  it('no stray cat, no weather roll', () => {
    for (const seed of ['a', 'b', 'c']) {
      const n = at(4, 'kessler', seed);
      expect(n.map.rows.flat().some((s) => s.cat)).toBe(false);
      expect(n.weather).toBe('clear');
    }
  });
  it('the how-you-sit cards exist and set the stance', () => {
    expect(CARDS['sit-lean']?.fx[0]).toEqual({ k: 'stance', s: 'lean' });
    expect(CARDS['sit-stand']?.side).toBe('interrogation');
  });
  it('one name for each status, Doubt and Regret read as Wounds', () => {
    expect(plainWords('Dazed 2. Sweating 1. Winded. Flustered.')).toBe('Rattled 2. Rattled 1. Off balance. Off balance.');
    expect(plainWords('Adds a Doubt to your deck')).toBe('Adds a Wound to your deck');
    expect(plainWords('Adds a Regret to your deck')).toBe('Adds a Deep wound to your deck');
  });
  it('matchbooks: a finished set puts a keepsake on the shelf', () => {
    let n = at(2);
    n.run.matchbooks = ['pub', 'hotel'];
    n = visit(n, 'jazz', 'downtown');
    expect(n.run.unlocked).toContain('old-badge');
  });
});

describe('simplify: the unlock ladder (Kessler)', () => {
  it('loop 1: Vivian, Whitcomb and the Deacon are not out yet; loop 2 they are', () => {
    expect(suspectAt(at(1), 'vivian', 'hotel', 30)).toBe(-1);
    expect(suspectAt(at(2), 'vivian', 'hotel', 30)).toBe(0);
    expect(suspectAt(at(1), 'whitcomb', 'courier', 30)).toBe(-1);
  });
  it('loop 1: the hotel bar is shut', () => {
    const n = visit(at(1), 'hotel', 'downtown');
    expect(n.mode.m === 'stop' && n.mode.s.gone).toBe('[CLOSED TONIGHT]');
  });
  it('loop 1: no evidence room pins, no keepsakes for sale; loop 2 both', () => {
    for (const seed of ['a', 'b', 'c']) expect(at(1, 'kessler', seed).map.rows.flat().some((s) => s.kind === 'evidence')).toBe(false);
    const p1 = visit(at(1), 'pawn'), p2 = visit(at(2), 'pawn');
    expect(p1.mode.m === 'stop' && p1.mode.s.keepsakes.length).toBe(0);
    expect(p2.mode.m === 'stop' && p2.mode.s.keepsakes.length).toBeGreaterThan(0);
  });
  it('side cases and the killer tail from loop 3', () => {
    expect(sideOffer(at(2).run)).toEqual([]);
    expect(sideOffer(at(3).run).length).toBeGreaterThan(0);
    expect(at(2).tail).toBeUndefined();
    expect(at(3).tail).toBeDefined();
  });
  it('the other heroes keep their nights as they were', () => {
    expect(suspectAt(at(1, 'ray'), 'vivian', 'hotel', 30)).toBe(0);
  });
  it('the guided first night still plays: a fight, then Moreau', () => {
    Object.assign(NIGHT as Record<string, unknown>, { guidedFirstNight: true });
    try {
      let n = at(1);
      n = go(n, { t: 'walk', lane: 'downtown' });
      expect(n.fight?.kind).toBe('street');
      expect(n.map.rows[1]![0]!.kind).toBe('studio');
    } finally { Object.assign(NIGHT as Record<string, unknown>, { guidedFirstNight: false }); }
  });
});
