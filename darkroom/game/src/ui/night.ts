// The night on screen: the pin-board map, the stops, the reward pick and the dawn sheet.
// It only builds HTML from a Night; every rule is in src/engine/night.ts.
import { RELIC, RELIC_N } from '../data/relics';
import { lifeData } from './screens/life';
import { CAT_SCENE } from '../data/cat';
import { catHtml, pawHtml } from './cat';
import { HEAT5, bossPlaces, heat5For, laddered, opened } from '../data/simplify';
import { loyaltyTier } from '../data/ray-night';
import { CARDS } from '../data/cards';
import { ITEM, KEEPSAKE, LANE_NAME, MOREAU_SCHEDULE, NIGHT, PRICE, STOP_NAME, type Lane, type StopKind , SUSPECTS, SUSPECT_IDS, type SuspectId } from '../data/night';
import { lanesOf, type Stop } from '../engine/map';
import { canLayLow, itemAt, sideOffer, johnDrunkNow, keepsakeSlots, noraTier, pruittTier, canUpgradeAt, heroItems, johnRoute, rayTier, clockLabel, guiltTier, type SceneKind, maxNerve, moreauAt, nobodyEncounter, pocketsOf, price, walkOptions, wounds, type Night, type StopState , suspectAt } from '../engine/night';
import { ENCOUNTERS, ENEMIES } from '../data/enemies';
import { hunter, photoState, radioNews } from '../data/office-signs';
import { looseCardHtml } from './card';
import { esc, label, sc } from './util';
import { typedHtml } from './typer';
import { JOHN, JOHN_STRANGER, JOHN_RIDDLES } from '../data/john-night';
import { RAY_RIDDLES } from '../data/ray-night';
import { NORA_RIDDLES } from '../data/nora-night';
import { PRUITT_RIDDLES } from '../data/pruitt-night';
import { RIDDLES, catTalks, hot, stepNight } from '../engine/night';
import { goalOf, talkSpent } from '../engine/pacing';
import { activeRules } from '../data/rules';
import { FACT_COUNT, PRUITT } from '../data/pruitt-night';
import { SAY_IT } from '../data/pruitt-lines';

/** What the night screen remembers between clicks (not rules: just which list is open). */
export interface NightUi { pick: 'remove' | 'upgrade' | 'dirty' | null; trade: number | null; test: boolean; crane: boolean; /** Pruitt pressed SAY IT once at the judge's house: the confirm shows. */ armed?: boolean; /** A pick that ends the case, clicked once: it asks again (playtest round 2). */ endArm?: string; /** A random event's choice that is picking cards: which one, and the cards so far. */ ev?: { i: number; uids: number[] } }
export const newNightUi = (test = false): NightUi => ({ pick: null, trade: null, test, crane: false });
export interface NightOpts { showGuilt: boolean; nerve: number; draw: number; seedText: string; hint?: string }

// Every stop's photograph (a face-down stop shows the blank print).
const PRINT: Partial<Record<StopKind, string>> = { fight: 'fight', diner: 'diner', pub: 'pub', studio: 'studio', chapel: 'chapel', evidence: 'precinct', flashback: 'flashback', hotel: 'hotel-bar', courier: 'courier', jazz: 'jazz-club', waterfront: 'waterfront', precinct: 'precinct', phone: 'phone',
  pawn: 'pawn', doctor: 'doctor', gym: 'gym', darkroom: 'darkroom', booth: 'booth', beat: 'beat', event: 'event' };
/** The five newest prints are inlined in the build (vite.config.ts INLINE), so they are named in full here. */
const INLINED: Record<string, string> = { pawn: 'game/map/print-pawn.webp', doctor: 'game/map/print-doctor.webp', gym: 'game/map/print-gym.webp', beat: 'game/map/print-beat.webp', event: 'game/map/print-event.webp',
  darkroom: 'game/map/print-darkroom.webp', booth: 'game/map/print-booth.webp' };
export const printOf = (kind: StopKind): string => INLINED[PRINT[kind] ?? ''] ?? `game/map/print-${PRINT[kind] ?? 'blank'}.webp`;

export const btn = (act: string, text: string, more = '', cls = ''): string => `<span class="btnwrap"><button class="pbtn ${cls}" data-act="${act}"${more}>${text}</button></span>`;
const money = (n: number): string => `$${n}`;
/** Minutes as hours and minutes, for the countdowns. */
const span = (m: number): string => (m >= 60 ? `${Math.floor(m / 60)}H ${m % 60}M` : `${Math.max(0, m)}M`);
/** A price on a button: the label font has no dollar sign, so it is set in the stamp font. */
const tag = (n: number): string => `<span class="d">$${n}</span>`;

// ------------------------------------------------------------ the left column: clock, Heat, cash, pockets, keepsakes
function sideHtml(n: Night, showGuilt: boolean): string {
  const h5 = heat5For(n.run.hero), hv = h5 ? n.heat * 2 : n.heat; // simplify #19: Kessler's meter runs 0 to 5
  const heatWord = hv === 0 ? 'NOBODY IS LOOKING' : hv <= 3 ? 'MUGGERS ABOUT' : hv <= 6 ? 'COPS ASKING' : "THE DEACON'S MEN";
  let h = '<div class="n-side">' +
    `<div class="n-clock" title="The night ends at 6:00 am."><img src="game/kit/clock-face.webp" alt=""><b>${esc(clockLabel(n.clock).replace(' ', '').toUpperCase())}</b></div>` +
    sc('note bt', 150, 30, 3, `LOOP <b>[${n.run.loop}]</b>`) +
    sc('note bt e2', 146, 62, -2, `ROW <b>[${n.row}]</b>`) +
    (n.crane ? sc('note bt lie', 150, 92, 2, '<b>[3:15]</b> CRANE IS DEAD', ' title="3:15 is a fixed point of every night. It has passed."')
      : sc('note bt', 150, 92, 2, `<b>[3:15]</b> IN <b>[${span(NIGHT.crane - n.clock)}]</b>`, ' title="3:15 am: Crane dies on the waterfront. It happens every night at this time, wherever you are."')) +
    sc('note bt', 146, 120, -1, `<b>[6:00]</b> IN <b>[${span(NIGHT.minutes - n.clock)}]</b>`, ' title="6:00 am: the night ends, wherever you are."') +
    (!opened(n.run, 'second') && !n.heat ? '' : h5 ? `<div class="n-notice h5${n.heat >= 4 ? ' hot' : ''}" title="Heat: the more of these are lit, the more likely they jump you on the way (${Math.round(HEAT5.perPip * 100)}% a light, twice when you cross lanes)."><span>HEAT</span><b class="pips">${Array.from({ length: HEAT5.max }, (_, i) => `<em class="${i < n.heat ? 'on' : ''}"></em>`).join('')}</b><i>${heatWord}</i></div>` :
    `<div class="n-notice${n.heat >= NIGHT.hotPricesAt ? ' hot' : ''}" title="${n.john ? 'Heat: 4% chance a patrol catches you per point on every walk. A catch costs an hour. At 7 or more, shops charge $2 extra.' : 'Heat: 2% chance of an ambush per point on every walk, twice when you cross lanes. At 7 or more, shops charge $2 extra.'}"><span>HEAT</span><b>${n.heat}</b><i>${heatWord}</i></div>`) +
    `<div class="n-cash" title="The cash in your pocket."><img src="game/map/bills.webp" alt=""><i></i><u></u></div>` +
    sc('note bt cash', 32, 320, 5, `CASH <b>[${money(n.cash)}]</b>`) +
    sc('note bt e2', 142, 258, 2, `NERVE <b>[${maxNerve(n)}]</b>`) +
    (wounds(n).length ? sc('note bt lie', 142, 288, 1, `WOUNDS <b>[${wounds(n).length}]</b>`) : '') +
    (n.john ? sc(`note bt${n.john.drink >= 8 ? ' lie' : ''}`, 142, 318, -1, n.john.drink >= 8 ? 'SEEING DOUBLE' : n.john.drink >= 5 ? 'LIT' : n.john.drink >= 3 ? 'WARM' : 'DRY', ' title="How drunk John is. Lit (Drink 5 or more): the whole hand reads drunk. Seeing double: close to blacking out."') +
      (n.john.flaskFull ? sc('note bt e2', 32, 290, -3, 'FLASK FULL') : '') : '') +
    (n.coffee ? sc('note bt', 142, 318, -1, `NERVE UP <b>[${n.coffee > 50 ? 'ALL NIGHT' : n.coffee}]</b>`, ' title="Fights left with +1 Nerve on the first turn."') : '') +
    (n.jumped ? sc('note bt lie', 32, 266, -3, 'FOLLOWED', ' title="The men who want their bag back are waiting on your next walk."') : n.rides ? sc('note bt e2', 32, 266, -3, `FREE WALKS <b>[${n.rides}]</b>`, ' title="The police car: this many walks take no time."') : '') +
    (showGuilt ? sc('note lie', 142, 346, -2, `GUILT [${n.run.guilt}]`, ' title="Hidden from players. Shown because the test panel says so."') : '');
  h += '<div class="n-box" style="top:366px"><h5>POCKETS</h5>';
  for (let i = 0; i < pocketsOf(n); i++) {
    const it = ITEM[n.items[i] ?? ''];
    const usable = it && (it.use === 'map' || it.use === 'both');
    h += it
      ? `<span class="btnwrap"><button class="pbtn tiny${usable ? '' : ' off'}" data-act="n-item" data-id="${it.id}" title="${esc(it.text)}${usable ? ' Click to use it.' : it.use === 'walk' ? ' Used when you cross to another lane.' : ' Used in a fight.'}">${label(it.name)}</button></span>`
      : '<span class="n-empty">EMPTY</span>';
  }
  h += '</div><div class="n-box" style="top:478px"><h5>KEEPSAKES</h5>';
  for (const id of n.keepsakes) h += `<span class="sc note bt n-keep" data-k="${esc(id)}" title="${esc(KEEPSAKE[id]?.text ?? '')}"><i>${label(KEEPSAKE[id]?.name ?? id)}</i></span>`;
  h += '</div><div class="n-tools">' +
    btn('open', 'DECK', ' data-what="n-deck"', 'tiny') + btn('open', 'CASE BOARD', ' data-what="case"', 'tiny') + btn('open', 'NOTEBOOK', ' data-what="n-log"', 'tiny') + btn('open', 'PAUSE', ' data-what="pause"', 'tiny') +
    btn('open', 'HELP', ' data-what="help"', 'tiny') + btn('title', 'QUIT', '', 'tiny off') + '</div>';
  return `${h}</div>`;
}

// ------------------------------------------------------------ the map
const ROW_H = 112, HERE_Y = 592; // rows further apart (playtest Dec 13: the minutes tags crowded the prints)
const LANE_X: Record<Lane, number> = { docks: 420, downtown: 650, market: 742, hills: 880, street: 650 };
function laneX(lanes: Lane[], lane: Lane): number {
  if (lanes.length === 4) return lanes[3] === 'market' ? { docks: 390, downtown: 560, hills: 730, market: 905, street: 640 }[lane] : { docks: 400, downtown: 560, market: 720, hills: 880, street: 640 }[lane]; // Dec 18: Market street as the far right column
  return LANE_X[lane];
}
const rowY = (n: Night, row: number): number => HERE_Y - (row - n.row) * ROW_H;

function hoursOf(place: 'studio' | 'pub'): string {
  return MOREAU_SCHEDULE.filter((s) => s.place === place).map((s) => `${clockLabel(s.from)} to ${clockLabel(s.to)}`).join(', ');
}
/** "You are here": Kessler's hat, or the other hero's own sign (Dec 17: a symbol, not a head). */
export const HERE_SIGN: Record<string, { src: string; w: number }> = {
  ray: { src: 'game/kit/old-badge.webp', w: 0.77 }, nora: { src: 'game/kit/funeral-card.webp', w: 0.68 },
  john: { src: 'game/john/shot-full.webp', w: 0.8 }, pruitt: { src: 'game/kit/smokes.webp', w: 2.8073394 },
};
function herePin(n: Night, x: number, y: number): string {
  const hero = n.ray ? 'ray' : n.nora ? 'nora' : n.john ? 'john' : n.pruitt ? 'pruitt' : '';
  const sign = HERE_SIGN[hero];
  return sign ? `<img class="n-hat sign" src="${sign.src}" alt="You are here" data-hero="${hero}" style="left:${x}px;top:${y}px">` : `<img class="n-hat" src="game/map/hat.webp" alt="You are here" style="left:${x}px;top:${y}px">`;
}
function pinHtml(n: Night, s: Stop, x: number, y: number, state: 'next' | 'here' | 'past' | 'far', act: string): string {
  const name = s.up ? STOP_NAME[s.kind] : 'Face-down pin';
  let tip = s.up ? name : 'A face-down pin: you find out what it is when you are next to it.';
  if (s.up) {
    // Remembered schedules: once seen at a place, their hours are written on every pin of it.
    for (const id of SUSPECT_IDS) {
      const at = SUSPECTS[id].schedule.find((x) => x.place === s.kind);
      if (!at || !n.run.sightings.includes(`${id}@${s.kind}`)) continue;
      tip += `. ${SUSPECTS[id].short} is here ${clockLabel(at.from)} to ${clockLabel(at.to)}${at.back ? ', in the back room' : ''}`;
      if (state === 'next') tip += suspectAt(n, id, s.kind) >= 0 ? ' (should be in now)' : ' (not in now)';
    }
    if (s.kind === 'hotel' || s.kind === 'courier' || s.kind === 'jazz' || s.kind === 'waterfront') tip += '.';
  }
  if (s.up && (s.kind === 'studio' || s.kind === 'pub')) {
    tip += n.run.seen[s.kind] ? `. Moreau is here ${hoursOf(s.kind)}.` : '. You have not seen Moreau here yet.';
    if (state === 'next') tip += moreauAt(n, s.kind) >= 0 ? ' He should be in now.' : n.run.seen[s.kind] ? ' He is not in now.' : '';
  }
  if (s.up && state === 'next' && talkSpent(n) && (s.kind === 'studio' || s.kind === 'pub' || s.kind === 'hotel' || s.kind === 'courier' || s.kind === 'jazz' || s.kind === 'chapel')) tip += ` Tonight's sit-down is used (${talkSpent(n)}): no more interrogations until tomorrow.`;
  if (s.up && s.kind === 'beat') tip += n.shawBeat || n.shawDown ? '. Mickey has gone home for the night.' : '. Mickey Shaw walks it. A boss fight, nothing else.';
  if (s.up && s.kind === 'gym' && bossPlaces(n.run.hero)) tip += n.choirboyDown ? '. The Choirboy is down tonight.' : '. The Choirboy has the ring. A boss fight, nothing else.';
  if (s.up && s.kind === 'event') tip += '. Something is happening on this corner. You choose what to do about it.';
  if (s.up && s.cat) tip += '. A black cat sits on the step.';
  const named = s.up && !PRINT[s.kind];
  const inner = `<img src="${s.up ? printOf(s.kind) : 'game/map/print-blank.webp'}" alt="">` +
    (s.up ? (s.kind === 'event' ? '<b class="q ev">?</b>' : '') : '<b class="q">?</b>') + (named ? `<b class="nm">${label(STOP_NAME[s.kind])}</b>` : '') +
    `<span class="pin"></span><em>${s.up ? label(STOP_NAME[s.kind]) : 'FACE DOWN'}</em>`;
  const style = `left:${x - 52}px;top:${y - 38}px;rotate:${((s.row * 7 + x) % 9) - 4}deg`;
  return state === 'next'
    ? `<button class="n-pin next${s.up ? '' : ' down'}${s.up && s.cat ? ' has-cat' : ''}" style="${style}" data-act="${act}" data-lane="${s.lane}" title="${esc(tip)}">${inner}</button>`
    : `<div class="n-pin ${state}${s.up ? '' : ' down'}${s.up && s.cat ? ' has-cat' : ''}" style="${style}" title="${esc(tip)}">${inner}</div>`;
}
function thread(x0: number, y0: number, x1: number, y1: number, cls: string): string {
  const len = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
  return `<div class="n-thread ${cls}" style="left:${x0}px;top:${y0}px;width:${len.toFixed(1)}px;transform:rotate(${a.toFixed(2)}deg)"></div>`;
}

function mapHtml(n: Night, walking: boolean): string {
  const total = n.map.rows.length, first = Math.max(1, n.row - 1), last = Math.min(total, n.row + 4);
  let strips = '', pins = '', strings = '', tags = '';
  const hereX = n.row === 0 || !n.lane ? 650 : laneX(lanesOf(n.map, n.row), n.lane), hereY = rowY(n, n.row);
  const opts = walking ? walkOptions(n) : [];

  for (let row = first; row <= last; row++) {
    const lanes = lanesOf(n.map, row), y = rowY(n, row);
    const kind = row >= n.map.split[0] && row <= n.map.split[1] ? 'THE MARKET' : row >= n.map.bridge[0] && row <= n.map.bridge[1] ? 'SWING BRIDGE' : n.map.chokes.includes(row) ? 'ONE STREET' : n.map.wide?.includes(row) ? 'MARKET STREET' : n.map.narrow?.includes(row) ? 'TWO STREETS' : '';
    strips += `<div class="n-rowno" style="top:${y - 10}px">ROW ${row}${kind ? `<i>${kind}</i>` : ''}</div>`;
    for (const s of n.map.rows[row - 1]!) {
      const x = laneX(lanes, s.lane);
      strips += `<div class="n-lane" style="left:${x - 70}px;top:${y - ROW_H / 2}px;background-position:${-(LANE_X[s.lane] % 500)}px ${-((total - row) * ROW_H) % 1600}px"></div>`;
      const here = row === n.row && s.lane === n.lane;
      const walked = n.path.some(([r, l]) => r === row && l === s.lane);
      const state = here ? 'here' : row === n.row + 1 && walking ? 'next' : row <= n.row ? 'past' : 'far';
      pins += pinHtml(n, s, x, y, walked && !here ? 'past' : state, 'n-walk');
      if (n.john && s.up) {
        // John's map: Kessler's night in pencil (ink once the drain's open), and the napkins he's left
        const k = johnRoute(n).find((r) => r.kind === s.kind), ink = !!n.run.john?.rooms.includes('drain');
        if (k) tags += `<div class="jn-route${ink ? ' ink' : ''}" style="left:${x - 60}px;top:${y + 30}px" title="The tall one comes by here.">tall one ${esc(clockLabel(k.from))}\u2013${esc(clockLabel(k.to))}</div>`;
        const left = n.john.notes.filter((x2) => x2.row === row && x2.lane === s.lane);
        if (left.length) tags += `<img class="jn-left${left.some((x2) => x2.landed) ? ' landed' : ''}" src="game/john/plain.webp" alt="A note left here" title="${left.length} note${left.length > 1 ? 's' : ''} left here${left.some((x2) => x2.landed) ? ': he\u2019ll find it' : ''}." style="left:${x + 34}px;top:${y - 44}px">`;
      }
      if (here) pins += herePin(n, x + 6, y - 62);
    }
  }
  // the road walked, in white thread
  for (let i = 1; i < n.path.length; i++) {
    const [r0, l0] = n.path[i - 1]!, [r1, l1] = n.path[i]!;
    if (r0 < first) continue;
    strings += thread(laneX(lanesOf(n.map, r0), l0), rowY(n, r0), laneX(lanesOf(n.map, r1), l1), rowY(n, r1), 'white');
  }
  if (n.row === 0) pins += herePin(n, hereX - 40, hereY - 40) + sc('note bt', hereX - 290, hereY + 4, -2, n.ray ? 'SHAW\u2019S HOUSE  10 PM' : n.nora ? 'THE COUNTING ROOM  10 PM' : n.john ? 'THE DRUNK TANK  10 PM' : n.pruitt ? 'COYLE\u2019S PIER  10 PM' : 'YOUR OFFICE  10 PM');
  // red string to everywhere you can walk, with the minutes on a tag
  for (const o of opts) {
    const x = laneX(lanesOf(n.map, o.stop.row), o.lane), y = rowY(n, o.stop.row);
    strings += thread(hereX, hereY, x, y, 'red');
    const mx = hereX + (x - hereX) * 0.5, my = hereY + (y - hereY) * 0.3;
    tags += sc(`note bt n-min${o.crossed ? ' lie' : ''}`, mx - 30, my - 12, (x - hereX) / 60, `<b>${o.minutes}</b> MIN${o.free ? ' FERRY' : ''}`,
      ` title="${o.crossed ? `Crossing ${o.crossed} lane${o.crossed === 1 ? '' : 's'}: two ambush rolls.` : 'Down your own lane: one ambush roll.'}"`);
    if (o.cab) tags += `<button class="n-cab" data-act="n-cab" data-lane="${o.lane}" style="left:${x + 38}px;top:${y - 6}px" title="Cab fare: cross to this lane with no walking time and no ambush roll."><img src="game/map/cab-stub.webp" alt="Take a cab"></button>`;
  }
  const lanesNow = lanesOf(n.map, Math.min(total, n.row + 1));
  const heads = lanesNow.map((l) => sc('note bt n-head', laneX(lanesNow, l) - 46, 6, l === 'docks' ? -2 : 2, label(LANE_NAME[l]))).join('');
  let foot = '';
  if (walking && opts.length) {
    foot = '<div class="n-next"><h5>WHERE NEXT</h5>' + opts.map((o) => `<div>${btn('n-walk', `${label(LANE_NAME[o.lane])}  <span class="d">${o.minutes}</span> MIN`, ` data-lane="${o.lane}"`, o.crossed ? 'off' : '')}` +
      `<span>${o.stop.up ? label(STOP_NAME[o.stop.kind]) : 'FACE DOWN'}</span>${o.cab ? btn('n-cab', 'CAB', ` data-lane="${o.lane}" title="Use your cab fare: no walking time, no ambush roll."`, 'tiny') : ''}</div>`).join('') +
      `<p>Forward only. Your own lane is ${NIGHT.walkLane} minutes; crossing is ${NIGHT.walkCross} for each lane crossed${opts.some((o) => o.lane === 'market') ? `; Market street is ${NIGHT.farMinutes} from anywhere` : ''}${n.heat ? `, and rolls for an ambush twice (${n.heat * (heat5For(n.run.hero) ? HEAT5.perPip * 100 : 2)}% each)` : ''}.</p></div>`;
  }
  if (walking && !opts.length) foot = `<div class="rowbtns" style="left:520px;top:340px">${btn('n-wait', 'THE STREETS RUN OUT  WAIT FOR DAWN', '', 'big')}</div>`;
  return `<div class="n-map">${strips}${strings}${pins}${tags}${heads}${foot}</div>`;
}

// ------------------------------------------------------------ the stops
const cardSlot = (id: string, seed: number, up: boolean, under: string): string => `<div class="minislot pick">${looseCardHtml(id, seed, up)}${under}</div>`;
const under = (act: string, text: string, more = '', off = false): string => `<button class="dropcard n-under${off ? ' off' : ''}" data-act="${act}"${more}>${text}</button>`;

const STOP_TEXT: Record<StopKind, string> = {
  fight: '', event: '', studio: "Felix Moreau's photo studio. The lamp is on in the back.", pub: 'Sailors, a barman who hears everything, and a back table.',
  chapel: 'Leave something behind. Remove one card from your deck.', doctor: 'He asks no questions. He removes every Wound card.',
  gym: `Work the bag: upgrade one street card; stay ${NIGHT.secondUpgradeMinutes} more minutes to upgrade a second.`, darkroom: `Develop what you have. Upgrade one interrogation card; stay ${NIGHT.secondUpgradeMinutes} more minutes to upgrade a second.`,
  evidence: 'The night clerk owes you. Sign out one card.', booth: 'A booth at the back where nobody looks.', phone: 'A phone booth on the corner. Sometimes it rings when you walk past.', pawn: 'Cards, keepsakes, odds and ends, and an informant behind the counter.',
  diner: 'Open all night. The coffee is strong.', flashback: 'The street where it happened. You could stand here a while.',
  hotel: 'The hotel bar. One woman at the far end, in black, with a glass she is not drinking.',
  courier: 'The Courier building. The presses are rolling the late edition, and the editor is still at his desk.',
  jazz: 'The jazz club. A front room full of smoke, and a back room with a door that stays shut.',
  waterfront: 'The waterfront. Coyle’s pier, wet boards and a fog off the water. A man dies here at a quarter past three.',
  precinct: 'The police precinct. A lantern over the door, a desk sergeant, a form.',
  beat: 'Mickey Shaw’s beat. One lamp, one call box, and Mickey, who walks it every night. Nothing else happens on this corner.',
};

// Kessler's line as he arrives, by Guilt tier (low, middle, high; the worst reads as high) and loop (1-2, 3 on). Writing.md section 2.
const PLACE_LINE: Partial<Record<string, [string, string][]>> = {
  'waterfront': [
    ['Fog on the water and a pier that goes nowhere. A man named Crane dies out here at a quarter past three. Just a name on a job.', 'The fog comes in on schedule. So does everything else out here.'],
    ['Coyle’s boys own the pier, and there’s a dying triggerman behind them. Nobody out here is worth the walk.', 'Same dockhands, same hooks. Crane coughs in the same place every night.'],
    ['A torpedo gets his. I’ve heard sadder stories.', 'A quarter past three, every night, like he’s keeping an appointment. I admire a punctual man.'],
  ],
  'waterfront2': [
    ['Crane. I gave him a street and an hour once. He never forgot my voice.', 'If he talks, Abrams walks. If he talks, so do I, in the other direction. I do that arithmetic every night.'],
    ['He pulled the trigger, and I’m the one walking the pier at night. He always did get the easy end.', 'A dying man wants to clear his conscience on my time. Everybody’s brave at the end.'],
    ['He could keep quiet and die a professional. I’d think more of him.', 'All I have to do is be late. I’ve been late before. It’s easy.'],
  ],
  'precinct': [
    ['The precinct. I carried an inspector’s star in there once. They haven’t changed the paint.', 'The lantern over the door. I’ve walked past it every night this week. It’s been a long week.'],
    ['A building full of men who’d rather close a case than solve one. I’d know.', 'Mickey on the steps again. He’s starting to act like he knows the next line.'],
    ['They’d shake my hand in there. Half of them owe me a conviction.', 'A desk sergeant, a form and one sentence. I could say it. I could also go home.'],
  ],
};
function placeLine(n: Night, kind: StopKind): string {
  const key = kind === 'waterfront' && n.run.stage2 ? 'waterfront2' : kind, rows = PLACE_LINE[key];
  if (!rows) return STOP_TEXT[kind];
  return rows[Math.min(2, guiltTier(n.run.guilt))]![n.run.loop >= 3 ? 1 : 0]!;
}

function deckPick(n: Night, title: string, cards: { uid: number; id: string; up: boolean }[], act: string, word: string): string {
  return `<h4>${title} ${btn('n-pick', 'NEVER MIND', ' data-what=""', 'tiny off')}</h4><div class="pilegrid">` +
    (cards.length ? cards.map((c, i) => cardSlot(c.id, 40 + i, c.up, under(act, word, ` data-uid="${c.uid}"`))).join('') : 'No card in your deck fits.') + '</div>';
}

function stopBody(n: Night, s: StopState, u: NightUi): string {
  const row = (b: string, text: string): string => `<div class="row">${b}<span class="what">${text}</span></div>`;
  const cost = (base: number): string => tag(price(n, base));
  let h = '';
  // The suspects who are here right now.
  const ask = (id: SuspectId, off: boolean, text: string): string => {
    const spent = id !== 'nobody' && !(id === 'deacon' && n.choirboyDown && s.kind === 'jazz') && talkSpent(n);
    return row(btn('n-stop', `QUESTION ${label(SUSPECTS[id].short.replace('The ', ''))}`, ` data-do="question" data-id="${id}"`, `big${off || spent ? ' off' : ''}`), spent ? `${text} [SIT-DOWN USED] You had tonight's one with ${spent}.` : text);
  };
  const here = (id: SuspectId): boolean => s.who.includes(id) && suspectAt(n, id, s.kind) >= 0;
  const warn = (id: SuspectId): string => (n.suspects[id].warned ? ' Warned: harder to break, and one lie is already told.' : '');
  if (s.kind === 'hotel' && here('vivian') && n.pruitt && opened(n.run, 'chase') && !n.pruitt.walked && !n.pruitt.witness && !n.crane) h += row(btn('n-stop', 'ASK HER TO THE PIER', ' data-do="witness"', 'big'), `Walk Mrs. Lark to Coyle’s pier, so Crane says it in front of somebody who wasn’t paid to sit there. Every walk with her takes ${PRUITT.walkMinutes} minutes longer${n.keepsakes.includes('calling-card') ? ' (not with her card in your pocket)' : ''}.`);
  if (s.kind === 'hotel' && here('vivian')) h += ask('vivian', false, `Vivian Lark, the widow. An interrogation: her lies are about Motive. Dirty cards weigh double on you here.${warn('vivian')}`);
  if (s.kind === 'hotel' && here('whitcomb')) h += ask('whitcomb', false, `Lyle Whitcomb, drinking at the end of the bar. His lawyer is already on the way.${warn('whitcomb')}`);
  if (s.kind === 'courier' && here('whitcomb')) h += ask('whitcomb', false, `Lyle Whitcomb, the editor. His lawyer is already on the way, and he may slide you an envelope.${warn('whitcomb')}`);
  if (s.kind === 'waterfront') {
    if (here('nobody')) {
      const who = ENEMIES[nobodyEncounter(n.run)]!.name;
      const tough = n.run.guard && !n.guardDown ? ` ${ENCOUNTERS[n.run.guard]?.name ?? 'A tough'} is standing over him: a street fight first.` : '';
      h += ask('nobody', false, `${who}, still on the pier. Tonight’s killer, and a light interrogation: one lie, about Opportunity. Give him a chance and he bolts.${tough}`);
    } else if (n.clock < NIGHT.crane) {
      if (!n.coyleDown) h += row(btn('n-stop', 'FIGHT IRON MIKE COYLE', ' data-do="coyle"', 'big'), 'Iron Mike Coyle and a dockhand, between you and the old man. A boss: every third turn another dockhand walks up, never more than two. At half he gets mean. Put Coyle down and the rest run. Beat him and you reach Crane before 3:15; lose, and you can go again while there’s time.');
      h += row(btn('n-stop', `WAIT FOR 3:15  ${span(NIGHT.crane - n.clock)}`, ' data-do="wait"', 'big'), 'Stand in the fog and wait. The clock runs to 3:15, and you see who comes.');
    }
  }
  if (s.kind === 'chapel') {
    if (here('vivian')) h += ask('vivian', false, `Vivian Lark is lighting a candle. An interrogation: her lies are about Motive.${warn('vivian')}`);
    if (here('deacon')) h += ask('deacon', false, `The Deacon at his dawn prayers, with two bodyguards. Street cards hit the guards; interrogation cards hit him.${warn('deacon')}`);
  }
  if (s.kind === 'jazz') {
    // Dec 18 (the person: the jazz club had too much): Whitcomb drinks at the hotel bar after the Courier now.
    const gymBoy = bossPlaces(n.run.hero); // Dec 18: Kessler's Choirboy trains at the gym on Market street, not on this door
    if (gymBoy) h += n.choirboyDown ? '<p>The Choirboy is down, and word got here first. The back room door is open: a free sit-down tonight.</p>' : '<p>Nobody on the back room door tonight. Word is the Choirboy is at the boxing gym on Market street: beat him there and a sit-down here is free.</p>';
    else if (!n.choirboyDown) h += row(btn('n-stop', 'FIGHT THE CHOIRBOY', ' data-do="choirboy"', 'big'), 'He guards the back room. A mini boss: he counters clean Strikes, and every verse he sings makes his punches harder. Dirty cards slip past his Counter.');
    else h += '<p>The Choirboy is down. The back room door is open.</p>';
    if (here('deacon')) h += ask('deacon', !n.choirboyDown && !gymBoy, n.choirboyDown || gymBoy ? `The Deacon and ${n.run.loop >= NIGHT.thirdChairLoop ? 'three' : 'two'} bodyguards. Street cards hit the guards; interrogation cards hit him.${warn('deacon')}` : 'The Deacon is in the back room, behind the Choirboy.');
    else if (n.choirboyDown || n.clock >= 360) h += `<div class="n-gone sm">[THE DEACON LEFT]</div><p class="n-note big">The back room is empty.${n.clock >= 360 && !n.suspects.deacon.broken ? ' He kneels in the chapel from 4:30 am.' : ''}</p>`;
  }
  switch (s.kind) {
    case 'precinct':
      h += row(btn('n-stop', 'TURN YOURSELF IN', ' data-do="turnin"', 'big'), 'Go in and say the sentence. The man you used to be is waiting at the desk: first his Denials, then his fists. Your three clues answer his lies. Lose, and you are gone.');
      break;
    case 'beat': // Dec 19 (the person: a boss's place is only his): Mickey Shaw's corner on Market street
      h += n.shawBeat || n.shawDown ? '<p>Mickey has gone home for the night.</p>'
        : row(btn('n-stop', 'FIGHT MICKEY SHAW', ' data-do="shaw"', 'big'), 'He walks this corner every night, and he knows why you came. A boss: a nightstick, a grapple that locks two cards, and a shoulder charge. Lose, and you can go again while the night lasts.');
      break;
    case 'studio':
      if (talkSpent(n)) h += row(btn('n-stop', 'INTERROGATE MOREAU', ' data-do="interrogate"', 'big off'), `[SIT-DOWN USED] One interrogation a night, and you had yours with ${talkSpent(n)}. Come back tomorrow night.`);
      else h += row(btn('n-stop', 'INTERROGATE MOREAU', ' data-do="interrogate"', 'big'), n.moreau.warned ? 'He has been warned: he is harder to break now.' : 'Break him and he gives up a clue. Fail and he is warned, and the street hears about it: Heat +3.');
      break;
    case 'pub': {
      const off = s.used ? ' off' : '';
      if (n.john) h += row(btn('n-stop', `A DRINK  ${cost(JOHN.barPrice)}`, ' data-do="drink"', n.cash < JOHN.barPrice ? 'off' : ''), `+${JOHN.barDrink} Drink, and the flask filled. Drink 10 is a blackout.`);
      if (s.moreau) h += row(btn('n-stop', 'INTERROGATE MOREAU', ' data-do="interrogate"', `big${off || (talkSpent(n) ? ' off' : '')}`), talkSpent(n) ? `He is at the back table. [SIT-DOWN USED] You had tonight's one with ${talkSpent(n)}.` : 'He is at the back table.');
      else h += `<p>${n.run.seen.pub ? `Moreau is not in. He drinks here ${hoursOf('pub')}.` : 'No sign of Moreau.'}</p>`;
      h += '<h4>ONE THING A VISIT</h4>' +
        row(btn('n-stop', 'BUY THE BARMAN A DRINK', ' data-do="gossip"', off), 'Gossip: next time you face Moreau, you see his first two moves.') +
        row(btn('n-stop', `CARD GAME  ${tag(NIGHT.cardGameBet)}`, ' data-do="cardgame"', off || (n.cash < NIGHT.cardGameBet ? ' off' : '')), 'Beat the sailors, about one time in two, and pick 1 of 3 photo cards. Now and then a silver print is on the table.') +
        row(btn('n-stop', 'BAR FIGHT', ' data-do="barfight"', off), `A dock thug. ${money(NIGHT.barFightCash)} and a card if you win. Heat +1.`);
      break;
    }
    case 'chapel':
      if (u.pick === 'remove') h += deckPick(n, 'WHICH CARD DO YOU LEAVE BEHIND', n.deck.map((c) => ({ uid: c.uid, id: c.id, up: !!c.up })), 'n-stop" data-do="remove', 'REMOVE');
      else h += row(btn('n-pick', 'REMOVE A CARD', ' data-what="remove"', s.used ? 'off' : ''), s.used ? 'One card a visit.' : 'It is gone for the rest of the night.');
      for (const it of heroItems(n).filter((x) => x.at === 'chapel')) h += row(btn('n-stop', `${label(it.name)}  ${cost(it.price)}`, ` data-do="item" data-id="${it.id}"`, n.cash < price(n, it.price) || n.items.length >= pocketsOf(n) ? 'off' : ''), esc(it.text));
      break;
    case 'doctor':
      h += row(btn('n-stop', 'GET PATCHED UP', ' data-do="heal"', s.used || !wounds(n).length ? 'off' : ''), wounds(n).length ? `You carry ${wounds(n).length} Wound card${wounds(n).length === 1 ? '' : 's'}.` : 'You have no Wounds.');
      break;
    case 'gym': case 'darkroom': {
      const can = n.deck.filter((c) => canUpgradeAt(c, s.kind as 'gym' | 'darkroom'));
      if (u.pick === 'upgrade') h += deckPick(n, s.upgrades ? `A SECOND UPGRADE  ${NIGHT.secondUpgradeMinutes} MORE MINUTES` : 'WHICH CARD', can.map((c) => ({ uid: c.uid, id: c.id, up: true })), 'n-stop" data-do="upgrade', 'UPGRADE');
      else h += row(btn('n-pick', s.upgrades === 1 ? `UPGRADE A SECOND CARD  ${NIGHT.secondUpgradeMinutes} MIN` : 'UPGRADE A CARD', ' data-what="upgrade"', s.upgrades >= 2 || !can.length ? 'off' : ''),
        s.upgrades >= 2 ? 'Two upgrades a visit at most.' : can.length ? `${can.length} card${can.length === 1 ? '' : 's'} in your deck can be upgraded here. Starting cards and Dirty cards can not.` : 'Nothing in your deck can be upgraded here.');
      break;
    }
    case 'evidence':
      h += `<h4>SIGN OUT ONE</h4><div class="pilegrid">${s.cards.map((o, i) => cardSlot(o.id, 20 + i, false, under('n-stop', o.sold ? 'TAKEN' : 'TAKE', ` data-do="take" data-i="${i}"`, s.used))).join('')}</div>`;
      break;
    case 'booth':
      h += row(btn('n-stop', 'SIT A WHILE', ' data-do="sit"', s.used ? 'off' : ''), n.heat > 0 || s.used ? `Lie low: Heat -${NIGHT.boothHeat}.` : `Nobody is looking for you, so you hear a tip instead: the face-down pins in the next ${NIGHT.tipRows} rows turn over.`);
      break;
    case 'diner':
      // What the counter sells depends on who's asking (Kessler's coffee; Ray's and Nora's own items).
      for (const it of heroItems(n).filter((x) => itemAt(n, x) === 'diner')) h += row(btn('n-stop', `${label(it.name)}  ${cost(it.price)}`, ` data-do="item" data-id="${it.id}"`, n.cash < price(n, it.price) || n.items.length >= pocketsOf(n) ? 'off' : ''), `${esc(it.text)} It goes in a pocket.`);
      break;
    case 'flashback': {
      const done = n.flashbackTaken, full = n.run.nerveBonus >= NIGHT.nerveBonusCap;
      h += row(btn('n-stop', `GO BACK TO THAT NIGHT  ${NIGHT.flashbackMinutes} MIN`, ' data-do="relive"', `big${done || full ? ' off' : ''}`),
        done ? 'Once a night.' : full ? 'There is nothing more to steady.' : `Max Nerve +1 for good (now ${maxNerve(n)}). It takes ${NIGHT.flashbackMinutes} minutes. You watch it before you walk on.`);
      break;
    }
    case 'pawn': {
      if (u.pick === 'dirty') { h += deckPick(n, 'WHICH DIRTY CARD', n.deck.filter((c) => canUpgradeAt(c, 'pawn')).map((c) => ({ uid: c.uid, id: c.id, up: true })), 'n-stop" data-do="dirty', 'UPGRADE'); break; }
      h += `<h4>CARDS</h4><div class="pilegrid">${s.cards.map((o, i) => cardSlot(o.id, 20 + i, false, under('n-stop', o.sold ? 'SOLD' : `BUY  ${cost(o.price!)}`, ` data-do="card" data-i="${i}"`, !!o.sold || n.cash < price(n, o.price!)))).join('')}</div>`;
      h += '<h4>KEEPSAKES</h4>';
      s.keepsakes.forEach((id, i) => {
        if (!id) { h += row(btn('n-none', 'SOLD', '', 'off'), ''); return; }
        const k = KEEPSAKE[id]!;
        const buy = btn('n-stop', `${label(k.name)}  ${cost(PRICE.keepsake)}`, ` data-do="keepsake" data-i="${i}"`, n.cash < price(n, PRICE.keepsake) || n.keepsakes.length >= keepsakeSlots(n) ? 'off' : '');
        const trade = btn('n-trade', `TRADE ONE IN  ${cost(PRICE.tradeIn)}`, ` data-i="${i}"`, `tiny${u.trade === i ? ' on' : n.cash < price(n, PRICE.tradeIn) ? ' off' : ''}`);
        h += row(buy + trade, esc(k.text));
        if (u.trade === i) h += `<div class="row n-tradein"><span class="what">Hand over which one?</span>${n.keepsakes.map((own) => btn('n-stop', label(KEEPSAKE[own]?.name ?? own), ` data-do="keepsake" data-i="${i}" data-trade="${own}"`, 'tiny')).join('')}</div>`;
      });
      h += `<div class="fine">You can carry ${keepsakeSlots(n)} keepsakes. You have ${n.keepsakes.length}.</div>`;
      if (s.relic) h += `<h4>EXHIBIT</h4>${row(btn('n-stop', `${label(RELIC[s.relic]!.name)}  ${cost(RELIC_N.price)}`, ' data-do="relic"', n.cash < price(n, RELIC_N.price) ? 'off' : ''), esc(RELIC[s.relic]!.text))}`;
      h += '<h4>ODDS AND ENDS</h4>';
      for (const it of heroItems(n).filter((x) => itemAt(n, x) === 'pawn')) {
        const sold = s.sold.includes(it.id);
        h += row(btn('n-stop', sold ? 'SOLD' : `${label(it.name)}  ${cost(it.price)}`, ` data-do="item" data-id="${it.id}"`, sold || n.cash < price(n, it.price) || n.items.length >= pocketsOf(n) ? 'off' : ''), esc(it.text));
      }
      h += '<h4>THE INFORMANT</h4>' +
        (n.nora ? row(btn('n-stop', 'A TIP  A PAGE OF THE BOOKS', ' data-do="tip"', s.sold.includes('tip') ? 'off' : ''), `He'll take a page of the Deacon's books instead of cash. The face-down pins in the next ${NIGHT.tipRows} rows turn over. It pulls you under a little.`)
          : row(btn('n-stop', `A TIP  ${cost(PRICE.tip)}`, ' data-do="tip"', s.sold.includes('tip') || n.cash < price(n, PRICE.tip) ? 'off' : ''), `The face-down pins in the next ${NIGHT.tipRows} rows turn over.`)) +
        row(btn('n-stop', `PAY HIM OFF  ${tag(PRICE.payoff)}`, ' data-do="payoff"', n.heat <= 0 || n.cash < PRICE.payoff ? 'off' : ''), `Heat -${NIGHT.payoffHeat}. This price never goes up.`) +
        row(btn('n-pick', 'SHARPEN A DIRTY CARD  FREE', ' data-what="dirty"', s.dirtyDone || !n.deck.some((c) => canUpgradeAt(c, 'pawn')) ? 'off' : ''), 'He upgrades one Dirty card for nothing. He will remember that he did.');
      break;
    }
    default: break;
  }
  return h;
}

/** The Flashback has to be watched before you walk on, while there is still something to relive (playtest Dec 13). */
export const mustWatch = (n: Night, s: StopState): boolean => s.kind === 'flashback' && !n.flashbackTaken && n.run.nerveBonus < NIGHT.nerveBonusCap;
function stopHtml(n: Night, s: StopState, u: NightUi): string {
  const name = STOP_NAME[s.kind];
  const hotNote = hot(n) && (s.kind === 'pawn' || s.kind === 'diner') ? `<p class="red">You are hot: everything costs ${money(NIGHT.hotPriceExtra)} more.</p>` : '';
  const free = s.kind === 'flashback' || s.kind === 'studio' || s.kind === 'hotel' || s.kind === 'courier' || s.kind === 'jazz' || s.kind === 'waterfront' || s.kind === 'precinct' || s.kind === 'beat';
  const time = free || s.gone ? '' : s.paid ? `The ${NIGHT.stopMinutes} minutes here are spent.` : `Doing anything here takes ${NIGHT.stopMinutes} minutes. Looking is free.`;
  return `<div class="n-stop">${sc('headline', 286, 22, -2, label(name))}` +
    `<div class="n-photo" style="left:1030px;top:118px"><img src="${printOf(s.kind)}" alt="">${PRINT[s.kind] ? '' : `<b class="nm">${label(name)}</b>`}<span class="pin"></span></div>` +
    `<div class="sheet n-sheet" style="left:286px;top:112px;width:690px"><div class="body"><p>${typedHtml(placeLine(n, s.kind))} <span class="fine">${time}</span></p>${hotNote}` +
    (s.gone ? `<div class="n-gone">${esc(s.gone)}</div>` : '') +
    (s.note ? `<p class="n-note${s.gone ? ' big' : ''}">${esc(s.note)}</p>` : '') + (s.gone ? '' : stopBody(n, s, u)) + '</div>' +
    `<div class="foot">${mustWatch(n, s) ? `<span class="fine">Watch it first: GO BACK TO THAT NIGHT.</span> ${btn('n-leave', 'LEAVE', ' aria-disabled="true"', 'big off')}` : btn('n-leave', 'LEAVE', '', 'big')}</div></div></div>`; // one word for the way out at every stop (round 3)
}

// ------------------------------------------------------------ the ending path's scenes (Writing 2 - scenes.md section 7)
type Line = [who: string, text: string];
const N = '';
const SHAW_TIER = ['Mickey always did talk too much when he was nervous. I’d let it go, if he’d let me.', 'Twenty years a cop and he still can’t close a door quietly.', 'He’s frightened. I taught him what to be frightened of.'];
function sceneOf(n: Night, k: SceneKind, at: 'scene' | 'steps' | undefined, u?: NightUi): { head: string; print: StopKind; lines: Line[]; picks: [pick: string, text: string, what: string][] } {
  switch (k) {
    case 'shaw':
      if (at === 'steps') return { head: 'THE PRECINCT STEPS', print: 'precinct', lines: [
        [N, 'Mickey Shaw is sitting on the precinct steps with his hat on his knee. He stands up when he sees me.'],
        ['Shaw', 'Not in there, Walt. Whatever you think you’re carrying, you’re not carrying it past me.'],
        [N, SHAW_TIER[Math.min(2, guiltTier(n.run.guilt))]!],
      ], picks: [['fight', 'FIGHT MICKEY SHAW', 'A brawl on the steps. Win and the door is yours. Lose and he holds it till dawn.']] };
      return { head: 'MICKEY SHAW', print: 'waterfront', lines: [
        ['Shaw', 'Walt. Three years, and it takes a stiff on a pier.'],
        ['Shaw', 'Well, you got your man. I’ll take him from here. Poor old Silas Crane, rolled by a nobody. Case closed. Go home.'],
        ['Kessler', 'Nobody’s told you his name, Mickey.'],
        ['Shaw', '...Don’t. Don’t start pulling at it. Go home, Walt.'],
        [N, SHAW_TIER[Math.min(2, guiltTier(n.run.guilt))]!],
      ], picks: [['go', 'LET HIM TAKE HIM IN', 'Mickey walks the man off the pier. You caught the one who did it tonight; the case now reaches back to who did it the first time. Mickey will be waiting on the precinct steps.']] };
    case 'crane':
      return { head: 'SILAS CRANE', print: 'waterfront', lines: [
        ['Crane', 'I know that voice. Took you long enough to bring a face with it.'],
        ['Crane', 'Get your book out. Not theirs. Yours. Write.'],
        ['Crane', 'Autumn of forty-five. Lyle Whitcomb put up the money. Amos Reed give me the word. Write Reed, not the Deacon. A court don’t know from deacons.'],
        ['Crane', 'The street and the hour come by telephone, twenty past two. I was against the wall when Lark stepped into the light. One shot. I walked.'],
        ['Crane', 'The photographer never done nothing but point a camera. Put that down just the way I said it.'],
        [N, 'He stops there. He has left out whose voice it was. He’s looking at the pencil, not at me.'],
        ['Crane', 'Give it here. There’s a line missing. You know which. You’re the only one of us can still walk in there on his own legs.'],
      ], picks: [
        ['carry', 'CARRY IT IN', 'Put him in a cab and take the confession to the precinct after 3:15. Crane lives tonight. Shaw is on the steps, and the man you used to be is inside.'],
        ['sit', 'SIT ON IT', 'Send it in the way he signed it, with no name on the voice. The case ends here.'],
        ['shut', 'SHUT HIM UP', 'Nobody else hears it. The case ends here.'],
      ] };
    case 'call':
      return { head: 'THE TELEPHONE', print: 'booth', lines: [
        [N, 'A telephone rings in a booth on the corner. Nobody else on the street looks at it.'],
        ['The voice', 'He’s gone, Walter. Abrams has until six. There’s still one thing you could say.'],
      ], picks: [
        ['hang', 'HANG UP', 'Put the receiver back on its hook. The case ends here.'],
        ['stay', 'STAY ON THE LINE', 'Say nothing, and keep listening. The night goes on.'],
      ] };
    case 'negative': {
      const picks: [string, string, string][] = [
        ['keep', 'CARRY IT', 'Take the Negative. You remember every grain of it from now on: a huge card against the man you used to be.'],
        ['burn', 'BURN IT', 'Your own lighter. Nobody can ever prove a thing. The case ends here.'],
      ];
      const lines: Line[] = [
        ['The Deacon', 'Enough. Here is the drawer, and here is the key.'],
        ['The Deacon', 'Edmund Lark under a lamp, and you beside him, and Sol Abrams nowhere on God’s earth but behind the camera. I’ve kept it for the day you came for it.'],
        ['The Deacon', 'What you do with it is the only sermon I’ve been waiting to hear. There’s the stove. There’s the door.'],
      ];
      if (n.run.guilt >= NIGHT.worstGuilt) {
        lines.push(['The Deacon', 'Crane’s chair is empty.']);
        picks.push(['chair', 'SIT IN CRANE’S CHAIR', 'It fits. The case ends here.']);
      }
      return { head: 'THE DRAWER', print: 'jazz', lines, picks };
    }
    case 'ray-clue':
      return { head: 'THE LOG', print: 'precinct', lines: [
        [n.mode.m === 'scene' && n.mode.who && n.mode.who !== 'nobody' ? (SUSPECTS[n.mode.who as SuspectId]?.short ?? 'Suspect') : 'Suspect', 'Your 3:15? Funny thing. The desk man that night is a lieutenant now. Shaw. Ask him who told him the time.'],
      ], picks: [
        ['pocket', 'POCKET IT', 'Fold it into the precinct side of the notebook. That isn’t what tonight is about.'],
        ['push', 'PUSH IT', 'The man who told him the time. Make him say the name.'],
      ] };
    case 'ray-kessler':
      return { head: 'WALT KESSLER', print: 'diner', lines: [
        ['Kessler', 'All right. All right. I did it, kid. The picture, the paste, the phone. Cuff me. Your old man’ll be proud.'],
      ], picks: [
        ['take', 'TAKE HIM IN', 'Walk him up the precinct steps in handcuffs. The case ends here.'],
        ['let', 'NOT YET', 'He signs nothing tonight. You want the rest of it.'],
      ] };
    case 'ray-carbon': {
      const picks: [string, string, string][] = [
        ['burn', 'BURN THE CARBON', 'A match, and your father is safe. The case ends here.'],
        ['leave', 'NOT TONIGHT', 'Fold it back into your coat and walk on.'],
      ];
      if (rayTier(n) < 2) picks.unshift(['hand', 'HAND IT IN', 'The carbon, in your father’s hand, on the desk sergeant’s desk. The case ends here.']);
      return { head: 'THE CARBON', print: 'precinct', lines: [
        [N, 'The carbon of the 1945 log is in my coat. 3:15, in my typing. Over it, in pencil, my father’s hand: 3:20. Both at desks.'],
        [N, rayTier(n) === 2 ? 'Pop is a good cop. I’ve got to hold on to one thing tonight.' : 'The book’s still on the desk. Someone has to write tonight in it.'],
      ], picks };
    }
    // ---- Nora Malone (Script - Nora Malone) ----
    case 'nora-dewey':
      return { head: 'THE FERRY SLIP', print: 'waterfront', lines: [
        [N, '2:10. The ferry slip. A man at the rail, turning his collar up against the wind, the way you do it. Left side first.'],
        [N, 'You’ve got your hat on. You never wore a hat. I buried you in yours.'],
        [N, 'He turns round.'],
        ['Dewey', 'Go home, Nora.'],
        [N, 'The ferry horn. When it stops, the rail’s empty.'],
        [N, 'I named the body by its coat. I knelt at a grave every Sunday for two years. Whose grave, Dewey?'],
      ], picks: [['on', 'FIND HIM', 'From tomorrow his trail shows on your map: the deeper you are, the more of it. He remembers you, too.']] };
    case 'nora-walk':
      return { head: 'DEWEY MALONE', print: 'waterfront', lines: [
        ['Dewey', 'I didn’t take any picture. I sat in a room in the Hills and a man showed me how to stand. And then the Deacon showed me the ferry.'],
        [N, 'A long pause. The water knocks under the slip.'],
        ['Dewey', 'If I go in, will you walk with me?'],
      ], picks: [['walk', 'WALK HIM IN', 'The courthouse, together, at dawn. The case ends here.']] };
    case 'nora-ferry': {
      const proof = !!n.run.nora?.rooms.includes('ledger');
      const picks: [string, string, string][] = [['go', 'LET HIM GO', 'He gets on the 4:10. The case ends here.']];
      if (proof) picks.push(['hold', 'READ HIM HIS PAGE', 'The Deacon’s private ledger, his line in it, read back to him. He goes on the stand. The case ends here.']);
      picks.push(['not', 'NOT TONIGHT', 'Let the horn go. He’ll be one stop ahead tomorrow.']);
      return { head: 'THE 4:10', print: 'waterfront', lines: [
        ['Dewey', 'The 4:10 goes in ten minutes. You could just let me get on it. You could.'],
        [N, proof ? 'His page is in my handbag. The Deacon’s hand. Passage and keep, eighteen dollars a month.' : 'I’ve nothing on him but his face. That was always enough, before.'],
      ], picks };
    }
    case 'nora-books':
      return { head: 'THE DEACON’S DRAWER', print: 'jazz', lines: [
        ['The Deacon', 'My own ledger. My own hand. Read back to me.'],
        [N, 'A pause. He puts the key on the desk between us.'],
        ['The Deacon', 'You were always the best I had. Somebody will have to keep the books after me.'],
      ], picks: [
        ['take', 'TAKE THE KEY', 'His chair, his drawer, your pen. The case ends here.'],
        ['close', 'CLOSE THE DRAWER', 'Leave the key where it is. Take what he told you instead.'],
      ] };
    case 'nora-stranger': {
      const cash = n.cash >= 10, lay = canLayLow(n) ? [['lay', 'LAY LOW IN THE BOOTH', `-${NIGHT.boothHeat} Heat. It takes ${NIGHT.stopMinutes} minutes.`] as [string, string, string]] : [];
      // the trade is done (or she holds the press card already): only the booth is left
      if (n.nora!.stranger || n.keepsakes.includes('press-card') || (n.run.unlocked ?? []).includes('press-card')) return { head: 'THE TELEPHONE BOOTH', print: 'phone', lines: [
        [N, 'The phone booth. It doesn’t ring. Nobody calls me. But the door shuts, and the light in it is out.'],
      ], picks: [...lay, ['no', 'WALK ON', 'Leave it.']] };
      return { head: 'THE TELEPHONE BOOTH', print: 'phone', lines: [
        [N, 'The booth’s door is folded open. A man in it with the receiver against his chest, as if he’s been waiting for me to pass.'],
        ['The stranger', 'Miss Malone. I’ve something of your brother’s. It isn’t free.'],
        [N, 'A press card, held up between two fingers. Dewey’s face. Somebody else’s name.'],
      ], picks: [
        ['card', 'A CARD FROM YOUR DECK', 'He picks one, sight unseen, and keeps it. You get the press card.'],
        ...(cash ? [['cash', 'TEN DOLLARS', 'Out of your purse. You get the press card.'] as [string, string, string]] : []),
        ['heat', 'LET HIM TALK ABOUT YOU', '+2 Heat: he’ll tell the wrong people where you are. You get the press card.'],
        ...lay, ['no', 'NO', 'Walk on.'],
      ] };
    }
    // ---- John Doe (Script - John Doe) ----
    case 'john-crane': {
      const trust = n.run.john?.trust ?? 0, ok = trust >= JOHN.trustCleared;
      return { head: 'BACK OF THE CRATES', print: 'waterfront', lines: [
        [N, 'A shot that doesn’t go where it was meant to. The nobody’s on the boards, and the old man is still on his crate, coughing.'],
        ['Crane', 'You stopped him. A rummy stopped him. All right, kid. Get me somebody who’ll write it down.'],
        [N, ok ? 'The tall one reads my napkins. He’d come, if I asked him right.' : 'Who’d come for a drunk’s say-so? Nobody yet. The tall one doesn’t believe my napkins.'],
      ], picks: [
        ...(ok ? [['write', 'SEND FOR THE TALL ONE', 'Kessler comes and writes down Crane’s word. You walk out free. The case ends here.'] as [string, string, string]] : []),
        ['go', 'PUT HIM IN A CAB', 'Crane lives tonight. Coyle’s card is yours. Walk on.'],
      ] };
    }
    case 'john-precinct': {
      const drain = !!n.run.john?.rooms.includes('drain'), late = n.clock >= NIGHT.crane, fall = n.run.loop >= JOHN.fallLoop;
      return { head: 'THE PRECINCT DESK', print: 'precinct', lines: [
        [N, 'The precinct. The sergeant looks up from the blotter like I’m a bill he forgot to pay.'],
        ['Sergeant', n.run.loop >= 4 ? 'Johnny. Didn’t I just let you out?' : 'You lost, John Doe? The tank’s that way.'],
        [N, drain ? 'The matchbook’s in my pocket. The tall one in the booth. 2:20. I know what I saw now.' : 'I could tell him I did it. They’d like that. It’d close the book.'],
      ], picks: [
        ...(drain ? [['stop', 'SAY WHAT YOU SAW', late ? 'The booth, 2:20, the tall one. The loop ends where it stands. The case ends here.' : 'Not before a quarter past three: it has to come after the pier.'] as [string, string, string]] : []),
        ...(fall ? [['fall', 'SIGN FOR IT', 'Put your name, John Doe, to Crane’s killing. Abrams goes free. The case ends here.'] as [string, string, string]] : []),
        ['leave', 'LEAVE', 'Walk on.'],
      ] };
    }
    case 'john-phone': {
      const jn = n.john!, dime = n.keepsakes.includes('dime') && !jn.dimeUsed, notes = n.deck.some((c) => CARDS[c.id]?.kw?.note);
      const give = (n.run.unlocked ?? []).includes('dime') || n.keepsakes.includes('dime') ? 'his own wanted poster' : 'a dime';
      const picks: [string, string, string][] = [];
      if (dime && notes) picks.push(['dime', 'READ A NOTE DOWN THE LINE', 'Your dime: a Note card from your deck goes to the desk for the tall one. It always lands.']);
      if (!jn.stranger) {
        if (n.cash >= JOHN_STRANGER.cash) picks.push(['cash', `FIVE DOLLARS`, `The stranger gives you ${give}.`]);
        picks.push(['heat', 'LET HIM TALK ABOUT YOU', `+${JOHN_STRANGER.heat} Heat. The stranger gives you ${give}.`]);
      }
      if (canLayLow(n)) picks.push(['lay', 'LAY LOW IN THE BOOTH', `-${NIGHT.boothHeat} Heat. It takes ${NIGHT.stopMinutes} minutes.`]);
      picks.push(['no', 'HANG UP', 'Walk on.']);
      return { head: 'THE TELEPHONE BOOTH', print: 'phone', lines: [
        [N, 'The booth rings as I pass. I pick up. Who calls a phone booth?'],
        ...(jn.stranger ? [] : [['The stranger', 'Mr. Doe. I have something for you. Everything costs something.'] as Line]),
      ], picks };
    }
    // ---- Harold Pruitt (Script - Harold Pruitt) ----
    case 'pruitt-judge': {
      const pr = n.run.pruitt!, pn = n.pruitt!, facts = pr.record.length;
      const armed = !!u?.armed;
      const lines: Line[] = [['Judge', n.run.loop >= 3 ? 'Harold. Five in the morning, again. What have you got?' : 'Harold. Five in the morning. What have you got?'], [N, `${facts} of ${FACT_COUNT} sealed facts on the record, every one in somebody else’s words.`]];
      if (pn.withFriend) lines.push([N, 'The tall man behind me takes his hat off in the judge’s hall.']);
      if (armed) lines.push([N, SAY_IT['First press, a confirm'] ?? '']);
      const picks: [string, string, string][] = armed
        ? [['say', 'SAY IT', 'Tell the judge what Crane told you. All of it. You’ll never practise again. The case ends here.'], ['unarm', 'NOT YET', 'Keep it.']]
        : [
          ['file', pn.withFriend ? 'LET HIM SAY IT' : 'FILE THE STAY', pn.withFriend ? 'Kessler says it himself, on the judge’s rug. The case ends here.' : pr.deacon >= PRUITT.retainerAt && pr.deacon > pr.friend ? 'File it. The Deacon’s lawyer files thin. The case ends here.' : facts >= PRUITT.stayFacts ? `A full enough record (${PRUITT.stayFacts} facts). The case ends here.` : `Not enough yet: the stay needs ${PRUITT.stayFacts} facts on the record. He’ll send you home.`],
          ['arm', 'SAY IT', SAY_IT['Hover note'] ?? ''],
          ['leave', 'DON’T KNOCK', 'Walk on till six.'],
        ];
      return { head: 'THE NIGHT JUDGE', print: 'judge' as StopKind, lines, picks };
    }
    case 'pruitt-friend': {
      const pr = n.run.pruitt!, can = (pr.rooms.includes('lining') || n.run.loop >= 7) && pr.friend > pr.deacon;
      return { head: 'THE FRIEND', print: 'pub', lines: [
        [N, 'A man at the end of the bar, raising a glass to me. Tall. A fedora. He’s paid my bills for three years.'],
        ['Kessler', 'Pruitt. I’d know that hat anywhere. I’ve paid for it.'],
      ], picks: [
        ['walk', 'WALK HIM TO THE JUDGE', can ? 'At five, he says it himself in the judge’s hall.' : 'He won’t come. Not till you can prove who he is, and he’s the one paying you.'],
        ['let', 'LET HIM FINISH HIS DRINK', 'Walk on.'],
      ] };
    }
    case 'ray-phone':
      return { head: 'THE POLICE CALL BOX', print: 'phone', lines: [
        [N, 'The box on the corner. The desk is one crank away. So is anyone who wants to know where I am.'],
      ], picks: [
        ['desk', 'CALL THE DESK', n.run.loop >= 2 ? 'They tell you where Kessler is headed.' : 'Ask what the night looks like.'],
        ['lay', 'LAY LOW BEHIND IT', `-${NIGHT.boothHeat} Heat. It takes ${NIGHT.stopMinutes} minutes.`],
      ] };
    case 'pruitt-phone': {
      const picks: [string, string, string][] = [];
      if (n.cash >= PRUITT.strangerCash) picks.push(['cash', 'FIVE DOLLARS', 'The stranger leaves a steno pencil on the shelf.']);
      picks.push(['heat', 'LET HIM TALK ABOUT YOU', `+${PRUITT.strangerHeat} Heat. The stranger leaves a steno pencil on the shelf.`]);
      if (canLayLow(n)) picks.push(['lay', 'LAY LOW IN THE BOOTH', `-${NIGHT.boothHeat} Heat. It takes ${NIGHT.stopMinutes} minutes.`]);
      picks.push(['no', 'HANG UP', 'Walk on.']);
      return { head: 'THE TELEPHONE BOOTH', print: 'phone', lines: [
        [N, 'The booth rings as I pass. A lawyer always answers. It might be a client.'],
        ['The stranger', 'Counsellor. I have something of a court reporter’s. Everything costs something.'],
      ], picks };
    }
    case 'confess':
      return { head: 'THE DESK SERGEANT', print: 'precinct', lines: [
        [N, 'The man I used to be is on the floor of the interview room. He isn’t getting up. On the table, the notebook, open at Crane’s page.'],
        [N, 'Signed, Silas Crane. And a line under it, with nothing on it yet.'],
        [N, 'The sergeant turns the form around and holds out his pen.'],
      ], picks: [
        ['confess', 'CONFESS', 'Write your name under Crane’s, and say the sentence. The case ends here.'],
        ['walk', 'PUT THE PEN DOWN', 'Say nothing, and walk out into the morning. The case ends here.'],
      ] };
  }
}
function sceneHtml(n: Night, k: SceneKind, at: 'scene' | 'steps' | undefined, u?: NightUi): string {
  const sc0 = sceneOf(n, k, at, u);
  // The black cat (Kessler, Dec 17) is at every ending choice: it knows what Crane will say before he says it, and it
  // puts its paw on Burned, The new fixer and Silent dawn.
  const cat = catTalks(n.run) ? CAT_SCENE[k as keyof typeof CAT_SCENE] : undefined;
  if (cat) { if (k === 'crane') sc0.lines.unshift([CAT_WHO, cat.line]); else sc0.lines.push([CAT_WHO, cat.line]); }
  const lines = sc0.lines.map(([who, text]) => (who ? `<p class="n-say${who === CAT_WHO ? ' cat' : ''}"><b>${esc(who)}:</b> ${esc(who === CAT_WHO ? `“${text}”` : text)}</p>` : `<p class="n-narr">${esc(text)}</p>`)).join('');
  // a pick that would end the case is marked, and the first click on it only asks "are you sure?"
  const picks = sc0.picks.map(([pick, text, what]) => {
    const ends = endsCase(n, pick), armed = ends && u?.endArm === pick;
    const warn = ends ? `<span class="ends-warn">${armed ? 'THIS ENDS THE CASE. CLICK AGAIN TO GO THROUGH WITH IT, OR PICK SOMETHING ELSE.' : 'THIS ENDS THE CASE'}</span>` : '';
    const paw = !!cat?.paw.includes(pick);
    return `<div class="row${ends ? ' ends' : ''}${armed ? ' armed' : ''}${paw ? ' cat-paw' : ''}">${paw ? pawHtml() : ''}${btn('n-scene', armed ? 'YES, END IT' : text, ` data-pick="${pick}"${ends ? ' data-ends="1"' : ''}`, 'big')}<span class="what">${esc(what)}${warn}</span></div>`;
  }).join('');
  return `<div class="n-stop n-scene${cat ? ' has-cat' : ''}">${sc('headline', 286, 22, -2, label(sc0.head))}` +
    `<div class="n-photo" style="left:1030px;top:118px"><img src="${printOf(sc0.print)}" alt="">${PRINT[sc0.print] ? '' : `<b class="nm">${label(STOP_NAME[sc0.print] ?? 'The judge’s house')}</b>`}<span class="pin"></span></div>` +
    `<div class="sheet n-sheet" style="left:286px;top:112px;width:690px"><div class="body">${lines}${picks}</div></div>${cat ? catHtml('n-cat', k === 'call' ? 'phone' : k === 'crane' ? ['side', 'profile'] : ['front', 'sit']) : ''}</div>`;
}
const CAT_WHO = 'The cat';

// ------------------------------------------------------------ rewards and dawn
function rewardHtml(n: Night, cards: { id: string; up?: boolean }[], why: string): string {
  const x0 = 760 - cards.length * 112;
  return `<div class="n-stop">${sc('headline', 286, 30, -2, 'TAKE ONE')}${sc('note', 560, 52, 1.5, typedHtml(why))}` +
    cards.map((c, i) => `<div class="n-rew" style="left:${x0 + i * 224}px;top:150px;rotate:${[-2, 1, -1, 2][i % 4]}deg">${looseCardHtml(c.id, 70 + i, !!c.up)}` +
      `<div class="n-take">${btn('n-take', 'TAKE', ` data-i="${i}"`, 'big')}</div></div>`).join('') +
    sc('note bt', 286, 640, -1, `YOUR DECK HAS <b>[${n.deck.length}]</b> CARDS`) + '</div>';
}

const NOBODY_FATE: Record<string, string> = { 'not met': 'Not caught', broken: 'Caught', walked: 'Got away', 'paid off': 'Caught' };
const FATE: Record<string, string> = { 'not met': 'Not questioned', broken: 'Talked', walked: 'Walked', 'paid off': 'Paid you off' };

function dawnHtml(n: Night, showGuilt: boolean): string {
  const st = n.stats, names = (ids: string[]): string => (ids.length ? esc(ids.map((id) => CARDS[id]?.name ?? id).join(', ')) : 'None');
  const facts: [string, string][] = [
    ['Loop', String(n.run.loop)], ['Rows walked', `${n.row} of ${n.map.rows.length}`], ['Stops', String(st.stops)],
    ['Fights won / lost', `${st.fightsWon} / ${st.fightsLost}`], ['Ambushes', String(st.ambushes)], ['Cash earned', money(st.cashEarned)],
    ['Heat at dawn', String(n.heat)], ['Moreau', st.moreau === 'broken' ? 'He talked' : st.moreau === 'walked' ? 'He walked' : 'Not questioned'],
    ...SUSPECT_IDS.map((id): [string, string] => [SUSPECTS[id].short, id === 'nobody' ? NOBODY_FATE[st.suspects[id]] : FATE[st.suspects[id]]]), ['The Choirboy', st.choirboy ? 'Beaten' : 'Not fought'],
    ['Cards added', names(st.cardsAdded)], ['Memories kept', names(st.memoriesEarned)], ['Max Nerve', String(maxNerve(n))], ['Seed', esc(n.seed)],
  ];
  if (showGuilt) facts.push(['Guilt (test panel)', `<span class="red">${n.run.guilt}</span>`]);
  return `<div class="screen">${sc('headline redink', 300, 34, -2, '[SIX O CLOCK]')}` +
    '<div class="sheet" style="left:292px;top:120px;width:700px;rotate:-.4deg"><p>The night is over, and it starts again. You keep what you remember: memory cards, the Nerve you found, and where you saw Moreau. Cash, cards, keepsakes and Heat are gone.</p>' +
    `<div class="facts">${facts.map((x) => `<div><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}</div></div>` +
    `<div class="rowbtns" style="left:292px;top:606px">${btn('n-next', 'THE NEXT NIGHT', '', 'big')}${btn('open', 'NOTEBOOK', ' data-what="n-log"')}${btn('n-replay', 'REPLAY THIS NIGHT', ' title="The same seed and the same loop, from 10 pm."')}${btn('title', 'TITLE')}</div></div>`;
}

/** The hero's meter tier for the murmurs (data/murmurs.ts): low to high. */
function murmurTier(n: Night): number {
  const h = n.run.hero ?? 'kessler';
  return h === 'ray' ? rayTier(n) : h === 'nora' ? noraTier(n) : h === 'john' ? (johnDrunkNow(n) ? 1 : 0) : h === 'pruitt' ? pruittTier(n) : Math.min(2, guiltTier(n.run.guilt));
}

// ------------------------------------------------------------ the whole night screen
function testHtml(n: Night, u: NightUi, o: NightOpts): string {
  if (!/[?&]dev\b/.test(window.location.search)) return '';
  if (!u.test) return `<div class="n-dev shut">${btn('n-test', 'TEST PANEL', ' title="Buttons for testing: seed, clock, cash, Heat, Nerve."', 'tiny off')}</div>`;
  const t = (act: string, text: string, more: string, on = false): string => btn(act, text, more, `tiny ${on ? 'on' : 'off'}`);
  const num = (v: number | string): string => `<span class="d">${v}</span>`;
  const KINDS: StopKind[] = ['fight', 'pub', 'studio', 'chapel', 'doctor', 'gym', 'darkroom', 'evidence', 'booth', 'pawn', 'diner', 'flashback', 'hotel', 'courier', 'jazz', 'waterfront', 'precinct', 'beat', 'event'];
  const map = n.mode.m === 'map';
  return '<div class="n-dev"><div class="n-devsheet">' +
    `<div><span>TEST PANEL</span>${t('n-test', 'CLOSE', '')}</div>` +
    `<div><span>SEED  THIS NIGHT IS ${num(esc(n.seed))}</span><input id="seedbox" class="n-seed" inputmode="numeric" maxlength="10" placeholder="any number" value="${esc(o.seedText)}" aria-label="Seed for a new night">` +
      `${t('n-seednew', 'NEW NIGHT', ' title="Start a new loop 1 night with the seed in the box. Empty box: a random seed."')}${t('n-replay', 'REPLAY THIS NIGHT', ' title="The same seed and the same loop, from 10 pm."')}</div>` +
    `<div><span>RULES</span>${t('n-set', 'GUILT SHOWN', ` data-what="guilt" data-n="${o.showGuilt ? 0 : 1}"`, o.showGuilt)}` +
      [3, 4].map((v) => t('n-set', `NERVE ${num(v)}`, ` data-what="nerve" data-n="${v}"`, o.nerve === v)).join('') +
      [5, 6].map((v) => t('n-set', `DRAW ${num(v)}`, ` data-what="draw" data-n="${v}"`, o.draw === v)).join('') + '</div>' +
    `<div><span>THE NIGHT</span>${t('n-dev', `CLOCK ${num('+30')}`, ' data-do="clock" data-n="30"')}${t('n-dev', `CASH ${num('+10')}`, ' data-do="cash" data-n="10"')}${t('n-dev', 'SKIP TO DAWN', ' data-do="dawn"')}</div>` +
    `<div><span>THE CASE</span>${t('n-dev', 'THREE CLUES', ' data-do="clues"', ['why-i-did-it', 'how-i-did-it', 'when-i-did-it'].every((x) => n.run.memories.includes(x)))}${t('n-dev', 'ACCUSED', ' data-do="accused"', n.run.accused === 'him')}` +
      `${t('n-dev', 'SHAW BEATEN', ' data-do="stage2"', !!n.run.stage2)}${t('n-dev', 'NEGATIVE', ' data-do="negative"', n.run.memories.includes('the-negative'))}</div>` +
    `<div><span>GUILT</span>${[0, 15, 45, 75].map((v) => t('n-dev', num(v), ` data-do="guilt" data-n="${v}"`, n.run.guilt === v)).join('')}</div>` +
    `<div><span>HEAT</span>${[0, 2, 4, 6, 7, 8, 10].map((v) => t('n-dev', num(v), ` data-do="heat" data-n="${v}"`, n.heat === v)).join('')}</div>` +
    (map ? `<div><span>NEXT ROW IS</span>${KINDS.map((k) => t('n-dev', label(STOP_NAME[k].split(' ').slice(-1)[0]!), ` data-do="place" data-kind="${k}"`)).join('')}</div>` : '') +
    '</div></div>';
}

// ------------------------------------------------------------ the whole night screen
export function nightHtml(n: Night, u: NightUi, opts: NightOpts): string {
  if (n.mode.m === 'over') return dawnHtml(n, opts.showGuilt);
  const m = n.mode;
  return `<div class="screen night${n.crane ? ' after' : ''}" data-hero="${n.run.hero ?? 'kessler'}" data-loop="${n.run.loop}" data-loyal="${n.run.ray ? loyaltyTier(n.run.ray.loyalty) : ''}" data-tier="${murmurTier(n)}" data-clock="${n.clock}" data-riddle="${nextRiddle(n)}" data-named="${n.run.john?.rooms.includes('drain') ? (n.run.loop >= 6 ? 2 : 1) : 0}" data-side="${n.run.side?.stage ?? ''}" data-weather="${n.weather}" data-hunt="${hunter(n.run)}" data-photo="${photoState(n.run)}" data-radio="${esc(radioNews(n.run))}" data-cattip="${esc(n.catTip ?? '')}" data-life="${esc(lifeData(n))}"><div class="n-board"></div>${mapHtml(n, m.m === 'map')}` +
    (m.m === 'map' ? '' : '<div class="n-dim"></div>') + sideHtml(n, opts.showGuilt) +
    (heat5For(n.run.hero) && n.heat > 0 ? `<div class="n-search" style="--h:${n.heat / HEAT5.max}" aria-hidden="true"><i></i></div>` : '') +
    (opts.hint && m.m === 'map' ? `<div class="n-hint" title="What the voice said at ten o'clock.">${esc(opts.hint)}</div>` : '') +
    (m.m === 'stop' ? stopHtml(n, m.s, u) : m.m === 'reward' ? rewardHtml(n, m.cards, m.why) : m.m === 'scene' ? sceneHtml(n, m.k, m.at, u) : '') + testHtml(n, u, opts) +
    (m.m === 'map' && n.row === 0 && n.nora ? `<button class="n-shelf n-bedroom" data-act="open" data-what="counting" title="The counting room: the desk, the ledgers, the window onto the chapel." style="position:absolute;left:990px;top:500px;padding:8px 12px 6px;border:0;cursor:pointer;rotate:-2deg;background:#bdb4a2;font-family:'Top Secret','Courier New',monospace;font-size:14px;color:#151515;box-shadow:0 6px 14px rgba(0,0,0,.6)">[THE COUNTING ROOM]</button>` : '') +
    (m.m === 'map' && n.row === 0 && n.john ? `<button class="n-shelf n-bedroom" data-act="open" data-what="tank" title="The tank: the tally wall, a loose brick, the property box through the bars, the drain." style="position:absolute;left:990px;top:500px;padding:8px 12px 6px;border:0;cursor:pointer;rotate:-2deg;background:#bdb4a2;font-family:'Top Secret','Courier New',monospace;font-size:14px;color:#151515;box-shadow:0 6px 14px rgba(0,0,0,.6)">[THE TANK]</button>` : '') +
    (m.m === 'map' && n.row === 0 && n.pruitt ? `<button class="n-shelf n-bedroom" data-act="open" data-what="attorney" title="The attorney room: the envelopes, the sign-in book, the glass, the transcript box, the cigarette case." style="position:absolute;left:990px;top:500px;padding:8px 12px 6px;border:0;cursor:pointer;rotate:-2deg;background:#bdb4a2;font-family:'Top Secret','Courier New',monospace;font-size:14px;color:#151515;box-shadow:0 6px 14px rgba(0,0,0,.6)">[THE ATTORNEY ROOM]</button>` : '') +
    (m.m === 'map' && n.row === 0 && n.ray ? `<button class="n-shelf n-bedroom" data-act="open" data-what="bedroom" title="Upstairs: my old room." style="position:absolute;left:990px;top:500px;padding:8px 12px 6px;border:0;cursor:pointer;rotate:-2deg;background:#bdb4a2;font-family:'Top Secret','Courier New',monospace;font-size:14px;color:#151515;box-shadow:0 6px 14px rgba(0,0,0,.6)">[MY OLD ROOM]</button>` : '') +
    (m.m === 'map' && n.row === 0 && n.run.unlocked?.length ? `<button class="n-shelf" data-act="open" data-what="shelf" title="The shelf by the office door." style="position:absolute;left:990px;top:560px;padding:8px 12px 6px;border:0;cursor:pointer;rotate:2deg;background:#bdb4a2;font-family:'Top Secret','Courier New',monospace;font-size:14px;color:#151515;box-shadow:0 6px 14px rgba(0,0,0,.6)">[THE SHELF]</button>` : '') +
    (m.m === 'map' && n.row === 0 && sideOffer(n.run).length ? `<button class="n-door" data-act="open" data-what="side-note" title="This morning's papers, clipped and left on the desk: side cases to chase." style="position:absolute;left:960px;top:596px;padding:10px 14px 8px;border:0;cursor:pointer;rotate:-3deg;background:#e4dcc6;font-family:'Top Secret','Courier New',monospace;font-size:19px;color:#111;box-shadow:0 6px 14px rgba(0,0,0,.6)">[CLIPPINGS ON THE DESK]</button>` : '') +
    craneHtml(u) + '</div>';
}
/** Loop pacing (Dec 13): the live goal line and the rule cards. Dec 18 (playtest): they left the map table for the
 *  case board on the office wall, so the table is the map and nothing over it. The case note is always open there;
 *  each rule shows its name, and its text on a slip under it. Large, high-contrast text. */
export const goalFold = { open: false, rules: {} as Record<string, boolean> };
export function caseNotesHtml(n: Night | null, step: string): string {
  const g = n ? goalOf(n.run, n.clock, n.slots?.talk) : { text: '' }, rules0 = n ? activeRules(n.run) : [];
  // Pressure's notes (Dec 19) hang on the office wall; here they are one line
  const pr = n?.run.pressure ?? 0;
  const rules = [...rules0.filter((r) => !r.id.startsWith('pressure-')), ...(pr ? [{ id: 'pressure', name: `PRESSURE ${pr}`, text: `${pr} note${pr === 1 ? '' : 's'} on the nails by the office door, every night.` }] : [])];
  const note = g.text || step ? `<div class="case-goal"><b>THE CASE</b>${g.text ? `<p>${esc(g.text)}</p>` : ''}${step ? `<i>${esc(step.replace(/^\[(\d) OF 3\]\s*/, '$1 of 3 found. ').replace('Motive, means and opportunity. ', ''))}</i>` : ''}</div>` : '';
  const list = rules.length ? `<div class="case-rules"><h6>HOUSE RULES</h6>${rules.map((r) => { const tn = r.id === n!.run.tonight || r.id === n!.run.tonight2;
    return `<div class="case-rule${tn ? ' tonight' : ''}" tabindex="0"><b>${tn ? 'TONIGHT: ' : ''}${esc(r.name)}</b><span>${esc(r.text)}</span></div>`; }).join('')}</div>` : '';
  return note + list;
}
const craneHtml = (u: NightUi): string => (u.crane ? `<div class="n-315"><div>${sc('headline redink', 0, 0, -3, '[3:15]')}<p>On the waterfront, Crane is dead.<br>It happens at this minute every night, wherever you are.</p></div></div>` : '');
/** What stays on top while a board screen covers the night: the test panel and the 3:15 notice. */
export function nightOverHtml(n: Night, u: NightUi, opts: NightOpts): string {
  return n.mode.m === 'over' ? '' : `<div class="screen night over">${testHtml(n, u, opts)}${craneHtml(u)}</div>`;
}

export function nightLogHtml(n: Night, close: string): string {
  return '<div class="pop nbk"><h3>NOTEBOOK  THE NIGHT SO FAR</h3><div class="body logbook" id="logbook">' +
    n.log.map((l) => `<div class="l-${l.kind === 'walk' ? 'you' : l.kind === 'stop' ? 'them' : l.kind}"><span>${l.kind === 'head' ? '' : `${esc(clockLabel(l.clock))}  `}${esc(l.text)}</span></div>`).join('') + '</div>' +
    `<div class="foot"><span>Every odds roll is written down here.</span><button class="btn" data-act="open" data-what="n-know">WHAT I KNOW</button>${close}</div></div>`;
}

/** The hero's next unsolved room riddle (for the murmurs' hints), or '' when all are open. */
function nextRiddle(n: Night): string {
  const r = n.run, h = r.hero ?? 'kessler';
  const [list, done]: [readonly string[], readonly string[]] = h === 'ray' ? [RAY_RIDDLES, r.ray?.rooms ?? []] : h === 'nora' ? [NORA_RIDDLES, r.nora?.rooms ?? []]
    : h === 'john' ? [JOHN_RIDDLES, r.john?.rooms ?? []] : h === 'pruitt' ? [PRUITT_RIDDLES, r.pruitt?.rooms ?? []] : [RIDDLES, r.office ?? []];
  return list.find((x) => !done.includes(x)) ?? '';
}

/** Would this scene pick end the run? Tried on a copy of the night (the engine copies before it steps). */
function endsCase(n: Night, pick: string): boolean {
  if (pick === 'arm' || pick === 'unarm') return false;
  try { const st = stepNight(n, { t: 'scene', pick }); return !st.error && !!st.state.ending; } catch { return false; }
}
