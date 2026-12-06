// Seeded random numbers. The generator's whole state is one number that lives inside
// the game state, so a night can be replayed exactly from its seed and its actions.
// Nothing here remembers anything between calls: every function returns the next state.

export type Rng = number;

/** Turn any seed (a number or a word) into a starting state. */
export function seedRng(seed: number | string): Rng {
  let h = 2166136261;
  for (const ch of String(seed)) {
    h ^= ch.codePointAt(0) ?? 0;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A number from 0 (included) up to 1 (not included), plus the next state. (mulberry32) */
export function nextFloat(rng: Rng): [value: number, next: Rng] {
  const next = (rng + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

/** A whole number from min to max, both included. */
export function nextInt(rng: Rng, min: number, max: number): [value: number, next: Rng] {
  const [f, next] = nextFloat(rng);
  return [min + Math.floor(f * (max - min + 1)), next];
}

/** True with the given chance (0.25 means 25%). Also returns the roll, for the logs. */
export function rollChance(rng: Rng, chance: number): [hit: boolean, roll: number, next: Rng] {
  const [f, next] = nextFloat(rng);
  return [f < chance, f, next];
}

/** Pick one entry by weight. Weights don't have to add up to 100. */
export function pickWeighted<T>(rng: Rng, entries: readonly (readonly [T, number])[]): [value: T, next: Rng] {
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  if (entries.length === 0 || total <= 0) throw new Error('pickWeighted needs at least one entry with weight');
  const [f, next] = nextFloat(rng);
  let left = f * total;
  for (const [value, w] of entries) {
    left -= w;
    if (left < 0) return [value, next];
  }
  return [entries[entries.length - 1]![0], next];
}

/** A shuffled copy of the list (Fisher–Yates). */
export function shuffle<T>(rng: Rng, list: readonly T[]): [shuffled: T[], next: Rng] {
  const out = list.slice();
  let state = rng;
  for (let i = out.length - 1; i > 0; i--) {
    const [j, next] = nextInt(state, 0, i);
    state = next;
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return [out, state];
}
