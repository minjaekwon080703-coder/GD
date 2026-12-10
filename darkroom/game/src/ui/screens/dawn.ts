// Dawn, the loop reset and the voice's 10:00 call (board: Screen-dawn-and-call).
// One sequence on black card: 6:00, the rewind reel, the loop title card, the call. Then the night map.
// The voice's words are from Writing.md (Start-of-loop call).
import { NIGHT, STOP_NAME } from '../../data/night';
import { stopAt } from '../../engine/map';
import { maxNerve, type Night } from '../../engine/night';
import { placeArt, type Place } from '../backdrops';
import { BOARD } from '../boards.gen';
import { printOf } from '../night';
import { fill, raw, type Vals } from '../tpl';
import { esc } from '../util';

export type DawnPhase = 'six' | 'reel' | 'title' | 'call';
export interface Dawn {
  ph: DawnPhase;
  /** Letters of the call typed so far. */
  n: number;
  fast: boolean;
  rec: 'ring' | 'down';
  /** The whole call. */
  text: string;
  /** The hint line, which stays pinned on the night map. */
  hint: string;
  /** The loop that is about to start. */
  loop: number;
  /** Only the call (the first night of a case): there is no dawn before it. */
  callOnly: boolean;
  /** The first dawn of a case plays at full length. */
  noHurry: boolean;
  place: Place;
}

const FLAVOR: Record<number, string> = {
  1: 'Ten o’clock, Walter. You have until six.',
  2: 'You remember. Good. Most men wouldn’t.',
  3: 'Same rain. You’re the only thing in this city that changes.',
  4: 'Abrams asked for a pencil tonight. They gave him one.',
  5: 'You keep walking the same streets, Walter. So does somebody else.',
  6: 'The rain eases near the end. You’ve noticed.',
  7: 'Last time, Walter. After this, the night belongs to someone else.',
};
/** How the room works, in the voice's words on the first night (instead of a row of key hints on the screen). */
const ROOM = 'You know that room. Walk it the way you type: W, A, S, D. Your eyes go where your hand points. The map is on your table. Lean over it with the long key, pick up your hat, and set it down where you mean to go. Put a finger on anything that looks back at you.';
const POSTSCRIPT = ['I can hear him in your voice tonight.', 'Be careful what you lean on.', 'You’re starting to sound like the man in the photograph.'];

/** The hint the voice gives, by progress: the first row of Writing.md's table that fits what this build can know. */
function hintFor(n: Night, loop: number): string {
  const has = (id: string): boolean => n.run.memories.includes(id);
  const clues = ['why-i-did-it', 'how-i-did-it', 'when-i-did-it'].filter(has).length;
  if (loop === 1) return 'A man dies on the waterfront at a quarter past three. Be there.';
  if (clues >= 2) return 'Crane dies at a quarter past three because you once said a quarter past three. Say something else this time. Iron Mike stands in the way.';
  if (!has('the-negative') && n.run.sightings.some((s) => s.startsWith('deacon'))) return 'He kept the original, Walter. Men like him keep everything.';
  if (!has('why-i-did-it') && has('how-i-did-it')) return 'His widow keeps a table at the hotel bar until one. She kept his last story too.';
  if (!has('how-i-did-it')) return 'There’s a man up in the Hills who still develops late. Ask him what he pasted.';
  if (!has('why-i-did-it')) return 'His widow keeps a table at the hotel bar until one. She kept his last story too.';
  if (!has('when-i-did-it')) return 'The man who owns the Courier paid for something once. It wasn’t the paper.';
  return 'You were late. He wasn’t.';
}

/** What the voice says as loop `loop` starts. `n` is the night that just ended (or the one starting, on the first night). */
export function callFor(n: Night, loop: number): { text: string; hint: string } {
  const hint = hintFor(n, loop), lines = [FLAVOR[loop], loop === 1 ? ROOM : '', hint].filter((x): x is string => !!x);
  if (n.run.guilt >= NIGHT.highGuilt) lines.push(POSTSCRIPT[loop % POSTSCRIPT.length]!);
  return { text: lines.join('\n\n'), hint };
}

const HILL = ['blobs/65f9ea65b5de1617a65f44706f9ae3b2.webp', 'blobs/d8b13788663939c71e9855c82e213459.webp'] as const;
const FRAME = 197.6;

/** The night as film frames: each stop walked to, with its time on the film edge. */
function frames(n: Night): { html: string; count: number } {
  const edge = (clock: number): string => { const t = (22 * 60 + clock) % (24 * 60), h = Math.floor(t / 60) % 12 || 12; return `[${h} ${String(t % 60).padStart(2, '0')}]`; };
  const fr = (src: string, time: string, alt: string): string => `<div class="fr"><img src="${src}" alt="${esc(alt)}"><span>${time}</span></div>`;
  const arrivals = n.log.filter((l) => /^Row \d+, /.test(l.text));
  let html = '', count = 0;
  n.path.forEach(([row, lane], i) => {
    const stop = stopAt(n.map, row, lane), at = arrivals[i];
    if (!stop) return;
    html += fr(printOf(stop.kind), edge(at ? at.clock : 0), STOP_NAME[stop.kind]); count++;
  });
  const last = n.path[n.path.length - 1], end = last ? stopAt(n.map, last[0], last[1]) : undefined;
  html += fr(end ? printOf(end.kind) : 'game/map/print-blank.webp', '[6 00]', 'Six o’clock'); count++;
  return { html, count };
}

export function dawnHtml(n: Night, d: Dawn, hurry: () => void): string {
  const art = placeArt(d.place), street = d.place.kind !== 'room';
  const fr = d.ph === 'reel' ? frames(n) : { html: '', count: 0 }, w = Math.round(40 + fr.count * FRAME);
  const mems = n.run.memories.length, typed = d.text.slice(0, d.n);
  const v: Vals = {
    phSix: d.ph === 'six', phReel: d.ph === 'reel', phTitle: d.ph === 'title', phCall: d.ph === 'call', phMap: false,
    placeSrc: street ? art.place : HILL[0], groundSrc: street ? art.ground : HILL[1], showClip: true, koStamp: false, lidCls: '',
    hd: 180, md: 0, clockStamp: '[6:00 A.M.]', reelFast: d.fast ? 'fast' : '',
    frames: raw(fr.html), reelW: w, reelFrom: -Math.max(0, w - 784), reelTo: 510,
    loop: d.loop, memOne: mems === 1, memFour: mems > 1, memCount: `${mems} ${mems === 1 ? 'MEMORY' : 'MEMORIES'}`, nerve: maxNerve(n), seen: `${n.run.nerveBonus} OF 7`,
    typed, curOn: d.n < d.text.length, recCls: d.rec, showPlace: false, callTime: '[10:00 P.M.]',
    choices: [], afterNote: false, afterText: '',
    hurry, hurryCls: d.noHurry ? 'no' : '', hurryAria: d.noHurry ? 'The first dawn of a case plays at full length' : 'Click to hurry',
  };
  return fill('dawn', BOARD.dawn!, v);
}
