import { describe, expect, it } from 'vitest';
import { ENEMIES, NOBODIES } from '../src/data/enemies';
import { buildEnemy } from '../src/engine/enemies';
import { fightResult } from '../src/engine/fight';
import { begin, end, shows } from './helpers';
import { NIGHT } from '../src/data/night';
import { stopAt } from '../src/engine/map';
import { nextNight, nobodyEncounter, suspectAt } from '../src/engine/night';
import { go, night, visit, win } from './night-helpers';

const nobody = (o: { loop?: number } = {}) => begin({ encounter: 'nobody-1', cards: Array(20).fill('jab'), ...o });
const moves = (loop: number) => buildEnemy('nobody-1', 0, { late: false, loop }).moves.map((m) => m.id);

describe('the random nobody', () => {
  it('five faces, one man: Composure 24, an Opportunity man who says he was home all night', () => {
    for (const id of NOBODIES) {
      const d = ENEMIES[id]!;
      expect(d.hp).toEqual([24, 24]);
      expect(d.usualTag).toBe('opportunity');
      expect(d.openingLie).toBe('home-all-night');
    }
    expect(new Set(NOBODIES.map((id) => ENEMIES[id]!.puppet)).size).toBe(5);
  });

  it('Shout for help from loop 3, the quick bolt from loop 5', () => {
    expect(moves(1)).toEqual(['home-all-night', 'clam-up', 'bolt']);
    expect(moves(3)).toEqual(['home-all-night', 'clam-up', 'bolt', 'shout-for-help']);
    expect(moves(5)).toEqual(['home-all-night', 'clam-up', 'bolt-fast', 'shout-for-help']);
  });

  it('Bolt: he gets away in 2 turns unless broken, and that is a missed catch', () => {
    let f = end(shows(nobody(), 'bolt'));
    expect(f.lawyerIn).toBe(2);
    expect(f.bolting).toBe(true);
    f = end(shows(f, 'bolt')); // a second Bolt does not buy you time
    expect(f.outcome).toBeNull();
    expect(f.lawyerIn).toBe(1);
    f = end(shows(f, 'clam-up'));
    expect(f.outcome).toBe('escaped');
    expect(fightResult(f).reward).toBe(false);
  });

  it('knows the way out from loop 5: gone the next turn', () => {
    let f = end(shows(nobody({ loop: 5 }), 'bolt-fast'));
    expect(f.lawyerIn).toBe(1);
    f = end(shows(f, 'clam-up'));
    expect(f.outcome).toBe('escaped');
  });

  it('Shout for help: a dock thug runs in, and the lie blocks 4 more while he stands', () => {
    const f = end(shows(nobody({ loop: 3 }), 'shout-for-help'));
    expect(f.enemies.map((e) => e.def)).toEqual(['nobody-1', 'dock-thug']);
    expect(f.table).toBe(true);
  });
});

describe('the nobody in a night: the scene, 3:15 to 3:45', () => {
  it('a new game picks one of the five, and he stays the same every loop', () => {
    const picks = new Set(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'].map((s) => night(s).run.nobody));
    expect([...picks].every((k) => k! >= 1 && k! <= 5)).toBe(true);
    expect(picks.size).toBeGreaterThan(1);
    const n = night('x');
    expect(nextNight(n, 'y').run.nobody).toBe(n.run.nobody);
  });

  it('the waterfront is a Docks pin every 6 rows, and the pub never takes its row', () => {
    for (const seed of ['1', '2', '3', '4', '5', '6', '7', '8']) {
      const m = night(seed).map;
      expect(m.places.waterfront.length).toBeGreaterThan(5);
      for (const r of m.places.waterfront) expect(stopAt(m, r, 'docks')?.kind ?? 'none').toMatch(/waterfront|none/);
      for (const r of m.pub) expect(m.places.waterfront).not.toContain(r);
    }
  });

  it('only at the scene from 3:15 to 3:45', () => {
    const n = night();
    expect(suspectAt(n, 'nobody', 'waterfront', 314)).toBe(-1);
    expect(suspectAt(n, 'nobody', 'waterfront', 315)).toBe(0);
    expect(suspectAt(n, 'nobody', 'waterfront', 344)).toBe(0);
    expect(suspectAt(n, 'nobody', 'waterfront', 345)).toBe(-1);
  });

  it('early on the pier you can wait for 3:15, then question him', () => {
    let n = visit(night(), 'waterfront', 'docks', (c) => { c.clock = 290; });
    expect(n.mode.m).toBe('stop');
    n = go(n, { t: 'stop', do: 'wait' });
    expect(n.clock).toBe(NIGHT.crane);
    expect(n.crane).toBe(true);
    n = go(n, { t: 'stop', do: 'question', id: 'nobody' });
    expect(n.fight!.encounter).toBe(nobodyEncounter(n.run));
    expect(n.fight!.kind).toBe('interrogation');
    n = win(n);
    expect(n.suspects.nobody.broken).toBe(true);
    expect(n.stats.suspects.nobody).toBe('broken');
    expect(n.mode.m).toBe('reward');
  });

  it('if he bolts and gets away, it is a missed catch: Heat +3 and he is gone', () => {
    let n = go(visit(night(), 'waterfront', 'docks', (c) => { c.clock = 320; }), { t: 'stop', do: 'question', id: 'nobody' });
    n.fight!.enemies[0]!.queue = ['bolt', 'clam-up'];
    for (let i = 0; i < 4 && !n.fight!.outcome; i++) { n.fight!.minutesLost = 0; n = go(n, { t: 'fight', a: { t: 'end' } }); n.fight!.enemies[0]!.queue = ['clam-up', 'clam-up']; }
    expect(n.fight!.outcome).toBe('escaped');
    n = go(n, { t: 'endFight' });
    expect(n.stats.suspects.nobody).toBe('walked');
    expect(n.heat).toBe(NIGHT.heatFailedInterrogation);
    const again = visit(n, 'waterfront', 'docks', (c) => { c.clock = 330; c.heat = 0; });
    expect(again.mode.m === 'stop' && again.mode.s.gone).toBeTruthy(); // its own empty page, nothing to do there
  });

  it('after 3:45 the pier is empty', () => {
    expect(visit(night(), 'waterfront', 'docks', (c) => { c.clock = 350; }).mode).toMatchObject({ m: 'stop', s: { gone: '[CRANE IS DEAD]', who: [] } });
  });
});
