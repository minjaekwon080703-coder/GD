import type { Lane, StopKind } from '../src/data/night';
import { lanesOf, stopAt } from '../src/engine/map';
import { newNight, newRun, stepNight, type Night, type NightAction } from '../src/engine/night';

export const SET = { nerve: 3, draw: 5 };
/** A fresh night with empty pockets, so the tests can count cash from $0. */
export const night = (seed = 'test'): Night => ({ ...newNight(newRun(), seed, SET), cash: 0 });
export const go = (n: Night, a: NightAction): Night => { const s = stepNight(n, a); if (s.error) throw new Error(s.error); return s.state; };
export const bad = (n: Night, a: NightAction): string => stepNight(n, a).error ?? '';
/** Put any stop on the next row of a lane and walk onto it. */
export function visit(n: Night, kind: StopKind, lane: Lane = 'docks', edit?: (n: Night) => void): Night {
  const c = structuredClone(n);
  const row = c.row + 1;
  const use = lanesOf(c.map, row).includes(lane) ? lane : lanesOf(c.map, row)[0]!;
  stopAt(c.map, row, use)!.kind = kind;
  c.lane = c.row === 0 ? null : use; // stand in that lane, so the walk is a short one
  edit?.(c);
  return go(c, { t: 'walk', lane: use });
}
/** Win the fight you are in on the next card. */
export function win(n: Night): Night {
  const c = structuredClone(n);
  const f = c.fight!;
  for (const e of f.enemies) e.hp = 1;
  f.enemies.slice(1).forEach((e) => (e.gone = 'beaten'));
  const jab = [...f.hand, ...f.draw, ...f.discard].find((x) => x.id === (f.kind === 'street' ? 'jab' : 'lean-in'))!;
  f.hand = [jab, ...f.hand.filter((x) => x !== jab)]; f.draw = f.draw.filter((x) => x !== jab); f.discard = f.discard.filter((x) => x !== jab);
  delete jab.locked;
  f.nerve = 3;
  return go(go(c, { t: 'fight', a: { t: 'play', uid: jab.uid } }), { t: 'endFight' });
}
/** Lose the fight you are in: knocked out. */
export function lose(n: Night): Night {
  const c = structuredClone(n);
  c.fight!.minutesLost = 59;
  for (const e of c.fight!.enemies) { e.queue = [e.moves.find((m) => m.fx.some((x) => x.k === 'hit' || x.k === 'stall'))!.id]; e.cancelled = false; }
  let s = go(c, { t: 'fight', a: { t: 'end' } });
  for (let i = 0; i < 20 && !s.fight!.outcome; i++) { s.fight!.minutesLost = 59; s = go(s, { t: 'fight', a: { t: 'end' } }); }
  return go(s, { t: 'endFight' });
}

