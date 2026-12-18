// The screen after a fight (board: Screen-reward). The place stays, the opponent is slumped or gone,
// and what the fight gave you lies in front of you: the offered cards, a clue, a memory, cash,
// a mini boss's keepsake. Nothing is skipped: a card must be taken. Taking it moves straight on (app.ts REWARD_DO.take); CONTINUE is only for a
// reward with no cards, or after cutting a keepsake loose.
import { CARDS } from '../../data/cards';
import { KEEPSAKE } from '../../data/night';
import { keepsakeSlots, type Night, type Offer } from '../../engine/night';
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
}

const B = (id: string): string => `blobs/${id}.webp`;
/** The keepsakes that have a cut-out. The others hang as a paper tag with their name until they are drawn. */
export const KEEP_ART: Record<string, string> = {
  lighter: B('6760d212963c178c10342184b758bc41'), 'pocket-watch': B('cdd0ccc8a4830a15941ea2795dab60a7'),
  notebook: B('ea56a26e528ce2698b112a85270ea9fc'), clipping: B('270051ea1c9a38672023e47228d9051e'),
  'old-badge': 'game/kit/old-badge.webp',
  // the other heroes' keepsakes: cut-out Adobe Stock photos (Dec 17, art/game/keeps)
  badge: 'game/kit/old-badge.webp', 'funeral-card': 'game/kit/funeral-card.webp', 'old-flask': 'game/props/bottle.webp', 'cigarette-case': 'game/kit/smokes.webp',
  'call-box-key': 'game/keeps/call-box-key.webp', 'calling-card': 'game/keeps/calling-card.webp', 'church-key': 'game/keeps/church-key.webp', 'coyle-brass': 'game/keeps/coyle-brass.webp',
  'dime': 'game/keeps/dime.webp', 'ferry-timetable': 'game/keeps/ferry-timetable.webp', 'handkerchief': 'game/keeps/handkerchief.webp', 'law-ring': 'game/keeps/law-ring.webp',
  'loupe': 'game/keeps/loupe.webp', 'pencil': 'game/keeps/pencil.webp', 'pitch-pipe': 'game/keeps/pitch-pipe.webp', 'press-card': 'game/keeps/press-card.webp',
  'red-pen': 'game/keeps/red-pen.webp', 'rosary': 'game/keeps/rosary.webp', 'spectacles': 'game/keeps/spectacles.webp', 'st-michael': 'game/keeps/st-michael.webp',
  'steno-pencil': 'game/keeps/steno-pencil.webp', 'stopped-watch': 'game/keeps/stopped-watch.webp', 'taped-knuckles': 'game/keeps/taped-knuckles.webp', 'tide-chart': 'game/keeps/tide-chart.webp',
  'visitors-pass': 'game/keeps/visitors-pass.webp', 'wanted-poster': 'game/keeps/wanted-poster.webp', 'whistle': 'game/keeps/whistle.webp',
  // Dec 18: made from photos already in the game (coin-toss card photo, notebook, can)
  hymnal: 'game/keeps/hymnal.webp', 'silver-dollar': 'game/keeps/silver-dollar.webp', 'cargo-hook': 'game/keeps/cargo-hook.webp',
};
const NO_ART = B('c2a5b54976c2480c82ec153b64124c65');
export const keepName = (id: string): string => (KEEPSAKE[id]?.name ?? id).replace(/^The /, '').toUpperCase();
/** A game card at the size a board asks for (the game's card is drawn 200 x 300). */
export const boardCard = (id: string, seed: number, up: boolean, scale: number): { html: string } =>
  raw(`<div class="bcard" style="--s:${scale}">${looseCardHtml(id, seed, up)}</div>`);

export interface RewardDo {
  pick: (i: number) => void; take: () => void; cut: (id: string) => void; cont: () => void;
}

export function rewardHtml(n: Night, a: After, on: RewardDo): string {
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
  // the offered cards, dealt in a row (the SHARPEN ONE / CUT ONE slips were taken out Dec 11, 2026)
  const count = a.offer.length;
  const done = a.taken;
  const x0 = 540 - (count - 1) * 124;
  v.offer = a.offer.map((o, i) => ({
    x: x0 + i * 248, y: 128, r: [-3, 1, 3, -1][i % 4], d: (0.08 + i * 0.12).toFixed(2), card: boardCard(o.id, 70 + i, !!o.up, 1), on: a.sel === i,
    cls: a.taken ? (a.sel === i ? 'gone' : 'dim') : a.sel === i ? 'sel' : a.sel != null ? 'dim' : '',
    aria: (CARDS[o.id]?.name ?? o.id) + (a.sel === i ? ', picked' : ''), pick: () => on.pick(i),
  }));
  v.showTake = a.sel != null && !a.taken;
  v.takeX = x0 + (a.sel ?? 0) * 216 + 84; // the middle of the picked card: TAKE IT is stamped in the air above it
  v.takeWord = 'TAKE IT';
  v.take = on.take;
  v.mustTake = count > 0 && !done && a.sel == null;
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
  v.contAria = ready ? 'Continue to the map' : mustCut ? 'Cut one keepsake loose first' : 'Take one card first';
  v.cont = () => { if (ready && !a.cont) on.cont(); };
  // the cash readout moves when the cash lands in it (tick.ts)
  // the cash on a real manila tag (paper-kit.css .ptag)
  return fill('reward', BOARD.reward!, v).replace(/<div style="([^"]*)">(<span [^>]*>CASH<\/span>)/g, '<div class="ptag" style="$1">$2')
    .replace('>CASH</span> <span style="', '>CASH</span> <span data-tick="cash" style="');
}
