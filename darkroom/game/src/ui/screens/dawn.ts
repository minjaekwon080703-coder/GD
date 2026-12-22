// Dawn, the loop reset and the voice's 10:00 call (board: Screen-dawn-and-call).
// One sequence on black card: 6:00, the rewind reel, the loop title card, the call. Then the night map.
// The voice's words are from Writing.md (Start-of-loop call).
import { RELIC } from '../../data/relics';
import { EXHIBIT_ART } from '../exhibits';
import { lifeOn } from '../../engine/night';
import { PAPER, PAPER_LOOP } from '../../data/crosslinks';
import { KEEPSAKE, NIGHT, STOP_NAME } from '../../data/night';
import { stopAt } from '../../engine/map';
import { boonsFor, canKeepDead, keepOneFrom, keepsKeepsakes, johnRunAfter, johnTank, maxNerve, pruittRoom, type Boon, type Night } from '../../engine/night';
import { PRUITT_OPENING } from '../../data/pruitt-lines';
import { CARDS, kesslerDeck } from '../../data/cards';
import { RAY_BEDROOM, RAY_WAKE, SHAW_TABLE, SHAW_WARNINGS_TEXT } from '../../data/ray-lines';
import { loyaltyTier } from '../../data/ray-night';
import { COUNTING_ROOM, DEACON_DAWN, LEDGER_LINES, PRAYER } from '../../data/nora-lines';
import { UNDERTOW, undertowTier } from '../../data/nora-night';
import { looseCardHtml } from '../card';
import { KEEP_ART, keepName } from './reward';
import { placeArt, type Place } from '../backdrops';
import { BOARD } from '../boards.gen';
import { printOf } from '../night';
import { fill, raw, type Vals } from '../tpl';
import { esc } from '../util';

export type DawnPhase = 'six' | 'keep' | 'reel' | 'title' | 'call';
export interface Dawn {
  ph: DawnPhase;
  /** The card picked to keep (its uid); the KEEP stamp hangs over it until pressed. */
  keepSel?: number;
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
  /** The blessing at dusk (loop 2 on): the call ends with tips to pick from. */
  boon?: { show: boolean; pick?: Boon; picking?: boolean; id?: string };
  /** This step's animation has played: it waits for Enter or a click (nothing moves the story on by itself). */
  ready?: boolean;
}

/** The voice's deals (Gameplay.md, The blessing at dusk). Dec 19: each a gain and a catch, short and direct. */
const B = NIGHT.boon;
export const BOON_TIP: Record<Boon, { strip: string; line: string }> = {
  blood: { strip: 'BLOOD MONEY', line: `+$${B.bloodCash}. Your Guilt rises.` },
  silver: { strip: 'SILVER PRINT', line: 'A silver card joins your deck tonight. Heat rises.' },
  remove: { strip: 'CLEAN SLATE', line: 'Remove 1 card tonight. You start with $0.' },
  coffee: { strip: 'HOT COFFEE', line: '+1 Nerve on turn 1 of every fight tonight. A Wound joins your deck.' },
  crowd: { strip: 'WRONG CROWD', line: `Your next ${B.softFights} opponents start ${B.soft} weaker. Your Guilt rises.` },
  feet: { strip: 'FAST FEET', line: `Your next ${B.freeStops} stops cost no time. A Wound joins your deck.` },
  lielow: { strip: 'LIE LOW', line: `No Heat rises tonight. Your next ${B.hardFights} opponents start ${B.soft} stronger.` },
  photos: { strip: 'TWO PHOTOS', line: '2 random photo cards join your deck, plus 1 Dirty card.' },
};
/** A deal's name and line. */
export const boonText = (b: Boon, _guilt = 0): { strip: string; line: string } => BOON_TIP[b];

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
const ROOM = 'You know this room, Walter. Four keys walk you through it: W, A, S, D. Your head turns where your hand goes. The city’s laid out on your table. Lean over it with the long bar, lift your hat, and set it down where you mean to be. Put a finger on anything worth a second thought. And when the print’s too small for those old eyes, hold Z: your glass comes up close for as long as you hold it.';
// The voice mentions the weather, so the window and the night's rules are taught by the call (PLACEHOLDER lines).
const WEATHER_LINE: Partial<Record<Night['weather'], string>> = {
  rain: 'Rain tonight. Crossing town will take you longer, but nobody looks twice at a man in the rain.',
  fog: 'Fog off the bay. You won’t see the places you know until you’re on top of them.',
};
const POSTSCRIPT = ['I can hear him in your voice tonight.', 'Be careful what you lean on.', 'You’re starting to sound like the man in the photograph.'];

/** The hint the voice gives, by progress: the first row of Writing.md's table that fits what this build can know. */
function hintFor(n: Night, loop: number): string {
  const has = (id: string): boolean => n.run.memories.includes(id);
  const clues = ['why-i-did-it', 'how-i-did-it', 'when-i-did-it'].filter(has).length;
  if (loop === 1) return 'A man dies on the waterfront at a quarter past three. Be there.';
  const r = n.run, last = loop - 1;
  if (r.warnedLoop === last) return 'You pointed at the wrong man. The city found another one. It always does.';
  if (n.craneSaved) return 'He talked, Walter. He named everyone but you. The precinct opens its doors after a quarter past three. Mickey will be on the steps.';
  if (clues === 2) return 'Crane dies at a quarter past three because you once said a quarter past three. Say something else this time. Iron Mike stands in the way.';
  if (r.stage2 && r.stage2Loop === last) return 'You caught the man who did it tonight. Now ask who did it the first time.';
  if (!r.stage2 && n.stats.suspects.nobody === 'broken') return 'Mickey wants it closed. Ask yourself why a cop is in such a hurry to go home.';
  if (clues >= 3 && r.accused !== 'him') return 'Three strings and one empty slot on your wall, Walter. Pin somebody to it.';
  if (clues >= 2) return 'Crane dies at a quarter past three because you once said a quarter past three. Say something else this time. Iron Mike stands in the way.';
  if (!has('the-negative') && n.run.sightings.some((s) => s.startsWith('deacon'))) return 'He kept the original, Walter. Men like him keep everything.';
  if (!has('why-i-did-it') && has('how-i-did-it')) return 'His widow keeps a table at the hotel bar until one. She kept his last story too.';
  if (!has('how-i-did-it')) return 'There’s a man up in the Hills who still develops late. Ask him what he pasted.';
  if (!has('why-i-did-it')) return 'His widow keeps a table at the hotel bar until one. She kept his last story too.';
  if (!has('when-i-did-it')) return 'The man who owns the Courier paid for something once. It wasn’t the paper.';
  return 'You were late. He wasn’t.';
}

/** Ray's game has no voice. Loop 1 opens in Shaw's kitchen at 9:52; every dawn after, Ray wakes, and Shaw at the
 *  kitchen table warns him off the thing he most needs to do next (Script - Ray Doyle, sections 1 and 2). */
const KITCHEN = [
  '9:52. Pop’s kitchen. He’s in his blues tonight. He hasn’t worn them since the funeral.',
  'Shaw: They want a lieutenant at the gate at six. I’ll be home for breakfast.',
  'Shaw: You still got the tin. Don’t show it to anybody tonight. You flash that in a back room, they shut like a clam. And they talk, Ray. Next door you knock on, they’re ready for you.',
  'Then I won’t ask like a cop. Front of the card’s for the precinct. Typed, the way they taught us. The back’s for me.',
  'Shaw: Walt Kessler’s out tonight. Don’t go near him. Leave the radio alone, will you. It keeps me up. Be home by six.',
  '10:00. The door shuts. I go and find the man who put my handwriting on a lie.',
];
function shawWarning(n: Night, loop: number): string {
  const rr = n.run.ray!, rooms = rr.rooms, trail = rr.trail.length, W = SHAW_WARNINGS_TEXT;
  const say = (i: number): string => W[i]![1]!;
  if (loop === 1) return say(0);
  if (rr.carbon) return '(He looks at the stairs, then at his coffee. He says nothing.)';
  if (rr.lastF2F === 'beat' || rr.lastF2F === 'bolt') return say(1);
  if (rr.lastF2F === 'missed') return say(2);
  if (trail < 3) return say(3);
  if (!rr.trail.includes('r-the-chapel')) return say(4);
  if (!rooms.includes('photo')) return say(5);
  if (!rooms.includes('radio')) return say(6);
  if (!rooms.includes('typewriter')) return say(7);
  return say(8);
}
export function rayCallFor(n: Night, loop: number): { text: string; hint: string } {
  const tier = loyaltyTier(n.run.ray?.loyalty ?? 70);
  const hint = shawWarning(n, loop).replace(/^\(|\)$/g, '');
  if (loop === 1) return { text: [...KITCHEN, RAY_BEDROOM[0]!].join('\n\n'), hint };
  const wake = RAY_WAKE[Math.min(loop - 1, RAY_WAKE.length) - 1]!;
  const table = SHAW_TABLE[Math.min(loop - 1, SHAW_TABLE.length) - 1]![tier]!;
  return { text: [wake, `Shaw: ${table}`, `Shaw: ${hint}`, RAY_BEDROOM[Math.min(loop - 1, 2)]!].join('\n\n'), hint: `Shaw: ${hint}` };
}

/** Nora's game has no voice either. Loop 1 opens in the counting room at 9:50; every dawn after, she kneels at the
 *  six o'clock prayer beside the Deacon, he has a word for her by how deep she is, and at ten o'clock one line in
 *  the day's ledger, in a hand that isn't hers, is the hint (Script - Nora Malone, sections 1 and 2). */
const COUNTING = [
  '9:50. Thursday’s take, counted twice. It’s out by three dollars. It’s always out by three dollars, Dewey. Somebody at the club thinks I can’t add.',
  'Deacon: Still here, child. You’ll go blind on my arithmetic. You know what this book is, Nora? It’s not money. It’s who owes. Every man in this city owes somebody. You only have to write it down, and wait.',
  'Deacon: And when it comes due, you call it in. All of it, at once. A small debt is a nuisance. A column of them is a sermon.',
  'And if they hit back first?',
  'Deacon: Then the account’s settled, and you start a new page. A debt doesn’t survive a fist, child. That’s the only mercy on the waterfront.',
  'He sets a fold of bills on the blotter. Take it or don’t. The water’s deep either way. Every dollar of his I’ve ever taken, I can feel round my ankles.',
  '10:00. He’s gone to the club. I’ve got eight hours, and a ledger with my brother’s name in it somewhere. I’m going to find out who drowned you, Dewey. And then I’m going to send them a bill.',
];
function ledgerLine(n: Night, loop: number): string[] {
  const nr = n.run.nora!, rooms = nr.rooms, L = LEDGER_LINES;
  const sightings = n.nora?.sightings ?? 0;
  const pick = (): string[] => {
    if (loop === 1) return L[0]!;
    if (!nr.seen && nr.undertow < UNDERTOW.deep) return L[1]!;
    if (nr.seen && sightings === 0) return L[2]!;
    if (nr.seen && sightings < 2) return L[3]!;
    if (!rooms.includes('hymns')) return L[4]!;
    if (!rooms.includes('adder')) return L[5]!;
    if (!rooms.includes('window')) return L[6]!;
    if (!rooms.includes('ledger')) return L[7]!;
    return L[3]!;
  };
  return pick();
}
export function noraCallFor(n: Night, loop: number): { text: string; hint: string } {
  const nr = n.run.nora!, [, entry, read] = ledgerLine(n, loop);
  const hint = `The ledger: ${entry} ${read}`;
  if (loop === 1) return { text: [...COUNTING, `In the day’s ledger, a line in a hand that isn’t mine. ${entry}`, read!].join('\n\n'), hint };
  const p = PRAYER[Math.min(loop, PRAYER.length) - 1]!, tier = (['Shallow', 'Deep', 'Under'] as const)[undertowTier(nr.undertow)];
  const mine = nr.seen && p[2] && p[2] !== '(n/a)' ? p[2] : p[1]!;
  const deacon = DEACON_DAWN[tier]![(loop - 2) % DEACON_DAWN[tier]!.length]!;
  const lines = ['Six o’clock. The rail. The Deacon kneels beside me.', `Deacon: ${p[0]}`, mine, `Deacon: ${deacon}`];
  if (nr.undertow >= UNDERTOW.under) lines.push('One of my cards is gone this morning. Not in my coat, not in the books. The bay kept it. I don’t think it gives things back.');
  lines.push(COUNTING_ROOM[Math.min(loop - 1, 2)]!, `10:00. A line in the day’s ledger, in a hand that isn’t mine. ${entry}`, read!);
  return { text: lines.join('\n\n'), hint };
}

/** John Doe wakes in the drunk tank (Script - John Doe, sections 1 and 2). The blotter line is his hint. */
const TANK_OPENING = [
  'Bricks. A drain. A bench I slept on, by the shape of my neck.',
  'Sergeant: Rise and shine, John Doe. Ten o’clock. Your property. One flask, dented, empty. One pencil. Eleven cents.',
  'I give the flask a shake. Empty. Somebody’s gonna fix that.',
  'Sergeant: And Doe. The lieutenant wants you held. There’s prowl cars out with your description. Keep off the main streets.',
];
export function johnCallFor(n: Night, loop: number): { text: string; hint: string } {
  const jr = n.john && loop > n.run.loop ? johnRunAfter(n) : n.run.john!;
  const t = johnTank(jr, loop), hint = t.blotter.length ? `The blotter: ${t.blotter.join(' ')}` : '';
  if (loop === 1) return { text: [...TANK_OPENING, ...t.blotter.map((b) => `The blotter, upside down through the bars: ${b}`)].join('\n\n'), hint };
  const lines = ['Six o’clock. A bell somewhere. Then bricks, and the drain.', t.wake, ...(t.shaw ? [`Shaw, at the bars: ${t.shaw}`] : []), `Sergeant: ${t.sarge}`,
    ...t.blotter.map((b) => `The blotter, upside down through the bars: ${b}`)];
  return { text: lines.join('\n\n'), hint };
}

/** Harold Pruitt: 10:00 on Coyle's pier on the first night; after that, dawn in the attorney room (Script - Harold Pruitt,
 *  sections 1 and 2): Abrams behind the glass, the room, and the friend's note under the door (his hints). */
export function pruittCallFor(n: Night, loop: number): { text: string; hint: string } {
  const unq = (s: string): string => s.replace(/^\([^)]*\)\s*/, '');
  const said = (rows: string[][] | undefined): string[] => (rows ?? []).filter(([, l]) => l && !/^\(.*\)$/.test(l)).map(([who, l]) => (who === 'Pruitt' ? unq(l!) : `${who}: ${unq(l!)}`));
  if (loop === 1) return { text: [...said(PRUITT_OPENING.pier), ...said(PRUITT_OPENING.pierTells)].join('\n\n'), hint: '' };
  const was = pruittRoom(n.run, loop - 1), now = pruittRoom(n.run, loop);
  const lines = loop === 2 ? said(PRUITT_OPENING.dawn) : ['5:40. The attorney room. A silhouette sits down behind the frosted glass.', `Abrams: ${was.abrams[0]}`, ...(was.abrams[1] ? [was.abrams[1]] : []), 'The bell. Six o’clock. Then fish in the air, and a dying man saying "you my lawyer?"'];
  lines.push(now.room);
  const hint = now.note ? `${now.note.hand ? 'A note in a sloping hand' : 'A typed line'} under the door: "${now.note.text}" ${now.note.reply}` : '';
  lines.push(hint || `An envelope under the door. ${now.money}`);
  return { text: lines.join('\n\n'), hint };
}

/** What the voice says as loop `loop` starts. `n` is the night that just ended (or the one starting, on the first night). */
export function callFor(n: Night, loop: number): { text: string; hint: string } {
  const c = heroCallFor(n, loop);
  // One world: a name from another game on the room's papers, once, at the dawn that starts loop 3.
  return loop === PAPER_LOOP ? { ...c, text: `${c.text}\n\n${PAPER[n.run.hero ?? 'kessler']}` } : c;
}
function heroCallFor(n: Night, loop: number): { text: string; hint: string } {
  if (n.run.hero === 'ray') return rayCallFor(n, loop);
  if (n.run.hero === 'nora') return noraCallFor(n, loop);
  if (n.run.hero === 'john') return johnCallFor(n, loop);
  if (n.run.hero === 'pruitt') return pruittCallFor(n, loop);
  const hint = hintFor(n, loop), lines = [FLAVOR[loop], loop === 1 ? ROOM : '', hint].filter((x): x is string => !!x);
  if (n.run.guilt >= NIGHT.highGuilt) lines.push(POSTSCRIPT[loop % POSTSCRIPT.length]!);
  if (WEATHER_LINE[n.weather]) lines.push(WEATHER_LINE[n.weather]!);
  return { text: lines.join('\n\n'), hint };
}

const HILL = ['blobs/65f9ea65b5de1617a65f44706f9ae3b2.webp', 'blobs/d8b13788663939c71e9855c82e213459.webp'] as const;
const FRAME = 290; // a frame and its gap (rewind.css, Dec 18: bigger strip)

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

// the hand on the receiver at the 10:00 call: each playable's own (Stock photos, see art/game/kit/SOURCES.md)
const CALL_HAND: Record<string, string> = {
  kessler: 'blobs/fa68b6f30851a9d6136108d303dcd673.webp', ray: 'game/ray/call-hand.webp', nora: 'game/nora/call-hand.webp',
  john: 'game/john/call-hand.webp', pruitt: 'game/pruitt/call-hand.webp',
};

/** The rest of the word being typed: it is there unseen, so a word never starts on one line and jumps to the next. */
export const wordRest = (text: string, n: number): string => (n > 0 && /\S/.test(text[n - 1]!) ? /^\S*/.exec(text.slice(n))![0] : '');

export function dawnHtml(n: Night, d: Dawn, hurry: () => void, boonGo: (b: Boon) => void = () => {}): string {
  const art = placeArt(d.place), street = d.place.kind !== 'room';
  const fr = d.ph === 'reel' ? frames(n) : { html: '', count: 0 }, w = Math.round(40 + fr.count * FRAME);
  const mems = n.run.memories.length, typed = d.text.slice(0, d.n);
  const v: Vals = {
    phSix: d.ph === 'six' || d.ph === 'keep', phReel: d.ph === 'reel', phTitle: d.ph === 'title', phCall: d.ph === 'call', phMap: false,
    placeSrc: street ? art.place : HILL[0], groundSrc: street ? art.ground : HILL[1], showClip: d.ph !== 'keep', koStamp: false, lidCls: '',
    hd: 180, md: 0, clockStamp: '[6:00 A.M.]', reelFast: d.fast ? 'fast' : '',
    frames: raw(fr.html), reelW: w, reelFrom: -Math.max(0, w - 900), reelTo: 440,
    loop: d.loop, memOne: mems === 1, memFour: mems > 1, memCount: `${mems} ${mems === 1 ? 'MEMORY' : 'MEMORIES'}`, nerve: maxNerve(n), seen: `${n.run.nerveBonus} OF 7`,
    typed: d.boon?.picking ? '' : typed, curOn: !d.boon?.picking && !(d.boon?.show && !d.boon.pick), recCls: d.rec, recSrc: CALL_HAND[n.run.hero ?? 'kessler'] ?? CALL_HAND.kessler, showPlace: false, callTime: '[10:00 P.M.]',
    choices: d.ph === 'call' && d.boon?.show && !d.boon.pick && !d.boon.picking ? boonsFor({ seed: n.seed, run: { ...n.run, loop: d.loop } }).map((b, i, all) => ({
      t: `${boonText(b, n.run.guilt).strip}: ${boonText(b, n.run.guilt).line}`, go: () => boonGo(b),
      x: Math.round(640 - all.length * 140 + i * 280 + 20), r: [-2, 1, -1][i % 3],
    })) : [],
    afterNote: !!(d.ph === 'call' && d.boon?.show && !d.boon.pick && !d.boon.picking), afterText: 'One night. Take one.',
    hurry, hurryCls: d.noHurry ? 'no' : '', hurryAria: d.noHurry ? 'The first dawn of a case plays at full length' : 'Click to hurry',
  };
  // once the last word is typed the cursor turns into the continue mark: Enter or a click hangs up
  const waiting = d.ph === 'call' && d.n >= d.text.length && d.rec !== 'down';
  const more = d.ready && d.ph !== 'call' && d.ph !== 'keep' ? '<i class="dawn-more" aria-hidden="true"></i>' : '';
  let html = fill('dawn', BOARD.dawn!, v)
    .replace('<span class="cur"></span>', `<span class="cur${waiting ? ' more' : ''}"></span><i class="wordrest">${esc(wordRest(d.text, d.n))}</i>`);
  // Dec 18: Kessler's keepsakes stay with him, so the lighter no longer burns under LOST; they show under KEPT instead.
  const coat = d.ph === 'title' && keepsKeepsakes(n.run);
  if (coat) html = html.replace('[DECK] [CASH] [KEEPSAKES] [HEAT]', '[DECK] [CASH] [HEAT]').replace(`<div class="ash burn" style="left: 580px;`, `<div class="ash burn" style="display: none; left: 580px;`);
  return html + more + (d.ph === 'keep' ? keepHtml(n, d.keepSel) : d.ph === 'title' ? keptCardHtml(n) + (coat ? coatHtml(n) + exhibitsKeptHtml(n) : '') : d.ph === 'call' && d.boon?.picking ? leaveHtml() : '');
}

/** The chapel tip: pick one card of tomorrow's starting deck to leave behind. */
export function leaveHtml(): string {
  const ids = [...new Set(kesslerDeck())];
  let h = '<div style="position:absolute;inset:0;z-index:20;background:rgba(10,10,10,.96)">' +
    `<div style="position:absolute;left:320px;top:150px;width:860px;font-family:'Courier Prime',monospace;font-size:17px;line-height:25px;color:#c9c1b0">${esc(BOON_TIP.remove.line)}</div>`;
  ids.forEach((id, i) => {
    const x = Math.round(640 - (ids.length * 106 - 14) / 2 + i * 106);
    h += `<button data-act="boon-card" data-id="${id}" aria-label="leave ${esc(id.replace(/-/g, ' '))} behind" style="position:absolute;left:${x}px;top:230px;width:92px;height:138px;padding:0;border:0;background:none;cursor:pointer;rotate:${[-3, 2, -1, 3, -2][i % 5]}deg">` +
      `<div style="transform:scale(.46);transform-origin:0 0;width:200px;height:300px;pointer-events:none">${looseCardHtml(id, 90 + i)}</div></button>`;
  });
  return h + '</div>';
}

/** The KEPT row: the card from a dead night, beside the memories and the rest. */
function keptCardHtml(n: Night): string {
  const id = n.run.kept?.[n.run.kept.length - 1] ?? n.run.deadCard;
  if (!id) return '';
  return `<div style="position:absolute;inset:0;pointer-events:none;z-index:3"><div style="position:absolute;left:1000px;top:196px;rotate:4deg;animation:fadein--dawn .5s .6s both"><div style="transform:scale(.36);transform-origin:0 0;width:200px;height:300px">${looseCardHtml(id, 77)}</div></div>` +
    `<div style="position:absolute;left:990px;top:316px;animation:fadein--dawn .5s .6s both"><span style="font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#e0e0e0;display:inline-block;transform:rotate(-2deg);white-space:nowrap">[KEPT]</span></div></div>`;
}

/** Kessler's keepsakes under KEPT (Dec 18): they go into his coat, not the ashes. Fanned at the right end of the row. */
function coatHtml(n: Night): string {
  const ks = n.keepsakes.slice(0, 5);
  if (!ks.length) return '';
  let h = '<div style="position:absolute;inset:0;pointer-events:none;z-index:3">';
  ks.forEach((k, i) => {
    const x = 1096 + i * 34, r = [-8, 5, -3, 7, -5][i % 5], art = KEEP_ART[k];
    h += `<div style="position:absolute;left:${x}px;top:${200 + (i % 2) * 14}px;rotate:${r}deg;animation:fadein--dawn .5s ${(0.75 + i * 0.12).toFixed(2)}s both;filter:drop-shadow(0 4px 5px rgba(0,0,0,.8))">` +
      (art ? `<img src="${art}" alt="${esc(keepName(k))}" style="display:block;width:58px;height:96px;object-fit:contain">`
        : `<div style="width:58px;padding:4px 3px;background:#a4a4a4;font-family:'Top Secret',monospace;font-size:10px;line-height:11px;color:#151515;text-align:center">${esc(keepName(k))}</div>`) + '</div>';
  });
  return h + `<div style="position:absolute;left:1092px;top:316px;animation:fadein--dawn .5s .9s both"><span style="font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#e0e0e0;display:inline-block;transform:rotate(-2deg);white-space:nowrap">[${ks.length} KEEPSAKE${ks.length === 1 ? '' : 'S'}]</span></div></div>`;
}

/** The exhibits stay too (Dec 22): laid out in a row under the rest, all of them, with how many there are. */
function exhibitsKeptHtml(n: Night): string {
  const ids = [...(n.relics ?? [])];
  if (!ids.length) return '';
  const w = ids.length <= 14 ? 50 : ids.length <= 24 ? 38 : 28;
  return '<div class="ex-kept">' + ids.map((id, i) => `<img src="${EXHIBIT_ART[id] ?? ''}" alt="${esc(RELIC[id]?.name ?? id)}" style="width:${w}px;height:${w}px;rotate:${[-6, 4, -2, 7, -4][i % 5]}deg;animation-delay:${(0.9 + i * 0.05).toFixed(2)}s">`).join('') +
    `<b>[${ids.length} EXHIBIT${ids.length === 1 ? '' : 'S'}, ALL KEPT]</b></div>`;
}

/** Can anything come back from tonight? (The dead night's card: Gameplay.md.) */
export const canKeepAny = (n: Night): boolean => n.deck.some(canKeepDead);

// A card from a dead night (Dec 13, 2026: kept for good, up to 3). Kessler's own words lead into it.
// Click a card: a KEEP stamp slams in over it; press the stamp to keep it.
const KEEP_LINE = 'Six o’clock. It all goes back in the box: the cash, the bruises, the cards I played. Almost all of it. One thing stays in my coat pocket, every night from now on. I get to pick it.';
function keepHtml(n: Night, sel?: number): string {
  const cards = n.deck.filter(canKeepDead);
  const seen = new Set<string>(), uniq = cards.filter((c) => { const k = `${c.id}|${c.up ? 1 : 0}|${c.finish ?? ''}`; if (seen.has(k)) return false; seen.add(k); return true; });
  const per = Math.min(9, uniq.length), w = 106, gap = 18, rows = Math.ceil(uniq.length / per);
  const kept = n.run.kept ?? [], full = kept.length >= NIGHT.keptMax;
  let h = `<div class="keepdead${keepOneFrom(n).length ? ' two' : ''}" style="position:absolute;inset:0;z-index:4">` +
    `<div class="voice" style="position:absolute;left:140px;top:150px;width:1000px;font-family:'Courier Prime',monospace;font-size:19px;line-height:27px;color:#e6dfcf">${esc(KEEP_LINE)}</div>` +
    `<div class="kd-count">KEPT ${kept.length} OF ${NIGHT.keptMax}${kept.length ? ': ' + kept.map((id) => esc(CARDS[id]?.name ?? id) + (n.run.keptUp?.[kept.indexOf(id)] ? ' (SHARP)' : '')).join(', ') : ''}${full ? `. A NEW ONE PUSHES OUT ${esc((CARDS[kept[0]!]?.name ?? '').toUpperCase())}` : ''}</div>` +
    // Dec 17 (combos over the case): one kept card sharpened for good each morning.
    // From loop 3 the sharpening is done at the office bench instead (Dec 19, data/life.ts).
    (kept.length && !n.keptSharpened && !lifeOn({ ...n.run, loop: n.run.loop + 1 }, 'bench') && kept.some((id, i) => !n.run.keptUp?.[i] && CARDS[id]?.canUpgrade !== false)
      ? `<div class="kd-sharpen"><span>SHARPEN ONE FOR GOOD:</span>${kept.map((id, i) => !n.run.keptUp?.[i] && CARDS[id]?.canUpgrade !== false ? `<button data-act="kept-sharpen" data-i="${i}" aria-label="sharpen ${esc(id.replace(/-/g, ' '))}">${esc((CARDS[id]?.name ?? id).toUpperCase())}</button>` : '').join('')}</div>`
      : n.keptSharpened ? `<div class="kd-sharpen"><span>SHARPENED THIS MORNING.</span></div>` : '');
  let stamp = '';
  uniq.forEach((c, i) => {
    const row = Math.floor(i / per), col = i % per, inRow = Math.min(per, uniq.length - row * per);
    const x = Math.round(640 - (inRow * (w + gap) - gap) / 2 + col * (w + gap)), y = 290 + row * 172 + (col % 2) * 6;
    const on = sel === c.uid;
    h += `<button class="kd-card${on ? ' on' : ''}" data-act="dead-sel" data-uid="${c.uid}" aria-label="pick ${esc(c.id.replace(/-/g, ' '))}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:159px;padding:0;border:0;background:none;cursor:pointer;rotate:${[-3, 2, -1, 3, -2][i % 5]}deg">` +
      `<div style="transform:scale(.53);transform-origin:0 0;width:200px;height:300px;pointer-events:none">${looseCardHtml(c.id, 80 + i, !!c.up, null, c.finish)}</div></button>`;
    if (on) stamp = `<button class="kd-stamp" data-act="dead-keep" data-uid="${c.uid}" aria-label="keep ${esc(c.id.replace(/-/g, ' '))}" style="left:${x + w / 2}px;top:${y + 52}px"><span>KEEP</span></button>`;
  });
  // John and Pruitt (Dec 22): one keepsake comes too. It stays in the coat until another is picked.
  const ks = keepOneFrom(n).filter((id) => KEEP_ART[id]);
  if (ks.length) {
    const step = Math.min(74, Math.floor(420 / ks.length));
    h += `<div class="kd-ks"><span>AND ONE KEEPSAKE${n.run.oneKept && ks.includes(n.run.oneKept) ? ': ' + esc(keepName(n.run.oneKept)) : ''}</span>` +
      ks.map((id, i) => `<button data-act="keep-one" data-k="${id}" class="${n.run.oneKept === id ? 'on' : ''}" title="${esc(`${KEEPSAKE[id]?.name ?? id}: ${KEEPSAKE[id]?.text ?? ''}`)}" aria-label="keep ${esc(KEEPSAKE[id]?.name ?? id)}" style="left:${i * step}px"><img src="${KEEP_ART[id]}" alt=""></button>`).join('') + '</div>';
  }
  h += stamp + `<button class="kd-none" data-act="dead-keep" data-uid="" aria-label="keep nothing" style="position:absolute;left:566px;top:${312 + rows * 172}px">[EMPTY POCKETS]</button>`;
  return h + '</div>';
}
