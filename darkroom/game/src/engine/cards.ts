// Reading card data: what a copy of a card costs, does and says, upgraded or not.

import { CARDS } from '../data/cards';
import type { CardDef, CardInst, CardType, Effect, FightKind, Keywords, N } from './types';

export interface Resolved {
  def: CardDef;
  up: boolean;
  cost: number | 'X';
  fx: Effect[];
  kw: Keywords;
  text: string;
}

const pick = (n: N, up: boolean): number => (typeof n === 'number' ? n : n[up ? 1 : 0]);

/** Replace every [normal, upgraded] pair inside the effects with the number that applies. */
function fix(fx: Effect[], up: boolean): Effect[] {
  const walk = (v: unknown): unknown => {
    if (Array.isArray(v)) {
      if (v.length === 2 && typeof v[0] === 'number' && typeof v[1] === 'number') return v[up ? 1 : 0];
      return v.map(walk);
    }
    if (v && typeof v === 'object') {
      const out: Record<string, unknown> = {};
      // "costs" on echoCosts is a real list of numbers, not a pair: leave it alone.
      for (const [k, x] of Object.entries(v)) out[k] = k === 'costs' ? x : walk(x);
      return out;
    }
    return v;
  };
  return fx.map((e) => walk(e) as Effect);
}

const cache = new Map<string, Resolved>();

export function resolve(id: string, up = false): Resolved {
  const key = `${id}|${up ? 1 : 0}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const def = CARDS[id];
  if (!def) throw new Error(`Unknown card "${id}"`);
  const upgraded = up && def.canUpgrade !== false;
  const out: Resolved = {
    def,
    up: upgraded,
    cost: def.cost === 'X' ? 'X' : pick(def.cost, upgraded),
    fx: fix(upgraded && def.up?.fx ? def.up.fx : def.fx, upgraded),
    kw: { ...def.kw, ...(upgraded ? def.up?.kw : undefined) },
    text: def.text.replace(/\{([^|}]*)\|([^}]*)\}/g, (_m, a: string, b: string) => (upgraded ? b : a)),
  };
  cache.set(key, out);
  return out;
}

export const resolveInst = (c: CardInst): Resolved => resolve(c.id, !!c.up);

/** A "Strike or Pressure" card is a Strike in street fights and Pressure in interrogations. */
export function typeIn(def: CardDef, kind: FightKind): CardType {
  return def.type === 'strike/pressure' ? (kind === 'street' ? 'strike' : 'pressure') : def.type;
}

/** Does the card work in this kind of fight at all? (Wounds and Doubts never do.) */
export function worksIn(def: CardDef, kind: FightKind): boolean {
  if (def.type === 'wound' || def.type === 'doubt') return false;
  return def.side === 'both' || def.side === kind;
}

/** The keyword stamps on a copy, in printing order. */
export function keywordsOf(c: CardInst): string[] {
  const kw = resolveInst(c).kw;
  const out: string[] = [];
  if (kw.opener) out.push('Opener');
  if (kw.hold) out.push('Hold');
  if (kw.fades || c.fades || c.finish === 'fog') out.push('Fades');
  if (kw.burn) out.push('Burn');
  if (kw.sellOut) out.unshift('Sell out');
  return out;
}
