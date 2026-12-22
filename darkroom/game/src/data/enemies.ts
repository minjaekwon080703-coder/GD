// Every opponent in Prototype 1, as data: Grit or Composure, moves, and how each one
// changes after 1:00 am and from loops 3 and 5 (Gameplay.md, Street enemy move lists).

import type { Move, Tag, Trait } from '../engine/types';
import { FACES } from './faces';
import { FIGHT } from './tuning';

/** When a move or rule applies. Empty means always. */
export interface When { late?: boolean; loop?: number; untilLate?: boolean; untilLoop?: number }
export interface MoveRow extends Move { when?: When }

export interface EnemyDef {
  id: string;
  name: string;
  pool: 'grit' | 'composure';
  /** [before 1:00, after 1:00]. Loop 1 numbers. */
  hp: [number, number];
  moves: MoveRow[];
  /** A fixed order, as [move id, when it is part of the cycle]. Missing means he picks by odds. */
  cycle?: [string, When?][];
  traits?: [Trait, When][];
  usualTag?: Tag;
  crackAt?: number;
  /** The lie a warned suspect opens with already told. */
  openingLie?: string;
  /** A lawyer is already on the way: he walks out after this many turns, as [turns, when]. */
  lawyerAfter?: [number, When?][];
  /** A boss (Dec 17): once a fight, after a big turn (FIGHT.steadyAt damage in one turn) he steadies and takes half damage for the rest of that turn. */
  steady?: boolean;
  /** No +10% a loop (Shaw keeps his own scaling; the final boss doesn't scale by loop). */
  noLoop?: boolean;
  /** Dec 18 (the person: suspects and bosses with unique moves and high difficulty): at half Grit or Composure the
   *  boss changes gear once: the rest of the fight runs on this cycle, and the line is shown. */
  phase2?: { cycle: [string, When?][]; line: string };
  /** She, not he (Vivian), for the lines the fight writes about her. */
  she?: boolean;
  puppet: 'dock-heavy' | 'coyle' | 'dockhand' | 'shaw' | 'old-self' | 'old-self-t' | 'walt-t' | 'moreau' | 'moreau-t' | 'placeholder' | 'muscle' | 'pick' | 'knife' | 'cop' | 'boys' | 'men' | 'choir' | 'vivian' | 'whitcomb' | 'deacon' | 'nob1' | 'nob2' | 'nob3' | 'nob4' | 'nob5' | 'dewey' | 'uniform' | 'guard' | 'boxer' | 'shutter' | 'sharp' | 'tail' | 'vice' | 'cleaner' | 'torch' | 'collector' | 'doorman' | 'watchman' | 'tallman' | 'coathalf' | 'dogman' | 'dog' | 'bookie' | 'bagman' | 'powder' | 'fence' | 'preacher' | 'listman' | 'temperance' | 'spender' | 'bounty' | 'bottles' | 'twice' | 'heckler' | 'windmill' | 'loudmouth' | 'server' | 'russo' | 'bogus' | 'iaman' | 'sergeant' | 'rookie' | 'palooka' | 'deadbeat' | 'oldmoney' | 'dealer' | 'banker' | 'lookout' | 'rivalbook' | 'wetcoat' | 'client';
}

export interface EncounterDef {
  id: string;
  name: string;
  kind: 'street' | 'interrogation';
  enemies: string[];
  /** Each one's share of his usual Grit, in order (the pairs, Dec 22). */
  scale?: number[];
  /** The Deacon's table: street cards hit the bodyguards, interrogation cards hit him. */
  table?: boolean;
  /** Extra enemies that walk in later: [turn, enemy id, when]. */
  reinforce?: [number, string, When][];
  /** Beating the first opponent ends the fight; the rest scatter. */
  boss?: boolean;
  /** Another one every n turns, never more than cap standing: [n, enemy id, cap]. */
  every?: [number, string, number];
  /** Fight type: 'timed' = win in `turns` or the target gets away; 'witness' = keep the witness standing (name, minutes). Ambush comes from the walk. */
  type?: 'timed' | 'witness' | 'ambush';
  turns?: number;
  witness?: [string, number];
}

const hit = (n: number, o: Partial<Extract<Move['fx'][number], { k: 'hit' }>> = {}): Move['fx'][number] => ({ k: 'hit', n, ...o });
const L = FIGHT.lateJoinOdds;

/** The random nobody (Gameplay.md, The random nobody): one move list, five faces. Each game picks one of them. */
const NOBODY_MOVES: MoveRow[] = [
  { id: 'home-all-night', name: 'I was home all night', kind: 'lie', odds: 40, lie: { id: 'home-all-night', tag: 'opportunity', block: 6, perGuard: 4 }, fx: [], text: 'An Opportunity lie. Once told, it blocks the next 6 damage, and 4 more while the dock thug stands' },
  { id: 'clam-up', name: 'Clam up', kind: 'stall', odds: 30, fx: [{ k: 'stall', n: 5 }], text: 'A Stall: 5 minutes' },
  { id: 'bolt', name: 'Bolt', kind: 'other', odds: 30, when: { untilLoop: 5 }, fx: [{ k: 'bolt', turns: 2 }], text: 'He gets away in 2 turns unless you break him first' },
  { id: 'bolt-fast', name: 'Bolt', kind: 'other', odds: 30, when: { loop: 5 }, fx: [{ k: 'bolt', turns: 1 }], text: 'He knows the way out: he gets away next turn unless you break him first' },
  // 'Shout for help' (a dock thug running into an interrogation) was cut in the round 3 playtest: a killer calling backup across the table read wrong.
  // Dec 18 (the person: the nobody is a boss too): the cold water, the wrong man, and the knife he still has on him.
  { id: 'cold-water', name: 'Stares at the water', kind: 'stall', fx: [{ k: 'stall', n: 7 }], text: 'A Stall: 7 minutes' },
  { id: 'wrong-man', name: 'You\u2019ve got the wrong man', kind: 'lie', lie: { id: 'wrong-man', tag: 'motive', block: 10 }, fx: [], text: 'A Motive lie. Once told, it blocks the next 10 damage' },
  { id: 'small-reason', name: 'It wasn\u2019t about him', kind: 'other', fx: [{ k: 'give', card: 'regret', to: 'hand', fades: true }, { k: 'heal', n: 6 }], text: 'A Deep wound in your hand for this fight, and he gets back 6 Composure' },
  { id: 'the-knife', name: 'The knife', kind: 'swing', fx: [hit(9, { wound: true })], text: '9 minutes and a Wound' },
  { id: 'make-a-break', name: 'Make a break for it', kind: 'other', fx: [{ k: 'bolt', turns: 4 }], text: 'He goes for the end of the pier: gone in 4 turns unless you break him first' },
];
const nobody = (n: 1 | 2 | 3 | 4 | 5, name: string): EnemyDef => ({
  // Dec 18: a boss now (was Composure 24, picking by odds): a fixed cycle you can read, and at half he turns dangerous.
  id: `nobody-${n}`, name, pool: 'composure', hp: [52, 52], puppet: `nob${n}`, usualTag: 'opportunity', openingLie: 'home-all-night', moves: NOBODY_MOVES, steady: true,
  cycle: [['home-all-night'], ['cold-water'], ['wrong-man'], ['small-reason']],
  phase2: { cycle: [['the-knife'], ['make-a-break'], ['wrong-man'], ['the-knife'], ['clam-up']], line: 'His hand goes inside his coat. It comes out with a knife.' },
});
export const NOBODIES = ['nobody-1', 'nobody-2', 'nobody-3', 'nobody-4', 'nobody-5'] as const;

export const ENEMIES: Readonly<Record<string, EnemyDef>> = {
  'dock-thug': {
    id: 'dock-thug', name: 'Dock thug', pool: 'grit', hp: [40, 55], puppet: 'dock-heavy',
    moves: [
      { id: 'swing', name: 'Swing', kind: 'swing', odds: 50, fx: [hit(6)], text: '6 minutes' },
      { id: 'heavy-swing', name: 'Heavy swing', kind: 'swing', odds: 20, fx: [hit(11, { wound: true })], text: '11 minutes and a Wound' },
      { id: 'grab', name: 'Grab', kind: 'grab', odds: 30, fx: [{ k: 'lock', n: 1 }], text: "One card in your next hand can't be played" },
      { id: 'dirty-boot', name: 'Dirty boot', kind: 'swing', odds: L, when: { late: true }, fx: [hit(5, { noCalm: true })], text: "5 minutes that Calm can't stop" },
      { id: 'bottle', name: 'Bottle', kind: 'swing', odds: 15, when: { loop: 3 }, fx: [hit(8, { wound: true })], text: '8 minutes and a Wound' },
    ],
    traits: [['knowsYourHook', { loop: 5 }]],
  },
  'hired-muscle': {
    id: 'hired-muscle', name: 'Hired muscle', pool: 'grit', hp: [60, 85], puppet: 'muscle',
    moves: [
      { id: 'shove', name: 'Shove', kind: 'swing', fx: [hit(4), { k: 'discardNext', n: 1 }], text: '4 minutes; discard one random card from your next hand' },
      { id: 'wind-up', name: 'Wind up', kind: 'other', fx: [{ k: 'windup' }], text: 'Nothing now; his next Swing hits double' },
      { id: 'swing', name: 'Swing', kind: 'swing', fx: [hit(9)], text: '9 minutes (18 and a Wound after a Wind up)' },
      { id: 'bear-hug', name: 'Bear hug', kind: 'grab', fx: [{ k: 'lock', n: 2 }], text: "Two cards in your next hand can't be played" },
      { id: 'charge', name: 'Charge', kind: 'swing', fx: [hit(14, { halfCalm: true })], text: '14 minutes; Calm stops only half' },
    ],
    cycle: [['shove'], ['wind-up'], ['swing'], ['bear-hug', { late: true }], ['charge', { loop: 5 }]],
    traits: [['shrugItOff', { loop: 3 }]],
  },
  pickpocket: {
    id: 'pickpocket', name: 'Pickpocket', pool: 'grit', hp: [22, 32], puppet: 'pick',
    moves: [
      { id: 'lift', name: 'Lift', kind: 'other', when: { untilLoop: 3 }, fx: [{ k: 'lift', n: 5 }], text: 'Takes $5 of your cash (or all you have if less)' },
      { id: 'lift', name: 'Lift', kind: 'other', when: { loop: 3 }, fx: [{ k: 'lift', n: 8 }], text: 'Takes $8 of your cash (or all you have if less)' },
      { id: 'jab', name: 'Jab', kind: 'swing', fx: [hit(4)], text: '4 minutes' },
      { id: 'trip', name: 'Trip', kind: 'swing', fx: [hit(3), { k: 'lock', n: 1 }], text: "3 minutes, and one card in your next hand can't be played" },
      { id: 'run', name: 'Run', kind: 'run', fx: [{ k: 'run' }], text: 'Gets away at the end of the turn with your cash and the reward' },
    ],
    // After 1:00 Trip replaces Jab; from loop 5 he skips the middle move altogether.
    cycle: [['lift'], ['jab', { untilLate: true, untilLoop: 5 }], ['trip', { late: true, untilLoop: 5 }], ['run']],
  },
  'knife-man': {
    id: 'knife-man', name: 'Knife man', pool: 'grit', hp: [30, 44], puppet: 'knife',
    moves: [
      { id: 'cut', name: 'Cut', kind: 'swing', odds: 40, when: { untilLoop: 3 }, fx: [hit(4, { woundIfHurt: true })], text: "4 minutes, plus a Wound if Calm didn't stop all of it" },
      { id: 'cut', name: 'Cut', kind: 'swing', odds: 40, when: { loop: 3 }, fx: [hit(4, { woundIfHurt: true, perWound: 2 })], text: "4 minutes, +2 for each Wound in your deck, plus a Wound if Calm didn't stop all of it" },
      { id: 'feint', name: 'Feint', kind: 'other', odds: 30, fx: [{ k: 'feint' }], text: 'Nothing now; his next Cut ignores Calm' },
      { id: 'lunge', name: 'Lunge', kind: 'swing', odds: 30, fx: [hit(10)], text: '10 minutes' },
      { id: 'twist', name: 'Twist', kind: 'swing', odds: L, when: { late: true }, fx: [hit(6, { perWound: 2 })], text: '6 minutes, +2 for each Wound in your deck' },
    ],
    traits: [['bleed', { loop: 5 }]],
  },
  'crooked-cop': {
    id: 'crooked-cop', name: 'Crooked cop', pool: 'grit', hp: [45, 65], puppet: 'cop',
    moves: [
      { id: 'nightstick', name: 'Nightstick', kind: 'swing', odds: 40, fx: [hit(7)], text: '7 minutes' },
      { id: 'flash-the-badge', name: 'Flash the badge', kind: 'other', odds: 30, when: { untilLoop: 3 }, fx: [{ k: 'heat', n: 1 }], text: '+1 Heat unless you beat him this turn' },
      { id: 'flash-the-badge', name: 'Flash the badge', kind: 'other', odds: 30, when: { loop: 3 }, fx: [{ k: 'heat', n: 2 }], text: '+2 Heat unless you beat him this turn' },
      { id: 'call-backup', name: 'Call backup', kind: 'backup', odds: 30, max: 1, when: { untilLoop: 5 }, fx: [{ k: 'backup', enemy: 'dock-thug' }], text: 'A dock thug joins' },
      { id: 'call-backup', name: 'Call backup', kind: 'backup', odds: 30, max: 2, when: { loop: 5 }, fx: [{ k: 'backup', enemy: 'dock-thug' }], text: 'A dock thug joins' },
      { id: 'cuffs', name: 'Cuffs', kind: 'grab', odds: L, when: { late: true }, fx: [{ k: 'lock', n: 2 }], text: "Two cards in your next hand can't be played" },
    ],
  },
  'corner-boy': {
    id: 'corner-boy', name: 'Corner boy', pool: 'grit', hp: [14, 20], puppet: 'boys',
    moves: [
      { id: 'jab', name: 'Jab', kind: 'swing', odds: 60, fx: [hit(3)], text: '3 minutes' },
      { id: 'mouth-off', name: 'Mouth off', kind: 'other', odds: 25, when: { untilLoop: 5 }, fx: [{ k: 'mouthOff' }], text: "Next turn, every corner boy's Jab costs 2 more minutes" },
      { id: 'mouth-off', name: 'Mouth off', kind: 'other', odds: 25, when: { loop: 5 }, fx: [{ k: 'mouthOff', lock: 1 }], text: "Next turn, every corner boy's Jab costs 2 more minutes, and one card in your next hand can't be played" },
      { id: 'scatter', name: 'Scatter', kind: 'run', odds: 15, onlyWhenAlone: true, fx: [{ k: 'run' }], text: 'He Runs: gone next turn, with the reward' },
    ],
    traits: [['gangUp', { late: true }]],
  },
  // John Doe's catch fights (Script - John Doe, The uniforms in a catch fight): two uniforms with his description.
  uniform: {
    id: 'uniform', name: 'Uniform', pool: 'grit', hp: [22, 30], puppet: 'uniform',
    moves: [
      { id: 'nightstick', name: 'Nightstick', kind: 'swing', odds: 45, fx: [hit(5)], text: '5 minutes' },
      { id: 'grab', name: 'Grab', kind: 'grab', odds: 35, fx: [{ k: 'lock', n: 1 }], text: "One card in your next hand can't be played" },
      { id: 'call-it-in', name: 'Call it in', kind: 'other', odds: 20, max: 1, fx: [{ k: 'heat', n: 1 }], text: '+1 Heat' },
    ],
  },
  'deacons-man': {
    id: 'deacons-man', name: "The Deacon's man", pool: 'grit', hp: [35, 50], puppet: 'men',
    moves: [
      { id: 'sap', name: 'Sap', kind: 'swing', odds: 45, fx: [hit(8)], text: '8 minutes' },
      { id: 'hold-him', name: 'Hold him', kind: 'grab', odds: 35, when: { untilLoop: 3 }, fx: [{ k: 'lock', n: 2 }], text: "Two cards in your next hand can't be played" },
      { id: 'hold-him', name: 'Hold him', kind: 'grab', odds: 35, when: { loop: 3 }, fx: [{ k: 'lock', n: 2 }, { k: 'wound' }], text: "Two cards in your next hand can't be played, and a Wound" },
      { id: 'message', name: 'Message from the Deacon', kind: 'other', odds: 20, when: { untilLoop: 5 }, fx: [{ k: 'heat', n: 1 }, { k: 'wound' }], text: '+1 Heat and a Wound' },
      { id: 'message', name: 'Message from the Deacon', kind: 'other', odds: 20, when: { loop: 5 }, fx: [{ k: 'heat', n: 2 }, { k: 'wound' }], text: '+2 Heat and a Wound' },
      { id: 'work-him-over', name: 'Work him over', kind: 'swing', odds: L, when: { late: true }, fx: [hit(5, { times: 2 })], text: '5 minutes, twice' },
    ],
  },
  moreau: {
    // Dec 18 (boss pass): Composure 52 (was 36), a cycle you can read, and from loop 2 a second gear at half.
    id: 'moreau', name: 'Felix Moreau', pool: 'composure', hp: [52, 52], puppet: 'moreau-t', usualTag: 'means', crackAt: 3, openingLie: 'small-lie', steady: true,
    traits: [['toldBefore', { loop: 5 }]],
    cycle: [['small-lie'], ['fuss'], ['pop-the-flash'], ['fake-alibi'], ['burn-the-negatives', { loop: 3 }]],
    phase2: { cycle: [['lawyer', { loop: 2 }], ['fake-alibi', { loop: 2 }], ['pop-the-flash', { loop: 2 }], ['burn-it-all', { loop: 2 }], ['fake-alibi', { loop: 2 }], ['fuss', { loop: 2 }]],
      line: 'He stops fussing with the trays. "I\u2019d like my lawyer now, please."' },
    moves: [
      { id: 'pop-the-flash', name: 'Pop the flash', kind: 'other', fx: [{ k: 'flash', n: 1 }], text: 'A flashbulb in your eyes: your next hand is 1 card short' },
      { id: 'burn-it-all', name: 'Burn it all', kind: 'stall', fx: [{ k: 'stall', n: 8 }, { k: 'evidenceTax', n: 1 }], text: 'A Stall: 8 minutes, and Evidence cards cost 1 more next turn' },
      { id: 'small-lie', name: 'Small lie', kind: 'lie', odds: 45, lie: { id: 'small-lie', tag: 'means', block: 4 }, fx: [], text: 'A Means lie. Once told, it blocks the next 4 damage' },
      { id: 'fake-alibi', name: 'Fake alibi', kind: 'lie', odds: 20, lie: { id: 'fake-alibi', tag: 'means', block: 8 }, fx: [], text: 'A Means lie. Once told, it blocks the next 8 damage' },
      { id: 'fuss', name: 'Fuss with the trays', kind: 'stall', odds: 20, fx: [{ k: 'stall', n: 6 }], text: 'A Stall: 6 minutes' },
      { id: 'lawyer', name: 'Ask for a lawyer', kind: 'other', odds: 15, max: 1, fx: [{ k: 'lawyer', turns: 5 }], text: 'He walks out in 5 turns unless you break him first' },
      { id: 'burn-the-negatives', name: 'Burn the negatives', kind: 'stall', odds: 15, when: { loop: 3 }, fx: [{ k: 'stall', n: 8 }, { k: 'evidenceTax', n: 1 }], text: 'A Stall: 8 minutes, and Evidence cards cost 1 more next turn' },
    ],
  },
  // ---- Ray Doyle's face-to-face with Kessler (Script - Ray Doyle, section 5; numbers DRAFT) ----
  // Five fixed lies, each caught by one of Ray's trail cards. Turn it round raises Word; he bolts on his 8th move (sim: 0 trail ~20% win, 3 ~63%, 7 ~95%).
  'kessler-f2f': {
    id: 'kessler-f2f', name: 'Walt Kessler', pool: 'composure', hp: [105, 105], puppet: 'walt-t', steady: true, usualTag: 'opportunity', openingLie: 'kf-desk',
    cycle: [['kf-smoke'], ['deflect'], ['kf-knew'], ['turn-it-round'], ['kf-desk'], ['composes'], ['kf-water'], ['bolt'], ['kf-father'], ['stall-story'], ['kf-badge', { loop: 6 }]],
    moves: [
      { id: 'kf-smoke', name: "I don't smoke", kind: 'lie', lie: { id: 'kf-smoke', tag: 'means', block: 8 }, fx: [], text: 'A Means lie. Once told, it blocks the next 8 damage' },
      { id: 'kf-knew', name: 'I never knew her', kind: 'lie', lie: { id: 'kf-knew', tag: 'motive', block: 10 }, fx: [], text: 'A Motive lie. Once told, it blocks the next 10 damage' },
      { id: 'kf-desk', name: 'At my desk at 3:15', kind: 'lie', lie: { id: 'kf-desk', tag: 'opportunity', block: 12 }, fx: [], text: 'An Opportunity lie. Once told, it blocks the next 12 damage' },
      { id: 'kf-water', name: 'Not on the waterfront', kind: 'lie', lie: { id: 'kf-water', tag: 'opportunity', block: 10 }, fx: [], text: 'An Opportunity lie. Once told, it blocks the next 10 damage' },
      { id: 'kf-father', name: 'Your father had nothing to do with it', kind: 'lie', lie: { id: 'kf-father', tag: 'motive', block: 14 }, fx: [], text: 'A Motive lie. Once told, it blocks the next 14 damage' },
      { id: 'deflect', name: 'Deflect', kind: 'stall', fx: [{ k: 'stall', n: 6 }], text: 'A Stall: 6 minutes' },
      { id: 'stall-story', name: 'Long story', kind: 'stall', fx: [{ k: 'stall', n: 9 }], text: 'A Stall: 9 minutes' },
      { id: 'turn-it-round', name: 'Turn it round', kind: 'other', fx: [{ k: 'word', n: 1 }, { k: 'stall', n: 3 }], text: 'Word +1, and a 3-minute Stall' },
      { id: 'composes', name: 'Coffee', kind: 'other', fx: [{ k: 'heal', n: 10 }], text: 'Gets back 10 Composure' },
      { id: 'bolt', name: 'Bolt', kind: 'other', fx: [{ k: 'bolt', turns: 3 }], text: 'He has somewhere to be: gone in 3 turns unless you break him' },
      { id: 'kf-badge', name: 'Twenty years on the job', kind: 'lie', when: { loop: 6 }, lie: { id: 'kf-badge', tag: 'means', block: 14 }, fx: [], text: 'A Means lie. Once told, it blocks the next 14 damage' },
    ],
  },
  // ---- Nora Malone: cornering Dewey (Script - Nora Malone, section 5; numbers DRAFT) ----
  // Three lies; clam-up Stalls; he bolts for his boat. Puppet borrowed from the table nobodies until his own is made.
  dewey: {
    id: 'dewey', name: 'Dewey Malone', pool: 'composure', hp: [66, 66], puppet: 'dewey', steady: true, usualTag: 'motive', openingLie: 'dm-dead',
    cycle: [['dm-picture'], ['dm-nothing'], ['dm-left'], ['dm-candle'], ['dm-dead'], ['dm-mother'], ['bolt'], ['dm-nothing'], ['dm-picture']],
    moves: [
      { id: 'dm-dead', name: "Dewey Malone's dead", kind: 'lie', lie: { id: 'dm-dead', tag: 'opportunity', block: 10 }, fx: [], text: 'An Opportunity lie. Once told, it blocks the next 10 damage' },
      { id: 'dm-picture', name: 'I took that picture', kind: 'lie', lie: { id: 'dm-picture', tag: 'means', block: 12 }, fx: [], text: 'A Means lie. Once told, it blocks the next 12 damage' },
      { id: 'dm-left', name: 'Nobody paid me', kind: 'lie', lie: { id: 'dm-left', tag: 'motive', block: 12 }, fx: [], text: 'A Motive lie. Once told, it blocks the next 12 damage' },
      { id: 'dm-nothing', name: "I've got nothing to say to you", kind: 'stall', fx: [{ k: 'stall', n: 7 }], text: 'A Stall: 7 minutes' },
      { id: 'dm-candle', name: 'Light a candle for me', kind: 'stall', fx: [{ k: 'stall', n: 9 }], text: 'A Stall: 9 minutes' },
      { id: 'dm-mother', name: 'You look like Mother', kind: 'other', fx: [{ k: 'heal', n: 8 }], text: 'Gets back 8 Composure' },
      { id: 'bolt', name: "I've got a boat", kind: 'other', fx: [{ k: 'bolt', turns: 4 }], text: 'He has a boat to catch: gone in 4 turns unless you break him' },
    ],
  },
  // ---- the other suspects (Gameplay.md, Suspect move lists) ----
  vivian: {
    id: 'vivian', name: 'Vivian Lark', pool: 'composure', hp: [60, 60], puppet: 'vivian', usualTag: 'motive', openingLie: 'good-man', she: true, steady: true, // Dec 18 boss pass (was 50; 66 tested too hard: bot pinned only 80% by loop 9)
    phase2: { cycle: [['good-man'], ['widows-veil'], ['last-story'], ['hard-look'], ['composes']], line: 'She stops crying. "Edmund trusted you. So did I."' },
    traits: [['doubleGuilt', {}]],
    cycle: [['silence'], ['hard-look'], ['last-story', { loop: 3 }], ['good-man'], ['composes']],
    moves: [
      { id: 'silence', name: 'Silence', kind: 'stall', fx: [{ k: 'stall', n: 8 }], text: 'A Stall: 8 minutes' },
      { id: 'hard-look', name: 'Hard look', kind: 'other', fx: [{ k: 'give', card: 'regret', to: 'deck' }], text: 'Adds a Regret to your deck' },
      { id: 'last-story', name: 'His last story', kind: 'other', when: { loop: 3 }, fx: [{ k: 'give', card: 'regret', to: 'deck' }, { k: 'dirtyDiscount', n: 1 }], text: 'Adds a Regret to your deck, and Dirty cards cost 1 less Nerve next turn' },
      { id: 'good-man', name: 'He was a good man', kind: 'lie', lie: { id: 'good-man', tag: 'motive', block: 12 }, fx: [], text: 'A Motive lie. Once told, it blocks the next 12 damage' },
      { id: 'composes', name: 'Composes herself', kind: 'other', fx: [{ k: 'heal', n: 6 }], text: 'Gets back 6 Composure' },
      { id: 'widows-veil', name: 'The widow\u2019s veil', kind: 'other', fx: [{ k: 'give', card: 'regret', to: 'hand', fades: true }, { k: 'heal', n: 6 }], text: 'A Deep wound in your hand for this fight, and she gets back 6 Composure' },
    ],
  },
  whitcomb: {
    id: 'whitcomb', name: 'Lyle Whitcomb', pool: 'composure', hp: [60, 60], puppet: 'whitcomb', usualTag: 'opportunity', openingLie: 'smooth-lie', steady: true, // Dec 18 boss pass (was 45, by odds)
    cycle: [['smooth-lie'], ['make-a-call'], ['the-envelope'], ['late-edition', { loop: 3 }], ['smooth-lie'], ['hurry-lawyer']],
    phase2: { cycle: [['kill-the-story'], ['smooth-lie'], ['the-envelope'], ['make-a-call']], line: 'He folds his glasses. "Let\u2019s talk about what this costs you."' },
    lawyerAfter: [[7, { untilLoop: 5 }], [6, { loop: 5 }]],
    moves: [
      { id: 'smooth-lie', name: 'Smooth lie', kind: 'lie', odds: 40, lie: { id: 'smooth-lie', tag: 'opportunity', block: 8 }, fx: [], text: 'An Opportunity lie. Once told, it blocks the next 8 damage' },
      { id: 'make-a-call', name: 'Make a call', kind: 'stall', odds: 25, fx: [{ k: 'stall', n: 7 }], text: 'A Stall: 7 minutes' },
      { id: 'the-envelope', name: 'The envelope', kind: 'other', odds: 20, max: 2, fx: [{ k: 'give', card: 'envelope', to: 'hand', fades: true }], text: 'Slides an Envelope into your hand' },
      { id: 'hurry-lawyer', name: 'Hurry the lawyer', kind: 'other', odds: 15, fx: [{ k: 'hurry' }], text: 'His lawyer arrives a turn sooner' },
      { id: 'late-edition', name: 'Run it in the late edition', kind: 'other', odds: 15, when: { loop: 3 }, fx: [{ k: 'lateEdition', heat: 1, need: 10 }], text: '+1 Heat, unless you deal him 10 Composure damage this turn' },
      { id: 'kill-the-story', name: 'Spike your name', kind: 'other', fx: [{ k: 'heat', n: 1 }, { k: 'discardNext', n: 1 }], text: '+1 Heat, and one random card from your next hand is discarded' },
    ],
  },
  deacon: {
    id: 'deacon', name: 'The Deacon', pool: 'composure', hp: [88, 88], puppet: 'deacon', openingLie: 'sermon-motive', steady: true, // Dec 18 boss pass (was 80)
    phase2: { cycle: [['last-rites'], ['nod'], ['sermon-means'], ['nod'], ['leverage']], line: 'He sets his glass down. "Boys." Every hand at the table goes inside a coat.' },
    traits: [['absolution', { loop: 5 }]],
    cycle: [['sermon-motive'], ['nod'], ['pour'], ['leverage'], ['sermon-means'], ['nod'], ['pour'], ['leverage'], ['sermon-opportunity'], ['nod'], ['pour'], ['leverage'], ['collection-plate', { loop: 6 }]],
    moves: [
      { id: 'sermon-motive', name: 'Sermon', kind: 'lie', lie: { id: 'sermon-motive', tag: 'motive', block: 10, perGuard: 5 }, fx: [], text: 'A Motive lie. Once told, it blocks the next 10 damage, and 5 more for each bodyguard standing' },
      { id: 'sermon-means', name: 'Sermon', kind: 'lie', lie: { id: 'sermon-means', tag: 'means', block: 10, perGuard: 5 }, fx: [], text: 'A Means lie. Once told, it blocks the next 10 damage, and 5 more for each bodyguard standing' },
      { id: 'sermon-opportunity', name: 'Sermon', kind: 'lie', lie: { id: 'sermon-opportunity', tag: 'opportunity', block: 10, perGuard: 5 }, fx: [], text: 'An Opportunity lie. Once told, it blocks the next 10 damage, and 5 more for each bodyguard standing' },
      { id: 'nod', name: 'Nod to the boys', kind: 'other', fx: [{ k: 'nod' }], text: 'Every bodyguard hits you this turn' },
      { id: 'pour', name: 'Pour a drink', kind: 'stall', fx: [{ k: 'stall', n: 8 }], text: 'A Stall: 8 minutes' },
      { id: 'leverage', name: 'Leverage', kind: 'other', fx: [{ k: 'give', card: 'doubt', to: 'deck' }], text: 'Adds a Doubt to your deck' },
      { id: 'last-rites', name: 'Last rites', kind: 'other', fx: [{ k: 'heal', n: 8 }, { k: 'give', card: 'doubt', to: 'hand', fades: true }], text: 'Gets back 8 Composure, and slides a Doubt into your hand' },
      { id: 'collection-plate', name: 'Collection plate', kind: 'other', when: { loop: 6 }, fx: [{ k: 'heal', n: 10 }, { k: 'give', card: 'doubt', to: 'hand', fades: true }], text: 'Gets back 10 Composure, and slides a Doubt into your hand' },
    ],
  },
  'nobody-1': nobody(1, 'A drunk'),
  'nobody-2': nobody(2, 'A dock-gang man'),
  'nobody-3': nobody(3, 'A beat cop'),
  'nobody-4': nobody(4, 'A sailor'),
  'nobody-5': nobody(5, 'A cab driver'),
  bodyguard: {
    id: 'bodyguard', name: 'Bodyguard', pool: 'grit', hp: [30, 30], puppet: 'guard',
    moves: [
      { id: 'swing', name: 'Swing', kind: 'swing', odds: 60, fx: [hit(6)], text: '6 minutes' },
      { id: 'grab', name: 'Grab', kind: 'grab', odds: 40, fx: [{ k: 'lock', n: 1 }], text: "One card in your next hand can't be played" },
    ],
  },
  // ---- the ending path (Gameplay.md: Iron Mike Coyle, Mickey Shaw; Concept v1.md: the final fight) ----
  coyle: {
    id: 'coyle', name: 'Iron Mike Coyle', pool: 'grit', hp: [96, 96], puppet: 'coyle', steady: true, // Dec 18: 96 (was 88), to make up for calling backup less often
    cycle: [['hook'], ['grip'], ['rally'], ['haymaker'], ['cargo-hook', { loop: 6 }]],
    phase2: { cycle: [['rally'], ['haymaker'], ['grip'], ['hook'], ['haymaker']], line: '"Get him!" Every man on the pier comes off the crates.' },
    moves: [
      { id: 'hook', name: 'Hook', kind: 'swing', fx: [hit(9)], text: '9 minutes' },
      { id: 'grip', name: 'Iron grip', kind: 'grab', fx: [hit(5), { k: 'lock', n: 1 }], text: "5 minutes, and one card in your next hand can't be played" },
      { id: 'rally', name: 'Rally', kind: 'other', fx: [{ k: 'rally', n: 2 }], text: "Every dockhand's Swing costs 2 more minutes this turn" },
      { id: 'haymaker', name: 'Haymaker', kind: 'swing', fx: [hit(15, { wound: true })], text: '15 minutes and a Wound' },
      // Dec 17 (longer runs): from loop 6 he has learned your rhythm.
      { id: 'cargo-hook', name: 'Cargo hook', kind: 'swing', when: { loop: 6 }, fx: [hit(10, { wound: true }), { k: 'lock', n: 1 }], text: "10 minutes and a Wound, and one card in your next hand can't be played" },
    ],
  },
  dockhand: {
    id: 'dockhand', name: 'Dockhand', pool: 'grit', hp: [18, 18], puppet: 'dockhand',
    moves: [{ id: 'swing', name: 'Swing', kind: 'swing', odds: 1, fx: [hit(4)], text: '4 minutes' }],
  },
  // Shaw keeps his own scaling: +15 Grit each time he comes back (night.ts), not the +10% a loop.
  shaw: {
    id: 'shaw', name: 'Mickey Shaw', pool: 'grit', hp: [115, 115], puppet: 'shaw', noLoop: true, steady: true,
    cycle: [['stick'], ['grapple'], ['charge'], ['by-the-book', { loop: 6 }]],
    moves: [
      { id: 'stick', name: 'Nightstick', kind: 'swing', fx: [hit(12)], text: '12 minutes' },
      { id: 'grapple', name: 'Grapple', kind: 'grab', fx: [{ k: 'lock', n: 2 }], text: "Two cards in your next hand can't be played" },
      { id: 'charge', name: 'Shoulder charge', kind: 'swing', fx: [hit(16, { wound: true })], text: '16 minutes and a Wound' },
      { id: 'by-the-book', name: 'By the book', kind: 'other', when: { loop: 6 }, fx: [{ k: 'heal', n: 12 }, { k: 'heat', n: 1 }], text: 'Gets back 12 Grit, and +1 Heat' },
    ],
  },
  // Dec 18 (the person: Shaw should show up in other places): Mickey on his own beat, before the ending path. Same man,
  // a lighter night (no +15 a time, nothing remembered), and he scales by loop like the street.
  'shaw-beat': {
    id: 'shaw-beat', name: 'Mickey Shaw', pool: 'grit', hp: [72, 80], puppet: 'shaw', steady: true,
    cycle: [['stick'], ['grapple'], ['charge'], ['call-it-in']],
    phase2: { cycle: [['charge'], ['stick'], ['grapple'], ['stick']], line: '"Have it your way, Walt." He takes his badge off and puts it in his pocket.' },
    moves: [
      { id: 'stick', name: 'Nightstick', kind: 'swing', fx: [hit(10)], text: '10 minutes' },
      { id: 'grapple', name: 'Grapple', kind: 'grab', fx: [{ k: 'lock', n: 2 }], text: "Two cards in your next hand can't be played" },
      { id: 'charge', name: 'Shoulder charge', kind: 'swing', fx: [hit(14, { wound: true })], text: '14 minutes and a Wound' },
      { id: 'call-it-in', name: 'Call it in', kind: 'other', fx: [{ k: 'heat', n: 1 }, { k: 'guard', n: 8 }], text: '+1 Heat, and he blocks the next 8 damage this turn' },
    ],
  },
  // Dec 22, His father's lesson (Ray, once a run): a spar. He never swings first; he answers mistakes (fight.ts, shawHits).
  'shaw-lesson': {
    id: 'shaw-lesson', name: 'Mickey Shaw', pool: 'grit', hp: [58, 66], puppet: 'shaw',
    cycle: [['stick']],
    moves: [{ id: 'stick', name: 'Watching your feet', kind: 'other', fx: [], text: 'He only answers a side played twice' }],
  },
  // His old self, phase 1 (Denial): his moves are the twelve lies Kessler told all game (Story.md, The lies he tells).
  // DRAFT (invented): Composure 80, every denial blocks 10, a Lean in Stall after every two.
  'old-self-denial': {
    id: 'old-self-denial', name: 'His old self', pool: 'composure', hp: [110, 110], puppet: 'old-self-t', noLoop: true, openingLie: 'deny-1', // no steady: the Accusation must land whole
    cycle: [['deny-1'], ['deny-2'], ['lean-in'], ['deny-3'], ['deny-4'], ['lean-in'], ['deny-5'], ['deny-6'], ['lean-in'], ['deny-7'], ['deny-8'], ['lean-in'], ['deny-9'], ['deny-10'], ['lean-in'], ['deny-11'], ['deny-12'], ['lean-in']],
    moves: [
      ...([
        ['motive', 'Lark and I never had a quarrel.'], ['opportunity', 'I was never there.'], ['means', 'I found the photograph that solved her husband\u2019s murder.'],
        ['motive', 'Abrams had it coming.'], ['means', 'Never had a reason to come up here.'], ['opportunity', 'I was nowhere near this crowd the night Lark died.'],
        ['means', 'I never had the patience for this work.'], ['opportunity', 'Just a name on a job.'], ['none', 'He\u2019s got nothing on me.'],
        ['motive', 'I hardly knew Abrams.'], ['means', 'Malone took that picture.'], ['none', 'I don\u2019t know who pays his lawyer.'],
      ] as [Tag, string][]).map(([tag, name], i): MoveRow => ({ id: `deny-${i + 1}`, name, kind: 'lie', lie: { id: `deny-${i + 1}`, tag, block: 13 }, fx: [], text: `A ${tag === 'none' ? 'denial with no clue against it' : `${tag[0]!.toUpperCase()}${tag.slice(1)} denial`}. Once told, it blocks the next 13 damage` })),
      { id: 'lean-in', name: 'Lean in', kind: 'stall', fx: [{ k: 'stall', n: 11 }], text: 'A Stall: 11 minutes' },
    ],
  },
  // Phase 2 (Anger): he fights the way Kessler used to. Every Dirty card played tonight joins his cycle (night.ts).
  // DRAFT (invented): Grit 100 and these three moves.
  'old-self-anger': {
    id: 'old-self-anger', name: 'His old self', pool: 'grit', hp: [125, 125], puppet: 'old-self', noLoop: true, steady: true,
    cycle: [['jab'], ['lean-on'], ['rough']],
    moves: [
      { id: 'jab', name: 'Jab', kind: 'swing', fx: [hit(6, { times: 2 })], text: '6 minutes, twice' },
      { id: 'lean-on', name: 'Lean on him', kind: 'grab', fx: [hit(8), { k: 'lock', n: 1 }], text: "8 minutes, and one card in your next hand can't be played" },
      { id: 'rough', name: 'Rough him up', kind: 'swing', fx: [hit(14, { wound: true })], text: '14 minutes and a Wound' },
    ],
  },
  choirboy: {
    id: 'choirboy', name: 'The Choirboy', pool: 'grit', hp: [100, 100], puppet: 'choir', steady: true,
    cycle: [['jab'], ['counter'], ['hook'], ['verse']],
    phase2: { cycle: [['verse'], ['hook'], ['counter'], ['jab'], ['hook']], line: 'He spits out his mouthguard and starts the last hymn, the loud one.' },
    moves: [
      { id: 'jab', name: 'Jab', kind: 'swing', fx: [hit(6, { times: 2 })], text: '6 minutes, twice' },
      { id: 'counter', name: 'Counter', kind: 'other', fx: [{ k: 'counter', n: 5 }], text: 'This turn, every clean Strike you play costs you 5 minutes' },
      { id: 'hook', name: 'Hook', kind: 'swing', fx: [hit(14)], text: '14 minutes' },
      { id: 'verse', name: 'Verse', kind: 'other', fx: [{ k: 'verse', n: 2 }], text: 'He sings: +2 minutes on all his punches for the rest of the fight' },
    ],
  },
  // ---- New street pool (Dec 13) ----
  'washed-up-boxer': {
    id: 'washed-up-boxer', name: 'Washed-up boxer', pool: 'grit', hp: [40, 54], puppet: 'boxer',
    moves: [
      { id: 'jab', name: 'Jab', kind: 'swing', odds: 40, fx: [hit(5)], text: '5 minutes' },
      { id: 'one-two', name: 'One two', kind: 'swing', odds: 30, fx: [hit(4, { times: 2 })], text: '4 minutes, twice' },
      { id: 'clinch', name: 'Clinch', kind: 'grab', odds: 30, fx: [hit(2), { k: 'lock', n: 1 }], text: "2 minutes, and one card in your next hand can't be played" },
      { id: 'haymaker', name: 'Haymaker', kind: 'swing', odds: L, when: { late: true }, fx: [hit(12, { wound: true })], text: '12 minutes and a Wound' },
    ],
    traits: [['counterpunch', {}]],
  },
  shutterbug: {
    id: 'shutterbug', name: 'Shutterbug', pool: 'grit', hp: [24, 32], puppet: 'shutter',
    moves: [
      { id: 'flashbulb', name: 'Flashbulb', kind: 'other', fx: [{ k: 'flash', n: 1 }], text: 'Blinded: your next hand is 1 card short' },
      { id: 'elbow', name: 'Elbow', kind: 'swing', fx: [hit(5)], text: '5 minutes' },
      { id: 'snap', name: 'Got the shot', kind: 'run', fx: [{ k: 'heat', n: 1 }, { k: 'run' }], text: 'He runs with your picture: +1 Heat, and the reward goes with him' },
    ],
    cycle: [['flashbulb'], ['elbow'], ['flashbulb'], ['snap']],
  },
  'card-sharp': {
    id: 'card-sharp', name: 'Card sharp', pool: 'grit', hp: [34, 46], puppet: 'sharp',
    moves: [
      { id: 'deal-you-in', name: 'Deal you in', kind: 'other', odds: 35, fx: [{ k: 'give', card: 'bad-hand', to: 'deck', temp: true }, hit(2)], text: "2 minutes, and a Bad hand joins your deck for this fight: it can't be played" },
      { id: 'switchblade', name: 'Switchblade', kind: 'swing', odds: 35, fx: [hit(7)], text: '7 minutes' },
      { id: 'palm-a-card', name: 'Palm a card', kind: 'grab', odds: 30, fx: [hit(2), { k: 'discardNext', n: 1 }], text: '2 minutes; discard one random card from your next hand' },
    ],
  },
  // ---- Brought by the rule ladder and the tonight cards (Dec 13) ----
  'the-tail': {
    id: 'the-tail', name: 'The Tail', pool: 'grit', hp: [34, 46], puppet: 'tail',
    cycle: [['knife'], ['melt-back'], ['follow']],
    moves: [
      { id: 'knife', name: 'Knife in the dark', kind: 'swing', fx: [hit(8, { woundIfHurt: true })], text: "8 minutes, plus a Wound if Calm didn't stop all of it" },
      { id: 'melt-back', name: 'Melt back', kind: 'other', fx: [{ k: 'guard', n: 8 }], text: 'Back into the dark: he blocks the next 8 damage this turn' },
      { id: 'follow', name: 'Stay on you', kind: 'grab', fx: [hit(4), { k: 'lock', n: 1 }], text: "4 minutes, and one card in your next hand can't be played" },
    ],
  },
  'vice-sergeant': {
    id: 'vice-sergeant', name: 'Vice sergeant', pool: 'grit', hp: [52, 68], puppet: 'vice',
    moves: [
      { id: 'frisk', name: 'Frisk', kind: 'grab', odds: 30, max: 2, fx: [{ k: 'frisk' }], text: `Takes one card from your next hand. Hurt him ${FIGHT.friskBack} in one turn to get it back` },
      { id: 'nightstick', name: 'Nightstick', kind: 'swing', odds: 45, fx: [hit(8)], text: '8 minutes' },
      { id: 'book-you', name: 'Book you', kind: 'other', odds: 25, max: 1, fx: [{ k: 'heat', n: 1 }, hit(3)], text: '3 minutes and +1 Heat' },
    ],
  },
  cleaner: {
    id: 'cleaner', name: 'The Cleaner', pool: 'grit', hp: [40, 52], puppet: 'cleaner',
    moves: [
      { id: 'wire', name: 'Piano wire', kind: 'swing', odds: 40, fx: [hit(8)], text: '8 minutes' },
      { id: 'hush', name: 'Hush', kind: 'swing', odds: 30, fx: [hit(6, { halfCalm: true })], text: '6 minutes; Calm stops only half' },
      { id: 'cold-stare', name: 'Cold stare', kind: 'grab', odds: 30, fx: [hit(3), { k: 'lock', n: 1 }], text: "3 minutes, and one card in your next hand can't be played" },
    ],
    traits: [['hunter', {}]],
  },
  torch: {
    id: 'torch', name: 'The Torch', pool: 'grit', hp: [36, 48], puppet: 'torch',
    moves: [
      { id: 'spread', name: 'Spread it', kind: 'other', odds: 40, fx: [{ k: 'burnDraw', n: 1 }, hit(3)], text: '3 minutes, and the top card of your draw pile burns for this fight' },
      { id: 'gas-can', name: 'Gas can', kind: 'swing', odds: 30, fx: [hit(6)], text: '6 minutes' },
      { id: 'smoke', name: 'Smoke', kind: 'grab', odds: 30, fx: [hit(2), { k: 'lock', n: 1 }], text: "2 minutes, and one card in your next hand can't be played" },
    ],
  },
  collector: {
    id: 'collector', name: "Loan shark's collector", pool: 'grit', hp: [44, 58], puppet: 'collector',
    moves: [
      { id: 'knuckles', name: 'Brass knuckles', kind: 'swing', odds: 50, fx: [hit(4)], text: `4 minutes, +${FIGHT.vigPerTurn} for every turn this has run` },
      { id: 'interest', name: 'Interest', kind: 'swing', odds: 30, fx: [hit(2, { times: 2 })], text: `2 minutes twice, each +${FIGHT.vigPerTurn} for every turn this has run` },
      { id: 'collect', name: 'Collect', kind: 'other', odds: 20, fx: [{ k: 'lift', n: 4 }], text: 'Takes $4 of your cash (or all you have if less)' },
    ],
    traits: [['vig', {}]],
  },
  // ---- Dec 22: more enemies, one question each (numbers in faces.ts) ----
  doorman: {
    id: 'doorman', name: 'The doorman', pool: 'grit', hp: [48, 62], puppet: 'doorman',
    moves: [
      { id: 'not-tonight', name: 'Not tonight', kind: 'swing', odds: 40, fx: [hit(7)], text: '7 minutes' },
      { id: 'by-the-collar', name: 'By the collar', kind: 'grab', odds: 30, fx: [hit(4), { k: 'discardNext', n: 1 }], text: '4 minutes; discard one random card from your next hand' },
      { id: 'fold-arms', name: 'Folds his arms', kind: 'other', odds: 30, fx: [{ k: 'cover', n: 8 }], text: 'He gains 8 Guard' },
    ],
    traits: [['bigShoulders', {}]],
  },
  watchman: {
    id: 'watchman', name: 'Night watchman', pool: 'grit', hp: [56, 70], puppet: 'watchman',
    cycle: [['snore'], ['snore'], ['snore'], ['lamp'], ['whistle'], ['lamp'], ['keys']],
    moves: [
      { id: 'snore', name: 'Snores', kind: 'other', fx: [{ k: 'cover', n: FACES.sleepGuard }], text: `Asleep. He gains ${FACES.sleepGuard} Guard` },
      { id: 'comes-to', name: 'Comes to', kind: 'other', fx: [], text: 'Nothing this turn: he is finding his feet' },
      { id: 'lamp', name: 'Swings the lamp', kind: 'swing', fx: [hit(13)], text: '13 minutes' },
      { id: 'whistle', name: 'Blows his whistle', kind: 'other', fx: [{ k: 'heat', n: 1 }, hit(4)], text: '4 minutes and +1 Heat' },
      { id: 'keys', name: 'Ring of keys', kind: 'swing', fx: [hit(5, { times: 2 })], text: '5 minutes, twice' },
    ],
    traits: [['asleep', {}]],
  },
  'tall-man': {
    id: 'tall-man', name: 'The tall man', pool: 'grit', hp: [40, 52], puppet: 'tallman',
    moves: [
      { id: 'long-arm', name: 'Long arm', kind: 'swing', odds: 45, fx: [hit(7)], text: '7 minutes' },
      { id: 'lean-over', name: 'Leans right over', kind: 'grab', odds: 30, fx: [hit(3), { k: 'lock', n: 1 }], text: "3 minutes, and one card in your next hand can't be played" },
      { id: 'four-hands', name: 'Too many hands', kind: 'swing', odds: 25, fx: [hit(3, { times: 3 })], text: '3 minutes, three times' },
    ],
    traits: [['coat', {}]],
  },
  'coat-half': {
    id: 'coat-half', name: 'Half of the tall man', pool: 'grit', hp: [14, 18], puppet: 'coathalf',
    moves: [
      { id: 'jab', name: 'Jab', kind: 'swing', odds: 65, fx: [hit(4)], text: '4 minutes' },
      { id: 'trip', name: 'Trip', kind: 'swing', odds: 35, fx: [hit(2), { k: 'lock', n: 1 }], text: "2 minutes, and one card in your next hand can't be played" },
    ],
  },
  'dog-man': {
    id: 'dog-man', name: 'The dog man', pool: 'grit', hp: [32, 42], puppet: 'dogman',
    moves: [
      { id: 'chain', name: 'Short chain', kind: 'swing', odds: 50, fx: [hit(5)], text: '5 minutes' },
      { id: 'let-him-out', name: 'Lets out the lead', kind: 'other', odds: 30, max: 2, fx: [{ k: 'egg', n: 1 }], text: 'The dog gains 1 Edge', onlyWithOthers: true },
      { id: 'heel', name: 'Heel', kind: 'other', odds: 20, fx: [{ k: 'cover', n: 4, all: true }], text: 'All of them gain 4 Guard' },
    ],
    traits: [['master', {}]],
  },
  dog: {
    id: 'dog', name: 'His dog', pool: 'grit', hp: [16, 22], puppet: 'dog',
    moves: [{ id: 'bite', name: 'Bites', kind: 'swing', odds: 1, fx: [hit(3, { times: 2 })], text: '3 minutes, twice' }],
  },
  bookie: {
    id: 'bookie', name: 'The bookie', pool: 'grit', hp: [24, 32], puppet: 'bookie',
    moves: [
      { id: 'odds-on', name: 'Backs his boy', kind: 'other', odds: 100, onlyWithOthers: true, fx: [{ k: 'egg', n: 1 }], text: 'His man gains 1 Edge' },
      { id: 'cash-out', name: 'Cashes out', kind: 'run', odds: 100, onlyWhenAlone: true, fx: [{ k: 'run' }], text: 'He runs with the takings: gone next turn, with the reward' },
    ],
  },
  bagman: {
    id: 'bagman', name: 'The bagman', pool: 'grit', hp: [34, 44], puppet: 'bagman',
    moves: [
      { id: 'the-bag', name: 'Swings the bag', kind: 'swing', odds: 55, fx: [hit(5)], text: '5 minutes' },
      { id: 'backs-off', name: 'Backs away', kind: 'other', odds: 45, fx: [{ k: 'cover', n: 6 }], text: 'He gains 6 Guard' },
    ],
    traits: [['leaky', {}]],
  },
  'powder-man': {
    id: 'powder-man', name: 'The powder man', pool: 'grit', hp: [40, 52], puppet: 'powder',
    cycle: [['light-it'], ['crowbar'], ['light-it'], ['boot']],
    moves: [
      { id: 'light-it', name: 'Hold this', kind: 'other', fx: [{ k: 'give', card: 'lit-stick', to: 'hand', temp: true }], text: 'He puts a Lit stick in your next hand. Throw it, or lose 10 minutes' },
      { id: 'crowbar', name: 'Crowbar', kind: 'swing', fx: [hit(8)], text: '8 minutes' },
      { id: 'boot', name: 'Boot', kind: 'swing', fx: [hit(5), { k: 'discardNext', n: 1 }], text: '5 minutes; discard one random card from your next hand' },
    ],
  },
  fence: {
    id: 'fence', name: 'The fence', pool: 'grit', hp: [34, 44], puppet: 'fence',
    cycle: [['nice-piece'], ['cane'], ['haggle']],
    moves: [
      { id: 'nice-piece', name: 'Nice piece', kind: 'grab', max: 1, fx: [{ k: 'swipe' }], text: 'Takes your best card. Beat him and it comes back sharpened for tonight. If he gets away, so does the card' },
      { id: 'cane', name: 'Cane', kind: 'swing', fx: [hit(6)], text: '6 minutes' },
      { id: 'haggle', name: 'Haggles', kind: 'other', fx: [{ k: 'cover', n: 5 }, hit(3)], text: '3 minutes, and he gains 5 Guard' },
    ],
  },
  // Kessler only
  preacher: {
    id: 'preacher', name: 'Street preacher', pool: 'grit', hp: [42, 54], puppet: 'preacher',
    moves: [
      { id: 'good-book', name: 'The good book', kind: 'swing', odds: 50, fx: [hit(6)], text: '6 minutes' },
      { id: 'repent', name: 'Repent', kind: 'grab', odds: 30, fx: [hit(3), { k: 'lock', n: 1 }], text: "3 minutes, and one card in your next hand can't be played" },
      { id: 'hymn', name: 'Sings the next verse', kind: 'other', odds: 20, max: 2, fx: [{ k: 'heal', n: 5 }], text: 'He gets back 5 Grit' },
    ],
    traits: [['preacher', {}]],
  },
  'list-man': {
    id: 'list-man', name: 'Man off the list', pool: 'grit', hp: [50, 64], puppet: 'listman',
    cycle: [['remember-me'], ['three-years'], ['shiv'], ['three-years']],
    moves: [
      { id: 'remember-me', name: 'Remember me', kind: 'other', fx: [{ k: 'enrage', n: 1 }], text: 'He gains 1 Edge' },
      { id: 'three-years', name: 'Three years', kind: 'swing', fx: [hit(3, { times: 3 })], text: '3 minutes, three times' },
      { id: 'shiv', name: 'Shiv', kind: 'swing', fx: [hit(9, { woundIfHurt: true })], text: "9 minutes, plus a Wound if Calm didn't stop all of it" },
    ],
    traits: [['framed', {}], ['doubleGuilt', {}]],
  },
  // John's own (Dec 22): each one plays with his Drink or his Heat
  temperance: {
    id: 'temperance', name: 'Temperance man', pool: 'grit', hp: [42, 54], puppet: 'temperance',
    cycle: [['pours-out'], ['tract'], ['pours-out'], ['pledge']],
    moves: [
      { id: 'pours-out', name: 'Pours it out', kind: 'grab', fx: [hit(3), { k: 'drink', n: -FACES.pourOut }], text: `3 minutes, and your Drink goes down ${FACES.pourOut}` },
      { id: 'tract', name: 'Rolled-up tract', kind: 'swing', fx: [hit(9)], text: '9 minutes' },
      { id: 'pledge', name: 'Sign the pledge', kind: 'grab', fx: [hit(4), { k: 'lock', n: 1 }], text: "4 minutes, and one card in your next hand can't be played" },
    ],
  },
  'big-spender': {
    id: 'big-spender', name: 'The big spender', pool: 'grit', hp: [46, 58], puppet: 'spender',
    cycle: [['next-round'], ['backslap'], ['next-round'], ['bear-hug']],
    moves: [
      { id: 'next-round', name: 'Buys a round', kind: 'other', fx: [{ k: 'drink', n: FACES.buysRound }, { k: 'cover', n: 4 }], text: `Your Drink goes up ${FACES.buysRound}, like it or not. He gains 4 Guard` },
      { id: 'backslap', name: 'Slaps your back', kind: 'swing', fx: [hit(10)], text: '10 minutes' },
      { id: 'bear-hug', name: 'Bear hug', kind: 'grab', fx: [hit(7), { k: 'discardNext', n: 1 }], text: '7 minutes; discard one random card from your next hand' },
    ],
  },
  'bounty-man': {
    id: 'bounty-man', name: 'The bounty man', pool: 'grit', hp: [40, 52], puppet: 'bounty',
    moves: [
      { id: 'blackjack', name: 'Blackjack', kind: 'swing', odds: 50, fx: [hit(4)], text: '4 minutes, plus 1 for each Heat' },
      { id: 'cuffs-on', name: 'Cuffs on', kind: 'grab', odds: 25, fx: [hit(2), { k: 'lock', n: 1 }], text: "2 minutes, plus 1 for each Heat, and one card in your next hand can't be played" },
      { id: 'reads-poster', name: 'Checks poster', kind: 'other', odds: 25, fx: [{ k: 'cover', n: 7 }], text: 'He gains 7 Guard' },
    ],
    traits: [['bounty', {}]],
  },
  'bottle-man': {
    id: 'bottle-man', name: 'Bottle thrower', pool: 'grit', hp: [36, 46], puppet: 'bottles',
    cycle: [['lobs-one'], ['breaks-one'], ['lobs-one'], ['crate']],
    moves: [
      { id: 'lobs-one', name: 'Lobs a bottle', kind: 'other', fx: [hit(4), { k: 'give', card: 'loose-bottle', to: 'hand', temp: true }], text: `4 minutes, and a Loose bottle in your next hand. Throw it back for ${FACES.bottleHit}, or keep it and drink it` },
      { id: 'breaks-one', name: 'Broken glass', kind: 'swing', fx: [hit(9, { woundIfHurt: true })], text: "9 minutes, plus a Wound if Calm didn't stop all of it" },
      { id: 'crate', name: 'Whole crate', kind: 'swing', fx: [hit(4, { times: 3 })], text: '4 minutes, three times' },
    ],
  },
  'seen-twice': {
    id: 'seen-twice', name: 'Man you see twice', pool: 'grit', hp: [50, 64], puppet: 'twice',
    moves: [
      { id: 'left-one', name: 'The left one', kind: 'swing', odds: 45, fx: [hit(6)], text: '6 minutes. Twice while you are drunk' },
      { id: 'right-one', name: 'The right one', kind: 'swing', odds: 30, fx: [hit(3), { k: 'discardNext', n: 1 }], text: '3 minutes, twice while you are drunk; discard one random card from your next hand' },
      { id: 'holds-still', name: 'Holds still', kind: 'other', odds: 25, fx: [{ k: 'cover', n: 6 }], text: 'He gains 6 Guard' },
    ],
    traits: [['double', {}]],
  },
  // Pruitt's own: each one leans on his saved Calm or his Objections
  heckler: {
    id: 'heckler', name: 'The heckler', pool: 'grit', hp: [34, 44], puppet: 'heckler',
    moves: [
      { id: 'throws-fruit', name: 'Old tomato', kind: 'swing', odds: 45, fx: [hit(7)], text: '7 minutes' },
      { id: 'boo', name: 'Boos you', kind: 'other', odds: 30, fx: [hit(5), { k: 'discardNext', n: 1 }], text: '5 minutes; discard one random card from your next hand' },
      { id: 'pokes', name: 'Pokes you', kind: 'grab', odds: 25, fx: [hit(3, { times: 3 })], text: '3 minutes, three times' },
    ],
    traits: [['heckler', {}]],
  },
  windmill: {
    id: 'windmill', name: 'The windmill', pool: 'grit', hp: [44, 56], puppet: 'windmill',
    cycle: [['six-swings'], ['six-swings'], ['puffs']],
    moves: [
      { id: 'six-swings', name: 'Six swings', kind: 'swing', fx: [hit(2, { times: 6 })], text: '2 minutes, six times' },
      { id: 'puffs', name: 'Out of breath', kind: 'other', fx: [hit(5)], text: '5 minutes' },
    ],
    traits: [['swinger', {}]],
  },
  loudmouth: {
    id: 'loudmouth', name: 'The loudmouth', pool: 'grit', hp: [46, 58], puppet: 'loudmouth',
    cycle: [['big-one'], ['tells-you'], ['big-one'], ['both-hands']],
    moves: [
      { id: 'big-one', name: 'The big one', kind: 'swing', fx: [hit(14)], text: '14 minutes' },
      { id: 'tells-you', name: 'Tells everyone', kind: 'other', fx: [{ k: 'cover', n: 6 }], text: 'He gains 6 Guard' },
      { id: 'both-hands', name: 'Both hands', kind: 'grab', fx: [hit(6), { k: 'lock', n: 1 }], text: "6 minutes, and one card in your next hand can't be played" },
    ],
    traits: [['loud', {}]],
  },
  'process-server': {
    id: 'process-server', name: 'Process server', pool: 'grit', hp: [30, 40], puppet: 'server',
    cycle: [['served'], ['served'], ['briefcase']],
    moves: [
      { id: 'served', name: 'You are served', kind: 'grab', fx: [hit(1), { k: 'give', card: 'papers', to: 'hand', temp: true }], text: `1 minute, and Papers in your hand: ${FACES.papersMinutes} minutes at the end of every turn you hold them` },
      { id: 'briefcase', name: 'Briefcase', kind: 'swing', fx: [hit(4), { k: 'give', card: 'papers', to: 'hand', temp: true }], text: `4 minutes, and Papers in your hand` },
    ],
  },
  'old-client': {
    id: 'old-client', name: 'An old client', pool: 'grit', hp: [70, 88], puppet: 'client',
    cycle: [['nine-years'], ['my-wife'], ['nine-years'], ['look-at-me']],
    moves: [
      { id: 'nine-years', name: 'Nine years', kind: 'swing', fx: [hit(9)], text: '9 minutes' },
      { id: 'my-wife', name: 'You promised', kind: 'swing', fx: [hit(4, { times: 2 })], text: '4 minutes, twice' },
      { id: 'look-at-me', name: 'Look at me', kind: 'grab', fx: [hit(5), { k: 'lock', n: 1 }], text: "5 minutes, and one card in your next hand can't be played" },
    ],
    traits: [['patient', {}]],
  },
  // ---- Ray's own (Dec 22): five questions for a man who has to keep switching sides
  russo: {
    id: 'russo', name: 'Patrolman Russo', pool: 'grit', hp: [48, 60], puppet: 'russo',
    cycle: [['nightstick'], ['your-number'], ['nightstick'], ['by-the-book']],
    moves: [
      { id: 'nightstick', name: 'Nightstick', kind: 'swing', fx: [hit(8)], text: '8 minutes' },
      { id: 'your-number', name: 'Badge number?', kind: 'grab', fx: [hit(4), { k: 'lock', n: 1 }], text: "4 minutes, and one card in your next hand can't be played" },
      { id: 'by-the-book', name: 'By the book', kind: 'swing', fx: [hit(3, { times: 3 })], text: '3 minutes, three times' },
    ],
    traits: [['byTheBook', {}]],
  },
  'bogus-cop': {
    id: 'bogus-cop', name: 'The bogus cop', pool: 'grit', hp: [42, 54], puppet: 'bogus',
    cycle: [['flashes-tin'], ['drops-act']],
    moves: [
      { id: 'flashes-tin', name: 'Flashes tin', kind: 'grab', fx: [hit(5), { k: 'discardNext', n: 1 }], text: '5 minutes; discard one random card from your next hand. While this shows, your badge sides do half' },
      { id: 'drops-act', name: 'Drops the act', kind: 'swing', fx: [hit(9)], text: '9 minutes. While this shows, your street sides do half' },
    ],
    traits: [['bogus', {}]],
  },
  'ia-man': {
    id: 'ia-man', name: 'Internal Affairs man', pool: 'grit', hp: [36, 46], puppet: 'iaman',
    cycle: [['takes-a-note'], ['one-question'], ['sit-down-son']],
    moves: [
      { id: 'takes-a-note', name: 'Takes a note', kind: 'other', fx: [hit(5)], text: '5 minutes' },
      { id: 'one-question', name: 'One question', kind: 'grab', fx: [hit(3), { k: 'lock', n: 1 }], text: "3 minutes, and one card in your next hand can't be played" },
      { id: 'sit-down-son', name: 'Sit down, son', kind: 'swing', fx: [hit(7)], text: '7 minutes' },
    ],
    traits: [['writesUp', {}]],
  },
  sergeant: {
    id: 'sergeant', name: 'The sergeant', pool: 'grit', hp: [44, 56], puppet: 'sergeant',
    cycle: [['old-school'], ['watch-this'], ['big-stick']],
    moves: [
      { id: 'old-school', name: 'Old school', kind: 'swing', fx: [hit(8)], text: '8 minutes' },
      { id: 'watch-this', name: 'Watch this, kid', kind: 'swing', fx: [hit(5, { times: 2 })], text: '5 minutes, twice' },
      { id: 'big-stick', name: 'The big stick', kind: 'swing', fx: [hit(11)], text: '11 minutes' },
    ],
    traits: [['covered', {}]],
  },
  rookie: {
    id: 'rookie', name: 'The rookie', pool: 'grit', hp: [20, 26], puppet: 'rookie',
    cycle: [['first-week']],
    moves: [{ id: 'first-week', name: 'First week', kind: 'other', fx: [], text: 'He never hits. He gets in the way' }],
    traits: [['watched', {}]],
  },
  palooka: {
    id: 'palooka', name: 'The palooka', pool: 'grit', hp: [90, 115], puppet: 'palooka',
    cycle: [['sets-feet'], ['winds-way-up'], ['lights-out']],
    moves: [
      { id: 'sets-feet', name: 'Sets his feet', kind: 'other', fx: [], text: 'Nothing yet. The big one is two turns away' },
      { id: 'winds-way-up', name: 'Way, way back', kind: 'other', fx: [], text: 'Nothing yet. The big one comes next turn' },
      { id: 'lights-out', name: 'Lights out', kind: 'swing', fx: [hit(22)], text: '22 minutes' },
    ],
  },
  // ---- Nora's own (Dec 22): five ways to be bad for a slow debt
  deadbeat: {
    id: 'deadbeat', name: 'The deadbeat', pool: 'grit', hp: [40, 52], puppet: 'deadbeat',
    cycle: [['next-week'], ['turns-pockets'], ['loose-fists']],
    moves: [
      { id: 'next-week', name: 'Next week', kind: 'swing', fx: [hit(6)], text: '6 minutes' },
      { id: 'turns-pockets', name: 'Empty pockets', kind: 'other', fx: [hit(3), { k: 'cover', n: 5 }], text: '3 minutes, and he gains 5 Guard' },
      { id: 'loose-fists', name: 'Both fists', kind: 'swing', fx: [hit(4, { times: 2 })], text: '4 minutes, twice' },
    ],
    traits: [['skips', {}]],
  },
  'old-money': {
    id: 'old-money', name: 'Old money', pool: 'grit', hp: [44, 56], puppet: 'oldmoney',
    cycle: [['silver-cane'], ['my-lawyers'], ['silver-cane'], ['do-you-know']],
    moves: [
      { id: 'silver-cane', name: 'Silver cane', kind: 'swing', fx: [hit(7)], text: '7 minutes' },
      { id: 'my-lawyers', name: 'My lawyers', kind: 'grab', fx: [hit(3), { k: 'discardNext', n: 1 }], text: '3 minutes; discard one random card from your next hand' },
      { id: 'do-you-know', name: 'Know who I am?', kind: 'swing', fx: [hit(10)], text: '10 minutes' },
    ],
    traits: [['rich', {}]],
  },
  'card-dealer': {
    id: 'card-dealer', name: 'The dealer', pool: 'grit', hp: [18, 24], puppet: 'dealer',
    moves: [
      { id: 'deals-you-out', name: 'Deals you out', kind: 'swing', odds: 60, fx: [hit(3)], text: '3 minutes' },
      { id: 'bottom-card', name: 'Bottom card', kind: 'grab', odds: 40, max: 2, fx: [hit(1), { k: 'discardNext', n: 1 }], text: '1 minute; discard one random card from your next hand' },
    ],
    traits: [['sameTable', {}]],
  },
  'card-banker': {
    id: 'card-banker', name: 'The bank', pool: 'grit', hp: [18, 24], puppet: 'banker',
    moves: [
      { id: 'house-wins', name: 'The house wins', kind: 'swing', odds: 60, fx: [hit(3)], text: '3 minutes' },
      { id: 'covers-pot', name: 'Covers the pot', kind: 'other', odds: 40, fx: [{ k: 'cover', n: 4, all: true }], text: 'All of them gain 4 Guard' },
    ],
    traits: [['sameTable', {}]],
  },
  'card-lookout': {
    id: 'card-lookout', name: 'The lookout', pool: 'grit', hp: [18, 24], puppet: 'lookout',
    moves: [
      { id: 'shoulder', name: 'Shoulder', kind: 'swing', odds: 65, fx: [hit(4)], text: '4 minutes' },
      { id: 'door-check', name: 'Checks the door', kind: 'other', odds: 35, fx: [{ k: 'cover', n: 6 }], text: 'He gains 6 Guard' },
    ],
    traits: [['sameTable', {}]],
  },
  'rival-books': {
    id: 'rival-books', name: 'Rival bookkeeper', pool: 'grit', hp: [38, 50], puppet: 'rivalbook',
    cycle: [['your-column'], ['carry-the-one'], ['your-column'], ['carry-the-one'], ['calls-you-in']],
    moves: [
      { id: 'your-column', name: 'Your column', kind: 'swing', fx: [hit(5)], text: '5 minutes. If it costs you anything, a mark goes on you' },
      { id: 'carry-the-one', name: 'Carry the one', kind: 'swing', fx: [hit(2, { times: 3 })], text: '2 minutes, three times. Each one that lands puts a mark on you' },
      { id: 'calls-you-in', name: 'Calls you in', kind: 'swing', fx: [hit(0, { perTab: FACES.tabMinutes })], text: `${FACES.tabMinutes} minutes for every mark on you. Then your page is clean` },
    ],
    traits: [['keepsBooks', {}]],
  },
  'wet-coat': {
    id: 'wet-coat', name: 'Man in the wet coat', pool: 'grit', hp: [46, 58], puppet: 'wetcoat',
    cycle: [['cold-hands'], ['drips'], ['pulls-you-in']],
    moves: [
      { id: 'cold-hands', name: 'Cold hands', kind: 'grab', fx: [hit(4), { k: 'lock', n: 1 }], text: "4 minutes, and one card in your next hand can't be played" },
      { id: 'drips', name: 'He only drips', kind: 'other', fx: [{ k: 'cover', n: 8 }], text: 'He gains 8 Guard' },
      { id: 'pulls-you-in', name: 'Pulls you in', kind: 'swing', fx: [hit(8)], text: '8 minutes' },
    ],
    traits: [['tide', {}]],
  },
};

export const ENCOUNTERS: Readonly<Record<string, EncounterDef>> = {
  'dock-thug': { id: 'dock-thug', name: 'Dock thug', kind: 'street', enemies: ['dock-thug'] },
  'hired-muscle': { id: 'hired-muscle', name: 'Hired muscle', kind: 'street', enemies: ['hired-muscle'] },
  pickpocket: { id: 'pickpocket', name: 'Pickpocket', kind: 'street', enemies: ['pickpocket'] },
  'knife-man': { id: 'knife-man', name: 'Knife man', kind: 'street', enemies: ['knife-man'] },
  'crooked-cop': { id: 'crooked-cop', name: 'Crooked cop', kind: 'street', enemies: ['crooked-cop'] },
  'corner-boys': { id: 'corner-boys', name: 'Corner boys', kind: 'street', enemies: ['corner-boy', 'corner-boy', 'corner-boy'], reinforce: [[2, 'corner-boy', { loop: 3 }]] },
  'cop-and-thug': { id: 'cop-and-thug', name: 'Crooked cop and a dock thug', kind: 'street', enemies: ['crooked-cop', 'dock-thug'] },
  catch: { id: 'catch', name: 'Two uniforms', kind: 'street', enemies: ['uniform', 'uniform'] },
  'deacons-men': { id: 'deacons-men', name: "The Deacon's men", kind: 'street', enemies: ['deacons-man', 'deacons-man'] },
  moreau: { id: 'moreau', name: 'Felix Moreau', kind: 'interrogation', enemies: ['moreau'] },
  'kessler-f2f': { id: 'kessler-f2f', name: 'Walt Kessler', kind: 'interrogation', enemies: ['kessler-f2f'] },
  dewey: { id: 'dewey', name: 'Dewey Malone', kind: 'interrogation', enemies: ['dewey'] },
  vivian: { id: 'vivian', name: 'Vivian Lark', kind: 'interrogation', enemies: ['vivian'] },
  whitcomb: { id: 'whitcomb', name: 'Lyle Whitcomb', kind: 'interrogation', enemies: ['whitcomb'] },
  deacon: { id: 'deacon', name: 'The Deacon', kind: 'interrogation', table: true, enemies: ['deacon', 'bodyguard', 'bodyguard'] },
  // From loop 3, in the jazz club's back room only: Another chair at the table
  'deacon-back': { id: 'deacon-back', name: 'The Deacon', kind: 'interrogation', table: true, enemies: ['deacon', 'bodyguard', 'bodyguard', 'bodyguard'] },
  // The random nobody, caught at the scene (3:15-3:45). table: a dock thug who runs in is hit with street cards.
  'nobody-1': { id: 'nobody-1', name: 'The scene', kind: 'interrogation', table: true, enemies: ['nobody-1'] },
  'nobody-2': { id: 'nobody-2', name: 'The scene', kind: 'interrogation', table: true, enemies: ['nobody-2'] },
  'nobody-3': { id: 'nobody-3', name: 'The scene', kind: 'interrogation', table: true, enemies: ['nobody-3'] },
  'nobody-4': { id: 'nobody-4', name: 'The scene', kind: 'interrogation', table: true, enemies: ['nobody-4'] },
  'nobody-5': { id: 'nobody-5', name: 'The scene', kind: 'interrogation', table: true, enemies: ['nobody-5'] },
  choirboy: { id: 'choirboy', name: 'The Choirboy', kind: 'street', enemies: ['choirboy'] },
  // Coyle and two dockhands; another every 2 turns, never more than 4 at once. Beating Coyle ends it.
  // Dec 18 (the person: Mike calls backup too often): one more every 3 turns (was 2), never more than 2 at once (was 3).
  coyle: { id: 'coyle', name: 'Iron Mike Coyle', kind: 'street', boss: true, every: [3, 'dockhand', 2], enemies: ['coyle', 'dockhand'] },
  shaw: { id: 'shaw', name: 'Mickey Shaw', kind: 'street', enemies: ['shaw'] },
  'shaw-patrol': { id: 'shaw-patrol', name: 'Mickey Shaw', kind: 'street', enemies: ['shaw-beat'] },
  'fathers-lesson': { id: 'fathers-lesson', name: 'A lesson from his father', kind: 'street', enemies: ['shaw-lesson'] },
  'old-self-denial': { id: 'old-self-denial', name: 'His old self: Denial', kind: 'interrogation', enemies: ['old-self-denial'] },
  'old-self-anger': { id: 'old-self-anger', name: 'His old self: Anger', kind: 'street', enemies: ['old-self-anger'] },
  // Dec 13: new street pool, and the ones the rule ladder / tonight cards bring (ENEMY_HOOKS)
  'washed-up-boxer': { id: 'washed-up-boxer', name: 'Washed-up boxer', kind: 'street', enemies: ['washed-up-boxer'] },
  shutterbug: { id: 'shutterbug', name: 'Shutterbug', kind: 'street', enemies: ['shutterbug'] },
  'card-sharp': { id: 'card-sharp', name: 'Card sharp', kind: 'street', enemies: ['card-sharp'] },
  'the-tail': { id: 'the-tail', name: 'The Tail', kind: 'street', type: 'ambush', enemies: ['the-tail'] },
  'vice-sergeant': { id: 'vice-sergeant', name: 'Vice sergeant', kind: 'street', enemies: ['vice-sergeant'] },
  cleaner: { id: 'cleaner', name: 'The Cleaner', kind: 'street', type: 'witness', witness: ['The witness', 26], enemies: ['cleaner'] },
  torch: { id: 'torch', name: 'The Torch', kind: 'street', type: 'timed', turns: 5, enemies: ['torch'] },
  collector: { id: 'collector', name: "Loan shark's collector", kind: 'street', enemies: ['collector'] },
  // Dec 22: more enemies
  doorman: { id: 'doorman', name: 'The doorman', kind: 'street', enemies: ['doorman'] },
  'temperance': { id: 'temperance', name: 'Temperance man', kind: 'street', enemies: ['temperance'] },
  'big-spender': { id: 'big-spender', name: 'The big spender', kind: 'street', enemies: ['big-spender'] },
  'bounty-man': { id: 'bounty-man', name: 'The bounty man', kind: 'street', enemies: ['bounty-man'] },
  'bottle-man': { id: 'bottle-man', name: 'Bottle thrower', kind: 'street', enemies: ['bottle-man'] },
  'seen-twice': { id: 'seen-twice', name: 'Man you see twice', kind: 'street', enemies: ['seen-twice'] },
  'heckler': { id: 'heckler', name: 'The heckler', kind: 'street', enemies: ['heckler'] },
  'windmill': { id: 'windmill', name: 'The windmill', kind: 'street', enemies: ['windmill'] },
  'loudmouth': { id: 'loudmouth', name: 'The loudmouth', kind: 'street', enemies: ['loudmouth'] },
  'process-server': { id: 'process-server', name: 'Process server', kind: 'street', enemies: ['process-server'] },
  'old-client': { id: 'old-client', name: 'An old client', kind: 'street', enemies: ['old-client'] },
  russo: { id: 'russo', name: 'Patrolman Russo', kind: 'street', enemies: ['russo'] },
  'bogus-cop': { id: 'bogus-cop', name: 'The bogus cop', kind: 'street', enemies: ['bogus-cop'] },
  'ia-man': { id: 'ia-man', name: 'Internal Affairs man', kind: 'street', enemies: ['ia-man'] },
  sergeant: { id: 'sergeant', name: 'The sergeant and his rookie', kind: 'street', enemies: ['rookie', 'sergeant'] },
  palooka: { id: 'palooka', name: 'The palooka', kind: 'street', enemies: ['palooka'] },
  deadbeat: { id: 'deadbeat', name: 'The deadbeat', kind: 'street', enemies: ['deadbeat'] },
  'old-money': { id: 'old-money', name: 'Old money', kind: 'street', enemies: ['old-money'] },
  'card-table': { id: 'card-table', name: 'The card table', kind: 'street', enemies: ['card-dealer', 'card-banker', 'card-lookout'] },
  'rival-books': { id: 'rival-books', name: 'Rival bookkeeper', kind: 'street', enemies: ['rival-books'] },
  'wet-coat': { id: 'wet-coat', name: 'Man in the wet coat', kind: 'street', enemies: ['wet-coat'] },
  watchman: { id: 'watchman', name: 'Night watchman', kind: 'street', enemies: ['watchman'] },
  'tall-man': { id: 'tall-man', name: 'The tall man', kind: 'street', enemies: ['tall-man'] },
  'dog-man': { id: 'dog-man', name: 'The dog man and his dog', kind: 'street', enemies: ['dog', 'dog-man'] },
  bookie: { id: 'bookie', name: 'The bookie and his muscle', kind: 'street', enemies: ['hired-muscle', 'bookie'], scale: [0.5, 0.9] },
  bagman: { id: 'bagman', name: 'The bagman', kind: 'street', type: 'timed', turns: 4, enemies: ['bagman'] },
  'powder-man': { id: 'powder-man', name: 'The powder man', kind: 'street', enemies: ['powder-man'] },
  fence: { id: 'fence', name: 'The fence', kind: 'street', type: 'timed', turns: 5, enemies: ['fence'] },
  preacher: { id: 'preacher', name: 'Street preacher', kind: 'street', enemies: ['preacher'] },
  'list-man': { id: 'list-man', name: 'Man off the list', kind: 'street', enemies: ['list-man'] },
  // ... and pairs of men the player already knows
  'pair-knife-pick': { id: 'pair-knife-pick', name: 'Knife man and a pickpocket', kind: 'street', enemies: ['knife-man', 'pickpocket'], scale: [0.65, 0.65] },
  'pair-boxer-boy': { id: 'pair-boxer-boy', name: 'Washed-up boxer and a corner boy', kind: 'street', enemies: ['washed-up-boxer', 'corner-boy'], scale: [0.65, 0.9] },
  'pair-sharp-thug': { id: 'pair-sharp-thug', name: 'Card sharp and a dock thug', kind: 'street', enemies: ['card-sharp', 'dock-thug'], scale: [0.6, 0.55] },
  'pair-cop-press': { id: 'pair-cop-press', name: 'Crooked cop and a shutterbug', kind: 'street', enemies: ['crooked-cop', 'shutterbug'], scale: [0.5, 0.7] },
  'pair-thugs': { id: 'pair-thugs', name: 'Two dock thugs', kind: 'street', enemies: ['dock-thug', 'dock-thug'], scale: [0.52, 0.52] },
};

/** Dec 22: the new faces, and the loop each one starts turning up on (two more every loop, so every early night has somebody new). */
export const NEW_FACES: { id: string; from: number; hero?: 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt' }[] = [
  { id: 'doorman', from: 2 }, { id: 'dog-man', from: 2 }, { id: 'watchman', from: 3 }, { id: 'powder-man', from: 3 },
  { id: 'tall-man', from: 4 }, { id: 'bagman', from: 4 }, { id: 'bookie', from: 5 }, { id: 'fence', from: 5 },
  { id: 'preacher', from: 3, hero: 'kessler' },
  { id: 'temperance', from: 2, hero: 'john' }, { id: 'big-spender', from: 2, hero: 'john' }, { id: 'bounty-man', from: 3, hero: 'john' }, { id: 'bottle-man', from: 3, hero: 'john' }, { id: 'seen-twice', from: 4, hero: 'john' },
  { id: 'heckler', from: 2, hero: 'pruitt' }, { id: 'process-server', from: 2, hero: 'pruitt' }, { id: 'windmill', from: 3, hero: 'pruitt' }, { id: 'loudmouth', from: 3, hero: 'pruitt' }, { id: 'old-client', from: 4, hero: 'pruitt' },
  { id: 'russo', from: 2, hero: 'ray' }, { id: 'palooka', from: 2, hero: 'ray' }, { id: 'bogus-cop', from: 3, hero: 'ray' }, { id: 'ia-man', from: 3, hero: 'ray' }, { id: 'sergeant', from: 4, hero: 'ray' },
  { id: 'deadbeat', from: 2, hero: 'nora' }, { id: 'old-money', from: 2, hero: 'nora' }, { id: 'card-table', from: 3, hero: 'nora' }, { id: 'rival-books', from: 3, hero: 'nora' }, { id: 'wet-coat', from: 4, hero: 'nora' },
];
export const PAIRS = ['pair-knife-pick', 'pair-boxer-boy', 'pair-sharp-thug', 'pair-cop-press', 'pair-thugs'] as const;

/** New street pool (Dec 13): a share of every street roll goes to one of these, weighted by lane. */
export const NEW_STREET: Record<string, [string, number][]> = {
  docks: [['washed-up-boxer', 2], ['shutterbug', 1], ['card-sharp', 1]],
  downtown: [['washed-up-boxer', 1], ['shutterbug', 2], ['card-sharp', 1]],
  market: [['washed-up-boxer', 1], ['shutterbug', 1], ['card-sharp', 2]],
  hills: [['washed-up-boxer', 1], ['shutterbug', 1], ['card-sharp', 1]],
  street: [['washed-up-boxer', 2], ['shutterbug', 1], ['card-sharp', 1]],
};

/** Enemies the loop rules bring (rule ids from data/rules.ts, the rule-ladder thread): while the rule is on, `share`% of street rolls are this fight. */
export const ENEMY_HOOKS: { rule: string; encounter: string; share: number }[] = [
  { rule: 'wary', encounter: 'the-tail', share: 20 }, // loop 4 ladder: suspects get wary, someone follows you (ambush)
  { rule: 'police-sweep', encounter: 'vice-sergeant', share: 35 },
  { rule: 'loose-ends', encounter: 'cleaner', share: 35 }, // protect a witness
  { rule: 'docks-fire', encounter: 'torch', share: 35 }, // timed
  { rule: 'collection-night', encounter: 'collector', share: 35 },
];

/** The six regular street fights, in the order the lane odds are written. */
export const STREET_ENCOUNTERS = ['dock-thug', 'hired-muscle', 'pickpocket', 'knife-man', 'crooked-cop', 'corner-boys'] as const;

/** Moreau's first lie: the one a warned (or loop 5) Moreau opens with already told. */
export const MOREAU_OPENING_LIE = 'small-lie';
