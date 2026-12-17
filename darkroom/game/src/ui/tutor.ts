// The murmur tutorial (Dec 13, 2026): the first time each essential comes up, the hero murmurs it big and waits
// for a click. Once per save (run.taught). Lines in data/tutorial.ts; the NOTEBOOK's WHAT I KNOW page lists them.
import { TUTOR, TUTOR_LINE } from '../data/tutorial';
import { SIMPLE, TUTOR_KEPT } from '../data/simplify';
import { LADDER, TONIGHT_FROM } from '../data/rules';
import { LIE_MEMORIES } from '../data/cards';
import { goalOf } from '../engine/pacing';
import type { Night } from '../engine/night';
import { mumble } from './audio';
import { CAT_CHAPEL, CAT_MATCH, RULE_SAID, TUTOR_SAID, tutorWho } from '../data/cat';
import { catTalks } from '../engine/night';
import { catHtml } from './cat';
import type { CatPose } from './cat';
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
  if (shown && !taught.includes(shown) && host && (!shown.startsWith('cat:') || n.catSay?.[0] === shown.slice(4))) return; // still waiting for the click
  dropCatcher();
  // at dawn only the keep-a-card line; everything else waits for the map (not over the 10:00 call)
  // Kessler (Dec 17): the phone and the black cat split the lines between them, and every line is said (none cut).
  const cat = catTalks(n.run);
  const next = TUTOR.find((t) => (cat || !SIMPLE.shortTutor || (TUTOR_KEPT as readonly string[]).includes(t.key)) && !taught.includes(t.key) && (where === 'dawn') === (t.key === 'keep') && due(n, t.key));
  // after the tutorial lines, the cat's own lines tonight (its tip, its gifts, the chapel step), on the night only
  const said = !next && cat && where === 'night' && n.catSay?.length ? n.catSay[0]! : null;
  if (!next && !said) { host?.remove(); shown = ''; dropCatcher(); return; }
  shown = next ? next.key : `cat:${said}`;
  const kessler = (n.run.hero ?? 'kessler') === 'kessler';
  const el = host ?? Object.assign(document.createElement('div'), { id: 'tutor' });
  el.className = 'tutor';
  el.setAttribute('role', 'dialog');
  const go0 = '<span>CLICK TO GO ON</span>';
  if (next && cat) {
    const text = TUTOR_SAID[next.key] ?? RULE_SAID[next.key.replace(/^rule-/, '')] ?? next.line;
    el.innerHTML = tutorWho(next.key) === 'cat'
      ? `<div class="tutor-scrap catsay">${catHtml('', ['sit', 'front'])}<p>“${esc(text)}”</p>${go0}</div>`
      : `<div class="tutor-scrap phone"><h4>THE VOICE ON THE LINE</h4><p>“${esc(text)}”</p>${go0}</div>`;
  } else if (next) el.innerHTML = `<div class="tutor-scrap"><p>${esc(kessler ? next.line : next.plain)}</p>${go0}</div>`;
  else {
    const narr = said === CAT_CHAPEL || said === CAT_MATCH;
    // its pose fits what it is doing: beckoning with tonight's tip, its back to the chapel, glancing off while the match won't light
    const pose: CatPose | CatPose[] = said === CAT_CHAPEL ? 'back' : said === CAT_MATCH ? ['side', 'profile'] : said === n.catTip ? 'beckon' : ['front', 'sit'];
    el.innerHTML = `<div class="tutor-scrap catsay">${catHtml('', pose)}<p${narr ? ' class="narr"' : ''}>${esc(narr ? said! : `“${said}”`)}</p>${go0}</div>`;
  }
  if (!host) (document.getElementById('stage') ?? document.body).appendChild(el); // inside the stage so it scales with the game
  mumble((next ? next.line : said!).length, next && !(cat && tutorWho(next.key) === 'cat') ? 'mid' : 'deep');
  const go = (e: Event): void => {
    e.stopPropagation(); e.preventDefault();
    el.removeEventListener('pointerdown', go, true); dropCatcher();
    if (next) { if (!taught.includes(next.key)) taught.push(next.key); }
    else if (n.catSay?.[0] === said) n.catSay.shift();
    el.remove(); shown = '';
    redraw();
  };
  const key = (e: KeyboardEvent): void => { if (!el.isConnected) { dropCatcher(); return; } if (e.key === 'Enter' || e.key === ' ') go(e); else { e.stopPropagation(); e.preventDefault(); } };
  el.addEventListener('pointerdown', go, true);
  catcher = key; window.addEventListener('keydown', key, true);
}

/** The NOTEBOOK's WHAT I KNOW page: every line said so far, in the order they were said. */
export function knownHtml(n: Night): string {
  const kessler = (n.run.hero ?? 'kessler') === 'kessler', cat = catTalks(n.run);
  const xs = (n.run.taught ?? []).map((k) => TUTOR_LINE[k]).filter((t) => !!t);
  const text = (t: (typeof xs)[number]): string => {
    if (!cat) return kessler ? t!.line : t!.plain;
    const said = TUTOR_SAID[t!.key] ?? RULE_SAID[t!.key.replace(/^rule-/, '')] ?? t!.line;
    return `${tutorWho(t!.key) === 'cat' ? 'The cat' : 'The voice'}: “${said}”`;
  };
  return xs.length ? xs.map((t) => `<div class="l-them"><span>${esc(text(t))}</span></div>`).join('') : '<div class="l-them"><span>Nothing yet.</span></div>';
}
