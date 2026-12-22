// Turning opponent data into the opponents of one fight: the right moves for the hour
// and the loop, Grit or Composure grown for the loop, and picking each shown move.

import { ENEMIES, type When } from '../data/enemies';
import { MORE, SIGNATURES, TOUGHER } from '../data/effects';
import { FIGHT, grow } from '../data/tuning';
import { nextFloat, type Rng } from './rng';
import type { Enemy, Event, Move } from './types';

export interface Hour { late: boolean; loop: number; /** Kessler's fuller effects are on (data/effects.ts). */ effects?: boolean }

const applies = (w: When | undefined, h: Hour): boolean =>
  !w ||
  ((w.late === undefined || w.late === h.late) &&
    (w.untilLate === undefined || !h.late) &&
    (w.loop === undefined || h.loop >= w.loop) &&
    (w.untilLoop === undefined || h.loop < w.untilLoop));

export function buildEnemy(defId: string, key: number, h: Hour, extraScale = 0): Enemy {
  const def = ENEMIES[defId];
  if (!def) throw new Error(`Unknown enemy "${defId}"`);
  const moves: Move[] = def.moves.filter((m) => applies(m.when, h)).map(({ when: _when, ...m }) => (h.effects ? withMore(defId, harder(m)) : harder(m)));
  const cycle = def.cycle ? def.cycle.filter(([, w]) => applies(w, h)).map(([id]) => id) : null;
  const base = def.hp[h.late ? 1 : 0];
  const hp = grow(base, (def.pool === 'grit' ? FIGHT.gritScale : FIGHT.composureScale) * (1 + (def.noLoop ? 0 : FIGHT.loopScale * (h.loop - 1))) * (1 + extraScale + (h.effects ? TOUGHER[defId] ?? 0 : 0)));
  return {
    key, def: def.id, name: def.name, pool: def.pool, hp, maxHp: hp, moves, cycle, cyclePos: 0,
    queue: [], seen: 1, history: [], used: {},
    statuses: { dazed: 0, winded: 0, sweating: 0, flustered: 0 },
    told: [], traits: (def.traits ?? []).filter(([, w]) => applies(w, h)).map(([t]) => t),
    usualTag: def.usualTag ?? null, crackAt: def.crackAt ?? null,
    windup: false, feint: false, cancelled: false, verse: 0, madeLie: null, lifted: 0, gone: null, puppet: def.puppet,
    ...(h.effects && SIGNATURES[defId] ? { sig: SIGNATURES[defId] } : {}),
  };
}

/** A move with what it also does to Kessler (data/effects.ts). */
function withMore(defId: string, m: Move): Move {
  const x = MORE[defId]?.[m.id];
  return x ? { ...m, fx: [...m.fx, ...x.fx], text: `${m.text}. ${x.text}` } : m;
}

/** A move with its hits and Stalls scaled by FIGHT.hitScale, and its text's minutes to match. */
export function harder(m: Move): Move {
  if ((FIGHT.hitScale as number) === 1) return m;
  const swap = new Map<number, number>();
  const fx = m.fx.map((x) => {
    if (x.k !== 'hit' && x.k !== 'stall') return x;
    const n = Math.round(x.n * FIGHT.hitScale);
    swap.set(x.n, n); swap.set(x.n * 2, n * 2); // the hired muscle's doubled Swing
    return { ...x, n };
  });
  if (!swap.size) return m;
  // Only numbers that read as minutes: "6 minutes", "11 minutes and a Wound", "(18 and a Wound ...", "A Stall: 5 minutes".
  const text = m.text.replace(/\b(\d+)(?= minutes|( and a Wound))/g, (all, d: string) => String(swap.get(Number(d)) ?? all));
  return { ...m, fx, text };
}

export const whenApplies = applies;

export const moveOf = (e: Enemy, id: string): Move => {
  const m = e.moves.find((x) => x.id === id);
  if (!m) throw new Error(`${e.name} has no move "${id}"`);
  return m;
};
export const shownMove = (e: Enemy): Move => moveOf(e, e.queue[0]!);

/** Roll (or read off the cycle) one more coming move. Returns the new random state. */
function pushNext(e: Enemy, rng: Rng, alone: boolean, events: Event[]): Rng {
  if (e.cycle) {
    e.queue.push(e.cycle[e.cyclePos % e.cycle.length]!);
    e.cyclePos++;
    return rng;
  }
  const last = e.history.slice(-2);
  const twice = last.length === 2 && last[0] === last[1] ? last[0] : null;
  let pool = e.moves.filter((m) => (m.odds ?? 0) > 0 && (e.used[m.id] ?? 0) < (m.max ?? Infinity) && (!m.onlyWhenAlone || alone) && !(m.onlyWithOthers && alone));
  // Never the same move three turns running (unless it is all he has).
  if (twice && pool.some((m) => m.id !== twice)) pool = pool.filter((m) => m.id !== twice);
  const total = pool.reduce((s, m) => s + (m.odds ?? 0), 0);
  const [roll, next] = nextFloat(rng);
  let left = roll * total;
  let chosen = pool[pool.length - 1]!;
  for (const m of pool) {
    left -= m.odds ?? 0;
    if (left < 0) { chosen = m; break; }
  }
  events.push({
    t: 'roll', what: `${e.name}'s next move`,
    odds: pool.map((m) => `${m.name} ${(((m.odds ?? 0) / total) * 100).toFixed(1)}%`).join(', '),
    roll, result: chosen.name,
  });
  e.queue.push(chosen.id);
  e.history.push(chosen.id);
  e.used[chosen.id] = (e.used[chosen.id] ?? 0) + 1;
  return next;
}

/** Make sure at least `n` coming moves are rolled. */
export function fillQueue(e: Enemy, n: number, rng: Rng, alone: boolean, events: Event[]): Rng {
  let r = rng;
  while (e.queue.length < n) r = pushNext(e, r, alone, events);
  return r;
}
