import { describe, expect, it } from 'vitest';
import { STARTING_DECK } from '../src/data/cards';
import { fightResult, startFight, stepFight, whyNot } from '../src/engine/fight';
import { seedRng } from '../src/engine/rng';
import type { Fight } from '../src/engine/types';
import { begin, deckOf, end, hand, hp, inPile, lastEvents, play, shows, tweak } from './helpers';

describe('time in fights', () => {
  it('every turn moves the clock 3 minutes, which is not part of the knockout count', () => {
    let f = shows(begin(), 'grab');
    f = shows(end(f), 'swing');
    expect(f.elapsed).toBe(3);
    expect(f.minutesLost).toBe(0);
    f = end(f);
    expect(f.minutesLost).toBe(6);
    expect(f.elapsed).toBe(3 + 3 + 6);
  });

  it('60 minutes lost in one fight is a knockout, with no reward', () => {
    let f = shows(tweak(begin(), (g) => { g.minutesLost = 55; g.elapsed = 55; }), 'swing');
    f = end(f);
    expect(f.outcome).toBe('knockedOut');
    const r = fightResult(f);
    expect(r.reward).toBe(false);
    expect(r.minutes).toBe(55 + 3 + 6);
  });

  it('6:00 ends a fight where it stands', () => {
    let f = shows(begin({ minutesLeft: 7 }), 'grab');
    f = shows(end(f), 'grab');
    expect(f.outcome).toBeNull();
    f = shows(end(f), 'grab');
    f = end(f);
    expect(f.outcome).toBe('dawn');
  });

  it('big hits add a Wound that stays in the deck after the fight', () => {
    let f = shows(begin(), 'heavy-swing');
    f = end(f);
    expect(f.minutesLost).toBe(11);
    expect(inPile(f.discard, 'wound')).toBe(1);
    const base = f.baseUid;
    f = tweak(hand(f, 'jab'), (g) => { g.enemies[0]!.hp = 1; g.baseUid = base; });
    f = play(f, 'jab');
    expect(f.outcome).toBe('won');
    expect(fightResult(f).newCards.filter((c) => c.id === 'wound').length).toBe(1);
  });

  it('ambushers act first', () => {
    const calm = begin({ seed: 3 });
    const jumped = begin({ seed: 3, ambush: true });
    expect(calm.turn).toBe(1);
    expect(jumped.turn).toBe(1);
    expect(jumped.elapsed + jumped.locksNext + jumped.hand.filter((c) => c.locked).length).toBeGreaterThan(0);
    expect(calm.elapsed).toBe(0);
  });

  it('the same seed and the same actions give the same fight', () => {
    const run = (): Fight => {
      let f = startFight({ encounter: 'corner-boys', deck: deckOf(STARTING_DECK), rng: seedRng('replay'), minutesLeft: 480 }).state;
      for (let turn = 0; turn < 6 && !f.outcome; turn++) {
        for (let guard = 0; guard < 10; guard++) {
          const c = f.hand.find((h) => whyNot(f, h) === null);
          if (!c || f.outcome) break;
          f = stepFight(f, { t: 'play', uid: c.uid }).state;
        }
        if (!f.outcome) f = stepFight(f, { t: 'end' }).state;
      }
      return f;
    };
    expect(run()).toEqual(run());
  });

  it('never changes the fight it was given', () => {
    const f = hand(begin(), 'jab');
    const copy = structuredClone(f);
    stepFight(f, { t: 'play', uid: f.hand[0]!.uid });
    stepFight(f, { t: 'end' });
    expect(f).toEqual(copy);
  });

  it('logs every odds roll', () => {
    end(shows(begin(), 'grab'));
    const roll = lastEvents.find((e) => e.t === 'roll');
    expect(roll && roll.t === 'roll' && roll.odds).toMatch(/Swing \d+\.\d%/);
  });
});

describe('multiple enemies', () => {
  it('you pick the target; cards that hit every enemy do', () => {
    let f = hand(begin({ encounter: 'corner-boys' }), 'jab', 'bar-brawl');
    expect(f.enemies.length).toBe(3);
    f = play(f, 'jab', { target: f.enemies[2]!.key });
    expect([hp(f, 0), hp(f, 1), hp(f, 2)]).toEqual([14, 14, 8]);
    f = play(f, 'bar-brawl');
    expect([hp(f, 0), hp(f, 1), hp(f, 2)]).toEqual([9, 9, 3]);
  });

  it('the fight is won when the last one is beaten', () => {
    let f = hand(begin({ encounter: 'corner-boys' }), 'last-round');
    f = tweak(f, (g) => { g.nerve = 5; });
    f = play(f, 'last-round');
    expect(f.outcome).toBe('won');
    expect(fightResult(f).reward).toBe(true);
  });
});
