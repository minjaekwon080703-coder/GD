// Dec 18 boss/map rework: second phases, Shaw on his beat (Dec 19), Coyle's backup, the real map and stop times.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FIGHT } from '../src/data/tuning';
import { ENEMIES } from '../src/data/enemies';
import { FLASHBACK_LOOPS, NIGHT } from '../src/data/night';
import { REAL_NIGHT, REAL_SIMPLE } from './setup';
import { SIMPLE } from '../src/data/simplify';
import { begin, end, hand, play, tweak } from './helpers';
import { bad, go, SET, visit } from './night-helpers';
import { newNight, newRun, type Night } from '../src/engine/night';

describe('second phases', () => {
  beforeAll(() => { (FIGHT as { phases: boolean }).phases = true; });
  afterAll(() => { (FIGHT as { phases: boolean }).phases = false; });

  it('every boss and suspect has one', () => {
    for (const id of ['moreau', 'vivian', 'whitcomb', 'deacon', 'nobody-1', 'coyle', 'choirboy', 'shaw-beat']) expect(ENEMIES[id]!.phase2, id).toBeTruthy();
  });

  it('turns once at half, with a new cycle and a line', () => {
    let f = begin({ encounter: 'vivian', cards: Array(30).fill('lean-in') });
    f = tweak(f, (g) => { g.enemies[0]!.hp = Math.ceil(g.enemies[0]!.maxHp / 2) + 1; });
    f = tweak(hand(f, 'lean-in'), (g) => { g.nerve = 3; });
    f = play(f, 'lean-in');
    const v = f.enemies[0]!;
    expect(v.phased).toBe(true);
    expect(v.cycle).toEqual(['good-man', 'widows-veil', 'last-story', 'hard-look', 'composes'].filter((m) => v.moves.some((x) => x.id === m)));
  });
});

describe('Coyle', () => {
  it('calls a dockhand every third turn, never more than two at once', () => {
    let f = begin({ encounter: 'coyle', cards: Array(30).fill('keep-cool') });
    for (let t = 0; t < 12 && !f.outcome; t++) { f.minutesLost = 0; f = end(f); }
    expect(f.enemies.filter((e) => e.def === 'dockhand' && !e.gone).length).toBeLessThanOrEqual(2);
  });
});

describe('the Dec 18 map and clock', () => {
  it('an hour-long flashback, on loops 2/4/6/8; short walks and stops again since Dec 22', () => {
    expect(REAL_NIGHT.walkLane).toBe(5);
    expect(NIGHT.farMinutes).toBe(60);
    expect(REAL_NIGHT.flashbackMinutes).toBe(60);
    expect(REAL_NIGHT.stopMinutes).toBe(5);
    expect(FLASHBACK_LOOPS).toEqual([2, 4, 6, 8]);
  });
});

// Dec 19 (the person: a boss's place is only his): the Choirboy's gym and Mickey Shaw's beat on Market street.
describe('bosses on places of their own', () => {
  const saved = { ...SIMPLE };
  beforeAll(() => { Object.assign(SIMPLE, REAL_SIMPLE); });
  afterAll(() => { Object.assign(SIMPLE, saved); });
  const later = (loop: number, seed = 'test'): Night => { const r = newRun(); r.loop = loop; return { ...newNight(r, seed, SET), cash: 0 }; };
  const kinds = (n: Night): string[] => n.map.rows.flat().map((s) => s.kind);

  it('the far column alternates the gym and Shaw\'s beat from loop 2; loop 1 has gyms only', () => {
    for (const seed of ['a', 'b', 'c', 'd']) {
      expect(kinds(later(1, seed))).not.toContain('beat');
      const k = kinds(later(3, seed));
      expect(k).toContain('gym'); expect(k).toContain('beat');
      for (const s of later(3, seed).map.rows.flat()) if (s.kind === 'beat' || s.kind === 'gym') expect(s.lane).toBe('market');
    }
  });

  it('the gym is only the Choirboy\'s: no training there', () => {
    const n = visit(later(2), 'gym', 'market');
    expect(n.mode.m === 'stop' && n.mode.s.kind).toBe('gym');
    expect(bad(n, { t: 'stop', do: 'upgrade', uid: n.deck[0]!.uid })).toMatch(/Choirboy/);
    expect(go(n, { t: 'stop', do: 'choirboy' }).fight?.encounter).toBe('choirboy');
  });

  it('Shaw\'s beat holds his fight; the precinct has no Shaw before the accusation; no Shaw ambush', () => {
    const n = visit(later(2), 'beat', 'market');
    expect(n.mode.m === 'stop' && n.mode.s.kind).toBe('beat');
    expect(go(n, { t: 'stop', do: 'shaw' }).fight?.encounter).toBe('shaw-patrol');
    expect(visit(later(2), 'precinct', 'downtown').mode.m).toBe('map');
    expect('shawPatrol' in NIGHT).toBe(false);
  });

});
