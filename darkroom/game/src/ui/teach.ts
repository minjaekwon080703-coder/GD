// The gimmick dictionary in fights (Dec 18, 2026): the first time a fight word comes up, Kessler or the cat says what
// it means, on the murmur tutorial's scrap. Kessler's game only (the talking cat is on), once per save (run.taught),
// at most one a fight, and never over the coach, a card being picked, or an animation. Lines in data/teach.ts.
import { TEACH_FIGHT } from '../data/teach';
import type { TeachLine } from '../data/teach';
import { FIGHT } from '../data/tuning';
import { CLUE_MEM } from '../data/replay';
import { resolveInst } from '../engine/cards';
import { keywordsOf } from '../engine/cards';
import type { Fight } from '../engine/types';
import { scrapWait, wordHtml } from './tutor';

const clueIds = new Set(Object.values(CLUE_MEM));
const kw = (f: Fight, k: string): boolean => f.hand.some((c) => keywordsOf(c).includes(k));
const live = (f: Fight) => f.enemies.filter((e) => !e.gone);

/** Is this fight word's moment on screen right now? */
function due(f: Fight, key: string): boolean {
  const foes = live(f);
  switch (key) {
    case 'd-steady': return foes.some((e) => e.steadied !== undefined);
    case 'd-accusation': return f.hand.some((c) => clueIds.has(c.id));
    case 'd-oldself': return foes.some((e) => e.def.startsWith('old-self'));
    case 'd-shaw': return foes.some((e) => e.def === 'shaw');
    case 'd-coyle': return foes.some((e) => e.def === 'coyle');
    case 'd-choirboy': return foes.some((e) => e.def === 'choirboy');
    case 'd-envelope': return f.hand.some((c) => c.id === 'envelope');
    case 'd-timed': return !!f.timed;
    case 'd-ward': return !!f.ward;
    case 'd-ambushed': return f.ambush;
    case 'd-knockout': return f.kind === 'street' && f.minutesLost >= FIGHT.knockoutAt / 2;
    case 'd-edge': return f.edge > 0 || f.cool > 0 || (!!f.effects && foes.some((e) => e.verse > 0));
    case 'd-rattled': return foes.some((e) => Object.values(e.statuses).some((v) => v > 0)) || !!f.me?.rattled || !!f.me?.off;
    case 'd-guard': return foes.some((e) => !!e.cover);
    case 'd-tricks': return foes.some((e) => !!e.sig);
    case 'd-cracking': return foes.some((e) => !!e.cracking);
    case 'd-wound': return f.hand.some((c) => c.id === 'wound');
    case 'd-regret': return f.hand.some((c) => c.id === 'regret');
    case 'd-dirty': return f.hand.some((c) => !!resolveInst(c).def.dirty);
    case 'd-echo': return f.hand.some((c) => c.id === 'deja-vu') || f.ghosts.length > 0;
    case 'd-sellout': return kw(f, 'Sell out');
    case 'd-fades': return kw(f, 'Fades');
    case 'd-hold': return kw(f, 'Hold') || kw(f, 'Opener');
    case 'd-burn': return f.burned.length > 0;
    case 'd-finisher': return f.hand.some((c) => { const k = resolveInst(c).cost; return typeof k === 'number' && k >= 4; });
    case 'd-drawone': return f.kind === 'street' && f.turn >= 2 && f.nerve >= 1 && !f.dug;
    default: return false;
  }
}

const spoke = new WeakSet<Fight>();
let open: Fight | null = null;
/** After each fight redraw. idle: nothing else is on top (coach, picking, an animation). */
export function teachFight(f: Fight | null, taught: string[] | null, idle: boolean, redraw: () => void): void {
  const host = document.getElementById('teachf');
  if (!f || open !== f || f.outcome) { if (host && open && (open !== f || f?.outcome)) { host.remove(); open = null; } }
  // from the second turn on: the first is the hand being dealt and, in a first fight, the coach
  if (!f || !taught || !f.cat || f.outcome || f.phase !== 'player' || f.turn < 2 || open || spoke.has(f) || !idle) return;
  const w: TeachLine | undefined = TEACH_FIGHT.find((t) => !taught.includes(t.key) && due(f, t.key));
  if (!w) return;
  spoke.add(f); open = f;
  const el = Object.assign(document.createElement('div'), { id: 'teachf', className: 'tutor' });
  el.setAttribute('role', 'dialog');
  (document.getElementById('stage') ?? document.body).appendChild(el);
  scrapWait(el, wordHtml(w), w.line.length, w.who === 'cat' ? 'deep' : 'mid', () => { if (!taught.includes(w.key)) taught.push(w.key); open = null; redraw(); });
}
