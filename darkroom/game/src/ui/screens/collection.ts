// COLLECTION (title menu, Dec 22, 2026; MJ: "a collection in the main page, with the cards, exhibits, ... shown"):
// every card, exhibit, keepsake, person and event in the game. What you have come across is a finished print; the rest is
// paper that hasn't been developed yet. Pick one and it is shown large at the right, with its words.
import { CARDS } from '../../data/cards';
import { ENEMIES } from '../../data/enemies';
import { EVENT } from '../../data/events';
import { addFound, cardTwin, FOUND_KINDS, foundCount, noFound, seenIn, shelves, type Found, type FoundKind } from '../../data/found';
import { ITEM, KEEPSAKE, STOP_NAME } from '../../data/night';
import { RELIC } from '../../data/relics';
import { KESSLER_ONLY } from '../../edition';
import type { Night } from '../../engine/night';
import type { Enemy, Hero } from '../../engine/types';
import { rigOf } from '../art';
import { looseCardHtml, setCardHero } from '../card';
import { EXHIBIT_ART } from '../exhibits';
import { allSaves, loadNight } from '../save';
import { esc, label } from '../util';
import { KEEP_ART } from './reward';
import { ITEM_ART, STAND_ART } from './stops';

// ------------------------------------------------------------ what has been found, kept in the browser
const KEY = 'darkroom-collection';
let have: Found | null = null;
function found(): Found {
  if (have) return have;
  have = noFound();
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (raw && typeof raw === 'object') for (const k of FOUND_KINDS) if (Array.isArray(raw[k])) have[k] = raw[k].filter((x: unknown) => typeof x === 'string');
  } catch { /* no storage: it still fills up for this visit */ }
  // games saved before there was a collection count too
  let more = false;
  for (const s of allSaves()) { const l = loadNight(s.slot); if (l) more = addFound(have, seenIn(l.night)) || more; }
  if (more) keep();
  return have;
}
function keep(): void { try { window.localStorage.setItem(KEY, JSON.stringify(have)); } catch { /* fine */ } }
let last: Night | null = null;
/** Called on every redraw; looks only when the night has moved on. */
export function noteFound(n: Night | null): void {
  if (!n || n === last) return;
  last = n;
  if (addFound(found(), seenIn(n))) keep();
}

// ------------------------------------------------------------ the screen
const at = { tab: 'cards' as FoundKind, hero: 'kessler' as Hero, id: '', up: false, over: false };
/** Opened from the title: back to the first page. */
export function openCollection(): void { Object.assign(at, { tab: 'cards', hero: 'kessler', id: '', up: false, over: false }); }
export function collectionAct(what: string, v: string): void {
  if (what === 'tab') Object.assign(at, { tab: v, id: '', up: false, over: false });
  else if (what === 'hero') Object.assign(at, { hero: v, id: '', up: false, over: false });
  else if (what === 'up') at.up = !at.up;
  else if (what === 'over') at.over = !at.over;
  else Object.assign(at, { id: v, up: false, over: false });
}

const TAB: Record<FoundKind, string> = { cards: 'CARDS', exhibits: 'EXHIBITS', keepsakes: 'KEEPSAKES', people: 'PEOPLE', events: 'EVENTS' };
const HEROES: [Hero, string][] = [['kessler', 'KESSLER'], ['ray', 'DOYLE'], ['nora', 'MALONE'], ['john', 'DOE'], ['pruitt', 'PRUITT']];
/** Typed names keep their apostrophes (the stamp letters have none, so headings go through label()). */
const typed = (s: string): string => esc(s.toUpperCase());
const nameOf = (k: FoundKind, id: string): string => (k === 'cards' ? CARDS[id]?.name : k === 'exhibits' ? RELIC[id]?.name : k === 'keepsakes' ? KEEPSAKE[id]?.name ?? ITEM[id]?.name : k === 'people' ? ENEMIES[id]?.name : EVENT[id]?.name) ?? id;
const thing = (k: FoundKind, id: string): string => (k === 'exhibits' ? EXHIBIT_ART[id] : KEEP_ART[id] ?? (ITEM_ART[id] ?? STAND_ART[id] ?? (id === 'deacons-envelope' ? STAND_ART.notepaper : undefined))?.src) ?? '';
const seedOf = (id: string): number => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);

/** A person's own puppet, standing still, framed like a photograph. */
function facePic(id: string): string {
  const e = ENEMIES[id]!, r = rigOf({ def: id, puppet: e.puppet, key: 0 } as Enemy);
  return `<span class="col-face" data-id="${esc(id)}" data-sat="${e.pool === 'composure' ? 1 : ''}"><span class="opp ${r.rig}">${r.opp}</span></span>`;
}

function tileHtml(k: FoundKind, id: string, got: boolean, i: number): string {
  const name = nameOf(k, id), on = at.id === id ? ' on' : '';
  const inner = k === 'cards' ? (got ? `<span class="bcard" style="--s:.62">${looseCardHtml(id, seedOf(id))}</span>` : '')
    : k === 'people' ? facePic(id)
    : k === 'events' ? `<img src="game/events/${id}.webp" alt="" loading="lazy">`
    : thing(k, id) ? `<img src="${thing(k, id)}" alt="">` : '';
  return `<button class="col-it k-${k}${got ? '' : ' blank'}${on}" data-act="col" data-what="id" data-v="${esc(id)}" aria-label="${got ? esc(name) : 'Not found yet'}" style="rotate:${[-0.7, 0.5, -0.3, 0.8, -0.5][i % 5]}deg">` +
    `${inner}${k === 'cards' ? '' : `<b>${got ? typed(name) : 'NOT FOUND'}</b>`}</button>`;
}

const WHERE: Record<FoundKind, string> = {
  cards: 'It will develop once it has been offered to you or been in your deck.', exhibits: 'It will develop once you have had it in front of you.',
  keepsakes: 'It will develop once you have carried it or seen it for sale.', people: 'You two have not crossed paths yet.', events: 'It has not happened to you yet.',
};
function detailHtml(k: FoundKind, id: string, got: boolean): string {
  if (!id) return '<p class="col-hint">Pick one to see it up close.</p>';
  if (!got) return `<div class="col-dark"></div><h4>NOT FOUND YET</h4><p>${WHERE[k]}</p>`;
  const h = `<h4>${label(nameOf(k, id))}</h4>`;
  if (k === 'cards') {
    const c = CARDS[id]!, can = c.canUpgrade !== false && c.type !== 'wound' && c.type !== 'doubt' && c.type !== 'memory', twin = cardTwin(id);
    return `<div class="col-card"><span class="bcard" style="--s:${twin ? 1.4 : 1.5}">${looseCardHtml(twin && at.over ? twin : id, seedOf(id), at.up && can)}</span></div><div class="col-btns">` +
      (can ? `<button class="pbtn" data-act="col" data-what="up" data-v="">${at.up ? 'NOT UPGRADED' : 'UPGRADED'}</button>` : '') +
      (twin ? '<button class="pbtn" data-act="col" data-what="over" data-v="">TURN IT OVER</button>' : '') + '</div>';
  }
  if (k === 'exhibits') { const r = RELIC[id]!; return `<img class="col-big" src="${thing(k, id)}" alt="">${h}<p>${esc(r.text)}</p>${r.catch ? `<p class="catch">${esc(r.catch)}</p>` : ''}`; }
  if (k === 'keepsakes') {
    const kp = KEEPSAKE[id], it = ITEM[id], src = thing(k, id);
    return `${src ? `<img class="col-big" src="${src}" alt="">` : ''}${h}<p>${esc(kp?.text ?? it?.text ?? '')}</p>${it ? `<p class="fine">$${it.price} at ${esc(STOP_NAME[it.at])}.</p>` : ''}`;
  }
  if (k === 'people') {
    const e = ENEMIES[id]!, names = [...new Set(e.moves.map((m) => m.name))];
    return `<div class="col-print">${facePic(id)}</div>${h}<p class="fine">${e.pool === 'grit' ? 'GRIT' : 'COMPOSURE'} ${e.hp[0]}${e.hp[1] !== e.hp[0] ? ` early, ${e.hp[1]} after 1:00` : ''}</p>` +
      `<ul>${e.moves.filter((m, i) => e.moves.findIndex((x) => x.name === m.name) === i).slice(0, names.length).map((m) => `<li><b>${esc(m.name)}</b> ${esc(m.text)}</li>`).join('')}</ul>`;
  }
  const e = EVENT[id]!;
  return `<div class="col-print wide"><img src="game/events/${id}.webp" alt=""></div>${h}<p>${esc(e.text)}</p>`;
}

/** `others`: the other four heroes' pages are open (after Kessler's first ending; never in the Kessler-only game). */
export function collectionHtml(others: boolean): string {
  const f = found(), k = at.tab;
  if (!others) at.hero = 'kessler';
  const byHero = others && (k === 'cards' || k === 'keepsakes');
  const hero: Hero = byHero ? at.hero : 'kessler';
  setCardHero(hero);
  const list = shelves(k, hero, KESSLER_ONLY || !others), got = new Set(f[k]), [n, of] = foundCount(list, f[k]);
  const btn = (what: string, v: string, word: string, on: boolean): string => `<button class="pbtn${on ? ' on' : ''}" data-act="col" data-what="${what}" data-v="${v}" aria-pressed="${on}">${word}</button>`;
  return '<div class="shade col-scr">' +
    `<h3>COLLECTION</h3><nav class="col-tabs">${FOUND_KINDS.map((t) => btn('tab', t, TAB[t], t === k)).join('')}</nav>` +
    `<div class="col-sub"><span class="col-n">${n} OF ${of} FOUND</span>${byHero ? HEROES.map(([h, w]) => btn('hero', h, w, h === hero)).join('') : ''}</div>` +
    `<div class="col-list" data-page="${k}-${hero}">${list.map((s) => `<h5>${s.title} <i>${foundCount([s], f[k]).join(' OF ')}</i></h5><div class="col-grid g-${k}">${s.ids.map((id, i) => tileHtml(k, id, got.has(id), i)).join('')}</div>`).join('')}</div>` +
    `<aside class="col-side">${detailHtml(k, at.id, got.has(at.id))}</aside>` +
    '<button class="pbtn col-close" data-act="close">BACK</button></div>';
}

/** Where each puppet's head is on its stage, measured the first time he is drawn. */
const HEAD: Record<string, { x: number; y: number }> = {};
/** Moves every puppet behind its window so the head and shoulders fill the photograph. Called after the screen is drawn. */
export function framePeople(root: HTMLElement): void {
  const faces = [...root.querySelectorAll<HTMLElement>('.col-face')];
  if (!faces.length) return;
  const zoom = (root.getBoundingClientRect().width || 1280) / 1280;
  for (const el of faces) {
    const id = el.dataset.id!, opp = el.firstElementChild as HTMLElement;
    if (HEAD[id]) continue;
    const o = opp.getBoundingClientRect(), mid = (r: DOMRect): number => (r.left + r.right) / 2;
    const parts = [...opp.querySelectorAll('*')].filter((e) => !e.childElementCount).map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > 4 && r.height > 4 && r.width < 420 * zoom && r.height < 420 * zoom);
    const head = parts.filter(({ e }) => e.closest('[class*="-head"]')), use = head.length ? head : parts;
    if (!use.length) continue;
    const big = use.reduce((a, b) => (b.r.width * b.r.height > a.r.width * a.r.height ? b : a));
    HEAD[id] = { x: (mid(big.r) - o.left) / zoom, y: (Math.min(...use.map(({ r }) => r.top)) - o.top) / zoom };
  }
  for (const el of faces) {
    const h = HEAD[el.dataset.id!];
    if (!h) continue;
    const w = el.clientWidth, s = el.clientHeight / (el.dataset.sat ? 250 : 190);
    (el.firstElementChild as HTMLElement).style.transform = `scale(${s.toFixed(3)}) translate(${(w / 2 / s - h.x).toFixed(1)}px, ${(12 - h.y).toFixed(1)}px)`;
  }
}
