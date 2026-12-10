// Harder fights and the reward screen's other two choices (Dec 10, 2026, plan A).
import { describe, expect, it } from 'vitest';
import { FIGHT } from '../src/data/tuning';
import { NIGHT } from '../src/data/night';
import { ENEMIES } from '../src/data/enemies';
import { buildEnemy, harder } from '../src/engine/enemies';
import { REAL_SCALES } from './setup';
import { bad, go, night, visit, win } from './night-helpers';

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

/** A night sitting on a reward screen after a won street fight. */
const atReward = () => win(visit(night(), 'fight'));

describe('the reward screen: upgrade or cut instead of a card', () => {
  it('upgrades one card in the deck instead of taking a card', () => {
    const r = atReward();
    expect(r.mode.m).toBe('reward');
    expect(bad(r, { t: 'rewardUp', uid: r.deck.find((c) => c.id === 'keep-cool')!.uid })).toMatch(/can't be upgraded/); // starters never upgrade
    r.deck.push({ uid: 998, id: 'hook' });
    const keep = r.deck.find((c) => c.id === 'hook')!;
    const t = go(r, { t: 'rewardUp', uid: keep.uid });
    expect(t.deck.find((c) => c.uid === keep.uid)!.up).toBe(true);
    expect(t.deck.length).toBe(r.deck.length);
    expect(t.mode.m).not.toBe('reward');
  });
  it('never upgrades a Dirty card there (the pawn shop does that)', () => {
    const r = atReward();
    expect(bad(r, { t: 'rewardUp', uid: r.deck.find((c) => c.id === 'lean-on-him')!.uid })).toMatch(/pawn shop/);
  });
  it('cuts one card, but not a Wound, and not below the floor', () => {
    const r = atReward();
    const jab = r.deck.find((c) => c.id === 'jab')!;
    const t = go(r, { t: 'rewardCut', uid: jab.uid });
    expect(t.deck.length).toBe(r.deck.length - 1);
    expect(t.deck.some((c) => c.uid === jab.uid)).toBe(false);
    const hurt = structuredClone(r); hurt.deck.push({ uid: 999, id: 'wound' });
    expect(bad(hurt, { t: 'rewardCut', uid: 999 })).toMatch(/doctor/);
    const thin = structuredClone(r); thin.deck = thin.deck.slice(0, NIGHT.rewardCutFloor);
    expect(bad(thin, { t: 'rewardCut', uid: thin.deck[0]!.uid })).toMatch(/below/);
  });
});
