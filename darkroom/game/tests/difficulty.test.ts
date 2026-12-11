// Harder fights (Dec 10, 2026, plan A). The reward screen's SHARPEN ONE / CUT ONE slips were taken out Dec 11, 2026.
import { describe, expect, it } from 'vitest';
import { FIGHT } from '../src/data/tuning';
import { ENEMIES } from '../src/data/enemies';
import { buildEnemy, harder } from '../src/engine/enemies';
import { REAL_SCALES } from './setup';

const withScales = <T>(fn: () => T): T => {
  const before = { gritScale: FIGHT.gritScale, composureScale: FIGHT.composureScale, hitScale: FIGHT.hitScale };
  Object.assign(FIGHT as Record<string, unknown>, REAL_SCALES);
  try { return fn(); } finally { Object.assign(FIGHT as Record<string, unknown>, before); }
};

describe('harder opponents', () => {
  it('scales Grit, Composure, hits and Stalls, and the move text with them', () => withScales(() => {
    const thug = buildEnemy('dock-thug', 0, { late: false, loop: 1 });
    expect(thug.hp).toBe(Math.round(40 * REAL_SCALES.gritScale));
    const heavy = thug.moves.find((m) => m.id === 'heavy-swing')!;
    const n = Math.round(11 * REAL_SCALES.hitScale);
    expect(heavy.fx[0]).toMatchObject({ k: 'hit', n });
    expect(heavy.text).toBe(`${n} minutes and a Wound`);
    const muscle = harder(ENEMIES['hired-muscle']!.moves.find((m) => m.id === 'swing')!);
    const s = Math.round(9 * REAL_SCALES.hitScale);
    expect(muscle.text).toBe(`${s} minutes (${s * 2} and a Wound after a Wind up)`);
    const vivian = buildEnemy('vivian', 0, { late: false, loop: 1 });
    expect(vivian.hp).toBe(Math.round(ENEMIES.vivian!.hp[0] * REAL_SCALES.composureScale));
  }));
});
