// The places behind the fights: torn photo strips from the boards Screen-backdrops-street and
// Screen-backdrops-rooms. A street is three layers (sky by the hour, the place, the ground);
// a room is one back-wall strip and the table's edge.
import { stopAt } from '../engine/map';
import type { Night } from '../engine/night';

const B = (id: string): string => `blobs/${id}.webp`;
const SKY = [B('017abdba91f4550a156bdf0ceae75401'), B('025d53969ac0479fea9bfab5577ceb05'), B('93f0538eafa981ebc5da518569bc9985')]; // 1, 3, 5 A.M.
/** [the place strip, the ground strip, the name on the scrap] */
const STREET = {
  // Dec 18 (the person: the lanes all looked the same): the docks lane is the pier at night on wet planks now; the old
  // city-block strip (8d25bc35...) read as downtown
  docks: ['de6029cceecd700008014ae5f8f24af2', '55255766a07f98ccbf7778f2bb1e739c', 'THE DOCKS AT NIGHT'],
  downtown: ['6708da260ea8bbbd6d12a1d73c3757fa', '5c18e52041cbcd927ec22f8a5d9c15d9', 'AN ALLEY'],
  hills: ['65f9ea65b5de1617a65f44706f9ae3b2', 'd8b13788663939c71e9855c82e213459', 'THE HILL STREET'],
  market: ['2cda709447a941338a1d6c7841730a59', 'b2eab9582d0ed04e962ec593df6b998b', 'MARKET STREET'],
  waterfront: ['de6029cceecd700008014ae5f8f24af2', '55255766a07f98ccbf7778f2bb1e739c', 'THE WATERFRONT'],
  bar: ['9bd17e0748895919f32c1037542ffa6c', '705fc302196d76ab93dcfe11eb732c9e', 'THE BAR'],
  precinct: ['0adfe47dbf5f18ebfb41e06e50e6c4ff', '918db507140cc41e16a2d808122ef595', 'THE PRECINCT STEPS'],
  stage: ['4a528909beb8cc1b160b5b0e2acfbcaf', '35dd0bcd4b4f0ff59a4e7d842365db01', 'THE JAZZ STAGE'],
  // The final fight's arena: the forged photograph of the hill street (Concept v1.md). See arenaHtml.
  final: ['65f9ea65b5de1617a65f44706f9ae3b2', 'd8b13788663939c71e9855c82e213459', 'THE PHOTOGRAPH'],
} as const;
const ROOM = {
  studio: ['8ff30a0a0f742a46d90c9338bb2a411a', 'THE PHOTO STUDIO'],
  hotelbar: ['598d5e44f802061c4d2a8d313a1155ac', 'THE HOTEL BAR'],
  courier: ['149cd72916e165008accc956174b74e4', 'THE COURIER BUILDING'],
  jazz: ['be4a307e6bde773f124b1c55a9cc221d', 'THE JAZZ CLUB'],
  chapel: ['f2163da67527d0eb47d718cd186f031c', 'THE CHAPEL'],
  pub: ['c223aadf5081f2bc2311767899dbad03', 'THE PUB'],
  final: ['65f9ea65b5de1617a65f44706f9ae3b2', 'THE PHOTOGRAPH'],
} as const;
const TABLE = B('55255766a07f98ccbf7778f2bb1e739c');
export type StreetPlace = keyof typeof STREET;
export type RoomPlace = keyof typeof ROOM;
export interface Place { kind: 'street' | 'room'; id: StreetPlace | RoomPlace; hour: 0 | 1 | 2; how: string }

/** Every image a backdrop can show (for publishing). */
export const BACKDROP_FILES: string[] = [...SKY, TABLE, ...Object.values(STREET).flatMap((s) => [B(s[0]), B(s[1])]), ...Object.values(ROOM).map((r) => B(r[0]))];

const shadow = (x: number): string => `<div style="position:absolute;left:${x}px;top:490px;width:210px;height:22px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.85),rgba(0,0,0,0))"></div>`;

// The final fight is fought inside the forgery: the hill street, printed flat and grey. Every hit tears a
// piece off it, and the real picture shows through, as a negative (Concept v1.md, decided Dec 10: look only).
// The stage sets --torn (0 to 6): Denial tears the first three pieces, Anger the last three.
const TEARS: [number, number, number][] = [[22, 40, 11], [70, 30, 12], [46, 62, 13], [12, 74, 12], [86, 66, 11], [52, 22, 14]];
/** The corners of tear k, in percent of the photograph (the 3D room cuts the same holes in its paper wall). */
export function tearPts(k: number): [number, number][] {
  const [cx, cy, r] = TEARS[k]!;
  const pts: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, j = 0.62 + (((i * 37 + k * 11) % 9) / 9) * 0.55; // a ragged edge, the same every time
    pts.push([cx + Math.cos(a) * r * j, cy + Math.sin(a) * r * j * 3.2]);
  }
  return pts;
}
export const TEAR_COUNT = TEARS.length;
/** The forged photograph and the ground strip under it. */
export const FINAL_ART = (): [string, string] => [B(STREET.final[0]), B(STREET.final[1])];
function tearPath(_cx: number, _cy: number, _r: number, k: number): string {
  return `polygon(${tearPts(k).map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(',')})`;
}
function arenaHtml(p: Place): string {
  const src = B(STREET.final[0]), room = p.kind === 'room';
  const box = room ? 'left:-20px;top:-14px;width:1320px;height:470px' : 'left:-20px;top:92px;width:1320px;height:370px';
  const tears = TEARS.map(([x, y, r], i) => `<div class="bd-tear" aria-hidden="true" style="position:absolute;${box};background:url(${src}) center / 100% 100%;filter:invert(1) grayscale(1) contrast(1.25) drop-shadow(0 0 2px #ddd);clip-path:${tearPath(x, y, r, i)};opacity:clamp(0, calc(var(--torn, 0) - ${i}), 1);transition:opacity .5s"></div>`).join('');
  return (room ? '' : `<img class="bd-strip" src="${SKY[0]}" alt="" style="left:-34px;top:-10px;width:1340px;height:250px;filter:grayscale(1) brightness(.5)">`) +
    `<img class="bd-strip" src="${src}" alt="" style="${box};filter:grayscale(1) brightness(.62) contrast(1.1)">${tears}` +
    (room ? '' : `<img class="bd-strip" src="${B(STREET.final[1])}" alt="" style="left:-25px;top:438px;width:1330px;height:120px;object-fit:cover;filter:grayscale(1) brightness(.6)">`) + shadow(158);
}

/** What stands behind Kessler and the opponents. */
export function backHtml(p: Place): string {
  if (p.id === 'final') return arenaHtml(p);
  if (p.kind === 'room') {
    const r = ROOM[p.id as RoomPlace];
    const red = p.id === 'studio'
      ? '<div aria-hidden="true" class="bd-flick" style="position:absolute;left:40px;top:60px;width:420px;height:330px;background:radial-gradient(closest-side,rgba(140,28,24,.55),rgba(140,28,24,0));mix-blend-mode:screen"></div>' +
        '<div aria-hidden="true" class="bd-flick" style="position:absolute;left:120px;top:120px;width:220px;height:180px;background:radial-gradient(closest-side,rgba(160,34,28,.45),rgba(160,34,28,0));mix-blend-mode:screen"></div>'
      : '';
    return `<img class="bd-strip bd-sway" src="${B(r[0])}" alt="" style="left:-20px;top:-14px;width:1320px;height:470px">${red}${shadow(158)}`;
  }
  const s = STREET[p.id as StreetPlace];
  return laneHtml(p.id, 'back') + SKY.map((src, i) => `<img class="bd-strip bd-drift" src="${src}" alt="" style="left:-34px;top:-10px;width:1340px;height:250px;opacity:${i === p.hour ? 1 : 0}">`).join('') +
    `<img class="bd-strip bd-sway" src="${B(s[0])}" alt="" style="left:-20px;top:92px;width:1320px;height:370px;filter:drop-shadow(0 -6px 10px rgba(0,0,0,.7))">` +
    `<img class="bd-strip" src="${B(s[1])}" alt="" style="left:-25px;top:438px;width:1330px;height:120px;object-fit:cover;filter:drop-shadow(0 -6px 8px rgba(0,0,0,.8))">${shadow(158)}` + laneHtml(p.id, 'over');
}
// Each street lane its own look (the person, Dec 18: "they all seem the same"): a colour cast, its own weather and
// light, and a cut-out or two (all real photos already in the game). 'back' goes under the strips, 'over' on top of them.
const LANE_PROPS: Record<string, string> = {
  docks: '<img class="lf-prop" src="game/props/box.webp" alt="" style="position:absolute;left:1040px;top:356px;width:150px"><img class="lf-prop" src="game/props/box.webp" alt="" style="position:absolute;left:1120px;top:312px;width:120px;rotate:4deg">',
  downtown: '<img class="lf-prop" src="game/back/streetlamp.webp" alt="" style="position:absolute;left:1000px;top:40px;height:440px">',
  hills: '<img class="lf-prop" src="game/back/streetlamp.webp" alt="" style="position:absolute;left:60px;top:70px;height:400px;opacity:.85">',
  market: '<img class="lf-prop" src="game/props/box.webp" alt="" style="position:absolute;left:60px;top:370px;width:130px"><img class="lf-prop" src="game/props/bag.webp" alt="" style="position:absolute;left:160px;top:392px;width:90px">',
};
const LANE_FX: Record<string, string> = {
  docks: '<i class="lf-light"></i><i class="lf-water"></i><i class="lf-fog"></i>',
  downtown: '<i class="lf-neon"></i><i class="lf-wet"></i><i class="lf-rain"></i>',
  hills: '<i class="lf-moon"></i><i class="lf-mist"></i><i class="lf-wind"></i>',
  market: '<i class="lf-lamp"></i><i class="lf-steam"></i>',
};
function laneHtml(id: string, layer: 'back' | 'over'): string {
  if (!LANE_FX[id]) return '';
  if (layer === 'back') return '';
  return `<div class="lane-fx lane-${id}" aria-hidden="true">${LANE_PROPS[id] ?? ''}<i class="lf-grade"></i><i class="lf-cast"></i>${LANE_FX[id]}</div>`;
}
/** The lane's name, big, as a street fight opens (it slides in and away). */
export function laneNameHtml(p: Place): string {
  if (p.kind !== 'street' || !LANE_FX[p.id]) return '';
  const words: Record<string, [string, string]> = { docks: ['THE DOCKS', 'COLD WATER, NO WITNESSES'], downtown: ['DOWNTOWN', 'NEON AND WET PAVEMENT'], hills: ['THE HILLS', 'BIG HOUSES, LONG SHADOWS'], market: ['MARKET STREET', 'CRATES, STALLS AND STEAM'] };
  const [big, small] = words[p.id]!;
  return `<div class="lane-name">${big}<small>${small}</small></div>`;
}
/** What lies in front of them: in a room, the edge of the table the suspect sits behind. */
export function frontHtml(p: Place): string {
  return p.kind === 'room'
    ? `<img class="bd-strip" src="${TABLE}" alt="" style="left:660px;top:392px;width:660px;height:104px;object-fit:cover;filter:brightness(.75) drop-shadow(0 -8px 10px rgba(0,0,0,.85))">`
    : '';
}
export const placeName = (p: Place): string => (p.kind === 'room' ? ROOM[p.id as RoomPlace][1] : STREET[p.id as StreetPlace][2]);

const hourOf = (clock: number): 0 | 1 | 2 => (clock < 180 ? 0 : clock < 360 ? 1 : 2);

/** The place for the fight a night has just started. */
export function placeOf(n: Night): Place {
  const hour = hourOf(n.clock);
  const src = n.mode.m === 'fight' ? n.mode.src : 'street';
  const stop = n.lane ? stopAt(n.map, n.row, n.lane)?.kind : undefined;
  if (src === 'final') return n.fight?.kind === 'interrogation' ? { kind: 'room', id: 'final', hour, how: '' } : { kind: 'street', id: 'final', hour, how: '[THE PHOTOGRAPH]' };
  if (src === 'coyle' || (src === 'shaw' && stop !== 'precinct')) return { kind: 'street', id: 'waterfront', hour, how: src === 'coyle' ? '[COYLES PIER]' : '[THE WATERFRONT]' };
  if (src === 'shaw') return { kind: 'street', id: 'precinct', hour, how: '[THE PRECINCT STEPS]' };
  if (src === 'choirboy') return stop === 'gym' ? { kind: 'street', id: 'market', hour, how: '[THE BOXING GYM]' } : { kind: 'street', id: 'stage', hour, how: '[THE CHOIRBOY]' }; // Dec 18: Kessler meets him at the gym on Market street
  if (stop === 'beat' && n.fight?.encounter === 'shaw-patrol') return { kind: 'street', id: 'market', hour, how: '[SHAW’S BEAT]' }; // Dec 19: his own corner on Market street
  if (src === 'bar') return { kind: 'street', id: 'bar', hour, how: '[THE PUB]' };
  if (n.fight?.kind === 'interrogation') {
    if (stop === 'waterfront') return { kind: 'street', id: 'waterfront', hour, how: '[THE SCENE]' };
    const id: RoomPlace = stop === 'hotel' ? 'hotelbar' : stop === 'courier' ? 'courier' : stop === 'jazz' ? 'jazz' : stop === 'chapel' ? 'chapel' : stop === 'pub' ? 'pub' : 'studio';
    return { kind: 'room', id, hour, how: '' };
  }
  // The lane you are in; on a one-street row or in an ambush, the lane you came by.
  const walked = [...n.path].reverse().map(([, l]) => l).find((l) => l !== 'street');
  const lane = n.pending ? n.lane : n.lane === 'street' ? walked : n.lane;
  const id: StreetPlace = lane === 'downtown' || lane === 'hills' || lane === 'market' ? lane : 'docks';
  const by = `[CAME BY ${id.toUpperCase()}]`;
  const how = src === 'ambush' ? `[AMBUSH] ${by}` : n.lane === 'street' && !n.pending ? `[CHOKEPOINT] ${by}` : `[${id.toUpperCase()} LANE]`;
  return { kind: 'street', id, hour, how };
}
/** The fight test menu has no night: the old two places. */
export const testPlace = (interrogation: boolean): Place => (interrogation ? { kind: 'room', id: 'studio', hour: 1, how: '' } : { kind: 'street', id: 'docks', hour: 1, how: '[DOCKS LANE]' });

/** The same place as loose pictures, for the screen after the fight. */
export function placeArt(p: Place): { sky: string; place: string; ground: string; room: string } {
  if (p.kind === 'room') return { sky: '', place: '', ground: '', room: B(ROOM[p.id as RoomPlace][0]) };
  const s = STREET[p.id as StreetPlace];
  return { sky: SKY[p.hour], place: B(s[0]), ground: B(s[1]), room: '' };
}
