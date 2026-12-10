// The suspects' loop 3 and loop 5 moves (Gameplay.md, Loop 3 and loop 5 moves):
// Vivian's His last story, Whitcomb's late edition, the Deacon's third chair and Absolution.
import { describe, expect, it } from 'vitest';
import { cardCost } from '../src/engine/fight';
import { ENEMIES } from '../src/data/enemies';
import { FIGHT } from '../src/data/tuning';
import { begin, end, hand, hp, play, shows, tweak } from './helpers';

describe('Vivian, loop 3: His last story', () => {
  it('joins her cycle after Hard look only from loop 3', () => {
    expect(begin({ encounter: 'vivian', loop: 2 }).enemies[0]!.cycle).not.toContain('last-story');
    expect(begin({ encounter: 'vivian', loop: 3 }).enemies[0]!.cycle).toEqual(['silence', 'hard-look', 'last-story', 'good-man', 'composes']);
  });
  it('adds a Regret, and Dirty cards cost 1 less Nerve on the next turn only', () => {
    let f = shows(begin({ encounter: 'vivian', loop: 3 }), 'last-story');
    f = hand(f, 'broken-bottle');
    const bottle = f.hand[0]!;
    expect(cardCost(f, bottle)).toBe(1);
    f = end(f);
    expect([...f.hand, ...f.draw, ...f.discard].some((c) => c.id === 'regret')).toBe(true);
    f = tweak(f, (g) => { g.hand.push({ ...bottle, uid: g.nextUid++ }); });
    expect(cardCost(f, f.hand[f.hand.length - 1]!)).toBe(0);
    f = tweak(f, (g) => { g.enemies[0]!.queue = ['silence']; g.minutesLost = 0; });
    f = end(f);
    f = tweak(f, (g) => { g.hand.push({ ...bottle, uid: g.nextUid++ }); });
    expect(cardCost(f, f.hand[f.hand.length - 1]!)).toBe(1);
  });
});

describe('Whitcomb, loop 3: Run it in the late edition', () => {
  it('is in his mix only from loop 3', () => {
    expect(begin({ encounter: 'whitcomb', loop: 2 }).enemies[0]!.moves.some((m) => m.id === 'late-edition')).toBe(false);
    expect(begin({ encounter: 'whitcomb', loop: 3 }).enemies[0]!.moves.some((m) => m.id === 'late-edition')).toBe(true);
  });
  it('+1 Heat if you deal him less than 10 Composure damage that turn', () => {
    const f = end(shows(begin({ encounter: 'whitcomb', loop: 3 }), 'late-edition'));
    expect(f.heat).toBe(1);
  });
  it('no Heat if you deal him 10 or more', () => {
    let f = tweak(shows(begin({ encounter: 'whitcomb', loop: 3 }), 'late-edition'), (g) => { g.enemies[0]!.told = []; });
    f = hand(f, 'lean-on-him');
    const before = hp(f);
    f = play(f, 'lean-on-him', { target: f.enemies[0]!.key });
    expect(before - hp(f)).toBeGreaterThanOrEqual(10);
    f = end(f);
    expect(f.heat).toBe(0);
  });
});

describe('The Deacon, loops 3 and 5', () => {
  it('the back-room table seats three bodyguards; the chapel table two', () => {
    expect(begin({ encounter: 'deacon-back', loop: 3 }).enemies.filter((e) => e.pool === 'grit').length).toBe(3);
    expect(begin({ encounter: 'deacon', loop: 3 }).enemies.filter((e) => e.pool === 'grit').length).toBe(2);
  });
  it('Absolution from loop 5: a fallen bodyguard gives him back 10 Composure', () => {
    expect(ENEMIES.deacon!.traits).toBeTruthy();
    for (const [loop, back] of [[4, 0], [5, FIGHT.absolution]] as const) {
      let f = tweak(begin({ encounter: 'deacon', loop }), (g) => { g.enemies[0]!.hp -= 20; g.enemies[1]!.hp = 1; g.enemies[1]!.told = []; });
      const was = hp(f);
      f = hand(f, 'lean-on-him');
      f = play(f, 'lean-on-him', { target: f.enemies[1]!.key });
      expect(f.enemies[1]!.gone).toBe('beaten');
      expect(hp(f) - was).toBe(back);
    }
  });
});

describe('which table the Deacon sits at', () => {
  it('the third chair is only in the back room, from loop 3', async () => {
    const { deaconChair } = await import('../src/engine/night');
    const at = (loop: number) => ({ run: { loop } }) as Parameters<typeof deaconChair>[0];
    expect(deaconChair(at(3), 'deacon', 0)).toBe(true); // the jazz club's back room
    expect(deaconChair(at(3), 'deacon', 1)).toBe(false); // the chapel
    expect(deaconChair(at(2), 'deacon', 0)).toBe(false);
    expect(deaconChair(at(5), 'vivian', 0)).toBe(false);
  });
});
