// Which puppet move goes with what, and where things sit on the 1280 x 720 screen. No rules here.
import type { CardType, Enemy, FightKind, MoveKind } from '../engine/types';
import { isMove, MOVES } from './moves';
import { RIGS, type BoardRig } from './rigs';
import { OWN_RIGS } from './rigs-own';
import { SET, type Rig } from './set';

/** go: how much of the gap to the other man he crosses to land it (a board move; the moves in moves.ts carry their own). */
export interface Anim { move: string; ms: number; land: number; go?: number }
const own = (name: string): Anim => ({ move: name, ms: MOVES[name]!.ms + 60, land: MOVES[name]!.land });

/** Kessler's puppet move for each type of card (land = when the blow lands, in ms). */
export const KESSLER: Record<CardType | 'dirty' | 'hurt', Anim> = {
  strike: { move: 'jab', ms: 810, land: 300, go: 0.3 },
  'strike/pressure': { move: 'jab', ms: 810, land: 300, go: 0.3 },
  dirty: { move: 'leanon', ms: 1560, land: 520, go: 0.75 },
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

/** Kessler's key street cards, each told apart by its own move (Dec 22, the person: not every card, but certain ones).
 *  The second name is how it takes the man it lands on. Every other card keeps its type's move above. */
const KEY_CARDS: Record<string, [move: string, hurt?: string]> = {
  hook: ['k:hook', 'e:hit-spin'], 'body-shot': ['k:body', 'e:hit-fold'], uppercut: ['k:uppercut', 'e:hit-snap'], haymaker: ['k:haymaker', 'e:hit-fly'],
  'lights-out': ['k:haymaker', 'e:hit-fly'], grudge: ['k:haymaker', 'e:hit-fly'], 'one-two': ['k:onetwo'], combination: ['k:onetwo'],
  flurry: ['k:flurry'], 'pound-away': ['k:flurry'], 'bar-brawl': ['k:sweep', 'e:hit-spin'], 'clear-the-room': ['k:sweep', 'e:hit-spin'], 'last-round': ['k:sweep', 'e:hit-fly'],
  'boot-to-the-ribs': ['k:kick', 'e:hit-fold'], 'cheap-shot': ['k:headbutt', 'e:hit-snap'], 'broken-bottle': ['k:smash', 'e:hit-spin'], 'tire-iron': ['k:smash', 'e:hit-fly'],
  'chase-him-down': ['k:chase', 'e:hit-spin'], clinch: ['k:clinch', 'e:hit-fold'], 'slip-the-punch': ['k:slip'], brace: ['k:guard'], 'guard-up': ['k:guard'], 'corner-man': ['k:guard'], 'play-possum': ['k:possum'],
  'get-mean': ['k:mean'], 'brass-knuckles': ['k:mean'], 'killer-instinct': ['k:mean'],
};
/** The other four's signature cards, five or six each, picked to show off each one's build (Dec 23, the person). Ray's street sides
 *  are `<id>.s`; John's drunk text (`<id>.d`) moves like the sober one. */
const HERO_CARDS: Record<string, [move: string, hurt?: string]> = {
  // Ray, the two-step: on the street a badge side is only ever a flash of the badge (no damage), a street side is a blow
  'r-protect-and-serve': ['r:tin'], 'r-protect-and-serve.s': ['r:serve', 'e:hit-snap'], 'r-book-him': ['r:tin'], 'r-book-him.s': ['r:cuff', 'e:hit-fold'],
  'r-long-arm-of-the-law': ['r:tin'], 'r-long-arm-of-the-law.s': ['r:longarm', 'e:hit-snap'], 'r-switch-hitter': ['r:flip'], 'r-switch-hitter.s': ['r:switch', 'e:hit-spin'],
  'r-knockout': ['r:tin'], 'r-knockout.s': ['r:knockout', 'e:hit-fly'],
  // Nora, the slow debt
  'n-call-in-the-whole-debt': ['n:callin', 'e:hit-fold'], 'n-final-notice': ['n:notice'], 'n-hand-in-his-pocket': ['n:pocket'], 'n-handbag-swing': ['n:handbag', 'e:hit-spin'], 'n-judgement': ['n:judgement'], 'n-full-fathom-five': ['n:tide', 'e:hit-fly'],
  // John, all in
  'j-swig': ['j:swig'], 'j-last-orders': ['j:lastorders', 'e:hit-fly'], 'j-bleed-for-it': ['j:bleed', 'e:hit-snap'], 'j-lead-with-the-chin': ['j:chin'], 'j-throw-everything': ['j:everything', 'e:hit-snap'], 'j-last-man-standing': ['j:laststand', 'e:hit-fly'],
  // Pruitt, the survivor
  'p-the-defense-rests': ['p:rests', 'e:hit-fold'], 'p-closing-argument': ['p:closing', 'e:hit-fly'], 'p-gag-order': ['p:gag'], 'p-countersuit': ['p:countersuit'], 'p-rolled-newspaper': ['p:newspaper', 'e:hit-spin'], 'p-play-dead': ['p:dead'],
};
export const SIGNATURE: readonly string[] = Object.keys(HERO_CARDS);
const keyCard = (id: string): [move: string, hurt?: string] | undefined => KEY_CARDS[id] ?? HERO_CARDS[id.replace(/\.d$/, '')];
export const cardMove = (id: string): Anim | null => { const k = keyCard(id); return k ? own(k[0]) : null; };
export const cardHurt = (id: string): Anim | null => { const k = keyCard(id); return k?.[1] ? own(k[1]) : null; };
/** What the clock's answer looks like on him: Calm took it all, or it was a bad one (10 minutes or more). */
export const KESSLER_BLOCK: Anim = own('k:block');
export const KESSLER_STAGGER: Anim = own('k:stagger');

/** The dock heavy and Moreau come from the fight mockups (set.ts); the rest from the puppet boards (rigs.ts). */
const THUG = {
  moves: { swing: { move: 'o-swing', ms: 1160, land: 520, go: 0.9 }, grab: { move: 'o-grab', ms: 1460, land: 700, go: 1 }, other: { move: 'o-grab', ms: 1460, land: 700 } },
  hurt: { move: 'o-hit', ms: 960, land: 0 },
};
const MOREAU = {
  moves: { lie: { move: 'o-lie', ms: 1860, land: 900 }, stall: { move: 'o-stall', ms: 2260, land: 1100 }, other: { move: 'o-stall', ms: 2260, land: 900 } },
  hurt: { move: 'o-crack', ms: 1160, land: 0 },
};
const QUIET: Anim = { move: '', ms: 700, land: 350 };

const NOBODY = { 'home-all-night': 'home', 'clam-up': 'clam', bolt: 'bolt', 'bolt-fast': 'bolt', 'cold-water': 't:away', 'wrong-man': 't:no', 'small-reason': 't:shrink', 'the-knife': 't:knife', 'make-a-break': 't:up' };
/** Which of a board puppet's own moves plays for each of the enemy's moves ('' = he stands still).
 *  A name with a letter and a colon (e:jab) is one of the shared moves in moves.ts. */
const BOARD_MOVE: Record<string, Record<string, string>> = {
  'hired-muscle': { shove: 'shove', 'wind-up': 'windup', swing: 'swing', 'bear-hug': 'bearhug', charge: 'e:ram' },
  pickpocket: { lift: 'lift', jab: 'jab', trip: 'trip', run: 'run' },
  'dock-thug': { 'heavy-swing': 'e:haymaker', 'dirty-boot': 'e:boot', bottle: 'e:bottle' },
  shutterbug: { flashbulb: 'e:flashbulb', elbow: 'e:elbow', snap: 'e:snap' },
  'card-sharp': { 'deal-you-in': 'e:deal', switchblade: 'e:stab', 'palm-a-card': 'e:palm' },
  'the-tail': { knife: 'e:ambushknife', 'melt-back': 'e:melt', follow: 'e:loom' },
  'vice-sergeant': { frisk: 'e:frisk', nightstick: 'e:club', 'book-you': 'e:book' },
  cleaner: { wire: 'e:wire', hush: 'e:hush', 'cold-stare': 'e:stare' },
  torch: { spread: 'e:spread', 'gas-can': 'e:can', smoke: 'e:smoke' },
  collector: { knuckles: 'e:gut', interest: 'e:onetwo', collect: 'e:collect' },
  'washed-up-boxer': { jab: 'e:jab', 'one-two': 'e:onetwo', clinch: 'e:clinch', haymaker: 'e:haymaker' },
  doorman: { 'not-tonight': 'e:bar', 'by-the-collar': 'e:collar', 'fold-arms': 'e:fold-arms' },
  watchman: { snore: 'e:snore', 'comes-to': 'e:wakes', lamp: 'e:lamp', whistle: 'e:whistle', keys: 'e:keys' },
  'tall-man': { 'long-arm': 'e:longarm', 'lean-over': 'e:leanover', 'four-hands': 'e:fourhands' },
  'coat-half': { jab: 'e:jab', trip: 'e:trip' },
  temperance: { 'pours-out': 'e:pours', tract: 'e:tract', pledge: 'e:pledge' },
  'big-spender': { 'next-round': 'e:round', backslap: 'e:backslap', 'bear-hug': 'e:hug' },
  'bounty-man': { blackjack: 'e:sap', 'cuffs-on': 'e:cuffson', 'reads-poster': 'e:poster' },
  'bottle-man': { 'lobs-one': 'e:lob', 'breaks-one': 'e:glass', crate: 'e:crate' },
  'seen-twice': { 'left-one': 'e:blur', 'right-one': 'e:other', 'holds-still': 'e:still' },
  heckler: { 'throws-fruit': 'e:tomato', boo: 'e:boo', pokes: 'e:poke' },
  windmill: { 'six-swings': 'e:mill', puffs: 'e:puffed' },
  loudmouth: { 'big-one': 'e:bigone', 'tells-you': 'e:tells', 'both-hands': 'e:bothhands' },
  'process-server': { served: 'e:serve', briefcase: 'e:briefcase' },
  'old-client': { 'nine-years': 'e:nine', 'my-wife': 'e:promised', 'look-at-me': 'e:lookatme' },
  russo: { nightstick: 'e:stick', 'your-number': 'e:number', 'by-the-book': 'e:drill' },
  'bogus-cop': { 'flashes-tin': 'e:tin', 'drops-act': 'e:dropact' },
  'ia-man': { 'takes-a-note': 'e:notes', 'one-question': 'e:question', 'sit-down-son': 'e:sitson' },
  sergeant: { 'old-school': 'e:oldschool', 'watch-this': 'e:watchkid', 'big-stick': 'e:bigstick' },
  rookie: { 'first-week': 'e:firstweek' },
  palooka: { 'sets-feet': 'e:setsfeet', 'winds-way-up': 'e:wayback', 'lights-out': 'e:lightsout' },
  deadbeat: { 'next-week': 'e:nextweek', 'turns-pockets': 'e:pockets', 'loose-fists': 'e:bothfists' },
  'old-money': { 'silver-cane': 'e:owncane', 'my-lawyers': 'e:lawyers', 'do-you-know': 'e:whoiam' },
  'card-dealer': { 'deals-you-out': 'e:dealout', 'bottom-card': 'e:bottomcard' },
  'card-banker': { 'house-wins': 'e:rakes', 'covers-pot': 'e:pot' },
  'card-lookout': { shoulder: 'e:barge', 'door-check': 'e:doorcheck' },
  'rival-books': { 'your-column': 'e:column', 'carry-the-one': 'e:carry', 'calls-you-in': 'e:callsin' },
  'wet-coat': { 'cold-hands': 'e:coldhands', drips: 'e:drips', 'pulls-you-in': 'e:pullsin' },
  'dog-man': { chain: 'e:club', 'let-him-out': 'e:letgo', heel: 'e:heel' },
  dog: { bite: 'swing' },
  bookie: { 'odds-on': 'e:odds', 'cash-out': 'e:cashout' },
  bagman: { 'the-bag': 'e:bag', 'backs-off': 'e:backoff' },
  'powder-man': { 'light-it': 'e:lightit', crowbar: 'e:haymaker', boot: 'e:boot' },
  fence: { 'nice-piece': 'e:palm', cane: 'e:cane', haggle: 'e:haggle' },
  preacher: { 'good-book': 'e:goodbook', repent: 'e:repent', hymn: 'e:hymn' },
  'list-man': { 'remember-me': 'e:remember', 'three-years': 'e:years', shiv: 'e:stab' },
  'knife-man': { cut: 'cut', feint: 'feint', lunge: 'lunge', twist: 'twist' },
  uniform: { nightstick: 'stick', grab: 'cuffs', 'call-it-in': 'backup' },
  'crooked-cop': { nightstick: 'stick', 'flash-the-badge': 'badge', 'call-backup': 'backup', cuffs: 'cuffs' },
  'corner-boy': { jab: 'jab', 'mouth-off': 'mouth', scatter: 'scatter' },
  'deacons-man': { sap: 'sap', 'hold-him': 'hold', message: 'message', 'work-him-over': 'workover' },
  bodyguard: { swing: 'sap', grab: 'hold' },
  vivian: { silence: 'silence', 'hard-look': 'hardlook', 'last-story': 'goodman', 'good-man': 'goodman', composes: 'compose', 'widows-veil': 't:veil' },
  moreau: { 'small-lie': 'lie', 'fake-alibi': 't:swear', fuss: 'stall', lawyer: 'lawyer', 'burn-the-negatives': 't:burn', 'pop-the-flash': 't:flash', 'burn-it-all': 't:burn' },
  whitcomb: { 'smooth-lie': 'smooth', 'make-a-call': 'call', 'the-envelope': 'envelope', 'hurry-lawyer': 'hurry', 'late-edition': 't:swear', 'kill-the-story': 't:spike' },
  ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`nobody-${i}`, NOBODY])),
  deacon: { 'sermon-motive': 'sermon', 'sermon-means': 't:bless', 'sermon-opportunity': 'sermon', nod: 'nod', pour: 'pour', leverage: 'leverage', 'last-rites': 't:bless', 'collection-plate': 't:plate' },
  choirboy: { jab: 'jab', hook: 'hookp', counter: 'counter', verse: 'verse' },
  coyle: { hook: 'hookp', grip: 'grip', rally: 'rally', haymaker: 'hay', 'cargo-hook': 'e:cargo' },
  dockhand: { swing: 'swing' },
  // numbered moves (his remembered moves, his old self's denials and Dirty cards) are looked up as 'name-*'
  shaw: { stick: 'stick', grapple: 'grapple', charge: 'charge', 'mem-*': 'memory', 'by-the-book': 'e:badge' },
  'shaw-lesson': { stick: 'stick' },
  'shaw-beat': { stick: 'stick', grapple: 'grapple', charge: 'charge', 'call-it-in': 'e:whistle' },
  'old-self-denial': { 'deny-*': 'deny', 'lean-in': 'leanin' },
  'old-self-anger': { jab: 'k:onetwo', 'lean-on': 'leanon', rough: 'k:haymaker', 'dirty-*': 'leanon' },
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

/** How far he steps in for a board move: all the way for a blow or a grab, and not at all to talk, whistle or run. */
const STAY = ['wind-up', 'feint'];
const stepIn = (mv: { id: string; kind: MoveKind }): number => (STAY.includes(mv.id) ? 0 : mv.kind === 'swing' ? 0.95 : mv.kind === 'grab' || mv.id === 'lift' ? 1.05 : 0);
export function oppAnim(e: Enemy, mv: { id: string; kind: MoveKind }): Anim {
  const r = board(e), name = BOARD_MOVE[e.def]?.[mv.id] ?? BOARD_MOVE[e.def]?.[mv.id.replace(/-\d+$/, '-*')] ?? '';
  if (isMove(name)) return own(name);
  if (r) return { ...boardAnim(r, name), go: stepIn(mv) };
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

/** The small things each of them does while he waits (moves.ts): a boxer bounces, a gambler fixes his cuffs, a suspect eyes the door. */
const HABITS: Record<string, string[]> = {
  temperance: ['e:fidget-look', 'e:fidget-cuffs'], 'big-spender': ['e:fidget-roll', 'e:fidget-sway'], 'bounty-man': ['e:fidget-look', 'e:fidget-step'], 'bottle-man': ['e:fidget-sway', 'e:fidget-roll'], 'seen-twice': ['e:fidget-sway'],
  heckler: ['e:fidget-bounce', 'e:fidget-look'], windmill: ['e:fidget-bounce', 'e:fidget-roll'], loudmouth: ['e:fidget-look', 'e:fidget-roll'], 'process-server': ['e:fidget-look', 'e:fidget-cuffs'], 'old-client': ['e:fidget-doze', 'e:fidget-sway'],
  russo: ['e:fidget-look', 'e:fidget-cuffs'], 'bogus-cop': ['e:fidget-look', 'e:fidget-roll'], 'ia-man': ['e:fidget-look', 'e:fidget-step'], sergeant: ['e:fidget-roll', 'e:fidget-look'], rookie: ['e:fidget-bounce', 'e:fidget-look'], palooka: ['e:fidget-doze', 'e:fidget-sway'],
  deadbeat: ['e:fidget-look', 'e:fidget-sway'], 'old-money': ['e:fidget-cuffs', 'e:fidget-look'], 'card-dealer': ['e:fidget-cuffs', 'e:fidget-roll'], 'card-banker': ['e:fidget-roll', 'e:fidget-look'], 'card-lookout': ['e:fidget-look', 'e:fidget-step'], 'rival-books': ['e:fidget-cuffs', 'e:fidget-look'], 'wet-coat': ['e:fidget-sway'],
  watchman: ['e:fidget-doze'], 'tall-man': ['e:fidget-sway'], dog: ['e:fidget-sniff'], bookie: ['e:fidget-look', 'e:fidget-cuffs'], bagman: ['e:fidget-look', 'e:fidget-step'], fence: ['e:fidget-look', 'e:fidget-cuffs'], doorman: ['e:fidget-cuffs', 'e:fidget-roll'],
  'washed-up-boxer': ['e:fidget-bounce', 'e:fidget-bounce', 'e:fidget-roll'], choirboy: ['e:fidget-bounce', 'e:fidget-roll'], 'card-sharp': ['e:fidget-cuffs', 'e:fidget-look'], collector: ['e:fidget-cuffs', 'e:fidget-roll'],
  cleaner: ['e:fidget-cuffs', 'e:fidget-look'], 'the-tail': ['e:fidget-look', 'e:fidget-step'], pickpocket: ['e:fidget-look', 'e:fidget-step'], shutterbug: ['e:fidget-look', 'e:fidget-step'], torch: ['e:fidget-look', 'e:fidget-roll'],
  moreau: ['t:fidget-shift', 't:fidget-door', 't:fidget-drum'], vivian: ['t:fidget-door', 't:fidget-lean'], whitcomb: ['t:fidget-lean', 't:fidget-drum'], deacon: ['t:fidget-lean', 't:fidget-drum'],
  'old-self-denial': [], 'old-self-anger': ['k:fidget-roll'],
};
export const habitsOf = (e: Enemy, kind: FightKind): string[] => HABITS[e.def]
  ?? (kind === 'street' ? ['e:fidget-roll', 'e:fidget-look', 'e:fidget-step'] : e.def.startsWith('nobody-') ? ['t:fidget-door', 't:fidget-shift', 't:fidget-drum'] : []);
export const KESSLER_HABITS = ['k:fidget-hat', 'k:fidget-roll', 'k:fidget-watch'];
