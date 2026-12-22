// The nine places with a counter (board: Screen-stops): pawn shop, diner, chapel, doctor, gym,
// darkroom, evidence room, quiet booth, pub. The rules are the night's (engine/night.ts); this
// file only lays the board out from them and remembers what is picked up off the counter.
import { CARDS, isCurse } from '../../data/cards';
import { JOHN } from '../../data/john-night';
import { ITEM, KEEPSAKE, NIGHT, PRICE, SUSPECTS, type SuspectId } from '../../data/night';
import { itemAt, twistHere, keepsakeSlots, canCopy, canFinish, canUpgradeAt, copyPrice, fuseTwin, heroItems, pocketsOf, price, suspectAt, wounds, type Night, type NightAction, type StopState } from '../../engine/night';
import type { CardInst } from '../../engine/types';
import { talkSpent } from '../../engine/pacing';
import { BOARD } from '../boards.gen';
import { EXHIBIT_ART } from '../exhibits';
import { RELIC, RELIC_N } from '../../data/relics';
import { cardView } from '../card';
import { cardGameShow } from '../show';
import { fill, raw, type Vals } from '../tpl';
import { typed } from '../typer';
import { esc, stampTime } from '../util';
import { TAIL_TEXT } from '../../data/replay';
import { SIMPLE, bossPlaces, laddered, opened, unlocked } from '../../data/simplify';
import { boardCard, KEEP_ART, keepName } from './reward';

type Board = 'pawn' | 'diner' | 'chapel' | 'doctor' | 'gym' | 'dark' | 'evid' | 'booth' | 'pub';
const BOARD_OF: Partial<Record<StopState['kind'], Board>> = { pawn: 'pawn', diner: 'diner', chapel: 'chapel', doctor: 'doctor', gym: 'gym', darkroom: 'dark', evidence: 'evid', booth: 'booth', pub: 'pub' };
/** Does this stop have a counter screen? (The others keep the typed sheet.) */
export const hasStopBoard = (s: StopState): boolean => !!BOARD_OF[s.kind];

const FLAG: Record<Board, string> = { pawn: 'isPawn', diner: 'isDiner', chapel: 'isChapel', doctor: 'isDoctor', gym: 'isGym', dark: 'isDark', evid: 'isEvid', booth: 'isBooth', pub: 'isPub' };
const FULL: Record<Board, string> = { pawn: 'PAWN SHOP', diner: 'ALL NIGHT DINER', chapel: 'CHAPEL', doctor: 'DOCTOR’S BACK ROOM', gym: 'BOXING GYM', dark: 'DARKROOM', evid: 'EVIDENCE ROOM', booth: 'QUIET BOOTH', pub: 'PUB' };
const LINES: Record<Board, string> = {
  pawn: 'Everything in the window belonged to somebody who needed the money more. The man in the cage sells what he hears the same way.',
  diner: 'Java that’s been on since noon and a counterman who doesn’t talk. Close to perfect.',
  chapel: 'Candles, and a quiet you could cut. I keep my hat on. Old habit.',
  doctor: 'He doesn’t ask how it happened. That’s why I come here.',
  gym: 'Sweat and liniment. The heavy bag never did anything to me, but it’s here.',
  dark: 'Red light, trays, the smell of fixer. I never had the patience for this work.',
  evid: 'Shelves of other people’s worst nights, in boxes. I sign for nothing.',
  booth: 'A booth at the back and nobody asking. I let the street forget me.',
  pub: 'Sailors, smoke, and a piano nobody asked for. I’ve had worse offices.',
};
// Dec 19: Kessler's gym belongs to the Choirboy alone.
const CHOIR_HOW = 'The Choirboy has the ring tonight, humming a hymn between rounds. Nobody trains while he’s in it. Put him down and the Deacon’s back room at the jazz club is a free sit-down tonight. Lose, and I can go again.';
const CHOIR_DOWN = 'The ring is empty. The Choirboy is down for the night, and word is already on its way to the Deacon.';
// How each counter works, in the hero's own words, typed after the place's first line (the person
// asked, Dec 11, for real instructions at every stop; no key-hint bars: the story teaches).
const HOW: Record<Board, string> = {
  pawn: 'Cards on the shelf, keepsakes on the wall, all for cash. His slips sharpen a Dirty card, or get me a copy of one I carry. The hotter I am, the more he charges.',
  diner: 'Whatever stands on the counter, the tag says what it costs. I pick it up, it goes in a pocket, and it works in a fight later.',
  chapel: 'I can lay one card from my deck on the rail by the candles. It stays there, out of my deck for good. Fewer cards, and the good ones come round sooner. And five dollars in the poor box buys a PATCH UP: every Wound in my deck comes out at once.',
  doctor: 'He takes every Wound out of my deck. No cash, just the time it takes.',
  gym: 'I pick a card off the counter and work it until it hits harder. One for the visit; a second one costs more time.',
  dark: 'I pick a print from the spread and develop it: it comes out stronger. One for the visit; a second one costs more time.',
  evid: 'A card in each box. I sign one out and it goes in my deck. Only one.',
  booth: 'Sitting here, the street forgets me: my Heat goes down. With no Heat at all, I hear what waits in the next rows instead.',
  pub: 'The barman talks for free. The sailors play for cash, and a win is a card off their table. A bottle by the neck starts a bar fight. One of them a visit.',
};
// Pruitt's finishing stop is Edith Pell's all-night court reporter's office: the same two slots, her words.
const EDITH_LINE = 'An all-night court reporter’s office. She types for the morning courts. I’ve known her twenty years.';
const EDITH_SECOND = 'Edith can make a page two ways twice as strong: a certified copy, if I bring her two of the same. Or she reads it back to me. Sometimes she strikes it instead.';
// The darkroom's second slot: the story, not a prompt, tells you about Fuse and Push it.
// Dec 18 playtest ("what is double exposed?"): say plainly what it does
const DARK_SECOND = 'A second print. Got two copies of the same card? I lay both negatives on one sheet: they become ONE card, double-exposed. The first time I play it in each fight, it works twice.';
const LEAN_ON = 'I leave something on the rail by the candles. It isn’t worth anything. I’ve carried it a long time. Walking out, my hands feel like somebody else’s. I mind that less than I’d have thought.';
const B = (id: string): string => `blobs/${id}.webp`;
export const ITEM_ART: Record<string, { src: string; w: number; h: number; css: string }> = {
  'cab-fare': { src: B('0fcd47c80716b982721e53085f6fcd16'), w: 70, h: 35, css: '' },
  'late-edition': { src: B('270051ea1c9a38672023e47228d9051e'), w: 74, h: 54, css: 'filter: grayscale(1) brightness(1.1)' },
  bandage: { src: B('a6e51dee0159fac93eaa8d6f340e8654'), w: 64, h: 48, css: '' },
  'snub-nose': { src: B('d65e1671b35410d662b94876c9834d50'), w: 64, h: 40, css: 'filter: brightness(0.75)' },
  // the other heroes' items: cut-out Adobe Stock photos (Dec 17, art/game/items, credits in its SOURCES.md)
  'aspirin': { src: 'game/items/aspirin.webp', w: 74, h: 52, css: 'object-fit: contain' },
  'aspirin-bottle': { src: 'game/items/aspirin-bottle.webp', w: 24, h: 60, css: 'object-fit: contain' },
  'borrowed-hat': { src: 'game/items/borrowed-hat.webp', w: 74, h: 46, css: 'object-fit: contain' },
  'candle-stub': { src: 'game/items/candle-stub.webp', w: 11, h: 60, css: 'object-fit: contain' },
  'handcuffs': { src: 'game/items/handcuffs.webp', w: 74, h: 49, css: 'object-fit: contain' },
  'holy-water': { src: 'game/items/holy-water.webp', w: 50, h: 60, css: 'object-fit: contain' },
  'hush-money': { src: 'game/items/hush-money.webp', w: 73, h: 60, css: 'object-fit: contain' },
  'iodine': { src: 'game/items/iodine.webp', w: 74, h: 50, css: 'object-fit: contain' },
  'lost-found': { src: 'game/items/lost-found.webp', w: 74, h: 39, css: 'object-fit: contain' },
  'patrol-lift': { src: 'game/items/patrol-lift.webp', w: 74, h: 25, css: 'object-fit: contain' },
  'pint-of-rye': { src: 'game/items/pint-of-rye.webp', w: 27, h: 60, css: 'object-fit: contain' },
  'sealed-envelope': { src: 'game/items/sealed-envelope.webp', w: 74, h: 54, css: 'object-fit: contain' },
  'smelling-salts': { src: 'game/items/smelling-salts.webp', w: 31, h: 60, css: 'object-fit: contain' },
  'speed-loader': { src: 'game/items/speed-loader.webp', w: 74, h: 43, css: 'object-fit: contain' },
  'subpoena': { src: 'game/items/subpoena.webp', w: 58, h: 60, css: 'object-fit: contain' },
  'taxi-fare': { src: 'game/items/taxi-fare.webp', w: 59, h: 60, css: 'object-fit: contain' },
  'teletype': { src: 'game/items/teletype.webp', w: 74, h: 54, css: 'object-fit: contain' },
};
// The things on the diner and pub counters: real cut-out photos, standing (game/props, game/kit, game/map).
const PROP = (f: string, w: number, h: number): { src: string; w: number; h: number; css: string } => ({ src: `game/${f}.webp`, w, h, css: 'object-fit: contain' });
export const STAND_ART: Record<string, { src: string; w: number; h: number; css: string }> = {
  coffee: PROP('props/cup', 132, 90), 'black-coffee': PROP('props/cup', 132, 90), notepaper: PROP('kit/envelope', 110, 80),
  'aspirin': { src: 'game/items/aspirin.webp', w: 120, h: 84, css: 'object-fit: contain' }, 'aspirin-bottle': { src: 'game/items/aspirin-bottle.webp', w: 44, h: 110, css: 'object-fit: contain' }, 'borrowed-hat': { src: 'game/items/borrowed-hat.webp', w: 120, h: 75, css: 'object-fit: contain' }, 'candle-stub': { src: 'game/items/candle-stub.webp', w: 21, h: 110, css: 'object-fit: contain' }, 'handcuffs': { src: 'game/items/handcuffs.webp', w: 120, h: 80, css: 'object-fit: contain' }, 'holy-water': { src: 'game/items/holy-water.webp', w: 92, h: 110, css: 'object-fit: contain' }, 'hush-money': { src: 'game/items/hush-money.webp', w: 120, h: 98, css: 'object-fit: contain' }, 'iodine': { src: 'game/items/iodine.webp', w: 120, h: 81, css: 'object-fit: contain' }, 'lost-found': { src: 'game/items/lost-found.webp', w: 120, h: 63, css: 'object-fit: contain' }, 'patrol-lift': { src: 'game/items/patrol-lift.webp', w: 120, h: 41, css: 'object-fit: contain' }, 'pint-of-rye': { src: 'game/items/pint-of-rye.webp', w: 50, h: 110, css: 'object-fit: contain' }, 'sealed-envelope': { src: 'game/items/sealed-envelope.webp', w: 120, h: 87, css: 'object-fit: contain' }, 'smelling-salts': { src: 'game/items/smelling-salts.webp', w: 57, h: 110, css: 'object-fit: contain' }, 'speed-loader': { src: 'game/items/speed-loader.webp', w: 120, h: 70, css: 'object-fit: contain' }, 'subpoena': { src: 'game/items/subpoena.webp', w: 107, h: 110, css: 'object-fit: contain' }, 'taxi-fare': { src: 'game/items/taxi-fare.webp', w: 109, h: 110, css: 'object-fit: contain' }, 'teletype': { src: 'game/items/teletype.webp', w: 120, h: 88, css: 'object-fit: contain' },
  gossip: PROP('props/mug', 88, 104), cards: PROP('map/bills', 130, 78), barfight: PROP('props/bottle', 50, 126), moreau: PROP('props/ashtray', 120, 72), drink: PROP('props/bottle', 44, 110),
};
const PAPER_EDGE: Record<string, string> = { newsprint: '#8f8f8f', casefile: '#adadad', photo: '#353535', silver: '#353535' };
const PP: Record<string, string> = { newsprint: 'pp-np', casefile: 'pp-cf', photo: 'pp-ph', silver: 'pp-ph', bone: 'pp-cf' };
const NO_ART = B('c2a5b54976c2480c82ec153b64124c65');

/** What the counter remembers between clicks, for the stop you are standing in. */
interface StopUi {
  key: string;
  sel: number | null;      // the picked card's uid
  sharpen: boolean;        // the pawn shop's SHARPEN IT slip is out
  copy: boolean;           // the pawn shop's A COPY slip is out
  second: boolean;         // SECOND ONE was asked for
  offer: number | null;    // the evidence box picked
  trade: number | null;    // the wall keepsake you are trading for
  result: string;
  anim: string;
  rail: { id: string; up: boolean } | null; // the card left on the chapel rail
  woundsIn: number;
  healed: boolean;
  pub: '' | 'gossip' | 'lost';
  /** The man from the pier: LET HIM GO put his card away (the slips stay). */
  tailOff?: boolean;
  /** The deck along the counter turns like a carousel: the card in the middle, big (playtest Dec 13). -1 = not set yet. */
  rot: number;
}
let su: StopUi | null = null;
/** Turn the counter's deck carousel one card left (-1) or right (+1). */
export function turnSpread(d: number): void { if (su) su.rot = Math.max(0, su.rot + d); }
const fresh = (key: string, n: Night): StopUi => ({ key, rot: -1, sel: null, sharpen: false, copy: false, second: false, offer: null, trade: null, result: '', anim: '', rail: null, woundsIn: wounds(n).length, healed: false, pub: '' });

const note = (text: string): string => `<span class="peek">${esc(text)}</span>`;
function keepBody(id: string, w: number, rot: number): string {
  const art = KEEP_ART[id], k = KEEPSAKE[id];
  return (art ? `<img src="${art}" alt="" aria-hidden="true" style="position:absolute;left:0;top:0;width:${w}px;transform:rotate(${rot}deg);filter:drop-shadow(0 5px 6px rgba(0,0,0,.8))">`
    : `<span class="kp-tag" style="position:absolute;left:0;top:18px;background:#a4a4a4;rotate:${rot}deg;filter:drop-shadow(0 5px 6px rgba(0,0,0,.8))">${esc(keepName(id))}</span>`) + note(k?.text ?? '');
}
/** The keepsakes you carry, hanging from their threads at the top left. */
function threadHtml(n: Night): string {
  return n.keepsakes.map((id, i) => {
    const x = 36 + i * 50, drop = 20 + (i % 2) * 8, art = KEEP_ART[id];
    return `<div aria-hidden="true" style="position:absolute;left:${x + 28}px;top:-4px;width:1.5px;height:${drop + 10}px;background:#6d6d6d"></div>` +
      (art ? `<img class="${i ? 'rise' : ''}" src="${art}" alt="${esc(KEEPSAKE[id]?.name ?? id)}, a keepsake" style="position:absolute;left:${x}px;top:${drop}px;width:52px;max-height:92px;object-fit:contain;transform:rotate(${[-6, 6, -4, 5][i % 4]}deg);filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`
        : `<span class="kp-tag" style="position:absolute;left:${x - 2}px;top:${drop + 4}px;width:54px;box-sizing:border-box;padding:4px 3px 3px;font-size:8px;line-height:9px;text-align:center;background:#a4a4a4;rotate:${[-6, 6, -4, 5][i % 4]}deg;filter:drop-shadow(0 4px 4px rgba(0,0,0,.8))">${esc(keepName(id))}</span>`);
  }).join('');
}

export function stopsHtml(n: Night, s: StopState, key: string, step: (a: NightAction) => Night | null): string {
  const stop = BOARD_OF[s.kind]!;
  if (!su || su.key !== key) su = fresh(key, n);
  const u = su;
  const act = (a: NightAction): boolean => !!step(a);
  const doStop = (what: string, more: Partial<Extract<NightAction, { t: 'stop' }>> = {}): boolean => act({ t: 'stop', do: what, ...more });
  const cost = (base: number): number => price(n, base);
  const v: Vals = {};
  // Dec 19 (the person: a boss's place is only his): Kessler's gym is the Choirboy's ring and nothing else, no training.
  const bossGym = stop === 'gym' && bossPlaces(n.run.hero);
  for (const k of Object.keys(FLAG) as Board[]) v[FLAG[k]] = k === stop;
  const t = (22 * 60 + n.clock) % (24 * 60), h = Math.floor(t / 60), m = t % 60;
  Object.assign(v, {
    placeName: n.pruitt && stop === 'dark' ? 'COURT REPORTER' : FULL[stop], costStamp: s.paid || bossGym ? '' : `[${NIGHT.stopMinutes} MIN]`, time: stampTime(22 * 60 + n.clock), hd: (h % 12) * 30 + m * 0.5, md: m * 6,
    cash: n.cash, heat: n.heat, showCash: false, // the cash is drawn big below (cashHtml) showHeat: stop === 'pawn',
    showDeck: stop === 'chapel' || (stop === 'gym' && !bossGym) || stop === 'dark' || stop === 'pawn' || stop === 'doctor' || stop === 'evid', deckCount: n.deck.length,
    thread: raw(threadHtml(n)), resultOn: !!u.result, result: u.result, rx: 900, ry: 404,
    pocket: stop === 'pawn' || stop === 'diner' ? n.items.map((id, i) => ({ t: (ITEM[id]?.name ?? id).toUpperCase(), x: 18 + i * 56, r: [-8, 5, -3][i % 3] })) : [],
  });
  const flame = stop === 'chapel' && u.rail?.id === 'lean-on-him';
  // Dec 13: the keeper who remembers you speaks first; tonight's new offer is told after the place's own lines.
  const tw0 = twistHere(n, s), mem = s.remember ? `${s.remember} ` : '', twl = (tw0 ? ` New tonight, ${tw0.label}: ${tw0.text}` : '') + (s.note ? ` ${s.note}` : '');
  v.flame = flame; v.line = typed(flame ? LEAN_ON : n.pruitt && stop === 'dark' ? (u.second ? EDITH_SECOND : `${mem}${EDITH_LINE} ${HOW.dark}${twl}`) : stop === 'dark' && u.second ? DARK_SECOND : bossGym ? `${LINES.gym} ${n.choirboyDown ? CHOIR_DOWN : CHOIR_HOW}${s.note ? ` ${s.note}` : ''}` : `${mem}${LINES[stop]} ${HOW[stop]}${twl}`);

  const choices: Vals[] = [];
  const add = (text: string, go: () => void, opt: Vals = {}): void => { choices.push({ t: text, go, cls: '', aria: text.toLowerCase(), hasP: false, p: '', ...opt }); };
  const leave = (): void => { if (act({ t: 'leave' })) su = null; };

  // ----- the deck, spread along the counter -----
  const spreadOn = stop === 'chapel' || (stop === 'gym' && !bossGym) || stop === 'dark' || (stop === 'pawn' && (u.sharpen || u.copy));
  const where = stop === 'gym' ? 'gym' : stop === 'dark' ? 'darkroom' : 'pawn';
  // with Push it gone (SIMPLE.fuseOnly) only a card with a twin can take a finish; a lone developed card used to light up and then offer nothing (Dec 18)
  const canFinishHere = (c: CardInst): boolean => canFinish(c) && ((!SIMPLE.fuseOnly && !!c.up) || !!fuseTwin(n.deck, c));
  const canPick = (c: CardInst): boolean => {
    if (stop === 'chapel') return !s.used;
    if (stop === 'pawn' && u.copy) return !s.copied && canCopy(c);
    if (stop === 'pawn') return !s.dirtyDone && canUpgradeAt(c, 'pawn');
    // The darkroom's second slot also takes a finish: Fuse (two copies) or Push it (a developed card).
    if (stop === 'dark' && s.upgrades === 1 && u.second && canFinishHere(c)) return true;
    if (stop === 'dark' && s.upgrades === 0 && unlocked(n.run, 'fuse') && canFinish(c) && !!fuseTwin(n.deck, c)) return true; // Dec 18: Fuse straight away
    if (stop === 'gym' || stop === 'dark') return s.upgrades < 2 && (s.upgrades === 0 || u.second) && canUpgradeAt(c, where);
    return false;
  };
  const deck = n.deck, count = deck.length;
  v.spreadOn = spreadOn;
  // The carousel: seven cards along the counter, the middle one big enough to read; click one to bring it to the middle
  // and pick it, or turn it with the wheel or the arrows at its ends.
  if (u.rot < 0 || u.rot >= count) u.rot = Math.max(0, u.sel != null ? deck.findIndex((c) => c.uid === u.sel) : deck.findIndex((c) => canPick(c)));
  u.rot = Math.min(u.rot, Math.max(0, count - 1));
  const SLOT_X = [0, 150, 258, 352], SLOT_K = ['k0', 'k1', 'k2', 'k3'];
  v.spread = spreadOn ? deck.map((c, i) => {
    const d = CARDS[c.id]!, view = cardView(c, null), ok = canPick(c), on = u.sel === c.uid;
    const off = i - u.rot, far = Math.abs(off), slot = far <= 3 ? SLOT_X[far]! * Math.sign(off) : Math.sign(off) * 420;
    let why = '';
    if (!ok && (stop === 'gym' || stop === 'dark')) why = d.dirty ? ', Dirty cards are sharpened at the pawn shop' : c.up ? ', already upgraded' : ', not upgraded here';
    if (!ok && stop === 'pawn') why = u.copy ? (s.copied ? ', one copy a visit' : ', he can’t get another one of those') : d.dirty ? ', already upgraded' : ', only Dirty cards';
    return {
      name: d.name.toUpperCase(), art: view.art ?? NO_ART, pcls: (c.id === 'wound' ? 'pp-wound' : PP[d.paper] ?? 'pp-np') + (d.dirty ? ' pp-dirty' : ''), plus: !!c.up,
      x: Math.round(607 + slot), y: 486, r: far ? [-3, 2, -2, 3][i % 4] : 0, on,
      cls: ` car ${far <= 3 ? SLOT_K[far] : 'kx'}` + (on ? ' sel' : '') + (!ok && !on ? ' dim' : ''), aria: d.name.toLowerCase() + (c.up ? ', upgraded' : '') + why,
      pick: () => { u.rot = i; if (ok) { u.sel = c.uid; u.anim = ''; u.result = ''; } },
    };
  }) : [];
  const picked = u.sel == null ? undefined : deck.find((c) => c.uid === u.sel);
  Object.assign(v, { showBefore: false, showAfter: false, showArrow: false, railOn: false, bx: 470, afterCls: '', cb: '', ca: '', cr: '' });
  if (spreadOn) Object.assign(v, { rx: 880, ry: 150 }); // the result stamp clear of the cards and the stamps
  if (stop === 'chapel') {
    if (picked && !s.used) Object.assign(v, { showBefore: true, bx: 556, cb: boardCard(picked.id, 31, !!picked.up, 0.84) });
    if (u.rail) Object.assign(v, { railOn: true, cr: boardCard(u.rail.id, 31, u.rail.up, 0.84) });
  } else if (picked && stop === 'pawn' && u.copy) {
    // the card you carry, and another one just like it beside it
    Object.assign(v, { showBefore: true, showArrow: true, showAfter: true, cb: boardCard(picked.id, 31, !!picked.up, 0.84), ca: boardCard(picked.id, 32, false, 0.84), afterCls: u.anim });
  } else if (picked && spreadOn) {
    // before and after: the card as it is, and its [+] side
    Object.assign(v, { showBefore: true, showArrow: true, showAfter: true, cb: boardCard(picked.id, 31, false, 0.84), ca: boardCard(picked.id, 31, true, 0.84), afterCls: u.anim });
  }

  // ----- each place -----
  Object.assign(v, { shelf: [], stands: [], slips: [], watchShow: false, bookShow: false, watchAria: '', bookAria: '', watchCls: 'gone', bookCls: 'gone', watchBody: '', bookBody: '', watchName: '', bookName: '', watchPrice: '', bookPrice: '', buyWatch: () => {}, buyBook: () => {} });
  Object.assign(v, { wounds: [], boxes: [], heat0: '', tearCls: '', boothStamp: '', gameOn: false, wonOn: false, gossipOn: false, turned: '', pubOffer: [], gossipText: '', gossipA: '', gossipB: '' });

  if (stop === 'pawn') {
    const xs = [300, 410, 520, 690, 800, 900, 990], ys = [404, 410, 402, 426, 414, 420, 428], rs = [-4, 3, -2, 6, -5, 3, -7];
    const shelf: Vals[] = s.cards.map((o, i) => {
      const d = CARDS[o.id]!, p = cost(o.price!), poor = n.cash < p;
      return {
        src: cardView({ uid: 0, id: o.id }, null).art ?? NO_ART, label: d.name.toUpperCase(), w: 92, h: 64, css: `border: 4px solid ${PAPER_EDGE[d.paper] ?? '#8f8f8f'}; box-sizing: border-box`,
        price: `[$${p}]`, cls: o.sold ? 'sold' : poor ? 'poor' : '', aria: `${d.name.toLowerCase()} card, ${p} dollars${poor ? ', not enough cash' : ''}`,
        peek: raw(`<span class="peek card">${boardCard(o.id, 40 + i, false, 0.84).html}</span>`),
        buy: () => { if (!o.sold && doStop('card', { i })) u.result = '[INTO THE DECK]'; },
      };
    });
    for (const it of heroItems(n).filter((x) => itemAt(n, x) === 'pawn')) {
      const p = cost(it.price), sold = s.sold.includes(it.id), poor = n.cash < p || n.items.length >= pocketsOf(n), art = ITEM_ART[it.id] ?? STAND_ART[it.id] ?? { src: NO_ART, w: 64, h: 48, css: '' };
      shelf.push({
        ...art, label: it.name.replace(/^The /, '').toUpperCase(), price: `[$${p}]`, cls: sold ? 'sold' : poor ? 'poor' : '',
        aria: `${it.name.toLowerCase()}, ${p} dollars${n.cash < p ? ', not enough cash' : n.items.length >= pocketsOf(n) ? ', your pockets are full' : ''}`,
        peek: raw(note(it.text)), buy: () => { if (!sold && doStop('item', { id: it.id })) u.result = '[INTO THE POCKET]'; },
      });
    }
    // the one exhibit (Dec 22): it is under the glass with the rest, and it is his for the whole case
    if (s.relic !== undefined) {
      const id = s.relic, r = id ? RELIC[id] : undefined, p = cost(RELIC_N.price), poor = n.cash < p;
      shelf.push({
        src: id ? EXHIBIT_ART[id] ?? NO_ART : NO_ART, w: 70, h: 66, css: id ? 'object-fit: contain' : 'visibility: hidden', label: r ? r.name.toUpperCase() : 'EXHIBIT', price: `[$${p}]`,
        cls: !id ? 'sold' : poor ? 'poor' : '', aria: r ? `exhibit, ${r.name.toLowerCase()}, ${p} dollars${poor ? ', not enough cash' : ''}` : 'sold',
        peek: raw(r ? note(`Exhibit: ${r.text}`) : ''), buy: () => { if (id && doStop('relic')) u.result = '[A NEW EXHIBIT]'; },
      });
    }
    v.shelf = shelf.map((it, i) => ({ ...it, x: xs[i % 7], y: ys[i % 7], r: rs[i % 7] }));
    // the two keepsakes on the wall behind the bars
    const full = n.keepsakes.length >= keepsakeSlots(n);
    (['watch', 'book'] as const).forEach((slot, i) => {
      const id = s.keepsakes[i];
      if (!id) return;
      const p = cost(PRICE.keepsake), name = keepName(id);
      v[slot + 'Show'] = true; v[slot + 'Cls'] = u.trade === i ? 'on' : ''; v[slot + 'Name'] = KEEP_ART[id] ? name : ''; v[slot + 'Price'] = `[$${p}]`;
      v[slot + 'Body'] = raw(keepBody(id, i ? 96 : 74, i ? 5 : -6));
      v[slot + 'Aria'] = `${name.toLowerCase()} keepsake, ${p} dollars${full ? ', you carry four: trade one in' : n.cash < p ? ', not enough cash' : ''}`;
      v[slot === 'watch' ? 'buyWatch' : 'buyBook'] = () => {
        if (full) { u.trade = u.trade === i ? null : i; return; }
        if (doStop('keepsake', { i })) u.result = '[ON THE THREAD]';
      };
    });
    const tipP = cost(PRICE.tip), tipUsed = s.sold.includes('tip'), noHeat = n.heat <= 0, blunt = s.dirtyDone || !deck.some((c) => canUpgradeAt(c, 'pawn'));
    const noCopy = !!s.copied || !deck.some(canCopy);
    Object.assign(v, { rx: 400, ry: 244 }); // clear of the ledge
    v.slips = [
      { t: 'A TIP', p: `[$${tipP}]`, x: 470, y: 300, r: -3, used: tipUsed, go: () => { if (!tipUsed && doStop('tip')) u.result = `[TIP ${NIGHT.tipRows} ROWS]`; } },
      { t: 'PAY HIM OFF', p: `[$${PRICE.payoff}]`, x: 600, y: 318, r: 2, used: noHeat, go: () => { if (doStop('payoff')) u.result = `[-${NIGHT.payoffHeat} HEAT]`; } },
      { t: 'SHARPEN IT', p: '', x: 734, y: 300, r: -2, used: blunt, go: () => { if (!blunt) { u.sharpen = !u.sharpen; u.copy = false; u.sel = null; u.trade = null; } } },
      { t: 'A COPY', p: '', x: 862, y: 322, r: 3, used: noCopy, go: () => { if (!noCopy) { u.copy = !u.copy; u.sharpen = false; u.sel = null; u.trade = null; u.anim = ''; } } },
    ].map((x) => ({ ...x, cls: x.used ? 'used' : '', aria: x.t.toLowerCase() + (x.p ? `, ${x.p.replace(/[[\]$]/g, '')} dollars` : x.t === 'A COPY' ? ', another copy of a card you carry' : ', upgrade a Dirty card') }));
    if (u.copy && picked && !s.copied && canCopy(picked)) {
      const cp = copyPrice(n, picked);
      add('COPY IT', () => { if (doStop('copy', { uid: picked.uid })) { u.anim = 'rise'; u.result = '[INTO THE DECK]'; } }, { cls: n.cash < cp ? 'off' : 'lit', stamp: true, hasP: true, p: `[$${cp}]`, aria: `another ${CARDS[picked.id]!.name.toLowerCase()} for ${cp} dollars${n.cash < cp ? ', not enough cash' : ''}` });
    }
    if (u.sharpen && picked && !s.dirtyDone) add('SHARPEN IT', () => { if (doStop('dirty', { uid: picked.uid })) { u.anim = 'jolt'; u.result = '[SHARPENED]'; } }, { cls: 'lit', stamp: true, aria: 'sharpen this card' });
    if (u.trade != null && s.keepsakes[u.trade]) {
      const tp = cost(PRICE.tradeIn), want = u.trade;
      for (const own of n.keepsakes) add(`TRADE ${keepName(own)}`, () => { if (doStop('keepsake', { i: want, trade: own })) { u.trade = null; u.result = '[ON THE THREAD]'; } }, { hasP: true, p: `[$${tp}]`, aria: `hand over ${keepName(own).toLowerCase()} and ${tp} dollars` });
    }
    add('LEAVE', leave, { aria: 'leave the pawn shop' });
  }
  if (stop === 'diner') {
    // What's on the counter depends on who's asking (Kessler's coffee; the others' own things). Each one stands there to be picked up.
    const xs = [318, 862, 990], rs = [-3, 4, -2];
    v.stands = heroItems(n).filter((x) => itemAt(n, x) === 'diner').map((it, i) => {
      const p = cost(it.price), full = n.items.length >= pocketsOf(n), poor = n.cash < p || full, art = STAND_ART[it.id] ?? PROP('props/cup', 132, 90);
      return {
        ...art, x: xs[i % 3], y: 452 - art.h, r: rs[i % 3], label: it.name.replace(/^The /, '').toUpperCase(), price: `[$${p}]`, cls: poor ? 'poor' : '',
        aria: `${it.name.toLowerCase()}, ${p} dollars${n.cash < p ? ', not enough cash' : full ? ', your pockets are full' : ''}`,
        peek: raw(note(`${it.text} It goes in a pocket.`)), buy: () => { if (!poor && doStop('item', { id: it.id })) u.result = '[INTO THE POCKET]'; },
      };
    });
    add('LEAVE', leave, { aria: 'leave the diner' });
  }
  // the people who can be found at a counter
  const ask = (id: SuspectId): void => {
    if (!s.who.includes(id) || suspectAt(n, id, s.kind) < 0) return;
    const name = SUSPECTS[id].short.replace(/^The /, '').toUpperCase();
    add(name, () => { if (doStop('question', { id })) su = null; }, { aria: `question ${SUSPECTS[id].name}` });
  };
  if (stop === 'chapel') {
    if (picked && !s.used && isCurse(picked.id)) add('IT WON’T COME OUT', () => {}, { cls: 'off', aria: 'this card can not be removed' });
    else if (picked && !s.used) add('SET IT DOWN', () => { if (doStop('remove', { uid: picked.uid })) { u.rail = { id: picked.id, up: !!picked.up }; u.sel = null; u.result = '[REMOVED]'; } }, { cls: 'lit', stamp: true, aria: 'remove this card from the deck' });
    // the doctor was folded into the chapel (Dec 13): the deacon at the rail patches you up for the poor box
    const hurt = n.deck.filter((c) => c.id === 'wound').length, pp = cost(PRICE.patch);
    // MJ asked (Dec 18) for PATCH UP to be plainer: the button says how many Wounds come out, and with none it still shows, dark
    if (hurt && !s.sold.includes('heal')) add(hurt === 1 ? 'PATCH UP: THE WOUND OUT' : `PATCH UP: ALL ${hurt} WOUNDS OUT`, () => { if (doStop('heal')) u.result = `[${hurt} WOUND${hurt === 1 ? '' : 'S'} GONE]`; }, { cls: n.cash < pp ? 'off' : 'lit', hasP: true, p: `[$${pp}]`, aria: `pay ${pp} dollars at the poor box: every Wound comes out of your deck` });
    else if (!s.sold.includes('heal') && !n.pruitt && !n.nora && !n.ray && !n.john) add('PATCH UP: NO WOUNDS', () => { u.result = '[NO WOUNDS TO TAKE OUT]'; }, { cls: 'off', aria: 'patch up: you have no Wounds right now' });
    ask('vivian'); ask('deacon');
    if (n.pruitt && opened(n.run, 'chase') && !n.pruitt.walked && !n.pruitt.witness && !n.crane) add('FATHER KEANE', () => { if (doStop('witness')) su = null; }, { aria: 'ask Father Keane to walk to the pier with you' });
    add('LEAVE', leave, { aria: 'leave the chapel' });
  }
  if (stop === 'doctor') {
    if (u.woundsIn > 0) add('PATCH UP', () => { if (!u.healed && doStop('heal')) { u.healed = true; u.result = `[${u.woundsIn} WOUND${u.woundsIn === 1 ? '' : 'S'} GONE]`; } }, { cls: u.healed ? 'off' : 'lit', aria: 'remove every Wound' });
    add('LEAVE', leave, { aria: 'leave the doctor' });
    v.wounds = Array.from({ length: Math.min(u.woundsIn, 5) }, (_, i) => ({ x: 300 + i * 110, dx: 750 - (300 + i * 110), cls: u.healed ? 'drop' : '' }));
  }
  if (bossGym) {
    if (!n.choirboyDown) add('FIGHT THE CHOIRBOY', () => { if (doStop('choirboy')) su = null; }, { cls: 'lit', aria: 'fight the Choirboy, a boss: he counters clean Strikes and his hymns make his punches harder. Beat him and the Deacon\'s back room is a free sit-down tonight' }); // Dec 18: his own stop, out on Market street
    add('LEAVE', leave, { aria: 'leave the gym' });
  }
  if ((stop === 'gym' && !bossGym) || stop === 'dark') {
    const word = stop === 'gym' || (picked && CARDS[picked.id]?.side === 'street') ? 'TRAIN' : 'DEVELOP'; // the gym folded into the darkroom (Dec 13): street cards train, the rest develop
    if (picked && canPick(picked) && canUpgradeAt(picked, where)) add(word, () => { if (doStop('upgrade', { uid: picked.uid })) { u.second = false; u.anim = stop === 'gym' ? 'jolt' : 'dip'; u.result = '[UPGRADED]'; } }, { cls: 'lit', stamp: true, aria: `${word.toLowerCase()} this card` });
    if (stop === 'dark' && picked && (s.upgrades === 0 || (s.upgrades === 1 && u.second)) && canFinish(picked) && unlocked(n.run, 'fuse')) {
      if (n.pruitt) {
        if (fuseTwin(deck, picked)) add('CERTIFIED COPY', () => { if (doStop('fuse', { uid: picked.uid })) { u.second = false; u.anim = 'dip'; u.result = '[CERTIFIED COPY]'; } }, { cls: 'lit', stamp: true, aria: 'two copies of this card made into one certified copy' });
        if (picked.up && !SIMPLE.fuseOnly) add('READ IT BACK', () => { const after = step({ t: 'stop', do: 'push', uid: picked.uid }); if (after) { const c = after.deck.find((x) => x.uid === picked.uid); u.second = false; u.anim = 'dip'; u.result = c?.finish === 'ruined' ? '[TORN UP]' : c?.finish === 'fog' ? '[STRICKEN]' : '[READ BACK]'; } }, { cls: 'lit', stamp: true, aria: 'have her read it back: read back, stricken or torn up, one in three each' });
      } else {
      if (fuseTwin(deck, picked)) add('DOUBLE-EXPOSE', () => { if (doStop('fuse', { uid: picked.uid })) { u.second = false; u.anim = 'dip'; u.result = '[2 INTO 1: PLAYS TWICE]'; } }, { cls: 'lit', stamp: true, hasP: true, p: '[2 COPIES BECOME 1. IT PLAYS TWICE]', aria: 'make two copies of this card into one double-exposed card: the first time you play it each fight, it works twice' });
      if (s.upgrades === 1 && picked.up && !SIMPLE.fuseOnly) add('PUSH IT', () => { const after = step({ t: 'stop', do: 'push', uid: picked.uid }); if (after) { const c = after.deck.find((x) => x.uid === picked.uid); u.second = false; u.anim = 'dip'; u.result = c?.finish === 'ruined' ? '[RUINED]' : c?.finish === 'fog' ? '[FOGGED]' : '[SOLARIZED]'; } }, { cls: 'lit', stamp: true, aria: 'push this print: solarized, fogged or ruined, one in three each' });
      }
    }
    if (s.upgrades === 1 && !u.second && deck.some((c) => canUpgradeAt(c, where) || (stop === 'dark' && canFinishHere(c)))) add('SECOND ONE', () => { u.second = true; u.sel = null; u.anim = ''; u.result = ''; }, { stamp: 'second', hasP: true, p: `[${NIGHT.secondUpgradeMinutes} MIN]`, aria: `upgrade a second card, ${NIGHT.secondUpgradeMinutes} more minutes` });
    if (stop === 'dark' && n.pruitt && opened(n.run, 'chase') && !n.pruitt.walked && !n.pruitt.witness && !n.crane) add('ASK EDITH', () => { if (doStop('witness')) su = null; }, { aria: 'ask Edith to bring her machine to the pier' });
    add('LEAVE', leave, { aria: 'leave' });
  }
  if (stop === 'evid') {
    v.boxes = s.cards.map((o, i) => ({
      x: 248 + i * 250, ox: 20 + i * 150, card: boardCard(o.id, 20 + i, !!o.up, 1), on: u.offer === i,
      cls: s.used ? (o.sold ? 'taken' : 'left') : u.offer === i ? 'sel' : '', aria: `${CARDS[o.id]!.name.toLowerCase()} card`, pick: () => { if (!s.used) u.offer = i; },
    }));
    if (u.offer != null && !s.used) add('TAKE IT', () => { if (doStop('take', { i: u.offer! })) u.result = '[INTO THE DECK]'; }, { cls: 'lit', stamp: true, aria: 'take this card' }); // a stamp over the card, like the other stops (round 3)
    add('LEAVE', leave, { aria: 'leave the evidence room' }); // always a way out, even before you take one
  }
  if (stop === 'booth') {
    const was = s.heatWas ?? n.heat, tip = was <= 0;
    Object.assign(v, { heat0: tip ? '' : `[HEAT ${was}]`, tearCls: tip ? '' : 'tear', boothStamp: tip ? '[THE CASE]' : `[HEAT ${n.heat}]` }); // booth tips folded into the goal line (Dec 13)
    add('LEAVE', leave, { aria: 'leave the booth' });
  }
  if (stop === 'pub') {
    // Each of the pub's things is its own stand on the bar: the barman's ear, the sailors' card game, a bottle by the neck, Moreau's ashtray.
    const lock = s.used, bet = NIGHT.cardGameBet;
    const state = (mine: boolean, poor = false): string => (lock ? (mine ? 'lit' : 'poor') : poor ? 'poor' : '');
    const stands: Vals[] = [];
    const stand = (key: string, x: number, r: number, label: string, tag: string, cls: string, aria: string, peek: string, go: () => void): void => {
      const art = STAND_ART[key]!;
      stands.push({ ...art, x, y: 452 - art.h, r, label, price: tag, cls, aria, peek: raw(note(peek)), buy: go });
    };
    stand('gossip', 262, -3, 'GOSSIP', '[FREE]', state(u.pub === 'gossip'), 'gossip about Moreau, free', 'Lean on the bar and the barman talks. Next time you sit Moreau down, you will know how he starts.',
      () => { if (!lock && doStop('gossip')) { u.pub = 'gossip'; u.result = '[HE TALKS]'; } });
    if (unlocked(n.run, 'cardGame')) stand('cards', 372, 4, 'CARDS', `[$${bet}]`, state(u.pub === 'lost', n.cash < bet), `the card game, bet ${bet} dollars`, `The sailors' table. $${bet} on the cloth. Win and you take a card off them.`, () => {
      if (lock || n.cash < bet) return;
      // a win goes to the table with three cards on it; a loss stays here with the turned card
      const after = step({ t: 'stop', do: 'cardgame' });
      if (after && after.mode.m === 'stop') { u.pub = 'lost'; u.result = `[LOST $${bet}]`; } else if (after) su = null;
      // the hand is dealt and turned on the cloth before you see how it went (the person, Dec 18: more animation)
      const stageEl = document.getElementById('stage');
      if (after && stageEl) cardGameShow(stageEl, after.mode.m !== 'stop', bet, () => undefined);
    });
    stand('barfight', 846, 6, 'BAR FIGHT', '', state(false), 'a bar fight', 'A bottle, held by the neck. Somebody at the bar has been asking for it all night.',
      () => { if (!lock && doStop('barfight')) su = null; });
    const spent = talkSpent(n); // tonight's one sit-down is gone: say so on the stand, don't just refuse (playtest Dec 18)
    if (s.moreau) stand('moreau', 930, -4, 'MOREAU', spent ? '[SIT-DOWN USED]' : '', spent ? 'poor' : state(false), spent ? `Moreau, but tonight's one interrogation is used (${spent})` : 'interrogate Moreau',
      spent ? `His cigar, still going in the ashtray. I've had my one sit-down tonight, with ${spent}. Moreau keeps till tomorrow.` : 'His cigar, still going in the ashtray. He is at the end of the bar.',
      () => { if (!lock && !spent && doStop('interrogate')) su = null; });
    if (n.john) {
      const jp = JOHN.barPrice;
      stand('drink', s.moreau ? 1070 : 960, 3, 'A DRINK', `[$${jp}]`, n.cash < jp ? 'poor' : '', `a drink at the bar, ${jp} dollars`, 'A glass, and the flask filled from the bottle.',
        () => { if (n.cash >= jp && doStop('drink')) u.result = '[DOWN THE HATCH]'; });
    }
    v.stands = stands;
    Object.assign(v, { gameOn: u.pub === 'lost', turned: u.pub === 'lost' ? '[LOSE]' : '', gossipOn: u.pub === 'gossip', gossipText: typed('The barman talks. Next time you sit Moreau down, you will know how he starts.'), gossipA: '[HIS FIRST 2 MOVES]' });
    add('LEAVE', leave, { aria: 'leave the pub' });
  }
  // ----- Dec 13: the loop 3 twist, the loop 5 keeper who remembers you, and the man from the pier passing the window -----
  const extra = extraHtml(n, s, u);
  const tw = twistHere(n, s), first: Vals[] = [];
  const front = (text: string, go: () => void, opt: Vals = {}): void => { first.push({ t: text, go, cls: 'lit', aria: text.toLowerCase(), hasP: false, p: '', ...opt }); };
  if (s.tail) {
    front(s.tail === 'near' ? 'CLOSE IN' : 'ON HIS HEELS', () => { if (doStop('tail', { id: 'close' })) su = null; }, { aria: s.tail === 'near' ? 'close in on the man from the pier' : 'follow the man from the pier closely, he may have friends' });
    if (s.tail === 'seen' && n.clock < 385) front('HANG BACK', () => { doStop('tail', { id: 'far' }); }, { aria: 'hang back and pick him up at his next stop' });
  }
  if (tw) front(tw.label, () => { if (doStop('twist')) u.result = '[DONE]'; }, { hasP: !!(tw.cost || tw.minutes), p: [tw.cost ? `$${tw.cost}` : '', tw.minutes ? `${tw.minutes} MIN` : ''].filter(Boolean).map((x) => `[${x}]`).join(' '), cls: tw.cost > n.cash ? 'off' : 'lit', aria: `${tw.label.toLowerCase()}: ${tw.text}` });
  choices.unshift(...first);
  // What you do to the picked card is a rubber stamp hanging over it, like TAKE IT on the reward screen (playtest Dec 13);
  // the rest (people, LEAVE) stay slips down the left. SECOND ONE is a stamp over the counter.
  const slips = choices.filter((c) => !c.stamp), stamps = choices.filter((c) => c.stamp === true), second = choices.filter((c) => c.stamp === 'second');
  slips.forEach((c, i) => { c.y = 228 + i * 58; c.r = [-2, 1.5, -1, 2, -1.5][i % 5]; });
  const over = stop === 'chapel' ? 'at-before' : 'at-after';
  stamps.forEach((c, i) => { c.y = 0; c.r = 0; c.cls = stop === 'evid' ? `${c.cls} stamp at-box b${u.offer ?? 0}` : `${c.cls} stamp ${over} s${i}`; }); // the evidence room: right under the box you picked (round 3)
  second.forEach((c) => { c.y = 0; c.r = 0; c.cls = `${c.cls} stamp at-counter`; });
  v.choices = [...slips, ...stamps, ...second];
  const arrows = spreadOn && count > 1 ? `<button class="sp-turn l" data-act="sp-turn" data-d="-1" aria-label="turn the cards left"${u.rot <= 0 ? ' disabled' : ''}>◂</button>` +
    `<button class="sp-turn r" data-act="sp-turn" data-d="1" aria-label="turn the cards right"${u.rot >= count - 1 ? ' disabled' : ''}>▸</button>` +
    `<span class="sp-count">${u.rot + 1} / ${count}</span>` : '';
  return fill('stops', BOARD.stops!, v) + arrows + extra + (stop === 'pawn' || stop === 'diner' || stop === 'pub' ? cashHtml(n.cash) : '');
}
/** The man from the pier passing the window (3:45 to 5:00): a card over the counter until you choose. LET HIM GO puts it away; the slips stay. */
function extraHtml(n: Night, s: StopState, u: StopUi): string {
  if (!s.tail || u.tailOff) return '';
  const far = s.tail === 'seen' && n.clock < 385;
  const b = (id: string, t: string, why: string): string => `<button data-act="rp-tail" data-id="${id}" aria-label="${esc(`${t.toLowerCase()}: ${why}`)}"><span>${t}</span><small>${esc(why)}</small></button>`;
  return `<div class="rp-veil"><div class="rp-tail"><img src="game/kit/silhouette.webp" alt="" class="rp-fig" data-nobody="${n.run.nobody ?? 1}">` +
    `<b>THE MAN FROM THE PIER</b><p>${esc(s.tail === 'near' ? TAIL_TEXT.farNext : TAIL_TEXT.seen)}</p><div class="rp-btns">` +
    b('close', s.tail === 'near' ? 'CLOSE IN' : 'ON HIS HEELS', s.tail === 'near' ? 'Small odds he has friends.' : TAIL_TEXT.close) + (far ? b('far', 'HANG BACK', TAIL_TEXT.far) : '') + b('let', 'LET HIM GO', 'Stay here. You can still follow him from the slips.') +
    '</div></div></div>';
}
/** LET HIM GO: put the man in the window away (the slips to follow him stay). */
export function tailOff(): void { if (su) su.tailOff = true; }
/** The cash in his pocket, big enough to read across the counter: the bills photo and a torn price tag (tick.ts makes it move). */
const cashHtml = (cash: number): string =>
  `<div class="st-cash" data-tick="cash" title="The cash in your pocket."><img src="game/map/bills.webp" alt=""><span class="st-cash-tag"><small>CASH</small>$${cash}</span></div>`;
