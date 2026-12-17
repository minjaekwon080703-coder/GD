// The hero murmuring to themselves (picked Dec 11, 2026: a small tan paper scrap, "chattier" timing, a soft mumble).
// The room calls idleTick() every frame while you stand at the table doing nothing; app.ts calls fightTurn() on each
// street-fight turn. What the hero is (who, which tier, the clock) is read off the night screen's data attributes.
import { MURMUR, MURMURS, RIDDLE_HINTS, type MurmurHero } from '../data/murmurs';
import { SIMPLE } from '../data/simplify';
import { mumble } from './audio';

interface Who { hero: MurmurHero; tier: number; loop: number; clock: number; named: number; riddle: string }
let who: Who = { hero: 'kessler', tier: 0, loop: 1, clock: 0, named: 0, riddle: '' };
let night = '';                       // hero + loop: the lines said are kept per night, so none repeats till the next loop
const said = new Set<string>();
let el: HTMLElement | null = null, hideT = 0;
let lastAct = performance.now(), nextAt = 0;
let fightRoll: { id: object; will: boolean; done: boolean } | null = null;

const HEROES: MurmurHero[] = ['kessler', 'ray', 'nora', 'john', 'pruitt'];
/** Read who's playing off the night screen (called whenever the room looks at the screen). */
export function readNight(root: ParentNode): void {
  const nt = root.querySelector<HTMLElement>('.night');
  if (!nt) return;
  const h = nt.dataset.hero as MurmurHero;
  who = { hero: HEROES.includes(h) ? h : 'kessler', tier: Number(nt.dataset.tier ?? 0), loop: Number(nt.dataset.loop ?? 1), clock: Number(nt.dataset.clock ?? 0), named: Number(nt.dataset.named ?? 0), riddle: nt.dataset.riddle ?? '' };
  const key = `${who.hero}-${who.loop}`;
  if (key !== night) { night = key; said.clear(); }
}

const hhmm = (clock: number): string => { const t = (22 * 60 + clock) % (24 * 60), h = Math.floor(t / 60) % 12 || 12; return `${h}:${String(t % 60).padStart(2, '0')}`; };
function fill(line: string): string {
  return line.replace('[time]', hhmm(who.clock)).replace('[tall]', ['The tall one', 'Kessler', 'Walt'][who.named] ?? 'The tall one');
}
function pick(kind: 'idle' | 'fight'): string | null {
  // now and then, a nudge at the room's next riddle instead (each hint once a night)
  // simplify #41: the riddles are a secret, no hints
  const hints = kind === 'idle' && !SIMPLE.shortTutor ? (RIDDLE_HINTS[who.riddle] ?? []).filter((l) => !said.has(l)) : [];
  if (hints.length && Math.random() < MURMUR.hintChance) { const l = hints[0]!; said.add(l); return fill(l); }
  const m = MURMURS[who.hero], tier = Math.max(0, Math.min(m.idle.length - 1, who.tier));
  const pool = kind === 'fight' ? [m.fight[Math.min(m.fight.length - 1, tier)]!] : [...m.idle[tier]!, ...(who.loop >= 3 ? m.late : [])];
  const fresh = pool.filter((l) => !said.has(l));
  if (!fresh.length) return null;
  const l = fresh[Math.floor(Math.random() * fresh.length)]!;
  said.add(l);
  return fill(l);
}

/** Put the scrap on screen for a while. */
function show(host: HTMLElement, line: string, where: 'room' | 'fight'): void {
  if (!el || !el.isConnected || el.parentElement !== host) { el?.remove(); el = document.createElement('div'); el.className = 'murmur'; el.setAttribute('aria-live', 'polite'); host.appendChild(el); }
  el.dataset.at = where; el.dataset.hero = who.hero;
  el.textContent = line;
  void el.offsetWidth; el.classList.add('on');
  mumble(line.length, who.hero === 'nora' ? 'high' : who.hero === 'pruitt' ? 'deep' : 'mid');
  clearTimeout(hideT);
  hideT = window.setTimeout(() => el?.classList.remove('on'), Math.max(3600, line.length * 70));
}
export function hush(): void { clearTimeout(hideT); el?.classList.remove('on'); }

/** Any key, click or scroll counts as doing something. */
export function acted(): void { lastAct = performance.now(); nextAt = 0; hush(); }
for (const t of ['keydown', 'pointerdown', 'wheel'] as const) window.addEventListener(t, acted, { passive: true, capture: true });

/** Called every frame by the room. quiet: something else is going on (a screen open, walking, another line showing). */
export function idleTick(host: HTMLElement, now: number, quiet: boolean): void {
  if (quiet) { lastAct = Math.max(lastAct, now - MURMUR.firstIdle * 500); return; }  // not idle; come back to it a little sooner
  const due = nextAt || lastAct + MURMUR.firstIdle * 1000;
  if (now < due) return;
  const line = pick('idle');
  nextAt = now + (MURMUR.gapMin + Math.random() * (MURMUR.gapMax - MURMUR.gapMin)) * 1000;
  if (line) show(host, line, 'room');
}

/** A street fight's turn begins. The fight object identifies the fight: each one rolls once whether it gets a line. */
export function fightTurn(host: HTMLElement, fight: object, turn: number, clock?: number, hero?: string): void {
  if (!fightRoll || fightRoll.id !== fight) fightRoll = { id: fight, will: Math.random() < MURMUR.fightChance, done: false };
  if (!fightRoll.will || fightRoll.done || turn < MURMUR.fightFromTurn) return;
  if (Math.random() < 0.5 && turn < MURMUR.fightFromTurn + 2) return;   // not always the very first turn it may
  fightRoll.done = true;
  if (clock !== undefined) who = { ...who, clock };
  if (hero && hero !== who.hero && HEROES.includes(hero as MurmurHero)) who = { ...who, hero: hero as MurmurHero, tier: 0 };
  const line = pick('fight');
  if (line) show(host, line, 'fight');
}
