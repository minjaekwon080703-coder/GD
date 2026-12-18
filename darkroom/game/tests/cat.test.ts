// The black cat (Dec 17, 2026, thread "Design the black cat guide"): Kessler's guide. tests/setup.ts turns it off for
// the older tests; here it is on.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CAT, CAT_STASH_LINE, catEye } from '../src/data/cat';
import { stepFight } from '../src/engine/fight';
import { newNight, newRun, catTalks, type Night } from '../src/engine/night';
import { begin } from './helpers';
import { SET, go } from './night-helpers';

const on = (v: boolean): void => { (CAT as { on: boolean }).on = v; };
beforeAll(() => on(true));
afterAll(() => on(false));

const catStop = (n: Night) => n.map.rows.flat().find((s) => s.cat);

describe('the black cat', () => {
  it('sits on one stop every night and gives Kessler its tip', () => {
    for (const seed of ['a', 'b', 'c']) {
      const n = newNight(newRun('kessler'), seed, SET);
      expect(n.map.rows.flat().filter((s) => s.cat).length).toBe(1);
      expect(n.catSay?.[0]).toBe(n.catTip);
      expect(n.catTip).toBeTruthy();
    }
  });
  it('is only a cat on a step for the other heroes: no tip, no lines', () => {
    for (const hero of ['ray', 'nora', 'john', 'pruitt'] as const) {
      const run = newRun(hero);
      expect(catTalks(run)).toBe(false);
      const n = newNight(run, 'a', SET);
      expect(catStop(n)).toBeTruthy();
      expect(n.catSay ?? []).toEqual([]);
    }
  });
  it('pays you for following it: the tin on loop 2, then $5 and a little Guilt', () => {
    const run = { ...newRun('kessler'), loop: 2 };
    let n = newNight(run, 'cat', SET);
    const at = catStop(n)!;
    // walk it straight there (a test shortcut: put Kessler on the row before)
    n = structuredClone(n); n.row = at.row - 1; n.lane = at.lane; n.mode = { m: 'map' }; n.heat = 0;
    const cash = n.cash, guilt = n.run.guilt;
    const s = go(n, { t: 'walk', lane: at.lane });
    expect(s.cash - cash).toBeGreaterThanOrEqual(CAT.stash);
    expect(s.run.cat?.stash).toBe(true);
    expect(s.catSay).toContain(CAT_STASH_LINE);
    expect(s.run.guilt).toBe(guilt);
  });
  it('puts a paw on Lean on him in a fight, and following it gives Nerve back', () => {
    const odds = CAT.suggestOdds; (CAT as { suggestOdds: number }).suggestOdds = 100;
    const f = begin({ cat: true, cards: ['lean-on-him', 'lean-on-him', 'lean-on-him', 'lean-on-him', 'lean-on-him', 'jab', 'jab'] });
    expect(f.catDone).toBe(true);
    const paw = f.hand.find((c) => c.uid === f.catPaw);
    expect(paw?.id).toBe('lean-on-him');
    const before = f.nerve;
    const r = stepFight(f, { t: 'play', uid: paw!.uid });
    expect(r.error).toBeUndefined();
    expect(r.events.some((e) => e.t === 'cat' && e.paid)).toBe(true);
    expect(r.state.nerve).toBe(before - 0 + CAT.pawNerve); // Lean on him costs 0
    (CAT as { suggestOdds: number }).suggestOdds = odds;
  });
  it('comes and goes in a fight, and only suggests a card while it is there, at most once', () => {
    let seen = 0, gone = 0, paws = 0, cleanPaws = 0;
    for (let seed = 1; seed <= 40; seed++) {
      let f = begin({ cat: true, seed, cards: ['jab', 'jab', 'jab', 'jab', 'jab', 'jab', 'jab', 'lean-on-him'] });
      let pawed = 0;
      for (let t = 0; t < 8 && !f.outcome; t++) {
        if (f.catHere) seen++; else gone++;
        if (f.catPaw != null) { expect(f.catHere).toBe(true); pawed++; if (f.hand.find((c) => c.uid === f.catPaw)?.id !== 'lean-on-him') cleanPaws++; }
        f = stepFight(f, { t: 'end' }).state;
      }
      expect(pawed).toBeLessThanOrEqual(1);
      paws += pawed;
    }
    expect(seen).toBeGreaterThan(0);
    expect(gone).toBeGreaterThan(0);
    expect(paws).toBeLessThan(40); // not every fight
    expect(cleanPaws).toBeLessThan(paws); // mostly on Dirty cards
  });
  it('stays out of fights without it, and Lean on him is quiet when it is there', () => {
    const f = begin({ cards: ['lean-on-him', 'jab', 'jab', 'jab', 'jab'], guiltTier: 2 });
    expect(f.catPaw).toBeUndefined();
    const g = begin({ cat: true, cards: ['lean-on-him', 'jab', 'jab', 'jab', 'jab'], guiltTier: 2 });
    expect(g.leanSpoke).toBeFalsy();
  });
  it('has yellow eyes that turn orange-red as Guilt stacks', () => {
    expect(catEye(0)).toBe('#f0d228');
    expect(catEye(37.5)).toBe('#f07d1e');
    expect(catEye(75)).toBe('#e22816');
    expect(catEye(200)).toBe('#e22816');
  });
});
