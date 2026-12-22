// The Dec 22 threads met in one merge: effects, new faces, new cards and exhibits in the same fight.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { FACES } from '../src/data/faces';
import { FIGHT } from '../src/data/tuning';
import { CURSES } from '../src/data/cards';
import { RELIC_N as N, RELICS_ON } from '../src/data/relics';
import { SIMPLE } from '../src/data/simplify';
import { incoming } from '../src/engine/fight';
import { begin, end, hand, hp, play, tweak } from './helpers';

const was = { faces: FACES.on, effects: SIMPLE.effects };
beforeEach(() => { RELICS_ON.on = true; FACES.on = true; SIMPLE.effects = true; });
afterEach(() => { RELICS_ON.on = false; FACES.on = was.faces; SIMPLE.effects = was.effects; });
const strong = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = e.maxHp = 300; } g.nerve = 20; });

describe('the Dec 22 threads together', () => {
  it('Used to it answers each of the three bad cards', () => {
    expect(CURSES.length).toBe(3);
    for (const bad of CURSES) {
      let f = hand(strong(begin({})), 'used-to-it', 'take-a-breath');
      f = tweak(f, (g) => { g.draw = [{ uid: 900, id: bad }, { uid: 901, id: 'jab' }, { uid: 902, id: 'jab' }]; });
      f = play(play(f, 'used-to-it'), 'take-a-breath');
      expect(f.hand.map((c) => c.id)).toContain(bad);
      expect(f.hand.map((c) => c.id)).toContain('jab');
    }
  });
  it('the belt and the horseshoe come after Rattled, and the clock shows what really lands', () => {
    const f = tweak(strong(begin({ relics: ['leather-belt', 'horseshoe'] })), (g) => { g.me = { rattled: 2, off: 0 }; g.calm = 0; });
    const shown = incoming(f).reduce((s, r) => s + r.lost, 0), bleed = f.me?.bleed ?? 0;
    for (const r of incoming(f)) for (const h of [r.lost]) expect(h).toBeLessThanOrEqual(N.horseshoe * 4);
    expect(end(f).minutesLost - f.minutesLost).toBe(shown + bleed);
  });
  it('Off balance softens a hit after the exhibits have added to it', () => {
    const f = hand(tweak(strong(begin({ relics: ['straight-razor'] })), (g) => { g.me = { rattled: 0, off: 2 }; }), 'jab');
    expect(hp(f) - hp(play(f, 'jab'))).toBe(Math.floor((6 + N.razorHit) * FIGHT.windedMult));
  });
  it('late nights are tougher for both halves of the tall man too', () => {
    const halves = (tough: number) => { let f = hand(tweak(begin({ encounter: 'tall-man', tough }), (g) => { g.enemies[0]!.hp = 1; g.nerve = 20; }), 'jab'); f = play(f, 'jab'); return f.enemies.filter((e) => e.def === 'coat-half').map((e) => e.maxHp); };
    const plain = halves(0), late = halves(0.5);
    expect(plain.length).toBe(2);
    expect(late[0]!).toBeGreaterThan(plain[0]!);
  });
});
