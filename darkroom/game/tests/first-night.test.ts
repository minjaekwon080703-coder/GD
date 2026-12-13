// The guided first night (the person, Dec 12, 2026): row 1 is all street fights, row 2 is Moreau's studio.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NIGHT } from '../src/data/night';
import { lanesOf } from '../src/engine/map';
import { newNight, newRun } from '../src/engine/night';
import { SET, go } from './night-helpers';
import type { Night } from '../src/engine/night';

const win = (n: Night): Night => { const c = structuredClone(n); c.fight!.outcome = 'won'; return go(c, { t: 'endFight' }); };

const on = (v: boolean): void => { Object.assign(NIGHT as Record<string, unknown>, { guidedFirstNight: v }); };
beforeAll(() => on(true));
afterAll(() => on(false));

describe('the guided first night', () => {
  for (const hero of ['kessler', 'ray', 'nora', 'john', 'pruitt'] as const) {
    it(`${hero}: a street fight first, then an interrogation with Moreau`, () => {
      for (const seed of ['a', 'b', 'c', 'd', 'e']) {
        const n0 = newNight(newRun(hero), seed, SET);
        expect(n0.map.rows[0]!.every((s) => s.kind === 'fight' && s.up)).toBe(true);
        expect(lanesOf(n0.map, 2)).toEqual(['street']);
        expect(n0.map.rows[1]).toEqual([{ row: 2, lane: 'street', kind: 'studio', up: true }]);
        const f = go(n0, { t: 'walk', lane: 'downtown' });
        expect(f.fight?.kind).toBe('street');
        expect(f.heat).toBe(n0.heat); // the guided fight adds no Heat
        let s = win(f);
        for (let i = 0; i < 3 && s.mode.m === 'reward'; i++) s = go(s, { t: 'take', i: 0 });
        expect(s.mode.m).toBe('map');
        s = go(s, { t: 'walk', lane: 'street' });
        expect(s.mode.m).toBe('stop');
        s = go(s, { t: 'stop', do: 'interrogate' });
        expect(s.fight?.kind).toBe('interrogation');
      }
    });
  }
  it('later loops roll the map as before', () => {
    const n = newNight({ ...newRun(), loop: 2 }, 'a', SET);
    expect(n.map.rows[1]!.length).toBeGreaterThan(1);
  });
});
