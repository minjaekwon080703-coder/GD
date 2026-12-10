// Darkroom finishes (Gameplay.md): Fuse makes a double-exposed print, Push it a solarized,
// fogged or ruined one. They use the darkroom's second-upgrade slot.
import { describe, expect, it } from 'vitest';
import { cardCost } from '../src/engine/fight';
import type { Night } from '../src/engine/night';
import type { CardInst } from '../src/engine/types';
import { begin, hp, play, tweak } from './helpers';
import { bad, go, night, visit } from './night-helpers';

const dark = (cards: CardInst[]): Night => visit(night(), 'darkroom', 'docks', (n) => { n.deck.push(...cards); });
const withFinish = (f: ReturnType<typeof begin>, id: string, finish: CardInst['finish'], up = false) =>
  tweak(f, (g) => { g.discard.push(...g.hand); g.hand = [{ uid: g.nextUid++, id, finish, ...(up ? { up: true } : {}) }]; g.baseUid = g.nextUid; g.nerve = 3; });

describe('darkroom finishes: the stop', () => {
  it('need the first upgrade done; then Fuse or Push it takes the second slot for 10 minutes', () => {
    const d = dark([{ uid: 80, id: 'cold-stare' }, { uid: 81, id: 'cold-stare' }, { uid: 82, id: 'body-shot' }]);
    expect(bad(d, { t: 'stop', do: 'fuse', uid: 80 })).toMatch(/Develop one card first/);
    const u = go(d, { t: 'stop', do: 'upgrade', uid: 80 });
    const f = go(u, { t: 'stop', do: 'fuse', uid: 80 });
    expect(f.clock).toBe(u.clock + 10);
    expect(f.deck.filter((c) => c.id === 'cold-stare').length).toBe(1);
    const print = f.deck.find((c) => c.id === 'cold-stare')!;
    expect(print.finish).toBe('double'); expect(print.up).toBe(true);
    expect(bad(f, { t: 'stop', do: 'push', uid: 80 })).toMatch(/Two prints/);
  });
  it('Fuse needs a second copy; Push it needs an upgraded card; never Dirty cards', () => {
    const d = go(dark([{ uid: 80, id: 'cold-stare' }, { uid: 81, id: 'hook' }]), { t: 'stop', do: 'upgrade', uid: 80 });
    expect(bad(d, { t: 'stop', do: 'fuse', uid: 81 })).toMatch(/two copies/);
    expect(bad(d, { t: 'stop', do: 'push', uid: 81 })).toMatch(/developed/);
    const dirty = d.deck.find((c) => c.id === 'lean-on-him')!.uid;
    expect(bad(d, { t: 'stop', do: 'push', uid: dirty })).toMatch(/can't take a finish/);
  });
  it('Push it comes out solarized, fogged or ruined (a Wound)', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 40 && seen.size < 3; i++) {
      const d = go(go(visit(night(`push${i}`), 'darkroom', 'docks', (n) => { n.deck.push({ uid: 80, id: 'cold-stare' }); }), { t: 'stop', do: 'upgrade', uid: 80 }), { t: 'stop', do: 'push', uid: 80 });
      const c = d.deck.find((x) => x.uid === 80)!;
      seen.add(c.finish!);
      if (c.finish === 'ruined') { expect(c.id).toBe('wound'); expect(c.was).toBe('cold-stare'); }
    }
    expect([...seen].sort()).toEqual(['fog', 'ruined', 'solar']);
  });
});

describe('darkroom finishes: in a fight', () => {
  it('double-exposed: plays twice the first time each fight', () => {
    const f = withFinish(begin({ encounter: 'dock-thug' }), 'hook', 'double');
    const a = play(f, 'hook');
    expect(hp(f) - hp(a)).toBeGreaterThanOrEqual(10);
  });
  it('fogged: costs 1 less', () => {
    const f = withFinish(begin(), 'hook', 'fog');
    expect(cardCost(f, f.hand[0]!)).toBe(0);
  });
  it('solarized: +50% once 30 minutes are lost this fight', () => {
    const f = withFinish(begin(), 'hook', 'solar');
    const plain = hp(f) - hp(play(f, 'hook'));
    const late = tweak(f, (g) => { g.minutesLost = 30; });
    expect(hp(late) - hp(play(late, 'hook'))).toBe(Math.floor(plain * 1.5));
  });
});
