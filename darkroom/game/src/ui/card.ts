// Drawing one card. The game builds the whole frame; only the art window is a picture
// (art/cards/card-<card id>.webp). A card without art shows an empty window.
import { FIGHT } from '../data/tuning';
import { CARDS } from '../data/cards';
import { keywordsOf, resolveInst, typeIn, worksIn } from '../engine/cards';
import { cardCost, faceInst, flashes, flashWorth, grownOf, whyNot } from '../engine/fight';
import type { CardDef, CardInst, CardType, Fight } from '../engine/types';
import { dice, esc, plain } from './util';

declare const __CARD_ART__: string[];
import { HERO_ART } from '../data/card-art.gen';
import { stanceOf } from '../data/stances';
import { effectsFor, plainWords } from '../data/simplify';
import { withSymbols } from './symbols';
import type { Hero } from '../engine/types';
import { HERO_FIT } from '../data/card-fit.gen';
import { COMBO_ART } from '../data/combo-art.gen';
/** A hero card's own picture, cut from the shared atlas (art/game/cardart/heroes-a/b.webp), as an inline style; '' if it has none. */
/** Long card text leaves less room under it, so the picture is drawn smaller (measured per card side by tools/card-art-heroes/fit.cjs). */
// Below .62 the picture would be too small to read, so it stays at .62 and goes faint under the words instead.
const fit = (id: string): string => { const k = HERO_FIT[id]; return !k ? '' : k >= .62 ? `;scale:${k}` : ';scale:.62;opacity:.28'; };
function heroArt(hero: string, id: string, kind: string): string {
  const a = HERO_ART[hero], t = a?.tiles[id.replace(/\.(s|d)$/, '')]?.[kind];
  if (!a || !t) return '';
  const k = 2 / 3;
  return `width:${Math.round(t[2] * k)}px;height:${Math.round(t[3] * k)}px;background:url(game/cardart/${a.file}.webp) ${Math.round(-t[0] * k)}px ${Math.round(-t[1] * k)}px/${Math.round(a.w * k)}px ${Math.round(a.h * k)}px no-repeat`;
}
const HAS_ART = new Set(__CARD_ART__);
/** The card pictures as data: URLs (data/card-pics.ts): their own file, fetched at start, long before the first card is dealt. */
let PIC: Record<string, string> = {};
void import('../data/card-pics').then((m) => { PIC = m.CARD_PIC; });
const pic = (id: string): string | null => PIC[id] ?? null;
/** The how-you-sit cards borrow the starting deck's pictures (simplify #14). */
const SIT_ART = { lean: 'lean-in', sit: 'keep-cool', stand: 'matchbook' } as const;
/** Whose stance names the how-you-sit cards show (set by the app when a night is on screen). */
let cardHero: Hero = 'kessler';
export const setCardHero = (h: Hero | undefined): void => { cardHero = h ?? 'kessler'; };

export interface CardV {
  id: string; uid: number; name: string; cost: string; less: boolean; type: string;
  paper: 'news' | 'file' | 'photo' | 'silver' | 'bone'; mode: 'torn' | 'cut' | 'half';
  tag: string | null; keywords: string[]; textHtml: string; long: boolean;
  dirty: boolean; time: number; borrowed: number; /** A Dirty card's price lines (Dec 18), written at the end of its rules text. */ price: string[]; up: boolean; locked: boolean; junk: boolean;
  /** A card that feeds the hero's danger (Nora's Blackmail, Pruitt's Billable, John's Drink, Ray's Word, Kessler's borrowed time): red outline. */
  usable: boolean; playable: boolean; why: string | null; art: string | null;
  /** A darkroom finish (double, solar, fog, ruined), shown as a stamp and a print look. */
  finish: string | null;
  /** Ray Doyle's typed index cards: which side is up, the card stock, and whether it can be turned over. */
  ray?: { face: 'b' | 's'; stock: string; two: boolean; turned: boolean };
  /** Nora Malone's holy cards: the printing (rarity), the family's picture, and the Blackmail price. */
  nora?: { print: string; family: string; blackmail: number | null; entry: boolean };
  /** John Doe's bar napkins: the napkin (rarity), and, when drunk, the sober words smeared under the drunk scrawl. */
  john?: { napkin: string; drunk: boolean; soberName: string; soberText: string; soberType: string };
  /** Harold Pruitt's testimony pages: the paper (rarity), his line step, the Fees column it bills, what an Objection waits for. */
  pruitt?: { brief: string; line: string | null; billable: string | null; objection: string | null };
}

const FINISH_NAME: Record<string, string> = { double: 'Double-exposed: plays twice', solar: 'Solarized', fog: 'Fogged', ruined: 'Ruined' };

const TYPE_NAME: Record<CardType, string> = {
  strike: 'Strike', pressure: 'Pressure', 'strike/pressure': 'Strike or Pressure', evidence: 'Evidence',
  calm: 'Calm', echo: 'Echo', habit: 'Habit', memory: 'Memory', wound: 'Wound', doubt: 'Doubt', objection: 'Objection',
};

/** Everything the drawing needs about one copy. With a fight, it also says whether it can be played now. */
export function cardView(c0: CardInst, f: Fight | null): CardV {
  // Ray's two-sided cards draw the side that's up; cost and "can I play it" come from that side too.
  const hero = CARDS[c0.id]?.hero;
  const c = hero === 'ray' || hero === 'john' ? faceInst(c0) : c0;
  const r = resolveInst(c), def = r.def;
  const junk = def.type === 'wound' || def.type === 'doubt';
  const cost = f ? cardCost(f, c0) : r.cost;
  const why = f ? whyNot(f, c0) : null;
  // Dec 22: Ray's side with no use here is a flash, and says so.
  const flash = !!f && flashes(f, def);
  // "{12|16} damage": an upgraded copy strikes the old number through and stamps the new one beside it.
  const sit = def.sit ? stanceOf(cardHero, def.sit) : null; // simplify #14: the hero's own way to sit, as a card
  const text0 = sit ? `${sit.tip.replace(/^[^:]*:\s*/, '').replace(/^./, (x) => x.toUpperCase())} Lasts the interrogation` : flash ? (f!.kind === 'street' ? `Flash the badge: prevent ${flashWorth(f!)} minutes. It keeps the Chain going` : `A look at the other side: ${flashWorth(f!)} damage. It keeps the Chain going`) : plainWords(def.text);
  // Dec 22: a card that grows says by how much (Sore spot, Needle him, Notches).
  const grown = f ? grownOf(f, c.id, c.uid) : c.grow ?? 0, price = [...dirtyPrice(def), ...(grown ? [`Now +${grown}`] : [])], text1 = negText(price.length ? `${text0}. ${price.join('. ')}` : text0, !!f?.negative);
  const textHtml = esc(text1).replace(/\{([^|}]*)\|([^}]*)\}/g, (_m, a: string, b: string) => (r.up ? `<s>${a}</s> <b>${b}</b>` : a));
  const marked = effectsFor(def.hero) || !def.hero ? withSymbols(textHtml) : textHtml; // Dec 22: Kessler's, John's and Pruitt's cards print the symbol by the word
  const debt = r.fx.find((e) => e.k === 'debt');
  const paper = def.paper === 'casefile' ? 'file' : def.paper === 'photo' ? 'photo' : def.paper === 'silver' ? 'silver' : def.paper === 'bone' ? 'bone' : 'news';
  return {
    id: def.id, uid: c.uid, name: sit ? sit.name.charAt(0) + sit.name.slice(1).toLowerCase() : plainWords(def.name), cost: junk ? '' : String(cost), less: typeof cost === 'number' && typeof r.cost === 'number' && cost < r.cost,
    type: plainWords(negType(flash ? 'Flash' : TYPE_NAME[f ? typeIn(def, f.kind) : def.type], !!f?.negative)), paper,
    mode: junk ? 'torn' : def.side === 'interrogation' ? 'cut' : def.side === 'both' ? 'half' : 'torn',
    tag: !flash && def.tag && def.tag !== 'none' ? def.tag : null, keywords: [...(c.finish ? [FINISH_NAME[c.finish]!] : []), ...keywordsOf(c)], textHtml: marked, long: (sit ? text0 : r.text + (price.length ? '. ' + price.join('. ') : '')).length > 78,
    dirty: !!def.dirty, time: def.dirty ? 0 : def.timeCost ?? 0, price, borrowed: debt && debt.k === 'debt' ? Number(debt.n) : 0, up: r.up, locked: !!c.locked, junk,
    usable: f ? flash || worksIn(def, f.kind) : true, playable: why === null, why,
    art: def.sit ? pic(SIT_ART[def.sit]) : HAS_ART.has(def.id) ? pic(def.id) : COMBO_ART[def.id] ?? null,
    finish: c.finish ?? null,
    ...(def.hero === 'nora' ? { nora: { print: def.print ?? 'sepia', family: def.family, blackmail: def.blackmail ?? null, entry: !!def.kw?.entry } } : {}),
    ...(def.hero === 'john' ? { john: johnBits(c0, def.face === 's') } : {}),
    ...(def.hero === 'pruitt' ? { pruitt: { brief: def.brief ?? 'carbon', line: def.line ?? null, billable: def.billable ?? null, objection: def.objection ?? null } } : {}),
    ...(def.hero === 'ray' ? { ray: { face: def.face === 's' ? 's' as const : 'b' as const, stock: def.stock ?? 'white', two: !!CARDS[c0.id]?.twin && !c0.turned, turned: !!c0.turned } } : {}),
  };
}

/** Dec 19, the fight in negative: the card says what it does there. Damage and prevented minutes trade places, and so
 *  do the Strike and Calm labels ("6 damage" reads "Prevent 6 minutes", and the other way round). */
function negText(t: string, neg: boolean): string {
  if (!neg) return t;
  return t.replace(/(Prevent |prevent |deal )?(\{[^}]*\}|\+?\d+) (damage|minutes)/g, (m, pre: string | undefined, n: string, what: string, at: number) => {
    if (pre === 'deal ' && what === 'damage') return `prevent ${n} minutes`;
    if (pre && pre !== 'deal ' && what === 'minutes') return `${n} damage`;
    if (pre || what !== 'damage') return m;
    const start = at === 0 || /[.;]\s*$/.test(t.slice(0, at));
    return `${start ? 'Prevent' : 'prevent'} ${n} minutes`;
  });
}
const negType = (t: string, neg: boolean): string => (!neg ? t : t === 'Strike' ? 'Calm' : t === 'Calm' ? 'Strike' : t);
/** The sober printing under a drunk napkin (smeared, half legible). */
function johnBits(c0: CardInst, drunk: boolean): NonNullable<CardV['john']> {
  const sober = resolveInst(faceInst(c0, 'b')), d = sober.def;
  return { napkin: d.napkin ?? 'plain', drunk, soberName: d.name, soberText: sober.text, soberType: TYPE_NAME[d.type] };
}
const nmSize = (n: string): string => (n.length > 16 ? ' xl' : n.length > 12 ? ' long' : ''); // the longest names take two lines
/** John Doe's card: a cocktail napkin with the move in pencil (picked A, Dec 11, 2026). The napkin is the rarity:
 *  plain paper, a printed bar napkin (The Anchor), a linen club napkin, a lipstick kiss. While he's drunk the whole
 *  hand reads drunk: the sober words smeared under a wet glass ring, the drunk words scrawled over them. */
function johnCardHtml(v: CardV, seed: number, inHand: boolean): string {
  const j = v.john!, nap = j.napkin === 'start' ? 'plain' : j.napkin;
  const state = v.junk ? '' : !v.usable ? ' nouse' : inHand && !v.playable ? ' cant' : '';
  const r = dice(seed * 17 + 3);
  const ring = j.drunk ? `<img class="jn-ring" src="game/john/ring.webp" alt="" style="left:${Math.round(r() * 30 - 10)}px;top:${Math.round(80 + r() * 50)}px;rotate:${Math.round(r() * 360)}deg">` : '';
  const dd = heroArt('john', v.id, j.drunk ? 'drunk' : 'doodle'), doodle = dd ? `<i class="jn-doodle" style="${dd}${fit(v.id)}"></i>` : '';
  const kiss = nap === 'kiss' ? '<img class="jn-kiss" src="game/john/kiss.webp" alt="">' : '';
  const bar = nap === 'bar' ? '<div class="jn-band">THE ANCHOR</div>' : '';
  const sober = `<div class="jn-sober">${v.junk ? '' : `<span class="jn-cost${v.less ? ' less' : ''}">${esc(v.cost)}</span>`}` +
    `<div class="jn-nm${nmSize(j.drunk ? j.soberName : v.name)}">${esc(j.drunk ? j.soberName : v.name)}${v.up ? '<em class="cd-plus">+</em>' : ''}</div>` +
    `<div class="jn-ty">${esc((j.drunk ? j.soberType : v.type).toLowerCase())}${v.tag ? ` · ${esc(v.tag.toLowerCase())}` : ''}</div>` +
    `<div class="jn-tx${v.long ? ' long' : ''}">${j.drunk ? esc(j.soberText) : v.textHtml}</div></div>`;
  const scrawl = j.drunk ? `<div class="jn-scrawl"><div class="jn-dnm">${esc(v.name.toUpperCase())}${v.up ? '+' : ''}</div><div class="jn-dtx">${v.textHtml}</div></div>` : '';
  const keys = v.keywords.length ? `<div class="jn-keys${j.drunk ? ' d' : ''}">${v.keywords.map((k) => esc(j.drunk ? k.toUpperCase() : k.toLowerCase())).join(' · ')}</div>` : '';
  return `<div class="cd jn jn-${nap}${j.drunk ? ' jn-drunk' : ''}${v.finish ? ` fin-${v.finish}` : ''}${state}" style="--tilt:${(r() * 1.6 - .8).toFixed(2)}deg">` +
    `<div class="jn-pp"></div><i class="jn-crease"></i>${bar}${doodle}${sober}${ring}${scrawl}${keys}${kiss}` +
    (v.locked ? '<div class="cd-lock">[HELD DOWN]</div>' : '') + '</div>';
}

/** Ray Doyle's card: a typed precinct index card (3x5 stood upright). Badge side typed on the front, street side in
 *  pencil on the back. Rarity is the card stock: white, ruled buff, manila, red-edged; trail cards are on old bone stock. */
function rayArt(id: string, back: boolean): string {
  const st0 = heroArt('ray', id, back ? 'pencil' : 'print'), st = st0 && back ? st0 + fit(id) : st0;
  return !st ? '' : back ? `<i class="rc-sketch" style="${st}"></i>` : `<i class="rc-print" style="${st}"></i><i class="rc-clip"></i>`;
}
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
    rayArt(v.id, back) + (back ? '<i class="rc-smudge"></i>' : `<div class="rc-file"><span>FORM 7-B</span><span>RD/45</span></div>`) + '<i class="rc-hole"></i>';
  if (inHand && ray.two) h += `<span class="rc-turn" data-act="flip" data-uid="${v.uid}" title="Turn it over">turn</span>`;
  return h + (v.locked ? '<div class="cd-lock">[HELD DOWN]</div>' : '') + '</div>';
}

/** Nora Malone's card: a holy card (picked Dec 10, 2026). A picture in an arched window, a prayer-card frame, the
 *  card's words set like a prayer. The printing is the rarity: plain sepia, hand-tinted, gilt-edged, die-cut lace.
 *  Each family has its own picture (licensed photos, toned): Entries a pen, Calling in keys, Penance candles,
 *  Deep water the pier, Search a lantern, Plain hands and a rosary. Starters are sepia with the plain picture. */
const NORA_PIC: Record<string, string> = { entries: 'entries', callin: 'callin', penance: 'penance', deep: 'deep', search: 'search' };
function noraCardHtml(v: CardV, seed: number, inHand: boolean): string {
  const nv = v.nora!, pr = nv.print === 'start' ? 'sepia' : nv.print;
  const state = v.junk ? '' : !v.usable ? ' nouse' : inHand && !v.playable ? ' cant' : '';
  const r = dice(seed * 13 + 7);
  // starters take the picture of what they do: a note is an Entry, the funeral notice is Search
  const fam = nv.print === 'start' ? (nv.entry ? 'entries' : v.type.toLowerCase().includes('evidence') ? 'search' : nv.family) : nv.family;
  const pic = `game/nora/v-${NORA_PIC[fam] ?? 'plain'}.webp`;
  const own = heroArt('nora', v.id, 'win');
  const bm = nv.blackmail !== null ? `<span class="hc-bm">BLACKMAIL +${nv.blackmail}</span>` : '';
  return `<div class="cd hc hc-${pr} hc-f-${esc(nv.family)}${v.finish ? ` fin-${v.finish}` : ''}${state}" style="--tilt:${(r() * 1.4 - .7).toFixed(2)}deg">` +
    `<div class="hc-pp"></div><div class="hc-win">${own ? `<i class="hc-own" style="${own}"></i>` : `<img src="${pic}" alt="">`}</div>` +
    (v.junk ? '' : `<span class="hc-cost${v.less ? ' less' : ''}">${esc(v.cost)}</span>`) +
    `<div class="hc-nm">${esc(v.name)}${v.up ? '<em class="cd-plus">+</em>' : ''}</div>` +
    `<div class="hc-ty">${esc(v.type.toLowerCase())}${nv.entry ? ' · entry' : ''}${v.tag ? ` · ${esc(v.tag.toLowerCase())}` : ''}</div>` +
    (v.keywords.length ? `<div class="hc-keys">${v.keywords.filter((k) => k.toLowerCase() !== 'entry').map((k) => `<span>${esc(k)}</span>`).join(' · ')}</div>` : '') +
    `<div class="hc-tx${v.long ? ' long' : ''}">${v.textHtml}</div>${bm}` +
    (v.locked ? '<div class="cd-lock">[HELD DOWN]</div>' : '') + '</div>';
}

/** Harold Pruitt's card: a typed page of testimony (picked A, Dec 11, 2026). The card's name is the Q., its words the A.,
 *  his pencil only in the margin (the cost, a tick, the Fees it bills). The paper is the rarity: carbon on onionskin,
 *  a typed original, a certified copy with an embossed seal, a red-ruled exhibit page. */
const OBJ_WAITS: Record<string, string> = { attack: 'waits for a swing', lie: 'waits for a lie', any: 'waits for anything' };
function pruittArt(id: string, seed: number): string {
  const st = heroArt('pruitt', id, 'exhibit');
  return st ? `<div class="pt-ex" style="${fit(id).slice(1)}"><i style="${st}"></i><b></b><span>EXH. ${String.fromCharCode(65 + (seed % 26))}</span></div>` : '';
}
function pruittCardHtml(v: CardV, seed: number, inHand: boolean): string {
  const p = v.pruitt!, paper = p.brief === 'start' ? 'carbon' : p.brief;
  const state = v.junk ? '' : !v.usable ? ' nouse' : inHand && !v.playable ? ' cant' : '';
  const r = dice(seed * 19 + 11);
  const page = 200 + Math.floor(r() * 1000);
  const dir = [p.line ? p.line.toUpperCase() : v.type.toUpperCase(), ...(p.objection ? [OBJ_WAITS[p.objection]!.toUpperCase()] : []), ...(v.tag ? [v.tag.toUpperCase()] : [])].join(' · ');
  const bill = p.billable ? `<div class="pt-bill">${p.billable === 'both' ? 'Deacon / Friend' : p.billable === 'deacon' ? 'Deacon' : 'Friend'}</div>` : '';
  const nums = Array.from({ length: 13 }, (_x, i) => (i + 1) * 2).join('<br>');
  return `<div class="cd pt pt-${paper}${v.finish ? ` fin-${v.finish}` : ''}${state}" style="--tilt:${(r() * 1.2 - .6).toFixed(2)}deg">` +
    `<div class="pt-pp"></div><i class="pt-marg"></i><i class="pt-red"></i><i class="pt-red2"></i><div class="pt-nums">${nums}</div>` +
    `<div class="pt-pg">ABRAMS · 1946 · ${page}</div>` +
    (v.junk ? '' : `<span class="pt-cost${v.less ? ' less' : ''}">${esc(v.cost)}</span>`) +
    `<div class="pt-body"><div class="pt-q">Q. ${esc(v.name)}${v.up ? '<em class="cd-plus">+</em>' : ''}</div><div class="pt-dir">(${esc(dir)})</div>` +
    (v.keywords.length ? `<div class="pt-keys">${v.keywords.map((k) => esc(k.toUpperCase())).join(' · ')}</div>` : '') +
    `<div class="pt-a${v.long ? ' long' : ''}">A. ${v.textHtml}</div></div>` +
    pruittArt(v.id, seed) + (paper === 'certified' ? '<div class="pt-seal">CERTIFIED<br>COPY</div>' : '') + (paper === 'exhibit' ? `<div class="pt-tag">EXHIBIT ${1 + (seed % 19)}</div>` : '') + bill +
    (v.locked ? '<div class="cd-lock">[HELD DOWN]</div>' : '') + '</div>';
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
  const h = cardHtml0(v, seed, inHand);
  return h;
}
function cardHtml0(v: CardV, seed: number, inHand: boolean): string {
  if (v.ray) return rayCardHtml(v, seed, inHand);
  if (v.nora) return noraCardHtml(v, seed, inHand);
  if (v.john) return johnCardHtml(v, seed, inHand);
  if (v.pruitt) return pruittCardHtml(v, seed, inHand);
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
      if (v.art && p[1]! > 60) continue; // the bad cards say what they do: nothing torn over the picture or the words
      h += `<div class="cd-scr" style="left:${p[0]}px;top:${p[1]}px;width:${p[2]}px;height:${p[3]}px;transform:rotate(${p[4]}deg)"></div>`;
    }
  }
  return h + '</div>' + (v.locked ? '<div class="cd-lock">[HELD DOWN]</div>' : '') + '</div>';
}

/** What a Dirty card costs you besides Guilt (Dec 18): minutes, Nerve next turn, Heat. Printed on the card. */
export function dirtyPrice(def: CardDef): string[] {
  if (!def.dirty) return [];
  const out: string[] = [];
  if (def.timeCost) out.push(`Costs ${def.timeCost} minutes`);
  if (def.tick) out.push(`Costs ${def.tick} minutes every turn`);
  if (def.shakes) out.push(`${def.shakes} less Nerve next turn`);
  if (def.heatCost) out.push(`Heat +${def.heatCost}`);
  return out;
}

/** A card that isn't in a hand (pile lists, the deck builder). */
export const looseCardHtml = (id: string, seed: number, up = false, f: Fight | null = null, finish?: CardInst['finish']): string =>
  cardHtml(cardView({ uid: 0, id, ...(up && CARDS[id]?.canUpgrade !== false ? { up: true } : {}), ...(finish ? { finish } : {}) }, f), seed, false);
