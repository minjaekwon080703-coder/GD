// Rolling the night map from the seed (Night map layout.md): where the lanes split,
// where the bridge is, the three chokepoints, the studio and pub rows, and every stop.
// Pure: the same random state always gives the same map.

import { LANE_ORDER, MAP, RESERVED, STOP_WEIGHTS, type Lane, type StopKind } from '../data/night';
import { nextInt, pickWeighted, type Rng } from './rng';

export interface Stop {
  row: number;
  lane: Lane;
  kind: StopKind;
  /** Face-up: the player can see what it is. */
  up: boolean;
  /** The later place this row is kept for (a random stop in the prototype). */
  reserved?: string;
}

export interface NightMap {
  /** rows[0] is row 1. Each row lists its stops left to right. */
  rows: Stop[][];
  /** First and last row of the split and of the bridge. */
  split: [number, number];
  bridge: [number, number];
  chokes: number[];
  flashback: number;
  studio: number[];
  pub: number[];
}

const between = (r: number, [a, b]: [number, number]): boolean => r >= a && r <= b;

/** The lanes that exist on a row, left to right. */
export function lanesOf(m: Pick<NightMap, 'split' | 'bridge' | 'chokes'>, row: number): Lane[] {
  if (m.chokes.includes(row)) return ['street'];
  if (between(row, m.bridge)) return ['docks', 'hills'];
  if (between(row, m.split)) return ['docks', 'downtown', 'market', 'hills'];
  return ['docks', 'downtown', 'hills'];
}

export function rollMap(rng0: Rng): [NightMap, Rng] {
  let rng = rng0;
  const int = (a: number, b: number): number => { const [v, r] = nextInt(rng, a, b); rng = r; return v; };

  // 1. the split, 2. the bridge (after the split has ended), 3. the chokepoints in the rows left free
  const s0 = int(MAP.split.from, MAP.split.to);
  const split: [number, number] = [s0, s0 + MAP.split.length - 1];
  const b0 = int(Math.max(MAP.bridge.from, split[1] + 1), MAP.bridge.to);
  const bridge: [number, number] = [b0, b0 + MAP.bridge.length - 1];
  const chokes: number[] = [];
  for (const [a, b] of MAP.chokeBands) {
    const free: number[] = [];
    for (let r = a; r <= b; r++) if (!between(r, split) && !between(r, bridge)) free.push(r);
    // A band with no free row can't happen with these numbers; if the numbers change, take the row after the band.
    chokes.push(free.length ? free[int(0, free.length - 1)]! : b + 1);
  }
  const shape = { split, bridge, chokes };

  // Moreau's places: the first on a row in 1-3, then one every 3-5 rows, never on a chokepoint row.
  const place = (): number[] => {
    const rows: number[] = [];
    let r = int(MAP.place.first[0], MAP.place.first[1]);
    while (r <= MAP.rows) {
      while (chokes.includes(r)) r++; // DRAFT (invented): a place that lands on a chokepoint moves up one row
      if (r > MAP.rows) break;
      rows.push(r);
      r += int(MAP.place.gap[0], MAP.place.gap[1]);
    }
    return rows;
  };
  const studio = place();
  const pub = place();
  const flashback = chokes[int(0, chokes.length - 1)]!;

  const rows: Stop[][] = [];
  for (let row = 1; row <= MAP.rows; row++) {
    const stops: Stop[] = [];
    for (const lane of lanesOf(shape, row)) {
      const random = (): StopKind => { const [k, r] = pickWeighted(rng, STOP_WEIGHTS); rng = r; return k; };
      if (lane === 'street') { stops.push(row === flashback ? { row, lane, kind: 'flashback', up: true } : { row, lane, kind: random(), up: true }); continue; }
      if (lane === 'hills' && studio.includes(row)) { stops.push({ row, lane, kind: 'studio', up: true }); continue; }
      if (lane === 'docks' && pub.includes(row)) { stops.push({ row, lane, kind: 'pub', up: true }); continue; }
      const reserved = RESERVED.find((x) => x.lane === lane && x.rows.includes(row))?.place;
      stops.push({ row, lane, kind: random(), up: false, ...(reserved ? { reserved } : {}) });
    }
    rows.push(stops);
  }
  return [{ rows, split, bridge, chokes, flashback, studio, pub }, rng];
}

export const stopAt = (m: NightMap, row: number, lane: Lane): Stop | undefined => m.rows[row - 1]?.find((s) => s.lane === lane);

/**
 * How many lanes a walk crosses, from `from` on one row to `to` on the next.
 * Following a split, a merge or a chokepoint counts as staying in your own lane (0).
 */
export function lanesCrossed(m: NightMap, row: number, from: Lane, to: Lane): number {
  const next = lanesOf(m, row + 1);
  if (!next.includes(to)) return -1;
  if (from === 'street' || to === 'street') return 0; // into or out of a chokepoint: any lane is your own
  const here = lanesOf(m, row);
  // The lanes on the next row that count as "your own".
  const own: Lane[] = [];
  if (next.includes(from)) own.push(from);
  if (from === 'downtown' && next.includes('market') && !here.includes('market')) own.push('market'); // the split opens
  if (from === 'market' && !next.includes('market')) own.push(next.includes('downtown') ? 'downtown' : 'hills'); // the Market rejoins
  if (from === 'downtown' && !next.includes('downtown')) own.push('docks'); // the bridge: Downtown merges into the Docks
  if (from === 'docks' && next.includes('downtown') && !here.includes('downtown')) own.push('downtown'); // Downtown opens again
  if (!own.length) own.push(next[0]!);
  const pos = (l: Lane): number => next.indexOf(l);
  void LANE_ORDER;
  return Math.min(...own.map((o) => Math.abs(pos(o) - pos(to))));
}
