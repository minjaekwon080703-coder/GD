// The screen after a fight (board: Screen-reward). The place stays, the opponent is slumped or gone,
// and what the fight gave you lies in front of you: the offered cards, a clue, a memory, cash,
// a mini boss's keepsake. Nothing is skipped: a card must be taken before CONTINUE lights.
import { CARDS } from '../../data/cards';
import { KEEPSAKE, NIGHT } from '../../data/night';
import { canRewardCut, canRewardUp, keepsakeSlots, type Night, type Offer } from '../../engine/night';
import { placeArt, placeName, type Place } from '../backdrops';
import { BOARD } from '../boards.gen';
import { cardView, looseCardHtml } from '../card';
import { fill, raw, type Vals } from '../tpl';
import { typed } from '../typer';
import { stampTime } from '../util';

/** What the screen needs to remember between clicks. */
export interface After {
  place: Place;
  /** The stamp under the place name, like [WON] [14 MIN]. */
  stamp: string;
  /** Nothing to take: knocked out, he ran, he walked. */
  none: boolean;
  /** He is still standing (you are the one on the ground). */
  stand: boolean;
  cashGain: number;
  heat: number;
  clue: { tag: string; text: string } | null;
  mems: string[];
  /** A keepsake that fell out of his coat (already on the thread, or waiting for room). */
  drop: string | null;
  offer: Offer[];
  sel: number | null;
  taken: boolean;
  cont: boolean;
  /** Keepsakes cut loose on this screen (they fall off the thread). */
  cut: string[];
  /** Instead of a card: SHARPEN ONE (upgrade a card in the deck) or CUT ONE (take one out). Set while picking from the deck. */
  pickFrom?: 'up' | 'cut' | null;
  /** The deck card picked (by uid) while pickFrom is set. */
  deckSel?: number | null;
  /** What the deck choice did, kept for the stamp once it's done. */
  did?: { uid: number; id: string; how: 'up' | 'cut' } | null;
}

const B = (id: string): string => `blobs/${id}.webp`;
/** The keepsakes that have a cut-out. The others hang as a paper tag with their name until they are drawn. */
export const KEEP_ART: Record<string, string> = {
  lighter: B('6760d212963c178c10342184b758bc41'), 'pocket-watch': B('cdd0ccc8a4830a15941ea2795dab60a7'),
  notebook: B('ea56a26e528ce2698b112a85270ea9fc'), clipping: B('270051ea1c9a38672023e47228d9051e'),
};
const NO_ART = B('c2a5b54976c2480c82ec153b64124c65');
export const keepName = (id: string): string => (KEEPSAKE[id]?.name ?? id).replace(/^The /, '').toUpperCase();
/** A game card at the size a board asks for (the game's card is drawn 200 x 300). */
export const boardCard = (id: string, seed: number, up: boolean, scale: number): { html: string } =>
  raw(`<div class="bcard" style="--s:${scale}">${looseCardHtml(id, seed, up)}</div>`);

export interface RewardDo {
  pick: (i: number) => void; take: () => void; cut: (id: string) => void; cont: () => void;
  /** Open (or close, with null) the deck for SHARPEN ONE / CUT ONE. */
  from: (how: 'up' | 'cut' | null) => void;
  pickDeck: (uid: number) => void;
  /** Upgrade or cut the picked deck card. */
  doDeck: () => void;
}

/** The two paper slips that sit beside the offered cards. */
const SLIPS = {
  up: { word: 'SHARPEN ONE', note: 'Leave the cards. Upgrade a card in your deck instead.', aria: 'Leave the cards and upgrade a card in your deck instead (not a Dirty card or a starter)' },
  cut: { word: 'CUT ONE', note: 'Leave the cards. Cut a card from your deck instead.', aria: `Leave the cards and cut a card from your deck instead (not a Wound; the deck keeps at least ${NIGHT.rewardCutFloor})` },
  back: { word: 'BACK', note: '', aria: 'Back to the cards' },
} as const;
const slipHtml = (k: keyof typeof SLIPS, scale: number): { html: string } =>
  raw(`<div class="bcard rslip rslip-${k}" style="--s:${scale}"><div class="rslip-in"><b>${SLIPS[k].word}</b><span>${SLIPS[k].note}</span></div></div>`);

export function rewardHtml(n: Night, a: After, on: RewardDo): string {
  const on_ = on;
  const art = placeArt(a.place), room = a.place.kind === 'room';
  const t = (22 * 60 + n.clock) % (24 * 60), h = Math.floor(t / 60), m = t % 60;
  const fly = a.cont ? 'fly' : '';
  const v: Vals = {
    isStreet: !room, isRoom: room, skySrc: art.sky, placeSrc: art.place, groundSrc: art.ground, roomSrc: art.room, red: a.place.id === 'studio',
    slumpStreet: false, standStreet: !room && a.stand, slumpRoom: false,
    hd: (h % 12) * 30 + m * 0.5, md: m * 6, time: stampTime(22 * 60 + n.clock),
    placeName: placeName(a.place), resultStamp: a.stamp, resultColor: a.none ? '#a4a4a4' : '#b4b4b4',
    hasClue: !!a.clue, clueTag: a.clue ? `[${a.clue.tag.toUpperCase()}]` : '', clueText: typed(a.clue?.text ?? '', 'them'), clueFly: fly,
    hasCash: a.cashGain > 0, cashTag: `[+$${a.cashGain}]`, cashX: room ? 170 : 160, cashY: room ? 470 : 472, cashFly: fly,
    hasHeat: a.heat > 0, heatStamp: `[+${a.heat} HEAT]`, heatX: a.none ? 520 : 1060, heatY: a.none ? 300 : 500,
    envCls: a.taken ? 'rise' : '', deckCount: n.deck.length,
    cash: a.cont ? n.cash : n.cash - Math.max(0, a.cashGain),
    showCont: true, done: false,
  };
  v.mems = a.mems.slice(0, 3).map((id, i) => {
    const d = CARDS[id], c = cardView({ uid: 0, id }, null);
    return { x: 110 + i * 34, y: 312 + i * 14, cost: c.cost, name: (d?.name ?? id).toUpperCase(), art: c.art ?? NO_ART, tag: c.tag ? `[${c.tag.toUpperCase()}]` : '', loop: n.run.loop, text: (d?.text ?? '').replace(/[{}]/g, '').replace(/\|[^ ]*/g, '') };
  });
  // the offered cards, dealt in a row, then the two slips (SHARPEN ONE, CUT ONE) for a deck change instead
  const count = a.offer.length;
  const slips = count > 0 && !a.taken && !a.did;
  const picking = !!a.pickFrom && !a.did;
  const done = a.taken || !!a.did;
  if (picking) {
    // the deck, spread in two rows; the upgrade shows its [+] side when picked
    const how = a.pickFrom!;
    const deck = n.deck, total = deck.length + 1, perRow = Math.ceil(total / 2), gap = Math.min(104, Math.floor(1040 / Math.max(1, perRow - 1)));
    const ok = (c: (typeof deck)[number]): boolean => (how === 'up' ? canRewardUp(c) : canRewardCut(n, c));
    const items = deck.map((c, i) => {
      const on = a.deckSel === c.uid, good = ok(c), d = CARDS[c.id];
      const why = good ? '' : how === 'up' ? (d?.dirty ? ', Dirty: the pawn shop sharpens those' : c.up ? ', already upgraded' : ", can't be upgraded") : c.id === 'wound' ? ", a Wound: the doctor's job" : `, the deck keeps at least ${NIGHT.rewardCutFloor}`;
      return {
        x: 70 + (i % perRow) * gap, y: i < perRow ? 112 : 262, r: [-2, 1, 2, -1][i % 4], d: (i * 0.02).toFixed(2),
        card: boardCard(c.id, 200 + i, on && how === 'up' ? true : !!c.up, 0.5), on,
        cls: 'mini' + (on ? ' sel' : !good ? ' dim' : a.deckSel != null ? ' dim' : ''),
        aria: (d?.name ?? c.id) + (c.up ? ', upgraded' : '') + why + (on ? ', picked' : ''),
        pick: () => { if (good) on_.pickDeck(c.uid); },
      };
    });
    const i = deck.length;
    items.push({ x: 70 + (i % perRow) * gap, y: i < perRow ? 112 : 262, r: 0, d: '0', card: slipHtml('back', 0.5), on: false, cls: 'mini', aria: 'back to the cards', pick: () => on_.from(null) });
    v.offer = items;
    const sel = deck.findIndex((c) => c.uid === a.deckSel);
    v.showTake = sel >= 0;
    v.takeX = Math.min(1080, (items[sel]?.x ?? 0) + 4);
    v.takeWord = how === 'up' ? 'UPGRADE IT' : 'CUT IT';
    v.take = on_.doDeck;
    v.mustTake = false;
  } else {
    const all = count + (slips ? 2 : 0), x0 = 556 - (all - 1) * 108;
    v.offer = a.offer.map((o, i) => ({
      x: x0 + i * 216, y: 150, r: [-3, 1, 3, -1][i % 4], d: (0.08 + i * 0.12).toFixed(2), card: boardCard(o.id, 70 + i, !!o.up, 0.84), on: a.sel === i,
      cls: a.taken ? (a.sel === i ? 'gone' : 'dim') : a.did ? 'dim' : a.sel === i ? 'sel' : a.sel != null ? 'dim' : '',
      aria: (CARDS[o.id]?.name ?? o.id) + (a.sel === i ? ', picked' : ''), pick: () => { if (!a.did) on_.pick(i); },
    }));
    if (slips) (['up', 'cut'] as const).forEach((k, j) => {
      const i = count + j;
      (v.offer as Vals[]).push({
        x: x0 + i * 216, y: 150, r: [2, -2][j], d: (0.08 + i * 0.12).toFixed(2), card: slipHtml(k, 0.84), on: false,
        cls: a.sel != null ? 'dim' : '', aria: SLIPS[k].aria, pick: () => on_.from(k),
      });
    });
    v.showTake = a.sel != null && !a.taken && !a.did;
    v.takeX = x0 + (a.sel ?? 0) * 216 + 46;
    v.takeWord = 'TAKE IT';
    v.take = on.take;
    v.mustTake = count > 0 && !done && a.sel == null;
  }
  if (a.did) {
    // the deck change done: the card sits alone, upgraded, or flies off into the dark
    v.offer = [{ x: 556, y: 176, r: 0, d: '0', card: boardCard(a.did.id, 31, a.did.how === 'up', 0.84), on: true, cls: a.did.how === 'up' ? 'sel' : 'gone', aria: (CARDS[a.did.id]?.name ?? a.did.id) + (a.did.how === 'up' ? ', upgraded' : ', cut from the deck'), pick: () => {} }];
    v.resultStamp = `${a.stamp} [${a.did.how === 'up' ? 'UPGRADED' : 'CUT'}: ${(CARDS[a.did.id]?.name ?? a.did.id).toUpperCase()}]`;
  }
  // the keepsake thread: what you carry, plus a fifth that has to be settled before you go
  const waiting = n.drop, joined = a.drop && !waiting && n.keepsakes.includes(a.drop) ? a.drop : null;
  const hung = [...n.keepsakes.filter((k) => k !== joined || a.cont), ...a.cut.filter((k) => !n.keepsakes.includes(k)), ...(waiting ? [waiting] : [])];
  const mustCut = !!waiting;
  v.mustCut = mustCut;
  v.kps = hung.map((id, i) => ({
    x: 20 + i * 60, src: KEEP_ART[id] ?? '', tag: KEEP_ART[id] ? '' : keepName(id), cls: (a.cut.includes(id) && !n.keepsakes.includes(id) ? 'cut' : '') + (mustCut ? ' can' : ''),
    aria: (KEEPSAKE[id]?.name ?? id) + (mustCut ? ': cut it loose and leave it behind' : ''), cutIt: () => { if (mustCut) on.cut(id); },
  }));
  v.threadW = 30 + Math.max(hung.length, keepsakeSlots(n)) * 60;
  // a drop that found room lies on the ground until CONTINUE, then flies to the thread
  v.hasDrop = !!joined;
  v.dropSrc = joined ? KEEP_ART[joined] ?? '' : '';
  v.dropTag = joined && !KEEP_ART[joined] ? keepName(joined) : '';
  v.dropName = joined ? keepName(joined) : '';
  v.dropFly = fly;
  const ready = (count === 0 || done) && !mustCut;
  v.contCls = ready && !a.cont ? 'lit' : 'off';
  v.contAria = ready ? 'Continue to the map' : mustCut ? 'Cut one keepsake loose first' : 'Take one card first, or sharpen or cut one in your deck';
  v.cont = () => { if (ready && !a.cont) on.cont(); };
  return fill('reward', BOARD.reward!, v);
}
