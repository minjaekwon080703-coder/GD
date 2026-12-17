// Dec 13: ambush / timed / protect-a-witness fights and the 8 new enemies.
import { describe, expect, it } from 'vitest';
import { ENCOUNTERS, ENEMIES } from '../src/data/enemies';
import { FIGHT } from '../src/data/tuning';
import { fightResult, incoming } from '../src/engine/fight';
import { act, begin, end, hand, inPile, play, shows, tweak } from './helpers';

describe('fight types', () => {
  it('ambush: they act first and the first hand is half a hand', () => {
    const f = begin({ ambush: true });
    expect(f.hand.length).toBe(f.drawPerTurn - Math.ceil(f.drawPerTurn / 2));
    const g = begin({ encounter: 'the-tail' });
    expect(g.ambush).toBe(true);
  });

  it('timed: the Torch gets away when the turns run out', () => {
    let f = begin({ encounter: 'torch' });
    expect(f.lawyerIn).toBe(5);
    f = tweak(f, (g) => { g.enemies[0]!.hp = 999; g.enemies[0]!.maxHp = 999; });
    for (let i = 0; i < 6 && !f.outcome; i++) f = end(f);
    expect(f.outcome).toBe('escaped');
    expect(fightResult(f).reward).toBe(false);
  });

  it('witness: even-turn hits land on the witness, the Cleaner hunts a weak one, a downed witness loses the reward', () => {
    let f = begin({ encounter: 'cleaner' });
    expect(f.ward).toEqual({ name: 'The witness', hp: 26, max: 26 });
    // turn 1: the witness has fewer minutes than you, so the hunter goes for them
    f = shows(f, 'wire');
    expect(incoming(f)[0]!.witness).toBe(true);
    expect(incoming(f)[0]!.lost).toBe(0);
    const lost = f.minutesLost;
    f = end(f);
    expect(f.minutesLost).toBe(lost);
    expect(f.ward!.hp).toBe(26 - 8);
    f = tweak(f, (g) => { g.ward!.hp = 1; g.enemies[0]!.queue = ['wire']; });
    f = end(f);
    expect(f.ward!.down).toBe(true);
    f = tweak(f, (g) => { g.enemies[0]!.hp = 1; });
    f = hand(f, 'jab');
    f = play(f, 'jab');
    expect(f.outcome).toBe('won');
    expect(fightResult(f).reward).toBe(false);
  });
});

describe('the 8 new enemies', () => {
  it('all have an encounter and a puppet', () => {
    for (const id of ['washed-up-boxer', 'shutterbug', 'card-sharp', 'the-tail', 'vice-sergeant', 'cleaner', 'torch', 'collector']) {
      expect(ENCOUNTERS[id]).toBeTruthy();
      expect(ENEMIES[id]!.puppet).toBeTruthy();
    }
  });

  it('boxer: every Strike past your 2nd in a turn costs minutes', () => {
    let f = begin({ encounter: 'washed-up-boxer' });
    f = hand(f, 'jab', 'jab', 'jab');
    f = tweak(f, (g) => { g.nerve = 9; g.calm = 0; });
    const before = f.minutesLost;
    f = play(f, 'jab'); f = play(f, 'jab');
    expect(f.minutesLost).toBe(before);
    f = play(f, 'jab');
    expect(f.minutesLost).toBe(before + FIGHT.counterpunch);
  });

  it('shutterbug: flashbulb makes the next hand a card short', () => {
    let f = begin({ encounter: 'shutterbug' });
    f = shows(f, 'flashbulb');
    f = end(f);
    expect(f.hand.length).toBe(f.drawPerTurn - 1);
  });

  it('card sharp: a Bad hand joins for this fight only', () => {
    let f = begin({ encounter: 'card-sharp' });
    f = shows(f, 'deal-you-in');
    f = end(f);
    const all = [...f.hand, ...f.draw, ...f.discard];
    expect(inPile(all, 'bad-hand')).toBe(1);
    expect(all.find((c) => c.id === 'bad-hand')!.temp).toBe(true);
  });

  it('vice sergeant: frisk pockets a card, a hard turn gets it back', () => {
    let f = begin({ encounter: 'vice-sergeant' });
    f = shows(f, 'frisk');
    f = end(f);
    expect(f.enemies[0]!.frisked!.length).toBe(1);
    const n = f.hand.length;
    f = tweak(f, (g) => { g.nerve = 9; });
    f = hand(f, 'haymaker');
    f = tweak(f, (g) => { g.nerve = 9; });
    f = play(f, 'haymaker');
    expect(f.enemies[0]!.frisked!.length).toBe(0);
    expect(f.hand.length).toBeGreaterThan(0);
    void n;
  });

  it('torch: Spread it burns the top of the draw pile', () => {
    let f = begin({ encounter: 'torch' });
    f = shows(f, 'spread');
    const top = f.draw[0]!.uid;
    f = end(f);
    expect(f.burned.some((c) => c.uid === top)).toBe(true);
  });

  it('collector: his hits grow every turn', () => {
    let f = begin({ encounter: 'collector' });
    f = tweak(f, (g) => { g.turn = 3; });
    f = shows(f, 'knuckles');
    expect(incoming(f)[0]!.minutes).toBe(4 + 2 * FIGHT.vigPerTurn);
  });
});
void act;
