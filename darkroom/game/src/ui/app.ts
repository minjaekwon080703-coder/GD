// The screen: drawing, clicks and animation. It only shows things and passes clicks on:
// every rule lives in src/engine, every number in src/data.
//
// How the screen is put together (all inside #stage, 1280 x 720):
//   #set   the backdrop, the paper puppets and the clock. Built once per fight, so the
//          puppets keep breathing between clicks.
//   #hud   everything else: lighter, notebook, move slips, piles, your hand, and the
//          title / test menu / result screens. Redrawn after every click.
//   #fx    things in flight: a played card, damage stamps, ash.
//   #veil  pop-ups (the notebook, the piles, settings).
//
// How a click becomes animation: the rules run at once and hand back a list of events
// (who hit whom, for how much). animate() lays those out on a timeline, and the screen
// shows the old numbers until each blow lands. Clicking during an animation skips it.
import { KESSLER_ONLY } from '../edition';
import { CARD_ART_CREDIT } from '../data/card-art-credits.gen';
import { fightTurn } from './murmur';
import { barkFor, caughtLine, hurtLine, murmurFor, showBark } from './barks';
import { titleLine } from './title-line';
import { ITEM, KEEPSAKE, NIGHT } from '../data/night';
import { CARDS, REWARD_POOL, kesslerDeck } from '../data/cards';
import { ENCOUNTERS } from '../data/enemies';
import { FIGHT } from '../data/tuning';
import { resolveInst, typeIn, worksIn } from '../engine/cards';
import { shownMove } from '../engine/enemies';
import { evidenceOptions, guards, fightResult, incoming, johnDrunk, seenAs, sellable, shownLie, startFight, stepFight, whyNot } from '../engine/fight';
import { RAY_ENDINGS } from '../data/ray-night';
import { STAMPS } from '../data/replay';
import { NORA_ENDINGS } from '../data/nora-night';
import { holders, eventBlocked, eventChoices, stampsNow, ENDINGS, boonsFor, guiltTier, newNight, newRun, nextNight, stepNight, type Boon, type Night, type NightAction, type Run } from '../engine/night';
import { seedRng } from '../engine/rng';
import type { Enemy, Event, Fight, FightAction, Hero, Outcome, Stance, ToldLie } from '../engine/types';
import { type DevSetup, devMenuHtml, deckBuilderHtml, newDevSetup } from '../dev/menu';
import { backHtml, frontHtml, laneNameHtml, placeArt, placeOf, testPlace, type Place } from './backdrops';
import { fidget, isMove, playMove, stopMove, stride } from './moves';
import { ambushBanner, cardGesture, fpGesture, gestureOf, gestureHurt, gestureLand, guiltLight, reelsHtml, watchSlip } from './show';
import { backOf, boardOf, FEET, KESSLER, oppAnim, oppHurt, rigOf, slot, SPOT, type Anim, cardHurt, cardMove, habitsOf, KESSLER_BLOCK, KESSLER_HABITS, KESSLER_STAGGER } from './art';
import { cardHtml, cardView, setCardHero } from './card';
import { SIMPLE, plainWords } from '../data/simplify';
import { dossierHtml, selectHtml } from './screens/select';
import { syncCorner, watchCorner } from './corner';
import { bedroomHtml, rayRiddleHtml, RAY_RIDDLE_LEN } from './screens/bedroom';
import { countingHtml, noraRiddleHtml, NORA_RIDDLE_LEN } from './screens/counting';
import { johnRiddleHtml, tankHtml, JOHN_RIDDLE_LEN } from './screens/tank';
import { attorneyHtml, pruittCaseHtml, pruittRiddleHtml, PRUITT_RIDDLE_LEN } from './screens/attorney';
import type { PruittRiddle } from '../data/pruitt-night';
import { JOHN_ENDINGS, type JohnRiddle } from '../data/john-night';
import { PRUITT_ENDINGS } from '../data/pruitt-night';
import type { NoraRiddle } from '../data/nora-night';
import type { RayRiddle } from '../data/ray-night';
import { describe, type Line } from './log';
import { caseNotesHtml, goalFold, mustWatch, newNightUi, nightHtml, nightLogHtml, nightOverHtml } from './night';
import { catHtml, pawHtml, setCatEye, type CatPose } from './cat';
import { knownHtml, tutorCheck } from './tutor';
import { teachFight } from './teach';
import { SET } from './set';
import { RAY_SET } from './ray-set';
import { warm } from './warm';
import { BACKDROP_FILES } from './backdrops';
import { ENEMIES, NEW_FACES, STREET_ENCOUNTERS } from '../data/enemies';
import { NORA_SET } from './nora-set';
import { JOHN_SET } from './john-set';
import { PRUITT_SET } from './pruitt-set';
import { boardClick, morph } from './tpl';
import { caseHtml, newCaseUi } from './screens/case';
import { endingHtml, endingLength } from './screens/ending';
import { boonText, callFor, canKeepAny, leaveHtml, wordRest, dawnHtml as dawnBoard, type Dawn, type DawnPhase } from './screens/dawn';
import { eventHtml } from './screens/event';
import { EVENT } from '../data/events';
import { deckHtml, type DeckShow, type DeckTab } from './screens/deck';
import { FORM_DEFAULT, pauseHtml, type FormSet, type PauseView, type EndTab } from './screens/pause';
import { drawExhibits, pulseExhibit, type ExhibitSpot } from './exhibits';
import { RELIC } from '../data/relics';
import { collectionAct, collectionHtml, framePeople, noteFound, openCollection } from './screens/collection';
import { KEEP_ART, rewardHtml, type After } from './screens/reward';
import { hasStopBoard, stopsHtml, tailOff, turnSpread } from './screens/stops';
import { hasSave, loadNight, saveNight, clearSave, allSaves, saveInfo, saveToSlot, type SaveInfo, type SaveSlot } from './save';
import { installTips } from './tip';
import { installLens } from './lens';
import { stanceOf } from '../data/stances';
import * as audio from './audio';
import { moveSyms, onMe, onThem, TRICK_HELP } from './fxsyms';
import { chipRow, chips, inline, symbolHelpHtml, symScan, type Sym } from './symbols';
import { tickGain, tickReset, tickScan } from './tick';
import { heldBurn, syncHeld } from './held';
import { DEFEAT_KEYS, playCrane, playDefeat, playFlashback, playReel, reelName } from './cut';
import { playPhase } from './phase';
import { callHtml, matchbookHtml, newRiddleUi, phoneHtml, shelfHtml, riddleHtml, riddleKey, sideCardHtml, sideNoteHtml, owedCardHtml } from './screens/office';
import type { Riddle } from '../engine/night';
import { benchHtml, benchVerdict, catDoorHtml, drawerHtml, newLifeUi, pressureHtml } from './screens/life';
import { BENCH_TEXT, CAT_DOOR_TEXT, DRAWER_TEXT, PRESSURE_MAX } from '../data/life';
import { beat, finishAll, typeNew, typing } from './typer';
import { setTextLevel, startTextFit } from './textfit';
import { clockText, esc, label, pin, plain, rnd, sc, stampTime } from './util';

// ------------------------------------------------------------ the page
const stage = document.getElementById('stage')!;
stage.innerHTML = '<div id="set"></div><div id="hud"></div><div id="fx"></div>' +
  '<div id="grain"><div class="vig"></div><svg width="1280" height="720" viewBox="0 0 1280 720" aria-hidden="true"><filter id="fgrain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"></feTurbulence><feColorMatrix type="saturate" values="0"></feColorMatrix></filter><rect width="1280" height="720" filter="url(#fgrain)"></rect></svg></div>' +
  '<div id="veil"></div><div id="bone" aria-hidden="true"></div><div id="toast"></div>';
const setEl = document.getElementById('set')!;
const hudEl = document.getElementById('hud')!;
const fxEl = document.getElementById('fx')!;
const veilEl = document.getElementById('veil')!;
const toastEl = document.getElementById('toast')!;

// ------------------------------------------------------------ settings (remembered if the browser allows it)
const settings = { nerve: FIGHT.nerve as number, draw: FIGHT.draw as number, showGuilt: false, motion: true, music: true, sfx: true, tips: true, seen: {} as Record<string, boolean>,
  /** The settings form's rows (board: Screen-pause-settings-endings), and the endings found so far. */
  form: { ...FORM_DEFAULT } as FormSet, endings: [] as number[],
  /** Achievement stamps earned in any game (Dec 13; for show only). */
  stamps: [] as string[],
  /** The highest Pressure level opened (Dec 19): finishing a case under level L opens L + 1. */
  pressure: 0 };
const NERVE_OPTIONS = [3, 4], DRAW_OPTIONS = [5, 6];
function loadSettings(): void {
  try {
    const saved = JSON.parse(window.localStorage.getItem('darkroom-game-settings') || '{}');
    if (saved && typeof saved === 'object') {
      if (NERVE_OPTIONS.includes(saved.nerve)) settings.nerve = saved.nerve;
      if (DRAW_OPTIONS.includes(saved.draw)) settings.draw = saved.draw;
      settings.showGuilt = !!saved.showGuilt;
      settings.motion = saved.motion !== false;
      settings.music = saved.music !== false;
      settings.sfx = saved.sfx !== false;
      settings.tips = saved.tips !== false;
      settings.seen = saved.seen && typeof saved.seen === 'object' ? saved.seen : {};
      if (saved.form && typeof saved.form === 'object') for (const k of Object.keys(FORM_DEFAULT) as (keyof FormSet)[]) { const v = saved.form[k]; if (Number.isInteger(v) && v >= 0 && v <= 4) settings.form[k] = v; }
      else if (saved.motion === false) settings.form.motion = 2;
      settings.motion = settings.form.motion < 2;
      if (Array.isArray(saved.endings)) settings.endings = saved.endings.filter((x: unknown) => Number.isInteger(x));
      if (Number.isInteger(saved.pressure)) settings.pressure = Math.max(0, Math.min(PRESSURE_MAX, saved.pressure));
      if (Array.isArray(saved.stamps)) settings.stamps = saved.stamps.filter((x: unknown) => typeof x === 'string');
    }
  } catch { /* no storage: the settings still work for this visit */ }
}
function saveSettings(): void {
  try { window.localStorage.setItem('darkroom-game-settings', JSON.stringify(settings)); } catch { /* fine */ }
}

// ------------------------------------------------------------ what the screen remembers
/** One fight being played from the test menu. */
interface Session { no: number; seed: string; fight: Fight; clock0: number; log: Line[]; place: Place }
/** The numbers the screen shows. During an animation these lag behind the real fight. */
interface EnemyV { hp: number; told: ToldLie[]; cancelled: boolean; gone: Enemy['gone'] }
interface View {
  clock: number; minutesLost: number; calm: number; turn: number; lawyerIn: number | null; caught: number;
  hold: boolean; over: Outcome | null; en: Record<number, EnemyV>; base: Fight;
}
interface Step { t: number; fn: () => void; done: boolean }
interface Timeline { steps: Step[]; timers: number[]; block: boolean }

const dev: DevSetup = newDevSetup();
const ui = {
  /** The ending's film strip: which frame is up. */
  endF: 0,
  /** Who the next new game is played as (the case files on the desk). */
  hero: 'kessler' as 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt',
  /** Ray's keepsakes that need a card: the pencil stub (rewrite) and the pitch pipe (both sides). */
  rayPick: null as null | 'pencil' | 'pitch',
  screen: 'title' as 'title' | 'menu' | 'fight' | 'night',
  night: null as Night | null,
  nui: newNightUi(),
  sess: null as Session | null,
  sessNo: 0,
  overlay: null as string | null,
  /** The case board's list of reels is out (Dec 18). */
  reelsOpen: false,
  /** The hero whose case-file page is open on the select screen. */
  dossier: 'kessler' as 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt',
  /** In the 3D office the blessing is not picked on the call screen: the desk telephone rings and he takes the tip there. */
  boonWait: false, boonLeave: false,
  choice: null as { uid: number; name: string; cancel: string; tear: string } | null,
  burning: false,
  picking: null as { uid: number; kind: 'any' | 'dead' | 'sell'; picks: number[] } | null,
  seedText: '',
  setKey: null as string | null,
  lag: null as View | null,
  line: null as Timeline | null,
  flying: {} as Record<number, boolean>,
  dealNext: false,
  tut: null as { kind: 'street' | 'interrogation'; i: number } | null,
  helpTab: 0,
  nerveShown: null as number | null,
  target: null as number | null,
  /** The screen after a fight (or a won card game): it stays up until CONTINUE. */
  after: null as After | null,
  deckTab: 'all' as DeckTab,
  /** Settings were opened from the pause notebook (BACK returns there), and the ending lifted off the string. */
  pauseBack: false, lift: null as number | null,
  /** Whose endings the ENDINGS string shows (a tab per hero, Dec 11). */
  endTab: 'kessler' as EndTab,
  /** What is pinned and tied on the case board. */
  caseUi: newCaseUi(),
  /** Dawn and the 10:00 call, while they play. */
  dawn: null as Dawn | null,
  /** What the voice said at ten: it stays pinned on the night map. */
  hint: '',
  /** What is typed or set on an office riddle sheet. */
  riddle: newRiddleUi(),
  /** The office's new sheets (Dec 19): the drawer's wheels, the bench's print. */
  life: newLifeUi(),
};

function fitStage(): void {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transformOrigin = '0 0';
  stage.style.transform = `scale(${s})`;
  stage.style.left = `${(window.innerWidth - 1280 * s) / 2}px`;
  stage.style.top = `${(window.innerHeight - 720 * s) / 2}px`;
}
function showError(err: unknown): void {
  const box = document.createElement('div');
  box.className = 'error';
  box.textContent = String(err instanceof Error ? err.message : err);
  document.body.appendChild(box);
}
let toastTimer = 0;
function toast(html: string, ms = 1800): void {
  toastEl.innerHTML = html;
  toastEl.className = 'show';
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toastEl.className = ''; }, ms);
}
/** A stamp earned mid game: a short header drops in at the top, the stamp and what it was for (round 3). */
function stampBanner(ids: string[]): void {
  ids.forEach((id, k) => {
    const st = STAMPS.find((x) => x.id === id);
    if (!st) return;
    window.setTimeout(() => {
      const el = document.createElement('div');
      el.className = 'stamp-head';
      el.innerHTML = `<small>STAMP EARNED</small><b>[${esc(st.name)}]</b><span>${esc(st.how)}</span>`;
      stage.appendChild(el);
      audio.sfx('stamp');
      window.setTimeout(() => el.classList.add('out'), 3600);
      window.setTimeout(() => el.remove(), 4200);
    }, k * 4300);
  });
}
function hideToast(): void { clearTimeout(toastTimer); toastEl.className = ''; }

// The screen is drawn in parts; a part is only touched when its content changed,
// so hovering and running animations aren't disturbed by an unrelated update.
const parts: Record<string, { el: HTMLElement; html: string }> = {};
function put(name: string, html: string): HTMLElement {
  let p = parts[name];
  if (!p) {
    p = parts[name] = { el: document.createElement('div'), html: '' };
    p.el.id = `h-${name}`;
    hudEl.appendChild(p.el);
  }
  if (p.html !== html) { p.el.innerHTML = html; p.html = html; }
  return p.el;
}

// A screen lifted from a board. It is changed in place (not replaced), so a card that has been
// dealt stays where it is while something else on the screen changes.
let boardNow = '';
function putBoard(id: string, html: string): void {
  const el = put('board', '');
  if (id !== boardNow || !html) { el.innerHTML = html; boardNow = id; return; }
  morph(el, html);
}

// ------------------------------------------------------------ the set: backdrop, puppets, clock
const many = (f: Fight): boolean => f.enemies.length > 1;
const spot = (f: Fight) => SPOT[f.kind];
/** Where one opponent's damage stamps appear. */
function stampAt(f: Fight, key: number): [number, number] {
  if (!many(f)) return [spot(f).stamp[0], spot(f).stamp[1]];
  const i = f.enemies.findIndex((e) => e.key === key), p = slot(Math.max(0, i), f.enemies.length);
  return [FEET.x + p.dx - 40, Math.round(FEET.y - 190 * p.s)];
}

const heroNow = (f: Fight): 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt' => f.hero ?? 'kessler';
/** The people across from you mutter while you take your time (playtest round 3): after 14 s with no input, then every 25-40 s. */
let idleSince = performance.now(), idleNext = 0;
for (const t of ['keydown', 'pointerdown', 'wheel'] as const) window.addEventListener(t, () => { idleSince = performance.now(); idleNext = 0; }, { passive: true, capture: true });
// While you think, someone on stage does something small every few seconds (Dec 22): never during a turn or under a page.
window.setInterval(() => {
  const s = ui.sess, f = s?.fight;
  if (!f || f.outcome || ui.screen !== 'fight' || ui.line || ui.lag || ui.overlay || ui.tut || !settings.motion || document.hidden || stage.classList.contains('less-motion') || Math.random() < 0.35) return;
  const who = f.enemies.filter((e) => !e.gone).map((e) => ({ pz: setEl.querySelector<HTMLElement>(`.oslot[data-key="${e.key}"] .o-pz`)!, habits: habitsOf(e, f.kind), dir: -1 as const, gap: gapTo(e.key) }));
  if (f.kind === 'street' && heroNow(f) === 'kessler') who.push({ pz: setEl.querySelector<HTMLElement>('#rig-k .pz')!, habits: KESSLER_HABITS, dir: 1 as never, gap: 0 });
  fidget(stage, who.filter((w) => w.pz));
}, 4200);
window.setInterval(() => {
  const f = ui.screen === 'fight' && ui.sess && !ui.lag && !ui.overlay ? ui.sess.fight : null;
  if (!f || f.outcome) { idleSince = performance.now(); idleNext = 0; return; }
  const now = performance.now(), due = idleNext || idleSince + 14000;
  if (now < due) return;
  idleNext = now + 25000 + Math.random() * 15000;
  const up = f.enemies.filter((e) => !e.gone), e = up[Math.floor(Math.random() * up.length)];
  const l = e ? murmurFor(e.def, heroNow(f)) : null;
  if (e && l) { const [x, y] = stampAt(f, e.key); showBark(stage, x, y - 130, l, 4200); }
}, 1000);
const rayHero = (): boolean => ui.night?.run.hero === 'ray';
const noraHero = (): boolean => ui.night?.run.hero === 'nora';
const johnHero = (): boolean => ui.night?.run.hero === 'john';
const pruittHero = (): boolean => ui.night?.run.hero === 'pruitt';
function buildSet(key0: string, f: Fight | null): void {
  const key = key0 + (rayHero() ? ':ray' : noraHero() ? ':nora' : johnHero() ? ':john' : pruittHero() ? ':pruitt' : '');
  if (ui.setKey === key) return;
  ui.setKey = key;
  fxEl.innerHTML = '';
  ui.flying = {};
  if (!f) { setEl.innerHTML = ''; return; } // the title screen is a scene of its own
  const s = backOf(f.kind), at = spot(f), place = ui.sess?.place ?? testPlace(f.kind === 'interrogation');
  setEl.innerHTML = backHtml(place) + (settings.motion && ui.night ? laneNameHtml(place) : '') + `<div class="rig-kessler${rayHero() ? ' is-ray' : noraHero() ? ' is-nora' : johnHero() ? ' is-john' : pruittHero() ? ' is-pruitt' : ''}" id="rig-k">${rayHero() ? RAY_SET : noraHero() ? NORA_SET : johnHero() ? JOHN_SET : pruittHero() ? PRUITT_SET : SET.kessler}</div>` + frontHtml(place) + '<div id="opps"></div>' + (place.id === 'studio' ? s.glow : '') +   // street: they stand on the boards; interrogation: he sits behind the table
    '<div class="onlyfight">' +
    '<div id="clock"><img class="face" src="game/kit/clock-face.webp" alt="">' +
    '<div id="ck-calm"><div id="ck-wedge"></div><div id="ck-calmn"></div></div>' +
    '<img id="ck-h" src="game/kit/clock-hour.png" alt=""><img id="ck-m" src="game/kit/clock-minute.png" alt=""><div class="pin"></div></div>' +
    sc('dark e2', at.time[0], at.time[1], 2, '', ' id="ck-time" title="The night clock. Your health is time."') +
    sc('dark e3', 716, 66, -6, '', ' id="ck-inc" title="Minutes their shown moves will cost you, after Calm."') +
    sc('dark', at.lost[0], at.lost[1], -1.5, '', ` id="ck-lost" title="Minutes lost in this fight. At ${FIGHT.knockoutAt} you are knocked out. The ${FIGHT.turnMinutes} minutes at the end of each turn do not count."`) +
    '</div>';
  syncOpps(f, null, settings.motion);
  if (settings.motion) walkIn(key);
}
/** The man you see twice: while John is drunk there is a second one of him, half there, beside the first. */
function twin(el: HTMLElement, opp: HTMLElement, two: boolean): void {
  const had = el.querySelector('.opp.twin');
  if (two && !had) {
    const g = opp.cloneNode(true) as HTMLElement;
    g.classList.remove('walkin');
    g.classList.add('twin');
    el.appendChild(g);
  } else if (!two && had) had.remove();
}
/** One puppet per opponent. New arrivals (backup, a fourth corner boy) are added as they come. */
function syncOpps(f: Fight, V: View | null, walk: boolean): void {
  const box = setEl.querySelector('#opps');
  if (!box) return;
  f.enemies.forEach((e, i) => {
    let el = box.querySelector<HTMLElement>(`.oslot[data-key="${e.key}"]`);
    if (!el) {
      if (V && !V.en[e.key]) return; // not on stage yet
      el = document.createElement('div');
      el.className = 'oslot';
      el.dataset.key = String(e.key);
      el.innerHTML = `<div class="opp ${rigOf(e).rig}${walk && box.children.length && e.def !== 'coat-half' ? ' walkin' : ''}${e.name === 'The bottom half' ? ' lower' : ''}">${rigOf(e).opp}</div>`;
      box.appendChild(el);
    }
    const p = slot(i, f.enemies.length);
    el.style.transformOrigin = `${FEET.x}px ${FEET.y}px`;
    el.style.transform = `translateX(${p.dx}px) scale(${p.s})`;
    const gone = V ? V.en[e.key]?.gone : e.gone;
    const opp = el.firstElementChild as HTMLElement;
    if (gone && !opp.classList.contains('down-fall') && !opp.classList.contains('down-walk') && !opp.classList.contains('down-slump') && !opp.classList.contains('down-sit')) { const pz = opp.querySelector('.o-pz'); if (pz) stopMove(pz); }
    const want = gone === 'fled' && e.traits.includes('patient') ? 'down-sit' : gone === 'fled' || (gone && e.def === 'dog') || (V ? V.over : f.outcome) === 'walked' ? 'down-walk' : gone === 'beaten' ? (f.kind === 'street' ? 'down-fall' : 'down-slump') : '';
    for (const c of ['down-walk', 'down-fall', 'down-slump', 'down-sit']) opp.classList.toggle(c, c === want);
    if (e.traits.includes('double')) twin(el, opp, seenAs(f, e) > 1 && !gone);
    opp.classList.toggle('phased', !!e.phased && !gone); // Dec 18: a boss in his second gear glows red
  });
  setEl.querySelector('#rig-k')?.classList.toggle('down', (V ? V.over : f.outcome) === 'knockedOut');
}
// The start of a fight: everyone walks on from the sides.
const WALK_MS = 1500;
function walkIn(key: string): void {
  const k = setEl.querySelector('#rig-k');
  const opps = [...setEl.querySelectorAll('.opp')];
  k?.classList.add('walkin');
  k?.querySelector('.pz')?.classList.add('walk');
  for (const o of opps) { o.classList.add('walkin'); o.querySelector('.o-pz')?.classList.add('o-walk'); }
  setTimeout(() => {
    if (ui.setKey !== key) return;
    k?.classList.remove('walkin');
    k?.querySelector('.pz')?.classList.remove('walk');
    for (const o of opps) { o.classList.remove('walkin'); o.querySelector('.o-pz')?.classList.remove('o-walk'); }
  }, WALK_MS + 60);
}

// The grey wedge on the clock face: the minutes Calm will cover (from the mockup).
function wedge(m0: number, mins: number): string {
  if (mins <= 0) return 'polygon(50% 50%, 50% 50%, 50% 50%)';
  const pts = ['50% 50%'], a0 = m0 * 6, a1 = (m0 + Math.min(mins, 59)) * 6, n = Math.max(2, Math.ceil((a1 - a0) / 5));
  for (let i = 0; i <= n; i++) {
    const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180, r = 41 + ((i * 37) % 5 - 2) * 0.8;
    pts.push(`${(50 + r * Math.sin(a)).toFixed(1)}% ${(50 - r * Math.cos(a)).toFixed(1)}%`);
  }
  return `polygon(${pts.join(', ')})`;
}
/** The dead bulb (an exhibit): in a street fight you can't see what they will do next, nor what it will cost. */
const moveHidden = (f: Fight): boolean => f.kind === 'street' && !!f.relics?.includes('dead-bulb');
function updateSet(f: Fight, V: View): void {
  const $ = (id: string) => document.getElementById(id)!;
  if (!document.getElementById('clock')) return;
  const ko = FIGHT.knockoutAt, m = V.clock % 60;
  const blind = moveHidden(f) || (!!f.me?.blind && !V.hold && !V.over);
  const hit = V.hold || V.over || moveHidden(f) ? 0 : incoming(f).reduce((s, r) => s + r.lost, 0) + (f.me?.bleed ?? 0);
  $('ck-h').style.transform = `rotate(${V.clock * 0.5}deg)`;
  $('ck-m').style.transform = `rotate(${V.clock * 6}deg)`;
  $('ck-calm').style.opacity = V.calm > 0 ? '0.9' : '0';
  $('ck-wedge').style.clipPath = wedge(m, V.calm);
  const mid = (m + Math.max(Math.min(V.calm, 59), 1) / 2) * 6 * Math.PI / 180;
  $('ck-calmn').style.left = `${(58 + 30 * Math.sin(mid)).toFixed(1)}px`;
  $('ck-calmn').style.top = `${(58 - 30 * Math.cos(mid)).toFixed(1)}px`;
  $('ck-calmn').textContent = `[${V.calm}]`;
  $('ck-time').firstElementChild!.textContent = stampTime(V.clock);
  $('ck-inc').firstElementChild!.textContent = blind ? '[?]' : hit ? `[-${hit}]` : '[0]';
  $('ck-inc').className = `sc dark e3${hit || blind ? '' : ' none'}`;
  $('ck-lost').firstElementChild!.innerHTML = `LOST <b>[${V.minutesLost}]</b> OF ${ko}`;
  $('ck-lost').className = `sc dark${(!blind && V.minutesLost + hit >= ko) || V.minutesLost >= ko * 0.75 ? ' danger' : ''}`;
  syncOpps(f, V, false);
}

// ------------------------------------------------------------ what the screen shows right now
function snapshot(s: Session): View {
  const f = s.fight;
  const en: Record<number, EnemyV> = {};
  for (const e of f.enemies) en[e.key] = { hp: e.hp, told: e.told.map((l) => ({ ...l })), cancelled: e.cancelled, gone: e.gone };
  return { clock: s.clock0 + f.elapsed, minutesLost: f.minutesLost, calm: f.calm, turn: f.turn, lawyerIn: f.lawyerIn, caught: f.caught.length, hold: false, over: f.outcome, en, base: f };
}
const look = (s: Session): View => ui.lag ?? snapshot(s);
/** The opponent a card will hit: the one you picked, or the first one standing. */
function targetOf(f: Fight): Enemy | undefined {
  const up = f.enemies.filter((e) => !e.gone);
  return up.find((e) => e.key === ui.target) ?? up[0];
}

// ------------------------------------------------------------ the fight, part by part
function topHtml(s: Session): string {
  const f = s.fight;
  const lighter = !f.usedKeepsakes.includes('lighter');
  const ray = f.hero === 'ray' || f.hero === 'nora' || f.hero === 'john' || f.hero === 'pruitt'; // Ray, Nora and John carry no lighter (Ray's badge works by itself; Nora has the funeral card)
  const tag = lighter ? (ui.burning ? 'PICK A CARD' : 'BURN IT') : 'SPENT';
  const place = plain(ENCOUNTERS[f.encounter]?.name ?? f.encounter);
  return '<div class="thread" style="left:57px;top:-4px;width:1.5px;height:32px"></div>' +
    (ray ? keepHang(f) : `<button class="lighter${lighter ? '' : ' spent'}${ui.burning ? ' armed' : ''}" data-act="lighter" aria-label="The lighter" title="The lighter: once per fight, burn a card from your hand. It is out for this fight only (back in your deck afterwards), and you draw a fresh one."><img src="game/kit/lighter.webp" alt=""></button>` +
    '<div class="thread" style="left:64px;top:84px;width:30px;height:1.5px;transform:rotate(40deg);transform-origin:0 0"></div>' +
    sc(`lt-tag${ui.burning ? ' wide' : ''}`, 70, 106, 8, tag) + keepsHung(f)) +
    // Dec 18 (playtest): the notebook left the fight screen; the whole fight's log is under NOTEBOOK when it ends
    '<div class="btnwrap" style="position:absolute;left:412px;top:10px;rotate:1.5deg"><button class="pbtn tiny" data-act="open" data-what="panel">SETTINGS</button></div>' +
    '<div class="btnwrap" style="position:absolute;left:498px;top:12px;rotate:-2deg"><button class="pbtn tiny" data-act="open" data-what="help">HELP</button></div>' +
    (ui.night ? pocketHtml(f, ui.night) : DEV ? '<div class="btnwrap" style="position:absolute;left:412px;top:44px;rotate:-1deg"><button class="pbtn tiny off" data-act="menu">TEST MENU</button></div>' : '') +
    (settings.showGuilt ? sc('note lie', 412, 78, -2, `GUILT [${f.guilt}] HEAT [${f.heat}]`, ' title="Hidden from players. Shown because the test panel says so."') : '') +
    sc('f-28', Math.min(928, 1140 - Math.round(place.length * 14.2)), 14, 1.5, `<span style="font-size:22px;line-height:26px">${label(place)}</span>`);
}

/** The other four heroes' starting keepsakes hang where Kessler's lighter does, on the same thread (playtest round 2):
 * Ray's old badge (it works by itself), Nora's funeral card, John's flask, Pruitt's smokes. Clicking one uses it. */
const KEEP_HANG: Record<string, { k: string; act: string; img: string; tag: string; used: string; tip: string }> = {
  ray: { k: 'badge', act: '', img: 'game/kit/old-badge.webp', tag: 'THE BADGE', used: 'THE BADGE', tip: 'His old badge. It works by itself: the badge side of every card is the one people listen to.' },
  nora: { k: 'funeral-card', act: 'f-nora', img: 'game/kit/funeral-card.webp', tag: 'IN HIS NAME', used: 'SPENT', tip: 'Dewey’s funeral card. Once a fight: call in what your target owes at 2 a mark, in his name, without the Deacon’s book (no Undertow).' },
  john: { k: 'old-flask', act: 'f-john', img: 'game/props/bottle.webp', tag: 'A SWIG', used: 'EMPTY', tip: 'The old flask. Once a fight, when it is full: +2 Drink, draw 1. The bar fills it.' },
  pruitt: { k: 'cigarette-case', act: 'f-pruitt', img: 'game/kit/smokes.webp', tag: 'OFFER ONE', used: 'SPENT', tip: 'The cigarette case. Once a fight: the shown move doesn’t happen. Nobody talks while they’re lighting up.' },
};
function keepHang(f: Fight): string {
  const h = KEEP_HANG[f.hero ?? ''];
  if (!h || (h.k !== 'badge' && !f.keepsakes.includes(h.k))) return '';
  const fresh = h.k === 'badge' || (!f.usedKeepsakes.includes(h.k) && (h.k !== 'old-flask' || !!f.flaskFull));
  const tag = h.k === 'old-flask' && !f.usedKeepsakes.includes(h.k) && !f.flaskFull ? 'NOT YET' : fresh ? h.tag : h.used;
  return `<button class="lighter keep-hang kh-${esc(f.hero ?? '')}${fresh ? '' : ' spent'}"${h.act ? ` data-act="${h.act}" data-k="${h.k}"` : ''} aria-label="${esc(h.tag)}" title="${esc(h.tip)}"><img src="${h.img}" alt=""></button>` +
    '<div class="thread" style="left:64px;top:84px;width:30px;height:1.5px;transform:rotate(40deg);transform-origin:0 0"></div>' +
    sc('lt-tag wide', 70, 106, 8, tag);
}

/** Kessler's other keepsakes hang beside the lighter on threads of their own (Dec 19, the person: "hang them like the
 *  lighter, no need for their names"): every one he carries shows, pictures only. The ones you use in a fight are
 *  clicked where they hang; the rest just hang there (their hover note says what they do). */
const HUNG_ACT: Record<string, string> = { 'pocket-watch': 'f-watch', hymnal: 'f-hymn', notebook: 'f-dirt' };
function keepsHung(f: Fight): string {
  const ks = f.keepsakes.filter((k) => k !== 'lighter' && KEEP_ART[k]);
  return ks.map((k, i) => {
    const x = 148 + i * 64, len = [30, 48, 22, 40, 34][i % 5]!, act = HUNG_ACT[k];
    const live = !!act && (k !== 'notebook' || f.kind === 'interrogation');
    const used = f.usedKeepsakes.includes(k);
    const tip = (KEEPSAKE[k]?.text ?? '') + (k === 'notebook' && f.kind !== 'interrogation' ? ' (Interrogations only.)' : used ? ' (Used this fight.)' : '');
    return `<div class="thread" style="left:${x + 33}px;top:-4px;width:1.5px;height:${len + 6}px"></div>` +
      `<button class="hung-keep hk-${esc(k)}${live ? ' live' : ''}${(act && !live) || used ? ' spent' : ''}" style="left:${x}px;top:${len}px;rotate:${[-5, 4, -3, 6, -2][i % 5]}deg"` +
      `${live && !used ? ` data-act="${act}"` : ''} title="${esc(tip)}" aria-label="${esc(KEEPSAKE[k]?.name ?? k)}"><img src="${KEEP_ART[k]}" alt=""></button>`;
  }).join('');
}

/** In a night: the keepsakes and pocket items you can use in this fight. */
function pocketHtml(f: Fight, n: Night): string {
  const b: [string, string, string, boolean][] = [];
  // Ray's keepsakes and items (Gameplay.md, Ray Doyle).
  const fresh = (k: string): boolean => !f.usedKeepsakes.includes(k);
  if (f.keepsakes.includes('whistle')) b.push(['f-ray" data-k="whistle', 'BLOW THE WHISTLE', 'Once a fight: somebody comes and takes the next hit for you. Depends who’s listening.', fresh('whistle')]);
  if (f.keepsakes.includes('pencil')) b.push(['f-ray" data-k="pencil', ui.rayPick === 'pencil' ? 'PICK A CARD' : 'REWRITE', 'Once a fight: pick a card, and its badge side and street side swap numbers for this fight.', fresh('pencil')]);
  if (f.keepsakes.includes('pitch-pipe')) b.push(['f-ray" data-k="pitch', ui.rayPick === 'pitch' ? 'PICK A CARD' : 'BOTH SIDES', 'Once a fight: play both sides of one card, paying its cost once.', fresh('pitch-pipe')]);
  if (n.items.includes('speed-loader')) b.push(['f-item" data-id="speed-loader', 'SPEED LOADER', 'Two more in the cylinder: +2 Nerve this turn.', true]);
  if (n.items.includes('smelling-salts')) b.push(['f-item" data-id="smelling-salts', 'SMELLING SALTS', 'Remove 1 Wound card on the spot.', true]);
  if (n.items.includes('handcuffs') && f.kind === 'street') b.push(['f-item" data-id="handcuffs', 'HANDCUFFS', 'End this street fight at once: no card, no cash, Heat +2. Not against bosses.', true]);
  // Nora's keepsakes and items (Gameplay.md, Nora Malone).
  // (hangs on the thread now: keepHang)
  if (f.keepsakes.includes('rosary')) b.push(['f-nora" data-k="rosary', 'ROSARY', 'Once a fight: the water goes down a little, and the card the bay took this turn comes back.', fresh('rosary')]);
  if (n.items.includes('candle-stub')) b.push(['f-item" data-id="candle-stub', 'CANDLE STUB', 'Two more lit off the stub: +2 Nerve this turn.', true]);
  if (n.items.includes('sealed-envelope')) b.push(['f-item" data-id="sealed-envelope', 'SEALED ENVELOPE', 'Hand it to your target: 2 Owed marks.', true]);
  if (n.items.includes('holy-water')) b.push(['f-item" data-id="holy-water', 'HOLY WATER', 'Remove 1 Wound card on the spot.', true]);
  if (n.items.includes('hush-money') && f.kind === 'street') b.push(['f-item" data-id="hush-money', 'HUSH MONEY', 'Pay them off: the street fight ends at once, no card, no cash. The water rises.', true]);
  // John's keepsakes and items (Card pool - John Doe).
  // (hangs on the thread now: keepHang)
  if (f.keepsakes.includes('peppermints')) b.push(['f-john" data-k="peppermints', 'PEPPERMINTS', 'Once a fight: the hand reads sober for a turn.', fresh('peppermints')]);
  if (f.keepsakes.includes('handkerchief')) b.push(['f-john" data-k="handkerchief', 'HER HANDKERCHIEF', 'Once a fight: the next card you play is Believed.', fresh('handkerchief')]);
  if (n.items.includes('black-coffee')) b.push(['f-item" data-id="black-coffee', 'BLACK COFFEE', '-3 Drink.', true]);
  if (n.items.includes('pint-of-rye')) b.push(['f-item" data-id="pint-of-rye', 'A PINT OF RYE', '+3 Drink.', true]);
  if (n.items.includes('aspirin')) b.push(['f-item" data-id="aspirin', 'ASPIRIN', 'Remove 1 Wound card on the spot.', true]);
  // Pruitt's keepsakes and items (Card pool - Harold Pruitt).
  // (hangs on the thread now: keepHang)
  if (f.keepsakes.includes('spectacles')) b.push(['f-pruitt" data-k="spectacles', 'OVER THE TOP', 'Once a fight: see their next moves, three deep.', fresh('spectacles')]);
  if (n.items.includes('aspirin-bottle')) b.push(['f-item" data-id="aspirin-bottle', 'ASPIRIN BOTTLE', `Two more, dry: +${FIGHT.aspirinBottle} Nerve this turn.`, true]);
  if (n.items.includes('iodine')) b.push(['f-item" data-id="iodine', 'IODINE', 'Remove 1 Wound card on the spot.', true]);
  if (n.items.includes('deacons-envelope') && f.kind === 'street') b.push(['f-item" data-id="deacons-envelope', 'THE DEACON’S ENVELOPE', `End this street fight at once: no card, no cash, Deacon +${FIGHT.deaconsEnvelope}. Not against bosses.`, true]);
  if (n.items.includes('coffee')) b.push(['f-item" data-id="coffee', 'COFFEE', 'Drink it now: +1 Nerve this turn.', true]);
  if (n.items.includes('bandage')) b.push(['f-item" data-id="bandage', 'BANDAGE', 'Remove 1 Wound card on the spot.', true]);
  if (n.items.includes('snub-nose') && f.kind === 'street') b.push(['f-item" data-id="snub-nose', 'SNUB NOSE 38', 'End this fight at once: no card, no cash, Heat +2.', true]);
  // Round 3 (Dec 14): pocket items show as their own cut-out photos (coffee is a cup, the bandage a roll), with the name under them.
  if (!b.length) return '';
  return '<div class="f-pocket">' + b.map((x, i) => {
    // keepsakes show their own picture too (Dec 18: "each keepsake should have an image")
    const id = /data-id="([a-z-]+)/.exec(x[0])?.[1] ?? '', kid = /data-k="([a-z-]+)/.exec(x[0])?.[1] ?? POCKET_KEEP[x[0]] ?? '', pic = ITEM_PIC[id] ?? KEEP_ART[kid];
    return `<button class="fp-item${pic ? ' pic' : ''}${x[3] ? '' : ' off'}" data-act="${x[0]}" title="${esc(x[2])}" style="rotate:${[-2, 1.5, -1, 2][i % 4]}deg">` +
      (pic ? `<img src="${pic}" alt="">` : '') + `<span>${x[1]}</span></button>`;
  }).join('') + '</div>';
}
/** Kessler's in-fight keepsake buttons, by their action, to the keepsake they are. */
const POCKET_KEEP: Record<string, string> = {}; // Dec 19: Kessler's keepsakes hang on threads now (keepsHung)
/** The pictures of pocket items in a fight: real cut-out photos already in the game (full paths, so inlined ones resolve). */
const ITEM_PIC: Record<string, string> = {
  coffee: 'game/props/cup.webp', 'black-coffee': 'game/props/mug.webp', bandage: 'blobs/a6e51dee0159fac93eaa8d6f340e8654.webp', 'snub-nose': 'blobs/d65e1671b35410d662b94876c9834d50.webp',
  'speed-loader': 'game/ray/cylinder.webp', 'smelling-salts': 'game/props/medicine.webp', handcuffs: 'game/props/cuffs.webp',
  'candle-stub': 'game/nora/candle-lit.webp', 'sealed-envelope': 'game/kit/envelope.webp', 'holy-water': 'game/props/cross.webp', 'hush-money': 'game/map/bills.webp',
  'pint-of-rye': 'game/props/bottle.webp', aspirin: 'game/pruitt/tin.webp', 'aspirin-bottle': 'game/props/medicine.webp', iodine: 'game/props/medicine.webp',
  'deacons-envelope': 'game/kit/envelope.webp',
};

/** The second line of a move slip: what the move does besides its minutes. */
function slipLine(f: Fight, e: Enemy, inc: { minutes: number; wound: boolean; noCalm: boolean; witness?: boolean } | undefined): string {
  const m = shownMove(e);
  const fx = <K extends string>(k: K) => m.fx.find((x) => x.k === k) as (Extract<typeof m.fx[number], { k: K }> | undefined);
  if (m.lie) return `BLOCKS <b>[${m.lie.block + (m.lie.perGuard ?? 0) * guards(f)}]</b> ONCE TOLD`;
  if (inc?.witness && inc.minutes) return 'AT THE WITNESS';
  if (inc?.wound) return 'AND A WOUND';
  if (inc?.noCalm) return 'CALM WONT STOP IT';
  if (fx('lawyer')) return `WALKS OUT IN <b>[${fx('lawyer')!.turns}]</b> TURNS`;
  if (fx('lock')) return 'HOLDS DOWN ONE OF YOUR CARDS';
  if (fx('discardNext')) return 'KNOCKS A CARD FROM YOUR NEXT HAND';
  if (fx('windup')) return 'HIS NEXT SWING HITS DOUBLE';
  if (fx('feint')) return 'HIS NEXT CUT IGNORES CALM';
  if (fx('lift')) return `TAKES <b>[$${Math.min(fx('lift')!.n, f.cash)}]</b>`;
  if (fx('run')) return 'HE RUNS  NO REWARD';
  if (fx('backup')) return 'CALLS IN A DOCK THUG';
  if (fx('heat')) return `HEAT <b>[+${fx('heat')!.n}]</b> UNLESS BEATEN`;
  if (fx('mouthOff')) return 'JABS HIT HARDER NEXT TURN';
  if (fx('evidenceTax')) return 'EVIDENCE COSTS MORE NEXT TURN';
  if (m.kind === 'stall') return 'A STALL  MINUTES LOST';
  return inc?.minutes ? 'MINUTES LOST' : '';
}
const STATUS_NOTE0 = { dazed: 'DAZED  TAKES HALF AGAIN', winded: 'WINDED  HITS SOFTER', sweating: 'SWEATING', flustered: 'FLUSTERED  WEAKER LIES' } as const;
// simplify #12: two statuses, one name each in both fights
const STATUS_NOTE = SIMPLE.twoStatuses ? { dazed: 'RATTLED  TAKES HALF AGAIN', winded: 'OFF BALANCE  WEAKER MOVES', sweating: 'RATTLED  TAKES HALF AGAIN', flustered: 'OFF BALANCE  WEAKER MOVES' } as const : STATUS_NOTE0;

function oppHtml(s: Session, V: View): string {
  const f = s.fight, base = V.base;
  const blind = moveHidden(f), inc = V.hold || V.over ? [] : incoming(base);
  const target = targetOf(f);
  let h = '';
  const slipFor = (e: Enemy) => {
    const b = base.enemies.find((x) => x.key === e.key);
    if (!b || !b.queue.length || V.over) return null;
    if (base.me?.blind) return { m: { ...shownMove(b), name: 'You can’t see', text: 'You are Blinded this turn' }, l1: '<span>? ? ?</span>', l2: `<span class="syrow">${inline([{ id: 'blind', name: 'Blinded', tip: 'Whatever he does next, you can not see it.' }])}</span>`, lie: false, cancelled: V.en[e.key]!.cancelled };
    const m = shownMove(b), row = inc.find((r) => r.enemy === e.key), cancelled = V.en[e.key]!.cancelled;
    if (blind && !cancelled) return { m: { name: 'Dead bulb', text: 'It is too dark to see what they will do next.' }, l1: '<span>TOO DARK</span>', l2: 'TO SEE HIS MOVE', lie: false, cancelled };
    const lie = cancelled ? null : shownLie(base, b) ?? (m.lie ? { tag: m.lie.tag } : null);
    let l1 = `<span>${label(m.name)}</span>`;
    if (lie) l1 += `<b class="clue">[${lie.tag.toUpperCase()}]</b>`;
    else if (row?.minutes) l1 += `<b>[${row.minutes}]</b>`;
    const block = m.lie ? m.lie.block + (m.lie.perGuard ?? 0) * guards(base) : null;
    const l2 = cancelled ? (f.kind === 'interrogation' ? HE(f, 'CAUGHT  HE STAYS QUIET') : 'STOPPED') : base.effects ? `<span class="syrow">${inline(heSyms(f, moveSyms(base, m, block, row)))}</span>` : plainWords(slipLine(base, b, row));
    return { m, l1, l2, lie: !!lie, cancelled };
  };

  if (!many(f)) {
    const e = f.enemies[0]!, v = V.en[e.key]!, at = spot(f);
    const sl = v.gone ? null : slipFor(e);
    if (sl) {
      h += `<div class="sc slip${sl.lie ? ' lie' : ''}${sl.cancelled ? ' caught' : ''}" style="left:${at.slip[0]}px;top:${at.slip[1]}px;transform:rotate(-2deg)" title="${esc(plainWords(`${sl.m.name}: ${sl.m.text}`))}">` +
        `<i><div class="l1${plain(sl.m.name).length > 12 ? ' long' : ''}">${sl.l1}</div><div class="l2">${sl.l2}</div></i></div>` + pin(at.slip[0] + 84, at.slip[1] - 2);
    }
    // his name, and the strip that tears shorter as he loses Grit or Composure
    const w = Math.round(170 * Math.max(0, v.hp) / e.maxHp), out = w < at.stat.length * 9 + 52;
    h += `<div class="sc" id="np-name" style="${f.kind === 'street' && plain(e.name).length > 11 ? 'left:1266px;translate:-100% 0' : `left:${at.name[0]}px`};top:${at.name[1]}px;transform:rotate(-2deg)"><i style="min-width:${at.name[2]}px">${label(e.name)}</i></div>` +
      `<div id="np-strip" style="left:${at.strip[0]}px;top:${at.strip[1]}px"><div class="ghost"></div><div class="left" style="width:${w}px"></div>` +
      `<div class="what">${out ? '' : at.stat}</div><div class="num${out ? ' out' : ''}" style="left:${out ? w + 8 : w - 8}px">${out ? `[${v.hp}] ${at.stat}` : `[${v.hp}]`}</div></div>`;
    // told lies: red cracked-paper bubbles. The first one soaks up damage first.
    const spots = [[0, 0, -3], [-22, 134, 2], [-264, 30, 3], [-276, 164, -2]]; // wider bubbles (Dec 13): no overlap
    v.told.slice(0, spots.length).forEach((l, i) => {
      const p = spots[i]!;
      h += `<div class="bubble${i > 1 ? ' flip' : ''}" style="left:${at.bubble[0] + p[0]!}px;top:${at.bubble[1] + p[1]!}px;rotate:${p[2]}deg" title="A told lie. It blocks damage until it is used up or torn down. The oldest blocks first.">` +
        '<div class="bg"></div><svg width="220" height="112" viewBox="0 0 220 112"><polyline points="150,4 142,22 151,30 139,48" fill="none" stroke="#2a0b0a" stroke-width="1.6"/><polyline points="12,60 26,64 30,78" fill="none" stroke="#2a0b0a" stroke-width="1.3"/></svg>' +
        `<div class="say">${esc(l.name)}.${i === 0 && v.told.length > 1 ? ' This one blocks first.' : ''}</div>` +
        `<span class="tg">[${l.tag.toUpperCase()}]</span><div class="bl">BLOCKS <b>[${l.block}]</b></div></div>`;
    });
    // notes under his strip
    const notes: [string, string][] = [];
    if (v.told.length > spots.length) notes.push(['bt', `AND <b>[${v.told.length - spots.length}]</b> MORE LIES`]);
    if (V.base.ward && e.key === base.enemies[0]!.key) notes.push([`bt${V.base.ward.down ? ' neg' : ''}`, V.base.ward.down ? 'WITNESS DOWN' : `WITNESS <b>[${V.base.ward.hp}]</b>`]);
    if (V.lawyerIn !== null && !base.effects) notes.push(['bt lie', `${V.base.bolting ? 'GONE IN' : 'LAWYER IN'} <b>[${V.lawyerIn}]</b> ${V.lawyerIn === 1 ? 'TURN' : 'TURNS'}`]);
    if (e.crackAt && !base.effects) notes.push(['bt', `LIES CAUGHT <b>[${V.caught}]</b> OF ${e.crackAt}`]);
    const b = base.enemies.find((x) => x.key === e.key), syms: Sym[] = [];
    if (base.effects) { // Dec 22: Kessler's fights stamp the effects as symbols (ui/symbols.ts)
      if (V.lawyerIn !== null) syms.push(base.bolting ? { id: 'door', n: V.lawyerIn, name: 'Gone in', bad: true, tip: `He is out the door in ${V.lawyerIn} turn${V.lawyerIn === 1 ? '' : 's'}.` } : { id: 'lawyer', n: V.lawyerIn, name: 'Lawyer in', bad: true, tip: `His lawyer walks him out in ${V.lawyerIn} turn${V.lawyerIn === 1 ? '' : 's'}.` });
      if (e.crackAt) syms.push({ id: 'lie', n: `${V.caught}/${e.crackAt}`, name: 'Lies caught', tip: `Catch ${e.crackAt} and he breaks on the spot.` });
      if (b && !V.over && !v.gone) syms.push(...onThem(b, f));
    }
    if (b && !V.hold && !V.over) {
      if (!blind && !base.me?.blind) for (let a = 1; a < b.seen && a < b.queue.length; a++) {
        const next = b.moves.find((x) => x.id === b.queue[a]);
        if (next) notes.push([`bt${next.lie ? ' lie' : ''}`, (a === 1 ? 'THEN ' : 'AFTER THAT ') + label(next.name)]);
      }
      if (!base.effects) for (const st of Object.keys(STATUS_NOTE) as (keyof typeof STATUS_NOTE)[]) if (b.statuses[st] > 0) notes.push(['bt neg', `${STATUS_NOTE[st]} <b>[${b.statuses[st]}]</b>`]);
      if (b.windup && !base.effects) notes.push(['bt lie', 'WOUND UP']);
      if (b.feint && !base.effects) notes.push(['bt lie', 'FEINTED']);
      if (b.owed && !base.effects) notes.push(['bt owed', `OWES <b>[${b.owed}]</b> ${b.owed === 1 ? 'LINE' : 'LINES'}`]);
    }
    h += chips(heSyms(f, syms), 'them', at.notes[0], at.notes[1] + 2, 168);
    const under = Math.ceil(syms.length / 3) * 56; // the notes that stay words sit under the symbols
    notes.forEach((n, i) => { h += sc(`note ${n[0]}${i % 2 ? ' e2' : ' e3'}`, Math.min(at.notes[0] + (i % 2) * 6, 1252 - n[1].replace(/<[^>]+>/g, '').length * 10), /* a long one starts further left, so its end stays on the page */ at.notes[1] + under + i * 30, i % 2 ? -2 : 3, n[1]); });
    return h;
  }

  // several opponents: a small tag over each head. Click a tag (or the man) to aim at him.
  const n = f.enemies.length;
  f.enemies.forEach((e, i) => {
    const v = V.en[e.key];
    if (!v || v.gone) return;
    const p = slot(i, n), w = n >= 4 ? 132 : 150;
    const x = Math.round(FEET.x + p.dx - w / 2 + 8), y = Math.max(44, Math.round(FEET.y - 312 * p.s - 108)) + (i % 2) * 8;
    const sl = slipFor(e), b = base.enemies.find((q) => q.key === e.key);
    const marks = b ? (Object.keys(STATUS_NOTE) as (keyof typeof STATUS_NOTE)[]).filter((st) => b.statuses[st] > 0).map((st) => st.toUpperCase()).concat(b.windup ? ['WOUND UP'] : [], b.feint ? ['FEINTED'] : [], b.owed ? [`OWES ${b.owed}`] : []) : [];
    const aimed = target?.key === e.key && !V.over;
    h += `<button class="etag${aimed ? ' aim' : ''}${sl?.cancelled ? ' caught' : ''}" data-act="target" data-key="${e.key}" style="left:${x}px;top:${y}px;width:${w}px;rotate:${[-2, 1.5, -1, 2][i % 4]}deg" title="${sl ? esc(plainWords(`${sl.m.name}: ${sl.m.text}`)) : ''}">` +
      `<span class="who">${label(e.name)}<b>[${v.hp}]</b></span>` +
      (sl ? `<span class="does">${sl.l1}</span><span class="more">${sl.l2}</span>` : '') +
      (base.effects ? (b && onThem(b, f).length ? `<span class="syrow on">${chipRow(onThem(b, f), `e${e.key}`)}</span>` : '') : marks.length ? `<span class="more">${marks.join('  ')}</span>` : '') +
      (aimed ? '<span class="aimed">YOUR TARGET</span>' : '') + '</button>' +
      `<button class="ehit" data-act="target" data-key="${e.key}" aria-label="Aim at ${esc(e.name)}" style="left:${Math.round(FEET.x + p.dx - 62 * p.s)}px;top:${Math.round(FEET.y - 310 * p.s)}px;width:${Math.round(140 * p.s)}px;height:${Math.round(310 * p.s)}px"></button>`;
  });
  return h;
}

function meHtml(s: Session): string {
  const f = s.fight, notes: [string, string, string][] = [];
  notes.push(['bt', `TURN <b>[${f.turn}]</b>`, '']);
  if (f.hearing) notes.push(['bt lie', `HEARING: LAST <b>[${f.hearing}]</b> MORE`, 'The hearing: nothing you do hurts him. Last this many more turns and you win.']);
  if (f.lostNight) notes.push(['bt lie', 'THE LOST NIGHT', `He is already hurt, and every hit of his lands ${FIGHT.lostNightEdge} harder for it.`]);
  if (f.highTide) notes.push(['bt owed', 'HIGH TIDE', `Ten cards every turn and ${FIGHT.highTideNerve} more Nerve. What is still in your hand when you end the turn, the bay keeps for this fight.`]);
  if (f.lesson) notes.push(['bt lie', 'NEVER THE SAME SIDE TWICE', `His father’s lesson: ${FIGHT.lessonHit} minutes each time you play the same side twice, and for a turn without changing sides. Calm stops it.`]);
  if (f.hero === 'ray' && f.lastSide && FIGHT.chainSwitch) notes.push(['bt', f.lastSide === 'any' ? 'EITHER SIDE CHAINS' : `NEXT: <b>${f.lastSide === 'b' ? 'STREET' : 'BADGE'}</b>`, 'Playing the other side from your last card adds 1 Chain. A side that has no use here still counts: it is a flash.']);
  if (f.kind === 'street' && !f.lostNight && !f.highTide && !f.lesson) notes.push(['bt cash', `CASH <b>[$${f.cash}]</b>`, 'What is in your pocket.']);
  if (!f.effects) {
    if (f.edge) notes.push(['bt', `EDGE <b>[+${f.edge}]</b>`, 'Every hit deals this much more.']);
    if (f.cool) notes.push(['bt', `COOL <b>[+${f.cool}]</b>`, 'Every Calm card prevents this much more.']);
    if (f.strikesThisTurn) notes.push(['bt', `STRIKES <b>[${f.strikesThisTurn}]</b>`, 'Strikes played this turn.']);
    if (f.debt) notes.push(['bt lie', `OWE <b>[${f.debt}]</b> MIN NEXT TURN`, 'Borrowed time comes due at the start of your next turn.']);
    if (f.evidenceTax) notes.push(['bt lie', `EVIDENCE COSTS <b>[+${f.evidenceTax}]</b>`, 'This turn only.']);
    if (f.mouthOff) notes.push(['bt lie', `JABS HIT <b>[+${FIGHT.mouthOffMinutes}]</b>`, 'The corner boys mouthed off: their Jabs cost more this turn.']);
    for (const id of [...new Set(f.standing.map((h) => h.from))]) notes.push(['bt', `HABIT ${label(CARDS[id]?.name ?? id)}`, CARDS[id] ? resolveInst({ uid: 0, id }).text : '']);
    for (const g of f.ghosts) notes.push(['bt neg', `ECHO ${label(CARDS[g.id]?.name ?? g.id)}`, 'Replays for free at the start of your next turn.']);
    if (f.marks.length) notes.push(['bt neg', 'ECHO SET', 'At the end of the turn, an Echo card picks what to replay next turn.']);
  }
  // John: drunk, everything he does lands half again as hard, and so does everything done to him.
  if (f.hero === 'john') {
    if (johnDrunk(f)) notes.push(['bt neg', 'DRUNK  HIT HARD, GET HIT HARD', 'Your damage is half again as much. So are the minutes their hits cost you. Your Evidence cancels nothing.']);
    else if (f.kind === 'interrogation') notes.push(['bt', 'SOBER  THEY BELIEVE YOU', `Sober Pressure deals ${FIGHT.soberPressure} more, and your Evidence cancels lies.`]);
  }
  // Nora's Undertow stays hidden until the hymn board shows her the water line on the chapel window.
  // Pruitt: the open line and its steps, the objections lying face-down, the record.
  if (f.hero === 'pruitt') {
    if (f.line?.open) notes.push(['bt', `LINE OPEN <b>[${f.line.steps}]</b> STEP${f.line.steps === 1 ? '' : 'S'}`, 'A Question closes it. Across a table, a closed line with a step makes them say a sealed fact they hold. A hit that gets through, or a lie, breaks it.']);
    else notes.push(['bt neg', 'NO LINE OPEN', 'A Foundation card opens a line of questioning.']);
    if (f.set?.length) notes.push(['bt', `OBJECTIONS SET <b>[${f.set.length}]</b>`, f.set.map((c) => CARDS[c.id]?.name ?? c.id).join(', ')]);
    if (f.kind === 'interrogation') notes.push(['bt', `ON THE RECORD <b>[${(f.facts ?? 0) + (f.said?.length ?? 0)}]</b>`, `Sealed facts on the record.${f.holds?.length ? ` This one holds ${f.holds.filter((x) => !(f.said ?? []).includes(x)).length} more.` : ' This one holds nothing new.'}`]);
  }
  if (f.hero === 'nora' && f.undertow !== undefined && ui.night?.run.nora?.rooms.includes('hymns')) notes.push(['bt owed', `THE WATER <b>[${f.undertow}]</b>`, 'The Undertow. Past 30 the bay takes a card from your hand each turn; past 60 it keeps one for good at dawn.']);
  let h = notes.slice(0, 8).map((n, i) => sc(`note ${n[0]}${i % 2 ? ' e2' : ''}`, 16 + (i % 2) * 5, 172 + i * 29, i % 2 ? 2 : -2, n[1], n[2] ? ` title="${esc(n[2])}"` : '')).join('');
  if (f.effects) h += chips(onMe(f), 'me', 18, 172 + notes.length * 29 + 8, 180);
  if (ui.burning) h += sc('e3', 498, 376, -1.5, '<span class="f-bt" style="font-size:15px">PICK THE CARD TO BURN</span>');
  if (ui.picking) {
    const up = (ui.sess?.fight.hand.length ?? 0) > 5 ? 140 : 0; // two rows of cards (round 3): the slip and its buttons sit above them
    h += sc('e3', 400, 372 - up, -1.5, `<span class="f-bt" style="font-size:15px">${ui.picking.kind === 'sell' ? 'WHAT DO YOU GIVE UP FOR IT?' : ui.picking.kind === 'dead' ? 'PICK A DARK CARD TO BURN' : 'PICK CARDS TO DISCARD'}${ui.picking.kind === 'sell' ? '' : `  [${ui.picking.picks.length}]`}</span>`) +
      (ui.picking.kind === 'sell' ? '' : `<div class="btnwrap" style="position:absolute;left:700px;top:${370 - up}px;rotate:1deg"><button class="pbtn" data-act="pick-done">DONE</button></div>`) +
      `<div class="btnwrap" style="position:absolute;left:782px;top:${374 - up}px;rotate:-2deg"><button class="pbtn tiny off" data-act="pick-cancel">NEVER MIND</button></div>`;
  }
  return h;
}

// One match per point of Nerve, up to six, cut from the matchbook art. A spent match is burnt black; the one just spent burns down first.
// Ray Doyle's Nerve (picked Dec 10, 2026): rounds in a revolver cylinder, seen end-on. One round per point of Nerve;
// a spent chamber is empty. More than six: the spare rounds stand beside the cylinder.
const CHAMBERS: [number, number][] = [[45.4, 21.1], [72.4, 32.7], [77.6, 61.6], [58.1, 81.4], [24.6, 64.9], [22.8, 37.9]];
function cylinderHtml(f: Fight): string {
  const total = Math.max(f.maxNerve, f.nerve), was = ui.nerveShown === null ? f.nerve : ui.nerveShown;
  let h = `<button class="pile cylrow" data-act="matches" aria-label="Nerve: ${f.nerve} of ${total} left" title="Your Nerve. Each round pays for 1 point of a card's cost. The cylinder is full again next turn."><img class="cyl" src="game/ray/cylinder.webp" alt="">`;
  for (let i = 0; i < Math.min(total, 6); i++) {
    const live = i < f.nerve, fresh = !live && i < was, [x, y] = CHAMBERS[i]!;
    if (live || fresh) h += `<img class="rnd${fresh ? ' gone' : ''}" src="game/ray/round.webp" alt="" style="left:${x}%;top:${y}%">`;
  }
  for (let i = 6; i < Math.min(f.nerve, 9); i++) h += `<img class="rnd spare" src="game/ray/round.webp" alt="" style="left:${108 + (i - 6) * 16}%;top:${70 - (i - 6) * 4}%">`;
  ui.nerveShown = f.nerve;
  return h + '</button>';
}
// Nora Malone's Nerve (picked Dec 10, 2026): votive candles in an iron rack. One lit candle per point of Nerve;
// a spent one is snuffed, with a thread of smoke. Two rows of four.
function votiveHtml(f: Fight): string {
  const total = Math.max(f.maxNerve, f.nerve), was = ui.nerveShown === null ? f.nerve : ui.nerveShown;
  let h = `<button class="pile votrow" data-act="matches" aria-label="Nerve: ${f.nerve} of ${total} lit" title="Your Nerve. Each lit candle pays for 1 point of a card's cost. They are all lit again next turn."><i class="vot-rack"></i>`;
  for (let i = 0; i < Math.min(total, 8); i++) {
    const lit = i < f.nerve, fresh = !lit && i < was, row = i < 4 ? 1 : 0, col = i % 4;
    h += `<img class="vot${lit ? '' : ' out'}${fresh ? ' snuff' : ''}" src="${lit ? 'game/nora/candle-lit.webp' : 'game/nora/candle-out.webp'}" alt="" style="left:${4 + col * 46 + row * 20}px;top:${row ? 48 : 4}px">`;
  }
  ui.nerveShown = f.nerve;
  return h + '</button>';
}
// John Doe's Nerve (picked Dec 11, 2026): shot glasses on the bar. A full glass is a point of Nerve left this turn.
// At Drink 8 or more they tremble: the only place his Drink shows.
function shotsHtml(f: Fight): string {
  const total = Math.max(f.maxNerve, f.nerve), was = ui.nerveShown === null ? f.nerve : ui.nerveShown;
  let h = `<button class="pile shotrow${(f.drink ?? 0) >= 8 ? ' shake' : ''}${f.effects && onMe(f).length ? ' low' : ''}" data-act="matches" aria-label="Nerve: ${f.nerve} of ${total} full" title="Your Nerve. Each full glass pays for 1 point of a card's cost. They're poured again next turn.">`;
  const shown = Math.min(total, 8), step = shown <= 4 ? 54 : Math.floor(200 / (shown - 1)); // one row: they stand closer when there are more
  for (let i = 0; i < shown; i++) {
    const full = i < f.nerve, drained = !full && i < was;
    h += `<img class="shot${drained ? ' drain' : ''}" src="${full ? 'game/john/shot-full.webp' : 'game/john/shot-empty.webp'}" alt="" style="left:${i * step}px;top:0">`;
  }
  ui.nerveShown = f.nerve;
  return h + '</button>';
}
// Harold Pruitt's Nerve (picked Dec 11, 2026): an open aspirin tin, and a tablet on the table for each point left this turn.
function tinHtml(f: Fight): string {
  const total = Math.max(f.maxNerve, f.nerve), was = ui.nerveShown === null ? f.nerve : ui.nerveShown;
  let h = `<button class="pile tinrow" data-act="matches" aria-label="Nerve: ${f.nerve} of ${total} tablets" title="Your Nerve. Each tablet pays for 1 point of a card's cost. They all come out of the tin again next turn."><img class="tin" src="game/pruitt/tin.webp" alt="">`;
  for (let i = 0; i < Math.min(total, 8); i++) {
    const left = i < f.nerve, row = i < 4 ? 0 : 1;
    h += `<img class="tab${left ? '' : ' gone'}${!left && i < was ? ' fresh' : ''}" src="game/pruitt/tablet.webp" alt="" style="left:${112 + (i % 4) * 32 + row * 14}px;top:${row ? 76 : 40}px;rotate:${(i * 47) % 360}deg">`;
  }
  ui.nerveShown = f.nerve;
  return h + '</button>';
}
/** When each match was struck (performance.now), so a redraw doesn't put out a match that is still burning. */
const MATCH_LIT: number[] = [];
function matchesHtml(f: Fight): string {
  if (f.hero === 'ray') return cylinderHtml(f);
  if (f.hero === 'nora') return votiveHtml(f);
  if (f.hero === 'john') return shotsHtml(f);
  if (f.hero === 'pruitt') return tinHtml(f);
  const total = Math.max(f.maxNerve, f.nerve);
  const was = ui.nerveShown === null ? f.nerve : ui.nerveShown;
  let h = `<button class="pile matchrow" data-act="matches" aria-label="Nerve: ${f.nerve} of ${total} left" title="Your Nerve. Each match pays for 1 point of a card's cost. They all come back next turn.">`;
  const now = performance.now();
  for (let i = 0; i < Math.min(total, 8); i++) {
    const spent = i >= f.nerve;
    if (!spent) MATCH_LIT[i] = 0;
    else if (i < was) MATCH_LIT[i] = now + (i - f.nerve) * 120;   // just spent: it lights now (the next ones a beat later)
    // the fight redraws many times a second while a turn plays out: a match keeps burning from where it was
    const lit = MATCH_LIT[i] ?? 0, fresh = spent && lit > 0 && now - lit < 1500;
    // a match being spent burns: a real flame (the lighter's fire photos) runs down the stick, smoke curls off it,
    // and every spent match keeps a dying ember at its tip for the rest of the turn
    const burn = fresh ? `<img class="mfl" src="game/fx/flame-${1 + (i % 3)}.webp" alt=""><img class="mfl m2" src="game/fx/flame-3.webp" alt=""><b class="mglow"></b><b class="smk"></b><b class="smk s2"></b>` : '';
    h += `<i class="mt${spent ? ' spent' : ''}${fresh ? ' flare' : ''}" style="left:${i * (total > 6 ? 17 : 23) + [0, 3, -2, 4, 1][i % 5]!}px;top:${[2, 9, 0, 12, 5][i % 5]}px;--tilt:${[-5, 3, -1, 7, -3][i % 5]}deg;--d:${fresh ? Math.round(lit - now) : 0}ms"><b class="top"></b><b class="bot"></b>${spent ? '<b class="emb"></b>' : ''}${burn}</i>`;
  }
  ui.nerveShown = f.nerve;
  return h + '</button>';
}

function pilesHtml(f: Fight): string {
  const landed = f.discard.filter((c) => !ui.flying[c.uid]);
  let h = `<button class="pile envelope" data-act="open" data-what="draw" aria-label="Draw pile" title="Your draw pile."><img src="game/kit/envelope.webp" alt=""><span class="n">[${f.draw.length}]</span></button>` +
    `<div class="btnwrap f-dig" data-hero="${heroOf(f.hero)}"><button class="pbtn tiny${f.dug || f.nerve < FIGHT.digNerve || f.outcome ? ' off' : ''}" data-act="f-dig" title="Once a turn: pay ${FIGHT.digNerve} Nerve to draw one more card."><b>DRAW ONE</b><i>${FIGHT.digNerve} NERVE</i></button></div>` +
    matchesHtml(f) + sc('nerve e3', 112, 462, -4, `<small>NERVE</small>[${f.nerve}]`, ` title="Nerve: what you spend to play cards. ${f.maxNerve} each turn."`);
  if (f.burned.length) h += `<button class="pile sc note bt neg" data-act="open" data-what="burned" style="left:150px;top:692px;transform:rotate(-3deg)" title="Out for this fight only. Back in your deck when it ends."><i>OUT THIS FIGHT <b>[${f.burned.length}]</b></i></button>`;
  h += '<button class="pile spike" data-act="open" data-what="discard" aria-label="Discard pile" title="The spike: your discard pile.">';
  landed.slice(-2).forEach((c, i) => {
    h += `<div class="mini" style="left:${6 + i * 10}px;top:${58 + i * 18}px;transform:rotate(${((c.uid * 37) % 27) - 13}deg) scale(.42)">${cardHtml(cardView(c, f), c.uid, false)}</div>`;
  });
  h += `<img class="nail" src="game/kit/spike.webp" alt=""><div class="base"></div><span class="n">[${landed.length}]</span></button>`;
  // Interrogations: how he sits at the table (Gameplay.md, Stances). Once a turn, no Nerve.
  if (f.kind === 'interrogation' && !SIMPLE.noStances) {
    // Bigger, with what each one does written on it, under a HOW YOU SIT slip (the person, Dec 12): it pulses until you pick one.
    h += `<div class="f-stance${f.stance ? '' : ' unset'}"><i class="f-stance-h">HOW YOU SIT <small>ONCE A TURN, FREE</small></i>` + (['lean', 'sit', 'stand'] as Stance[]).map((x) => {
      const st = stanceOf(f.hero, x);
      return `<button class="${f.stance === x ? 'on' : ''}${f.stanceTurn === f.turn && f.stance !== x ? ' off' : ''}" data-act="stance" data-s="${x}" title="${esc(st.tip)}"><b>${st.name}</b><small>${st.does.join('<br>')}</small></button>`;
    }).join('') + '</div>';
  }
  return h + '<button class="f-end" data-act="end" aria-label="End turn"><span><span><b>END TURN</b></span></span></button>';
}

function handHtml(f: Fight, V: View): string {
  if (V.hold || V.over) return '';
  // Dec 18 (the person): his hands hold the cards in street fights too, just like in the interrogations
  return fpHandHtml(f);
}
/** Picking from a big hand (round 3): two rows, the first half raised above the second, so no card hides another's name. */
function pickRows(i: number, n: number, bottom = 412, mid = 532): { x: number; top: number; r: number } {
  const half = Math.ceil(n / 2), row = i < half ? 0 : 1, j = row ? i - half : i, k = row ? n - half : half;
  const step = k > 1 ? Math.min(190, 820 / (k - 1)) : 0;
  return { x: mid + (j - (k - 1) / 2) * step, top: bottom - (row ? 0 : 170), r: 0 };
}

// First person (Look.md, Interrogation screen): his own hands hold the two ends of the fan of cards,
// the left hand at the leftmost card, the right at the rightmost, so they move out as the fan widens.
// The hands are real photos cut out as paper (tools/art/fphands, look A).
// Playtest round 3 (Dec 14): the cards sit, fan and lift exactly as in a street fight (same spots, same hover);
// the only difference is the two hands holding the ends.
export const FP = { mid: 632, scale: 0.82, bottom: 712, maxStep: 140, span: 560, maxLean: 4.5, lean: 26, grip: 118 };
const FP_LOOK = 'a';   // the person picked A (thumb over the card), Dec 13; b/c stay in tools/art/fphands/build.py
/** Where card i of n sits (the street fight's fan): centre x, the drop y of its foot, and its turn in degrees.
 *  wide = picking cards (round 3): the fan opens wide so every name can be read. */
export function fpSpot(i: number, n: number, wide = false): { x: number; y: number; r: number } {
  const off = i - (n - 1) / 2, step = n > 1 ? Math.min(wide ? 200 : FP.maxStep, (wide ? 880 : FP.span) / (n - 1)) : 0, lean = n > 1 ? Math.min(wide ? 2.5 : FP.maxLean, (wide ? 12 : FP.lean) / (n - 1)) : 0;
  const r = off * lean;
  return { x: Math.round(FP.mid + off * step), y: Math.round(r * r * 0.26), r };
}
function fpHandHtml(f: Fight): string {
  const n = f.hand.length, wide = !!(ui.picking || ui.burning);
  const rows = wide && n > 5;
  const cards = f.hand.map((c, i) => {
    const v = cardView(c, f), p = fpSpot(i, n, wide), q = rows ? pickRows(i, n, FP.bottom - 300, FP.mid - 100) : null;
    const picked = ui.picking?.picks.includes(c.uid) || ui.picking?.uid === c.uid;
    return `<button class="f-slot${picked ? ' picked' : ''}" data-act="card" data-uid="${c.uid}" aria-label="${esc(v.name)}"${v.why ? ` title="${esc(v.why)}"` : ''}` +
      ` style="left:${Math.round(q ? q.x : p.x - 100)}px;top:${q ? q.top : FP.bottom - 300}px;--r:${(q ? 0 : p.r).toFixed(1)}deg;--y:${q ? 0 : p.y}px;z-index:${i + 2}"><div>${cardHtml(v, c.uid, true)}</div><span class="f-char"></span>${f.catPaw === c.uid ? pawHtml() : ''}</button>`;
  }).join('');
  if (!n) return '';
  if (rows) return `<div class="fp-hands fp-look-${FP_LOOK}">${cards}</div>`; // his hands let go of the fan while he picks from two rows
  // each hand is pinned low on the outer side of its end card and turns with it
  const end = (i: number, side: -1 | 1): string => {
    const p = fpSpot(i, n, wide), rad = (p.r * Math.PI) / 180, half = 100 * FP.scale;
    const up = FP.grip * FP.scale;   // a little way up the card's outer side
    const x = p.x + side * half * Math.cos(rad) + up * Math.sin(rad), y = FP.bottom + p.y + side * half * Math.sin(rad) - up * Math.cos(rad);
    const lr = side < 0 ? 'l' : 'r';
    return `<div class="fp-hand fp-${lr}" aria-hidden="true" style="left:${Math.round(x)}px;top:${Math.round(y)}px;rotate:${p.r.toFixed(1)}deg"><img src="${lr === 'l' ? 'game/fp/fp-a-l.webp' : 'game/fp/fp-a-r.webp'}" alt=""></div>`;
  };
  return `<div class="fp-hands fp-look-${FP_LOOK}">${end(0, -1)}${cards}${end(n - 1, 1)}</div>`;
}

/** The fight cat (Dec 18): it walks in, sits a turn or two (its paw on a card, if it has one), walks off and comes
 * back (engine catWalk). Its html only changes when it arrives, changes pose or leaves, so the walk plays once. */
let fcat: { key: string; mode: '' | 'in' | 'stay' | 'out'; poses: CatPose[] } = { key: '', mode: '', poses: [] };
function fightCatHtml(s: Session): string {
  const f = s.fight, key = `${s.no}`;
  if (fcat.key !== key) fcat = { key, mode: '', poses: [] };
  const poses: CatPose[] = f.catPaw != null ? ['beckon'] : ['side', 'back', 'front'];
  if (f.cat && f.catHere) {
    if (fcat.mode === '' || fcat.mode === 'out') fcat.mode = 'in';
    else if (String(poses) !== String(fcat.poses)) fcat.mode = 'stay';
    fcat.poses = poses;
  } else if (fcat.mode === 'in' || fcat.mode === 'stay') fcat.mode = 'out';
  if (!fcat.mode) return '';
  return catHtml(`f-cat f-cat-${fcat.mode}${settings.motion ? '' : ' still'}`, fcat.poses.length > 1 ? fcat.poses : fcat.poses[0]);
}

function renderFight(s: Session): void {
  const V = look(s);
  updateSet(s.fight, V);
  put('top', topHtml(s));
  put('fcat', fightCatHtml(s)); // the cat walks onto the table's edge now and then, and off again
  put('opp', oppHtml(s, V));
  put('me', meHtml(s));
  put('piles', pilesHtml(s.fight));
  put('hand', handHtml(s.fight, V)).className = ui.burning || ui.picking ? 'burning' : '';
  put('amb', s.fight.ambush && s.fight.turn <= 1 && !V.over ? '<div class="amb-tag">AMBUSHED<small>THEY MOVE FIRST</small></div>' : '');
  symScan(stage, `fight${s.no}`, settings.motion); // a new effect lands with its name
  tickReset(`fight${s.no}`); tickScan(stage, settings.motion); // the numbers move as the turn plays out, not only at its end
}
// The hand slides in from the envelope.
function dealIn(wait = 0): void {
  const slots = parts.hand ? parts.hand.el.querySelectorAll<HTMLElement>('.f-slot') : [];
  slots.forEach((el, i) => { el.style.setProperty('--d', `${wait + i * 45}ms`); el.classList.add('deal'); });
  for (let i = 0; i < Math.min(3, slots.length); i++) audio.sfx('draw', { at: (wait + i * 90) / 1000, rate: 0.9 + Math.random() * 0.2, vol: 1 - i * 0.2 });
}

/** Just these cards slide in from the envelope (a card drawn mid-turn), with a paper slip that says so. */
function dealNew(uids: number[], wait: number): void {
  const hand = parts.hand?.el; if (!hand) return;
  uids.forEach((uid, i) => {
    const el = hand.querySelector<HTMLElement>(`.f-slot[data-uid="${uid}"]`); if (!el) return;
    if (settings.motion) { el.classList.remove('deal'); void el.offsetWidth; el.style.setProperty('--d', `${wait + i * 60}ms`); el.classList.add('deal', 'drawn-new'); }
    audio.sfx('draw', { at: (wait + i * 90) / 1000 });
  });
  if (settings.motion) window.setTimeout(() => tickGain('OUT FOR THIS FIGHT ONLY, DREW ONE'), wait + 150);
}

// ------------------------------------------------------------ settings, help, tutorial
function optionButtons(act: string, options: (number | string)[], current: number | string, names?: string[]): string {
  return options.map((n, i) => `<span class="btnwrap"><button class="pbtn tiny ${n === current ? 'on' : 'off'}" data-act="${act}" data-n="${n}">${names ? names[i] : n}</button></span>`).join('');
}
const onOff = (act: string, value: boolean): string => optionButtons(act, [0, 1], value ? 1 : 0, ['OFF', 'ON']);
const closeButton = (word = 'CLOSE'): string => `<span class="btnwrap"><button class="pbtn" data-act="close">${word}</button></span>`;
const fullScreenOn = (): boolean => !!document.fullscreenElement;
// Shown once, the first time the game is opened, and kept as a HOW TO PLAY page (DRAFT wording).
const CONTENT_NOTE: [string, string][] = [
  ['This is a crime story', 'set in 1948, and it goes to dark places.'],
  ['It has', 'fist fights and knives, a man dying, and an innocent man waiting to be executed at six in the morning.'],
  ['It also has', 'crooked police, drinking, threats, and a man living with guilt over something he did.'],
  ['Nothing is shown in detail.', 'Everyone is a paper cut-out, and the worst of it happens off the page.'],
  ['Settings', 'can slow the motion, stop the screen shaking and turn down the red light.'],
];
function contentNoteHtml(): string {
  return '<div class="pop" style="width:600px"><h3>BEFORE YOU START</h3>' +
    `<div class="body helppage">${CONTENT_NOTE.map((l) => `<p><b>${esc(l[0])}</b> ${esc(l[1])}</p>`).join('')}</div>` +
    '<div class="foot"><span>You can read this again under HOW TO PLAY.</span><span class="btnwrap"><button class="pbtn" data-act="content-ok">GO ON</button></span></div></div>';
}
const HELP: [string, [string, string][]][] = [
  ['THE BASICS', [
    ['Your health is time.', `Every hit costs you minutes off the night. Lose ${FIGHT.knockoutAt} minutes in one fight and you are knocked out.`],
    ['Their next move', 'is on the slip above each head. The red stamp by the clock is how many minutes it will all cost you.'],
    ['Nerve.', 'Each match is 1 Nerve. A card costs the number in its top corner. Spent matches burn down; they all come back next turn.'],
    ['Your turn.', `Click a card to play it. Point at a card to read it. Press END TURN when you are done: the cards you did not play go to the spike, the clock moves ${FIGHT.turnMinutes} minutes, then they make their moves.`],
    ['Calm', 'cards stop the minutes of their next moves, this turn only.'],
  ]],
  ['STREET FIGHT', [
    ['Win', 'by bringing their Grit to 0.'],
    ['More than one?', 'Click a man, or the tag over his head, to aim at him.'],
    ['Wounds', 'are junk cards a heavy hit puts in your deck. They can not be played.'],
    ['A grab', 'holds down one card in your next hand.'],
    ['Torn cards', 'are street cards. In an interrogation they go dark and can not be played.'],
  ]],
  ['INTERROGATION', [
    ['Win', 'by bringing his Composure to 0, or by catching him in 3 lies.'],
    ['A red slip is a lie', 'he is about to tell. If you end the turn, it is told: it becomes a red bubble that blocks your damage, oldest bubble first.'],
    ['Evidence', 'cards with the same clue tag as the lie (like MEANS) cancel a shown lie for full bonus damage, or tear down a told one for half.'],
    ['A lawyer.', 'If he asks for one, a countdown starts. When it runs out he walks.'],
    ['Cut cards', 'with straight edges are interrogation cards. In a street fight they go dark.'],
  ]],
  ['CARDS AND KIT', [
    ['Exhibits', 'are small things you pick up, tagged A, B, C. They work by themselves, there is no limit, and you keep them all for the whole case. Every third street fight you win drops one, the pawn shop sells one, some things that happen on the street give one, and a boss lays out three to pick from.'],
    ['Strike / Pressure', 'deal damage, in the street / in an interrogation.'],
    ['Echo', 'cards make another card play again by itself, free, at the start of your next turn.'],
    ['Habit', 'cards stay in play for the rest of the fight.'],
    ['A round clock stamp', 'by the cost means the card also costs that many minutes. A dashed ring means you pay them next turn.'],
    ['Dirty', 'cards (red stain) are cheap and strong. They have a price you can not see yet.'],
    ['The lighter', '(top left): once per fight, click it, then a card in your hand: that card is out for this fight only (it is back in your deck afterwards) and you draw a fresh one.'],
    ['The notebook', '(top left) keeps everything that happened, every dice roll included. The envelope is your draw pile, the spike your discard pile.'],
    ['Skip.', 'Click anywhere to skip an animation.'],
  ]],
  ['SYMBOLS', []], // drawn by symbolHelpHtml
  ['THEIR TRICKS', []],
  ['CONTENT NOTE', CONTENT_NOTE],
  ['CREDITS', [ // the music's license asks for this line where players can see it (art/audio/CREDITS.md has it all)
    ['Music:', '"Night on the Docks - Trumpet", "Deadly Roulette", "Bass Walker", "Spy Glass", "Fig Leaf Rag - distressed", "Night in Venice", "Hard Boiled", "Sad Trio", "As I Figure", "Covert Affair", "Vanishing", "I Knew a Guy", "Evening Fall - Piano", "Intractable", "Oppressive Gloom", "Night Vigil", "Mystery Sax", "Smoking Gun", "Lightless Dawn", "Amazing Grace 2011", "Cool Vibes", "Long Stroll", "Rains Will Fall", "Peaceful Desolation", "Dark Fog", "Dances and Dames", "Interloper", "Investigations", "Unanswered Questions" and "Volatile Reaction" by Kevin MacLeod (incompetech.com). Licensed under Creative Commons: By Attribution 4.0, creativecommons.org/licenses/by/4.0/'],
    ['Sound effects:', 'recordings shared on Freesound.org under CC0 (public domain) by roofusj, Walter_Odington, I.fekry, Splashdust, eyesonlegs, keweldog, Nicolas4677, romeoplank, SomeoneCool15, 15GKovacovaJulie, abyeditsound, daytripper, Stefan021, robotjay, pakasit21, cognito perceptu, ftpalad and JarredGibb. Trimmed and levelled for the game.'],
    ['Photos:', 'The darkroom enlarger: "Enlarger, photographic (AM 650293-1)", Auckland War Memorial Museum, CC BY 4.0, via Wikimedia Commons; cut out and toned for the game. The developing tray: Eastman Kodak Company, public domain. The case folder: "Manila folder" by allispossible.org.uk, CC BY 2.0. Ceilings: pressed tin at Antrim House by Pseudopanax, public domain; water-stained ceiling by Tomwsulcer, CC0. Handcuffs: "Handcuffs with black background" by JobsForFelonsHub, CC BY 2.0, via Flickr. The Deacon\u2019s safe: "Old Safe" by scotted400, CC BY 2.0, via Flickr. Cursors: "Pen, dip (AM 1982.39-1)" and "Revolver, cartridge (AM 1982.80-2)", Auckland War Memorial Museum, CC BY 4.0; "Wooden pencils sharpened with knife" by PoetVeches, CC BY-SA 4.0. All via Wikimedia Commons, cut out and toned for the game.'],
    ['Flashback photos:', '"Sinop Prison visitors boxes" by Dosseman, CC BY-SA 4.0; "Morgue" by P.J.L Laurens, CC BY-SA 3.0; "Park bench and street light on a fresh snowy night" by Nenad Stojkovic, CC BY 2.0; the rest public domain or no known restrictions. All via Wikimedia Commons, cropped and toned for the game.'],
    ['Exhibits and events of the other heroes:', 'CC BY 2.0 (creativecommons.org/licenses/by/2.0) via Flickr: "IMG_4996.jpg" by Sara Apps, "Whistle" by Kate Ter Haar, "1883 Siver Dollar" by Bill Jacobus, "Time is money: Abacus with wood beads and clock at 2:00 pm, on the counter of CPA\'s office, Seattle, Washington, USA" by Wonderlane, "Life belt , Leigh on Sea" by Brian Snelson, "Ghanta" by Ishan Manjrekar, "Wine Bucket" by Didriks, "Oriental-Themed Cocktail Set" by FDR Presidential Library & Museum, "Medal commemorating a visit of the Prince of Wales to Canada / Médaille commémorant une visite du prince de Galles au Canada" by Library and Archives Canada, "Oude Gueuze" by Smabs Sputzer, "Old Book" by Karen Neoh, "transparent 293/365" by Eric.Ray, "Pointeuse Lambert" by Musée de l\'horlogerie, "IMG_7924" by Debbie Harris, "Lockers" by Paris on Ponce & Le Maison Rouge, "foggy night with a christmas tree" by Susan Sermoneta, "Steamboat Turning on the Mississippi River" by Chad Kainz, "Untitled" by Thomas Leuthard, "Napping on the Coffin Bench" by Travis Wise, "Savannah Courthouse" by Paul Luffel, "Foggy Night" by Pratap Sankar. From the Smithsonian, CC0: "Electric bell used by the Pullman Company", National Museum of African American History and Culture; "Ink well and lid", Cooper Hewitt; "Strong box and key", Cooper Hewitt; "jug", National Museum of American History; "Auxiliary handstamp", National Postal Museum. All cut out, cropped and toned for the game.'],
    ['Paper:', 'The cash tag: "荷札 - paper tags" by karitsu, CC BY-SA 2.0. The button tabs: "Manila folder" by allispossible.org.uk, CC BY 2.0. The END TURN stamp: "Censored stamp" by Piotr VaGla Waglowski, public domain. The stance cards and THE CASE notes: "3x5 Notecard", public domain. The red header and price chips are the same folder tab, toned red. All via Wikimedia Commons; cut out, toned and stretched for the game.'],
    ['Card pictures:', CARD_ART_CREDIT],
    ['Effect symbols:', 'from game-icons.net, CC BY 3.0, by Lorc, Delapouite and its other contributors; roughened and printed as ink for the game.'],
  ]],
];
function helpHtml(): string {
  const page = HELP[ui.helpTab] ?? HELP[0]!;
  return `<div class="pop" style="width:${!page[1].length ? 1040 : 640}px"><h3>HOW TO PLAY</h3>` +
    `<div class="tabs">${HELP.map((p, i) => `<span class="btnwrap"><button class="pbtn tiny ${i === ui.helpTab ? 'on' : 'off'}" data-act="help-tab" data-n="${i}">${p[0]}</button></span>`).join('')}</div>` +
    `<div class="body helppage">${page[0] === 'SYMBOLS' ? symbolHelpHtml() : page[0] === 'THEIR TRICKS' ? symbolHelpHtml(TRICK_HELP) : page[1].map((l) => `<p><b>${esc(l[0])}</b> ${esc(l[1])}</p>`).join('')}</div>` +
    `<div class="foot"><span class="btnwrap"><button class="pbtn tiny" data-act="tut-again">SHOW THE TUTORIAL AGAIN</button></span><span class="what">Tutorial tips</span>${onOff('set-tips', settings.tips)}${closeButton()}</div></div>`;
}

// Shown once at the start of your first street fight and first interrogation.
// Each step: the part of the screen it rings [left, top, width, height], where the note sits [left, top], the words.
type TutStep = [number[], number[], string, string];
function tutSteps(f: Fight, kind: 'street' | 'interrogation'): TutStep[] {
  const steps = kesslerTutSteps(f, kind);
  return f.hero && f.hero !== 'kessler' ? heroTut(f, kind, steps) : steps;
}
type Other = Exclude<Hero, 'kessler'>;
/** The coach notes are Kessler's (matches, lighter, Strike). The other four keep the shared steps and swap in their own. */
const NERVE_STEP: Record<Other, string> = {
  ray: 'Each round in the cylinder is 1 Nerve. Playing a card spends as many rounds as the number in its top corner. The cylinder is full again next turn.',
  nora: 'Each lit candle is 1 Nerve. Playing a card snuffs as many candles as the number in its top corner. They are all lit again next turn.',
  john: 'Each full glass is 1 Nerve. Playing a card drains as many glasses as the number in its top corner. They are poured again next turn.',
  pruitt: 'Each tablet out of the tin is 1 Nerve. Playing a card uses as many tablets as the number in its top corner. They all come out again next turn.',
};
const HAND_STEP: Record<Other, [string, string]> = {
  ray: ['TWO SIDES', 'Every card has a badge side (typed) and a street side (pencil). The side that is up is the one you play. Click TURN on a card, or right-click it, to turn it over. Change sides from card to card: badge, street, badge. Each change adds 1 Chain, and Chain makes every hit harder. If he hits you, half of it goes.'],
  nora: ['WHAT THEY OWE', 'Entry cards put Owed marks on him, like lines in a ledger. Each mark is worth 3 of what he has left. When they cover all of it, he folds at the end of his turn, so stay standing and let the debt grow. Call in cards take the marks and hit now. If his hit wounds you, he wipes the slate.'],
  john: ['SOBER OR NOT', 'At 5 Drink the whole hand turns to its drunk scrawl. Drunk, your damage is half again as much, and so is every hit you take. You win by ending it first.'],
  pruitt: ['OUTLAST HIM', 'Half of the Calm you did not use stays for your next turn, and some cards hit as hard as the Calm you hold. A Foundation card also opens a line. Leading cards add steps to it. A Question closes it and hits harder for every step. If his hit gets through, the line breaks.'],
};
const TABLE_STEP: Record<Other, [string, string]> = {
  ray: ['TURN IT OVER', 'Strikes do nothing across a table. A street side that has no use here still lands a small flash and keeps the Chain going. Badge, street, badge.'],
  nora: ['CALL IT IN', 'Calling in works here too: it counts as Pressure. But if the marks cover all he has left, you need not: he folds by himself. Marks you leave on a suspect stay in the books for the next loop.'],
  john: ['NOBODY BELIEVES A DRUNK', 'Drunk, you hit half again as hard but your Evidence cancels nothing, and their stalls cost you more. Believed cards go straight past the lies he told.'],
  pruitt: ['ON THE RECORD', 'Close a line with at least one step and he says a sealed fact he holds. It goes on the record and stays there, loop after loop.'],
};
function heroTut(f: Fight, kind: 'street' | 'interrogation', steps: TutStep[]): TutStep[] {
  const h = f.hero as Other, out = steps.slice();
  if (kind === 'street') {
    out[2] = [out[2]![0], out[2]![1], 'NERVE', NERVE_STEP[h]];
    out.splice(4, 0, [out[3]![0], [400, 150], HAND_STEP[h][0], HAND_STEP[h][1]]);
    const win = h === 'pruitt' ? 'Bring his Grit to 0. Out here your lines hit soft, so let him wear himself out: Calm stops his minutes, and half of what is left carries over.' : out[5]![3];
    out[5] = [out[5]![0], out[5]![1], out[5]![2], win];
    // no lighter: the last step points at the buttons for what you carry
    out[out.length - 1] = [[8, 0, 560, 142], [300, 170], 'POCKETS', 'What you carry shows up here: each works once a fight. HELP has more.'];
  } else out.splice(3, 0, [[290, 404, 700, 316], [400, 150], TABLE_STEP[h][0], TABLE_STEP[h][1]]);
  return out;
}
function kesslerTutSteps(f: Fight, kind: 'street' | 'interrogation'): TutStep[] {
  const at = spot(f);
  const slip = many(f) ? [770, 40, 500, 110] : [at.slip[0] - 12, at.slip[1] - 14, 300, 96];
  const foe = many(f) ? [770, 40, 500, 470] : [at.name[0] - 14, at.name[1] - 12, 214, 118];
  if (kind === 'street') return [
    [[566, 0, 300, 216], [420, 236], 'YOUR HEALTH IS TIME', `This is the night clock. Every hit costs you minutes. Lose ${FIGHT.knockoutAt} minutes in one fight and you are knocked out.`],
    [slip, [380, 170], 'THEIR NEXT MOVE', 'The slip says what he will do when you end your turn. The red stamp by the clock is how many minutes it will cost you.'],
    [[160, 530, 160, 180], [330, 330], 'NERVE', 'Each match is 1 Nerve. Playing a card burns as many matches as the number in its top corner. They all come back next turn.'],
    [[290, 404, 700, 316], [400, 150], 'YOUR HAND', 'Click a card to play it. Point at a card to read it. A dark card belongs to the other kind of fight and can not be played here.'],
    [foe, [380, 250], 'HOW TO WIN', 'Bring his Grit to 0. Strike cards do that. Calm cards stop the minutes of his next move.'],
    [[996, 584, 150, 66], [640, 400], 'END TURN', `Press this when you are done. Cards you did not play go to the spike, the clock moves ${FIGHT.turnMinutes} minutes, then he makes his move.`],
    [[8, 0, 396, 142], [300, 170], 'THE LIGHTER', 'The lighter burns one card per fight and draws you a fresh one: click it, then the card. The keepsakes beside it work once a fight too. HELP has all of this again.'],
  ];
  return [
    [foe, [600, 330], 'AN INTERROGATION', 'Fists do not work here: your street cards have gone dark. Bring his Composure to 0, or catch him in 3 lies.'],
    [slip, [560, 170], 'LIES', 'A red slip is a lie he is about to tell. If you end the turn it is told, and becomes a red bubble that blocks your damage.'],
    [[290, 404, 700, 316], [400, 150], 'EVIDENCE', 'An Evidence card with the same clue tag as the lie (like MEANS) cancels a shown lie for bonus damage, or tears down one he already told.'],
    [[1094, 258, 180, 240], [560, 200], 'HOW YOU SIT', `Once a turn, free: pick how you sit across from him. Each way helps one thing and costs another. ${(['lean', 'sit', 'stand'] as Stance[]).map((x) => stanceOf(f.hero, x).tip).join(' ')}`],
    [[566, 0, 300, 150], [420, 190], 'THE CLOCK STILL RUNS', 'His stalling costs you minutes. If he asks for a lawyer, a countdown starts: break him before it runs out.'],
  ];
}
/** Kessler's coach is remembered per kind of fight; each of the others gets their own once too. */
const tutKey = (f: Fight): string => (f.hero && f.hero !== 'kessler' ? `${f.hero}-${f.kind}` : f.kind);
function tutorialMaybe(s: Session): void {
  const kind = s.fight.kind;
  const seen = tutKey(s.fight);
  if ((!settings.tips && !s.fight.cat) || settings.seen[seen]) return; // Kessler's game (the cat's): the coach always shows
  settings.seen[seen] = true; saveSettings();
  const key = ui.setKey;
  setTimeout(() => {
    if (ui.sess !== s || ui.setKey !== key || ui.screen !== 'fight' || ui.overlay || s.fight.outcome) return;
    ui.tut = { kind, i: 0 }; render();
  }, settings.motion ? WALK_MS + 500 : 150);
}
function tutHtml(f: Fight): string {
  const steps = tutSteps(f, ui.tut!.kind), st = steps[ui.tut!.i]!, r = st[0], last = ui.tut!.i === steps.length - 1;
  return `<div class="coach" style="--x:${r[0]}px;--y:${r[1]}px;--w:${r[2]}px;--h:${r[3]}px"><div class="ring" style="left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px"></div>` +
    `<div class="sheet tutnote" style="left:${st[1][0]}px;top:${st[1][1]}px"><h3>${st[2]}</h3><p>${esc(st[3])}</p>` +
    `<div class="foot"><span>${ui.tut!.i + 1} OF ${steps.length}</span><span>` +
    (last || f.cat ? '' : '<span class="btnwrap"><button class="pbtn tiny off" data-act="tut-skip">SKIP</button></span> ') +
    `<span class="btnwrap"><button class="pbtn" data-act="tut-next">${last ? 'GOT IT' : 'NEXT'}</button></span></span></div></div></div>`;
}

// ------------------------------------------------------------ title and the end of a fight
// The title screen is the darkroom from the Design canvas (the markup is in set.ts).
/** The test panel (FIGHT TEST, TEST MENU) only shows with ?dev in the address. */
const DEV = /[?&]dev\b/.test(window.location.search);
/** The other four heroes (title line, case files, endings tabs) show once Kessler's case has been closed once, by any of his endings. */
function othersOpen(): boolean { return !KESSLER_ONLY && (DEV || settings.endings.some((i) => i < ENDINGS.length)); }
const GUILT_TRY = /[?&]guilt=\d/.test(window.location.search) ? Number(new URLSearchParams(window.location.search).get('guilt')) : null;
function titleHtml(): string {
  const how = '<button class="menu-btn" data-act="open" data-what="help" style="min-height: 44px; display: flex; align-items: center; background: none; border: 0; padding: 0; cursor: pointer">' +
    '<span class="strip" style="rotate: 1deg; filter: drop-shadow(0 4px 5px rgba(0,0,0,0.7))"><span class="ink" style="background: #8d8d8d; color: #141414; clip-path: polygon(1.5% 1.2%, 98.9% 0.8%, 98.2% 98.4%, 0.9% 99.1%)">HOW TO PLAY</span></span></button>';
  const test = how.replace('data-act="open" data-what="help"', 'data-act="menu"').replace('HOW TO PLAY', 'FIGHT TEST').replace('rotate: 1deg', 'rotate: -1.5deg');
  // the gallery and the cork board open from here; CONTINUE has nothing behind it yet
  const live = (html: string, name: string, what: string): string => html.replace(new RegExp(`data-act="soon"((?:(?!data-act=)[\\s\\S])*?>${name}<)`), `data-act="open" data-what="${what}"$1`);
  // round 3 (Dec 14): CASE BOARD left the title menu (it only means something inside a case); STAMPS took its place
  let html = live(live(SET.title, 'ENDINGS', 'endings'), 'CASE BOARD', 'stamps').replace('>CASE BOARD<', '>STAMPS<');
  // CONTINUE is live once a night has been saved; it opens the list of saves, and says under it which game is newest
  html = html.replace(/data-act="soon"((?:(?!data-act=)[\s\S])*?>CONTINUE<)/, `data-act="${hasSave() ? 'open" data-what="saves' : 'nosave'}"$1`);
  const newest = allSaves().sort((a, b) => b.at - a.at)[0];
  if (newest) html = html.replace(/(>CONTINUE<\/span><\/span>)/, `$1<small class="cont-sub">${esc(saveLine(newest))}</small>`);
  // the drying line of the five heroes goes in under the title stamp (the layer that drifts -18px), over the wall
  const dr = titleLine(othersOpen()), at = html.indexOf('<div class="plx" style="position: absolute; inset: 0; pointer-events: none; transform: translate(calc(var(--mx) * -18px)');
  if (at > 0) html = html.slice(0, at) + dr.html + html.slice(at);
  // COLLECTION goes in over STAMPS (Dec 22)
  const col = how.replace('data-what="help"', 'data-what="collection"').replace('HOW TO PLAY', 'COLLECTION'), st = html.lastIndexOf('<button', html.indexOf('>STAMPS<'));
  if (st > 0) html = html.slice(0, st) + col + html.slice(st);
  return `<div class="screen ttl${settings.motion ? '' : ' still'}${at > 0 ? dr.cls : ''}" id="ttl">${html.replace('</nav>', `${how}${DEV ? test : ''}</nav>`)}</div>`;
}
// The layers drift a little with the mouse, as in the mockup.
function titleDrift(ev: MouseEvent | null): void {
  const el = document.getElementById('ttl');
  if (!el) return;
  const r = stage.getBoundingClientRect(), on = ev && settings.motion && settings.form.motion === 0 && r.width && r.height;
  const x = on ? Math.max(-1, Math.min(1, (ev.clientX - r.left) / r.width * 2 - 1)) : 0;
  const y = on ? Math.max(-1, Math.min(1, (ev.clientY - r.top) / r.height * 2 - 1)) : 0;
  el.style.setProperty('--mx', x.toFixed(3));
  el.style.setProperty('--my', y.toFixed(3));
}

/** Who is across the table: Vivian Lark is the one woman (Dec 18 playtest: her lines said HE). */
const SHE = new Set<string>(['vivian']);
/** A symbol's hover words, for him or for her. */
const heSyms = (f: Fight, l: Sym[]): Sym[] => (sheIn(f) ? l.map((x) => ({ ...x, name: HE(f, x.name), tip: HE(f, x.tip) })) : l);
const sheIn = (f: Fight): boolean => SHE.has(f.enemies[0]?.def ?? '');
const HE = (f: Fight, w: string): string => (sheIn(f) ? w.replace(/\bHE\b/g, 'SHE').replace(/\bHIS\b/g, 'HER').replace(/\bHe\b/g, 'She').replace(/\bhe\b/g, 'she').replace(/\bHis\b/g, 'Her').replace(/\bhis\b/g, 'her').replace(/\bhim\b/g, 'her') : w);
const HEADLINE: Record<Outcome, [string, boolean]> = {
  won: ['YOU WON', false], knockedOut: ['[KNOCKED OUT]', true], escaped: ['[HE GOT AWAY]', true], walked: ['[HE WALKS]', true], dawn: ['[SIX O CLOCK]', true],
};
function resultHtml(s: Session): string {
  const f = s.fight, r = fightResult(f), [head0, bad] = HEADLINE[r.outcome], head = HE(f, head0);
  const cracked = f.kind === 'interrogation' && f.enemies[0]?.crackAt != null && f.caught.length >= (f.enemies[0].crackAt ?? 99) && r.outcome === 'won';
  const added = r.newCards.map((c) => CARDS[c.id]?.name ?? c.id);
  const facts: [string, string][] = [
    ['Minutes lost in the fight', `${r.minutesLost} of ${FIGHT.knockoutAt}`],
    ['Turns', String(r.turns)],
    ['Time the fight took', `${r.minutes} min`],
    ['Clock after', esc(clockText(s.clock0 + r.minutes + (r.outcome === 'knockedOut' && f.kind === 'street' ? FIGHT.knockoutSleep : 0)))],
    ['Reward', r.reward ? 'Yes' : 'No'],
    ['Cash', r.cashDelta ? `${r.cashDelta < 0 ? 'lost' : 'gained'} ${Math.abs(r.cashDelta)} dollars` : 'no change'],
    ['Heat', `+${r.heat}`],
    ['New in your deck', added.length ? esc(added.join(', ')) : 'Nothing'],
    ['Seed', esc(s.seed)],
    ['Nerve / cards drawn', `${f.maxNerve} / ${f.drawPerTurn}`],
  ];
  if (f.kind === 'interrogation') facts.splice(4, 0, ['Lies caught', `${f.caught.length}${cracked ? HE(f, ' (he cracked)') : ''}`], ['Memory cards earned', r.honestLies.length ? esc(r.honestLies.join(', ')) : 'None']);
  if (settings.showGuilt) facts.push(['Guilt (test panel)', `<span class="red">+${r.guilt}</span>`]);
  const why = HE(f, r.outcome === 'knockedOut' ? (f.kind === 'street' ? `In a night you would come to ${FIGHT.knockoutSleep} minutes later, with no reward.` : 'He walks out while you are down.')
    : r.outcome === 'escaped' ? (f.usedKeepsakes.includes('snub-nose') || (ui.night && r.heat >= 2 && !r.cashDelta) ? 'You showed the gun and they scattered. No card, no cash.' : (f.bolting ? 'He got out the door. A missed catch.' : 'He ran off with what he took. No reward.')) : r.outcome === 'walked' ? 'His lawyer got there first.' : r.outcome === 'dawn' ? 'The night ran out during the fight.'
    : cracked ? 'He cracked: caught in 3 lies.' : f.kind === 'interrogation' ? 'His Composure is gone. He talks.' : ui.night ? 'Their pockets and a card are yours.' : 'In a night, a reward is offered here.');
  const buttons = ui.night
    ? '<span class="btnwrap"><button class="pbtn big" data-act="n-endfight">CONTINUE</button></span><span class="btnwrap"><button class="pbtn" data-act="open" data-what="log">NOTEBOOK</button></span>'
    : '<span class="btnwrap"><button class="pbtn big" data-act="replay">REPLAY THIS FIGHT</button></span>' +
      '<span class="btnwrap"><button class="pbtn" data-act="again">SAME FIGHT  NEW SEED</button></span>' +
      '<span class="btnwrap"><button class="pbtn" data-act="open" data-what="log">NOTEBOOK</button></span>' +
      '<span class="btnwrap"><button class="pbtn" data-act="menu">TEST MENU</button></span>';
  return `<div class="screen">${sc(`headline${bad ? ' redink' : ''}`, 300, 60, -2, head)}` +
    `<div class="sheet" style="left:292px;top:148px;width:640px;rotate:-.4deg"><p>${esc(ENCOUNTERS[f.encounter]?.name ?? '')}. ${esc(why)}</p>` +
    `<div class="facts">${facts.map((x) => `<div><span>${x[0]}</span><span>${x[1]}</span></div>`).join('')}</div></div>` +
    `<div class="rowbtns" style="left:292px;top:500px">${buttons}</div></div>`;
}

// ------------------------------------------------------------ pop-ups
/** The deck screen: the whole deck from the map, or one pile from a fight. */
let deckSeen = '';
function deckOverlay(): string {
  const o = ui.overlay, f = ui.sess?.fight ?? null, n = ui.night;
  const mems = n ? n.run.memories : [];
  let d: Omit<DeckShow, 'tab' | 'deal' | 'mems'> | null = null;
  if (o === 'n-deck' && n) d = { title: 'THE DECK', sub: '[TONIGHT]', cards: n.deck, fight: null };
  else if (o === 'draw' && f) d = { title: 'DRAW PILE', sub: '[NOT IN ORDER]', cards: f.draw, fight: f };
  else if (o === 'discard' && f) d = { title: 'THE SPIKE', sub: '[PLAYED]', cards: f.discard, fight: f };
  else if (o === 'burned' && f) d = { title: 'OUT THIS FIGHT', sub: '[BACK IN YOUR DECK WHEN IT ENDS]', cards: f.burned, fight: f };
  if (!d) { deckSeen = ''; return ''; }
  const deal = deckSeen !== o && settings.motion;
  deckSeen = o!;
  return deckHtml({ ...d, mems, tab: ui.deckTab, deal }, { tab: (t) => { ui.deckTab = t; }, back: () => { ui.overlay = null; ui.deckTab = 'all'; } });
}
/** Leave for the title screen. */
function toTitle(): void { dawnStop(); ui.screen = 'title'; ui.sess = null; ui.night = null; ui.after = null; ui.overlay = null; }
/** The pause notebook, the settings form and the endings string. */
function pauseOverlay(view: PauseView): string {
  const n = ui.night;
  settings.form.full = fullScreenOn() ? 0 : 1;
  return pauseHtml({
    view, set: settings.form, found: settings.endings, stamps: settings.stamps, lift: ui.lift, tab: ui.endTab, open: othersOpen(),
    night: n && view === 'pause' ? { loop: n.run.loop, time: stampTime(22 * 60 + n.clock), heat: n.heat, hint: ui.hint, lines: n.log.filter((l) => l.kind !== 'roll' && l.kind !== 'head').slice(-4).map((l) => l.text) } : null,
  }, {
    resume: () => { ui.overlay = null; },
    deck: () => { ui.overlay = 'n-deck'; ui.deckTab = 'all'; },
    caseBoard: () => { ui.overlay = 'save-run'; }, // round 3: the notebook's CASE BOARD became SAVE RUN (the board is on the map and the office wall)
    settings: () => { ui.overlay = 'panel'; ui.pauseBack = true; },
    quit: toTitle,
    back: () => { ui.overlay = view === 'settings' && ui.pauseBack ? 'pause' : null; ui.pauseBack = false; ui.lift = null; },
    set: (key, value) => {
      settings.form[key] = value;
      if (key === 'motion') settings.motion = value < 2;
      if (key === 'full') fullScreen(value === 0);
      if (key === 'tsize') setTextLevel(value);
      if (key === 'tick') audio.setTick(value === 0);
      if (key === 'music' || key === 'sound') audio.setLevels(settings.music ? settings.form.music : 0, settings.sfx ? settings.form.sound : 0);
      saveSettings();
    },
    lift: (i) => { ui.lift = i; },
  });
}
const HERO_NAME: Record<string, string> = { kessler: 'KESSLER', ray: 'RAY DOYLE', nora: 'NORA MALONE', john: 'JOHN DOE', pruitt: 'HAROLD PRUITT' };
/** One line that says which game a save is: who, which loop, what time on the night's clock. */
function saveLine(i: SaveInfo): string { return `${HERO_NAME[i.hero] ?? i.hero.toUpperCase()} \u00B7 LOOP ${i.loop} \u00B7 ${clockText(22 * 60 + i.clock)}`; }
function savedWhen(at: number): string {
  if (!at) return '';
  const d = new Date(at);
  return `kept ${d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`;
}
const slotName = (slot: SaveSlot): string => (slot === 'auto' ? 'LAST NIGHT PLAYED' : `FILE ${slot}`);
/** CONTINUE (title) and SAVE RUN (pause notebook): case-file folders, one per save, each saying which game is in it. */
function savesHtml(saving: boolean): string {
  const slots: SaveSlot[] = saving ? [1, 2, 3] : ['auto', 1, 2, 3];
  const rows = slots.map((slot, k) => {
    const i = saveInfo(slot);
    const act = saving ? `data-act="save-slot" data-slot="${slot}"` : i ? `data-act="continue" data-slot="${slot}"` : 'disabled';
    return `<button class="sv-file${i ? '' : ' empty'}" ${act} style="rotate:${[-1.2, 0.8, -0.5, 1.1][k]}deg">` +
      `<b>${slotName(slot)}</b><span class="sv-what">${i ? esc(saveLine(i)) : 'EMPTY'}</span><i>${i ? esc(savedWhen(i.at)) : ''}</i>` +
      `<em>${saving ? (i ? 'SAVE OVER IT' : 'SAVE HERE') : i ? 'CONTINUE' : ''}</em></button>`;
  }).join('');
  const head = saving ? 'SAVE RUN' : 'CONTINUE WHICH GAME?';
  const sub = saving ? 'The run is saved as it stood the last time you were on the night map.' : 'The last night played is kept by itself. FILE 1 to 3 are the runs you saved with SAVE RUN.';
  const back = saving ? '<span class="btnwrap"><button class="pbtn" data-act="open" data-what="pause">BACK</button></span>' : closeButton('BACK');
  return `<div class="shade" data-act="veil"><div class="pop saves"><h3>${head}</h3><p class="sv-sub">${sub}</p><div class="sv-list">${rows}</div><div class="foot"><span></span>${back}</div></div></div>`;
}
/** STAMPS (title menu, round 3): every achievement, and what it is for once you have it. */
function stampsHtml(): string {
  const have = settings.stamps;
  const rows = STAMPS.map((st, k) => {
    const got = have.includes(st.id);
    return `<div class="sb-stamp${got ? ' got' : ''}" style="rotate:${[-1.5, 1, -0.6, 1.4, -1][k % 5]}deg"><b>[${esc(st.name)}]</b><span>${got ? esc(st.how) : 'Not earned yet.'}</span></div>`;
  }).join('');
  return `<div class="shade" data-act="veil"><div class="pop stampbook"><h3>STAMPS  ${have.length} OF ${STAMPS.length}</h3><div class="sb-grid">${rows}</div><div class="foot"><span>Kept across every game. For show only.</span>${closeButton('BACK')}</div></div></div>`;
}
function overlayHtml(): string {
  const o = ui.overlay, s = ui.sess;
  if (o === 'saves') return savesHtml(false);
  if (o === 'save-run') return savesHtml(true);
  if (o === 'stamps') return stampsHtml();
  if (o === 'collection') return collectionHtml(othersOpen());
  if (o === 'pause' || o === 'panel' || o === 'endings') return pauseOverlay(o === 'panel' ? 'settings' : o);
  if (o === 'case' && ui.night?.run.hero === 'pruitt') return pruittCaseHtml(ui.night) + caseNotesHtml(ui.night, '');
  if (o === 'case') {
    // for testing: ?clues=2 in the address puts that many clue cards on the board
    const k = Number(new URLSearchParams(window.location.search).get('clues') ?? 0);
    const mems = [...(ui.night ? ui.night.run.memories : []), ...['why-i-did-it', 'how-i-did-it', 'when-i-did-it', 'not-so-small'].slice(0, k)];
    const close = (): void => { ui.overlay = null; if (ui.caseUi.done && ui.caseUi.who !== 'him') ui.caseUi = newCaseUi(); }; // a wrong board comes down for another try
    return caseHtml(mems, ui.night ? ui.night.run.loop : 1, ui.caseUi, close, ui.night?.run.accused === 'him', (who) => { nightDo({ t: 'accuse', who: who === 'him' ? 'him' : who }); }, ui.night?.run.leads ?? {}, ui.night ? holders(ui.night.run) : undefined, ui.night?.run.loose ?? [], (step) => caseNotesHtml(ui.night, step)) + sideCardHtml(ui.night) + owedCardHtml(ui.night) + reelsHtml(ui.night?.run.reels ?? [], ui.reelsOpen, (id) => reelName(id, cardName));
  }
  if (o === 'select') return selectHtml(othersOpen());
  if (o === 'dossier') return dossierHtml(ui.dossier, othersOpen());
  if (o === 'side-note' && ui.night) return sideNoteHtml(ui.night);
  if (o === 'matchbooks' && ui.night) return matchbookHtml(ui.night);
  if (o === 'boon' && ui.night) return boonRoomHtml(ui.night);
  if (o === 'phone' && ui.night) return phoneHtml(ui.riddle);
  if (o === 'call' && ui.night) return callHtml(ui.night);
  if (o === 'shelf' && ui.night) return shelfHtml(ui.night);
  if (o === 'drawer' && ui.night) return drawerHtml(ui.night, ui.life);
  if (o === 'bench' && ui.night) return benchHtml(ui.night, ui.life, performance.now());
  if (o === 'catdoor' && ui.night) return catDoorHtml(ui.night);
  if (o === 'pressure' && ui.night) return pressureHtml(ui.night, settings.pressure);
  if (o === 'bedroom' && ui.night?.ray) return bedroomHtml(ui.night);
  if (o === 'counting' && ui.night?.nora) return countingHtml(ui.night);
  if (o === 'tank' && ui.night?.john) return tankHtml(ui.night);
  if (o === 'attorney' && ui.night?.pruitt) return attorneyHtml(ui.night);
  if (o?.startsWith('priddle-') && ui.night?.pruitt) return pruittRiddleHtml(ui.night, o.slice(8) as PruittRiddle, ui.riddle);
  if (o?.startsWith('jriddle-') && ui.night?.john) return johnRiddleHtml(ui.night, o.slice(8) as JohnRiddle, ui.riddle);
  if (o?.startsWith('nriddle-') && ui.night?.nora) return noraRiddleHtml(ui.night, o.slice(8) as NoraRiddle, ui.riddle);
  if (o?.startsWith('rriddle-') && ui.night?.ray) return rayRiddleHtml(ui.night, o.slice(8) as RayRiddle, ui.riddle);
  if (o?.startsWith('riddle-') && ui.night) return riddleHtml(ui.night, o.slice(7) as Riddle, ui.riddle);
  const deck = deckOverlay();
  if (deck) return deck;
  let inner = '';
  if (o === 'help') inner = helpHtml();
  else if (o === 'content') inner = contentNoteHtml();
  else if (o === 'deckbuilder') inner = deckBuilderHtml(dev);
  else if (o === 'n-log' && ui.night) inner = nightLogHtml(ui.night, closeButton());
  else if (o === 'n-know' && ui.night) inner = '<div class="pop nbk"><h3>NOTEBOOK  WHAT I KNOW</h3><div class="body logbook know">' + knownHtml(ui.night) + `</div><div class="foot"><button class="btn" data-act="open" data-what="n-log">THE NIGHT SO FAR</button>${closeButton()}</div></div>`;
  else if (o === 'log' && s) {
    inner = '<div class="pop nbk"><h3>NOTEBOOK  THE WHOLE FIGHT SO FAR</h3><div class="body logbook" id="logbook">' +
      s.log.map((l) => `<div class="l-${l.kind}"><span>${esc(l.text)}</span></div>`).join('') + '</div>' +
      `<div class="foot"><span>Every odds roll is written down here.</span>${closeButton()}</div></div>`;
  } else if (o === 'choice' && ui.choice) {
    inner = `<div class="pop"><h3>${label(ui.choice.name)}  WHICH LIE</h3><div class="choice">` +
      `<span class="btnwrap"><button class="pbtn" data-act="choose" data-pick="cancel"><b>CANCEL THE SHOWN LIE</b>He never tells it. ${esc(ui.choice.cancel)}</button></span>` +
      `<span class="btnwrap"><button class="pbtn" data-act="choose" data-pick="tear"><b>TEAR DOWN A TOLD LIE</b>His oldest matching told lie stops blocking. ${esc(ui.choice.tear)}</button></span>` +
      `</div><div class="foot"><span></span>${closeButton('NEVER MIND')}</div></div>`;
  }
  return inner ? `<div class="shade" data-act="veil">${inner}</div>` : '';
}

// ------------------------------------------------------------ draw the screen
let veilHtml = '';
/** The settings form's looks: LESS paper motion, screen shake off, and how strong the safelight's red tissue is. */
function lookClasses(): string {
  const f = settings.form;
  stage.style.setProperty('--glow', String([0, 0.5, 1, 1, 1][f.glow] ?? 1));
  return (f.motion === 1 ? ' less-motion' : '') + (f.shake === 1 ? ' no-shake' : '') + (f.glow >= 3 ? ` glow-up${f.glow}` : '') + (f.shapes === 0 ? ' shapes-on' : '');
}
function render(): void {
  drawScreen();
  tickReset(ui.screen === 'fight' && ui.sess ? `fight${ui.sess.no}` : ui.night ? 'night' : ui.screen);
  tickScan(stage, settings.motion);  // every number that changed moves (tick.ts)
  gainsCheck();
  syncHeld(ui.screen === 'fight' && ui.burning, settings.motion); // the lighter in his hand (held.ts)
  keepNewest();
  typeNew(stage, settings.motion ? [1.7, 1, 0.45, 0][settings.form.text] ?? 1 : 0); // story and dialogue type out
  audio.setScene(soundScene());
}
// Everything gained during play gets its moment (the person, Dec 11): a card into the deck, an item into
// a pocket, a keepsake on the thread, a memory, a riddle solved, a matchbook, a favor owed. The night's lists
// are compared with the last draw; whatever is new pops up where you clicked as a paper slip (tick.ts).
let gainsWas: { night: string; lists: Record<string, string[]> } = { night: '', lists: {} };
function gainsCheck(): void {
  const n = ui.night;
  if (!n) { gainsWas = { night: '', lists: {} }; return; }
  const r = n.run, hero = r.ray ?? r.nora ?? r.john ?? r.pruitt;
  const lists: Record<string, string[]> = {
    deck: n.deck.map((c) => `${c.uid}:${c.id}`), item: [...n.items], keepsake: [...n.keepsakes], exhibit: [...(n.relics ?? [])], memory: [...r.memories],
    riddle: [...(r.office ?? []), ...(hero?.rooms ?? []).map(String)], matchbook: [...(r.matchbooks ?? [])], favor: [...(r.owed ?? [])], unlocked: [...(r.unlocked ?? [])],
  };
  const key = `${r.hero ?? 'kessler'}:${r.loop}`;   // the night object is replaced on every step; the loop is what matters
  const was = gainsWas.night === key ? gainsWas.lists : null;
  gainsWas = { night: key, lists };
  if (!was || !settings.motion) return;
  const say: string[] = [];
  for (const [k, now] of Object.entries(lists)) {
    const left = [...(was[k] ?? [])], added: string[] = [];
    for (const x of now) { const i = left.indexOf(x); if (i >= 0) left.splice(i, 1); else added.push(x); }
    if (!added.length || added.length > (k === 'exhibit' ? 4 : 3)) continue; // a whole new deck at dawn is not a gain
    for (const x of added) {
      const id = k === 'deck' ? x.split(':')[1]! : x;
      const name = (k === 'deck' || k === 'memory' ? CARDS[id]?.name : k === 'item' ? ITEM[id]?.name : k === 'keepsake' || k === 'unlocked' ? KEEPSAKE[id]?.name : k === 'exhibit' ? RELIC[id]?.name : undefined) ?? '';
      const head = { deck: 'INTO THE DECK', item: 'INTO A POCKET', keepsake: 'ON THE THREAD', exhibit: 'A NEW EXHIBIT', memory: 'A NEW MEMORY', riddle: 'SOLVED', matchbook: 'A MATCHBOOK', favor: 'A FAVOR OWED', unlocked: 'YOURS TO KEEP' }[k]!;
      say.push(name ? `${head}: ${name.toUpperCase()}` : head);
    }
  }
  if (ui.night?.mode.m === 'event') return; // the event's own page lists what he got
  say.slice(0, 5).forEach((t, i) => tickGain(t, i)); // five: the desk bell, its three exhibits and its bad card
}
/** Fights with their own music (by encounter): each suspect, each mini boss, the final fight. Others: street or 'grill'. */
const FIGHT_MUSIC: Record<string, audio.Track> = {
  moreau: 'moreau', dewey: 'dewey', vivian: 'vivian', whitcomb: 'whitcomb', deacon: 'deacon', 'deacon-back': 'deacon',
  'kessler-f2f': 'docks', choirboy: 'choirboy', coyle: 'coyle', shaw: 'shaw', 'old-self-denial': 'final', 'old-self-anger': 'final',
};
/** The places' own music. */
const STOP_MUSIC: Record<string, audio.Track> = { jazz: 'club', pub: 'pub', diner: 'radio', chapel: 'chapel', hotel: 'hotel', pawn: 'pawnradio' };
/** Street fights by where they happen (Dec 18): each lane its own theme. The bar, the pier and the stage keep theirs. */
const LANE_MUSIC: Record<string, audio.Track> = { docks: 'lanedocks', downtown: 'lanedowntown', hills: 'lanehills', market: 'lanemarket' };
const HERO_MUSIC: Record<string, audio.Track> = { kessler: 'docks', ray: 'ray', nora: 'nora', john: 'john', pruitt: 'pruitt' };
const POUR_ENDINGS: ReadonlySet<string> = new Set(['new-fixer', 'erased', 'silenced', 'burned']);
/** What should be heard now (Sound.md): the score on the map and in fights, the place's own music indoors, the rain all night. */
function soundScene(): audio.Scene {
  const n = ui.night, d = ui.dawn;
  if (d) return { music: null, rain: 'off', clock: 0, tick: false, hiss: d.ph === 'call' && d.rec !== 'down' && d.n > 0 }; // the line hisses once the voice starts
  if (ui.screen === 'title' || ui.screen === 'menu') return { music: 'docks', rain: 'out', clock: 0, tick: false, hiss: false };
  const clock = n ? n.clock : 0;
  if (n?.mode.m === 'event') return { music: HERO_MUSIC[n.run.hero ?? 'kessler'] ?? 'docks', rain: 'out', clock, tick: false, hiss: false }; // out on the street
  if (ui.screen === 'fight' && ui.sess) {
    const over = !!ui.sess.fight.outcome && !ui.lag;
    const enc = ui.sess.fight.encounter, src = n && n.mode.m === 'fight' ? n.mode.src : '';
    // Dec 18 (the person): every suspect and boss its own theme (the random nobody too), and every street lane its own
    const own = FIGHT_MUSIC[enc] ?? (src === 'killer' ? 'killer' : enc.startsWith('nobody-') ? 'nobody' : ui.sess.fight.kind === 'street' ? LANE_MUSIC[ui.sess.place.id] : undefined);
    return { music: over ? null : own ?? (ui.sess.fight.kind === 'interrogation' ? 'grill' : 'street'), rain: ui.sess.place.kind === 'room' ? 'in' : 'out', clock, tick: !over, hiss: false };
  }
  if (n && n.mode.m === 'stop') {
    const k = n.mode.s.kind;
    return { music: STOP_MUSIC[k] ?? null, rain: 'in', clock, tick: false, hiss: false };
  }
  // the endings: the Confession's sun clears the rain; the downpour endings pour (Sound.md)
  if (n && n.ending) return { music: n.ending === 'confession' ? 'sun' : 'endrain', rain: POUR_ENDINGS.has(n.ending) ? 'pour' : 'off', clock, tick: false, hiss: false };
  if (n && n.mode.m === 'over') return { music: null, rain: 'off', clock, tick: false, hiss: false };
  // the night map: in the 3D room it is spread on his office table, so the rain is outside the window. Each playable has his or her own theme.
  return { music: HERO_MUSIC[n?.run.hero ?? 'kessler'] ?? 'docks', rain: /[?&]flat\b/.test(window.location.search) ? 'out' : 'in', clock, tick: false, hiss: false };
}
function drawScreen(): void {
  document.documentElement.dataset.pmax = String(settings.pressure); // the office's Pressure board (Dec 19)
  setCardHero(ui.night?.run.hero ?? ui.sess?.fight.hero); // the how-you-sit cards read as this hero's (simplify #14)
  // Dec 18: 3:15 interrupts like 6:00 does. The fight's minutes only reach the night's clock when it ends,
  // so a fight (or an interrogation) that runs past 3:15 plays Crane's death the moment its own clock gets there.
  craneMidFight();
  // A night's fight that has played out is settled at once: the screen after it shows what it gave.
  if (ui.night && ui.screen === 'fight' && ui.sess?.fight.outcome && !ui.lag) settle();
  // Six o'clock with nothing left to show: the night winds back.
  if (ui.night && ui.screen === 'night' && ui.night.mode.m === 'over' && !ui.night.ending && !ui.after && !ui.dawn) dawnBegin(false);
  // Crane's 3:15 cut scene, once the fight and its reward are over if it struck during one
  // round 3: it plays at once, before you sit the killer down; if you waited for him on the pier, it ends with you catching him
  // Dec 18: it no longer waits for a reward screen or anything else to close; only dawn and an ending come before it.
  if (craneDue && ui.night && !ui.dawn && !ui.night.ending) {
    const w = craneDue, nm = ui.night.mode, caught = nm.m === 'stop' && nm.s.kind === 'waterfront' && nm.s.who.includes('nobody');
    craneDue = ''; ui.night.craneSeen = true; craneScene(w, () => render(), caught ? ui.night.run.hero ?? 'kessler' : undefined);
  }
  const s = ui.sess;
  const cover = coverHtml();
  const fight = ui.screen === 'fight' && s && !cover;
  // he walked out on it. Not while the call is still on: then ui.night is the night just ended (row past 0), and this used
  // to clear the wait before the new night began, so the telephone never rang (Dec 18 fix).
  if (ui.boonWait && !ui.dawn && (!ui.night || ui.night.row > 0)) { ui.boonWait = false; ui.boonLeave = false; }
  document.documentElement.classList.toggle('boon-wait', ui.boonWait && ui.screen === 'night');
  document.documentElement.classList.toggle('neg-fight', ui.screen === 'fight' && !!ui.sess?.fight.negative); // Dec 19: the fight in negative (mirror.css)
  stage.className = (ui.line?.block ? 'wait' : '') + (ui.screen === 'title' ? ' at-title' : '') + (ui.screen === 'fight' && ui.sess?.fight.kind === 'interrogation' ? ` fp${ui.sess.fight.stance ? ` stance-${ui.sess.fight.stance}` : ''}` : '') + lookClasses(); // interrogations are first person
  // the darkroom's red light grows with hidden Guilt (whole case): none at zero, full at the worst tier (?guilt=N in the address tries a level)
  { const g = GUILT_TRY ?? (ui.night?.run.guilt ?? 0) + (ui.screen === 'fight' && ui.sess && !ui.sess.fight.outcome ? ui.sess.fight.guilt : 0); document.documentElement.style.setProperty('--guilt', Math.min(1, Math.sqrt(Math.max(0, g) / NIGHT.worstGuilt)).toFixed(3)); setCatEye(g);
    const gt = String(guiltTier(g)); if (document.documentElement.dataset.gtier !== gt) document.documentElement.dataset.gtier = gt; } // full red at the worst tier; the office mirror reads the tier (room.ts)
  if (fight) {
    const over = !ui.lag && !!s.fight.outcome;
    buildSet(`${s.no}`, s.fight);
    // the final fight's forged photograph tears as he gives way: Denial the first three pieces, Anger the last three
    const nm = ui.night?.mode, boss = s.fight.enemies[0];
    setEl.style.setProperty('--torn', nm?.m === 'fight' && nm.src === 'final' && boss ? (nm.stage * 3 + (1 - Math.max(0, boss.hp) / boss.maxHp) * 3).toFixed(2) : '0');
    setEl.className = over ? 'dim' : '';
    if (over) {
      for (const name of ['top', 'fcat', 'opp', 'me', 'piles', 'hand', 'amb']) put(name, '');
      if (fxEl.firstChild) { fxEl.innerHTML = ''; ui.flying = {}; } // no stamps left hanging over the result
      syncOpps(s.fight, null, false);
      put('screen', resultHtml(s));
      hideToast();
    } else {
      renderFight(s);
      put('screen', '');
      if (ui.dealNext) {
        ui.dealNext = false;
        if (settings.motion) dealIn(WALK_MS - 250); // the hand comes once they are in place
        tutorialMaybe(s);
      }
    }
  } else {
    buildSet(cover ? 'cover' : ui.screen, null);
    setEl.className = 'dim';
    for (const name of ['top', 'fcat', 'opp', 'me', 'piles', 'hand', 'amb']) put(name, '');
    put('screen', cover ? '' : ui.screen === 'title' ? titleHtml() : ui.screen === 'night' && ui.night?.ending ? endingHtml(ui.night.ending, ui.night.endHow, ui.endF) : ui.screen === 'night' && ui.night ? nightHtml(ui.night, ui.nui, { showGuilt: settings.showGuilt, nerve: ui.night.settings.nerve, draw: ui.night.settings.draw, seedText: ui.seedText, hint: ui.hint }) + boonSlipsHtml(ui.night) : devMenuHtml(dev, ui.seedText, settings));
    hideToast();
  }
  putBoard(cover ? cover[0] : '', cover ? cover[1] : '');
  guiltLight(stage, !!fight || cover?.[0] === 'stops'); // the red safelight flickers in fights, interrogations and stops too (Dec 18)
  put('over', ui.screen === 'night' && ui.night && cover && !ui.dawn ? nightOverHtml(ui.night, ui.nui, { showGuilt: settings.showGuilt, nerve: ui.night.settings.nerve, draw: ui.night.settings.draw, seedText: ui.seedText, hint: ui.hint }) : '');
  // a counter's page and the reward screen can have a line too (the dictionary's words, Dec 18); other covers can't
  tutorCheck(ui.night, ui.screen !== 'night' || ui.overlay ? null : ui.dawn ? (ui.night?.mode.m === 'over' ? 'dawn' : null) : cover && cover[0] !== 'stops' && cover[0] !== 'reward' ? null : 'night', () => render());
  if (ui.tut && (!fight || s.fight.outcome)) ui.tut = null;
  // the dictionary's fight words (Dec 18): Kessler or the cat says one, once per save, when nothing else is on top
  teachFight(fight ? s.fight : null, ui.night?.run.taught ?? (ui.night ? (ui.night.run.taught = []) : null), !ui.tut && !ui.overlay && !ui.burning && !ui.picking && !ui.choice && !ui.line && !ui.lag, () => render());
  const spot: ExhibitSpot | null = ui.dawn || ui.screen === 'title' || ui.screen === 'menu' || ui.night?.ending ? null
    : fight ? (s.fight.outcome && !ui.lag ? null : s.fight.kind === 'street' ? 'fight' : 'grill')
    : cover?.[0] === 'reward' ? 'reward' : ui.night?.mode.m === 'event' ? 'event' : ui.night?.mode.m === 'stop' ? 'stop' : ui.night && ui.screen === 'night' ? 'map' : null;
  drawExhibits(stage, ui.night, fight ? s.fight : null, spot, !fight && !!spot);
  noteFound(ui.night);
  const over = ui.overlay ? overlayHtml() : ui.tut && fight ? tutHtml(s.fight) : '';
  if (over !== veilHtml) {
    const page = veilEl.querySelector<HTMLElement>('.col-list'), pageAt = page?.scrollTop ?? 0;
    const scroll = veilEl.querySelector('.body')?.scrollTop ?? 0, same = veilEl.querySelector('.pop h3')?.textContent;
    veilEl.innerHTML = veilHtml = over;
    const list = veilEl.querySelector<HTMLElement>('.col-list'); // picking something leaves the collection where it was scrolled
    if (list) framePeople(veilEl);
    if (page && list && page.dataset.page === list.dataset.page) list.scrollTop = pageAt;
    const book = document.getElementById('logbook');
    if (book) book.scrollTop = book.scrollHeight;
    else if (same && same === veilEl.querySelector('.pop h3')?.textContent) { const b = veilEl.querySelector('.body'); if (b) b.scrollTop = scroll; }
  }
  syncCorner(stage, ui.night?.run.hero ?? ui.hero ?? 'kessler', 22 * 60 + (ui.night?.clock ?? 0));
}

// ------------------------------------------------------------ animation: puppets, stamps, cards in flight
const moveTimers: Record<string, number> = {};
function restart(el: Element, cls: string, ms: number, key: string): void {
  clearTimeout(moveTimers[key]);
  const base = el.className.split(' ')[0]!;
  el.className = base;
  void (el as HTMLElement).offsetWidth; // lets the same move play twice in a row
  el.className = `${base} ${cls}`.trim();
  moveTimers[key] = window.setTimeout(() => { el.className = base; }, ms);
}
/** The stage pixels between Kessler's reach and one of them, for a move that steps in (0 across a table). */
const KESSLER_X = 250;
function gapTo(key: number | undefined): number {
  const f = ui.sess?.fight;
  if (!f || f.kind !== 'street') return 0;
  const i = Math.max(0, f.enemies.findIndex((e) => e.key === key)), p = slot(i, f.enemies.length);
  return FEET.x + p.dx - KESSLER_X - 115 - 62 * p.s;
}
function kplay(a: Anim, negative = false, at?: number): void { // Kessler; negative = an echo, shown as a photo negative; at = who it is for
  const pz = setEl.querySelector<HTMLElement>('#rig-k .pz'), own = isMove(a.move);
  const cls = `${own ? '' : a.move}${negative ? ' neg' : ''}`.trim();
  if (pz && (cls || own)) restart(pz, cls, a.ms, 'k');
  if (pz && settings.motion) { if (own) playMove(stage, pz, a.move, gapTo(at), 1); else stride(stage, pz, gapTo(at), 1, a.ms, a.land, a.go ?? 0); }
  if (negative) audio.sfx('slide', { reverse: true }); // an echo: the card's sound played backwards
}
function oplay(key: number, a: Anim): void { // an opponent
  const pz = setEl.querySelector<HTMLElement>(`.oslot[data-key="${key}"] .o-pz`), own = isMove(a.move);
  if (!pz || !a.move) return;
  const two = setEl.querySelector<HTMLElement>(`.oslot[data-key="${key}"] .twin .o-pz`);
  if (two && own) setTimeout(() => { if (two.isConnected) playMove(stage, two, a.move, gapTo(key) + 60, -1); }, 170); // the other one of him, a beat behind
  restart(pz, own ? '' : a.move, a.ms, `o${key}`);
  if (own) playMove(stage, pz, a.move, gapTo(key), -1); else stride(stage, pz, gapTo(key), -1, a.ms, a.land, a.go ?? 0);
}
// The sweat bead: a lie told, and one paper bead slides down his temple. Nothing on screen names it (Dec 10, 2026).
function sweat(key: number): void {
  const pz = setEl.querySelector<HTMLElement>(`.oslot[data-key="${key}"] .o-pz`);
  if (!pz || !settings.motion) return;
  // on his face part where the puppet has one, else his head part: it rides along with the head
  const face = pz.querySelector<HTMLElement>('.pc[class*="-face"]'), head = face ?? pz.querySelector<HTMLElement>('.pc[class*="_t-head"], .pc[class*="-head"]');
  const b = document.createElement('i');
  b.className = `sweat${face ? ' on-face' : ''}`;
  (head ?? pz).appendChild(b);
  setTimeout(() => b.remove(), 2600);
}
function fxAdd(html: string, cls: string, style: string, ms: number): void {
  const el = document.createElement('div');
  el.className = cls;
  el.style.cssText = style;
  el.innerHTML = html;
  fxEl.appendChild(el);
  setTimeout(() => el.remove(), ms);
}
// A stamp on a torn scrap, with paper scraps bursting out. kind: '' (red number), 'word', 'word grey', 'word clue'
function stamp(x: number, y: number, text: string, kind = ''): void {
  let h = '';
  for (let i = 0; i < 8; i++) {
    const a = rnd(0, 6.283), d = rnd(60, 105);
    h += `<span style="--w:${Math.round(rnd(8, 14))}px;--h:${Math.round(rnd(5, 10))}px;--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--rr:${Math.round(rnd(-220, 220))}deg;--d:${Math.round(rnd(0, 70))}ms"></span>`;
  }
  fxAdd(`${h}<b>${text}</b>`, `f-dmg ${kind}`, `left:${x}px;top:${y}px`, 1650);
  audio.sfx('stamp', { rate: 0.92 + Math.random() * 0.16 });
  if (!kind) audio.sfx('tear', { at: 0.04, rate: 0.9 + Math.random() * 0.2 }); // a hit tears the paper
}
const kstamp = (text: string, kind = '', row = 0): void => stamp(302, 236 + row * 44, text, kind);
function ash(): void {
  let h = '';
  const greys = ['rgba(111,111,111,.82)', 'rgba(128,128,128,.8)', 'rgba(93,93,93,.85)', 'rgba(62,62,62,.88)'];
  for (let i = 0; i < 14; i++) {
    h += `<span style="--x:${Math.round(rnd(0, 150))}px;--t:${Math.round(rnd(0, 90))}px;--w:${Math.round(rnd(5, 13))}px;--h:${Math.round(rnd(4, 9))}px;--dx:${Math.round(rnd(-50, 34))}px;--dy:${Math.round(rnd(125, 250))}px;--rr:${Math.round(rnd(-215, 290))}deg;--d:${Math.round(rnd(0, 245))}ms;--tint:${greys[i % 4]};--px:${Math.round(rnd(0, 100))}%;--py:${Math.round(rnd(0, 100))}%"></span>`;
  }
  fxAdd(h, 'f-ash', '', 1900);
}
// The lighter: the flames are cut from a photo of a real fire (art/game/fx, see SOURCES.md there),
// printed grey like everything else, and the smoke is scraps of real newsprint.
//   [picture, left, top, width, height, starts at ms, lasts ms]
const FLAMES: [number, number, number, number, number, number, number][] = [
  [4, -34, 196, 308, 190, 380, 1500],  // the wide base, along the card's bottom edge
  [2, -6, 96, 150, 230, 520, 1250],    // the body, left
  [2, 98, 104, 150, 222, 600, 1200],   // the body, right (flipped)
  [1, 50, -34, 132, 330, 680, 1150],   // the tall tongue, up the middle
  [1, 132, 30, 92, 250, 860, 950],     // a second tongue, right
  [3, -30, 176, 96, 96, 460, 1000],    // small flames at the corners
  [3, 176, 150, 104, 104, 760, 900],
  [5, 70, 262, 130, 92, 420, 1500],    // embers under it
];
function fire(): void {
  let h = '<img class="glow" src="game/fx/flame-4.webp" alt="">';
  FLAMES.forEach(([pic, x, y, w, tall, at, ms], i) => {
    const flip = i === 2 || i === 4 || i === 6 ? -1 : 1;
    h += `<img class="fl" src="game/fx/flame-${pic}.webp" alt="" style="left:${x + Math.round(rnd(-6, 6))}px;top:${y}px;width:${w}px;height:${tall}px;--sx:${flip};--d:${at}ms;--ms:${ms}ms;--lean:${rnd(-5, 5).toFixed(1)}deg">`;
  });
  const tones = ['rgba(46,46,46,.86)', 'rgba(74,74,74,.82)', 'rgba(107,107,107,.78)', 'rgba(141,141,141,.72)'];
  for (let i = 0; i < 10; i++) {
    const w = Math.round(rnd(26, 58)), tall = Math.round(rnd(46, 96));
    h += `<span style="left:${Math.round(rnd(20, 200) - w / 2)}px;top:${Math.round(rnd(60, 190))}px;width:${w}px;height:${tall}px;--tint:${tones[i % 4]};--px:${Math.round(rnd(0, 100))}%;--py:${Math.round(rnd(0, 100))}%;--d:${Math.round(rnd(900, 1700))}ms;--dx:${Math.round(rnd(-46, 46))}px;--up:${Math.round(rnd(170, 300))}px;--rr:${Math.round(rnd(-40, 40))}deg"></span>`;
  }
  fxAdd(h, 'f-fire', '', 2900);
}
// The hat hops along the string to the next pin, then the walk happens.
let walking = false;
function walkThen(lane: string, cab: boolean): void {
  if (walking) return;
  const go = (): void => {
    walking = false;
    const ok = nightDo({ t: 'walk', lane: lane as never, ...(cab ? { cab: true } : {}) });
    render();
    if (!ok || !settings.motion || ui.screen !== 'night') return;
    document.querySelectorAll<HTMLElement>('.n-map, .n-sheet, .n-photo, .n-rew').forEach((el, i) =>
      el.animate([{ opacity: 0, translate: '0 26px' }, { opacity: 1, translate: '0 0' }], { duration: 320, delay: i * 50, easing: 'ease-out', fill: 'backwards' }));
  };
  const hat = document.querySelector<HTMLElement>('.n-hat'), pin = document.querySelector<HTMLElement>(`.n-pin.next[data-lane="${lane}"]`);
  if (!settings.motion || !hat || !pin || typeof hat.animate !== 'function') { go(); return; }
  walking = true;
  const dx = pin.offsetLeft + 58 - hat.offsetLeft, dy = pin.offsetTop - 24 - hat.offsetTop;
  const at = (k: number, lift: number, tilt: number): Keyframe => ({ translate: `${(dx * k).toFixed(1)}px ${(dy * k - lift).toFixed(1)}px`, rotate: `${tilt}deg` });
  const anim = hat.animate([at(0, 0, 8), at(0.17, 16, 0), at(0.33, 0, 12), at(0.5, 18, 2), at(0.67, 0, 13), at(0.84, 16, 3), at(1, 0, 8)], { duration: cab ? 380 : 640, easing: 'ease-in-out', fill: 'forwards' });
  anim.onfinish = go; anim.oncancel = go;
}
// Remember where a card sits in the hand, so a copy of it can fly from there.
interface Slot { uid: number; html: string; left: number; r: string; y: string }
function grabSlot(uid: number): Slot | null {
  const el = parts.hand?.el.querySelector<HTMLElement>(`.f-slot[data-uid="${uid}"]`);
  return el ? { uid, html: el.innerHTML, left: parseFloat(el.style.left), r: el.style.getPropertyValue('--r'), y: el.style.getPropertyValue('--y') } : null;
}
// to: 'discard' (onto the spike), 'gone' (it leaves play: a Habit, or a card that burns itself), 'burn' (the lighter)
function flyCard(sl: Slot | null, to: 'discard' | 'gone' | 'burn'): void {
  if (!sl || !settings.motion) return;
  let style = `left:${sl.left}px;top:412px;--r:${sl.r};--y:${sl.y};--mx:${540 - sl.left}px;--my:-232px;`;
  if (to === 'burn') {
    fxAdd(sl.html, 'f-slot burn', style, 2250);
    fire();
    setTimeout(ash, 1450);
    return;
  }
  if (to === 'gone') style += `--sx:${-20 - sl.left}px;--sy:-390px;--sr:-8deg`;
  else style += `--sx:${1068 - sl.left}px;--sy:-61px;--sr:${Math.round(rnd(-18, 18))}deg`;
  fxAdd(sl.html, `f-slot pl${to === 'gone' ? ' gone' : ''}`, style, 1300);
  if (to === 'discard') {
    const key = ui.setKey;
    ui.flying[sl.uid] = true;
    setTimeout(() => {
      delete ui.flying[sl.uid];
      if (ui.setKey === key && ui.screen === 'fight' && !ui.lag) render();
    }, 1200);
  }
}

// Stop the running timeline and show the real numbers.
function finishLine(): boolean {
  const line = ui.line;
  if (!line) return false;
  ui.line = null;
  line.timers.forEach(clearTimeout);
  ui.lag = null;
  return true;
}

// Lay the events from one click out on a timeline.
//   before  the numbers on screen before the click (see snapshot())
//   kind    'play' (a card) or 'end' (END TURN)
function animate(s: Session, events: Event[], before: View, kind: 'play' | 'end'): void {
  const f = s.fight;
  let st = before;
  const steps: Step[] = [];
  const start = kind === 'play' ? 260 : 0; // a played card lifts first
  let last = start, actAt = start, landAt = start, hits = 0, kMove: Anim | null = null;
  let playedId = ''; // the card the coming blows belong to
  let impact = 0, moveEnd = 0, endAt = -1, ghostGap = 0, cursor = start;
  const at = (t: number, fn: () => void) => { steps.push({ t: Math.max(0, Math.round(t)), fn, done: false }); last = Math.max(last, t); };
  const show = (t: number, change: Partial<View>, enemy?: [number, Partial<EnemyV>]) => {
    st = { ...st, ...change };
    if (enemy) st = { ...st, en: { ...st.en, [enemy[0]]: { ...(st.en[enemy[0]] ?? { hp: 0, told: [], cancelled: false, gone: null }), ...enemy[1] } } };
    const now = st;
    at(t, () => { ui.lag = now; render(); });
  };
  const toldNow = (key: number) => f.enemies.find((e) => e.key === key)?.told.map((l) => ({ ...l })) ?? [];
  const foe = (key: number) => f.enemies.find((e) => e.key === key);
  let playedDirty = false, hurtSaid = false;

  if (kind === 'end') show(0, { hold: true });
  else show(0, { base: f });
  for (const ev of events) {
    if (ev.t === 'echo') { if (ev.when === 'replayed') ghostGap = 450; }
    else if (ev.t === 'play') {
      const def = CARDS[ev.id]!;
      // Kessler's key cards have a move (or, across a table, a gesture) of their own (Dec 22)
      const mine = heroNow(f) === 'kessler', gest = f.kind !== 'interrogation' ? null : (mine ? cardGesture(ev.id) : null) ?? gestureOf(typeIn(def, f.kind), !!def.dirty);
      kMove = (mine && f.kind === 'street' ? cardMove(ev.id) : null) ?? (def.dirty ? KESSLER.dirty : KESSLER[typeIn(def, f.kind)]);
      if (gest && !ev.ghost) kMove = { ...kMove, land: gestureLand(gest) ?? kMove.land };
      playedId = mine ? ev.id : '';
      playedDirty = !!def.dirty; hurtSaid = false;
      actAt = ev.ghost ? Math.max(last, cursor) + (ghostGap || 450) : start;
      if (!ev.ghost && f.kind === 'street' && isMove(kMove.move)) actAt += 360; // the played card is off the stage before he crosses it
      ghostGap = 0; hits = 0;
      landAt = actAt + kMove.land;
      const k = kMove, neg = !!ev.ghost || def.type === 'echo';
      const goal = (targetOf(f) ?? f.enemies.find((e) => !e.gone) ?? f.enemies[0])?.key;
      at(actAt, () => kplay(k, neg, goal));
      // first person across a table: his own hand shows what the card did (the person, Dec 18)
      if (f.kind === 'interrogation' && !ev.ghost) {
        const g = gest, foeKey = (targetOf(f) ?? f.enemies.find((e) => !e.gone))?.key;
        if (g && foeKey != null) {
          const [gx, gy] = stampAt(f, foeKey), art = cardView({ uid: 0, id: ev.id }, f).art ?? null, sheId = foe(foeKey)?.def ?? '';
          at(actAt + 420, () => fpGesture(fxEl, stage, g, gx, gy, art, SHE.has(sheId))); // once the played card has lifted away
        }
      }
    } else if (ev.t === 'dmg') {
      const t = Math.max(landAt, cursor) + hits * 230, n = hits++, [x, y] = stampAt(f, ev.enemy), e = foe(ev.enemy);
      const hurt = !playedId ? null : f.kind === 'street' ? cardHurt(playedId) : gestureHurt(playedId);
      at(t, () => {
        if (ev.n > 0) { if (e) oplay(ev.enemy, hurt ?? oppHurt(e)); stamp(x + (n % 4) * 26, y + (n % 4) * 32, `[${ev.n}]`); }
        // his own words when it lands (not every time: about half the cards across a table)
        if (ev.n > 0 && e && !hurtSaid && Math.random() < 0.5) { hurtSaid = true; const l = hurtLine(e.def, playedDirty, heroNow(f)); if (l) at(t + 380, () => showBark(stage, x, y - 130, l)); }
        else if (ev.n <= 0) stamp(x + (n % 4) * 26, y + (n % 4) * 32, 'BLOCKED', 'word grey');
      });
      show(t, {}, [ev.enemy, { hp: ev.hp, told: toldNow(ev.enemy) }]);
    } else if (ev.t === 'beaten') {
      const t = Math.max(landAt, cursor) + Math.max(0, hits - 1) * 230 + 260, [x, y] = stampAt(f, ev.enemy);
      if (f.kind === 'interrogation') at(t, () => stamp(x, y - 50, HE(f, ev.cracked ? 'HE CRACKS' : 'HE TALKS'), 'word clue'));
      show(t, {}, [ev.enemy, { gone: 'beaten', hp: 0 }]);
    } else if (ev.t === 'lie') {
      const [x, y] = stampAt(f, ev.enemy), e = foe(ev.enemy);
      if (ev.what === 'cancelled' || ev.what === 'torn') {
        const t = Math.max(actAt, landAt - 180);
        at(t, () => { if (e) oplay(ev.enemy, oppHurt(e)); stamp(x - 30, y - 66, 'CAUGHT', 'word clue'); });
        const cl = e ? caughtLine(e.def, heroNow(f)) : null;
        if (cl) at(t + 500, () => showBark(stage, x, y - 130, cl));
        show(t, { caught: st.caught + 1 }, [ev.enemy, ev.what === 'cancelled' ? { cancelled: true } : { told: toldNow(ev.enemy) }]);
      } else if (ev.what === 'told') { at(impact + 120, () => sweat(ev.enemy)); show(impact, {}, [ev.enemy, { told: toldNow(ev.enemy) }]); }
      else show(landAt, {}, [ev.enemy, { told: toldNow(ev.enemy) }]);
    } else if (ev.t === 'calm') show(actAt + (kMove?.move === 'keep' ? 700 : kMove && isMove(kMove.move) ? kMove.land : 150), { calm: ev.total });
    else if (ev.t === 'lost') {
      let t: number;
      if (ev.enemy === undefined) { // your own costs: Pay in blood, Borrowed time, a habit
        t = Math.max(actAt, cursor) + 150;
        if (ev.n > 0) at(t, () => kstamp(`[-${ev.n}]`));
      } else {
        t = impact;
        at(t, () => {
          const mine = heroNow(f) === 'kessler';
          if (ev.n > 0) { kplay(mine && ev.n >= 10 ? KESSLER_STAGGER : KESSLER.hurt); kstamp(`[-${ev.n}]`); }
          else { if (mine) kplay(KESSLER_BLOCK); kstamp('CALM HOLDS', 'word grey'); }
        });
      }
      show(t, { clock: st.clock + ev.n, minutesLost: st.minutesLost + ev.n, calm: Math.max(0, st.calm - ev.prevented) });
    } else if (ev.t === 'move') {
      const e = foe(ev.enemy), mv = e?.moves.find((m) => m.id === ev.move);
      const a: Anim = ev.cancelled || !e || !mv ? { move: e ? oppHurt(e).move : '', ms: 700, land: 300 } : oppAnim(e, mv);
      const t0 = Math.max(200, moveEnd - 350), [x, y] = stampAt(f, ev.enemy);
      at(t0, () => { oplay(ev.enemy, a); if (ev.cancelled) stamp(x, y, f.kind === 'interrogation' ? 'SAYS NOTHING' : 'STOPPED', 'word grey'); });
      // what he says as he makes the move, in his own voice (playtest round 3)
      const bl = !ev.cancelled && e && mv ? barkFor(e.def, mv, heroNow(f), f.loop >= 3) : null;
      if (bl) at(t0 + 80, () => showBark(stage, x, y - 130, bl));
      impact = t0 + a.land;
      moveEnd = t0 + a.ms;
      last = Math.max(last, impact);
    } else if (ev.t === 'wound') at(Math.max(impact, cursor) + 200, () => kstamp('WOUND', 'word', 1));
    // Dec 22: effects that land on you, and Edge or Cracking on them, say so as they land
    else if (ev.t === 'onMe') at(Math.max(impact, cursor) + 260, () => kstamp({ rattled: 'RATTLED', off: 'OFF BALANCE', blind: 'BLINDED', bleed: 'BLEEDING', grief: 'GRIEF' }[ev.s], 'word', 2));
    else if (ev.t === 'guard') { const [x, y] = stampAt(f, ev.enemy); at(Math.max(impact, landAt) + 120, () => stamp(x, y + 6, `GUARD +${ev.n}`, 'word grey')); }
    else if (ev.t === 'sig') {
      const [x, y] = stampAt(f, ev.enemy), t = Math.max(actAt, landAt - 120);
      const word = { retainer: 'OBJECTION', slippery: 'SLIPS IT', tithe: `TITHE +${ev.n}`, rhythm: 'IN TIME', union: '', partner: '', mirror: '' }[ev.id];
      if (word) at(t, () => stamp(x, y - 84, word, 'word'));
      if (ev.hp !== undefined) show(t, {}, [ev.enemy, { hp: ev.hp }]);
    }
    else if (ev.t === 'enraged') { const [x, y] = stampAt(f, ev.enemy); at(Math.max(impact, landAt) + 200, () => stamp(x, y - 50, `EDGE +${ev.n}`, 'word')); }
    else if (ev.t === 'locked') at(Math.max(last, cursor), () => kstamp('HELD DOWN', 'word grey'));
    else if (ev.t === 'cash') { if (ev.n < 0) at(impact, () => kstamp(`[-$${-ev.n}]`, '', 1)); }
    else if (ev.t === 'heat') at(impact, () => kstamp(`HEAT +${ev.n}`, 'word', 1));
    else if (ev.t === 'shakes') at(impact + 120, () => kstamp(`SHAKES -${ev.n} NERVE`, 'word', 1));
    else if (ev.t === 'sat') { const [x, y] = stampAt(f, ev.enemy), t = Math.max(impact, last) + 300; at(t, () => stamp(x, y - 84, 'SITS DOWN', 'word clue')); show(t, {}, [ev.enemy, { gone: 'fled' }]); at(t + 1100, () => showBark(stage, x, y - 60, 'Sit down with me. Nobody ever let me finish.')); last = t + 3000; }
    else if (ev.t === 'fold') { const [x, y] = stampAt(f, ev.enemy); at(Math.max(impact, cursor) + 80, () => stamp(x, y - 84, ev.half ? 'PAYS HALF' : HE(f, 'HE FOLDS'), 'word')); }
    else if (ev.t === 'chain' && ev.broke && f.effects) at(Math.max(impact, landAt) + 320, () => kstamp(`CHAIN ${ev.n}`, 'word grey', 1));
    else if (ev.t === 'fled') show(impact, {}, [ev.enemy, { gone: 'fled' }]);
    else if (ev.t === 'joined') {
      const e = foe(ev.enemy);
      show(impact, {}, [ev.enemy, { hp: e?.maxHp ?? 0, told: [], cancelled: false, gone: null }]);
      at(impact + 10, () => { syncOpps(f, ui.lag, true); const [x, y] = stampAt(f, ev.enemy); if (e?.def !== 'coat-half') stamp(x, y, 'BACKUP', 'word'); else if (e.name.endsWith('top half')) stamp(x, y, 'TWO OF THEM', 'word'); });
    } else if (ev.t === 'turn') {
      const t = Math.max(impact + 560, moveEnd - 250, last);
      const en: Record<number, EnemyV> = {};
      for (const e of f.enemies) if (st.en[e.key]) en[e.key] = { ...st.en[e.key]!, cancelled: false };
      st = { ...st, en };
      show(t, { hold: false, calm: 0, turn: ev.turn, lawyerIn: f.lawyerIn, base: f, clock: s.clock0 + f.elapsed - events.slice(events.indexOf(ev)).reduce((sum, x) => sum + (x.t === 'lost' ? x.n : 0), 0) });
      at(t, () => { dealIn(); if (f.kind === 'street') fightTurn(stage, s, ev.turn, s.clock0 + f.elapsed, f.hero); });
      last = t + 380;
      cursor = t + 250; actAt = cursor; landAt = cursor;
    } else if (ev.t === 'over') {
      const t = Math.max(last, landAt) + 380;
      const word = ev.outcome === 'knockedOut' ? 'KNOCKED OUT' : ev.outcome === 'walked' ? HE(f, 'HE WALKS') : ev.outcome === 'escaped' ? HE(f, 'HE GOT AWAY') : ev.outcome === 'dawn' ? 'SIX O CLOCK' : '';
      if (word) at(t, () => (ev.outcome === 'knockedOut' ? kstamp(word, 'word') : stamp(spot(f).stamp[0], spot(f).stamp[1], word, 'word')));
      show(t, { over: ev.outcome, hold: true });
      endAt = t + 1300;
    }
  }

  const total = endAt > 0 ? endAt : last + (kind === 'end' ? 120 : 160);
  const line: Timeline = { steps, timers: [], block: kind === 'end' || endAt > 0 };
  for (const step of steps) line.timers.push(window.setTimeout(() => { if (ui.line === line && !step.done) { step.done = true; step.fn(); } }, step.t));
  line.timers.push(window.setTimeout(() => { if (ui.line === line) { finishLine(); render(); } }, total));
  ui.line = line;
  ui.lag = before;
}

// ------------------------------------------------------------ the screens from the boards
/** The board that covers the stage right now, as [its name, its markup], or null. */
function coverHtml(): [string, string] | null {
  const n = ui.night;
  if (!n) return null;
  if (ui.after) return ['reward', rewardHtml(n, ui.after, REWARD_DO)];
  if (ui.dawn) return ['dawn', dawnBoard(n, ui.dawn, dawnHurry, boonPick)];
  if (n.mode.m === 'event') return [`event-${n.mode.id}${n.mode.done === undefined ? '' : '-done'}`, eventHtml(n, n.mode, ui.nui)]; // its own name for each page, so a line still typing never runs on into the next
  if (n.mode.m === 'stop' && hasStopBoard(n.mode.s)) return ['stops', stopsHtml(n, n.mode.s, `${n.seed}:${n.row}:${n.lane}:${n.mode.s.kind}`, (a) => (nightDo(a) ? ui.night : null))];
  return null;
}
const REWARD_DO = {
  pick: (i: number): void => { const a = ui.after; if (a && !a.taken) a.sel = a.sel === i ? null : i; },
  take: (): void => {
    const a = ui.after; if (!a || a.taken || a.sel == null) return;
    if (!nightDo({ t: 'take', i: a.sel })) return;
    a.taken = true;
    // taking the card moves straight on (the person, Dec 12): no CONTINUE, unless a keepsake still has to be cut loose
    if (!ui.night?.drop) REWARD_DO.cont();
  },
  cut: (id: string): void => { const a = ui.after; if (a && nightDo({ t: 'cut', id })) { a.cut.push(id); if ((a.taken || !a.offer.length) && !ui.night?.drop) REWARD_DO.cont(); } },
  cont: (): void => {
    const a = ui.after;
    if (!a) return;
    a.cont = true;
    window.setTimeout(() => { if (ui.after === a) { ui.after = null; keepNight(); render(); } }, settings.motion ? 850 : 0);
  },
};
// Dev builds only: set a night up by hand, or send it an action (for screenshots of the ending path).
if (import.meta.env.DEV) {
  const w = window as unknown as Record<string, unknown>;
  w.__drUi = (): unknown => ui;
  w.__drAct = (name: string, data: Record<string, string> = {}): void => { const b = document.createElement('button'); b.dataset.act = name; Object.assign(b.dataset, data); stage.appendChild(b); b.click(); b.remove(); };
  w.__drNight = (f: (n: Night) => void): void => { if (!ui.night) startNight(false); dawnStop(); ui.overlay = null; ui.tut = null; f(ui.night!); ui.screen = ui.night!.mode.m === 'fight' && ui.sess ? 'fight' : 'night'; if (ui.screen === 'night') ui.sess = null; keepNight(); render(); };
  w.__drDo = (a: NightAction): boolean => { const ok = nightDo(a); render(); return ok; };
  w.__drAudio = (): unknown => audio.state();
  w.__drOpen = (o: string): void => { ui.overlay = o as never; render(); };
  w.__drHero = (h: 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt'): void => { ui.hero = h; ui.overlay = null; startNight(false); dawnStop(); render(); };
  w.__drFight = (enc: string, seed = '7'): void => { dev.encounter = enc as never; beginFight(seed); render(); dealIn(); };
}
// Dev builds only: the dawn KEEP screen with two kept cards, to see SHARPEN ONE FOR GOOD (Dec 17).
if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__drKeep = (): void => {
  startNight(false);
  const n = ui.night!;
  n.run.kept = ['haymaker', 'cold-stare']; n.run.keptUp = [false, false];
  for (const id of ['hook', 'body-shot', 'cold-stare', 'brace']) n.deck.push({ uid: n.nextUid++, id });
  nightDo({ t: 'dev', do: 'dawn' } as never);
  ui.screen = 'night'; dawnBegin(false); dawnEnter('keep'); render();
};
// Dev builds only: jump straight to a reward screen (for screenshots).
if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__drReward = (): void => {
  startNight(false);
  const n = ui.night!;
  for (const id of ['hook', 'body-shot', 'cold-stare', 'brace', 'one-two']) n.deck.push({ uid: n.nextUid++, id });
  n.mode = { m: 'reward', cards: [{ id: 'uppercut' }, { id: 'bright-lamp' }, { id: 'take-a-breath' }], why: 'You won. Take one.' };
  n.cash += 8; // a little cash too, so the cash animation can be seen
  ui.after = { place: placeOf(n), stamp: '[WON] [14 MIN]', none: false, stand: false, cashGain: 8, heat: 0, clue: null, mems: [], drop: null,
    offer: n.mode.cards.map((o) => ({ ...o })), sel: null, taken: false, cont: false, cut: [] };
  ui.screen = 'night';
  render();
};
const CLUE_TAG: Record<string, string> = { 'how-i-did-it': 'Means', 'why-i-did-it': 'Motive', 'when-i-did-it': 'Opportunity', 'the-negative': 'The Negative' };
/** A fight in a night is over: hand it to the night's rules, and set up the screen that shows what it gave. */
/** The card the lighter burned this fight: it is only out until the fight ends (the person, Dec 18). */
let litCard: string | null = null;
function settle(): void {
  const s = ui.sess!, n0 = ui.night!, f = s.fight, r = fightResult(f);
  if (litCard) { const back = litCard; litCard = null; window.setTimeout(() => tickGain(`BACK IN YOUR DECK: ${back.toUpperCase()}`), 400); }
  const src = n0.mode.m === 'fight' ? n0.mode.src : 'street';
  const street = f.kind === 'street';
  if (!nightDo({ t: 'endFight' })) return;
  const n = ui.night!;
  if (n.mode.m === 'over') return; // six o'clock came first
  const mems = n.run.memories.filter((m) => !n0.run.memories.includes(m));
  for (const m of mems) addReel(`mem:${m}`);
  if (mems.length) { const m = mems[0]!; window.setTimeout(() => watchSlip(stage, `A MEMORY: ${cardName(m).toUpperCase()}`, () => watchReel(`mem:${m}`)), 900); }
  const prize = mems.find((m) => CLUE_TAG[m]) ?? null;
  const walked = r.outcome === 'walked' || (r.outcome === 'knockedOut' && !street);
  const heat = n.heat - n0.heat, cashGain = n.cash - n0.cash;
  const stamp = r.paidOff ? `[PAID OFF] [+$${FIGHT.envelopeCash}]`
    : r.outcome === 'won' ? `[${street ? 'WON' : 'BROKE'}] [${r.minutes} MIN]`
    : walked ? `[${SHE.has(src) ? 'SHE' : 'HE'} WALKED]${heat > 0 ? ` [+${heat} HEAT]` : ''} [WARNED]`
    : r.outcome === 'knockedOut' ? `[KNOCKED OUT] [+${FIGHT.knockoutSleep} MIN]`
    : cashGain < 0 ? `[HE RAN] [-$${-cashGain}]` : '[THEY SCATTERED]';
  // Dec 18: a boss or a suspect went down: a short cut scene first (the screen after it waits underneath)
  if (r.outcome === 'won' && !r.paidOff && settings.motion) {
    const who = f.encounter.startsWith('nobody-') ? 'nobody' : f.encounter === 'deacon-back' ? 'deacon' : f.encounter === 'shaw-patrol' ? 'shaw' : f.encounter;
    const art = placeArt(s.place);
    if (DEFEAT_KEYS.includes(who) && who !== 'shaw' || f.encounter === 'shaw-patrol') {
      const bg = art.room || art.place;
      if (!(ui.night?.run.reels ?? []).some((x) => x.startsWith(`down:${who}:`))) addReel(`down:${who}:${bg}`);
      playDefeat(who, bg, [street ? '[WON]' : '[BROKE]', ...(prize ? ['[A CLUE]'] : [])], () => render());
    }
  }
  ui.after = {
    place: s.place, stamp, none: r.outcome !== 'won', stand: r.outcome === 'knockedOut' && street,
    cashGain, heat, clue: prize ? { tag: CLUE_TAG[prize]!, text: `${CARDS[prize]?.name ?? prize}. Yours to keep, loop after loop.` } : null,
    mems: mems.filter((m) => m !== prize), drop: n.drop ?? n.keepsakes.find((k) => !n0.keepsakes.includes(k)) ?? null,
    offer: n.mode.m === 'reward' ? n.mode.cards.map((o) => ({ ...o })) : [], sel: null, taken: false, cont: false, cut: [],
  };
}

// ------------------------------------------------------------ doing things
function beginFight(seed: string | null): void {
  const s = seed && seed.trim() ? seed.trim() : String(Math.floor(Math.random() * 1e9));
  const clock0 = dev.late ? 25 * 60 : 23 * 60; // 1:00 am or 11:00 pm, as minutes since midnight
  const enc = ENCOUNTERS[dev.encounter]!, h = ui.night?.run.hero === 'kessler' ? undefined : ui.night?.run.hero; // another hero's test fight uses his own deck
  const step = startFight({
    encounter: enc.id, deck: h ? ui.night!.deck.map((c) => ({ ...c })) : dev.deck.map((c, i) => ({ uid: i + 1, id: c.id, ...(c.up ? { up: true } : {}) })), ...(h ? { hero: h } : {}), rng: seedRng(s), minutesLeft: 30 * 60 - clock0,
    late: dev.late, loop: dev.loop, ambush: dev.ambush && enc.kind === 'street', maxNerve: settings.nerve, drawPerTurn: settings.draw, cash: 20, keepsakes: ['lighter'],
    ...(enc.kind === 'interrogation' ? { warned: dev.warned, gossip: dev.gossip, memories: dev.memories ? ['not-so-small', 'alibi-in-pieces'] : [] } : {}),
  });
  const log: Line[] = [{ kind: 'seed', text: `Seed ${s}. ${enc.name}, ${dev.late ? 'after 1:00' : 'before 1:00'}, loop ${dev.loop}. Nerve ${settings.nerve}, draw ${settings.draw}.` }];
  ui.sess = { no: ++ui.sessNo, seed: s, fight: step.state, clock0, log, place: testPlace(enc.kind === 'interrogation') };
  record(step.events);
  ui.screen = 'fight';
  ui.overlay = null; ui.choice = null; ui.burning = false; ui.picking = null; ui.target = null; ui.nerveShown = null; ui.tut = null;
  ui.dealNext = true;
}
// ------------------------------------------------------------ the night
/** How this night began, so the test panel can play it again exactly. */
let nightStart: { run: Run; seed: string } | null = null;
function replayNight(): void {
  if (!nightStart) return;
  ui.night = newNight(structuredClone(nightStart.run), nightStart.seed, { nerve: settings.nerve, draw: settings.draw });
  ui.nui = newNightUi(ui.nui.test);
  ui.sess = null; ui.overlay = null; ui.after = null;
  ui.screen = 'night';
}
/** Keep the night in the browser, for CONTINUE. Only while standing on the map. */
function keepNight(): void {
  const n = ui.night;
  if (!n || n.mode.m !== 'map' || ui.dawn || ui.after) return;
  saveNight({ night: n, start: nightStart, hint: ui.hint, caseUi: ui.caseUi });
}
/** CONTINUE: back onto the night map where the saved night left off. */
function continueNight(slot: SaveSlot = 'auto'): void {
  const s = loadNight(slot);
  if (!s) { toast('There is no night to go back to.', 2400); return; }
  dawnStop();
  ui.night = s.night; nightStart = s.start; ui.hint = s.hint; ui.caseUi = s.caseUi;
  ui.nui = newNightUi(ui.nui.test);
  ui.sess = null; ui.overlay = null; ui.after = null;
  ui.screen = 'night';
}
function startNight(next: boolean): void {
  const seed = ui.seedText.trim() || String(Math.floor(Math.random() * 1e9));
  ui.night = next && ui.night ? nextNight(ui.night, ui.night.seed) : newNight(newRun(ui.hero), seed, { nerve: settings.nerve, draw: settings.draw });
  nightStart = { run: structuredClone(ui.night.run), seed: ui.night.seed };
  ui.nui = newNightUi(ui.nui.test);
  ui.sess = null; ui.overlay = null; ui.after = null;
  ui.screen = 'night';
  if (!next) { ui.hint = ''; ui.caseUi = newCaseUi(); dawnBegin(true); } // a case opens with the phone ringing
  warmFights();
}
/** Fetch what a street fight paints while the player is still at dawn and on the map (warm.ts): this hero's puppet,
 *  the street backdrops, the street enemies' puppets and the fight's little props, then the rest (card art is in the code: data/card-pics.ts). */
function warmFights(): void {
  const h = ui.night?.run.hero;
  const hero = h === 'ray' ? RAY_SET : h === 'nora' ? NORA_SET : h === 'john' ? JOHN_SET : h === 'pruitt' ? PRUITT_SET : SET.kessler;
  const street = [...STREET_ENCOUNTERS, ...NEW_FACES.filter((x) => !x.hero || x.hero === (ui.night?.run.hero ?? 'kessler')).map((x) => x.id)].flatMap((id) => ENCOUNTERS[id]!.enemies.map((e) => boardOf(ENEMIES[e]!.puppet))).filter(Boolean);
  warm(hero, SET.dock_thug, BACKDROP_FILES, street, 'game/kit/notebook.webp game/kit/matches.webp game/kit/lighter.webp game/kit/envelope.webp');
  warm(SET.felix_moreau);
}

// ------------------------------------------------------------ dawn, the rewind and the 10:00 call
let dawnT = 0, typeT = 0, lastKey = 0;
const DAWN_MS: Record<Exclude<DawnPhase, 'call'>, number> = { six: 2900, keep: 0, reel: 5600, title: 4300 };
function dawnStop(): void { window.clearTimeout(dawnT); window.clearTimeout(typeT); ui.dawn = null; }
/** Start the sequence: the whole of it at six o'clock, or only the call on the first night of a case. */
function dawnBegin(callOnly: boolean): void {
  const n = ui.night;
  if (!n) return;
  craneDue = ''; // a 3:15 that struck in the night's last fight belongs to that night, not the next one
  const loop = callOnly ? n.run.loop : n.run.loop + 1, call = callFor(n, loop);
  ui.dawn = { ph: callOnly ? 'call' : 'six', n: 0, fast: false, rec: 'ring', text: call.text, hint: call.hint, loop, callOnly, noHurry: !callOnly && n.run.loop === 1, place: placeOf(n), ...(!callOnly && loop >= 2 ? { boon: { show: false } } : {}) };
  ui.overlay = null;
  dawnEnter(ui.dawn.ph);
}
function dawnEnter(ph: DawnPhase): void {
  const d = ui.dawn;
  if (!d) return;
  window.clearTimeout(dawnT); window.clearTimeout(typeT);
  d.ph = ph; d.fast = false;
  if (ph === 'six') audio.silence(); // every sound cuts out, the rain too
  if (ph === 'reel') audio.sfx('reel', { rate: 0.55, rateTo: 2.6 }); // the film running backwards, slow, then faster and faster
  if (ph === 'keep') return; // waits for the pick
  if (ph === 'call') { d.n = 0; d.rec = 'ring'; if (ui.night?.run.hero !== 'ray' && ui.night?.run.hero !== 'nora' && ui.night?.run.hero !== 'john' && ui.night?.run.hero !== 'pruitt') audio.sfx('phone'); // Ray's dawn is Shaw's kitchen, not a telephone
    dawnT = window.setTimeout(dawnType, settings.motion ? 1300 : 0); }
  else { d.ready = false; dawnT = window.setTimeout(dawnReady, DAWN_MS[ph]); }
}
/** A dawn step has played out: the continue mark shows, and Enter or a click moves on (playtest Dec 13: no step moves on by itself). */
function dawnReady(): void {
  const d = ui.dawn;
  if (!d || d.ph === 'call' || d.ph === 'keep') return;
  d.ready = true; render();
}
function dawnNext(): void {
  const d = ui.dawn;
  if (!d) return;
  const afterSix = settings.motion ? 'reel' : 'title';
  dawnEnter(d.ph === 'six' ? (!d.callOnly && ui.night && canKeepAny(ui.night) ? 'keep' : afterSix) : d.ph === 'keep' ? afterSix : d.ph === 'reel' ? 'title' : 'call');
  if (ui.dawn && ui.dawn.ph === 'reel' && settings.form.motion === 1) { ui.dawn.fast = true; window.clearTimeout(dawnT); dawnT = window.setTimeout(dawnReady, 900); }
  render();
}
/** A long call keeps its newest line in view (Dec 13), unless you scrolled back up to read (round 3). */
function keepNewest(): void {
  document.querySelectorAll<HTMLElement>('.scr-dawn .voice').forEach((v) => { if (v.dataset.up !== '1') v.scrollTop = v.scrollHeight; });
}
/** The voice, a letter at a time. Only the line of text is touched, so nothing else on the screen flickers. */
function dawnType(): void {
  const d = ui.dawn;
  if (!d || d.ph !== 'call') return;
  const pace = [1.7, 1, 0.45, 0][settings.form.text] ?? 1;
  if (d.n >= d.text.length || !settings.motion || !pace) { d.n = d.text.length; dawnTyped(); render(); return; }
  const ch = d.text[d.n]!;
  d.n++;
  if (ch.trim() && performance.now() - lastKey > 45) { lastKey = performance.now(); audio.typeKey(1.18); } // the voice's own key
  if (d.n === 1) audio.setScene(soundScene());
  const line = document.querySelector('.scr-dawn .vin')?.firstChild, rest = document.querySelector('.scr-dawn .vin .wordrest');
  if (line && line.nodeType === 3 && rest) { line.textContent = d.text.slice(0, d.n); rest.textContent = wordRest(d.text, d.n); keepNewest(); } else render();
  typeT = window.setTimeout(dawnType, (beat(ch, d.text[d.n]) + 4) * pace);
}
function dawnTyped(): void {
  window.clearTimeout(dawnT);
  const b = ui.dawn?.boon;
  if (b && !b.pick && ROOM_3D && !ui.dawn?.callOnly) ui.boonWait = true; // in the 3D office he hangs up first, and the desk telephone rings for the tip
  else if (b && !b.pick) { b.show = true; render(); return; } // the blessing: wait for a tip to be picked
  render(); // the call waits on the last word: Enter or a click hangs up (no timer moves the story on)
}
/** The receiver goes down onto the night map. */
function dawnEnd(): void {
  const d = ui.dawn;
  if (!d) return;
  dawnStop();
  if (!d.callOnly) startNight(true);
  if (d.boon?.pick) nightDo({ t: 'boon', pick: d.boon.pick, ...(d.boon.id ? { id: d.boon.id } : {}) });
  ui.hint = d.hint;
  keepNight();
  render();
}
/** The blessing at dusk: a tip is picked. The chapel's needs a card; the others end the call. */
const ROOM_3D = !/[?&]flat\b/.test(window.location.search);   // same test as room.ts, without loading three.js early
/** The blessing taken at the office telephone (3D room): the same three tips as the call screen. */
function boonRoomHtml(n: Night): string {
  if (ui.boonLeave) return leaveHtml();
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">` +
    `<div style="position:absolute;left:300px;top:130px;width:700px;font-family:'Courier Prime',monospace;font-size:19px;line-height:28px;color:#c9c1b0">The telephone again. Same voice. “One more thing, Walter. One night. Take one.”</div>`;
  boonsFor(n).forEach((b, i) => {
    const { strip: word, line } = boonText(b, n.run.guilt);
    h += `<button data-act="boon-room" data-b="${b}" style="position:absolute;left:300px;top:${250 + i * 110}px;width:680px;min-height:84px;padding:12px 18px;border:0;text-align:left;cursor:pointer;background:#b8a98e;color:#17140f;box-shadow:0 6px 12px rgba(0,0,0,.6);rotate:${[-1, 0.8, -0.5][i]}deg;font-family:'Courier Prime',monospace;font-size:16px;line-height:22px">` +
      `<b style="font-family:'Top Secret','Courier New',monospace;font-size:17px">${esc(word)}</b><br>${esc(line)}</button>`;
  });
  return h + `<div style="position:absolute;left:300px;top:600px">${closeButton('NOT YET')}</div></div>`;
}
/** Dec 18: the three tips also lie on the table as paper slips in the 3D office (room.ts draws them from these hidden
 *  buttons), so the pick sits in front of him instead of only behind him on the ringing telephone. */
function boonSlipsHtml(n: Night): string {
  if (!ui.boonWait || n.mode.m !== 'map') return '';
  return '<div class="boon-slips" hidden>' + boonsFor(n).map((b) =>
    `<button data-act="boon-room" data-b="${b}" data-strip="${esc(boonText(b, n.run.guilt).strip)}" data-line="${esc(boonText(b, n.run.guilt).line)}"></button>`).join('') + '</div>';
}
function boonRoom(b: Boon, id?: string): void {
  if (!ui.boonWait) return;
  ui.boonWait = false; ui.boonLeave = false; ui.overlay = null;
  nightDo({ t: 'boon', pick: b, ...(id ? { id } : {}) });
}
function boonPick(b: Boon): void {
  const d = ui.dawn;
  if (!d?.boon || d.boon.pick) return;
  if (b === 'remove') { d.boon.picking = true; render(); return; }
  boonDone(b);
}
function boonDone(b: Boon, id?: string): void {
  const d = ui.dawn;
  if (!d?.boon) return;
  d.boon.pick = b; d.boon.picking = false; if (id) d.boon.id = id;
  d.text += `
${boonText(b, ui.night?.run.guilt ?? 0).line}`; d.n = d.text.length; // the voice passes the tip on
  window.clearTimeout(dawnT);
  d.rec = 'down'; render();
  dawnT = window.setTimeout(dawnEnd, 1400);
}
/** A click hurries it: it finishes the typing, speeds the reel up, or skips a step. */
function dawnHurry(): void {
  const d = ui.dawn;
  if (!d || d.ph === 'keep') return;
  if (d.ph !== 'call' && d.ready) { window.clearTimeout(dawnT); dawnNext(); return; } // the step has played: on to the next
  if (d.noHurry && d.ph !== 'call') return;
  if (d.ph === 'call' && d.boon?.show && !d.boon.pick && d.n >= d.text.length) return; // pick a tip first (on the call screen; in the 3D office the desk telephone rings for it after he hangs up)
  if (d.ph === 'call') {
    if (d.n < d.text.length) { window.clearTimeout(typeT); d.n = d.text.length; dawnTyped(); return; }
    window.clearTimeout(dawnT); d.rec = 'down'; dawnT = window.setTimeout(dawnEnd, 500);
    return;
  }
  if (d.ph === 'reel' && !d.fast) { d.fast = true; window.clearTimeout(dawnT); dawnT = window.setTimeout(dawnReady, 800); return; }
  window.clearTimeout(dawnT);
  dawnNext(); // a press before a step has played skips it
}

// ---- story pacing: Enter or a click moves the story on, never a timer
/** The click that finished a typing line (so it doesn't also move the story on). */
let justShown = false;
/** Is a story line on screen that Enter can move on: the 10:00 call, an ending frame, or a line still typing? */
function storyOn(): boolean {
  if (ui.dawn) return ui.dawn.ph !== 'keep';
  if (ui.screen === 'night' && ui.night?.ending) return true;
  return typing();
}
/** A small sign the press landed: a key strike and the continue mark jumps. */
function nudge(): void {
  audio.typeKey(0.7);
  for (const m of stage.querySelectorAll<HTMLElement>('.cur, .e-line, .dawn-more')) { m.classList.remove('nudge'); void m.offsetWidth; m.classList.add('nudge'); }
}
function storyNext(): void {
  if (ui.dawn) { nudge(); dawnHurry(); render(); return; }
  if (typing()) { finishAll(); nudge(); return; }
  if (ui.screen === 'night' && ui.night?.ending) { nudge(); endingNext(); render(); }
}

// The ending runs frame by frame along its strip; Enter or a click moves it on.
let endT = 0;
function endingRoll(): void {
  window.clearTimeout(endT);
  const n = ui.night;
  if (!n?.ending || ui.endF >= endingLength(n.ending) - 1) return;
  // the strip waits for Enter or a click on every frame (the person asked: no story moves on by itself)
}
function endingNext(): void {
  const n = ui.night;
  if (!n?.ending) return;
  ui.endF = Math.min(ui.endF + 1, endingLength(n.ending) - 1);
  endingRoll();
}

/** Send one action to the night's rules, then show the right screen for where that leaves you. */
/** 3:15 struck and its cut scene hasn't played yet (where: words for where you are). */
let craneDue = '';
/** A fight's own clock has reached 3:15 (Crane not saved, scene not yet seen): play Crane's death now, over the fight. */
function craneMidFight(): void {
  const n = ui.night, s = ui.sess;
  if (!n || !s || ui.screen !== 'fight' || n.crane || n.craneSaved || n.craneSeen || ui.dawn || !settings.motion) return;
  if (n.clock + s.fight.elapsed < NIGHT.crane) return;
  n.craneSeen = true; craneDue = '';
  const src = (n.mode as { src?: string }).src, pier = src === 'nobody' || src === 'killer';
  audio.sfx('bell', { vol: 1.3 }); // the same one bell as on the map
  craneScene(pier ? 'right in front of you' : 'wherever you are', () => render());
}
// ---- the reels (Dec 18): every cut scene seen this case can be watched again from the case board
function addReel(id: string): void {
  const n = ui.night; if (!n) return;
  const list = (n.run.reels ??= []);
  if (!list.includes(id)) list.push(id);
}
const cardName = (id: string): string => CARDS[id]?.name ?? id;
function craneScene(where: string, done: () => void, caughtBy?: string): void { addReel(caughtBy ? `crane:${caughtBy}` : 'crane'); playCrane(where, done, caughtBy); }
function flashScene(hero: string, k: number, give: string[], done: () => void): void { addReel(`fb:${hero}:${Math.max(1, Math.min(3, k))}`); playFlashback(hero, k, give, done); }
function watchReel(id: string): void { playReel(id, cardName, () => render()); }
/** A data-hero attribute as one of the five heroes (Kessler for anything else). */
const heroOf = (h: string | undefined): 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt' => (h === 'ray' || h === 'nora' || h === 'john' || h === 'pruitt' ? h : 'kessler');

function nightDo(action: NightAction): boolean {
  const before = ui.night;
  if (!before) return false;
  if (before.relicPick && action.t === 'walk') return false; // the three on the ground come first
  if (ui.nui) ui.nui.endArm = undefined;
  const step = stepNight(before, action);
  if (step.error) { toast(esc(step.error), 2400); return false; }
  const n = ui.night = step.state;
  { const add = stampsNow(n).filter((x) => !settings.stamps.includes(x)); if (add.length) { settings.stamps.push(...add); saveSettings(); stampBanner(add); } }
  if (n.call && !ui.overlay) ui.overlay = 'call'; // the phone booth rings: the call comes up by itself
  if (n.mode.m === 'fight' && n.fight) {
    if (before.mode.m !== 'fight') {
      // a fight starts: the fight screen takes over until it is done
      const enc = ENCOUNTERS[n.fight.encounter];
      ui.sess = { no: ++ui.sessNo, seed: n.seed, fight: n.fight, clock0: 22 * 60 + n.clock, place: placeOf(n), log: [{ kind: 'seed', text: `Seed ${n.seed}. ${enc?.name ?? ''}, loop ${n.run.loop}.` }] };
      record(step.events);
      ui.screen = 'fight';
      ui.overlay = null; ui.choice = null; ui.burning = false; ui.picking = null; ui.target = null; ui.nerveShown = null; ui.tut = null;
      ui.dealNext = true;
      // an ambush says so, loud (the person, Dec 18: "make it clear that it's an ambush")
      if (n.fight.ambush) { const who = ENCOUNTERS[n.fight.encounter]?.name ?? n.fight.enemies[0]?.name ?? 'Somebody'; window.setTimeout(() => ambushBanner(stage, who), 250); }
    } else if (ui.sess) { ui.sess.fight = n.fight; record(step.events); }
  } else {
    ui.sess = null; ui.screen = 'night';
    ui.burning = false; ui.picking = null;
  }
  if (n.mode.m === 'reward' && before.mode.m === 'stop' && !ui.after) {
    // the sailors' card game: the same screen, at the pub's back table
    ui.after = { place: { kind: 'room', id: 'pub', hour: 1, how: '' }, stamp: '[WON THE HAND]', none: false, stand: false, cashGain: 0, heat: 0, clue: null, mems: [], drop: null,
      offer: n.mode.cards.map((o) => ({ ...o })), sel: null, taken: false, cont: false, cut: [] };
  }
  if (n.mode.m === 'reward' && before.mode.m === 'event' && !ui.after) {
    // a random event that hands over a card: the same screen, on the same street
    ui.after = { place: placeOf(n), stamp: `[${EVENT[before.mode.id]!.name.toUpperCase()}]`, none: false, stand: false, cashGain: 0, heat: 0, clue: null, mems: [], drop: null,
      offer: n.mode.cards.map((o) => ({ ...o })), sel: null, taken: false, cont: false, cut: [] };
    toast(esc(n.mode.why), 5200);
  }
  if (n.mode.m !== 'stop') ui.nui = newNightUi(ui.nui.test);
  if (n.ending && !before.ending) {
    // the case is over: the ending's print goes up in the endings string, and CONTINUE has nothing to go back to
    // Ray's five go after Kessler's nine in the endings string.
    const i = ([...ENDINGS, ...RAY_ENDINGS, ...NORA_ENDINGS, ...JOHN_ENDINGS, ...PRUITT_ENDINGS] as readonly string[]).indexOf(n.ending);
    if (!settings.endings.includes(i)) settings.endings.push(i);
    if ((n.run.hero ?? 'kessler') === 'kessler') settings.pressure = Math.min(PRESSURE_MAX, Math.max(settings.pressure, (n.run.pressure ?? 0) + 1)); // Pressure (Dec 19)
    saveSettings();
    clearSave();
    ui.sess = null; ui.screen = 'night'; ui.overlay = null;
    ui.endF = 0; endingRoll();
  }
  keepNight();
  // the map: a pin pushed into the cork, the string pulled taut
  if (action.t === 'walk') { audio.sfx('pin', { rate: 0.95 + Math.random() * 0.1 }); audio.sfx('string', { at: 0.14 }); }
  // a distant tower clock strikes the hour; 6:00 has its own silence
  const h0 = Math.floor(before.clock / 60), h1 = Math.floor(n.clock / 60);
  if (h1 > h0 && n.mode.m !== 'over') audio.strike((22 + h1) % 12 || 12);
  if (!before.crane && n.crane && !before.craneSeen) audio.sfx('bell', { at: h1 > h0 ? 1 : 0, vol: 1.3 }); // 3:15: one bell, like a missed appointment
  if (!before.crane && n.crane) {
    // 3:15 has just passed: say so once, across the whole board
    // a cut scene that waits for Enter (Dec 13); with motion off, the old notice across the board
    if (settings.motion && !n.craneSaved && !n.craneSeen) craneDue = n.mode.m === 'stop' && n.mode.s.kind === 'waterfront' ? 'right in front of you' : 'wherever you are';
    // qf Dec 17: if 3:15 struck as a fight opened (walking onto the pier sits the killer down at once), play it now, before the fight, not after
    if (craneDue && n.mode.m === 'fight') {
      const src = (n.mode as { src?: string }).src, pier = src === 'nobody' || src === 'killer';
      const w = pier ? 'right in front of you' : craneDue;
      craneDue = ''; n.craneSeen = true; craneScene(w, () => render(), pier ? n.run.hero ?? 'kessler' : undefined);
    }
    else if (!before.craneSeen) { ui.nui.crane = true; setTimeout(() => { ui.nui.crane = false; if (ui.screen === 'night') render(); }, 4200); }
  }
  return true;
}

function record(events: Event[]): number {
  const s = ui.sess!, mark = s.log.length;
  for (const ev of events) {
    const l = describe(ev, s.fight); if (l) s.log.push(l);
    if (ev.t === 'relic') { const id = ev.id; window.setTimeout(() => pulseExhibit(id), 60); } // once the redraw is done
    // His old self's voice cuts in on its own torn scrap, longer than a notice, so it can be read.
    // People remember failure: his changed opener, then their deja vu, as the fight opens.
    if (ev.t === 'remember') window.setTimeout(() => toast(`<div class="remember remember-${ev.who}">${esc(ev.who === 'them' ? `“${ev.text}”` : ev.text)}</div>`, 4200), (settings.motion ? 900 : 0) + (ev.who === 'them' ? 2600 : 0));
    if (ev.t === 'oldSelf') window.setTimeout(() => toast(`<div class="oldself">${esc(ev.text)}</div>`, 4200), settings.motion ? 700 : 0);
    // The black cat (Kessler): what it says when it puts its paw down, and the purr when you follow it.
    if (ev.t === 'cat') window.setTimeout(() => toast(`<div class="f-catsay">${catHtml('', ev.paid ? 'yawn' : 'beckon')}<p>${esc(ev.paid ? ev.text : `“${ev.text}”`)}</p></div>`, ev.paid ? 2600 : 4600), settings.motion ? 700 : 0);
  }
  return mark;
}
// With animations off: say what happened in a short notice (the notebook has it all).
function reportSince(s: Session, mark: number): void {
  const lines = s.log.slice(mark).filter((l) => ['them', 'bad', 'lie', 'good', 'echo', 'hit'].includes(l.kind));
  if (lines.length) toast(lines.slice(0, 9).map((l) => `<div${l.kind === 'bad' || l.kind === 'lie' ? ' class="bad"' : ''}>${esc(l.text)}</div>`).join(''), 2600 + 350 * lines.length);
}
/** Send one action to the rules, then show what happened. */
function act(action: FightAction, slotOf: Slot | null): boolean {
  const s = ui.sess!;
  const before = snapshot(s);
  const phased0 = new Set(s.fight.enemies.filter((e) => e.phased).map((e) => e.key));
  let res: { state: Fight; events: Event[]; error?: string };
  if (ui.night) {
    const step = stepNight(ui.night, { t: 'fight', a: action });
    if (step.error) { toast(esc(step.error)); return false; }
    ui.night = step.state;
    res = { state: step.state.fight!, events: step.events };
  } else res = stepFight(s.fight, action);
  if (res.error) { toast(esc(res.error)); return false; }
  s.fight = res.state;
  const mark = record(res.events);
  // Dec 18: a boss just changed gear: stop the fight for a cut-in, so nobody misses it
  const turned = res.state.enemies.find((e) => e.phased && !phased0.has(e.key) && !e.gone);
  if (turned) {
    const def = ENEMIES[turned.def], p2 = def?.phase2;
    if (p2) window.setTimeout(() => playPhase(turned.name, p2.line, [...new Set(turned.cycle ?? [])].map((id) => turned.moves.find((m) => m.id === id)?.name ?? id), !!def.she, () => render()), settings.motion ? 700 : 0);
  }
  if (action.t === 'lighter') {
    litCard = CARDS[res.events.find((e) => e.t === 'burn')?.id ?? '']?.name ?? null; // it comes back after the fight (Dec 18)
    audio.sfx('lighter'); audio.sfx('burn', { at: 0.35 }); flyCard(slotOf, 'burn');
    // burn one, draw one: once the fire has the old card, a fresh one slides in from the envelope (held.ts, Dec 18)
    const drawn = res.events.flatMap((e) => (e.t === 'draw' ? e.cards : []));
    if (drawn.length) window.setTimeout(() => dealNew(drawn, settings.motion ? 900 : 0), 0);
    return true;
  }
  // the three reworked keepsakes (Dec 18) each show what they did
  if (action.t === 'watch' || action.t === 'hymnal' || action.t === 'notebook') {
    tickGain(action.t === 'watch' ? 'THE HIT MISSES' : action.t === 'hymnal' ? 'SUNG AGAIN, FREE' : 'DIRT ON HIM');
    if (action.t === 'watch' && settings.motion) { const e = res.state.enemies.find((x) => x.rewind); if (e) { const [x, y] = stampAt(res.state, e.key); stamp(x - 30, y - 66, 'MISSES', 'word grey'); } }
  }
  if (action.t === 'play') audio.sfx('slide', { rate: 0.95 + Math.random() * 0.1 });
  if (action.t === 'play') {
    const gone = res.state.habitsPlayed.some((c) => c.uid === action.uid) || res.state.burned.some((c) => c.uid === action.uid);
    flyCard(slotOf, gone ? 'gone' : 'discard');
  }
  if (settings.motion) animate(s, res.events, before, action.t === 'end' ? 'end' : 'play');
  else if (action.t === 'end') reportSince(s, mark);
  if (action.t === 'play') autoEnd(s);
  return true;
}

/** Round 3 playtest: the last card in the hand played and nothing left to do with it (DRAW ONE used or no Nerve for it):
 *  the turn ends by itself and the next hand comes in. */
function autoEnd(s: Session): void {
  window.setTimeout(() => {
    const f = s.fight;
    if (ui.sess !== s || ui.screen !== 'fight' || f.outcome || f.hand.length || ui.picking || ui.burning || ui.choice || ui.tut) return;
    if (!f.dug && f.nerve >= FIGHT.digNerve) return; // he can still strike a match for one more
    if (act({ t: 'end' }, null)) render();
  }, settings.motion ? 1100 : 300);
}

function clickCard(uid: number, mode?: 'cancel' | 'tear'): void {
  const s = ui.sess!, f = s.fight;
  const card = f.hand.find((c) => c.uid === uid);
  if (!card) return;
  const sl = grabSlot(uid);
  if (ui.burning) { ui.burning = false; heldBurn(); act({ t: 'lighter', uid }, sl); return; }
  if (ui.rayPick === 'pencil') { ui.rayPick = null; act({ t: 'keep', id: 'pencil', uid }, sl); return; }
  const both = ui.rayPick === 'pitch';
  if (both) { ui.rayPick = null; act({ t: 'play', uid, face: 'both', ...(targetOf(f) ? { target: targetOf(f)!.key } : {}) }, sl); return; }
  if (ui.picking) {
    const p = ui.picking;
    if (uid === p.uid) return;
    if (p.kind === 'dead' && worksIn(resolveInst(card).def, f.kind)) { toast('Pick a dark card: one that can not be played in this fight.'); return; }
    if (p.kind === 'sell') {
      // Sell out: the card you pick burns, and the Dirty card is played at once.
      const seller = f.hand.find((c) => c.uid === p.uid);
      if (!seller || !sellable(f, seller).includes(card)) { toast('It has to cost you something. Not a Wound, not a Doubt.'); return; }
      ui.picking = null;
      const t = targetOf(f);
      act({ t: 'play', uid: p.uid, picks: [uid], ...(t ? { target: t.key } : {}) }, grabSlot(p.uid));
      return;
    }
    if (p.picks.includes(uid)) p.picks = p.picks.filter((x) => x !== uid);
    else if (p.kind === 'dead') p.picks = [uid];
    else p.picks.push(uid);
    return;
  }
  const why = whyNot(f, card);
  if (why) { toast(esc(why)); return; }
  const r = resolveInst(card), target = targetOf(f);
  if (r.def.pick && f.hand.length > 1) { ui.picking = { uid, kind: r.def.pick, picks: [] }; return; }
  // An Evidence card that could either cancel the shown lie or tear down a told one: ask which.
  if (!mode && target) {
    const ev = r.fx.find((e) => e.k === 'evidence'), mem = r.fx.find((e) => e.k === 'memory');
    if (ev && ev.k === 'evidence') {
      const o = evidenceOptions(f, target, ev.tag), bonus = Number(ev.bonus);
      if (o.cancel && o.tear >= 0) { ui.choice = { uid, name: r.def.name, cancel: bonus ? `+${bonus} damage.` : '', tear: bonus ? `+${Math.floor(bonus / 2)} damage.` : '' }; ui.overlay = 'choice'; return; }
    } else if (mem && mem.k === 'memory' && shownLie(f, target)?.id === mem.lie && target.told.some((l) => l.id === mem.lie)) {
      ui.choice = { uid, name: r.def.name, cancel: 'Full damage.', tear: 'Half damage.' }; ui.overlay = 'choice'; return;
    }
  }
  act({ t: 'play', uid, ...(target ? { target: target.key } : {}), ...(mode ? { mode } : {}) }, sl);
}

function fullScreen(on: boolean): void {
  try {
    const p = on ? document.documentElement.requestFullscreen() : fullScreenOn() ? document.exitFullscreen() : null;
    p?.catch(() => toast('Full screen is not available here.', 2400));
  } catch { toast('Full screen is not available here.', 2400); }
}

function onClick(ev: MouseEvent): void {
  const from = ev.target as Element;
  if (justShown) { justShown = false; if (from.closest?.('[data-act="e-next"]')) return; } // that click only showed the line whole
  const el = from.closest?.('[data-act]') as HTMLElement | null;
  if (!el || !stage.contains(el)) {
    if (ui.line?.block && stage.contains(from)) { finishLine(); render(); } // click anywhere to skip
    return;
  }
  let actName = el.dataset.act!;
  const s = ui.sess, n = Number(el.dataset.n);

  hideToast(); // any click clears the last notice
  // A click while something is still playing out skips to the end of it first.
  if (ui.line) {
    const blocked = ui.line.block;
    finishLine();
    if (blocked) { render(); return; }
  }
  if (actName === 'veil') { if (from !== el) return; actName = 'close'; } // a click on the dark surround closes the pop-up

  switch (actName) {
    case 'board': boardClick(Number(el.dataset.h)); break;
    // NEW GAME: two case files on the desk (Ray Doyle's opens after Kessler's case is closed once).
    // A new player goes straight into Kessler's case; the other four case files only come out once one of his endings is reached (Dec 11).
    case 'start': if (othersOpen()) ui.overlay = 'select'; else { ui.dossier = 'kessler'; ui.overlay = 'dossier'; } break;
    // the SETTINGS notebook in the corner: during a night his pause notebook (settings and quit are in it), elsewhere the settings form
    case 'end-tab':
      if (el.classList.contains('locked')) { toast('SEALED. Close Kessler’s case first.', 2400); break; }
      ui.endTab = (['kessler', 'ray', 'nora', 'john', 'pruitt'] as const).find((h) => h === el.dataset.hero) ?? 'kessler'; ui.lift = null; break;
    case 'corner-set':
      if (ui.overlay === 'pause' || ui.overlay === 'panel') { ui.overlay = null; ui.pauseBack = false; }
      else if (ui.night && !ui.dawn && (ui.screen === 'night' || ui.screen === 'fight')) { ui.overlay = 'pause'; ui.pauseBack = false; }
      else { ui.overlay = 'panel'; ui.pauseBack = false; }
      break;
    // A folder opens to its hero's page (how they play differently, playtest round 3); START on it begins the night.
    case 'sel-hero': ui.dossier = heroOf(el.dataset.hero); ui.overlay = 'dossier'; break;
    case 'sel-files': ui.overlay = 'select'; break;
    case 'sel-go': ui.overlay = null; ui.hero = heroOf(el.dataset.hero); startNight(false); break;
    case 'sel-sealed': toast('SEALED. Close Kessler’s case first.', 2400); break;
    case 'continue': { const sl = el.dataset.slot; continueNight(sl === '1' || sl === '2' || sl === '3' ? Number(sl) as 1 | 2 | 3 : 'auto'); break; }
    case 'save-slot': {
      const sl = Number(el.dataset.slot) as 1 | 2 | 3;
      if (saveToSlot(sl)) toast(`Saved in FILE ${sl}.`, 2200); else toast('Nothing to save yet: step onto the night map first.', 2600);
      break;
    }
    case 'content-ok': ui.overlay = null; break;
    case 'nosave': render(); toast('There is no night to go back to yet. NEW NIGHT starts one.', 2600); return;
    case 'soon': render(); toast('Not in the game yet.', 2600); return;
    case 'title': toTitle(); break;
    case 'menu': dawnStop(); ui.screen = 'menu'; ui.sess = null; ui.night = null; ui.after = null; ui.overlay = null; ui.burning = false; ui.picking = null; break;
    // the night
    case 'n-walk': walkThen(el.dataset.lane!, false); break;
    case 'n-cab': walkThen(el.dataset.lane!, true); break;
    case 'n-wait': nightDo({ t: 'wait' }); break;
    case 'sp-turn': turnSpread(Number(el.dataset.d) || 0); break;
    case 'n-leave': if (ui.night?.mode.m === 'stop' && mustWatch(ui.night, ui.night.mode.s)) { toast('Watch it first.', 1600); break; } nightDo({ t: 'leave' }); break;
    case 'e-end': window.clearTimeout(endT); toTitle(); break;
    case 'e-next': endingNext(); break;
    case 'n-scene': {
      const pick = el.dataset.pick!;
      if (pick === 'arm' || pick === 'unarm') { ui.nui.armed = pick === 'arm'; break; } // Pruitt's SAY IT asks once more
      ui.nui.armed = false;
      if (el.dataset.ends && ui.nui.endArm !== pick) { ui.nui.endArm = pick; render(); break; } // an ending asks once more
      ui.nui.endArm = undefined;
      nightDo({ t: 'scene', pick });
      break;
    }
    // a random event's choices; the ones that point at a card open the deck first
    case 'ev-pick': {
      const ev = ui.night, i = Number(el.dataset.i);
      if (ev?.mode.m !== 'event') break;
      const c = eventChoices(ev, ev.mode)[i], why = c && eventBlocked(ev, c);
      if (why) toast(esc(`${why}.`), 2000);
      else if (c?.pick) ui.nui.ev = { i, uids: [] };
      else nightDo({ t: 'event', i });
      break;
    }
    case 'ev-card': {
      const ev = ui.nui.ev, uid = Number(el.dataset.uid), m = ui.night?.mode;
      if (!ev || m?.m !== 'event') break;
      const count = eventChoices(ui.night!, m)[ev.i]?.pick?.count ?? 1;
      ev.uids = ev.uids.includes(uid) ? ev.uids.filter((x) => x !== uid) : [...ev.uids, uid].slice(-count);
      break;
    }
    case 'ev-back': ui.nui.ev = undefined; break;
    case 'ev-go': if (ui.nui.ev) nightDo({ t: 'event', i: ui.nui.ev.i, uids: ui.nui.ev.uids }); break;
    case 'n-take': nightDo({ t: 'take', i: Number(el.dataset.i) }); break;
    case 'n-item': nightDo({ t: 'item', id: el.dataset.id! }); break;
    case 'n-endfight': nightDo({ t: 'endFight' }); break;
    case 'n-next': startNight(true); break;
    case 'n-test': ui.nui.test = !ui.nui.test; break;
    case 'n-seednew': startNight(false); toast(`A new night. Seed ${ui.night!.seed}.`); break;
    case 'n-replay': dawnStop(); replayNight(); toast('The same night again, from 10 pm.'); break;
    case 'n-set':
      if (el.dataset.what === 'guilt') settings.showGuilt = n === 1;
      else if (el.dataset.what === 'nerve' || el.dataset.what === 'draw') { settings[el.dataset.what] = n; nightDo({ t: 'dev', do: el.dataset.what, n }); }
      saveSettings();
      break;
    case 'n-dev': nightDo({ t: 'dev', do: el.dataset.do as never, ...(el.dataset.n ? { n } : {}), ...(el.dataset.kind ? { kind: el.dataset.kind as never } : {}) }); break;
    case 'n-pick': ui.nui.pick = (el.dataset.what || null) as never; ui.nui.trade = null; break;
    case 'n-trade': { const i = Number(el.dataset.i); ui.nui.trade = ui.nui.trade === i ? null : i; break; }
    case 'n-none': break;
    case 'n-stop': {
      const d = el.dataset;
      const ok = nightDo({ t: 'stop', do: d.do!, ...(d.i ? { i: Number(d.i) } : {}), ...(d.uid ? { uid: Number(d.uid) } : {}), ...(d.id ? { id: d.id } : {}), ...(d.trade ? { trade: d.trade } : {}) });
      if (ok) { ui.nui.pick = null; ui.nui.trade = null; }
      // the Flashback plays as a cut scene (cut.ts); the night goes on underneath once it's over
      // the waterfront at 3:15: the fight comes first, the cut scene of Crane after it (playtest Dec 13, round 2)
      if (ok && d.do === 'wait' && ui.night?.mode.m === 'stop' && ui.night.mode.s.who.includes('nobody')) nightDo({ t: 'stop', do: 'question', id: 'nobody' });
      if (ok && d.do === 'relive' && ui.night) { const n = ui.night; flashScene(n.run.hero ?? 'kessler', n.run.nerveBonus, [`[+1 NERVE]`, `[${NIGHT.flashbackMinutes} MIN]`], () => render()); }
      break;
    }
    case 'exhibit': nightDo({ t: 'relicPick', id: el.dataset.id! }); audio.sfx('pin'); break; // one of the three a boss left
    case 'f-watch': if (s) { const t = targetOf(s.fight); act({ t: 'watch', ...(t ? { target: t.key } : {}) }, null); } break;
    case 'f-hymn': if (s) act({ t: 'hymnal' }, null); break;
    case 'f-dirt': if (s) { const t = targetOf(s.fight); act({ t: 'notebook', ...(t ? { target: t.key } : {}) }, null); } break;
    case 'goal-fold': goalFold.open = !goalFold.open; break;
    case 'rule-fold': { const id = el.dataset.id ?? ''; goalFold.rules[id] = !goalFold.rules[id]; break; }
    case 'f-dig': act({ t: 'dig' }, null); break;
    case 'f-item': if (s && nightDo({ t: 'fightItem', id: el.dataset.id as 'bandage', ...(targetOf(s.fight) ? { target: targetOf(s.fight)!.key } : {}) })) toast(el.dataset.id === 'bandage' || el.dataset.id === 'aspirin' ? 'A Wound is gone.' : el.dataset.id === 'coffee' ? 'One more Nerve this turn.' : el.dataset.id === 'black-coffee' ? 'The room stops tilting.' : el.dataset.id === 'pint-of-rye' ? 'The room starts tilting.' : 'They scatter.'); break;
    case 'fight': beginFight(ui.seedText); break;
    case 'replay': if (s) beginFight(s.seed); break;
    case 'again': beginFight(null); break;
    // the test menu
    case 'dev-enc': dev.encounter = el.dataset.id!; break;
    case 'dev-late': dev.late = n === 1; break;
    case 'dev-loop': dev.loop = n; break;
    case 'dev-nob': dev.encounter = `nobody-${n}`; break;
    case 'dev-ambush': dev.ambush = n === 1; break;
    case 'dev-warned': dev.warned = n === 1; break;
    case 'dev-gossip': dev.gossip = n === 1; break;
    case 'dev-mem': dev.memories = n === 1; break;
    case 'dev-up': dev.addUp = n === 1; break;
    case 'dev-add': dev.deck.push({ id: el.dataset.id!, ...(dev.addUp && CARDS[el.dataset.id!]?.canUpgrade !== false ? { up: true } : {}) }); break;
    case 'dev-drop': { const i = dev.deck.map((c) => c.id).lastIndexOf(el.dataset.id!); if (i >= 0) dev.deck.splice(i, 1); break; }
    case 'dev-reset': dev.deck = kesslerDeck().map((id) => ({ id })); break;
    case 'dev-art': dev.deck = REWARD_POOL.filter((c) => cardView({ uid: 0, id: c.id }, null).art).map((c) => ({ id: c.id })).concat(kesslerDeck().map((id) => ({ id }))); break;
    // settings
    case 'set-nerve': settings.nerve = n; saveSettings(); break;
    case 'set-draw': settings.draw = n; saveSettings(); break;
    case 'set-guilt': settings.showGuilt = n === 1; saveSettings(); break;
    case 'set-motion': settings.motion = n === 1; saveSettings(); break;
    case 'set-music': settings.music = n === 1; saveSettings(); audio.setLevels(settings.music ? settings.form.music : 0, settings.sfx ? settings.form.sound : 0); break;
    case 'set-sfx': settings.sfx = n === 1; saveSettings(); audio.setLevels(settings.music ? settings.form.music : 0, settings.sfx ? settings.form.sound : 0); break;
    case 'set-tips': settings.tips = n === 1; if (n === 1) settings.seen = {}; saveSettings(); break;
    case 'set-full': fullScreen(n === 1); break;
    case 'help-tab': ui.helpTab = n; break;
    case 'tut-next': if (ui.tut && s && ++ui.tut.i >= tutSteps(s.fight, ui.tut.kind).length) ui.tut = null; break;
    case 'tut-skip': if (!s?.fight.cat) ui.tut = null; break;
    case 'tut-again':
      settings.tips = true; settings.seen = {}; ui.overlay = null;
      if (s && ui.screen === 'fight' && !s.fight.outcome) { settings.seen[tutKey(s.fight)] = true; ui.tut = { kind: s.fight.kind, i: 0 }; }
      saveSettings();
      if (!ui.tut) { render(); toast('The tutorial will show at the start of your next fight.', 2600); return; }
      break;
    case 'matches': render(); if (s) toast(`The matches are your Nerve: ${s.fight.nerve} left this turn. A card costs the number in its top corner.`, 2800); return;
    case 'rp-tail': if (el.dataset.id === 'let') tailOff(); else nightDo({ t: 'stop', do: 'tail', id: el.dataset.id }); break;
    case 'side-read': nightDo({ t: 'sideNote' }); break;
    case 'side-pin': if (nightDo({ t: 'sideNote', id: el.dataset.id })) ui.overlay = 'side-note' as never; break; // the pinned case shows next
    case 'call-answer': if (nightDo({ t: 'callAnswer', yes: el.dataset.yes === '1' })) ui.overlay = null; break;
    case 'carry': nightDo({ t: 'carry', id: el.dataset.id || null }); break;
    case 'phone-key': {
      // The office phone: four numbers and it rings through; the call's words go in the notebook and a notice.
      const k = el.dataset.k ?? '';
      if (k === '<') { ui.riddle = newRiddleUi(); break; }
      ui.riddle.input += k;
      if (ui.riddle.input.length < 4) break;
      const number = ui.riddle.input; ui.riddle = newRiddleUi();
      if (ui.night) { const st = stepNight(ui.night, { t: 'dial', number }); if (!st.error) nightDo({ t: 'dial', number }); ui.riddle.said = st.error ? (st.error === 'Nobody picks up' ? 'It rings and rings. Nobody picks up.' : 'Dead air. Whoever it was, they’re gone.') : (st.state.log[st.state.log.length - 1]?.text ?? ''); }
      break;
    }
    case 'jriddle-key': {
      // John's tank riddles: marks go in until the lock is full, then it's tried.
      const which = ui.overlay?.startsWith('jriddle-') ? ui.overlay.slice(8) as JohnRiddle : null, k = el.dataset.k ?? '';
      if (!which) break;
      if (k === '<') { ui.riddle = newRiddleUi(); break; }
      if (k !== 'pull') ui.riddle.input += k;
      const len = JOHN_RIDDLE_LEN[which] ?? 0;
      if (k !== 'pull' && ui.riddle.input.length < len) break;
      const answer = ui.riddle.input; ui.riddle = newRiddleUi();
      if (!nightDo({ t: 'johnRiddle', which, ...(answer ? { answer } : {}) })) toast(which === 'tally' ? 'Not that brick.' : which === 'brick' ? 'The letters don’t spell it.' : 'Not that year.', 2000);
      break;
    }
    case 'p-envelope': {
      const k = el.dataset.k === 'friend' ? 'friend' : 'deacon';
      if (!ui.night?.pruitt || ui.night.pruitt[k === 'friend' ? 'friendEnv' : 'deaconEnv']) break;
      nightDo({ t: 'envelope', which: k });
      break;
    }
    case 'priddle-key': {
      // Pruitt's attorney-room riddles: the book's three blank lines, a number for the glass and the transcript, the lining.
      const which = ui.overlay?.startsWith('priddle-') ? ui.overlay.slice(8) as PruittRiddle : null, k = el.dataset.k ?? '';
      if (!which) break;
      if (k === '<') { ui.riddle = newRiddleUi(); break; }
      if (k === 'shine') { ui.riddle.said = 'shine'; break; }
      let answer = '';
      if (which === 'book') {
        const picked = ui.riddle.input.split(',').filter(Boolean), l = k.slice(1);
        if (!l || picked.includes(l)) break;
        picked.push(l); ui.riddle.input = picked.join(',');
        if (picked.length < 3) break;
        answer = picked.map(Number).sort((a, b) => a - b).join(',');
      } else if (k !== 'pull') {
        ui.riddle.input += k;
        if (ui.riddle.input.length < (PRUITT_RIDDLE_LEN[which] ?? 0)) break;
        answer = ui.riddle.input;
      }
      const said = ui.riddle.said; ui.riddle = newRiddleUi(); if (said === 'shine') ui.riddle.said = said;
      if (!nightDo({ t: 'pruittRiddle', which, ...(answer ? { answer } : {}) })) toast(which === 'book' ? 'I came those Thursdays.' : which === 'glass' ? 'Backwards, it says something else.' : which === 'transcript' ? 'Not that page.' : 'Not yet.', 2000);
      break;
    }
    case 'nriddle-key': {
      // Nora's counting-room riddles: marks go in until the lock is full, then it's tried.
      const which = ui.overlay?.startsWith('nriddle-') ? ui.overlay.slice(8) as NoraRiddle : null, k = el.dataset.k ?? '';
      if (!which) break;
      if (k === '<') { ui.riddle = newRiddleUi(); break; }
      if (k !== 'pull') ui.riddle.input += k;
      const len = NORA_RIDDLE_LEN[which] ?? 0;
      if (k !== 'pull' && ui.riddle.input.length < len) break;
      const answer = ui.riddle.input; ui.riddle = newRiddleUi();
      if (!nightDo({ t: 'noraRiddle', which, ...(answer ? { answer } : {}) })) toast(which === 'hymns' ? 'The cash box stays shut.' : which === 'adder' ? 'The drawer doesn’t give.' : 'Not that page.', 2000);
      break;
    }
    case 'n-blotter': nightDo({ t: 'blotter' }); break;
    case 'n-mirror': {
      // Kessler's office mirror at high Guilt (Dec 19, room.ts): once a night the old self swaps a card in tonight's deck.
      const n = ui.night;
      if (!n || n.mirror || (n.run.hero ?? 'kessler') !== 'kessler' || guiltTier(n.run.guilt) < NIGHT.mirrorTier || !nightDo({ t: 'mirror' })) break;
      const sw = ui.night!.mirror!, html = document.documentElement;   // on <html>: #stage's classes are rewritten every draw
      if (settings.motion) { html.classList.remove('mirror-flash'); void html.offsetWidth; html.classList.add('mirror-flash'); window.setTimeout(() => html.classList.remove('mirror-flash'), 800); }
      // after this click's redraw (a night redraw clears notices), so it stays up
      window.setTimeout(() => toast(`<div class="f-mirror"><div class="shard"></div><div><p>“Give me that. You’re holding it wrong.”</p><p class="swap">He took ${esc(CARDS[sw.from]?.name ?? 'a card')} and left ${esc(CARDS[sw.to]?.name ?? 'a Dirty card')}, for tonight. It costs 0.</p></div></div>`, 5600), 0);
      break;
    }
    case 'rriddle-key': {
      // Ray's bedroom riddles: marks go in until the lock is full, then it's tried.
      const which = ui.overlay?.startsWith('rriddle-') ? ui.overlay.slice(8) as RayRiddle : null, k = el.dataset.k ?? '';
      if (!which) break;
      if (k === '<') { ui.riddle = newRiddleUi(); break; }
      if (k !== 'pull') ui.riddle.input += k;
      const len = RAY_RIDDLE_LEN[which] ?? 0;
      if (k !== 'pull' && ui.riddle.input.length < len) break;
      const answer = ui.riddle.input; ui.riddle = newRiddleUi();
      nightDo({ t: 'rayRiddle', which, ...(answer ? { answer } : {}) });
      break;
    }
    case 'riddle-key': case 'riddle-try': {
      const which = ui.overlay?.startsWith('riddle-') ? ui.overlay.slice(7) as Riddle : null;
      if (!which) break;
      const go = el.dataset.act === 'riddle-try' || riddleKey(which, ui.riddle, el.dataset.k ?? '') === 'try';
      if (!go) break;
      const answer = ui.riddle.input;
      ui.riddle = newRiddleUi();
      nightDo({ t: 'riddle', which, answer: answer || undefined });
      break;
    }
    case 'drawer-wheel': { const i = Number(el.dataset.i); ui.life.wheels[i] = ((ui.life.wheels[i] ?? 0) + Number(el.dataset.d) + 10) % 10; ui.life.said = ''; audio.sfx('pin', { rate: 1.6 }); break; }
    case 'drawer-try': { const ok = nightDo({ t: 'drawer', answer: ui.life.wheels.join('') }); ui.life.said = ok ? '' : DRAWER_TEXT.stuck; if (ok) audio.sfx('stamp'); break; }
    case 'drawer-take': { if (nightDo({ t: 'drawerTake', i: Number(el.dataset.i) })) audio.sfx('draw'); break; }
    case 'bench-pick': ui.life.pick = Number(el.dataset.i); ui.life.t0 = performance.now(); break;
    case 'bench-pull': {
      if (ui.life.pick === null || !ui.night) break;
      const v = benchVerdict(ui.life, performance.now()), i = ui.life.pick, name = cardName(ui.night.run.kept?.[i] ?? '');
      if (nightDo({ t: 'bench', i, ok: v === 0 })) { ui.life.said = v === 0 ? BENCH_TEXT.good(name) : v < 0 ? BENCH_TEXT.early : BENCH_TEXT.late; audio.sfx(v === 0 ? 'stamp' : 'string'); }
      ui.life.pick = null;
      break;
    }
    case 'cat-deal': { const id = el.dataset.id || null; if (nightDo({ t: 'catDeal', id })) { ui.overlay = null; toast(esc(id ? CAT_DOOR_TEXT.took : CAT_DOOR_TEXT.left), 2600); } break; }
    case 'pressure-pick': {
      // Pressure (Dec 19): picked before the first step of a new case, so the night is simply dealt again under it.
      const n = ui.night, l = Number(el.dataset.l);
      if (!n || n.run.loop !== 1 || n.row !== 0 || n.clock !== 0 || l > settings.pressure) break;
      ui.night = newNight({ ...newRun(n.run.hero), ...(l ? { pressure: l } : {}), ...(n.run.taught ? { taught: [...n.run.taught] } : {}) }, n.seed, n.settings);
      nightStart = { run: structuredClone(ui.night.run), seed: ui.night.seed };
      audio.sfx('pin'); keepNight();
      break;
    }
    case 'col': collectionAct(el.dataset.what!, el.dataset.v ?? ''); break; // the title's COLLECTION: a page, or one thing on it
    case 'open': if (el.dataset.what === 'collection') openCollection(); ui.riddle = newRiddleUi(); ui.life = newLifeUi(); ui.overlay = el.dataset.what!; ui.deckTab = 'all'; ui.pauseBack = false; ui.lift = null; ui.burning = false; ui.picking = null; break;
    case 'close': ui.overlay = null; ui.choice = null; ui.boonLeave = false; break;
    case 'target': ui.target = Number(el.dataset.key); break;
    case 'card': clickCard(Number(el.dataset.uid)); break;
    case 'flip': if (ui.sess) { act({ t: 'flip', uid: Number(el.dataset.uid) }, null); } break;
    case 'f-pruitt': act({ t: 'pruitt-keep', id: el.dataset.k as 'cigarette-case' | 'spectacles', ...(ui.target !== null ? { target: ui.target } : {}) } as FightAction, null); break;
    case 'f-john': act({ t: 'john-keep', id: el.dataset.k as 'old-flask' | 'peppermints' | 'handkerchief' } as FightAction, null); break;
    case 'f-nora': {
      const k = el.dataset.k as 'funeral-card' | 'rosary', t = s ? targetOf(s.fight) : undefined;
      act({ t: 'nora-keep', id: k, ...(t ? { target: t.key } : {}) } as FightAction, null);
      break;
    }
    case 'f-ray': {
      const k = el.dataset.k;
      if (k === 'whistle') act({ t: 'keep', id: 'whistle' }, null);
      else if (k === 'pencil' || k === 'pitch') ui.rayPick = ui.rayPick === k ? null : k;
      break;
    }
    case 'boon-card': if (ui.dawn?.boon?.picking && el.dataset.id) boonDone('remove', el.dataset.id); else if (ui.boonWait && ui.boonLeave && el.dataset.id) boonRoom('remove', el.dataset.id); break;
    case 'boon-room': { const b = el.dataset.b as Boon; if (b === 'remove') { ui.boonLeave = true; ui.overlay = 'boon' as never; } else boonRoom(b); break; }
    case 'dead-sel': { if (ui.dawn?.ph === 'keep') { const u = Number(el.dataset.uid); ui.dawn.keepSel = ui.dawn.keepSel === u ? undefined : u; audio.sfx('stamp'); } break; }
    case 'kept-sharpen': { if (ui.dawn?.ph === 'keep' && nightDo({ t: 'sharpenKept', i: Number(el.dataset.i) })) audio.sfx('stamp'); break; }
    case 'dead-keep': {
      // A card from a dead night: it comes round again in tomorrow's first reward.
      if (ui.dawn?.ph !== 'keep') break;
      if (nightDo({ t: 'keepDead', uid: el.dataset.uid ? Number(el.dataset.uid) : null })) dawnNext();
      break;
    }
    case 'choose': { const c = ui.choice; ui.overlay = null; ui.choice = null; if (c) clickCard(c.uid, el.dataset.pick as 'cancel' | 'tear'); break; }
    case 'pick-done': {
      const p = ui.picking; ui.picking = null;
      if (p && s) { const t = targetOf(s.fight); act({ t: 'play', uid: p.uid, picks: p.picks, ...(t ? { target: t.key } : {}) }, grabSlot(p.uid)); }
      break;
    }
    case 'pick-cancel': ui.picking = null; break;
    case 'lighter':
      if (!s) break;
      ui.picking = null;
      if (s.fight.usedKeepsakes.includes('lighter')) toast('The lighter is spent for this fight.');
      else if (!s.fight.hand.length) toast('No cards in your hand to burn.');
      else { ui.burning = !ui.burning; if (ui.burning) audio.sfx('lighter'); } // the lid flicks open and it lights
      break;
    case 'stance': if (s && el.dataset.s) act({ t: 'stance', s: el.dataset.s as Stance }, null); break;
    case 'reels': ui.reelsOpen = !ui.reelsOpen; break;   // the case board's film can (Dec 18)
    case 'reel': if (el.dataset.id) { ui.reelsOpen = false; watchReel(el.dataset.id); } break;
    case 'form-set': { // the settings rows added after the board (Dec 18): CLOCK TICK
      const k = el.dataset.k as keyof FormSet, v = Number(el.dataset.v);
      if (k in settings.form && Number.isInteger(v)) { settings.form[k] = v; if (k === 'tick') audio.setTick(v === 0); saveSettings(); }
      break;
    }
    case 'end': ui.burning = false; ui.picking = null; if (s) act({ t: 'end' }, null); break;
  }
  render();
}

// ------------------------------------------------------------ start up
export function startApp(): void {
  window.addEventListener('resize', fitStage);
  window.addEventListener('error', (e) => showError(e.error ?? e.message));
  try {
    loadSettings();
    settings.form.tsize = 0; setTextLevel(0); startTextFit(); // TEXT SIZE: no text under the floor (textfit.ts)
    audio.setLevels(settings.music ? settings.form.music : 0, settings.sfx ? settings.form.sound : 0);
    audio.setTick(settings.form.tick !== 1); // CLOCK TICK (Dec 18)
    // browsers keep sound off until the first click or key press
    for (const ev of ['pointerdown', 'keydown'] as const) window.addEventListener(ev, () => audio.unlock(), { capture: true });
    // a click while a line is typing shows it whole
    stage.addEventListener('pointerdown', () => { justShown = typing(); if (justShown) { finishAll(); nudge(); } }, { capture: true });
    // Enter moves the story on: the first press shows the line whole, the next goes to the next line
    window.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Enter' || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if ((ev.target as HTMLElement | null)?.closest?.('input, textarea, select')) return;
      if (storyOn()) ev.preventDefault(); else return;
      storyNext();
    });
    ui.seedText = /[?&]seed=(\d+)/.exec(window.location.search)?.[1] ?? '';
    stage.addEventListener('click', onClick);
    // the call's text scrolls (round 3): remember when you have scrolled up, so a redraw doesn't yank it back down
    stage.addEventListener('scroll', (ev) => {
      const v = ev.target as HTMLElement;
      if (!(v instanceof HTMLElement) || !v.matches('.scr-dawn .voice')) return;
      v.dataset.up = v.scrollTop + v.clientHeight < v.scrollHeight - 6 ? '1' : '';
    }, { capture: true, passive: true });
    // the counter's deck carousel turns with the wheel (playtest Dec 13)
    let wheelAt = 0;
    stage.addEventListener('wheel', (ev) => {
      if (!stage.querySelector('.scr-stops .sp-turn') || Math.abs(ev.deltaY) + Math.abs(ev.deltaX) < 4) return;
      ev.preventDefault();
      if (performance.now() - wheelAt < 90) return;
      wheelAt = performance.now();
      turnSpread((Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY) > 0 ? 1 : -1); render();
    }, { passive: false });
    // Ray's cards: a right-click on a card in the hand turns it over.
    stage.addEventListener('contextmenu', (ev) => {
      const slot = (ev.target as HTMLElement).closest<HTMLElement>('[data-act="card"]');
      const f = ui.sess?.fight;
      if (!slot || !f || f.hero !== 'ray') return;
      ev.preventDefault();
      act({ t: 'flip', uid: Number(slot.dataset.uid) }, null);
      render();
    });
    stage.addEventListener('input', (ev) => {
      const t = ev.target as HTMLInputElement;
      if (t?.id === 'seedbox') ui.seedText = t.value = t.value.replace(/[^0-9]/g, '');
    });
    stage.addEventListener('mousemove', titleDrift);
    stage.addEventListener('mouseleave', () => titleDrift(null));
    window.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      if (ui.overlay) { ui.overlay = null; ui.choice = null; }
      else if (ui.tut) { if (!ui.sess?.fight.cat) ui.tut = null; } // Kessler's coach can't be skipped
      else if (ui.picking || ui.burning) { ui.picking = null; ui.burning = false; }
      else if (ui.night && !ui.dawn && (ui.screen === 'night' || ui.screen === 'fight')) { ui.overlay = 'pause'; ui.pauseBack = false; } // his notebook
      else return;
      render();
    });
    // right-click puts the held lighter back on its thread
    stage.addEventListener('contextmenu', (ev) => { if (!ui.burning) return; ev.preventDefault(); ui.burning = false; render(); });
    document.addEventListener('fullscreenchange', () => { fitStage(); render(); });
    fitStage();
    installTips(stage);
    void import('./room').then((m) => m.installRoom(stage));   // speed: three.js loads after the title is up
    installLens(stage);
    watchCorner(stage);
    if (!settings.seen.content) { ui.overlay = 'content'; settings.seen.content = true; saveSettings(); } // the content note, once
    render();
  } catch (err) {
    showError(err);
  }
}
