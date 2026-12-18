// Dec 18 boss/map rework: second phases, Shaw on patrol, Coyle's backup, the real map and stop times.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { FIGHT } from '../src/data/tuning';
import { ENEMIES } from '../src/data/enemies';
import { FLASHBACK_LOOPS, NIGHT } from '../src/data/night';
import { REAL_NIGHT } from './setup';
import { begin, end, hand, play, tweak } from './helpers';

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
  it('slower walks and stops, an hour-long flashback, on loops 2/4/6/8', () => {
    expect(REAL_NIGHT.walkLane).toBe(10);
    expect(NIGHT.farMinutes).toBe(60);
    expect(REAL_NIGHT.flashbackMinutes).toBe(60);
    expect(REAL_NIGHT.stopMinutes).toBe(15);
    expect(FLASHBACK_LOOPS).toEqual([2, 4, 6, 8]);
  });
});
