// Fight effects as symbols (Dec 22, 2026; MJ: Slay the Spire's effects "doesnt seem overwhelming because theirs is in
// symbols, not text"). One small stamped picture and a number for each effect on you or on them, and for what a shown move
// will do. Resting the pointer on one says its name and what it does (ui/tip.ts); HELP > SYMBOLS lists them all.
// The pictures are one worn-ink sheet (art/game/symbols, baked by tools/art/symbols/bake.cjs), printed by CSS as a mask.
import { STAGE_W } from './stage';
import { esc } from './util';

/** The sheet's cells, 8 across, in the order of tools/art/symbols/list.json. */
const SHEET = ['edge', 'cool', 'rattled', 'off', 'cracking', 'strikes', 'debt', 'files', 'mouth', 'echo', 'windup', 'feint', 'lie', 'lawyer', 'door', 'run',
  'wound', 'stall', 'cuffs', 'discard', 'money', 'backup', 'heat', 'guard', 'flash', 'fire', 'grab', 'heal', 'counter', 'witness', 'steady', 'eye',
  'bleed', 'gang', 'hunt', 'nocalm', 'junk', 'swing', 'stopped', 'song',
  'blind', 'grief', 'retainer', 'slippery', 'tithe', 'union', 'partner', 'mirror',
  'shoulders', 'asleep', 'coat', 'dog', 'preacher', 'framed', 'bottle', 'double', 'heckler', 'windmill', 'bench',
  'badge', 'act', 'notes', 'rookie', 'forgets', 'tophat', 'cards', 'book', 'wave', 'owed', 'chain'] as const;
export type SymId = (typeof SHEET)[number];

/** Just the picture, in the ink color of the text around it. */
export const glyph = (id: SymId): string => {
  const i = SHEET.indexOf(id);
  return `<i class="sym" style="--sx:${i % 8};--sy:${Math.floor(i / 8)}" aria-hidden="true"></i>`;
};

/** One effect to show: the picture (a symbol, or a card's own picture), its number, its name and its rule. */
export interface Sym {
  id: SymId;
  /** The number in the corner ('' or undefined for none). */
  n?: number | string;
  name: string;
  tip: string;
  /** Red ink: bad for you. */
  bad?: boolean;
  /** A card's picture in place of the symbol (habits, echoes); the symbol then sits small in the corner. */
  art?: string | null;
}

/** A stamped chip. `key` must stay the same while the effect lasts, so its number can count up and down. */
export function chip(s: Sym, key: string, i = 0): string {
  const turn = [-3, 2, -1, 3, -2, 1][i % 6];
  const tip = `${s.name}${s.n !== undefined && s.n !== '' ? ` ${s.n}` : ''}. ${s.tip}`;
  return `<div class="chip${s.bad ? ' bad' : ''}${s.art ? ' pic' : ''}" data-sym="${esc(key)}" data-name="${esc(s.name)}" data-tick="sym:${esc(key)}" title="${esc(tip)}" aria-label="${esc(tip)}" style="rotate:${turn}deg">` +
    (s.art ? `<img src="${s.art}" alt="">` : '') + (s.art && s.id === 'steady' ? '' : glyph(s.id)) + // a habit is just its card's picture
     (s.n !== undefined && s.n !== '' ? `<b>${esc(s.n)}</b>` : '') + '</div>';
}
export const chips = (list: Sym[], who: string, x: number, y: number, w: number): string =>
  (list.length ? `<div class="chips${list.length > 6 ? ' many' : ''}" style="left:${x}px;top:${y}px;width:${w}px">${list.map((s, i) => chip(s, `${who}:${s.id}:${s.name}`, i)).join('')}</div>` : '');

/** Small symbols in a line, for a slip or a tag. */
export const inline = (list: Sym[]): string =>
  list.map((s) => `<span class="syi${s.bad ? ' bad' : ''}" title="${esc(`${s.name}. ${s.tip}`)}" aria-label="${esc(s.name)}">${glyph(s.id)}${s.n !== undefined && s.n !== '' ? `<b>${esc(s.n)}</b>` : ''}</span>`).join('');

/** The same, on a man's tag in a crowd: small, but a new one still says its name. */
export const chipRow = (list: Sym[], who: string): string =>
  list.map((s) => `<span class="syi${s.bad ? ' bad' : ''}" data-sym="${esc(`${who}:${s.id}`)}" data-name="${esc(s.name)}" data-tick="sym:${esc(`${who}:${s.id}`)}" title="${esc(`${s.name}. ${s.tip}`)}" aria-label="${esc(s.name)}">${glyph(s.id)}${s.n !== undefined && s.n !== '' ? `<b>${esc(s.n)}</b>` : ''}</span>`).join('');

/** What each lasting effect does, in one line (the same words everywhere: hover notes and HELP > SYMBOLS). */
export const RULE = {
  rattled: 'Takes half again as much from every hit (and every stall). One turn less each turn.',
  off: 'Hits a quarter softer. One turn less each turn.',
  edge: 'Every hit lands this much harder, all fight.',
  cool: 'Every Calm card prevents this much more, all fight.',
  guard: 'Blocks that much damage. What is left is gone when he makes his next move. Cracking goes past it.',
  blind: 'You can not see what they will do next, or what it will cost.',
  bleed: 'Costs that many minutes when you end your turn. Then it drops by 1. Calm does not stop it.',
  grief: 'Every card you play past your 2nd in a turn costs 2 minutes.',
  cracking: 'Loses this much at the start of his move, straight past any lie. Then it drops by 1.',
} as const;

/** The words on a card that have a symbol: the symbol is printed in front of the word. */
const WORDS: [RegExp, SymId][] = [[/\b(Rattled)\b/g, 'rattled'], [/\b(Off balance)\b/g, 'off'], [/\b(Cracking)\b/g, 'cracking'], [/\b(Guard)\b/g, 'guard'], [/\b(Edge)\b/g, 'edge'], [/\b(Cool)\b/g, 'cool'], [/\b(Owed)\b/g, 'owed'], [/\b(Chain)\b/g, 'chain']];
export function withSymbols(html: string): string {
  let t = html;
  for (const [re, id] of WORDS) t = t.replace(re, `<span class="kw">${glyph(id)}$1</span>`);
  return t;
}

/** HELP > SYMBOLS: every picture, its name and its rule. */
export const SYMBOL_HELP: [SymId, string, string][] = [
  ['rattled', 'Rattled', `${RULE.rattled} It works the same on you and on them.`],
  ['off', 'Off balance', `${RULE.off} On a suspect, lies hold less too.`],
  ['cracking', 'Cracking', RULE.cracking],
  ['edge', 'Edge', RULE.edge],
  ['cool', 'Cool', RULE.cool],
  ['stall', 'A stall', 'Runs the clock. Calm stops it like a hit.'],
  ['nocalm', 'Past your Calm', 'Calm does nothing against it, or stops only half.'],
  ['wound', 'A Wound', 'A junk card for your deck.'],
  ['cuffs', 'Held down', 'That many cards in your next hand can not be played.'],
  ['discard', 'Lost cards', 'Your next hand is that much smaller.'],
  ['lie', 'A lie', 'Once told, it blocks that much damage. Evidence with its tag stops it.'],
  ['guard', 'Guard', RULE.guard],
  ['blind', 'Blinded', RULE.blind],
  ['bleed', 'Bleeding', RULE.bleed],
  ['grief', 'Grief', RULE.grief],
  ['windup', 'Wound up', 'The next Swing hits double.'],
  ['feint', 'Feinted', 'The next Cut ignores Calm.'],
  ['lawyer', 'A lawyer', 'Turns until he walks out.'],
  ['owed', 'Owed (Nora)', 'Marks in her ledger. When they are worth as much as he has left, he folds at the end of his turn. A Wound from him wipes them.'],
  ['chain', 'Chain (Ray)', 'Grows by 1 each time you change between badge and street sides. The more of it, the harder every hit lands. A hit that costs you minutes cuts it in half.'],
];
/** HELP > THEIR TRICKS: the effects only one of them has. */
export const symbolHelpHtml = (list = SYMBOL_HELP): string =>
  `<div class="symhelp">${list.map(([id, name, tip]) => `<p>${glyph(id)}<span><b>${esc(name)}</b> ${esc(tip)}</span></p>`).join('')}</div>`;

// A new effect says its name once as it lands: a paper slip beside the chip, gone after a moment.
let seen = new Set<string>(), scope = '';
export function symScan(stage: HTMLElement, fight: string, motion: boolean): void {
  const now = new Map([...stage.querySelectorAll<HTMLElement>('[data-sym]')].map((el) => [el.dataset.sym!, el] as const));
  const first = scope !== fight;
  scope = fight;
  let i = 0;
  // a habit or an echo is the card you just played, so it only pops; three names at once is as many as anyone reads; on a crowd's tags the stamp says it
  if (!first) for (const [key, el] of now) if (!seen.has(key)) sayName(stage, el, motion, i, el.classList.contains('chip') && !el.classList.contains('pic') && i++ < 3);
  seen = new Set(now.keys());
}
function sayName(stage: HTMLElement, el: HTMLElement, motion: boolean, i: number, say: boolean): void {
  if (motion) { el.classList.add('new'); window.setTimeout(() => el.classList.remove('new'), 700); }
  if (!say) return;
  const sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), k = sr.width / STAGE_W;
  if (!k || !r.width) return;
  const slip = document.createElement('div');
  slip.className = `symname${el.classList.contains('bad') ? ' bad' : ''}`;
  slip.textContent = (el.dataset.name ?? '').toUpperCase();
  slip.style.left = `${Math.min(1160, Math.max(70, (r.left + r.width / 2 - sr.left) / k))}px`;
  slip.style.top = `${(r.top - sr.top) / k - 10 - i * 28}px`;
  slip.style.animationDelay = `${i * 260}ms`;
  stage.appendChild(slip);
  window.setTimeout(() => slip.remove(), 2100 + i * 260);
}
