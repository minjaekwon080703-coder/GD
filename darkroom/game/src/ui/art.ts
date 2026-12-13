// Which puppet move goes with what, and where things sit on the 1280 x 720 screen. No rules here.
import type { CardType, Enemy, FightKind, MoveKind } from '../engine/types';
import { RIGS, type BoardRig } from './rigs';
import { OWN_RIGS } from './rigs-own';
import { SET, type Rig } from './set';

export interface Anim { move: string; ms: number; land: number }

/** Kessler's puppet move for each type of card (land = when the blow lands, in ms). */
export const KESSLER: Record<CardType | 'dirty' | 'hurt', Anim> = {
  strike: { move: 'jab', ms: 810, land: 300 },
  'strike/pressure': { move: 'jab', ms: 810, land: 300 },
  dirty: { move: 'leanon', ms: 1560, land: 520 },
  pressure: { move: 'lean', ms: 2060, land: 700 },
  evidence: { move: 'match', ms: 1960, land: 900 },
  memory: { move: 'match', ms: 1960, land: 900 },
  calm: { move: 'keep', ms: 2460, land: 700 },
  habit: { move: 'keep', ms: 2460, land: 700 },
  echo: { move: '', ms: 500, land: 200 },
  wound: { move: 'jab', ms: 810, land: 300 },
  doubt: { move: '', ms: 300, land: 100 },
  objection: { move: 'keep', ms: 1200, land: 400 },
  hurt: { move: 'hit', ms: 960, land: 0 },
};

/** The dock heavy and Moreau come from the fight mockups (set.ts); the rest from the puppet boards (rigs.ts). */
const THUG = {
  moves: { swing: { move: 'o-swing', ms: 1160, land: 520 }, grab: { move: 'o-grab', ms: 1460, land: 700 }, other: { move: 'o-grab', ms: 1460, land: 700 } },
  hurt: { move: 'o-hit', ms: 960, land: 0 },
};
const MOREAU = {
  moves: { lie: { move: 'o-lie', ms: 1860, land: 900 }, stall: { move: 'o-stall', ms: 2260, land: 1100 }, other: { move: 'o-stall', ms: 2260, land: 900 } },
  hurt: { move: 'o-crack', ms: 1160, land: 0 },
};
const QUIET: Anim = { move: '', ms: 700, land: 350 };

/** Which of a board puppet's own moves plays for each of the enemy's moves ('' = he stands still). */
const BOARD_MOVE: Record<string, Record<string, string>> = {
  'hired-muscle': { shove: 'shove', 'wind-up': 'windup', swing: 'swing', 'bear-hug': 'bearhug', charge: 'shove' },
  pickpocket: { lift: 'lift', jab: 'jab', trip: 'trip', run: 'run' },
  'knife-man': { cut: 'cut', feint: 'feint', lunge: 'lunge', twist: 'twist' },
  // Dec 13: the 8 new enemies stand on the knife man's board, so they borrow his moves
  'washed-up-boxer': { jab: 'cut', 'one-two': 'lunge', clinch: 'twist', haymaker: 'lunge' },
  shutterbug: { flashbulb: 'feint', elbow: 'cut', snap: 'feint' },
  'card-sharp': { 'deal-you-in': 'feint', switchblade: 'cut', 'palm-a-card': 'twist' },
  'the-tail': { knife: 'lunge', 'melt-back': 'feint', follow: 'twist' },
  'vice-sergeant': { frisk: 'twist', nightstick: 'cut', 'book-you': 'feint' },
  cleaner: { wire: 'twist', hush: 'cut', 'cold-stare': 'feint' },
  torch: { spread: 'feint', 'gas-can': 'lunge', smoke: 'twist' },
  collector: { knuckles: 'cut', interest: 'lunge', collect: 'twist' },
  uniform: { nightstick: 'stick', grab: 'cuffs', 'call-it-in': 'backup' },
  'crooked-cop': { nightstick: 'stick', 'flash-the-badge': 'badge', 'call-backup': 'backup', cuffs: 'cuffs' },
  'corner-boy': { jab: 'jab', 'mouth-off': 'mouth', scatter: 'scatter' },
  'deacons-man': { sap: 'sap', 'hold-him': 'hold', message: 'message', 'work-him-over': 'workover' },
  bodyguard: { swing: 'sap', grab: 'hold' },
  vivian: { silence: 'silence', 'hard-look': 'hardlook', 'last-story': 'goodman', 'good-man': 'goodman', composes: 'compose' },
  moreau: { 'small-lie': 'lie', 'fake-alibi': 'lie', fuss: 'stall', lawyer: 'lawyer', 'burn-the-negatives': 'stall' },
  whitcomb: { 'smooth-lie': 'smooth', 'make-a-call': 'call', 'the-envelope': 'envelope', 'hurry-lawyer': 'hurry', 'late-edition': 'call' },
  'nobody-1': { 'home-all-night': 'home', 'clam-up': 'clam', bolt: 'bolt', 'bolt-fast': 'bolt', 'shout-for-help': 'shout' },
  'nobody-2': { 'home-all-night': 'home', 'clam-up': 'clam', bolt: 'bolt', 'bolt-fast': 'bolt', 'shout-for-help': 'shout' },
  'nobody-3': { 'home-all-night': 'home', 'clam-up': 'clam', bolt: 'bolt', 'bolt-fast': 'bolt', 'shout-for-help': 'shout' },
  'nobody-4': { 'home-all-night': 'home', 'clam-up': 'clam', bolt: 'bolt', 'bolt-fast': 'bolt', 'shout-for-help': 'shout' },
  'nobody-5': { 'home-all-night': 'home', 'clam-up': 'clam', bolt: 'bolt', 'bolt-fast': 'bolt', 'shout-for-help': 'shout' },
  deacon: { 'sermon-motive': 'sermon', 'sermon-means': 'sermon', 'sermon-opportunity': 'sermon', nod: 'nod', pour: 'pour', leverage: 'leverage' },
  choirboy: { jab: 'jab', hook: 'hookp', counter: 'counter', verse: 'verse' },
  coyle: { hook: 'hookp', grip: 'grip', rally: 'rally', haymaker: 'hay' },
  dockhand: { swing: 'swing' },
  // numbered moves (his remembered moves, his old self's denials and Dirty cards) are looked up as 'name-*'
  shaw: { stick: 'stick', grapple: 'grapple', charge: 'charge', 'mem-*': 'memory' },
  'old-self-denial': { 'deny-*': 'deny', 'lean-in': 'leanin' },
  'old-self-anger': { jab: 'jab', 'lean-on': 'leanon', rough: 'jab', 'dirty-*': 'leanon' },
};
/** A puppet with its own parts (rigs-own.ts) wins over the canvas board it was cut from. Dewey, the Uniform and the
 *  Bodyguard have their own puppets on the sailor's, the crooked cop's and the Deacon's man's joints. */
// Walt Kessler across the table (Ray's R-061): the old self's table puppet, but in plain grey, not the past's red
const WALT_BLOBS: [string, string][] = [['d4c56af497417a4151c070242ae05f97', '960d2b5efd60e308f2c26bd0c24de04a'], ['d7172c2b6fc2ee963282fddb4bd14a29', '98efa0101c3b6fcc355a6064d05ac524']];
const oldT = RIGS['old-self-t'];
const WALT: BoardRig | undefined = oldT && { ...oldT, who: oldT.who.map((h) => WALT_BLOBS.reduce((x, [a, b]) => x.split(a).join(b), h)) };
export const boardOf = (puppet: string): BoardRig | undefined => (puppet === 'walt-t' ? WALT : undefined) ?? OWN_RIGS[puppet] ?? RIGS[puppet];
const board = (e: Enemy): BoardRig | undefined => boardOf(e.puppet);
const boardAnim = (r: BoardRig, move: string): Anim => (move && r.moves[move] ? { move: `mv-${move}`, ms: r.moves[move]!, land: Math.round(r.moves[move]! * 0.45) } : QUIET);

export function oppAnim(e: Enemy, mv: { id: string; kind: MoveKind }): Anim {
  const r = board(e);
  if (r) return boardAnim(r, BOARD_MOVE[e.def]?.[mv.id] ?? BOARD_MOVE[e.def]?.[mv.id.replace(/-\d+$/, '-*')] ?? '');
  const m = (e.puppet === 'moreau' ? MOREAU.moves : THUG.moves) as Record<string, Anim>;
  if (mv.kind === 'run' || mv.kind === 'backup') return QUIET;
  return m[mv.kind] ?? m.other ?? QUIET;
}
export function oppHurt(e: Enemy): Anim {
  const r = board(e);
  if (r) return { ...boardAnim(r, 'hit'), land: 0 };
  return e.puppet === 'moreau' ? MOREAU.hurt : THUG.hurt;
}
/** The puppet's class and markup. A board with several characters (the corner boys) gives each enemy his own. */
export function rigOf(e: Enemy): { rig: string; opp: string } {
  const r = board(e);
  if (r) return { rig: r.rig, opp: r.who[e.key % r.who.length]! };
  return e.puppet === 'moreau' ? SET.felix_moreau : SET.dock_thug;
}
export const backOf = (kind: FightKind): Rig => (kind === 'interrogation' ? SET.felix_moreau : SET.dock_thug);

/** Where the scraps sit when there is one opponent (taken from the two fight mockups). */
export const SPOT = {
  street: { slip: [888, 44], name: [1090, 150, 150], strip: [1094, 202], notes: [1096, 236], stamp: [952, 212], bubble: [660, 150], time: [580, 144], lost: [584, 184], stat: 'GRIT' },
  // first person: the suspect sits mid-screen (the set is moved 300px left), his slip on the table edge to the left, lies hanging beside him
  interrogation: { slip: [300, 300], name: [820, 210, 190], strip: [824, 262], notes: [826, 296], stamp: [630, 200], bubble: [360, 120], time: [726, 20], lost: [724, 110], stat: 'COMPOSURE' },
} as const;

/** Where each opponent stands when there are several: how far to shift him and how big he is. */
export function slot(i: number, n: number): { dx: number; s: number } {
  if (n <= 1) return { dx: 0, s: 1 };
  const s = n === 2 ? 0.86 : n === 3 ? 0.74 : 0.66;
  const span = n === 2 ? 200 : n === 3 ? 330 : 420;
  return { dx: Math.round(-span * 0.48 + (span * i) / (n - 1)), s };
}
/** The opponents' feet, before any shift. */
export const FEET = { x: 965, y: 446 };
