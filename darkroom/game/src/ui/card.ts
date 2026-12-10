// Drawing one card. The game builds the whole frame; only the art window is a picture
// (art/cards/card-<card id>.webp). A card without art shows an empty window.
import { CARDS } from '../data/cards';
import { keywordsOf, resolveInst, typeIn, worksIn } from '../engine/cards';
import { cardCost, faceInst, faceOf, whyNot } from '../engine/fight';
import type { CardInst, CardType, Fight } from '../engine/types';
import { dice, esc, plain } from './util';

declare const __CARD_ART__: string[];
const HAS_ART = new Set(__CARD_ART__);

export interface CardV {
  id: string; uid: number; name: string; cost: string; less: boolean; type: string;
  paper: 'news' | 'file' | 'photo' | 'silver' | 'bone'; mode: 'torn' | 'cut' | 'half';
  tag: string | null; keywords: string[]; textHtml: string; long: boolean;
  dirty: boolean; time: number; borrowed: number; up: boolean; locked: boolean; junk: boolean;
  usable: boolean; playable: boolean; why: string | null; art: string | null;
  /** A darkroom finish (double, solar, fog, ruined), shown as a stamp and a print look. */
  finish: string | null;
  /** Ray Doyle's typed index cards: which side is up, the card stock, and whether it can be turned over. */
  ray?: { face: 'b' | 's'; stock: string; two: boolean; turned: boolean };
}

const FINISH_NAME: Record<string, string> = { double: 'Double-exposed', solar: 'Solarized', fog: 'Fogged', ruined: 'Ruined' };

const TYPE_NAME: Record<CardType, string> = {
  strike: 'Strike', pressure: 'Pressure', 'strike/pressure': 'Strike or Pressure', evidence: 'Evidence',
  calm: 'Calm', echo: 'Echo', habit: 'Habit', memory: 'Memory', wound: 'Wound', doubt: 'Doubt',
};

/** Everything the drawing needs about one copy. With a fight, it also says whether it can be played now. */
export function cardView(c0: CardInst, f: Fight | null): CardV {
  // Ray's two-sided cards draw the side that's up; cost and "can I play it" come from that side too.
  const c = CARDS[c0.id]?.hero === 'ray' ? faceInst(c0) : c0;
  const r = resolveInst(c), def = r.def;
  const junk = def.type === 'wound' || def.type === 'doubt';
  const cost = f ? cardCost(f, c0) : r.cost;
  const why = f ? whyNot(f, c0) : null;
  // "{12|16} damage": an upgraded copy strikes the old number through and stamps the new one beside it.
  const textHtml = esc(def.text).replace(/\{([^|}]*)\|([^}]*)\}/g, (_m, a: string, b: string) => (r.up ? `<s>${a}</s> <b>${b}</b>` : a));
  const debt = r.fx.find((e) => e.k === 'debt');
  const paper = def.paper === 'casefile' ? 'file' : def.paper === 'photo' ? 'photo' : def.paper === 'silver' ? 'silver' : def.paper === 'bone' ? 'bone' : 'news';
  return {
    id: def.id, uid: c.uid, name: def.name, cost: junk ? '' : String(cost), less: typeof cost === 'number' && typeof r.cost === 'number' && cost < r.cost,
    type: TYPE_NAME[f ? typeIn(def, f.kind) : def.type], paper,
    mode: junk ? 'torn' : def.side === 'interrogation' ? 'cut' : def.side === 'both' ? 'half' : 'torn',
    tag: def.tag && def.tag !== 'none' ? def.tag : null, keywords: [...(c.finish ? [FINISH_NAME[c.finish]!] : []), ...keywordsOf(c)], textHtml, long: r.text.length > 78,
    dirty: !!def.dirty, time: def.timeCost ?? 0, borrowed: debt && debt.k === 'debt' ? Number(debt.n) : 0, up: r.up, locked: !!c.locked, junk,
    usable: f ? worksIn(def, f.kind) : true, playable: why === null, why,
    art: HAS_ART.has(def.id) ? `cards/card-${def.id}.webp` : null,
    finish: c.finish ?? null,
    ...(def.hero === 'ray' ? { ray: { face: def.face === 's' ? 's' as const : 'b' as const, stock: def.stock ?? 'white', two: !!CARDS[c0.id]?.twin && !c0.turned, turned: !!c0.turned } } : {}),
  };
}

/** Ray Doyle's card: a typed precinct index card (3x5 stood upright). Badge side typed on the front, street side in
 *  pencil on the back. Rarity is the card stock: white, ruled buff, manila, red-edged; trail cards are on old bone stock. */
function rayCardHtml(v: CardV, seed: number, inHand: boolean): string {
  const ray = v.ray!, back = ray.face === 's';
  const state = v.junk ? '' : !v.usable ? ' nouse' : inHand && !v.playable ? ' cant' : '';
  const r = dice(seed * 11 + 5);
  const where = back ? 'street' : 'badge';
  const tag = v.tag ? `<span class="rc-st${ray.stock === 'red' ? ' red' : ''}">${esc(v.tag.toUpperCase())}</span>` : ray.stock === 'red' ? '<span class="rc-st red">PRIORITY</span>' : '';
  let h = `<div class="cd rc rc-${back ? 'back' : 'front'} rc-${ray.stock}${v.finish ? ` fin-${v.finish}` : ''}${state}" style="--tilt:${(r() * 1.2 - .6).toFixed(2)}deg">` +
    '<div class="rc-pp"></div><div class="rc-lines"></div><div class="rc-rule"></div>' +
    `<div class="rc-b"><div class="rc-head">${v.junk ? '' : `<span class="rc-cost${v.less ? ' less' : ''}">${back ? esc(v.cost) : `[${esc(v.cost)}]`}</span>`}` +
    `<span class="rc-nm">${esc(back ? v.name.toLowerCase() : v.name)}${v.up ? '<em class="cd-plus">[+]</em>' : ''}</span></div>` +
    `<div class="rc-face"><span>${ray.stock === 'trail' ? 'trail' : where}${ray.turned ? ' (turned)' : ''}</span>${tag}</div>` +
    `<div class="rc-ty">${esc(back ? v.type.toLowerCase() : v.type.toUpperCase())}</div>` +
    (v.keywords.length ? `<div class="rc-keys">${v.keywords.map((k) => `<span>${esc(back ? k.toLowerCase() : `[${k.toUpperCase()}]`)}</span>`).join(' ')}</div>` : '') +
    `<div class="rc-tx${v.long ? ' long' : ''}">${v.textHtml}</div></div>` +
    (back ? '<i class="rc-smudge"></i>' : `<div class="rc-file"><span>FORM 7-B</span><span>RD/45</span></div>`) + '<i class="rc-hole"></i>';
  if (inHand && ray.two) h += `<span class="rc-turn" data-act="flip" data-uid="${v.uid}" title="Turn it over">turn</span>`;
  return h + (v.locked ? '<div class="cd-lock">[HELD DOWN]</div>' : '') + '</div>';
}

// Torn edges: street cards are torn all round, interrogation cards are cut straight,
// and cards for both are torn on the left half and cut on the right.
const edgeCache: Record<string, string> = {};
function edge(seed: number, mode: string): string {
  const key = seed + mode;
  if (edgeCache[key]) return edgeCache[key];
  const r = dice(seed), pts: string[] = [];
  const torn = (px: number) => mode === 'torn' || (mode === 'half' && px <= 50);
  for (let i = 0; i <= 20; i++) { const x = i * 5; pts.push(`${x}% ${(torn(x) ? r() * 1.5 : r() * 0.15).toFixed(2)}%`); }
  for (let i = 1; i < 30; i++) pts.push(`${(100 - (mode === 'torn' ? r() * 2.2 : r() * 0.2)).toFixed(2)}% ${(i * 100 / 30).toFixed(2)}%`);
  for (let i = 20; i >= 0; i--) { const x = i * 5; pts.push(`${x}% ${(100 - (torn(x) ? r() * 1.5 : r() * 0.15)).toFixed(2)}%`); }
  for (let i = 29; i >= 1; i--) pts.push(`${(mode === 'cut' ? r() * 0.2 : r() * 2.2).toFixed(2)}% ${(i * 100 / 30).toFixed(2)}%`);
  return (edgeCache[key] = `polygon(${pts.join(',')})`);
}

const PAPER_IMG = { news: 'game/cards/paper-newsprint.webp', file: 'game/cards/paper-casefile.webp', photo: 'game/cards/paper-photo.webp', silver: 'game/cards/paper-photo.webp', bone: 'game/cards/paper-casefile.webp' };

/** The card is always built 200 x 300 and shrunk where it is shown smaller. */
export function cardHtml(v: CardV, seed: number, inHand: boolean): string {
  if (v.ray) return rayCardHtml(v, seed, inHand);
  const state = v.junk ? '' : !v.usable ? ' nouse' : inHand && !v.playable ? ' cant' : '';
  const name = plain(v.name);
  const r = dice(seed * 7 + 3);
  const framed = v.paper === 'file' || v.paper === 'bone';
  let h = `<div class="cd cd-${v.mode} cd-${v.paper === 'silver' ? 'photo cd-silver' : v.paper === 'bone' ? 'file cd-bone' : v.paper}${v.junk ? ' cd-wound' : ''}${v.finish ? ` fin-${v.finish}` : ''}${state}">` +
    `<div class="cd-edge" style="clip-path:${edge(seed, v.mode)}"></div>` +
    `<div class="cd-in" style="clip-path:${edge(seed + 500, v.mode)}">` +
    (v.paper === 'photo' || v.paper === 'silver' ? '<div class="cd-rim"></div>' : '') +
    `<img class="cd-paper" src="${PAPER_IMG[v.paper]}" alt="">` +
    '<div class="cd-body"><div class="cd-head">' +
    (v.junk ? '' : `<span class="cd-cost${v.less ? ' less' : ''}">[${esc(v.cost)}]</span>`) +
    (v.time ? `<span class="cd-clock" title="Costs ${v.time} minutes to play"><b>${v.time}</b></span>` : '') +
    (v.borrowed ? `<span class="cd-clock later" title="Costs ${v.borrowed} minutes next turn"><b>${v.borrowed}</b></span>` : '') +
    `<span class="cd-name${name.length <= 8 ? ' n-s' : name.length > 11 ? ' n-l' : ''}">${esc(name)}${v.up ? '<em class="cd-plus">[+]</em>' : ''}</span></div>`;

  let pic = v.art ? `<img class="ph" src="${v.art}" alt="">` : v.junk ? '' : `<span class="cd-noart">${esc(name)}</span>`;
  // Double-exposed: a second positive, offset, over the first (never a negative).
  if (v.finish === 'double' && v.art) pic += `<img class="ph ph2" src="${v.art}" alt="">`;
  if (v.finish === 'fog') pic += '<span class="cd-fog"></span>';
  if (v.tag) pic += `<span class="cd-clue">[${esc(v.tag.toUpperCase())}]</span>`;
  h += `<div class="cd-win"${framed ? ` style="transform:rotate(${(r() * 3 - 1.5).toFixed(1)}deg)"` : ''}>` +
    (framed ? '<div class="cd-print"></div>' : '') + `<div class="cd-pic">${pic}</div>` + (framed ? '<div class="cd-tape"></div>' : '') + '</div>';

  if (!v.junk) h += `<div class="cd-type"><span>${esc(v.type)}</span></div>`;
  if (v.keywords.length) h += `<div class="cd-keys">${v.keywords.map((k) => `<span>[${esc(k.toUpperCase())}]</span>`).join('')}</div>`;
  h += `<div class="cd-text${v.long ? ' long' : ''}">${v.textHtml}</div></div>`;
  if (v.paper === 'file') h += '<div class="cd-form"><span>FILE NO ____</span><span>DATE ______</span></div>';
  if (v.paper === 'silver') h += '<div class="cd-blind"></div>';
  if (v.dirty) h += '<img class="cd-stain" src="game/cards/dirty-low.webp" alt="">';
  if (v.junk) {
    for (const p of [[118, 52, 22, 13, 24], [26, 176, 15, 10, -31], [140, 188, 12, 8, 12], [86, 30, 9, 6, -8], [150, 244, 17, 9, 40]]) {
      h += `<div class="cd-scr" style="left:${p[0]}px;top:${p[1]}px;width:${p[2]}px;height:${p[3]}px;transform:rotate(${p[4]}deg)"></div>`;
    }
  }
  return h + '</div>' + (v.locked ? '<div class="cd-lock">[HELD DOWN]</div>' : '') + '</div>';
}

/** A card that isn't in a hand (pile lists, the deck builder). */
export const looseCardHtml = (id: string, seed: number, up = false, f: Fight | null = null, finish?: CardInst['finish']): string =>
  cardHtml(cardView({ uid: 0, id, ...(up && CARDS[id]?.canUpgrade !== false ? { up: true } : {}), ...(finish ? { finish } : {}) }, f), seed, false);
