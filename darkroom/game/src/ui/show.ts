// Dec 18 playtest (the person): showing more of what happens.
//  - ambushBanner: an ambush is announced, loud and red, before the first card.
//  - guiltLight: the safelight's red flicker (the office lamp's, room.ts) also in street fights, stops and interrogations.
//  - fpGesture: in an interrogation (first person, no Kessler on screen) his own hand shows what the played card did:
//    a finger pointed at the suspect for pressure, a fist on the table, a photo slid across, a hand held up, a grab.
//  - cardGameShow: the pub's card game is dealt, turned and won or lost on the cloth before its result.
// Only pictures already in the game are used (his hand photos, the card art, the cuffs); see each art's SOURCES.md.
import * as audio from './audio';
import { propPic } from './props';
import { esc } from './util';

const rnd = (a: number, b: number): number => a + Math.random() * (b - a);
const lessMotion = (stage: HTMLElement): boolean => stage.classList.contains('less-motion');
const noShake = (stage: HTMLElement): boolean => stage.classList.contains('no-shake');

export function shake(stage: HTMLElement, cls = 'sh-hard'): void {
  if (noShake(stage) || lessMotion(stage)) return;
  const set = stage.querySelector<HTMLElement>('#set');
  for (const el of [set, stage.querySelector<HTMLElement>('#hud')]) {
    if (!el) continue;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    window.setTimeout(() => el.classList.remove(cls), 700);
  }
}

// ------------------------------------------------------------ the ambush
/** AMBUSH: the screen jolts, a red stamp slams down and says what it means. */
export function ambushBanner(stage: HTMLElement, who: string): void {
  stage.querySelector('.amb-banner')?.remove();
  const el = document.createElement('div');
  el.className = `amb-banner${lessMotion(stage) ? ' still' : ''}`;
  el.innerHTML = '<i class="amb-red"></i><div class="amb-card"><b>AMBUSH!</b>' +
    `<span>${esc(who)} jumped you out of the dark.</span><em>THEY MOVE FIRST  \u00B7  YOU START WITH HALF A HAND</em></div>`;
  stage.appendChild(el);
  audio.sfx('stamp', { vol: 1, rate: 0.8 }); audio.sfx('tear', { at: 0.05 }); audio.sfx('stamp', { at: 0.18, rate: 0.7 });
  shake(stage);
  window.setTimeout(() => el.classList.add('out'), 2600);
  window.setTimeout(() => el.remove(), 3200);
}

// ------------------------------------------------------------ the red safelight, everywhere
let gl: HTMLElement | null = null, glOn = false, glTimer = 0;
/** Turn the red flicker on (street fights, stops, interrogations) or off. Its strength is --guilt (set by app.ts). */
export function guiltLight(stage: HTMLElement, on: boolean): void {
  if (!gl) {
    gl = document.createElement('div');
    gl.id = 'guilt-light';
    gl.setAttribute('aria-hidden', 'true');
    gl.innerHTML = '<i class="gl-tint"></i><i class="gl-glow"></i><i class="gl-edge"></i>';
    stage.appendChild(gl);
  }
  if (!gl.isConnected) stage.appendChild(gl);
  if (on === glOn) return;
  glOn = on;
  gl.classList.toggle('live', on);
  window.clearTimeout(glTimer);
  if (on) schedule(stage, 1200);
}
const guiltNow = (): number => Math.max(0, Math.min(1, parseFloat(document.documentElement.style.getPropertyValue('--guilt')) || 0));
function schedule(stage: HTMLElement, wait: number): void {
  glTimer = window.setTimeout(() => {
    if (!glOn || !gl) return;
    const g = guiltNow();
    if (g > 0) {
      // the same bulb as the office lamp: longer, brighter and closer together as Guilt grows
      const len = 140 + g * 700 + Math.random() * 260 * g;
      gl.style.setProperty('--peak', (0.35 + g * 0.65).toFixed(2));
      gl.style.setProperty('--len', `${Math.round(len)}ms`);
      gl.classList.remove('flash'); void gl.offsetWidth; gl.classList.add('flash');
      if (!lessMotion(stage)) gl.classList.toggle('stutter', Math.random() < 0.75);
      window.setTimeout(() => gl?.classList.remove('flash'), len + 40);
      schedule(stage, len + (9000 - g * 7600) * (0.5 + Math.random()));
    } else schedule(stage, 2500);
  }, wait);
}

// ------------------------------------------------------------ his hand across the table
export type Gesture = 'point' | 'slam' | 'slide' | 'hold' | 'grab' | 'show'
  | 'stare' | 'lamp' | 'fists' | 'tap' | 'smoke' | 'grill' | 'caught' | 'fan' | 'envelope' | 'bills' | 'clear' | 'stack' | 'cuffs' | 'matchbook' | 'file' | 'back' | HeroGesture;
/** The other four's signature cards across a table (Dec 23). They are made with things, not hands: the hand photos are Kessler's. */
type HeroGesture = 'badge' | 'flip' | 'bothsides' | 'gloves' | 'ledger' | 'notice' | 'pocket' | 'beads' | 'tide' | 'swig' | 'empties' | 'bleed' | 'chin' | 'everything' | 'laststand' | 'rests' | 'closing' | 'gag' | 'serve' | 'dead';
const CAPTION: Record<Gesture, (him: string) => string> = {
  point: (h) => `POINTS AT ${h}`,
  slam: () => 'SLAMS THE TABLE',
  slide: (h) => `SLIDES IT OVER TO ${h}`,
  hold: () => 'HOLDS UP A HAND',
  grab: (h) => `GRABS ${h === 'HER' ? 'HER' : 'HIS'} COLLAR`,
  show: (h) => `PUTS IT IN FRONT OF ${h}`,
  stare: (h) => `STARES ${h} DOWN`,
  lamp: (h) => `TURNS THE LAMP ON ${h}`,
  fists: () => 'BOTH FISTS ON THE TABLE',
  tap: () => 'TAPS THE TABLE',
  smoke: (h) => `OFFERS ${h} A SMOKE`,
  grill: () => 'AGAIN. AND AGAIN. AND AGAIN',
  caught: (h) => `GOT ${h}`,
  fan: () => 'LAYS THE PRINTS OUT',
  envelope: () => 'FINDS SOMETHING IN HIS POCKET',
  bills: () => 'SLIDES THE MONEY OVER',
  clear: () => 'CLEARS THE TABLE',
  stack: () => 'ONE PICTURE AFTER ANOTHER',
  cuffs: () => 'DROPS THE CUFFS',
  matchbook: () => 'SPINS THE MATCHES ACROSS',
  file: () => 'DROPS THE FILE ON THE TABLE',
  back: () => 'SITS BACK. GOES QUIET',
  badge: () => 'PUTS THE BADGE ON THE TABLE',
  flip: () => 'TURNS THE BADGE OVER',
  bothsides: () => 'BADGE. STREET. BADGE',
  gloves: () => 'PUTS THE GLOVES ON THE TABLE',
  ledger: () => 'PUTS THE LEDGER ON THE TABLE',
  notice: () => 'FINAL NOTICE',
  pocket: (h) => `TAKES IT OUT OF ${h === 'HER' ? 'HER' : 'HIS'} POCKET`,
  beads: () => 'LAYS DOWN THE BEADS',
  tide: () => 'THE BAY COMES UP',
  swig: () => 'TAKES A DRINK',
  empties: () => 'LINES UP THE EMPTIES',
  bleed: () => 'TAKES ONE TO GIVE ONE',
  chin: () => 'STICKS OUT HIS CHIN',
  everything: () => 'THROWS EVERYTHING',
  laststand: () => 'GETS BACK UP',
  rests: () => 'THE DEFENSE RESTS',
  closing: () => 'LAYS OUT THE WHOLE CASE',
  gag: () => 'NOT ANOTHER WORD',
  serve: (h) => `SERVES ${h} PAPERS`,
  dead: () => 'PLAYS DEAD',
};
/** Kessler's key interrogation cards, each with a gesture of its own (Dec 22). Every other card keeps its kind's gesture. */
const KEY_CARDS: Record<string, Gesture> = {
  'cold-stare': 'stare', 'read-him': 'stare', 'bright-lamp': 'lamp', 'press-him': 'fists', 'spot-the-lie': 'tap', 'loose-thread': 'tap', 'off-the-record': 'smoke', 'cross-examine': 'grill',
  'caught-you': 'caught', 'proof-sheet': 'fan', 'plant-evidence': 'envelope', bribe: 'bills', 'breaking-point': 'clear', 'the-whole-story': 'stack', 'frame-him': 'cuffs', matchbook: 'matchbook',
  dossier: 'file', 'airtight-case': 'file', 'let-him-talk': 'back',
  // the other four (a card that only works on the street needs none)
  'r-protect-and-serve': 'badge', 'r-book-him': 'cuffs', 'r-switch-hitter': 'flip', 'r-long-arm-of-the-law': 'bothsides', 'r-knockout': 'gloves',
  'n-call-in-the-whole-debt': 'ledger', 'n-final-notice': 'notice', 'n-hand-in-his-pocket': 'pocket', 'n-judgement': 'beads', 'n-full-fathom-five': 'tide',
  'j-swig': 'swig', 'j-last-orders': 'empties', 'j-bleed-for-it': 'bleed', 'j-lead-with-the-chin': 'chin', 'j-throw-everything': 'everything', 'j-last-man-standing': 'laststand',
  'p-the-defense-rests': 'rests', 'p-closing-argument': 'closing', 'p-gag-order': 'gag', 'p-countersuit': 'serve', 'p-play-dead': 'dead',
};
export const cardGesture = (id: string): Gesture | null => KEY_CARDS[id.replace(/\.d$/, '')] ?? null;
/** What each hero gesture puts on the table: picture, how it arrives, width, and where (from the suspect's face), after how many ms. */
type Thing = [src: string, how: 'drop' | 'slide' | 'toss' | 'take' | 'flip' | 'tip' | 'cover', w: number, x: number, y: number, after: number];
const ledgerPic = 'game/exhibits/black-ledger.webp', badgePic = propPic('badge'), glassPic = 'game/exhibits/shot-glass.webp';
const THINGS: Partial<Record<Gesture, Thing[]>> = {
  badge: [[badgePic, 'drop', 130, 0, 160, 0]],
  flip: [[badgePic, 'flip', 130, 0, 160, 0]],
  bothsides: [[badgePic, 'drop', 110, -150, 160, 0], [propPic('cuffs'), 'drop', 150, 0, 166, 220], [badgePic, 'drop', 110, 150, 160, 440]],
  gloves: [['game/exhibits/boxing-gloves.webp', 'drop', 140, 0, 60, 0]],
  ledger: [[ledgerPic, 'drop', 140, 0, 125, 0]],
  notice: [[propPic('letter'), 'slide', 180, 0, 160, 0]],
  pocket: [[propPic('bills'), 'take', 130, 30, 170, 0]],
  beads: [[propPic('rosary'), 'drop', 180, 0, 140, 0]],
  swig: [[propPic('rye'), 'tip', 190, 230, 60, 0]],
  empties: [0, 1, 2, 3, 4].map((i): Thing => [glassPic, 'drop', 84, (i - 2) * 104, 160 + (i % 2) * 10, i * 130]),
  everything: [[propPic('rye'), 'toss', 90, -20, 10, 0], [propPic('mug'), 'toss', 120, 40, 30, 200], [propPic('shoes'), 'toss', 150, -40, 40, 400], [propPic('stool'), 'toss', 230, 0, 10, 620]],
  rests: [[propPic('folder'), 'drop', 145, 0, 120, 0]],
  closing: [[propPic('folder'), 'drop', 120, -210, 130, 0], [propPic('subpoena'), 'drop', 140, -70, 164, 170], [propPic('letter'), 'drop', 150, 75, 160, 340], ['game/exhibits/gavel.webp', 'drop', 190, 215, 150, 700]],
  gag: [[propPic('subpoena'), 'cover', 170, 0, 62, 0]],
  serve: [[propPic('subpoena'), 'slide', 160, 0, 140, 0]],
};
/** Which of the hands holding his cards does the gesture: it lets go of the fan until it is done, so he never shows three. */
const USES: Partial<Record<Gesture, 'l' | 'r' | 'l r'>> = { point: 'r', slam: 'r', grab: 'r', hold: 'r', slide: 'r', show: 'r', lamp: 'r', tap: 'r', smoke: 'r', grill: 'r', envelope: 'r', bills: 'r', clear: 'l', fists: 'l r', caught: 'l r' };
export const gestureHands = (g: Gesture): string[] => USES[g]?.split(' ') ?? [];
/** When a key gesture's blow lands, in ms from the start of the card's move (the hand comes up 420 ms in). */
const LAND: Partial<Record<Gesture, number>> = { stare: 1150, lamp: 1000, fists: 900, tap: 950, smoke: 1000, grill: 780, caught: 880, fan: 1050, envelope: 1000, bills: 1000, clear: 1050, stack: 1350, cuffs: 950, matchbook: 1050, file: 920, back: 900, slam: 880, grab: 820,
  badge: 900, flip: 1000, bothsides: 1340, gloves: 950, ledger: 950, notice: 1000, pocket: 1050, beads: 950, tide: 1450, swig: 1000, empties: 1420, bleed: 960, chin: 850, everything: 900, laststand: 1550, rests: 920, closing: 1600, gag: 950, serve: 1000, dead: 900 };
export const gestureLand = (g: Gesture): number | null => LAND[g] ?? null;
/** How it takes the suspect: he jumps at a noise, turns from the light, or sinks. */
const jump = { move: 't:hit-jump', ms: 960, land: 0 }, glare = { move: 't:hit-glare', ms: 1560, land: 0 }, sink = { move: 't:hit-sink', ms: 1560, land: 0 };
const TAKES: Partial<Record<Gesture, typeof jump>> = { lamp: glare, fists: jump, caught: jump, clear: jump, cuffs: sink, file: jump, stack: sink, stare: sink,
  badge: sink, bothsides: jump, gloves: jump, ledger: sink, beads: sink, tide: glare, empties: jump, bleed: jump, everything: jump, laststand: jump, rests: jump, closing: sink };
export const gestureHurt = (id: string): typeof jump | null => TAKES[cardGesture(id)!] ?? null;
/** Lean the whole picture toward the suspect's face, hold, and ease back. */
function push(stage: HTMLElement, x: number, y: number, by: number, ms: number): void {
  const set = stage.querySelector<HTMLElement>('#set');
  if (!set || lessMotion(stage)) return;
  // grow about his face: the shift keeps that point where it is
  const to = { scale: String(by), translate: `${((640 - x) * (by - 1)).toFixed(1)}px ${((360 - y) * (by - 1)).toFixed(1)}px` }, rest = { scale: '1', translate: '0px 0px' };
  set.animate([{ ...rest, offset: 0, easing: 'ease-in-out' }, { ...to, offset: 0.35 }, { ...to, offset: 0.7, easing: 'ease-in-out' }, { ...rest, offset: 1 }], { duration: ms });
}
/** The view goes down to the edge of the table, stays there a moment, and comes up again. */
function fall(stage: HTMLElement): void {
  if (lessMotion(stage)) return;
  const down = { translate: '0px -110px', rotate: '3deg', scale: '1.14' }, rest = { translate: '0px 0px', rotate: '0deg', scale: '1' };
  stage.querySelector<HTMLElement>('#set')?.animate([{ ...rest, offset: 0, easing: 'ease-in' }, { ...down, offset: 0.14 }, { ...down, offset: 0.45, easing: 'ease-in-out' }, { ...rest, scale: '1.1', offset: 0.7 }, { ...rest, offset: 1 }], { duration: 2300 });
}
/** Which gesture a played card's kind makes, across a table. */
export function gestureOf(type: string, dirty: boolean): Gesture | null {
  if (dirty) return 'grab';
  if (type === 'pressure' || type === 'strike/pressure') return 'point';
  if (type === 'strike' || type === 'wound') return 'slam';
  if (type === 'evidence') return 'slide';
  if (type === 'memory') return 'show';
  if (type === 'calm' || type === 'habit' || type === 'objection') return 'hold';
  return null;
}
/** Prints of the case, for the cards that lay down more than one. */
const PRINTS = ['game/cards/photo-pier.webp', 'game/cards/photo-two-men.webp', 'game/cards/photo-runner.webp', 'game/cards/photo-alley.webp', 'game/cards/photo-turned-away.webp'];
/**
 * Play a gesture. x, y: the suspect's face on the stage (where the stamps land). art: the card's picture, for a slid photo.
 * she: the suspect is a woman (the caption says her, not him).
 */
export function fpGesture(fx: HTMLElement, stage: HTMLElement, g: Gesture, x: number, y: number, art: string | null, she: boolean): void {
  const him = she ? 'HER' : 'HIM';
  const el = document.createElement('div');
  el.className = `fpg fpg-${g}${lessMotion(stage) ? ' still' : gestureHands(g).map((h) => ` uses-${h}`).join('')}`;
  // the hand starts below the screen's foot, under the cards, and reaches up toward the suspect's face
  const ang = Math.atan2(x - 640, 720 - y) * (180 / Math.PI) * 0.55;
  el.style.cssText = `--tx:${Math.round(x)}px;--ty:${Math.round(y)}px;--ang:${ang.toFixed(1)}deg`;
  let h = '';
  if (g === 'point') h = '<img class="fpg-hand" src="game/kessler/handPoint.webp" alt="">';
  else if (g === 'slam') h = '<img class="fpg-fist" src="game/kessler/fistF.webp" alt=""><i class="fpg-dust"></i>';
  else if (g === 'grab') h = '<img class="fpg-fist" src="game/kessler/jabF.webp" alt=""><i class="fpg-red"></i>';
  else if (g === 'hold') h = '<img class="fpg-open" src="game/kessler/handOpen.webp" alt="">';
  else if (g === 'stare') h = '<i class="fpg-lid up"></i><i class="fpg-lid down"></i>';
  else if (g === 'lamp') h = '<i class="fpg-beam"></i><img class="fpg-reach" src="game/kessler/handOpen.webp" alt="">';
  else if (g === 'fists') h = '<img class="fpg-fist l" src="game/kessler/fistF.webp" alt=""><img class="fpg-fist r" src="game/kessler/fistF.webp" alt=""><i class="fpg-dust"></i>';
  else if (g === 'tap') h = '<img class="fpg-finger" src="game/kessler/handPoint.webp" alt="">';
  else if (g === 'grill') h = '<img class="fpg-hand" src="game/kessler/handPoint.webp" alt="">';
  else if (g === 'caught') h = '<img class="fpg-fist" src="game/kessler/fistF.webp" alt=""><i class="fpg-dust"></i><img class="fpg-hand" src="game/kessler/handPoint.webp" alt="">';
  else if (g === 'smoke') h = '<div class="fpg-thing smoke"><img src="game/kit/smokes.webp" alt=""></div><img class="fpg-push" src="game/kessler/handOpen.webp" alt="">';
  else if (g === 'envelope') h = '<div class="fpg-thing envelope"><img src="game/kit/envelope.webp" alt=""></div><img class="fpg-push" src="game/kessler/handOpen.webp" alt=""><i class="fpg-red"></i>';
  else if (g === 'bills') h = '<div class="fpg-thing bills"><img src="game/map/bills.webp" alt=""></div><img class="fpg-push" src="game/kessler/handOpen.webp" alt="">';
  else if (g === 'matchbook') h = '<div class="fpg-thing matchbook"><img src="game/props/matchbox.webp" alt=""></div>';
  else if (g === 'cuffs') h = '<div class="fpg-thing drop cuffs"><img src="game/props/cuffs.webp" alt=""></div><i class="fpg-dust"></i><i class="fpg-red"></i>';
  else if (g === 'file') h = '<div class="fpg-thing drop file"><img src="game/kit/envelope.webp" alt=""></div><i class="fpg-dust"></i>';
  else if (g === 'fan' || g === 'stack') h = PRINTS.slice(0, g === 'fan' ? 3 : 5).map((p, i) => `<div class="fpg-print n${i}"><img src="${p}" alt=""></div>`).join('');
  else if (g === 'clear') h = '<img class="fpg-arm" src="game/kessler/handPoint.webp" alt="">' + PRINTS.slice(0, 4).map((p, i) => `<div class="fpg-print n${i}"><img src="${p}" alt=""></div>`).join('') + '<div class="fpg-print n4 cup"><img src="game/props/cup.webp" alt=""></div>';
  else if (g === 'back' || g === 'chin' || g === 'laststand') h = '';
  else if (g === 'bleed') h = '<i class="fpg-red"></i>';
  else if (g === 'dead') h = '<i class="fpg-lid up shut"></i><i class="fpg-lid down shut"></i>';
  else if (g === 'tide') h = '<i class="fpg-tide"></i><i class="fpg-tide two"></i>';
  else if (THINGS[g]) h = THINGS[g].map(([src, how, w, dx, dy, after]) => `<div class="fpg-ob ${how}" style="--w:${w}px;--x:${dx}px;--y:${dy}px;--after:${after}ms"><img src="${src}" alt=""></div>`).join('');
  else h = `<div class="fpg-print">${art ? `<img src="${esc(art)}" alt="">` : '<img src="game/kit/envelope.webp" alt="">'}</div><img class="fpg-push" src="game/kessler/handOpen.webp" alt="">`;
  h += `<b class="fpg-cap">[${esc(CAPTION[g](him))}]</b>`;
  el.innerHTML = h;
  fx.appendChild(el);
  if (g === 'slam') { window.setTimeout(() => { shake(stage, 'sh-table'); audio.sfx('stamp', { rate: 0.55, vol: 1 }); }, 430); }
  if (g === 'grab') window.setTimeout(() => { shake(stage, 'sh-hard'); audio.sfx('tear', { rate: 0.7 }); }, 380);
  if (g === 'slide' || g === 'show') audio.sfx('slide', { at: 0.15, rate: 0.85 });
  if (g === 'point') audio.sfx('steps', { vol: 0.3, rate: 1.6 });
  const later = (ms: number, fn: () => void): void => { window.setTimeout(() => { if (el.isConnected) fn(); }, ms); };
  const knock = (rate: number, vol: number): void => audio.sfx('stamp', { rate, vol });
  if (g === 'stare') { push(stage, x, y, 1.13, 1900); audio.sfx('steps', { vol: 0.2, rate: 0.6 }); }
  if (g === 'lamp') { push(stage, x, y, 1.04, 1700); later(560, () => audio.sfx('lighter', { rate: 0.7 })); }
  if (g === 'fists') { push(stage, x, y, 1.09, 1700); later(430, () => { shake(stage, 'sh-table'); knock(0.5, 1); }); later(520, () => knock(0.55, 0.8)); }
  if (g === 'tap') for (const t of [380, 560, 740]) later(t, () => knock(1.5, 0.45));
  if (g === 'grill') { push(stage, x, y, 1.06, 1700); for (const t of [380, 610, 840]) later(t, () => knock(1.1, 0.5)); }
  if (g === 'caught') { later(430, () => { shake(stage, 'sh-hard'); knock(0.55, 1); }); push(stage, x, y, 1.08, 1700); }
  if (g === 'fan') for (const t of [150, 320, 490]) later(t, () => audio.sfx('draw', { rate: 0.9 }));
  if (g === 'stack') for (const t of [200, 380, 560, 740, 920]) later(t, () => { shake(stage, 'sh-table'); knock(0.7, 0.8); });
  if (g === 'clear') { push(stage, x, y, 1.07, 1700); later(520, () => { shake(stage, 'sh-hard'); audio.sfx('tear', { rate: 0.7 }); knock(0.5, 1); }); }
  if (g === 'cuffs' || g === 'file') later(470, () => { shake(stage, 'sh-table'); knock(g === 'cuffs' ? 1.3 : 0.6, 0.9); });
  if (g === 'smoke' || g === 'bills' || g === 'envelope' || g === 'matchbook') audio.sfx('slide', { at: 0.15, rate: 0.95 });
  if (g === 'back') push(stage, 640, 360, 1.05, 2100);
  const things = THINGS[g];
  for (const [, how, , , , after] of things ?? []) {
    if (how === 'drop' || how === 'flip' || how === 'cover') later(after + 430, () => { shake(stage, 'sh-table'); knock(g === 'empties' ? 1.5 : 0.75, 0.7); });
    else if (how === 'toss') later(after + 460, () => { shake(stage, 'sh-hard'); audio.sfx(after ? 'stamp' : 'tear', { rate: 0.8, vol: 0.9 }); });
    else audio.sfx('slide', { at: 0.1 + after / 1000, rate: 0.9 });
  }
  if (g === 'gloves' || g === 'rests' || g === 'ledger' || g === 'beads' || g === 'closing') push(stage, x, y, 1.07, 2200);
  if (g === 'chin') { push(stage, x, y, 1.16, 1800); audio.sfx('steps', { vol: 0.3, rate: 1.2 }); }
  if (g === 'bleed') { later(60, () => { shake(stage, 'sh-hard'); knock(0.6, 0.9); }); later(420, () => push(stage, x, y, 1.18, 1000)); later(560, () => { shake(stage, 'sh-hard'); knock(0.45, 1); }); }
  if (g === 'laststand') { fall(stage); later(120, () => knock(0.45, 0.8)); later(1130, () => { shake(stage, 'sh-hard'); knock(0.45, 1); }); }
  if (g === 'dead') { fall(stage); later(120, () => knock(0.45, 0.6)); }
  if (g === 'tide') { audio.sfx('slide', { rate: 0.45, vol: 0.7 }); later(1030, () => { shake(stage, 'sh-hard'); knock(0.4, 0.8); }); }
  if (things || g === 'tide' || g === 'dead' || g === 'laststand') { window.setTimeout(() => el.remove(), 2400); return; }
  window.setTimeout(() => el.remove(), ['slide', 'show', 'stare', 'smoke', 'bills', 'envelope', 'fan', 'stack', 'cuffs', 'file', 'matchbook'].includes(g) ? 2300 : 1700);
}

// ------------------------------------------------------------ the pub's card game
const SUITS = ['\u2660', '\u2665', '\u2666', '\u2663'], RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
type PCard = [rank: number, suit: number];
/** Two five-card hands: the winner's is a clear grade better (a pair against high card, two pair against a pair...). */
function hands(win: boolean): { you: PCard[]; them: PCard[]; youName: string; themName: string } {
  const deck: PCard[] = [];
  for (let r = 0; r < 13; r++) for (let s = 0; s < 4; s++) deck.push([r, s]);
  const take = (r: number): PCard => { const i = deck.findIndex((c) => c[0] === r); return deck.splice(i, 1)[0]!; };
  const loose = (n: number, avoid: number[]): PCard[] => {
    const out: PCard[] = [];
    while (out.length < n) { const r = Math.floor(rnd(0, 12.99)); if (avoid.includes(r) || out.some((c) => c[0] === r)) continue; const i = deck.findIndex((c) => c[0] === r); if (i < 0) continue; out.push(deck.splice(i, 1)[0]!); avoid.push(r); }
    return out;
  };
  const grades: [string, (used: number[]) => PCard[]][] = [
    ['HIGH CARD', (u) => loose(5, u)],
    ['A PAIR', (u) => { const r = Math.floor(rnd(2, 12)); u.push(r); return [take(r), take(r), ...loose(3, u)]; }],
    ['TWO PAIR', (u) => { const a = Math.floor(rnd(1, 7)), b = Math.floor(rnd(7, 12.9)); u.push(a, b); return [take(a), take(a), take(b), take(b), ...loose(1, u)]; }],
    ['THREE OF A KIND', (u) => { const r = Math.floor(rnd(3, 12.9)); u.push(r); return [take(r), take(r), take(r), ...loose(2, u)]; }],
  ];
  const lo = Math.floor(rnd(0, 2.99)), hi = Math.min(3, lo + 1);
  const used: number[] = [];
  const [hiName, hiMake] = grades[hi]!, [loName, loMake] = grades[lo]!;
  const hiHand = hiMake(used), loHand = loMake(used);
  const shuffle = (a: PCard[]): PCard[] => a.map((c) => [Math.random(), c] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
  return win ? { you: shuffle(hiHand), them: shuffle(loHand), youName: hiName, themName: loName } : { you: shuffle(loHand), them: shuffle(hiHand), youName: loName, themName: hiName };
}
const face = ([r, s]: PCard): string => `<span class="pc-face${s === 1 || s === 2 ? ' red' : ''}"><i>${RANKS[r]}</i><b>${SUITS[s]}</b><i class="dn">${RANKS[r]}</i></span>`;
/** Deal the sailors' hand. Calls done() once the hand is over (or at once with no motion). */
export function cardGameShow(stage: HTMLElement, win: boolean, bet: number, done: () => void): void {
  if (lessMotion(stage)) { done(); return; }
  stage.querySelector('.cg-show')?.remove();
  const h = hands(win);
  const row = (cs: PCard[], who: 'you' | 'them'): string => cs.map((c, i) =>
    `<div class="pc ${who}" style="--i:${i};--r:${rnd(-5, 5).toFixed(1)}deg"><div class="pc-in"><span class="pc-back"></span>${face(c)}</div></div>`).join('');
  const el = document.createElement('div');
  el.className = 'cg-show';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'The sailors\u2019 card game');
  el.innerHTML = '<div class="cg-cloth"></div><div class="cg-lamp"></div>' +
    `<div class="cg-label them">THE SAILORS <b>${h.themName}</b></div><div class="cg-row them">${row(h.them, 'them')}</div>` +
    `<div class="cg-pot"><img src="game/map/bills.webp" alt=""><span>$${bet * 2}</span></div>` +
    `<div class="cg-row you">${row(h.you, 'you')}</div><div class="cg-label you">YOU <b>${h.youName}</b></div>` +
    `<div class="cg-verdict ${win ? 'won' : 'lost'}">[${win ? 'YOU TAKE THE POT' : 'THE SAILORS TAKE IT'}]</div>`;
  stage.appendChild(el);
  let closed = false;
  const close = (): void => { if (closed) return; closed = true; el.classList.add('out'); window.setTimeout(() => el.remove(), 400); done(); };
  for (let i = 0; i < 10; i++) audio.sfx('draw', { at: 0.1 + i * 0.11, rate: 0.9 + Math.random() * 0.2, vol: 0.7 });
  window.setTimeout(() => el.classList.add('turn-them'), 1500);
  window.setTimeout(() => { el.classList.add('turn-you'); for (let i = 0; i < 5; i++) audio.sfx('draw', { at: i * 0.13, rate: 1.2 }); }, 2500);
  window.setTimeout(() => { el.classList.add('verdict', win ? 'pot-you' : 'pot-them'); audio.sfx('stamp'); audio.sfx('slide', { at: 0.2 }); }, 3500);
  window.setTimeout(close, 5200);
  el.addEventListener('click', (e) => { e.stopPropagation(); if (el.classList.contains('verdict')) close(); });
}

// ------------------------------------------------------------ the reels: cut scenes to watch again
/** A slip that offers to play a scene now (a memory just came back). It goes by itself after a while. */
export function watchSlip(stage: HTMLElement, label: string, go: () => void): void {
  stage.querySelector('.watch-slip')?.remove();
  const el = document.createElement('button');
  el.className = 'watch-slip';
  el.innerHTML = `<span class="ws-reel"></span><b>WATCH IT</b><i>${esc(label)}</i><small>or later, from the case board</small>`;
  el.addEventListener('click', (e) => { e.stopPropagation(); el.remove(); go(); });
  stage.appendChild(el);
  window.setTimeout(() => { el.classList.add('out'); window.setTimeout(() => el.remove(), 500); }, 9000);
}
/** The case board's film can: every scene seen this case, to play again. open: the list is out. */
export function reelsHtml(ids: string[], open: boolean, name: (id: string) => string): string {
  const can = `<button class="reels-can${open ? ' on' : ''}" data-act="reels" aria-label="The reels: watch a scene again"><span class="ws-reel"></span><b>THE REELS</b><i>[${ids.length}]</i></button>`;
  if (!open) return can;
  const list = ids.length
    ? ids.map((id) => `<button class="reel-row" data-act="reel" data-id="${esc(id)}"><span class="rr-play"></span>${esc(name(id))}</button>`).join('')
    : '<p class="reel-none">Nothing on film yet. Memories, Flashbacks and 3:15 go here once you have seen them.</p>';
  return can + `<div class="reels-shade" data-act="reels"></div><div class="reels-list"><h4>WATCH IT AGAIN</h4>${list}</div>`;
}
