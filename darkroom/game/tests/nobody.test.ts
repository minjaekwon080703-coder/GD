import { describe, expect, it } from 'vitest';
import { ENEMIES, NOBODIES } from '../src/data/enemies';
import { buildEnemy } from '../src/engine/enemies';
import { fightResult } from '../src/engine/fight';
import { begin, end, shows } from './helpers';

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
