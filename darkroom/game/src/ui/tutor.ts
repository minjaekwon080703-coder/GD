// The murmur tutorial (Dec 13, 2026): the first time each essential comes up, the hero murmurs it big and waits
// for a click. Once per save (run.taught). Lines in data/tutorial.ts; the NOTEBOOK's WHAT I KNOW page lists them.
import { TUTOR, TUTOR_LINE } from '../data/tutorial';
import { SIMPLE, TUTOR_KEPT } from '../data/simplify';
import { LADDER, TONIGHT_FROM } from '../data/rules';
import { LIE_MEMORIES } from '../data/cards';
import { goalOf } from '../engine/pacing';
import type { Night } from '../engine/night';
import { mumble } from './audio';
import { esc } from './util';

const lies = new Set(Object.values(LIE_MEMORIES));
/** Is this essential on screen right now? */
function due(n: Night, key: string): boolean {
  const m = n.mode.m, map = m === 'map', r = n.run;
  switch (key) {
    case 'clock': return map && n.row === 0;
    case 'goal': return map && !!goalOf(r, n.clock, n.slots?.talk).text;
    case 'talk': return n.mode.m === 'stop' && (n.mode.s.who.some((w) => w !== 'nobody') || n.mode.s.moreau);
    case 'heat': return map && n.heat > 0;
    case 'memory': return map && r.memories.some((x) => lies.has(x));
    case 'lead': return map && !!r.leads && Object.keys(r.leads).length > 0;
    case 'loose': return map && !!r.loose?.length;
    case 'crane': return map && n.crane;
    case 'boss': return map && !!n.slots?.bossLost;
    case 'keep': return m === 'over' && !n.ending;
    case 'tonight': return map && r.loop >= TONIGHT_FROM && !!r.tonight;
    default: {
      const step = LADDER.find((l) => `rule-${l.rule.id}` === key);
      return !!step && map && r.loop >= step.loop;
    }
  }
}

let shown = '';
/** The open scrap's key catcher: dropped whenever the scrap goes, so it never keeps eating keys (qf Dec 17: map dead after a loop). */
let catcher: ((e: KeyboardEvent) => void) | null = null;
const dropCatcher = (): void => { if (catcher) window.removeEventListener('keydown', catcher, true); catcher = null; };
/** Called after every redraw of the night. Puts up the next unsaid line, if any; a click saves it and redraws. */
export function tutorCheck(n: Night | null, where: 'night' | 'dawn' | null, redraw: () => void): void {
  const onNight = !!where;
  const host = document.getElementById('tutor');
  if (!n || !onNight || n.ending) { host?.remove(); shown = ''; dropCatcher(); return; }
  const taught = (n.run.taught ??= []);
  if (shown && !taught.includes(shown) && host) return; // still waiting for the click
  dropCatcher();
  // at dawn only the keep-a-card line; everything else waits for the map (not over the 10:00 call)
  const next = TUTOR.find((t) => (!SIMPLE.shortTutor || (TUTOR_KEPT as readonly string[]).includes(t.key)) && !taught.includes(t.key) && (where === 'dawn') === (t.key === 'keep') && due(n, t.key));
  if (!next) { host?.remove(); shown = ''; dropCatcher(); return; }
  shown = next.key;
  const kessler = (n.run.hero ?? 'kessler') === 'kessler';
  const el = host ?? Object.assign(document.createElement('div'), { id: 'tutor' });
  el.className = 'tutor';
  el.setAttribute('role', 'dialog');
  el.innerHTML = `<div class="tutor-scrap"><p>${esc(kessler ? next.line : next.plain)}</p><span>CLICK TO GO ON</span></div>`;
  if (!host) (document.getElementById('stage') ?? document.body).appendChild(el); // inside the stage so it scales with the game
  mumble(next.line.length, 'mid');
  const go = (e: Event): void => {
    e.stopPropagation(); e.preventDefault();
    el.removeEventListener('pointerdown', go, true); dropCatcher();
    if (!taught.includes(next.key)) taught.push(next.key);
    el.remove(); shown = '';
    redraw();
  };
  const key = (e: KeyboardEvent): void => { if (!el.isConnected) { dropCatcher(); return; } if (e.key === 'Enter' || e.key === ' ') go(e); else { e.stopPropagation(); e.preventDefault(); } };
  el.addEventListener('pointerdown', go, true);
  catcher = key; window.addEventListener('keydown', key, true);
}

/** The NOTEBOOK's WHAT I KNOW page: every line said so far, in the order they were said. */
export function knownHtml(n: Night): string {
  const kessler = (n.run.hero ?? 'kessler') === 'kessler';
  const xs = (n.run.taught ?? []).map((k) => TUTOR_LINE[k]).filter((t) => !!t);
  return xs.length ? xs.map((t) => `<div class="l-them"><span>${esc(kessler ? t!.line : t!.plain)}</span></div>`).join('') : '<div class="l-them"><span>Nothing yet.</span></div>';
}
