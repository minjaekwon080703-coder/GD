// Every number the player can read moves when it changes (the person asked, Dec 11: "any changes
// need a bit of animation"). After each draw, the numbers on the stage are read back and compared
// with the last time: a changed one counts up or down to its new value, gives a little jolt, and a
// torn paper chit with the difference (+3, -$5) floats off it. Cash gets the loudest chit.
//
// What is watched: anything with data-tick="name" (its first number), the fight's paper notes
// (TURN, CASH, EDGE ...: keyed by their words), the Nerve tag, the pile counts, the night's Heat
// and cash, and the enemies' Grit/Composure numbers. Nothing here changes the game.
import * as audio from './audio';
import { STAGE_W } from './stage';

// Where the last click landed (stage pixels): spent cash flies there, won cash flies from there.
let lastClick: [number, number] | null = null;
const toStage = (x: number, y: number): [number, number] | null => {
  const st = document.getElementById('stage'); if (!st) return null;
  const sr = st.getBoundingClientRect(), k = sr.width / STAGE_W;
  return k ? [(x - sr.left) / k, (y - sr.top) / k] : null;
};
window.addEventListener('pointerdown', (e) => { lastClick = toStage(e.clientX, e.clientY); }, true);

const SEL = '[data-tick], .sc.note, .nerve, .pile .n, .n-notice, .opp .num, .opp .who, .night .n-clock';
const seen = new Map<string, number>();
let scope = '';

const numOf = (t: string): number | null => {
  const m = /(-?)\$?\[?\$?(\d+)/.exec(t.replace(/\s+/g, ' '));
  return m ? Number(m[1] + m[2]) : null;
};
const keyOf = (el: HTMLElement): string => {
  if (el.dataset.tick) return el.dataset.tick;
  const words = (el.textContent ?? '').replace(/[\d$[\]+\-:]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);
  return `${el.className.split(' ')[0]}:${words}`;
};
const isMoney = (key: string): boolean => /cash/i.test(key);

/** Forget everything (a new fight, a new night): the first look at a number never animates. */
export function tickReset(name: string): void {
  if (name === scope) return;
  scope = name;
  for (const k of [...seen.keys()]) if (!isMoney(k)) seen.delete(k);   // cash carries from screen to screen
}

/** Read the numbers back from the stage and animate the ones that changed. */
export function tickScan(stage: HTMLElement, motion: boolean): void {
  const els = [...stage.querySelectorAll<HTMLElement>(SEL)];
  const count = new Map<string, number>();
  for (const el of els) {
    if (el.closest('.n-dev, .pop, #veil .scr-deck')) continue;
    const v = numOf(el.dataset.tickN ?? el.textContent ?? '');
    if (v === null) continue;
    let key = keyOf(el);
    const i = count.get(key) ?? 0; count.set(key, i + 1);
    if (i) key += `#${i}`;
    const was = seen.get(key);
    seen.set(key, v);
    if (was === undefined || was === v || !motion) continue;
    jolt(el, v - was, isMoney(key) || isMoney(el.className) || el.dataset.money !== undefined);
  }
}

function jolt(el: HTMLElement, d: number, money: boolean): void {
  el.classList.remove('tick-up', 'tick-down');
  void el.offsetWidth;                                   // restart the animation
  el.classList.add(d > 0 ? 'tick-up' : 'tick-down');
  window.setTimeout(() => el.classList.remove('tick-up', 'tick-down'), 900);
  // the paper chit floats off the number
  const stage = document.getElementById('stage');
  if (!stage) return;
  const sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
  const k = sr.width / STAGE_W;
  if (!k || !r.width) return;
  const chit = document.createElement('div');
  chit.className = `tick-chit${d > 0 ? ' up' : ' down'}${money ? ' money' : ''}`;
  chit.textContent = `${d > 0 ? '+' : '−'}${money ? '$' : ''}${Math.abs(d)}`;
  chit.style.left = `${(r.left + r.width / 2 - sr.left) / k}px`;
  chit.style.top = `${(r.top + r.height * 0.6 - sr.top) / k}px`;
  chit.style.setProperty('--rot', `${(Math.random() * 10 - 5).toFixed(1)}deg`);
  stage.appendChild(chit);
  window.setTimeout(() => chit.remove(), money ? 1900 : 1400);
  if (money) bills(stage, [(r.left + r.width / 2 - sr.left) / k, (r.top + r.height / 2 - sr.top) / k], d);
}

/** A few bills of the cash photo fly between the cash and what was clicked: out when it is spent, in when it is won. */
function bills(stage: HTMLElement, cash: [number, number], d: number): void {
  audio.sfx('slide', { rate: d < 0 ? 1.15 : 0.9 });
  const there = lastClick && Math.hypot(lastClick[0] - cash[0], lastClick[1] - cash[1]) > 60 ? lastClick : [cash[0] - 160, cash[1] + 220] as [number, number];
  const [from, to] = d < 0 ? [cash, there] : [there, cash];
  const n = Math.min(5, 2 + Math.floor(Math.abs(d) / 5));
  for (let i = 0; i < n; i++) {
    const b = document.createElement('img');
    b.src = 'game/map/bills.webp'; b.alt = ''; b.className = 'tick-bill';
    b.style.left = `${from[0]}px`; b.style.top = `${from[1]}px`;
    b.style.setProperty('--dx', `${(to[0] - from[0] + (Math.random() * 40 - 20)).toFixed(0)}px`);
    b.style.setProperty('--dy', `${(to[1] - from[1] + (Math.random() * 30 - 15)).toFixed(0)}px`);
    b.style.setProperty('--r0', `${(Math.random() * 30 - 15).toFixed(0)}deg`);
    b.style.setProperty('--r1', `${(Math.random() * 160 - 80).toFixed(0)}deg`);
    b.style.animationDelay = `${i * 90}ms`;
    stage.appendChild(b);
    window.setTimeout(() => b.remove(), 1100 + i * 90);
  }
}

/** Something gained (a card, an item, a riddle solved...): a paper slip pops up where you clicked and floats off. */
export function tickGain(text: string, i = 0): void {
  const stage = document.getElementById('stage');
  if (!stage) return;
  const at = lastClick ?? [640, 360];
  const slip = document.createElement('div');
  slip.className = 'tick-gain';
  slip.textContent = text;
  slip.style.left = `${Math.min(1100, Math.max(180, at[0]))}px`;
  slip.style.top = `${Math.max(80, at[1] - 30 - i * 44)}px`;
  slip.style.setProperty('--rot', `${(Math.random() * 6 - 3).toFixed(1)}deg`);
  slip.style.animationDelay = `${i * 260}ms`;
  stage.appendChild(slip);
  audio.sfx('pin', { at: i * 0.26 });
  window.setTimeout(() => slip.remove(), 2400 + i * 260);
}
