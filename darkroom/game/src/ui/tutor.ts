// The murmur tutorial (Dec 13, 2026): the first time each essential comes up, the hero murmurs it big and waits
// for a click. Once per save (run.taught). Lines in data/tutorial.ts; the NOTEBOOK's WHAT I KNOW page lists them.
import { benchReady, lifeOn } from '../engine/night';
import { TUTOR, TUTOR_LINE } from '../data/tutorial';
import { SIMPLE, TUTOR_KEPT } from '../data/simplify';
import { LADDER, TONIGHT_FROM } from '../data/rules';
import { LIE_MEMORIES } from '../data/cards';
import { goalOf } from '../engine/pacing';
import { NIGHT } from '../data/night';
import type { Night } from '../engine/night';
import { mumble } from './audio';
import { CAT_CHAPEL, CAT_MATCH, RULE_SAID, TUTOR_SAID, tutorWho } from '../data/cat';
import { catTalks } from '../engine/night';
import { catHtml } from './cat';
import type { CatPose } from './cat';
import { esc } from './util';
import { TEACH_LINE, TEACH_NIGHT } from '../data/teach';
import type { TeachLine } from '../data/teach';
import { CLUE_MEM } from '../data/replay';

const lies = new Set(Object.values(LIE_MEMORIES));
/** Is this essential on screen right now? */
function due(n: Night, key: string): boolean {
  const m = n.mode.m, map = m === 'map', r = n.run;
  switch (key) {
    case 'clock': return map && n.row === 0;
    case 'goal': return map && !!goalOf(r, n.clock, n.slots?.talk).text;
    case 'lens': return map;
    case 'talk': return n.mode.m === 'stop' && (n.mode.s.who.some((w) => w !== 'nobody') || n.mode.s.moreau);
    case 'heat': return map && n.heat > 0;
    case 'memory': return map && r.memories.some((x) => lies.has(x));
    case 'lead': return map && !!r.leads && Object.keys(r.leads).length > 0;
    case 'loose': return map && !!r.loose?.length;
    case 'crane': return map && n.crane;
    case 'boss': return map && !!n.slots?.bossLost;
    case 'keep': return m === 'over' && !n.ending;
    case 'tonight': return map && r.loop >= TONIGHT_FROM && !!r.tonight;
    case 'room-marks': return map && n.row === 0 && lifeOn(r, 'remembers') && !!r.marks?.length;
    case 'room-bench': return map && benchReady(n);
    case 'room-scrap': return map && (r.scraps ?? 0) > 0 && !r.drawer;
    case 'room-door': return map && n.row === 0 && n.catDoor === 'open';
    default: {
      const step = LADDER.find((l) => `rule-${l.rule.id}` === key);
      return !!step && map && r.loop >= step.loop;
    }
  }
}

/** The gimmick dictionary said out loud (Dec 18): is this word's moment on screen right now? (data/teach.ts) */
function teachDue(n: Night, key: string, where: 'night' | 'dawn'): boolean {
  const m = n.mode, r = n.run, map = where === 'night' && m.m === 'map', at = where === 'night' && m.m === 'stop' ? m.s : null;
  const clues = Object.values(CLUE_MEM).filter((id) => r.memories.includes(id)).length;
  const hurt = n.deck.some((c) => c.id === 'wound' || c.id === 'regret');
  switch (key) {
    case 'd-cash': return map && r.loop === 1 && n.row >= 1;
    case 'd-patch': return map && hurt;
    case 'd-chapel': return at?.kind === 'chapel';
    case 'd-blessing': return map && r.loop >= 2 && !!n.boon?.open;
    case 'd-schedules': return map && r.loop >= 2 && n.row >= 1;
    case 'd-caseboard': return map && r.loop >= 2;
    case 'd-clue': return map && clues > 0;
    case 'd-pin': return map && clues >= 3 && r.accused !== 'him';
    case 'd-flashback': return map && !n.flashbackTaken && n.row < n.map.flashback && n.row + 2 >= n.map.flashback;
    case 'd-guilt': return map && r.guilt >= 15;
    case 'd-keepsakes': return map && n.keepsakes.length >= 2;
    case 'd-items': return map && n.items.length > 0;
    case 'd-shelf': return map && n.row === 0 && !!r.unlocked?.length;
    case 'd-matchbook': return map && !!r.matchbooks?.length;
    case 'd-cardgame': return at?.kind === 'pub' && r.loop >= 2;
    case 'd-fuse': return at?.kind === 'darkroom' && r.loop >= 3;
    case 'd-twist': return !!at && r.loop >= 3 && ['pawn', 'darkroom', 'evidence', 'pub'].includes(at.kind);
    case 'd-vivian': return !!at?.who.includes('vivian');
    case 'd-deacon': return !!at?.who.includes('deacon');
    case 'd-nobody': return map && n.clock >= NIGHT.crane && n.clock < NIGHT.crane + 30 && !n.craneSaved;
    case 'd-tail': return !!at?.tail;
    case 'd-precinct': return map && r.accused === 'him';
    case 'd-loop': return map && r.loop === 2;
    case 'd-reward': return where === 'night' && m.m === 'reward';
    case 'd-dawn': return where === 'dawn' && m.m === 'over';
    case 'd-sides': return where === 'dawn' && m.m === 'over' && r.loop >= 3;
    default: return false;
  }
}
/** Map lines from the dictionary are kept to two a night, so the walk isn't all talk (counter, reward and dawn lines aren't counted). */
const TEACH_MAP_CAP = 2;
let teachNight = '', teachCount = 0;
function nextTeach(n: Night, where: 'night' | 'dawn', taught: string[]): TeachLine | null {
  const night = `${n.seed}|${n.run.loop}`;
  if (night !== teachNight) { teachNight = night; teachCount = 0; }
  const onMap = where === 'night' && n.mode.m === 'map';
  if (onMap && teachCount >= TEACH_MAP_CAP) return null;
  return TEACH_NIGHT.find((t) => !taught.includes(t.key) && teachDue(n, t.key, where)) ?? null;
}

// Dec 18 (playtest): the tutorial lines type themselves out, letter by letter. On a first play a click or a key does
// nothing until the line is all there (so it gets read); once a game has reached an ending, the first press shows the
// line whole. Either way the next press goes on.
const PLAYED = 'darkroom.tutorPlayed';
const canSkip = (): boolean => { try { return localStorage.getItem(PLAYED) === '1'; } catch { return false; } };
export const markPlayed = (): void => { try { localStorage.setItem(PLAYED, '1'); } catch { /* private mode */ } };
let typeT = 0;
/** Types the scrap's line in; returns whether it is all there yet, and a way to show it whole. */
function typeIn(el: HTMLElement): { done: () => boolean; finish: () => void } {
  window.clearTimeout(typeT);
  // Dec 19: a scrap can hold several lines (the voice and the cat in one go); they type in one after another
  const ps = [...el.querySelectorAll<HTMLElement>('.tutor-scrap p')].filter((p) => !!p.textContent);
  const go = [...el.querySelectorAll<HTMLElement>('.tutor-scrap > span')].pop() ?? null;
  const fulls = ps.map((p) => p.textContent ?? '');
  let at = 0, n = 0, over = !ps.length;
  const finish = (): void => { window.clearTimeout(typeT); ps.forEach((p, i) => { p.textContent = fulls[i]!; }); over = true; go?.classList.remove('wait'); };
  if (over) return { done: () => true, finish };
  // Dec 22: the whole line is laid out from the start and the letters still to come are only hidden, so the paper
  // is its full size at once: it never grows, and words never jump to the next line as they are typed.
  const parts = ps.map((p, i) => {
    const said = document.createTextNode(''), rest = document.createElement('i'), left = document.createTextNode(fulls[i]!);
    rest.className = 'tutor-rest'; rest.appendChild(left);
    p.replaceChildren(said, rest);
    return { said, left };
  });
  go?.classList.add('wait');
  const tick = (): void => {
    if (!el.isConnected) return;
    const full = fulls[at]!, part = parts[at]!;
    n = Math.min(full.length, n + 1);
    part.said.data = full.slice(0, n); part.left.data = full.slice(n);
    if (n >= full.length) {
      if (at + 1 >= ps.length) { finish(); return; }
      at++; n = 0; typeT = window.setTimeout(tick, 420); return;
    }
    const ch = full[n - 1]!;
    typeT = window.setTimeout(tick, /[.!?]/.test(ch) ? 260 : /[,;:]/.test(ch) ? 120 : 28);
  };
  typeT = window.setTimeout(tick, 250);
  return { done: () => over, finish };
}
/** A press on a scrap that is still typing: shows it whole if allowed. True when the press was used up by the typing. */
function typingEats(t: { done: () => boolean; finish: () => void }): boolean {
  if (t.done()) return false;
  if (canSkip()) t.finish();
  return true;
}

let shown = '';
/** The open scrap's key catcher: dropped whenever the scrap goes, so it never keeps eating keys (qf Dec 17: map dead after a loop). */
let catcher: ((e: KeyboardEvent) => void) | null = null;
const dropCatcher = (): void => { if (catcher) window.removeEventListener('keydown', catcher, true); catcher = null; };
/** Called after every redraw of the night. Puts up the next unsaid line, if any; a click saves it and redraws. */
export function tutorCheck(n: Night | null, where: 'night' | 'dawn' | null, redraw: () => void): void {
  const onNight = !!where;
  const host = document.getElementById('tutor');
  if (n?.ending) markPlayed();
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
  // then the dictionary's words, as they come up (Kessler's game: the cat, the voice or Kessler says each once)
  const word = !next && !said && cat && (where === 'dawn' || n.mode.m !== 'map' || !n.catSay?.length) ? nextTeach(n, where, taught) : null;
  // Dec 19: after one exchange on the map, the rest waits until he walks on (so a loop doesn't open on a pile of scraps)
  if (cat && where === 'night' && n.mode.m === 'map' && quietAt === spotKey(n)) { host?.remove(); shown = ''; dropCatcher(); return; }
  if (cat && where === 'night' && (next || said || word)) { showBatch(n, el0(host), taught, redraw); return; }
  if (word) { showWord(n, word, el0(host), taught, redraw); return; }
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
  const typer = typeIn(el);
  const go = (e: Event): void => {
    e.stopPropagation(); e.preventDefault();
    if (typingEats(typer)) return;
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

function el0(host: HTMLElement | null): HTMLElement {
  const el = host ?? Object.assign(document.createElement('div'), { id: 'tutor' });
  el.className = 'tutor'; el.setAttribute('role', 'dialog');
  if (!host) (document.getElementById('stage') ?? document.body).appendChild(el);
  return el;
}
/** Dec 19 (playtest: "too much at the start of a loop, from the voice and the cat"): on Kessler's night everything that is
 *  due at the same moment (tutorial lines, the cat's own lines, a dictionary word) goes up as ONE exchange: the voice's
 *  lines on one phone slip, the cat's on one black scrap, one click for the lot. At most BATCH_MAX lines at a time. */
const BATCH_MAX = 4;
let quietAt = '';
const spotKey = (n: Night): string => `${n.seed}|${n.run.loop}|${n.row}|${n.clock}`;
interface Said { key: string; who: 'phone' | 'cat' | 'self'; text: string; narr?: boolean; pose?: CatPose | CatPose[]; mark: () => void }
function showBatch(n: Night, el: HTMLElement, taught: string[], redraw: () => void): void {
  const items: Said[] = [];
  const onMap = n.mode.m === 'map';
  for (const t of TUTOR) {
    if (items.length >= BATCH_MAX) break;
    if (taught.includes(t.key) || t.key === 'keep' || !due(n, t.key)) continue;
    const text = TUTOR_SAID[t.key] ?? RULE_SAID[t.key.replace(/^rule-/, '')] ?? t.line;
    items.push({ key: t.key, who: tutorWho(t.key) === 'cat' ? 'cat' : 'phone', text, mark: () => { if (!taught.includes(t.key)) taught.push(t.key); } });
  }
  const says = [...(n.catSay ?? [])];
  for (const said of says) {
    if (items.length >= BATCH_MAX) break;
    const narr = said === CAT_CHAPEL || said === CAT_MATCH;
    const pose: CatPose | CatPose[] = said === CAT_CHAPEL ? 'back' : said === CAT_MATCH ? ['side', 'profile'] : said === n.catTip ? 'beckon' : ['front', 'sit'];
    items.push({ key: `cat:${said}`, who: 'cat', text: said, narr, pose, mark: () => { const i = n.catSay?.indexOf(said) ?? -1; if (i >= 0) n.catSay!.splice(i, 1); } });
  }
  if (items.length < BATCH_MAX) {
    const w = nextTeach(n, 'night', taught);
    if (w) {
      if (onMap) teachCount++;
      items.push({ key: w.key, who: w.who === 'cat' ? 'cat' : w.who === 'phone' ? 'phone' : 'self', text: w.line, mark: () => { if (!taught.includes(w.key)) taught.push(w.key); } });
    }
  }
  if (!items.length) { el.remove(); shown = ''; return; }
  shown = items[0]!.key;
  const go0 = '<span>CLICK TO GO ON</span>';
  const order: Said['who'][] = [];
  for (const it of items) if (!order.includes(it.who)) order.push(it.who);
  const ps = (who: Said['who']): string => items.filter((i) => i.who === who)
    .map((i) => `<p${i.narr ? ' class="narr"' : ''}>${esc(i.narr || who === 'self' ? i.text : `“${i.text}”`)}</p>`).join('');
  const scraps = order.map((who, k) => {
    const end = k === order.length - 1 ? go0 : '';
    if (who === 'cat') { const pose = items.find((i) => i.who === 'cat' && i.pose)?.pose ?? ['sit', 'front']; return `<div class="tutor-scrap catsay">${catHtml('', pose)}${ps(who)}${end}</div>`; }
    if (who === 'phone') return `<div class="tutor-scrap phone"><h4>THE VOICE ON THE LINE</h4>${ps(who)}${end}</div>`;
    return `<div class="tutor-scrap">${ps(who)}${end}</div>`;
  }).join('');
  const len = items.reduce((a, i) => a + i.text.length, 0);
  scrapWait(el, order.length > 1 ? `<div class="tutor-batch">${scraps}</div>` : scraps, len, items[0]!.who === 'phone' ? 'mid' : 'deep', () => {
    for (const it of items) it.mark();
    if (onMap) quietAt = spotKey(n);
    shown = ''; redraw();
  });
}

/** One dictionary line on the scrap of whoever says it: the cat's black scrap, the voice's phone slip, or Kessler's own paper. */
export function wordHtml(w: TeachLine): string {
  const go0 = '<span>CLICK TO GO ON</span>';
  return w.who === 'cat' ? `<div class="tutor-scrap catsay">${catHtml('', ['sit', 'front'])}<p>“${esc(w.line)}”</p>${go0}</div>`
    : w.who === 'phone' ? `<div class="tutor-scrap phone"><h4>THE VOICE ON THE LINE</h4><p>“${esc(w.line)}”</p>${go0}</div>`
      : `<div class="tutor-scrap"><p>${esc(w.line)}</p>${go0}</div>`;
}
/** Put a scrap up and wait for a click (or Enter / Space); the click marks it said and calls done. */
export function scrapWait(el: HTMLElement, html: string, len: number, voice: 'mid' | 'deep', done: () => void): void {
  el.innerHTML = html;
  mumble(len, voice);
  const typer = typeIn(el);
  const go = (e: Event): void => {
    e.stopPropagation(); e.preventDefault();
    if (typingEats(typer)) return;
    el.removeEventListener('pointerdown', go, true); dropCatcher();
    el.remove(); done();
  };
  const key = (e: KeyboardEvent): void => { if (!el.isConnected) { dropCatcher(); return; } if (e.key === 'Enter' || e.key === ' ') go(e); else { e.stopPropagation(); e.preventDefault(); } };
  el.addEventListener('pointerdown', go, true);
  catcher = key; window.addEventListener('keydown', key, true);
}
function showWord(n: Night, w: TeachLine, el: HTMLElement, taught: string[], redraw: () => void): void {
  shown = w.key;
  if (n.mode.m === 'map') teachCount++;
  scrapWait(el, wordHtml(w), w.line.length, w.who === 'phone' ? 'mid' : 'deep', () => { if (!taught.includes(w.key)) taught.push(w.key); shown = ''; redraw(); });
}

/** The NOTEBOOK's WHAT I KNOW page: every line said so far, in the order they were said. */
export function knownHtml(n: Night): string {
  const kessler = (n.run.hero ?? 'kessler') === 'kessler', cat = catTalks(n.run);
  type Line = NonNullable<(typeof TUTOR_LINE)[string]>;
  const text = (t: Line): string => {
    if (!cat) return kessler ? t!.line : t!.plain;
    const said = TUTOR_SAID[t!.key] ?? RULE_SAID[t!.key.replace(/^rule-/, '')] ?? t!.line;
    return `${tutorWho(t!.key) === 'cat' ? 'The cat' : 'The voice'}: “${said}”`;
  };
  const said = (w: TeachLine): string => (w.who === 'cat' ? `The cat: “${w.line}”` : w.who === 'phone' ? `The voice: “${w.line}”` : w.line);
  const all = (n.run.taught ?? []).map((k) => (TUTOR_LINE[k] ? text(TUTOR_LINE[k]) : TEACH_LINE[k] ? said(TEACH_LINE[k]!) : '')).filter((t) => !!t);
  return all.length ? all.map((t) => `<div class="l-them"><span>${esc(t)}</span></div>`).join('') : '<div class="l-them"><span>Nothing yet.</span></div>';
}
