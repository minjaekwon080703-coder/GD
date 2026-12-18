// Dec 18 playtest (the person): showing more of what happens.
//  - ambushBanner: an ambush is announced, loud and red, before the first card.
//  - guiltLight: the safelight's red flicker (the office lamp's, room.ts) also in street fights, stops and interrogations.
//  - fpGesture: in an interrogation (first person, no Kessler on screen) his own hand shows what the played card did:
//    a finger pointed at the suspect for pressure, a fist on the table, a photo slid across, a hand held up, a grab.
//  - cardGameShow: the pub's card game is dealt, turned and won or lost on the cloth before its result.
// Only pictures already in the game are used (his hand photos, the card art, the cuffs); see each art's SOURCES.md.
import * as audio from './audio';
import { esc } from './util';

const rnd = (a: number, b: number): number => a + Math.random() * (b - a);
const lessMotion = (stage: HTMLElement): boolean => stage.classList.contains('less-motion');
const noShake = (stage: HTMLElement): boolean => stage.classList.contains('no-shake');

function shake(stage: HTMLElement, cls = 'sh-hard'): void {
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
export type Gesture = 'point' | 'slam' | 'slide' | 'hold' | 'grab' | 'show';
const CAPTION: Record<Gesture, (him: string) => string> = {
  point: (h) => `POINTS AT ${h}`,
  slam: () => 'SLAMS THE TABLE',
  slide: (h) => `SLIDES IT OVER TO ${h}`,
  hold: () => 'HOLDS UP A HAND',
  grab: (h) => `GRABS ${h === 'HER' ? 'HER' : 'HIS'} COLLAR`,
  show: (h) => `PUTS IT IN FRONT OF ${h}`,
};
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
/**
 * Play a gesture. x, y: the suspect's face on the stage (where the stamps land). art: the card's picture, for a slid photo.
 * she: the suspect is a woman (the caption says her, not him).
 */
export function fpGesture(fx: HTMLElement, stage: HTMLElement, g: Gesture, x: number, y: number, art: string | null, she: boolean): void {
  const him = she ? 'HER' : 'HIM';
  const el = document.createElement('div');
  el.className = `fpg fpg-${g}${lessMotion(stage) ? ' still' : ''}`;
  // the hand starts below the screen's foot, under the cards, and reaches up toward the suspect's face
  const ang = Math.atan2(x - 640, 720 - y) * (180 / Math.PI) * 0.55;
  el.style.cssText = `--tx:${Math.round(x)}px;--ty:${Math.round(y)}px;--ang:${ang.toFixed(1)}deg`;
  let h = '';
  if (g === 'point') h = '<img class="fpg-hand" src="game/kessler/handPoint.webp" alt="">';
  else if (g === 'slam') h = '<img class="fpg-fist" src="game/kessler/fistF.webp" alt=""><i class="fpg-dust"></i>';
  else if (g === 'grab') h = '<img class="fpg-fist" src="game/kessler/jabF.webp" alt=""><i class="fpg-red"></i>';
  else if (g === 'hold') h = '<img class="fpg-open" src="game/kessler/handOpen.webp" alt="">';
  else h = `<div class="fpg-print">${art ? `<img src="${esc(art)}" alt="">` : '<img src="game/kit/envelope.webp" alt="">'}</div><img class="fpg-push" src="game/kessler/handOpen.webp" alt="">`;
  h += `<b class="fpg-cap">[${esc(CAPTION[g](him))}]</b>`;
  el.innerHTML = h;
  fx.appendChild(el);
  if (g === 'slam') { window.setTimeout(() => { shake(stage, 'sh-table'); audio.sfx('stamp', { rate: 0.55, vol: 1 }); }, 430); }
  if (g === 'grab') window.setTimeout(() => { shake(stage, 'sh-hard'); audio.sfx('tear', { rate: 0.7 }); }, 380);
  if (g === 'slide' || g === 'show') audio.sfx('slide', { at: 0.15, rate: 0.85 });
  if (g === 'point') audio.sfx('steps', { vol: 0.3, rate: 1.6 });
  window.setTimeout(() => el.remove(), g === 'slide' || g === 'show' ? 2300 : 1700);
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
