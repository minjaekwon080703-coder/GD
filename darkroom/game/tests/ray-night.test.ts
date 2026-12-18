import { describe, expect, it } from 'vitest';
import { NIGHT } from '../src/data/night';
import { newNight, newRun, nextNight, stepNight, rayTier, kesslerNext, type Night } from '../src/engine/night';
import { CARDS } from '../src/data/cards';
import { RAY_STARTING_DECK, TRAIL_CARD_IDS } from '../src/data/ray';
import { LOYALTY } from '../src/data/ray-night';
import { SET, go, bad, visit } from './night-helpers';

const ray = (seed = 'ray'): Night => ({ ...newNight(newRun('ray'), seed, SET), cash: 0 });
const at = (n: Night, clock: number): Night => ({ ...structuredClone(n), clock });
/** End the fight you're in with this outcome. */
const finish = (n: Night, outcome: 'won' | 'knockedOut' | 'escaped'): Night => { const c = structuredClone(n); c.fight!.outcome = outcome; return go(c, { t: 'endFight' }); };

describe("Ray Doyle's night", () => {
  it('starts with his deck, the badge, Loyalty high, and no blessing call', () => {
    const n = ray();
    expect(n.deck.map((c) => c.id).sort()).toEqual([...RAY_STARTING_DECK].sort());
    expect(n.keepsakes).toEqual(['badge']);
    expect(n.run.ray!.loyalty).toBe(LOYALTY.start);
    expect(rayTier(n)).toBe(2);
    expect(n.boon).toBeUndefined();
    expect(n.ray).toEqual({ word: 0, marks: [], met: false, hurt: [], clues: [] });
  });

  it('meets Kessler face to face when he gets to the right stop in time, once a night', () => {
    let n = visit(at(ray(), 40), 'hotel');
    expect(n.mode).toMatchObject({ m: 'fight', src: 'kessler' });
    expect(n.fight!.encounter).toBe('kessler-f2f');
    n = finish(n, 'escaped');
    expect(n.run.ray!.lastF2F).toBe('bolt');
    n = visit(at(n, 110), 'pub');
    expect(n.mode.m).not.toBe('fight');
  });

  it('finds a trail mark after Kessler has gone, and learns trail cards for good', () => {
    const n = visit(at(ray(), 100), 'hotel');
    expect(n.ray!.marks).toEqual(['hotel']);
    expect(n.ray!.hurt).toContain('vivian');
    expect(n.run.ray!.trail).toEqual(['r-ten-o-clock', 'r-vivian-s-door']);
    const next = nextNight(n, 'ray2');
    expect(next.run.ray!.trail).toHaveLength(2);
    expect(next.ray!.marks).toEqual([]);
  });

  it('brings the trail cards into the face-to-face only', () => {
    let n = visit(at(ray(), 100), 'hotel');
    n = { ...n, mode: { m: 'map' } };
    n = visit(at(n, 110), 'pub');
    const all = [...n.fight!.hand, ...n.fight!.draw];
    expect(all.some((c) => c.id === 'r-vivian-s-door')).toBe(true);
    expect(all.every((c) => !CARDS[c.id]!.dirty)).toBe(true);
  });

  it('wins the face-to-face: Kessler confesses, and taking him in is Wrong man', () => {
    let n = visit(at(ray(), 40), 'hotel');
    n = finish(n, 'won');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'ray-kessler' });
    expect(go(n, { t: 'scene', pick: 'take' }).ending).toBe('wrong-man');
    expect(go(n, { t: 'scene', pick: 'let' }).mode.m).toBe('reward');
  });

  it('wins the last face-to-face with all seven trail cards and Loyalty not high: Two names', () => {
    let n = ray();
    n.run.ray!.trail = [...TRAIL_CARD_IDS];
    n.run.ray!.loyalty = 50;
    n = finish(visit(at(n, 40), 'hotel'), 'won');
    expect(n.ending).toBe('two-names');
  });

  it('gets a log clue from a broken suspect: pocket it (Loyalty up) or push it (down)', () => {
    let n = visit(at(ray(), 40), 'courier');
    n = go(n, { t: 'stop', do: 'question', id: 'whitcomb' });
    n = finish(n, 'won');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'ray-clue', who: 'whitcomb' });
    const pushed = go(n, { t: 'scene', pick: 'push' });
    expect(pushed.run.ray!.loyalty).toBe(LOYALTY.start - LOYALTY.push);
    expect(pushed.mode.m).toBe('reward');
    expect(go(n, { t: 'scene', pick: 'pocket' }).run.ray!.loyalty).toBe(LOYALTY.start + LOYALTY.pocket);
  });

  it('offers his own cards as rewards, never Kessler\'s', () => {
    let n = visit(at(ray(), 40), 'courier');
    n = finish(go(n, { t: 'stop', do: 'question', id: 'whitcomb' }), 'won');
    n = go(n, { t: 'scene', pick: 'pocket' });
    if (n.mode.m !== 'reward') throw new Error('no reward');
    for (const o of n.mode.cards) expect(CARDS[o.id]!.hero).toBe('ray');
  });

  it('solves the bedroom riddles; the hatch needs the other three and gives the carbon', () => {
    let n = ray();
    expect(bad(n, { t: 'rayRiddle', which: 'hatch' })).toMatch(/coats/);
    expect(bad(n, { t: 'rayRiddle', which: 'photo', answer: '1234' })).toMatch(/padlock/);
    n = go(n, { t: 'rayRiddle', which: 'photo', answer: '7412' });
    n = go(n, { t: 'rayRiddle', which: 'radio', answer: '1630' });
    n = go(n, { t: 'rayRiddle', which: 'typewriter', answer: 'hatch' });
    n = go(n, { t: 'rayRiddle', which: 'hatch' });
    expect(n.run.ray!.carbon).toBe(true);
    expect(n.keepsakes).toEqual(expect.arrayContaining(['badge', 'call-box-key', 'st-michael']));
    expect(bad(n, { t: 'riddle', which: 'crossword', answer: 'RAIN' })).toMatch(/Ray/);
  });

  it('takes the carbon to the precinct after 3:15: hand it in (not at high Loyalty) or burn it', () => {
    let n = ray();
    n.run.ray!.carbon = true;
    n = visit(at(n, 330), 'precinct');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'ray-carbon' });
    expect(bad(n, { t: 'scene', pick: 'hand' })).toMatch(/Pop/);
    expect(go(n, { t: 'scene', pick: 'burn' }).ending).toBe('like-father');
    n.run.ray!.loyalty = 20;
    expect(go(n, { t: 'scene', pick: 'hand' }).ending).toBe('fathers-name');
  });

  it("the call box tells him Kessler's next stop", () => {
    const n = at(ray(), 95);
    expect(kesslerNext(n)!.kind).toBe('pub');
    const out = visit(n, 'phone');
    expect(out.log.some((l) => /Kessler, the pub/.test(l.text))).toBe(true);
  });

  it('ends on the last loop with Too many loops (Ray\'s)', () => {
    const n = ray();
    n.run.loop = NIGHT.loopLimit;
    const s = stepNight(n, { t: 'wait' });
    expect(s.state.ending).toBe('ray-too-many-loops');
  });
});
