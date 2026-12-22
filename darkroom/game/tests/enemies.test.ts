import { describe, expect, it } from 'vitest';
import { ENCOUNTERS, ENEMIES, NEW_FACES, PAIRS } from '../src/data/enemies';
import { buildEnemy } from '../src/engine/enemies';
import { fightResult, whyNot } from '../src/engine/fight';
import { begin, end, hand, hp, inPile, play, shows, tweak } from './helpers';

const moves = (id: string, late: boolean, loop: number) => buildEnemy(id, 0, { late, loop }).moves.map((m) => m.id);

describe('street enemies as data', () => {
  it('has the six regular types, the cop with a thug, the Deacon\'s men and Moreau', () => {
    expect(Object.keys(ENCOUNTERS).sort()).toEqual([...NEW_FACES.map((x) => x.id), ...PAIRS, 'list-man', 'card-sharp', 'catch', 'choirboy', 'cleaner', 'collector', 'cop-and-thug', 'corner-boys', 'coyle', 'crooked-cop', 'deacon', 'deacon-back', 'deacons-men', 'dewey', 'dock-thug', 'fathers-lesson', 'hired-muscle', 'kessler-f2f', 'knife-man', 'moreau', 'nobody-1', 'nobody-2', 'nobody-3', 'nobody-4', 'nobody-5', 'old-self-anger', 'old-self-denial', 'pickpocket', 'shaw', 'shaw-patrol', 'shutterbug', 'the-tail', 'torch', 'vice-sergeant', 'vivian', 'washed-up-boxer', 'whitcomb'].sort());
    expect(ENCOUNTERS['corner-boys']!.enemies.length).toBe(3);
    expect(ENCOUNTERS['deacons-men']!.enemies.length).toBe(2);
  });

  it('uses the Grit from Gameplay.md, before and after 1:00', () => {
    const grit = (id: string) => ENEMIES[id]!.hp;
    expect(grit('dock-thug')).toEqual([40, 55]);
    expect(grit('hired-muscle')).toEqual([60, 85]);
    expect(grit('pickpocket')).toEqual([22, 32]);
    expect(grit('knife-man')).toEqual([30, 44]);
    expect(grit('crooked-cop')).toEqual([45, 65]);
    expect(grit('corner-boy')).toEqual([14, 20]);
    expect(grit('deacons-man')).toEqual([35, 50]);
    expect(grit('moreau')).toEqual([52, 52]); // Dec 18 boss pass (was 36)
  });

  it('after 1:00 they have more Grit and an extra move', () => {
    expect(moves('dock-thug', false, 1)).toEqual(['swing', 'heavy-swing', 'grab']);
    expect(moves('dock-thug', true, 1)).toContain('dirty-boot');
    expect(buildEnemy('dock-thug', 0, { late: true, loop: 1 }).hp).toBe(55);
    expect(buildEnemy('hired-muscle', 0, { late: true, loop: 1 }).cycle).toEqual(['shove', 'wind-up', 'swing', 'bear-hug']);
    expect(buildEnemy('pickpocket', 0, { late: true, loop: 1 }).cycle).toEqual(['lift', 'trip', 'run']);
    expect(moves('knife-man', true, 1)).toContain('twist');
    expect(moves('crooked-cop', true, 1)).toContain('cuffs');
    expect(moves('deacons-man', true, 1)).toContain('work-him-over');
    expect(buildEnemy('corner-boy', 0, { late: true, loop: 1 }).traits).toEqual(['gangUp']);
  });

  it('+10% Grit and Composure each loop after the first', () => {
    expect(buildEnemy('dock-thug', 0, { late: false, loop: 1 }).hp).toBe(40);
    expect(buildEnemy('dock-thug', 0, { late: false, loop: 2 }).hp).toBe(44);
    expect(buildEnemy('dock-thug', 0, { late: false, loop: 7 }).hp).toBe(64);
    expect(buildEnemy('dock-thug', 0, { late: true, loop: 3 }).hp).toBe(66);
    expect(buildEnemy('moreau', 0, { late: false, loop: 2 }).hp).toBe(57); // 57.2
  });

  it('new moves join at loops 3 and 5', () => {
    expect(moves('dock-thug', false, 2)).not.toContain('bottle');
    expect(moves('dock-thug', false, 3)).toContain('bottle');
    expect(buildEnemy('dock-thug', 0, { late: false, loop: 5 }).traits).toEqual(['knowsYourHook']);
    expect(buildEnemy('hired-muscle', 0, { late: false, loop: 5 }).cycle).toEqual(['shove', 'wind-up', 'swing', 'charge']);
    expect(buildEnemy('pickpocket', 0, { late: false, loop: 5 }).cycle).toEqual(['lift', 'run']);
    expect(buildEnemy('crooked-cop', 0, { late: false, loop: 5 }).moves.find((m) => m.id === 'call-backup')!.max).toBe(2);
    expect(moves('moreau', false, 3)).toContain('burn-the-negatives');
    expect(begin({ encounter: 'corner-boys', loop: 3 }).reinforce).toEqual([[2, 'corner-boy']]);
    expect(begin({ encounter: 'corner-boys', loop: 2 }).reinforce).toEqual([]);
  });
});

describe('enemy moves', () => {
  it('odds: never the same move three turns running', () => {
    let f = begin({ seed: 11, cards: Array(20).fill('keep-cool') });
    const seen: string[] = [];
    for (let i = 0; i < 40 && !f.outcome; i++) {
      seen.push(f.enemies[0]!.queue[0]!);
      f = tweak(f, (g) => { g.minutesLost = 0; });
      f = end(f);
    }
    for (let i = 2; i < seen.length; i++) expect(seen[i] === seen[i - 1] && seen[i] === seen[i - 2]).toBe(false);
    expect(new Set(seen).size).toBe(3);
  });

  it('Grab: one card in your next hand can\'t be played', () => {
    const f = end(shows(begin(), 'grab'));
    expect(f.hand.filter((c) => c.locked).length).toBe(1);
    expect(whyNot(f, f.hand.find((c) => c.locked)!)).not.toBeNull();
  });

  it('hired muscle: Shove, Wind up, then a double Swing with a Wound', () => {
    let f = begin({ encounter: 'hired-muscle' });
    expect(f.enemies[0]!.queue[0]).toBe('shove');
    f = end(f);
    expect(f.minutesLost).toBe(4);
    expect(f.hand.length).toBe(4); // one random card discarded from the next hand
    f = end(f); // Wind up
    expect(f.minutesLost).toBe(4);
    f = end(f); // Swing
    expect(f.minutesLost).toBe(4 + 18);
    expect(inPile([...f.hand, ...f.draw, ...f.discard], 'wound')).toBe(1);
    expect(f.enemies[0]!.queue[0]).toBe('shove');
  });

  it('pickpocket: Lift, Jab, Run. Beat him first and the cash comes back', () => {
    let f = begin({ encounter: 'pickpocket', cash: 7 });
    f = end(f);
    expect(f.cash).toBe(2);
    let beaten = tweak(f, (g) => { g.enemies[0]!.hp = 1; });
    beaten = play(hand(beaten, 'jab'), 'jab');
    expect(beaten.cash).toBe(7);
    expect(fightResult(beaten).reward).toBe(true);
    f = end(end(f)); // Jab, then Run
    expect(f.outcome).toBe('escaped');
    expect(fightResult(f).cashDelta).toBe(-5);
    expect(fightResult(f).reward).toBe(false);
  });

  it("Chase him down and Clinch cancel a Run", () => {
    let f = shows(hand(begin({ encounter: 'pickpocket' }), 'clinch'), 'run');
    f = end(play(f, 'clinch'));
    expect(f.outcome).toBeNull();
    expect(f.enemies[0]!.gone).toBeNull();
  });

  it('knife man: a Cut adds a Wound only if Calm didn\'t stop all of it; a Feint makes the next Cut ignore Calm', () => {
    let f = shows(hand(begin({ encounter: 'knife-man' }), 'keep-cool'), 'cut');
    f = end(play(f, 'keep-cool'));
    expect(f.minutesLost).toBe(0);
    expect(inPile(f.discard, 'wound')).toBe(0);
    f = end(shows(f, 'feint'));
    f = shows(hand(f, 'keep-cool'), 'cut');
    f = end(play(f, 'keep-cool'));
    expect(f.minutesLost).toBe(4);
    expect(inPile(f.discard, 'wound')).toBe(1);
  });

  it('crooked cop: Flash the badge is +1 Heat unless you beat him that turn; backup is a dock thug, once', () => {
    let f = shows(begin({ encounter: 'crooked-cop' }), 'flash-the-badge');
    const beaten = play(hand(tweak(f, (g) => { g.enemies[0]!.hp = 1; }), 'jab'), 'jab');
    expect(fightResult(beaten).heat).toBe(0);
    f = end(f);
    expect(f.heat).toBe(1);
    f = end(shows(f, 'call-backup'));
    expect(f.enemies.map((e) => e.def)).toEqual(['crooked-cop', 'dock-thug']);
    expect(f.enemies[1]!.queue.length).toBe(1);
    expect(end(shows(begin({ encounter: 'crooked-cop', loop: 3 }), 'flash-the-badge')).heat).toBe(2);
  });

  it('corner boys: Mouth off makes next turn\'s Jabs cost 2 more; Gang up adds a Wound after 1:00', () => {
    let f = begin({ encounter: 'corner-boys', late: true });
    f = tweak(f, (g) => { g.enemies[0]!.queue = ['mouth-off']; g.enemies[1]!.queue = ['jab']; g.enemies[2]!.queue = ['jab']; });
    f = end(f);
    expect(f.minutesLost).toBe(6);
    f = tweak(f, (g) => { for (const e of g.enemies) e.queue = ['jab']; });
    f = end(f);
    expect(f.minutesLost).toBe(6 + 15);
    expect(inPile([...f.hand, ...f.draw, ...f.discard], 'wound')).toBe(1);
  });

  it("the Deacon's men: Message from the Deacon is +1 Heat and a Wound", () => {
    let f = begin({ encounter: 'deacons-men' });
    f = tweak(f, (g) => { g.enemies[0]!.queue = ['message']; g.enemies[1]!.queue = ['hold-him']; });
    f = end(f);
    expect(f.heat).toBe(1);
    expect(inPile(f.discard, 'wound')).toBe(1);
    expect(f.hand.filter((c) => c.locked).length).toBe(2);
  });

  it('Dirty boot ignores Calm; Charge lets Calm stop only half', () => {
    let f = shows(hand(begin({ late: true }), 'keep-cool'), 'dirty-boot');
    f = end(play(f, 'keep-cool'));
    expect(f.minutesLost).toBe(5);
    let g = shows(hand(begin({ encounter: 'hired-muscle', loop: 5 }), 'brace', 'brace'), 'charge');
    g = end(play(play(g, 'brace'), 'brace'));
    expect(g.minutesLost).toBe(7);
  });

  it('loop 5: the dock thug halves your first Strike each turn', () => {
    let f = hand(begin({ loop: 5 }), 'jab', 'jab');
    const before = hp(f);
    f = play(play(f, 'jab'), 'jab');
    expect(before - hp(f)).toBe(3 + 6);
  });

  it('loop 3: the hired muscle takes half damage on his Wind up turns', () => {
    let f = shows(hand(begin({ encounter: 'hired-muscle', loop: 3 }), 'jab'), 'wind-up');
    const before = hp(f);
    f = play(f, 'jab');
    expect(before - hp(f)).toBe(3);
  });
});
