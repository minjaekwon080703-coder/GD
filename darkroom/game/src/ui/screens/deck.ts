// The deck laid out on the desk (board: Screen-deck). The same screen shows the whole deck from the
// map, and the draw pile, the spike and the burned cards from a fight. Memories sit on their own shelf.
import { CARDS, LIE_MEMORIES } from '../../data/cards';
import { ENEMIES } from '../../data/enemies';
import type { CardInst, Fight } from '../../engine/types';
import { BOARD } from '../boards.gen';
import { cardView, looseCardHtml } from '../card';
import { fill, raw, type Vals } from '../tpl';

export type DeckTab = 'all' | 'st' | 'in' | 'bo';
export interface DeckShow {
  title: string;
  sub: string;
  cards: CardInst[];
  /** Memory cards kept from every loop. */
  mems: string[];
  tab: DeckTab;
  /** Deal the cards out of the envelope (only when the screen has just opened). */
  deal: boolean;
  fight: Fight | null;
}
const SIDE: Record<string, DeckTab> = { street: 'st', interrogation: 'in', both: 'bo' };
const CLUES: Record<string, string> = { 'how-i-did-it': 'MEANS', 'why-i-did-it': 'MOTIVE', 'when-i-did-it': 'OPPORTUNITY', 'the-negative': 'THE NEGATIVE' };
const NO_ART = 'blobs/c2a5b54976c2480c82ec153b64124c65.webp';

/** Whose interrogation a lie memory joins. */
function joins(mem: string): string {
  const lie = Object.keys(LIE_MEMORIES).find((k) => LIE_MEMORIES[k] === mem);
  if (!lie) return '';
  const who = Object.values(ENEMIES).find((e) => e.moves.some((m) => m.lie?.id === lie));
  return who ? who.name : '';
}

export function deckHtml(d: DeckShow, on: { tab: (t: DeckTab) => void; back: () => void }): string {
  const list = [...d.cards].sort((a, b) => (CARDS[a.id]!.name < CARDS[b.id]!.name ? -1 : CARDS[a.id]!.name > CARDS[b.id]!.name ? 1 : Number(a.up) - Number(b.up)));
  // three rows fit above the memory shelf; a big deck sits closer together
  const cols = Math.max(8, Math.ceil(list.length / 3)), step = cols === 8 ? 134 : (1100 - 120) / (cols - 1);
  const v: Vals = { count: list.length, title: d.title, sub: d.sub, back: on.back, backCls: '' };
  v.cards = list.map((c, n) => {
    const def = CARDS[c.id]!, side = SIDE[def.side] ?? 'bo', shown = !!d.fight || d.tab === 'all' || side === d.tab;
    const col = n % cols, row = Math.floor(n / cols), x = Math.round(172 + col * step), y = 64 + row * 180;
    return {
      v: raw(`<div class="bcard" style="--s:.6">${looseCardHtml(c.id, 60 + n, !!c.up, d.fight, c.finish)}</div>`),
      x, y, fx: -150 - (x - 172), fy: -40 - row * 180, d: (n * 0.03).toFixed(2),
      cls: (d.deal ? 'fan ' : '') + (shown ? '' : 'out'), aria: def.name + (c.up ? ', upgraded' : ''),
    };
  });
  // Dec 18 (the person): a fight's draw pile and spike show no card kinds (the tabs are for the whole deck on the map)
  for (const t of ['all', 'st', 'in', 'bo'] as DeckTab[]) { v['tc_' + t] = d.fight ? 'gone' : d.tab === t ? 'lit' : ''; v['tab_' + t] = () => on.tab(t); }
  let shelf = 0;
  const many = d.mems.filter((id) => id !== 'the-negative').length, gap = Math.min(122, (1010 - 190) / Math.max(1, many - 1));
  v.mems = d.mems.map((id) => {
    const def = CARDS[id], c = cardView({ uid: 0, id }, null), neg = id === 'the-negative';
    const tag = CLUES[id] ?? (c.tag ? c.tag.toUpperCase() : ''), who = joins(id);
    return {
      x: neg ? 1150 : Math.round(190 + shelf++ * gap), r: neg ? 0 : [-3, 2, -1, 3][shelf % 4], name: (def?.name ?? id).toUpperCase(), art: c.art ?? NO_ART,
      tag: tag ? `[${tag}]` : '', loop: '', who, aria: `Memory: ${def?.name ?? id}${who ? `, joins ${who}` : ''}`,
    };
  });
  return fill('deck', BOARD.deck!, v, false);
}
