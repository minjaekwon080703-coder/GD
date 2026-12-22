// Rolling the night map from the seed (Night map layout.md): where the lanes split,
// where the bridge is, the three chokepoints, the studio and pub rows, and every stop.
// Pure: the same random state always gives the same map.

import { SIMPLE } from '../data/simplify';
import { FAR_WEIGHTS, LANE_ORDER, MAP, PLACES, PLACE_SHIFT, RESERVED, STOP_WEIGHTS, type Lane, type PlaceKind, type StopKind } from '../data/night';
import { nextFloat, nextInt, pickWeighted, type Rng } from './rng';

export interface Stop {
  row: number;
  lane: Lane;
  kind: StopKind;
  /** Face-up: the player can see what it is. */
  up: boolean;
  /** The stray cat sits on this stop's step tonight (Gameplay.md, The stray cat). */
  cat?: boolean;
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
  /** The rows of the suspects' places tonight, after each lane's shift. */
  places: Record<PlaceKind, number[]>;
  shift: { docks: number; downtown: number; hills: number };
  /** Dec 18: rows with a fourth column (Market street) and rows of two (Docks, Hills). Only with the split and bridge off. */
  wide?: number[];
  narrow?: number[];
}

const between = (r: number, [a, b]: [number, number]): boolean => r >= a && r <= b;

/** The lanes that exist on a row, left to right. */
export function lanesOf(m: Pick<NightMap, 'split' | 'bridge' | 'chokes' | 'wide' | 'narrow'>, row: number): Lane[] {
  if (m.chokes.includes(row)) return ['street'];
  if (m.narrow?.includes(row)) return ['docks', 'hills'];
  if (m.wide?.includes(row)) return ['docks', 'downtown', 'hills', 'market'];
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
  // Simplify #4 (Dec 17): three lanes all night. The rolls stay so the rest of the map rolls from the same numbers.
  if (SIMPLE.noSplitBridge) { split[0] = split[1] = -1; bridge[0] = bridge[1] = -1; }
  const chokes: number[] = [];
  for (const [a, b] of MAP.chokeBands) {
    const free: number[] = [];
    for (let r = a; r <= b; r++) if (!between(r, split) && !between(r, bridge)) free.push(r);
    // A band with no free row can't happen with these numbers; if the numbers change, take the row after the band.
    chokes.push(free.length ? free[int(0, free.length - 1)]! : b + 1);
  }
  // Dec 18: the stretches of four and of two (the rows past the guided start; chokepoints stay one street).
  const wide: number[] = [], narrow: number[] = [];
  if (SIMPLE.noSplitBridge) {
    let r = MAP.shape.from;
    while (r <= MAP.rows) {
      r += int(MAP.shape.normal[0], MAP.shape.normal[1]);
      const isWide = int(0, 2) > 0; // two wide stretches for every narrow one
      const len = isWide ? int(MAP.shape.wide[0], MAP.shape.wide[1]) : int(MAP.shape.narrow[0], MAP.shape.narrow[1]);
      for (let k = 0; k < len && r <= MAP.rows; k++, r++) if (!chokes.includes(r)) (isWide ? wide : narrow).push(r);
    }
  }
  const shape = { split, bridge, chokes, wide, narrow };

  // The suspects' places: one shift for each lane, added to every row of that lane's places.
  const shift = { docks: int(PLACE_SHIFT[0], PLACE_SHIFT[1]), downtown: int(PLACE_SHIFT[0], PLACE_SHIFT[1]), hills: int(PLACE_SHIFT[0], PLACE_SHIFT[1]) };
  const shifted = (lane: Lane, rows: number[]): number[] => rows.map((r) => r + shift[lane as 'docks' | 'downtown' | 'hills']).filter((r) => r <= MAP.rows);
  const places = Object.fromEntries(PLACES.map((x) => [x.kind, shifted(x.lane, x.rows)])) as Record<PlaceKind, number[]>;

  // Moreau's places: the first on a row in 1-3, then one every 3-5 rows, never on a chokepoint row,
  // and never on a row one of the suspects' places has in that lane (it rolls that gap again).
  const place = (avoid: number[]): number[] => {
    const rows: number[] = [];
    const roll = (from: number, [a, b]: readonly [number, number]): number => {
      let r = from + int(a, b);
      for (let tries = 0; tries < 12 && avoid.includes(r); tries++) r = from + int(a, b);
      while (avoid.includes(r)) r++; // every roll landed on a place: take the next free row
      return r;
    };
    let r = roll(0, MAP.place.first);
    while (r <= MAP.rows) {
      while (chokes.includes(r) || avoid.includes(r)) r++; // DRAFT (invented): a place that lands on a chokepoint moves up one row
      if (r > MAP.rows) break;
      rows.push(r);
      r = roll(r, MAP.place.gap);
    }
    return rows;
  };
  const studio = place(places.chapel);
  const pub = place(places.waterfront); // the pub never sits on a waterfront row: it rolls that gap again
  const flashback = chokes[int(0, chokes.length - 1)]!;
  // The phone booth sits on a chokepoint too (the person, December 10, 2026): every route walks past it.
  const phone = chokes.find((r) => r !== flashback);

  const rows: Stop[][] = [];
  let bossTurn = 0;
  for (let row = 1; row <= MAP.rows; row++) {
    const stops: Stop[] = [];
    for (const lane of lanesOf(shape, row)) {
      const random = (): StopKind => { const [k, r] = pickWeighted(rng, STOP_WEIGHTS); rng = r; return k; };
      if (lane === 'street') { stops.push(row === flashback ? { row, lane, kind: 'flashback', up: true } : row === phone ? { row, lane, kind: 'phone', up: true } : { row, lane, kind: random(), up: true }); continue; }
      if (lane === 'market' && wide.includes(row)) {
        // the far column: a boss's own place on the first row of each wide stretch (Dec 19: the Choirboy's gym and
        // Mickey Shaw's beat in turn, each used for nothing else), richer stops on the rest
        if (!wide.includes(row - 1)) { stops.push({ row, lane, kind: bossTurn++ % 2 ? 'beat' : 'gym', up: true }); continue; }
        const [k, r] = pickWeighted(rng, FAR_WEIGHTS); rng = r;
        stops.push({ row, lane, kind: k, up: true }); continue;
      }
      if (lane === 'hills' && studio.includes(row)) { stops.push({ row, lane, kind: 'studio', up: true }); continue; }
      if (lane === 'docks' && pub.includes(row)) { stops.push({ row, lane, kind: 'pub', up: true }); continue; }
      const here = PLACES.find((x) => x.lane === lane && places[x.kind].includes(row));
      if (here) { stops.push({ row, lane, kind: here.kind, up: true }); continue; }
      const reserved = RESERVED.find((x) => x.lane === lane && shifted(x.lane, x.rows).includes(row))?.place;
      stops.push({ row, lane, kind: random(), up: false, ...(reserved ? { reserved } : {}) });
    }
    rows.push(stops);
  }
  return [{ rows, split, bridge, chokes, flashback, studio, pub, places, shift, ...(SIMPLE.noSplitBridge ? { wide, narrow } : {}) }, rng];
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
  const far = !!m.wide; // Dec 18: Market street is the far right column, not a split of Downtown
  if (!far && from === 'downtown' && next.includes('market') && !here.includes('market')) own.push('market'); // the split opens
  if (from === 'market' && !next.includes('market')) own.push(far ? 'hills' : next.includes('downtown') ? 'downtown' : 'hills'); // the Market rejoins
  if (from === 'downtown' && !next.includes('downtown')) own.push('docks'); // the bridge: Downtown merges into the Docks
  if (from === 'docks' && next.includes('downtown') && !here.includes('downtown')) own.push('downtown'); // Downtown opens again
  if (!own.length) own.push(next[0]!);
  const pos = (l: Lane): number => next.indexOf(l);
  void LANE_ORDER;
  return Math.min(...own.map((o) => Math.abs(pos(o) - pos(to))));
}

/**
 * The guided first night (loop 1 only): every stop on row 1 is a face-up street fight, and row 2 narrows to
 * one street with Moreau's photo studio on it (he is in from 10:00 pm to 1:00 am), so the walk is a fight, then
 * an interrogation. Changes the map in place and uses no randomness, so the rest of the night rolls the same.
 */
export function guideFirstNight(m: NightMap): NightMap {
  m.rows[0] = (m.rows[0] ?? []).map((s) => ({ row: 1, lane: s.lane, kind: 'fight', up: true }));
  m.rows[1] = [{ row: 2, lane: 'street', kind: 'studio', up: true }];
  if (!m.chokes.includes(2)) m.chokes = [2, ...m.chokes];
  m.studio = [2, ...m.studio.filter((r) => r > 2)];
  m.pub = m.pub.filter((r) => r > 2);
  for (const k of Object.keys(m.places) as (keyof NightMap['places'])[]) m.places[k] = m.places[k].filter((r) => r > 2);
  return m;
}

/** Loops 1 and 2: the Flashback sits on the first chokepoint (rows 3-8), so every route walks past it early
 *  (round 3 playtest: "loop 3 and still no flashbacks"). It trades rows with whatever was there (the phone booth). */
export function earlyFlashback(m: NightMap): NightMap {
  const first = [...m.chokes].sort((x, y) => x - y).find((r) => stopAt(m, r, 'street') && stopAt(m, r, 'street')!.kind !== 'studio');
  if (first === undefined || first === m.flashback) return m;
  const a = stopAt(m, first, 'street'), b = stopAt(m, m.flashback, 'street');
  if (!a || !b) return m;
  [a.kind, b.kind] = [b.kind, a.kind];
  a.up = b.up = true;
  m.flashback = first;
  return m;
}

/** Simplify #22 and part 5 (Kessler): the diner's pins become pawn shops, the quiet booth's go to the chapel or the
 *  darkroom (its Heat drop moved to the phone booth), and before loop 2 the evidence room's pins are a pawn shop or a chapel. */
export function mergeStops(m: NightMap, merged: boolean, evidenceOpen: boolean): NightMap {
  for (const row of m.rows) for (const s of row) {
    if (merged && s.kind === 'diner') s.kind = 'pawn';
    else if (merged && s.kind === 'booth') s.kind = s.row % 2 ? 'chapel' : 'darkroom';
    else if (!evidenceOpen && s.kind === 'evidence') s.kind = s.row % 2 ? 'chapel' : 'pawn';
  }
  return m;
}

/** Dec 19: no Mickey Shaw on his beat (loop 1, or a hero without the ladder): his places are the Choirboy's gym. */
export function noBeat(m: NightMap): NightMap {
  for (const row of m.rows) for (const s of row) if (s.kind === 'beat') s.kind = 'gym';
  return m;
}

/** Dec 18: a night with no Flashback (Kessler's odd loops): its chokepoint becomes a street fight, face-up. */
export function noFlashback(m: NightMap): NightMap {
  const s = stopAt(m, m.flashback, 'street');
  if (s && s.kind === 'flashback') { s.kind = 'fight'; s.up = true; }
  m.flashback = -1;
  return m;
}

/** Dec 22: random events take a share of the ordinary face-down stops, face-up as a question mark pin. */
export function placeEvents(m: NightMap, rng0: Rng, share: number, fromRow: number): NightMap {
  let rng = rng0;
  for (const row of m.rows) for (const s of row) {
    if (s.up || s.row < fromRow || s.reserved) continue;
    const [f, r] = nextFloat(rng); rng = r;
    if (f < share) { s.kind = 'event'; s.up = true; }
  }
  return m;
}
