// Kessler's office comes alive (Dec 19, data/life.ts): drawer scraps, the room's marks, the bench, the cat's door,
// and Pressure. tests/setup.ts turns these off for the older tests; here they are on.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CAT } from '../src/data/cat';
import { LIFE } from '../src/data/life';
import { activeRules } from '../src/data/rules';
import { NIGHT } from '../src/data/night';
import { benchReady, drawerCode, drawerShown, lifeOn, newNight, newRun, nextNight, type Night } from '../src/engine/night';
import { SET, bad, go, visit, win } from './night-helpers';

const on = (v: boolean): void => { (LIFE as { on: boolean }).on = v; (CAT as { on: boolean }).on = v; };
beforeAll(() => on(true));
afterAll(() => on(false));

const at = (loop: number, seed = 'life', extra: object = {}): Night => newNight({ ...newRun('kessler'), loop, ...extra }, seed, SET);

describe('the office comes alive', () => {
  it('arrives one thing a loop, Kessler only', () => {
    const run = (loop: number) => ({ ...newRun('kessler'), loop });
    expect([1, 2, 3, 4, 5].map((l) => (['remembers', 'bench', 'drawer', 'catDoor'] as const).filter((w) => lifeOn(run(l), w)).length)).toEqual([0, 1, 2, 3, 4]);
    expect(lifeOn({ ...newRun('ray'), loop: 9 }, 'drawer')).toBe(false);
  });

  it('drawer: the first won street fight from loop 4 drops a scrap, the right numbers open it, the print stays', () => {
    let n = at(4);
    n = visit(n, 'fight');
    expect(n.fight).toBeTruthy();
    n = win(n);
    expect(n.run.scraps).toBe(1);
    expect(n.log.some((l) => l.text.startsWith('A torn scrap'))).toBe(true);
    expect(drawerShown(n)).toMatch(/^\d _ _$/);
    n = { ...structuredClone(n), mode: { m: 'map' } };
    const code = drawerCode(n.seed);
    expect(bad(n, { t: 'drawer', answer: code === '000' ? '111' : '000' })).toBe('Not that');
    n = go(n, { t: 'drawer', answer: code });
    expect(n.run.drawer?.offer.length).toBe(3);
    const id = n.run.drawer!.offer[1]!;
    n = go(n, { t: 'drawerTake', i: 1 });
    expect(n.deck.some((c) => c.id === id)).toBe(true);
    const next = nextNight(n, n.seed);
    expect(next.deck.filter((c) => c.id === id).length).toBe(1);
    expect(bad(next, { t: 'drawer', answer: code })).toBe('Already open');
  });

  it('no scraps before loop 4', () => {
    let n = at(3);
    n = win(visit(n, 'fight'));
    expect(n.run.scraps ?? 0).toBe(0);
  });

  it('the room remembers: a bottle for a clean night, a pin for whoever put him down', () => {
    const quiet = nextNight(at(1), 'life');
    expect(quiet.run.marks).toEqual([{ loop: 1, k: 'bottle' }]);
    const hurt = nextNight({ ...at(2), lostTo: 'Dock thug', ashCard: 'jab' }, 'life');
    expect(hurt.run.marks?.at(-1)).toEqual({ loop: 2, k: 'pin', what: 'Dock thug' });
    const burned = nextNight({ ...at(2), ashCard: 'jab' }, 'life');
    expect(burned.run.marks?.at(-1)).toEqual({ loop: 2, k: 'ash', what: 'jab' });
  });

  it('bench: from loop 3, one print a night before the first step; a miss waits for tomorrow', () => {
    const n = at(3, 'life', { kept: ['hook'], keptUp: [false] });
    expect(benchReady(n)).toBe(true);
    const ok = go(n, { t: 'bench', i: 0, ok: true });
    expect(ok.run.keptUp).toEqual([true]);
    expect(ok.deck.find((c) => c.id === 'hook' && c.up)).toBeTruthy();
    expect(benchReady(ok)).toBe(false);
    const miss = go(n, { t: 'bench', i: 0, ok: false });
    expect(miss.run.keptUp).toEqual([false]);
    expect(bad(miss, { t: 'bench', i: 0, ok: true })).toBe('The trays are done for tonight');
    expect(benchReady(at(2, 'life', { kept: ['hook'], keptUp: [false] }))).toBe(false);
  });

  it("the cat's door: some nights from loop 5, one deal for Guilt, once", () => {
    const seeds = Array.from({ length: 60 }, (_, i) => `door${i}`);
    const open = seeds.map((s) => at(5, s)).filter((n) => n.catDoor === 'open');
    expect(open.length).toBeGreaterThan(3);
    expect(open.length).toBeLessThan(25);
    expect(seeds.some((s) => at(4, s).catDoor)).toBe(false);
    const n = open[0]!;
    expect(n.catDeals?.length).toBe(2);
    const pick = n.catDeals!.includes('cash') ? 'cash' : n.catDeals![0]!;
    const after = go(n, { t: 'catDeal', id: pick });
    expect(after.run.guilt).toBeGreaterThan(n.run.guilt);
    if (pick === 'cash') expect(after.cash).toBe(n.cash + 40);
    expect(bad(after, { t: 'catDeal', id: pick })).toBe('Not now');
    const walked = go(n, { t: 'catDeal', id: null });
    expect(walked.run.guilt).toBe(n.run.guilt);
  });

  it('Pressure stacks its notes on the rules from the first night', () => {
    const plain = at(1), pressed = at(1, 'life', { pressure: 2 });
    expect(activeRules(pressed.run).map((r) => r.id)).toEqual(['pressure-1', 'pressure-2']);
    expect(pressed.cash).toBe(Math.max(0, NIGHT.startCash - 10));
    expect(pressed.heat).toBeGreaterThan(plain.heat);
  });
});
