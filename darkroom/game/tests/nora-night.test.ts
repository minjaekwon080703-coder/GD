import { describe, expect, it } from 'vitest';
import { NIGHT } from '../src/data/night';
import { heroItems, newNight, newRun, nextNight, noraTier, stepNight, type Night } from '../src/engine/night';
import { NORA_STARTING_DECK } from '../src/data/nora';
import { NORA_ITEMS, UNDERTOW } from '../src/data/nora-night';
import { SET, go, bad, visit } from './night-helpers';

const nora = (seed = 'nora', edit?: (n: Night) => void): Night => { const n = { ...newNight(newRun('nora'), seed, SET), cash: 0 }; edit?.(n); return n; };
const at = (n: Night, clock: number): Night => ({ ...structuredClone(n), clock });
const finish = (n: Night, outcome: 'won' | 'knockedOut' | 'escaped', blackmail = 0): Night => {
  const c = structuredClone(n); c.fight!.outcome = outcome; c.fight!.blackmailFight = blackmail; return go(c, { t: 'endFight' });
};
/** A night after she has seen Dewey (loop 3 on), with his hiding place set. */
const hunting = (seed = 'hunt'): Night => {
  const r = newRun('nora'); r.loop = 3; r.nora!.seen = true;
  return { ...newNight(r, seed, SET), cash: 0 };
};

describe("Nora Malone's night", () => {
  it('starts with her deck, the funeral card, a still bay, and no blessing call', () => {
    const n = nora();
    expect(n.deck.map((c) => c.id).sort()).toEqual([...NORA_STARTING_DECK].sort());
    expect(n.keepsakes).toEqual(['funeral-card']);
    expect(n.run.nora!.undertow).toBe(0);
    expect(noraTier(n)).toBe(0);
    expect(n.boon).toBeUndefined();
    expect(n.nora!.hide).toBeNull();
  });

  it('sells her own items, and the chapel sells candles', () => {
    expect(heroItems(nora())).toBe(NORA_ITEMS);
    expect(NORA_ITEMS.some((i) => i.at === 'chapel')).toBe(true);
  });

  it('sees Dewey at the ferry rail on loop 3 after 2:10, then carries on to her stop', () => {
    const r = newRun('nora'); r.loop = 3;
    let n = at({ ...newNight(r, 'see', SET), cash: 0 }, 260);
    n = visit(n, 'pub');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'nora-dewey' });
    expect(n.run.nora!.seen).toBe(true);
    n = go(n, { t: 'scene', pick: 'on' });
    expect(n.mode.m).not.toBe('scene');
  });

  it('sees him early once the Undertow has passed 30', () => {
    const n = visit(at(nora('deep', (x) => { x.run.nora!.undertow = 35; x.run.nora!.wentDeep = true; }), 260), 'pub');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'nora-dewey' });
    expect(visit(at(nora('shallow'), 260), 'pub').mode.m).not.toBe('scene');
  });

  it('lays a trail for him once she has seen him, and a trail stop after he left is a Sighting', () => {
    const n = hunting();
    const no = n.nora!;
    expect(no.hide).not.toBeNull();
    expect(no.trail.length).toBeGreaterThan(0);
    const t = no.trail[0]!;
    const m = visit(at(n, t.after + 5), t.kind);
    expect(m.nora!.marks).toContain(t.kind);
    expect(m.nora!.sightings).toBe(1);
  });

  it('corners Dewey at his hideout: without his page, a clean win is the ferry', () => {
    const n = hunting();
    const h = n.nora!.hide!;
    let m = visit(at(n, h.from + 5), h.kind);
    expect(m.mode).toMatchObject({ m: 'fight', src: 'dewey' });
    expect(m.run.nora!.cornered).toBe(true);
    m = finish(m, 'won');
    expect(m.mode).toMatchObject({ m: 'scene', k: 'nora-ferry' });
    expect(bad(m, { t: 'scene', pick: 'hold' })).toBeTruthy();
    expect(go(m, { t: 'scene', pick: 'go' }).ending).toBe('the-ferry');
    expect(go(m, { t: 'scene', pick: 'not' }).run.nora!.lastDewey).toBe('lost');
  });

  it('with the private ledger: shallow and clean is He walks in; Blackmail is Called in', () => {
    const n = hunting('proof');
    n.run.nora!.rooms = ['hymns', 'adder', 'window', 'ledger'];
    const h = n.nora!.hide!;
    const m = visit(at(n, h.from + 5), h.kind);
    const clean = finish(m, 'won');
    expect(clean.mode).toMatchObject({ m: 'scene', k: 'nora-walk' });
    expect(go(clean, { t: 'scene', pick: 'walk' }).ending).toBe('he-walks-in');
    expect(finish(m, 'won', 2).ending).toBe('called-in');
  });

  it('opens the counting room in order: hymns, adding machine, window, private ledger', () => {
    let n = nora();
    expect(bad(n, { t: 'noraRiddle', which: 'hymns', answer: 'TIED' })).toBeTruthy();
    n = go(n, { t: 'noraRiddle', which: 'hymns', answer: 'tide' });
    expect(n.keepsakes).toContain('rosary');
    expect(bad(n, { t: 'noraRiddle', which: 'window', answer: '314' })).toBeTruthy();
    n = go(n, { t: 'noraRiddle', which: 'adder', answer: 'BOSS' });
    n = go(n, { t: 'noraRiddle', which: 'window', answer: '314' });
    n = go(n, { t: 'noraRiddle', which: 'ledger' });
    expect(n.run.nora!.rooms).toEqual(['hymns', 'adder', 'window', 'ledger']);
    expect(n.run.nora!.seen).toBe(true);
  });

  it('takes the envelope on the blotter for cash and Undertow, once', () => {
    let n = nora();
    n = go(n, { t: 'blotter' });
    expect(n.cash).toBe(UNDERTOW.billsDollars);
    expect(n.run.nora!.undertow).toBe(UNDERTOW.bills);
    expect(bad(n, { t: 'blotter' })).toBeTruthy();
  });

  it('meets the stranger at the phone booth and trades for the press card', () => {
    let n = visit(nora(), 'phone');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'nora-stranger' });
    const before = n.deck.length;
    n = go(n, { t: 'scene', pick: 'card' });
    expect(n.deck.length).toBe(before - 1);
    expect(n.keepsakes).toContain('press-card');
  });

  it('the bay keeps a starting card for good when she ends a night Under', () => {
    const n = nora();
    n.run.nora!.undertow = UNDERTOW.under + 5;
    const next = nextNight(n, 'under2');
    expect(next.run.nora!.kept).toHaveLength(1);
    expect(next.deck.length).toBe(NORA_STARTING_DECK.length - 1);
  });

  it('runs out of loops: Stranger\'s grave if she never cornered him, Too many loops if she did', () => {
    const n = nora(); n.run.loop = NIGHT.loopLimit;
    expect(stepNight(n, { t: 'wait' }).state.ending).toBe('strangers-grave');
    const m = nora(); m.run.loop = NIGHT.loopLimit; m.run.nora!.cornered = true;
    expect(stepNight(m, { t: 'wait' }).state.ending).toBe('nora-too-many-loops');
  });

  it('keeps Kessler\'s riddles and accusations out of her night', () => {
    expect(bad(nora(), { t: 'boon' } as never)).toBeTruthy();
  });
});
