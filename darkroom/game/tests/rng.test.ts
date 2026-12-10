import { describe, expect, it } from 'vitest';
import { nextFloat, nextInt, pickWeighted, rollChance, seedRng, shuffle } from '../src/engine/rng';

describe('seeded random numbers', () => {
  it('gives the same rolls for the same seed', () => {
    const run = (seed: string) => {
      let rng = seedRng(seed);
      const out: number[] = [];
      for (let i = 0; i < 5; i++) {
        const [v, next] = nextFloat(rng);
        out.push(v);
        rng = next;
      }
      return out;
    };
    expect(run('night-1')).toEqual(run('night-1'));
    expect(run('night-1')).not.toEqual(run('night-2'));
  });

  it('keeps whole numbers inside their range', () => {
    let rng = seedRng(7);
    for (let i = 0; i < 500; i++) {
      const [v, next] = nextInt(rng, 2, 5);
      expect(v).toBeGreaterThanOrEqual(2);
      expect(v).toBeLessThanOrEqual(5);
      rng = next;
    }
  });

  it('rolls a 30% chance about 30% of the time', () => {
    let rng = seedRng('odds');
    let hits = 0;
    const n = 20000;
    for (let i = 0; i < n; i++) {
      const [hit, , next] = rollChance(rng, 0.3);
      if (hit) hits++;
      rng = next;
    }
    expect(hits / n).toBeGreaterThan(0.28);
    expect(hits / n).toBeLessThan(0.32);
  });

  it('never picks an entry with weight 0', () => {
    let rng = seedRng('weights');
    for (let i = 0; i < 300; i++) {
      const [v, next] = pickWeighted(rng, [['a', 0], ['b', 3], ['c', 1]] as const);
      expect(v).not.toBe('a');
      rng = next;
    }
  });

  it('shuffles without losing or changing cards', () => {
    const deck = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const [mixed] = shuffle(seedRng('deck'), deck);
    expect(mixed.slice().sort((a, b) => a - b)).toEqual(deck);
    expect(deck).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });
});
