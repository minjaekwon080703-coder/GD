// Distinct moves (Dec 22, the person: certain cards should be told apart by how he moves, and enemies should move in more ways).
// The puppets' own moves are CSS classes lifted from the art boards (puppets.css, rigs.css). The moves here are written as
// poses instead, and played on the same joints with the browser's animation engine, so nothing new has to be drawn and one
// move can be used by any puppet with those joints. No rules here: art.ts says which card or enemy move plays which.
//  - A pose gives a joint's turn in degrees. Arms: 0 hangs down. An enemy faces left (an arm forward is +90, a lean forward is
//    minus); Kessler faces right (an arm forward is -90, a lean forward is plus).
//  - go is how much of the gap to the other man he crosses (0 = stands where he is, 1 = right up to him).
//  - Joints a puppet doesn't have are left out. A move always starts from, and ends in, his own resting pose.
import * as audio from './audio';
import { propPic, PROPS, type Prop } from './props';
import { shake } from './show';

/** The middle of the front fist on the heroes' rig. */
const FIST = [418, 566] as const;

type Joint = 'root' | 'torso' | 'torsoBack' | 'head' | 'hat' | 'legF' | 'shinF' | 'legN' | 'shinN' | 'legB' | 'shinB'
  | 'fu' | 'ff' | 'fh' | 'nu' | 'nf' | 'nh' | 'bu' | 'bf' | 'bh' | 'tK1' | 'tL1' | 'tR1' | 'arms'
  | 'body' | 'ul' | 'fl' | 'hl' | 'ur' | 'fr' | 'hr';
/** A turn in degrees, or [turn, x, y, size]. */
type Turn = number | [turn: number, x: number, y: number, size?: number];
type Pose = Partial<Record<Joint, Turn>>;
/** When (0 to 1 of the move), or from when to when he holds it. */
type At = number | [from: number, to: number];
type Fx = 'shake' | 'thud' | 'flash' | 'dust' | 'card' | 'bottle' | 'fire' | 'fog' | 'swish' | 'steps' | 'tear' | 'dark' | 'write' | 'papers' | 'red' | `toss:${Prop}`;
export interface Move {
  ms: number;
  /** When the blow lands, in ms. */
  land: number;
  f: [At, Pose][];
  go?: [number, number][];
  /** Which hand picture shows, and between when: an open hand, a pointed finger, the punching fist. */
  hand?: ['open' | 'point' | 'swing', number, number];
  fx?: [number, Fx][];
  /** A thing in his front hand, and between when. */
  hold?: [Prop, number, number];
  /** Fade into the dark and back (the Tail): [when, how much of him shows]. */
  fade?: [number, number][];
}

// ------------------------------------------------------------ Kessler's own (street)
const K: Record<string, Move> = {
  // a wide swing from the hip that comes round at the jaw
  hook: { ms: 950, land: 430, hand: ['swing', 0.2, 0.7], go: [[0.2, -0.05], [0.42, 0.8], [0.62, 0.8]], fx: [[0.3, 'swish']],
    f: [[0.24, { torso: -7, torsoBack: -3, head: 1, fu: 52, ff: -48, bu: -20, bf: -70 }], [0.4, { torso: 4, torsoBack: 2, fu: -62, ff: -58 }], [[0.47, 0.6], { torso: 10, torsoBack: 4, head: 8, fu: -98, ff: -42, bu: 14, bf: -40 }]] },
  // drops low and digs one in under the ribs
  body: { ms: 1000, land: 460, hand: ['swing', 0.2, 0.72], go: [[0.22, 0.3], [0.44, 0.92], [0.64, 0.92]],
    f: [[0.24, { root: [0, 0, 46], torso: 12, torsoBack: 5, head: 0, legF: -26, shinF: 34, legB: 18, shinB: 16, fu: 40, ff: -96, bu: -34, bf: -86 }],
      [[0.46, 0.62], { root: [0, 0, 60], torso: 19, torsoBack: 8, head: -4, legF: -34, shinF: 40, legB: 26, shinB: 10, fu: -58, ff: -22, bu: -30, bf: -90 }]] },
  // sinks, then comes up under the chin with everything he has
  uppercut: { ms: 1150, land: 540, hand: ['swing', 0.2, 0.76], go: [[0.3, 0.7], [0.45, 0.95], [0.7, 0.95]], fx: [[0.4, 'swish'], [0.47, 'shake']],
    f: [[[0.28, 0.36], { root: [0, 0, 70], torso: 16, torsoBack: 7, head: 8, legF: -34, shinF: 44, legB: 22, shinB: 20, fu: 34, ff: -40 }],
      [[0.5, 0.66], { root: [0, 0, -46], torso: -7, torsoBack: -3, head: -8, legF: -8, shinF: 6, legB: 14, shinB: 8, fu: -150, ff: -26, bu: 24, bf: -30 }]] },
  // left, right: two clean ones, each with the other hand
  onetwo: { ms: 1050, land: 330, hand: ['swing', 0.18, 0.85], go: [[0.24, 0.7], [0.72, 0.78]], fx: [[0.24, 'swish'], [0.46, 'swish']],
    f: [[0.16, { torso: -3, fu: -40, ff: -90, bu: -40, bf: -100 }], [[0.31, 0.36], { torso: 6, torsoBack: 3, fu: -90, ff: 0, bu: -40, bf: -104 }],
      [[0.53, 0.64], { torso: 12, torsoBack: 5, fu: -34, ff: -100, bu: -92, bf: -4 }]] },
  // four short ones, too fast to count
  flurry: { ms: 1150, land: 300, hand: ['swing', 0.1, 0.9], go: [[0.2, 0.78], [0.84, 0.86]], fx: [[0.2, 'swish'], [0.4, 'swish'], [0.6, 'swish']],
    f: [[0.12, { torso: 4, torsoBack: 2, fu: -44, ff: -92, bu: -44, bf: -96 }], [0.25, { torso: 7, fu: -92, ff: 0, bu: -40, bf: -104 }], [0.38, { torso: 10, fu: -40, ff: -100, bu: -94, bf: -4 }],
      [0.51, { torso: 7, fu: -98, ff: 4, bu: -40, bf: -104 }], [0.64, { torso: 11, fu: -40, ff: -100, bu: -100, bf: 0 }], [0.78, { torso: 12, torsoBack: 5, fu: -90, ff: 0, bu: -46, bf: -100 }]] },
  // the big one: a slow wind-up, then all his weight behind it
  haymaker: { ms: 1500, land: 820, hand: ['swing', 0.12, 0.84], go: [[0.36, -0.12], [0.44, -0.12], [0.55, 0.96], [0.76, 0.96]], fx: [[0.46, 'steps'], [0.5, 'swish'], [0.55, 'shake'], [0.55, 'dust']],
    f: [[[0.32, 0.43], { root: [-3, 0, 14], torso: -14, torsoBack: -6, head: -4, hat: -2, legF: -12, shinF: 14, legB: 12, fu: 118, ff: -40, bu: -48, bf: -60, tR1: -4, tL1: -3 }],
      [[0.56, 0.72], { root: [4, 0, 18], torso: 20, torsoBack: 8, head: 10, hat: 4, legF: -28, shinF: 20, legB: 30, shinB: 6, fu: -108, ff: -8, bu: 46, bf: -20, tR1: 9, tL1: 7, tK1: 12 }]] },
  // runs right through the lot of them, arms wide
  sweep: { ms: 1400, land: 560, hand: ['swing', 0.2, 0.8], go: [[0.2, -0.05], [0.42, 0.7], [0.62, 1.08], [0.74, 1.08]], fx: [[0.22, 'steps'], [0.38, 'swish'], [0.42, 'shake'], [0.58, 'swish']],
    f: [[0.18, { torso: -6, fu: 40, ff: -30, bu: 30, bf: -30 }], [0.38, { torso: 16, torsoBack: 6, legF: -26, legB: 26, fu: -104, ff: -14, bu: 40, bf: -30, tK1: 10 }],
      [0.56, { torso: 14, torsoBack: 6, legF: 16, legB: -20, fu: -30, ff: -60, bu: -108, bf: -10 }], [0.7, { torso: 10, legF: -12, legB: 12, fu: -70, ff: -30, bu: -60, bf: -40 }]] },
  // hands stay down, the boot goes up
  kick: { ms: 1050, land: 500, go: [[0.26, 0.62], [0.46, 0.82], [0.66, 0.82]], fx: [[0.4, 'swish'], [0.48, 'thud']],
    f: [[0.3, { root: [0, 0, 8], torso: 2, legF: -52, shinF: 78, legB: 6, fu: 16, ff: -40, bu: 18, bf: -40, tR1: -22 }],
      [[0.48, 0.6], { root: [-3, 0, 0], torso: -14, torsoBack: -5, head: 4, legF: -86, shinF: 4, legB: 14, shinB: 4, fu: 34, ff: -40, bu: 36, bf: -34, tR1: -44, tL1: -8 }]] },
  // steps in close and puts his forehead into it
  headbutt: { ms: 850, land: 380, go: [[0.26, 1.02], [0.62, 1.1]], fx: [[0.45, 'thud']],
    f: [[0.24, { torso: -8, torsoBack: -3, head: -14, hat: -3, fu: -58, ff: -50, bu: -62, bf: -44 }], [[0.44, 0.58], { torso: 15, torsoBack: 6, head: 30, hat: 6, fu: -52, ff: -60, bu: -56, bf: -56 }]] },
  // something heavy, both hands, over his head and down
  smash: { ms: 1250, land: 640, hand: ['swing', 0.1, 0.84], go: [[0.3, 0.45], [0.42, 0.5], [0.52, 0.94], [0.74, 0.94]], fx: [[0.46, 'swish'], [0.51, 'shake'], [0.52, 'dust']],
    f: [[[0.3, 0.42], { root: [-2, 0, -10], torso: -10, torsoBack: -4, head: -8, fu: -196, ff: -28, bu: -190, bf: -34 }],
      [[0.52, 0.68], { root: [3, 0, 26], torso: 24, torsoBack: 10, head: 12, legF: -22, shinF: 22, legB: 20, fu: -76, ff: 6, bu: -72, bf: 4 }]] },
  // gets hold of him and hangs on
  clinch: { ms: 1500, land: 600, go: [[0.32, 1.12], [0.46, 1.08], [0.56, 1.14], [0.66, 1.08], [0.76, 1.12]], fx: [[0.12, 'steps'], [0.36, 'thud']],
    f: [[0.26, { torso: 8, torsoBack: 3, fu: -84, ff: -10, bu: -80, bf: -10 }], [[0.38, 0.76], { torso: 14, torsoBack: 6, head: 16, fu: -66, ff: -62, bu: -60, bf: -70 }]] },
  // the punch goes by where his head was
  slip: { ms: 1150, land: 480, go: [[0.4, -0.1], [0.62, 0.06]], fx: [[0.3, 'swish']],
    f: [[[0.32, 0.46], { root: [-5, -10, 54], torso: -15, torsoBack: -6, head: -8, legF: -26, shinF: 34, legB: 12, shinB: 26, fu: -46, ff: -92, bu: -40, bf: -100 }], [0.68, { root: [0, 6, 18], torso: 9, torsoBack: 4, head: 6, fu: -56, ff: -86, bu: -48, bf: -96 }]] },
  // both forearms up in front of his face
  guard: { ms: 1500, land: 400, fx: [[0.2, 'thud']],
    f: [[[0.22, 0.74], { root: [0, 0, 16], torso: 5, torsoBack: 2, head: 12, legF: -12, shinF: 14, legB: 10, fu: -62, ff: -92, bu: -66, bf: -92 }]] },
  // down on one knee, waiting
  possum: { ms: 1700, land: 600, fx: [[0.3, 'thud'], [0.3, 'dust']],
    f: [[[0.3, 0.7], { root: [3, 0, 128], torso: 20, torsoBack: 8, head: 20, legF: -78, shinF: 88, legB: 20, shinB: 78, fu: -14, ff: -20, bu: -30, bf: -30, tR1: -20 }], [0.84, { root: [0, 0, 40], torso: 8, head: 2, legF: -30, shinF: 36, legB: 10, shinB: 26 }]] },
  // three long strides and a hand on the collar
  chase: { ms: 1250, land: 620, hand: ['swing', 0.4, 0.8], go: [[0.1, 0.05], [0.5, 1.05], [0.72, 1.05]], fx: [[0.06, 'steps'], [0.48, 'thud']],
    f: [[0.14, { torso: 14, torsoBack: 5, legF: -34, shinF: 26, legB: 28, shinB: 22, fu: 26, ff: -70, bu: -44, bf: -60, tK1: 10 }], [0.28, { torso: 16, torsoBack: 6, legF: 24, shinF: 26, legB: -30, shinB: 20, fu: -44, ff: -60, bu: 26, bf: -60, tK1: 14 }],
      [0.42, { torso: 16, legF: -34, shinF: 18, legB: 28, shinB: 20, fu: 20, ff: -60, bu: -40, bf: -60, tK1: 14 }], [[0.52, 0.7], { torso: 13, torsoBack: 5, legF: -18, legB: 18, fu: -94, ff: 0, bu: -20, bf: -50 }]] },
  // shoulders roll, fists come up: he means it now
  mean: { ms: 1500, land: 500, hand: ['swing', 0.24, 0.8], fx: [[0.34, 'thud'], [0.56, 'thud']],
    f: [[0.18, { torso: -4, torsoBack: -2, head: -6, fu: 14, ff: -20, bu: 14, bf: -20 }], [0.36, { torso: 5, head: 12, fu: -46, ff: -78, bu: -34, bf: -84 }], [0.46, { fu: -34, ff: -96, bu: -46, bf: -70 }], [[0.58, 0.76], { torso: 6, torsoBack: 3, head: 12, fu: -48, ff: -78, bu: -36, bf: -84 }]] },
  // Calm took all of it: a quick cover-up instead of a stagger
  block: { ms: 620, land: 0, fx: [[0.12, 'thud']],
    f: [[[0.16, 0.5], { root: [-1, -10, 8], torso: -4, torsoBack: -2, head: 12, fu: -64, ff: -94, bu: -68, bf: -90 }]] },
  // a bad one: knocked off his feet's line and back again
  stagger: { ms: 1250, land: 0, go: [[0.2, -0.22], [0.5, -0.16]], fx: [[0.02, 'shake'], [0.22, 'steps']],
    f: [[0.16, { root: [-6, 0, 10], torso: -16, torsoBack: -6, head: -16, hat: -5, legF: -20, legB: 8, shinB: 22, fu: -48, ff: -36, bu: -40, bf: -30 }],
      [0.42, { root: [2, 0, 34], torso: 14, torsoBack: 5, head: 14, legF: -14, shinF: 28, legB: 16, shinB: 14, fu: -18, ff: -40, bu: -44, bf: -64 }], [0.7, { root: [0, 0, 12], torso: 6, head: 8 }]] },
  // small things while you think
  'fidget-hat': { ms: 1700, land: 0, f: [[[0.3, 0.62], { torso: -1, head: 9, bu: -112, bf: -106, bh: -10 }]] },
  'fidget-roll': { ms: 1400, land: 0, f: [[0.3, { torso: -3, head: 0, fu: 8, ff: -14, bu: 10, bf: -14 }], [0.6, { torso: 3, head: 9, fu: -6, bu: -6 }]] },
  'fidget-watch': { ms: 1900, land: 0, f: [[[0.26, 0.7], { torso: 2, head: 17, bu: -34, bf: -84, bh: -8 }]] },
};

// ------------------------------------------------------------ the other four heroes' signature cards (street; they face right on Kessler's joints)
// Ray, the two-step: the badge in one hand, the street in the other
const R: Record<string, Move> = {
  // plants himself between them and everyone else, badge up
  tin: { ms: 1350, land: 460, hold: ['badge', 0.08, 0.9], go: [[0.28, 0.3], [0.74, 0.3]], fx: [[0.3, 'thud']],
    f: [[0.16, { torso: 4, fu: 20, ff: -70 }], [[0.32, 0.72], { root: [0, 0, -6], torso: -3, head: 2, legF: -14, legB: 14, fu: -86, ff: -10, bu: 34, bf: -24 }]] },
  // one hand moves him back, the other makes sure
  serve: { ms: 1150, land: 560, hand: ['swing', 0.34, 0.78], go: [[0.22, 0.72], [0.4, 0.8], [0.5, 0.96], [0.66, 0.96]], fx: [[0.27, 'thud'], [0.42, 'swish']],
    f: [[0.14, { torso: -4, bu: -40, bf: -100, fu: 10, ff: -80 }], [[0.27, 0.33], { torso: 11, torsoBack: 5, bu: -94, bf: 0, fu: 16, ff: -90 }], [[0.49, 0.62], { torso: 15, torsoBack: 6, head: 6, legF: -22, legB: 24, fu: -98, ff: 0, bu: -24, bf: -90 }]] },
  // hold still. Turn around. One, two
  cuff: { ms: 1600, land: 900, hold: ['cuffs', 0.06, 0.88], go: [[0.3, 0.84], [0.76, 0.86]], fx: [[0.06, 'steps'], [0.32, 'thud'], [0.56, 'shake'], [0.68, 'thud']],
    f: [[0.16, { torso: 6, fu: 24, ff: -60, bu: -40, bf: -60 }], [[0.32, 0.42], { torso: 13, torsoBack: 5, bu: -92, bf: -4, fu: -128, ff: -20 }], [[0.56, 0.64], { torso: 20, torsoBack: 8, head: 10, bu: -70, bf: -30, fu: -84, ff: 6 }], [0.74, { torso: 16, head: 14, bu: -82, bf: -14, fu: -66, ff: -30 }]] },
  // badge, fist, badge: then the arm goes further than an arm should
  longarm: { ms: 1550, land: 920, hold: ['badge', 0.04, 0.42], hand: ['swing', 0.44, 0.82], go: [[0.14, 0.2], [0.3, 0.42], [0.46, 0.42], [0.59, 0.86], [0.75, 0.86]], fx: [[0.12, 'thud'], [0.3, 'swish'], [0.52, 'steps'], [0.59, 'shake']],
    f: [[[0.12, 0.18], { torso: -2, fu: -86, ff: -8, bu: 20, bf: -50 }], [[0.3, 0.35], { torso: 10, fu: 10, ff: -80, bu: -94, bf: 0 }], [0.46, { root: [-3, 0, 10], torso: -12, torsoBack: -5, fu: 60, ff: -70, bu: -60, bf: -50, legF: -8, legB: 14 }],
      [[0.59, 0.73], { root: [3, 0, 54], torso: 21, torsoBack: 8, head: -8, legF: -46, shinF: 40, legB: 44, shinB: 4, fu: [-108, 0, 0, 1.14], ff: 0, bu: 60, bf: -20 }]] },
  // hop: the other foot, the other hand
  switch: { ms: 1000, land: 480, go: [[0.24, 0.3], [0.47, 0.9], [0.62, 0.9]], fx: [[0.3, 'steps'], [0.4, 'swish']],
    f: [[0.14, { root: [0, 0, 18], legF: -24, shinF: 26, legB: 16, shinB: 14, fu: -50, ff: -96, bu: -34, bf: -92 }], [0.28, { root: [0, 0, -30], legF: 10, legB: -10, torso: -4 }], [[0.47, 0.6], { root: [0, 0, 6], torso: 17, torsoBack: 7, head: 8, legF: 26, shinF: 6, legB: -28, shinB: 12, fu: -30, ff: -108, bu: -104, bf: 2 }]] },
  // the badge goes over in his fingers: one face, the other face
  flip: { ms: 1150, land: 520, hold: ['badge', 0.04, 0.92], go: [[0.44, 0.4], [0.7, 0.4]], fx: [[0.22, 'swish'], [0.45, 'thud']],
    f: [[0.18, { torso: -3, head: 14, fu: -30, ff: -100, fh: 0 }], [0.36, { fu: -36, ff: -104, fh: -350, head: 12 }], [[0.46, 0.68], { torso: 9, head: 2, fu: -98, ff: -4, fh: -360 }], [0.98, { fh: -360 }]] },
  // bob, weave, and then the one from the title fight
  knockout: { ms: 1950, land: 1230, hand: ['swing', 0.4, 0.86], go: [[0.16, 0.4], [0.32, 0.52], [0.52, 0.6], [0.63, 1], [0.8, 1]], fx: [[0.1, 'steps'], [0.26, 'steps'], [0.42, 'dark'], [0.57, 'swish'], [0.63, 'shake'], [0.64, 'dust']],
    f: [[0.14, { root: [-6, -14, 44], torso: -8, legF: -26, shinF: 34, legB: 14, shinB: 20, fu: -46, ff: -100, bu: -44, bf: -100 }], [0.28, { root: [6, 14, 50], torso: 13, legF: -28, shinF: 36, legB: 18, shinB: 20, fu: -46, ff: -100, bu: -44, bf: -100 }],
      [[0.42, 0.52], { root: [-4, 0, 34], torso: -17, torsoBack: -7, head: -6, legF: -8, shinF: 20, legB: 18, shinB: 20, fu: 104, ff: -56, bu: -56, bf: -80 }], [[0.63, 0.76], { root: [5, 20, -20], torso: 24, torsoBack: 10, head: 12, legF: -32, shinF: 14, legB: 42, shinB: 10, fu: -120, ff: -6, bu: 54, bf: -20 }]] },
};
// Nora, the slow debt: she hardly raises a hand
const N: Record<string, Move> = {
  // finds the page, runs down the column, and calls all of it in
  callin: { ms: 1950, land: 1180, hold: ['ledger', 0.04, 0.92], go: [[0.5, 0], [0.61, 0.4], [0.8, 0.4]], fx: [[0.16, 'write'], [0.3, 'write'], [0.6, 'papers'], [0.61, 'shake']],
    f: [[0.14, { torso: 3, head: 16, fu: -46, ff: -78, bu: -44, bf: -96 }], [0.24, { bu: -38, bf: -74, head: 14 }], [0.36, { bu: -30, bf: -62, head: 18 }], [0.48, { torso: -9, torsoBack: -4, head: -6, fu: -136, ff: -22, bu: 10, bf: -30 }], [[0.61, 0.76], { torso: 13, torsoBack: 5, head: 5, fu: -88, ff: 2, bu: 26, bf: -20 }]] },
  // signs it, folds it, and lets it go across the street
  notice: { ms: 1450, land: 760, hold: ['letter', 0.06, 0.47], go: [[0.3, 0.08], [0.8, 0.08]], fx: [[0.1, 'write'], [0.22, 'write'], [0.47, 'toss:letter']],
    f: [[0.12, { torso: 2, head: 16, fu: -40, ff: -84, bu: -46, bf: -88 }], [0.18, { bu: -40, bf: -80 }], [0.24, { bu: -46, bf: -88 }], [0.36, { torso: -6, head: 2, fu: 10, ff: -128 }], [[0.48, 0.66], { torso: 8, head: 2, fu: -98, ff: 6, bu: -4, bf: -14 }]] },
  // close enough to be polite; when she steps back she has something of his
  pocket: { ms: 1650, land: 700, hold: ['bills', 0.5, 0.94], go: [[0.32, 1.06], [0.5, 1.06], [0.68, 0.12], [0.86, 0.06]], fx: [[0.04, 'steps'], [0.42, 'write'], [0.54, 'steps']],
    f: [[0.24, { torso: 4, head: -4, fu: -20, ff: -20 }], [[0.36, 0.48], { torso: 11, torsoBack: 4, head: -8, fu: -56, ff: -10, bu: -86, bf: -20 }], [[0.7, 0.86], { torso: -2, head: 14, fu: -34, ff: -106, bu: -6, bf: -10 }]] },
  // twenty pounds of church receipts on a leather strap
  handbag: { ms: 1300, land: 630, hold: ['handbag', 0.03, 0.95], go: [[0.28, 0.3], [0.48, 0.7], [0.64, 0.7]], fx: [[0.36, 'swish'], [0.48, 'shake'], [0.49, 'papers']],
    f: [[0.3, { root: [-2, 0, 8], torso: -14, torsoBack: -6, head: -2, fu: 100, ff: -14, bu: -40, bf: -40 }], [0.4, { torso: 4, fu: -10, ff: -4 }], [[0.48, 0.6], { root: [2, 0, 8], torso: 17, torsoBack: 7, head: 8, fu: -106, ff: -6, bu: 34, bf: -20 }], [0.76, { torso: 4, fu: -14, ff: -4 }]] },
  // the beads go up, the street goes dark, and she names him
  judgement: { ms: 2100, land: 1250, hold: ['rosary', 0.05, 0.94], fx: [[0.14, 'dark'], [0.6, 'shake']],
    f: [[0.12, { torso: 5, head: 20, fu: -40, ff: -96, bu: -44, bf: -96 }], [[0.32, 0.5], { root: [0, 0, -12], torso: -6, torsoBack: -2, head: -12, fu: -124, ff: -14, bu: -18, bf: -30 }], [[0.6, 0.8], { root: [0, 0, 0], torso: 9, torsoBack: 4, head: 6, fu: -94, ff: 2, bu: 10, bf: -10 }]] },
  // her arms come up and the bay comes up with them
  tide: { ms: 2350, land: 1500, go: [[0.52, 0], [0.64, 0.3], [0.8, 0.3]], fx: [[0.12, 'fog'], [0.62, 'swish'], [0.64, 'shake']],
    f: [[0.14, { torso: 9, torsoBack: 4, head: 20, fu: 20, ff: -6, bu: 24, bf: -6 }], [[0.44, 0.52], { root: [0, 0, -20], torso: -9, torsoBack: -4, head: -14, fu: -158, ff: -14, bu: -150, bf: -14 }], [[0.64, 0.8], { root: [2, 0, 8], torso: 16, torsoBack: 6, head: 8, fu: -88, ff: 4, bu: -82, bf: 4 }]] },
};
// John, all in: he drinks, he leads with his face, and then he throws whatever is left
const J: Record<string, Move> = {
  swig: { ms: 1350, land: 560, hold: ['rye', 0.04, 0.95], f: [[0.14, { torso: 2, head: 4, fu: -20, ff: -60 }], [[0.32, 0.62], { root: [-3, 0, 0], torso: -9, torsoBack: -4, head: -24, fu: -66, ff: -112, fh: -112, bu: 14, bf: -20 }], [0.8, { torso: 5, head: 12, fu: -10, ff: -40, fh: 0 }]] },
  // finishes the bottle, then finishes him with it
  lastorders: { ms: 1950, land: 1210, hold: ['rye', 0.02, 0.62], go: [[0.3, 0.05], [0.44, 0.2], [0.62, 0.94], [0.78, 0.94]], fx: [[0.4, 'steps'], [0.56, 'swish'], [0.62, 'tear'], [0.62, 'shake'], [0.63, 'dust']],
    f: [[[0.12, 0.28], { root: [-3, 0, 0], torso: -10, torsoBack: -4, head: -26, fu: -66, ff: -112, fh: -112 }], [0.38, { torso: 9, head: 16, fu: -10, ff: -30, fh: 0, bu: -60, bf: -80 }], [[0.48, 0.52], { root: [-4, 0, 6], torso: -13, torsoBack: -6, head: -6, legF: -16, legB: 10, fu: -196, ff: -34, bu: 30, bf: -50 }],
      [[0.62, 0.74], { root: [6, 0, 34], torso: 25, torsoBack: 10, head: 14, legF: -32, shinF: 28, legB: 32, fu: -78, ff: 4, bu: 50, bf: -20 }]] },
  // lets one land so he can be close enough to answer it
  bleed: { ms: 1400, land: 740, hand: ['swing', 0.3, 0.8], go: [[0.14, -0.1], [0.28, -0.08], [0.53, 1.04], [0.7, 1.04]], fx: [[0.06, 'thud'], [0.06, 'red'], [0.42, 'swish'], [0.53, 'shake']],
    f: [[[0.1, 0.16], { root: [-8, 0, 6], torso: -17, torsoBack: -7, head: -24, hat: -6, legB: 12, fu: 20, ff: -20, bu: 26, bf: -16 }], [0.32, { root: [0, 0, 22], torso: 6, head: 22, fu: 62, ff: -84, bu: -30, bf: -70 }], [[0.53, 0.66], { root: [4, 0, 20], torso: 22, torsoBack: 9, head: 24, legF: -30, shinF: 20, legB: 34, fu: -104, ff: -8, bu: 40, bf: -30 }]] },
  // arms out, chin out: go on, then
  chin: { ms: 1800, land: 560, go: [[0.24, 0.24], [0.8, 0.24]], fx: [[0.08, 'steps'], [0.32, 'thud']],
    f: [[[0.26, 0.76], { root: [3, 0, 6], torso: 9, torsoBack: 4, head: -20, legF: -16, legB: 16, fu: 42, ff: -34, bu: 50, bf: -34 }], [0.44, { ff: -80, bf: -80 }], [0.54, { ff: -34, bf: -34 }], [0.64, { ff: -84, bf: -84 }]] },
  // the bottle, the mug, the shoes, the stool
  everything: { ms: 2100, land: 640, go: [[0.2, 0.06], [0.6, 0.2], [0.84, 0.12]], fx: [[0.09, 'toss:rye'], [0.2, 'toss:mug'], [0.31, 'toss:shoes'], [0.33, 'tear'], [0.44, 'toss:stool'], [0.66, 'shake'], [0.68, 'dust']],
    f: [[0.05, { torso: -10, fu: -190, ff: -30 }], [0.11, { torso: 14, torsoBack: 5, head: 6, fu: -80, ff: 0 }], [0.16, { torso: -4, bu: -186, bf: -30, fu: 10 }], [0.22, { torso: 16, bu: -80, bf: 0 }], [0.27, { torso: -8, fu: -190, ff: -30, bu: 20 }], [0.33, { torso: 16, fu: -78, ff: 0 }],
      [0.4, { root: [-4, 0, 10], torso: -15, torsoBack: -6, fu: -186, ff: -30, bu: -180, bf: -34 }], [0.47, { root: [6, 0, 20], torso: 25, torsoBack: 10, head: 12, legF: -30, shinF: 20, legB: 30, fu: -70, ff: 6, bu: -66, bf: 6 }], [0.64, { root: [-3, 0, 20], torso: 10, head: 20, legF: -6, legB: 8, fu: -6, ff: -16, bu: -10, bf: -20 }]] },
  // goes down. Doesn't stay down
  laststand: { ms: 2500, land: 1660, hand: ['swing', 0.5, 0.86], go: [[0.5, 0.05], [0.6, 0.3], [0.665, 1.02], [0.8, 1.02]], fx: [[0.12, 'thud'], [0.12, 'dust'], [0.12, 'red'], [0.4, 'steps'], [0.6, 'swish'], [0.665, 'shake'], [0.67, 'dust']],
    f: [[[0.13, 0.32], { root: [4, 0, 130], torso: 25, torsoBack: 10, head: 26, legF: -78, shinF: 88, legB: 20, shinB: 78, fu: -24, ff: -6, bu: -30, bf: -10 }], [0.42, { root: [2, 0, 70], torso: 18, head: 6, legF: -50, shinF: 56, legB: 16, shinB: 44, fu: -40, ff: -20 }],
      [[0.52, 0.57], { root: [-4, 0, 14], torso: -14, torsoBack: -6, head: -4, legF: -10, shinF: 12, legB: 12, shinB: 6, fu: 116, ff: -46, bu: -50, bf: -60 }], [[0.665, 0.78], { root: [5, 0, 18], torso: 24, torsoBack: 10, head: 14, legF: -32, shinF: 20, legB: 36, shinB: 6, fu: -112, ff: -6, bu: 50, bf: -20 }]] },
};
// Pruitt, the survivor: a lawyer in a street fight, and it is the other man who gets tired
const P: Record<string, Move> = {
  // squares his papers, straightens up, and puts the whole case flat on the man's chest
  rests: { ms: 1600, land: 900, hold: ['folder', 0.04, 0.94], go: [[0.4, 0.04], [0.56, 0.74], [0.74, 0.74]], fx: [[0.16, 'thud'], [0.28, 'thud'], [0.44, 'steps'], [0.565, 'shake'], [0.57, 'papers']],
    f: [[0.12, { head: 16, fu: -36, ff: -84, bu: -40, bf: -92 }], [0.17, { fu: -30, ff: -80 }], [0.23, { fu: -36, ff: -88 }], [0.29, { fu: -30, ff: -80 }], [0.4, { root: [0, 0, -8], torso: -7, torsoBack: -3, head: -8, fu: -10, ff: -110, bu: 10, bf: -20 }], [[0.565, 0.72], { torso: 11, torsoBack: 5, head: 2, legF: -18, legB: 18, fu: -88, ff: 0, bu: 16, bf: -20 }]] },
  // walks it up, walks it back, turns, and points
  closing: { ms: 2500, land: 1660, hand: ['point', 0.58, 0.88], go: [[0.14, 0.22], [0.2, 0.22], [0.36, -0.12], [0.44, -0.12], [0.66, 0.62], [0.84, 0.62]], fx: [[0.02, 'steps'], [0.22, 'steps'], [0.48, 'steps'], [0.66, 'papers'], [0.665, 'shake']],
    f: [[0.07, { legF: -18, legB: 18, torso: 3, bu: 26, bf: -50 }], [[0.15, 0.2], { legF: 0, legB: 0, torso: -2, head: -6, fu: -60, ff: -40, bu: 30, bf: -60 }], [0.28, { legF: 16, legB: -16, torso: -3, head: 14, fu: 20, ff: -60 }], [[0.37, 0.44], { legF: 0, legB: 0, torso: -4, head: -4, fu: -50, ff: -70, bu: -56, bf: -60 }],
      [0.55, { legF: -22, legB: 22, torso: 2, fu: -170, ff: -10, bu: 20, bf: -40 }], [[0.665, 0.82], { torso: 15, torsoBack: 6, head: 6, legF: -20, legB: 22, fu: -94, ff: 2, bu: 34, bf: -50 }]] },
  // a finger to his lips. Then the order, over the other man's mouth
  gag: { ms: 1650, land: 930, hold: ['subpoena', 0.42, 0.6], go: [[0.4, 0.2], [0.56, 0.76], [0.72, 0.76]], fx: [[0.4, 'write'], [0.565, 'thud'], [0.58, 'tear']],
    f: [[[0.16, 0.34], { torso: 3, head: 6, fu: -46, ff: -142, bu: 6, bf: -16 }], [0.46, { torso: -8, fu: 20, ff: -90 }], [[0.565, 0.7], { torso: 13, torsoBack: 5, head: 4, legF: -20, legB: 20, fu: -108, ff: -6, bu: -20, bf: -40 }]] },
  // out of the inside pocket and into his hand before he knows what it is
  countersuit: { ms: 1500, land: 760, hold: ['subpoena', 0.24, 0.56], go: [[0.3, 0.1], [0.5, 0.82], [0.62, 0.82], [0.82, 0.02]], fx: [[0.2, 'write'], [0.36, 'steps'], [0.52, 'thud'], [0.66, 'steps']],
    f: [[0.2, { torso: -2, head: 12, fu: -20, ff: -124 }], [0.32, { torso: -4, head: 2, fu: 6, ff: -96 }], [[0.51, 0.6], { torso: 12, torsoBack: 5, head: 2, legF: -18, legB: 18, fu: -76, ff: -6 }], [[0.76, 0.86], { torso: -4, head: -6, fu: -4, ff: -14, bu: -60, bf: -114 }]] },
  // bad dog. Bad dog. Bad dog
  newspaper: { ms: 1450, land: 880, hold: ['newspaper', 0.03, 0.95], go: [[0.2, 0.62], [0.76, 0.76]], fx: [[0.22, 'swish'], [0.27, 'thud'], [0.41, 'swish'], [0.45, 'thud'], [0.57, 'swish'], [0.61, 'shake']],
    f: [[0.17, { torso: -5, fu: -150, ff: -40, bu: 14, bf: -40 }], [0.27, { torso: 11, head: 6, fu: -84, ff: 6 }], [0.36, { torso: -2, fu: -146, ff: -40 }], [0.45, { torso: 13, head: 8, fu: -78, ff: 6 }], [0.53, { torso: -9, torsoBack: -4, head: -4, fu: -172, ff: -40 }], [[0.61, 0.74], { torso: 19, torsoBack: 8, head: 12, legF: -20, legB: 22, fu: -72, ff: 8, bu: 30, bf: -40 }]] },
  // a hand to his heart, and flat on his face; one look up to see if it is working
  dead: { ms: 2600, land: 760, fx: [[0.06, 'thud'], [0.29, 'thud'], [0.29, 'dust']],
    f: [[0.12, { root: [-4, 0, 0], torso: -6, head: -18, fu: -30, ff: -122, bu: -150, bf: -20 }], [[0.3, 0.74], { root: [84, -70, -10], torso: 2, head: 4, legF: -4, shinF: 6, legB: 6, shinB: 4, fu: -160, ff: -20, bu: 12, bf: -10 }], [0.5, { head: -16 }], [0.58, { head: 4 }]] },
};

// ------------------------------------------------------------ on the street (they face left)
const E: Record<string, Move> = {
  jab: { ms: 850, land: 330, hand: ['swing', 0.16, 0.7], go: [[0.2, 0.55], [0.38, 0.92], [0.55, 0.92]], fx: [[0.3, 'swish']],
    f: [[0.18, { torso: 4, legF: -8, legN: 8, nu: 44, nf: 104, fu: 40, ff: 100 }], [[0.38, 0.52], { torso: -10, head: -5, legF: -14, legN: 16, nu: 92, nf: 2, fu: 40, ff: 104 }]] },
  onetwo: { ms: 1250, land: 380, hand: ['swing', 0.14, 0.86], go: [[0.22, 0.7], [0.32, 0.9], [0.74, 0.98]], fx: [[0.25, 'swish'], [0.5, 'swish']],
    f: [[0.16, { torso: 4, nu: 40, nf: 104, fu: 40, ff: 104 }], [[0.31, 0.37], { torso: -8, nu: 92, nf: 2, fu: 38, ff: 108 }], [[0.56, 0.68], { torso: -15, head: -6, legF: -14, legN: 18, nu: 36, nf: 108, fu: 94, ff: 2 }]] },
  haymaker: { ms: 1550, land: 840, hand: ['swing', 0.12, 0.84], go: [[0.36, -0.12], [0.44, -0.12], [0.55, 0.98], [0.74, 0.98]], fx: [[0.44, 'steps'], [0.5, 'swish'], [0.55, 'shake'], [0.55, 'dust']],
    f: [[[0.32, 0.43], { root: [3, 0, 10], torso: 17, head: 8, legF: 6, legN: -10, nu: -136, nf: 44, fu: 46, ff: 50 }], [[0.55, 0.7], { root: [-4, 0, 16], torso: -24, head: -10, legF: -22, shinF: 10, legN: 26, nu: 102, nf: 6, fu: -44, ff: 20 }]] },
  // in close and holds on, rocking
  clinch: { ms: 1550, land: 600, hand: ['open', 0.1, 0.8], go: [[0.32, 1.12], [0.48, 1.06], [0.6, 1.14], [0.76, 1.08]], fx: [[0.1, 'steps'], [0.36, 'thud']],
    f: [[0.24, { torso: -10, nu: 86, nf: 8, fu: 82, ff: 8 }], [[0.38, 0.76], { torso: -14, head: -12, legF: -10, legN: 14, nu: 66, nf: 62, fu: 60, ff: 70 }]] },
  elbow: { ms: 900, land: 420, go: [[0.24, 0.6], [0.46, 1.06], [0.62, 1.06]], fx: [[0.45, 'thud']],
    f: [[0.24, { torso: 14, head: 8, nu: 30, nf: 130 }], [[0.46, 0.6], { torso: -18, head: -6, legF: -16, legN: 20, nu: 108, nf: 132 }]] },
  // the camera comes up; the whole street goes white
  flashbulb: { ms: 1350, land: 680, hand: ['open', 0.1, 0.8], go: [[0.3, 0.35], [0.74, 0.35]], fx: [[0.5, 'flash']],
    f: [[[0.32, 0.48], { torso: -6, head: -8, nu: 62, nf: 74, fu: 16, ff: 84 }], [0.56, { torso: 8, head: 4, nu: 70, nf: 64, fu: 20, ff: 90 }], [0.7, { torso: 2, nu: 44, nf: 70, fu: 12, ff: 60 }]] },
  snap: { ms: 1500, land: 560, hand: ['open', 0.1, 0.7], go: [[0.24, 0.1], [0.5, 0.1], [0.9, -0.5]], fx: [[0.36, 'flash'], [0.55, 'steps']],
    f: [[[0.22, 0.4], { torso: 6, head: -4, nu: 62, nf: 74, fu: 16, ff: 84 }], [0.62, { torso: 10, legF: 13, legN: -14, nu: 14, nf: 50 }], [0.8, { torso: 10, legF: -12, legN: 13, nu: 30, nf: 60 }]] },
  // a card, flicked across the street with two fingers
  deal: { ms: 1100, land: 640, hand: ['open', 0.1, 0.85], go: [[0.3, 0.12], [0.8, 0.12]], fx: [[0.4, 'card']],
    f: [[0.28, { torso: 8, head: 4, nu: 30, nf: 142, nh: 20 }], [[0.42, 0.62], { torso: -9, head: -6, nu: 96, nf: -6, nh: -20 }]] },
  // a low, straight stab
  stab: { ms: 950, land: 440, hand: ['swing', 0.16, 0.74], go: [[0.24, 0.35], [0.46, 1.02], [0.6, 1.02]], fx: [[0.36, 'swish'], [0.46, 'tear']],
    f: [[0.26, { root: [0, 0, 30], torso: -6, legF: -16, shinF: 20, legN: 12, shinN: 16, nu: -34, nf: 66, fu: 30, ff: 60 }], [[0.46, 0.58], { root: [0, 0, 46], torso: -24, head: -4, legF: -34, shinF: 26, legN: 32, nu: 74, nf: 8, fu: -20, ff: 40 }]] },
  // a hand in your pocket and out again
  palm: { ms: 1250, land: 560, hand: ['open', 0.2, 0.8], go: [[0.36, 1.1], [0.52, 1.1], [0.72, 0.3]], fx: [[0.42, 'card']],
    f: [[0.34, { torso: -14, head: 6, nu: 56, nf: 10, fu: 12 }], [0.46, { torso: -17, head: 10, nu: 48, nf: 30, nh: 24 }], [[0.66, 0.8], { torso: 6, head: -4, nu: 40, nf: 128 }]] },
  // gone; then he is right on you with the knife; then gone again
  ambushknife: { ms: 1750, land: 860, hand: ['swing', 0.3, 0.8], go: [[0.24, 0.2], [0.42, 1.04], [0.7, 1.04], [0.86, 0.3]], fx: [[0.06, 'dark'], [0.46, 'swish'], [0.49, 'tear']], fade: [[0.18, 0.06], [0.36, 0.06], [0.42, 1], [0.72, 1], [0.84, 0.12]],
    f: [[0.4, { torso: 4, nu: -150, nf: 20, fu: 40, ff: 60 }], [[0.5, 0.7], { torso: -20, head: -8, legF: -20, legN: 24, nu: 66, nf: 14, fu: 60, ff: 40 }]] },
  melt: { ms: 1600, land: 600, go: [[0.4, -0.3], [0.7, -0.3]], fx: [[0.1, 'dark'], [0.2, 'steps']], fade: [[0.38, 0.08], [0.68, 0.08]],
    f: [[[0.3, 0.7], { torso: 8, head: 10, legF: 10, legN: -8, nu: 30, nf: 90, fu: 24, ff: 90 }]] },
  // no hurry at all: step, step, until he fills the view
  loom: { ms: 1700, land: 900, hand: ['open', 0.4, 0.84], go: [[0.2, 0.45], [0.3, 0.45], [0.5, 0.95], [0.78, 0.95]], fx: [[0.05, 'steps'], [0.34, 'steps']],
    f: [[0.16, { legF: -18, legN: 18, head: -4 }], [0.3, { legF: 2, legN: -3 }], [0.44, { legF: -18, legN: 18, torso: -4 }], [[0.56, 0.78], { torso: -12, head: -12, nu: 72, nf: 26, legF: -8, legN: 10 }]] },
  // arms up, pat, pat, pat, and something of yours goes with him
  frisk: { ms: 1650, land: 1000, hand: ['open', 0.1, 0.84], go: [[0.26, 1.06], [0.74, 1.06]], fx: [[0.05, 'steps'], [0.36, 'thud'], [0.48, 'thud'], [0.62, 'card']],
    f: [[0.3, { torso: -8, head: -6, nu: 94, nf: 14, fu: 90, ff: 14 }], [0.42, { torso: -12, head: 4, nu: 66, nf: 24, fu: 84, ff: 20 }], [0.54, { torso: -16, head: 10, nu: 80, nf: 14, fu: 52, ff: 30 }], [0.64, { torso: -14, head: 8, nu: 46, nf: 30, fu: 50, ff: 30 }], [0.8, { torso: 2, nu: 40, nf: 124 }]] },
  // over the shoulder and down, twice as loud as a punch
  club: { ms: 1150, land: 560, hand: ['swing', 0.1, 0.8], go: [[0.28, 0.5], [0.48, 0.98], [0.64, 0.98]], fx: [[0.4, 'swish'], [0.49, 'shake']],
    f: [[[0.28, 0.36], { torso: 12, head: 4, legF: -6, legN: 6, nu: 186, nf: 34, fu: 34, ff: 60 }], [[0.49, 0.62], { torso: -20, head: -8, legF: -18, legN: 20, nu: 62, nf: 10, fu: -14, ff: 40 }]] },
  // looks at you, writes you down
  book: { ms: 1700, land: 1000, go: [[0.2, 0.2], [0.8, 0.2]], fx: [[0.3, 'write'], [0.6, 'tear']],
    f: [[0.22, { torso: 3, head: -10, nu: 34, nf: 112, fu: 40, ff: 100 }], [0.34, { head: 14, nu: 38, nf: 106, fu: 40, ff: 100 }], [0.42, { nu: 34, nf: 114 }], [0.5, { nu: 39, nf: 105 }], [0.58, { head: 14, nu: 34, nf: 113, fu: 40, ff: 100 }], [[0.68, 0.82], { torso: -8, head: -8, nu: 92, nf: 6, fu: 34, ff: 90 }]] },
  // both hands pull it tight, then over your head
  wire: { ms: 1500, land: 860, go: [[0.32, 0.2], [0.42, 0.2], [0.56, 1.14], [0.8, 1.08]], fx: [[0.3, 'swish'], [0.57, 'tear']],
    f: [[0.24, { torso: 2, head: 6, nu: 60, nf: 60, fu: 50, ff: 50 }], [0.32, { torso: 4, head: 4, nu: 30, nf: 92, fu: 86, ff: 10 }], [0.48, { torso: -8, nu: 126, nf: 14, fu: 122, ff: 14 }], [[0.6, 0.78], { torso: 4, head: -6, legF: -14, legN: 14, nu: 84, nf: 66, fu: 78, ff: 72 }]] },
  // a finger to his lips; then he hits you
  hush: { ms: 1500, land: 900, hand: ['swing', 0.5, 0.84], go: [[0.2, 0.35], [0.46, 0.35], [0.6, 0.98], [0.76, 0.98]], fx: [[0.56, 'swish']],
    f: [[[0.2, 0.44], { torso: -2, head: 4, nu: 44, nf: 146 }], [0.52, { torso: 10, nu: 40, nf: 130, fu: -46, ff: 60 }], [[0.6, 0.74], { torso: -18, head: -6, legF: -16, legN: 20, nu: 30, nf: 100, fu: 92, ff: 4 }]] },
  // stands up straight, and the street gets darker
  stare: { ms: 1700, land: 900, go: [[0.5, 0.3], [0.8, 0.3]], fx: [[0.12, 'dark']],
    f: [[0.24, { root: [0, 0, -8], torso: 4, head: -12, nu: 4, nf: 4, fu: 4, ff: 4 }], [[0.5, 0.8], { root: [-1, 0, -10, 1.06], torso: -7, head: 6, nu: 0, nf: 4, fu: 0, ff: 4 }]] },
  // slops the can side to side, and drops a match
  spread: { ms: 1550, land: 940, go: [[0.24, 0.2], [0.6, 0.45], [0.8, 0.3]], fx: [[0.2, 'swish'], [0.4, 'swish'], [0.58, 'fire']],
    f: [[0.18, { torso: 8, nu: -30, nf: 20, fu: -20, ff: 20 }], [0.32, { torso: -12, nu: 70, nf: 10, fu: 60, ff: 10 }], [0.44, { torso: 6, nu: -20, nf: 20, fu: -10, ff: 20 }], [[0.58, 0.72], { torso: -14, head: 4, legF: -12, legN: 14, nu: 84, nf: 0, fu: 74, ff: 0 }]] },
  // the whole can, two hands, from behind his back
  can: { ms: 1300, land: 640, hand: ['swing', 0.1, 0.8], go: [[0.3, 0.3], [0.49, 1], [0.66, 1]], fx: [[0.4, 'swish'], [0.49, 'shake']],
    f: [[0.3, { torso: 22, head: 8, legN: -10, nu: -58, nf: 20, fu: -50, ff: 20 }], [[0.49, 0.62], { torso: -20, head: -6, legF: -16, legN: 22, nu: 112, nf: 4, fu: 104, ff: 6 }]] },
  // sweeps his coat arm and the smoke rolls in
  smoke: { ms: 1500, land: 760, hand: ['open', 0.1, 0.8], go: [[0.34, 0.2], [0.8, 0.2]], fx: [[0.36, 'fog']],
    f: [[0.24, { torso: 12, nu: -50, nf: 50, fu: 10 }], [[0.46, 0.7], { torso: -10, head: -4, nu: 118, nf: 0, fu: 30, ff: 40 }]] },
  // short, heavy, under the ribs
  gut: { ms: 1050, land: 500, hand: ['swing', 0.14, 0.78], go: [[0.26, 0.6], [0.46, 1.06], [0.64, 1.06]], fx: [[0.47, 'thud']],
    f: [[0.28, { root: [0, 0, 26], torso: 4, legF: -14, shinF: 18, legN: 10, shinN: 12, nu: -40, nf: 84 }], [[0.47, 0.62], { root: [0, 0, 34], torso: -20, head: -4, legF: -24, shinF: 20, legN: 24, nu: 62, nf: 30 }]] },
  // a hand on your collar, a shake, and the other hand held out
  collect: { ms: 1750, land: 1100, hand: ['open', 0.1, 0.86], go: [[0.24, 1.08], [0.34, 1], [0.42, 1.1], [0.5, 1], [0.78, 1]], fx: [[0.05, 'steps'], [0.28, 'thud'], [0.42, 'thud']],
    f: [[[0.26, 0.5], { torso: -10, head: -8, fu: 88, ff: 20 }], [0.6, { torso: -4, head: -4, fu: 82, ff: 26, nu: 64, nf: 30, nh: 10 }], [0.68, { nu: 64, nf: 44, nh: 20 }], [0.76, { torso: -4, fu: 80, ff: 28, nu: 64, nf: 28, nh: 8 }]] },
  // the dock thug's boot, below the belt
  boot: { ms: 1100, land: 540, go: [[0.26, 0.6], [0.48, 0.94], [0.64, 0.94]], fx: [[0.42, 'swish'], [0.49, 'thud']],
    f: [[0.3, { torso: -4, legN: 46, shinN: -70, nu: -20, nf: 40, fu: 20, ff: 40 }], [[0.49, 0.6], { root: [4, 0, 0], torso: 15, head: -4, legN: 84, shinN: -4, legF: -8, nu: -40, nf: 40, fu: -34, ff: 40 }]] },
  // picks up a bottle and throws it
  bottle: { ms: 1250, land: 800, hand: ['open', 0.1, 0.86], go: [[0.3, -0.05], [0.7, 0.1]], fx: [[0.42, 'bottle'], [0.64, 'tear'], [0.64, 'shake']],
    f: [[0.3, { torso: 16, head: 4, nu: 196, nf: 50, fu: 50, ff: 20, legN: -8 }], [[0.44, 0.62], { torso: -18, head: -6, legF: -14, legN: 20, nu: 78, nf: 0, fu: -20 }]] },
  // head down, shoulder first, all the way across
  ram: { ms: 1350, land: 700, go: [[0.2, -0.12], [0.3, -0.12], [0.52, 1.14], [0.64, 1.14]], fx: [[0.26, 'steps'], [0.52, 'shake'], [0.52, 'dust']],
    f: [[0.24, { torso: -8, legF: 10, legN: -14, nu: 20, nf: 70, fu: 20, ff: 80 }], [0.38, { torso: -28, head: 14, legF: -26, legN: 28, nu: 14, nf: 84, fu: 30, ff: 90 }], [[0.52, 0.64], { torso: -32, head: 18, legF: 14, legN: -10, nu: 20, nf: 80, fu: 40, ff: 88 }]] },
  // Coyle's cargo hook: over the shoulder, in, and he drags you with it
  cargo: { ms: 1500, land: 640, hand: ['swing', 0.1, 0.84], go: [[0.28, 0.4], [0.43, 1.04], [0.54, 1.04], [0.72, 0.66]], fx: [[0.36, 'swish'], [0.43, 'tear'], [0.44, 'shake']],
    f: [[0.28, { torso: 14, nu: 172, nf: 60, fu: 40, ff: 40 }], [[0.43, 0.52], { torso: -20, head: -6, legF: -18, legN: 18, nu: 80, nf: 24 }], [0.7, { torso: 12, head: 4, legF: 8, legN: -10, nu: 60, nf: 70 }]] },
  // the badge, tapped twice; he straightens his coat
  badge: { ms: 1500, land: 760, fx: [[0.3, 'thud'], [0.44, 'thud']],
    f: [[0.24, { torso: 4, head: -4, fu: 26, ff: 128 }], [0.31, { fu: 30, ff: 118 }], [0.38, { fu: 26, ff: 130 }], [0.45, { fu: 30, ff: 118 }], [[0.6, 0.8], { root: [0, 0, -8], torso: 5, head: -8, fu: -10, ff: 10, nu: -10, nf: 14 }]] },
  // a whistle for the next beat over, and one arm up in front of him
  whistle: { ms: 1500, land: 700, fx: [[0.3, 'steps']],
    f: [[[0.24, 0.5], { torso: 9, head: 9, fu: 42, ff: 144 }], [[0.64, 0.82], { torso: -4, head: -4, fu: 62, ff: 88, nu: 54, nf: 92 }]] },
  // ---- the Dec 22 street enemies
  // the doorman: one flat hand in the middle of your chest
  bar: { ms: 1150, land: 540, hand: ['open', 0.14, 0.82], go: [[0.24, 0.5], [0.46, 1.02], [0.68, 1.02]], fx: [[0.1, 'steps'], [0.47, 'thud']],
    f: [[0.26, { torso: 6, head: -4, nu: 30, nf: 100 }], [[0.47, 0.66], { torso: -11, head: -3, legF: -14, legN: 16, nu: 88, nf: 4, fu: -10, ff: 24 }]] },
  // lifts you by the collar and puts you down somewhere else
  collar: { ms: 1500, land: 620, hand: ['open', 0.1, 0.84], go: [[0.3, 1.08], [0.5, 1.02], [0.72, 1.12]], fx: [[0.36, 'thud'], [0.68, 'dust'], [0.68, 'shake']],
    f: [[0.28, { torso: -8, nu: 82, nf: 12, fu: 78, ff: 12 }], [[0.42, 0.56], { root: [0, 0, -10], torso: 6, head: -8, nu: 122, nf: 14, fu: 118, ff: 14 }], [[0.68, 0.78], { torso: -20, head: -6, legF: -12, legN: 14, nu: 72, nf: 6, fu: 68, ff: 6 }]] },
  'fold-arms': { ms: 1500, land: 640, fx: [[0.42, 'thud']],
    f: [[0.2, { torso: 3, head: -6, nu: 10, nf: 20, fu: 10, ff: 20 }], [[0.42, 0.8], { root: [0, 0, 4], torso: 3, head: 7, nu: 26, nf: 104, fu: 22, ff: 100 }]] },
  // the watchman: chin on his chest, a long breath in, a long breath out
  snore: { ms: 2100, land: 900, f: [[[0.2, 0.3], { root: [0, 0, 8], torso: -9, head: -24, nu: 6, fu: 6 }], [[0.5, 0.62], { root: [0, 0, 2], torso: -4, head: -16, nu: 4, fu: 4 }], [0.8, { root: [0, 0, 9], torso: -10, head: -25, nu: 7, fu: 7 }]] },
  wakes: { ms: 1500, land: 700, fx: [[0.2, 'steps'], [0.42, 'steps']],
    f: [[0.18, { root: [4, 0, -12], torso: 12, head: 20, legN: -12, nu: -20, fu: -24 }], [0.4, { torso: -8, head: -10, legF: -12, legN: 8, nu: 40, nf: 20, fu: 30, ff: 40 }], [0.62, { torso: 5, head: 10, nu: 60, nf: 60 }]] },
  // the lamp comes round on its whole arm, low to high
  lamp: { ms: 1350, land: 700, hand: ['swing', 0.1, 0.84], go: [[0.3, 0.3], [0.5, 0.96], [0.68, 0.96]], fx: [[0.42, 'swish'], [0.52, 'flash'], [0.52, 'shake']],
    f: [[[0.28, 0.38], { torso: 14, head: 6, nu: -78, nf: 12, fu: 30, ff: 40 }], [[0.52, 0.66], { torso: -20, head: -8, legF: -18, legN: 20, nu: 104, nf: 4, nh: -14, fu: -24, ff: 30 }]] },
  keys: { ms: 1350, land: 420, hand: ['swing', 0.12, 0.86], go: [[0.22, 0.7], [0.32, 0.95], [0.76, 0.98]], fx: [[0.24, 'swish'], [0.32, 'thud'], [0.54, 'swish'], [0.62, 'thud']],
    f: [[0.18, { torso: 8, fu: 150, ff: 50, nu: 20, nf: 60 }], [[0.32, 0.38], { torso: -14, fu: 66, ff: 14 }], [0.5, { torso: 5, fu: -40, ff: 40 }], [[0.62, 0.72], { torso: -16, head: -5, legF: -12, legN: 14, fu: 96, ff: 6 }]] },
  // the tall man: he doesn't step in, the arm simply keeps coming
  longarm: { ms: 1300, land: 660, hand: ['swing', 0.2, 0.8], go: [[0.36, 0.1], [0.51, 0.78], [0.68, 0.78]], fx: [[0.42, 'swish'], [0.51, 'thud']],
    f: [[[0.26, 0.38], { torso: 10, head: 6, nu: -30, nf: 110 }], [[0.51, 0.66], { torso: -20, head: 2, legF: -6, legN: 8, nu: [98, -14, 0, 1.14], nf: 0, fu: -20 }]] },
  // folds in the middle, where no man should fold
  leanover: { ms: 1650, land: 860, hand: ['open', 0.2, 0.84], go: [[0.4, 0.5], [0.52, 0.86], [0.76, 0.86]], fx: [[0.12, 'dark'], [0.52, 'thud']],
    f: [[0.24, { torso: 8, head: 12 }], [[0.52, 0.74], { root: [-3, 0, 0], torso: -33, head: 16, nu: 78, nf: 20, fu: 70, ff: 24 }]] },
  // hands from everywhere: one too high, one too low, one from the middle of his coat
  fourhands: { ms: 1500, land: 400, hand: ['swing', 0.1, 0.88], go: [[0.2, 0.7], [0.27, 0.92], [0.78, 0.98]], fx: [[0.2, 'swish'], [0.4, 'swish'], [0.62, 'swish']],
    f: [[0.14, { nu: 150, nf: 30, fu: 20, ff: 100 }], [0.28, { torso: -10, nu: 116, nf: 0, fu: 30, ff: 110 }], [0.38, { torso: 6, nu: 60, nf: 90, fu: 30, ff: 60 }], [0.5, { torso: -14, nu: 30, nf: 110, fu: 74, ff: 4 }], [0.6, { torso: 4, nu: 20, nf: 90, fu: 40, ff: 80 }], [[0.7, 0.78], { torso: -18, head: -6, nu: 80, nf: 0, fu: 98, ff: 0 }]] },
  // half of him, low, at your ankles
  trip: { ms: 1050, land: 500, go: [[0.28, 0.6], [0.47, 0.98], [0.62, 0.98]], fx: [[0.38, 'swish'], [0.48, 'thud'], [0.48, 'dust']],
    f: [[0.28, { root: [0, 0, 36], torso: -4, legF: -20, shinF: 30, legN: -20, nu: 30, nf: 50 }], [[0.48, 0.6], { root: [8, 0, 34], torso: 12, head: -10, legN: 62, shinN: 0, legF: -10, shinF: 22, nu: -40, fu: -36 }]] },
  // the dog man: points, and the lead runs out through his hand
  letgo: { ms: 1500, land: 700, hand: ['open', 0.34, 0.84], fx: [[0.36, 'swish'], [0.44, 'steps']],
    f: [[0.26, { torso: 12, head: 6, nu: -36, nf: 40 }], [[0.44, 0.76], { torso: -13, head: -8, legF: -10, legN: 12, nu: 92, nf: 0, fu: 20, ff: 40 }]] },
  heel: { ms: 1400, land: 600, fx: [[0.3, 'thud'], [0.46, 'thud']],
    f: [[0.24, { torso: -5, head: 6, nu: 22, nf: 40 }], [0.32, { nu: 6, nf: 6 }], [0.4, { nu: 24, nf: 40 }], [0.48, { nu: 6, nf: 6 }], [[0.6, 0.78], { torso: 4, head: -6, fu: 46, ff: 120 }]] },
  // the bookie holds the slip up high, for his boy to see
  odds: { ms: 1500, land: 700, fx: [[0.3, 'write'], [0.46, 'card']],
    f: [[0.24, { head: 10, nu: 34, nf: 108, fu: 40, ff: 100 }], [[0.46, 0.74], { torso: 7, head: -12, nu: 162, nf: 8, fu: 34, ff: 90 }]] },
  // thumbs the takings and tips his hat goodnight
  cashout: { ms: 1500, land: 760, go: [[0.4, -0.05], [0.9, -0.5]], fx: [[0.2, 'card'], [0.6, 'steps']],
    f: [[0.24, { head: 12, nu: 30, nf: 112, fu: 26, ff: 100 }], [[0.42, 0.56], { torso: 5, head: -8, fu: 104, ff: 98 }], [0.78, { torso: 10, legF: 14, legN: -14, nu: 20, nf: 60 }]] },
  // the bagman's case, in an arc from his heels
  bag: { ms: 1300, land: 640, go: [[0.3, 0.35], [0.49, 0.94], [0.66, 0.94]], fx: [[0.38, 'swish'], [0.49, 'shake'], [0.5, 'card']],
    f: [[0.3, { root: [2, 0, 12], torso: 16, head: 6, legN: -10, nu: -64, nf: 4, fu: 34, ff: 40 }], [[0.49, 0.64], { root: [-3, 0, 6], torso: -20, head: -6, legF: -18, legN: 22, nu: 106, nf: 0, nh: -10, fu: -30, ff: 30 }]] },
  // both arms round the case, one step back, then another
  backoff: { ms: 1550, land: 640, go: [[0.3, -0.12], [0.44, -0.12], [0.62, -0.26], [0.8, -0.26]], fx: [[0.16, 'steps'], [0.46, 'steps']],
    f: [[0.24, { torso: 7, head: -4, legF: 12, legN: -12, nu: 24, nf: 82, fu: 40, ff: 74 }], [0.4, { legF: -2, legN: 2, nu: 26, nf: 86, fu: 42, ff: 78 }], [[0.6, 0.78], { torso: 9, head: 6, legF: 12, legN: -10, nu: 26, nf: 88, fu: 42, ff: 80 }]] },
  // the powder man strikes a match on his sleeve, waits, and tosses it underarm
  lightit: { ms: 1750, land: 1080, go: [[0.4, 0.05], [0.62, 0.3], [0.8, 0.2]], fx: [[0.26, 'swish'], [0.56, 'card']],
    f: [[[0.2, 0.4], { torso: -3, head: 11, nu: 34, nf: 100, fu: 40, ff: 96 }], [0.5, { torso: 9, head: 0, nu: -48, nf: 14, fu: 20, ff: 60 }], [[0.62, 0.78], { torso: -12, head: -10, legF: -10, legN: 12, nu: 96, nf: 10, fu: 10, ff: 40 }]] },
  // the fence: the cane's tip, straight in, no more effort than a doorbell
  cane: { ms: 1100, land: 500, go: [[0.28, 0.3], [0.46, 0.78], [0.62, 0.78]], fx: [[0.36, 'swish'], [0.46, 'thud']],
    f: [[0.26, { torso: 8, head: -4, nu: 26, nf: 120, nh: -30 }], [[0.46, 0.58], { torso: -13, head: -6, legF: -16, legN: 14, nu: 72, nf: 16, nh: 0, fu: -30, ff: 60 }]] },
  // no, no. Look at the state of it
  haggle: { ms: 1650, land: 900, go: [[0.3, 0.2], [0.56, 0.72], [0.74, 0.72]], fx: [[0.55, 'thud']],
    f: [[0.18, { torso: 5, head: -10, fu: 40, ff: 80 }], [0.28, { head: 10, fu: 56, ff: 60 }], [0.38, { head: -9, fu: 40, ff: 84 }], [[0.55, 0.7], { torso: -12, head: 8, nu: 62, nf: 24, fu: 78, ff: 12 }]] },
  // the preacher: chapter and verse, spine first
  goodbook: { ms: 1200, land: 580, go: [[0.28, 0.5], [0.48, 1], [0.64, 1]], fx: [[0.4, 'swish'], [0.49, 'thud'], [0.5, 'tear']],
    f: [[[0.28, 0.36], { torso: 11, head: 8, nu: 172, nf: 20, fu: 30, ff: 70 }], [[0.49, 0.62], { torso: -20, head: -8, legF: -16, legN: 18, nu: 74, nf: 4, fu: 40, ff: 60 }]] },
  // one finger at heaven, then the same finger at you
  repent: { ms: 1700, land: 960, hand: ['open', 0.14, 0.86], go: [[0.4, 0.35], [0.56, 0.7], [0.76, 0.7]], fx: [[0.56, 'thud']],
    f: [[[0.22, 0.4], { root: [0, 0, -8], torso: 9, head: 14, nu: 168, nf: 8, fu: 20, ff: 80 }], [[0.56, 0.74], { torso: -17, head: -8, legF: -12, legN: 14, nu: 88, nf: 0, fu: 24, ff: 90 }]] },
  hymn: { ms: 2000, land: 900, f: [[0.22, { torso: -3, head: 8, nu: 50, nf: 66, fu: 48, ff: 66 }], [0.42, { root: [0, -4, 0], torso: 5, head: 16, nu: 54, nf: 62, fu: 84, ff: 40 }], [0.6, { root: [0, 4, 0], torso: -2, head: 9, nu: 50, nf: 66, fu: 56, ff: 62 }], [0.78, { torso: 6, head: 18, nu: 54, nf: 62, fu: 104, ff: 20 }]] },
  // the man off the list: walks right up, and taps the place where the number used to be
  remember: { ms: 1800, land: 960, go: [[0.3, 0.9], [0.8, 0.9]], fx: [[0.06, 'steps'], [0.22, 'steps'], [0.5, 'thud'], [0.6, 'thud']],
    f: [[0.16, { legF: -16, legN: 16 }], [0.3, { torso: -8, head: -12, legF: 2, legN: -2 }], [0.46, { torso: -8, head: -14, nu: 26, nf: 124 }], [0.54, { nu: 34, nf: 112 }], [0.62, { nu: 26, nf: 124 }], [0.76, { torso: -13, head: -16, nu: 18, nf: 60 }]] },
  years: { ms: 1500, land: 380, hand: ['swing', 0.1, 0.9], go: [[0.2, 0.8], [0.26, 1], [0.8, 1.04]], fx: [[0.25, 'thud'], [0.46, 'thud'], [0.68, 'shake']],
    f: [[0.14, { torso: 6, nu: -30, nf: 90, fu: 30, ff: 100 }], [0.25, { torso: -10, nu: 66, nf: 24, fu: 20, ff: 100 }], [0.36, { torso: 0, nu: -20, nf: 90, fu: -30, ff: 90 }], [0.46, { torso: -14, nu: 10, nf: 100, fu: 68, ff: 22 }], [0.56, { torso: 8, nu: -60, nf: 60, fu: 10, ff: 90 }], [[0.68, 0.78], { torso: -22, head: -8, legF: -18, legN: 22, nu: 98, nf: 6, fu: -20, ff: 60 }]] },
  'fidget-doze': { ms: 1900, land: 0, f: [[[0.3, 0.55], { torso: -5, head: -18 }], [0.66, { torso: 3, head: 8 }]] },
  'fidget-sway': { ms: 1900, land: 0, f: [[0.24, { root: [1.2, 0, 0], torso: 5, head: 6 }], [0.5, { torso: -7, head: -6 }], [0.74, { root: [-1, 0, 0], torso: 5, head: 8 }]] },
  'fidget-sniff': { ms: 1500, land: 0, f: [[0.24, { head: -20 }], [0.4, { head: -13 }], [0.56, { head: -22, torso: -2 }], [0.76, { head: 6 }]] },
  // ---- John's own (Dec 22)
  // the temperance man: takes the glass off you at arm's length, turns it over, watches it go
  pours: { ms: 1750, land: 900, hand: ['open', 0.1, 0.86], go: [[0.22, 0.9], [0.4, 0.6], [0.8, 0.6]], fx: [[0.24, 'swish'], [0.56, 'card']],
    f: [[0.22, { torso: -10, nu: 80, nf: 10, fu: 10, ff: 60 }], [0.38, { torso: 8, head: -8, nu: 122, nf: 20 }], [[0.54, 0.76], { torso: 6, head: 12, nu: 108, nf: 14, nh: 70, fu: 10, ff: 70 }]] },
  // a rolled paper on the nose, like you'd do to a dog
  tract: { ms: 1150, land: 540, hand: ['swing', 0.12, 0.8], go: [[0.26, 0.55], [0.47, 0.96], [0.64, 0.96]], fx: [[0.38, 'swish'], [0.48, 'card']],
    f: [[0.28, { root: [0, 0, -8], torso: 9, head: -8, nu: 146, nf: 62 }], [[0.48, 0.58], { root: [0, 0, 4], torso: -12, head: 10, legF: -8, legN: 10, nu: 82, nf: 0, fu: -14, ff: 90 }]] },
  // hand on heart, then the pen, pushed at you twice
  pledge: { ms: 1700, land: 960, hand: ['open', 0.36, 0.86], go: [[0.36, 0.3], [0.56, 0.86], [0.78, 0.86]], fx: [[0.56, 'write'], [0.7, 'write']],
    f: [[[0.2, 0.36], { torso: 6, head: -10, fu: 40, ff: 116, nu: 6 }], [0.56, { torso: -12, head: 6, fu: 40, ff: 112, nu: 74, nf: 18 }], [0.64, { nu: 62, nf: 34 }], [0.72, { torso: -14, nu: 76, nf: 14 }]] },
  // the big spender: the mug goes up, all round the street, and comes down your side
  round: { ms: 1800, land: 1040, go: [[0.34, 0.1], [0.6, 0.62], [0.8, 0.62]], fx: [[0.3, 'steps'], [0.6, 'thud']],
    f: [[0.24, { torso: 10, head: -14, nu: 158, nf: 16, fu: 70, ff: 20 }], [0.4, { torso: -4, head: 12, nu: 150, nf: 24, fu: 96, ff: 6 }], [[0.6, 0.78], { torso: -12, head: 4, nu: 84, nf: 26, fu: 30, ff: 60 }]] },
  // laughs with his whole back, and the hand comes round like a door
  backslap: { ms: 1300, land: 680, hand: ['open', 0.24, 0.82], go: [[0.3, 0.7], [0.51, 1.1], [0.66, 1.1]], fx: [[0.42, 'swish'], [0.52, 'thud'], [0.53, 'shake']],
    f: [[0.3, { root: [4, 0, 0], torso: 18, head: 20, nu: -64, nf: 30, fu: 40, ff: 60 }], [[0.52, 0.62], { root: [-4, 0, 8], torso: -18, head: 8, legF: -14, legN: 18, nu: 124, nf: 44, fu: 20, ff: 50 }]] },
  // both arms, off your feet
  hug: { ms: 1650, land: 820, hand: ['open', 0.1, 0.86], go: [[0.3, 0.8], [0.5, 1.2], [0.76, 1.16]], fx: [[0.5, 'thud'], [0.62, 'shake']],
    f: [[0.26, { torso: 10, head: 6, nu: 116, nf: -4, fu: 112, ff: -4 }], [0.5, { torso: -8, nu: 80, nf: 66, fu: 84, ff: 62 }], [[0.62, 0.74], { root: [0, 0, -16], torso: 12, head: 14, nu: 84, nf: 70, fu: 88, ff: 66 }]] },
  // the bounty man: a short sap out of the sleeve, down behind the ear
  sap: { ms: 1050, land: 500, hand: ['swing', 0.14, 0.76], go: [[0.2, 0.3], [0.44, 1.08], [0.6, 1.08]], fx: [[0.12, 'steps'], [0.46, 'thud']],
    f: [[0.28, { torso: -4, head: -6, nu: 60, nf: 130 }], [0.38, { torso: 4, nu: 132, nf: 60 }], [[0.47, 0.56], { torso: -14, head: 4, legF: -16, legN: 12, nu: 84, nf: 24, nh: -16, fu: 50, ff: 40 }]] },
  // one wrist, a click, and he leans back on the chain
  cuffson: { ms: 1550, land: 760, hand: ['open', 0.12, 0.84], go: [[0.28, 0.96], [0.5, 1], [0.72, 0.8]], fx: [[0.32, 'swish'], [0.5, 'thud']],
    f: [[0.28, { torso: -14, head: 8, fu: 74, ff: 20, nu: 20, nf: 60 }], [0.48, { torso: -16, fu: 66, ff: 30, nu: 74, nf: 16 }], [[0.64, 0.78], { root: [3, 0, 0], torso: 14, head: -6, legF: -18, legN: 6, nu: 78, nf: 8, fu: 30, ff: 60 }]] },
  // holds your face on paper up next to your face
  poster: { ms: 1800, land: 900, fx: [[0.16, 'card'], [0.46, 'write']],
    f: [[0.2, { head: 14, torso: -3, nu: 40, nf: 106, fu: 36, ff: 104 }], [[0.4, 0.5], { torso: 5, head: -6, nu: 98, nf: 24 }], [0.6, { head: 12, nu: 96, nf: 28 }], [0.74, { torso: 6, head: -8, nu: 98, nf: 24 }]] },
  // the bottle thrower: an easy underarm, so you catch it before you think
  lob: { ms: 1500, land: 860, hand: ['open', 0.4, 0.86], go: [[0.3, 0.05], [0.56, 0.24], [0.76, 0.2]], fx: [[0.42, 'bottle']],
    f: [[0.3, { root: [0, 0, 10], torso: -6, head: -4, legF: -10, legN: 8, nu: -56, nf: 10, fu: 30, ff: 50 }], [[0.45, 0.62], { root: [0, 0, -6], torso: 7, head: -8, legF: -12, legN: 10, nu: 118, nf: 10, fu: -10, ff: 30 }]] },
  // breaks it on his own boot heel and comes in low with what's left
  glass: { ms: 1450, land: 860, hand: ['swing', 0.3, 0.84], go: [[0.3, 0], [0.5, 0.6], [0.62, 1], [0.76, 1]], fx: [[0.26, 'tear'], [0.27, 'thud'], [0.56, 'swish'], [0.62, 'tear']],
    f: [[0.26, { root: [0, 0, 20], torso: -26, head: -8, legN: 54, shinN: -84, nu: 10, nf: 6 }], [0.46, { torso: 6, nu: -30, nf: 60, fu: 30, ff: 60 }], [[0.62, 0.72], { root: [0, 0, 16], torso: -18, head: -6, legF: -20, shinF: 14, legN: 20, nu: 66, nf: 18 }]] },
  // one, two, three, straight out of the crate
  crate: { ms: 1700, land: 480, hand: ['open', 0.08, 0.92], go: [[0.2, 0.06], [0.84, 0.16]], fx: [[0.24, 'bottle'], [0.44, 'bottle'], [0.62, 'bottle'], [0.7, 'tear']],
    f: [[0.12, { root: [0, 0, 14], torso: -20, head: -4, nu: 30, nf: 20 }], [0.24, { torso: -8, nu: 124, nf: 0 }], [0.34, { root: [0, 0, 14], torso: -20, nu: 176, nf: 60 }], [0.44, { torso: -10, nu: 100, nf: 0 }], [0.54, { torso: 6, nu: 196, nf: 50, fu: 40, ff: 60 }], [[0.64, 0.74], { torso: -20, head: -6, legF: -14, legN: 20, nu: 78, nf: 0 }]] },
  // the man you see twice: he sways, and the punch comes from where he was
  blur: { ms: 1300, land: 700, hand: ['swing', 0.3, 0.8], go: [[0.16, 0.2], [0.3, 0.46], [0.42, 0.3], [0.54, 0.98], [0.68, 0.98]], fx: [[0.46, 'swish'], [0.54, 'thud']],
    f: [[0.16, { root: [4, 16, 0], torso: 8, head: 12 }], [0.32, { root: [-4, -18, 0], torso: -10, head: -12, nu: -40, nf: 70 }], [[0.54, 0.64], { root: [2, 0, 4], torso: -16, head: 6, legF: -18, legN: 18, nu: 90, nf: 6, fu: -26, ff: 40 }]] },
  // the other hand, from the other side, a beat late
  other: { ms: 1350, land: 760, go: [[0.22, 0.6], [0.4, 0.7], [0.56, 1.04], [0.7, 1.04]], fx: [[0.3, 'swish'], [0.56, 'thud']],
    f: [[0.28, { root: [-3, -10, 0], torso: -8, head: -8, nu: 60, nf: 60 }], [0.42, { torso: 12, head: 8, nu: 10, nf: 60, fu: -50, ff: 50 }], [[0.56, 0.68], { root: [3, 10, 0], torso: -14, head: -4, legF: 12, legN: -12, fu: 94, ff: 8, nu: -24, nf: 50 }]] },
  // stands there. Both of him
  still: { ms: 1900, land: 900, fx: [[0.14, 'dark']], f: [[[0.24, 0.8], { root: [0, 0, 0, 1.03], torso: 0, head: 0, nu: 0, nf: 2, fu: 0, ff: 2, legF: 0, legN: 0 }]] },
  // ---- Pruitt's own (Dec 22)
  // the heckler: over the heads of the crowd, with a flat wrist
  tomato: { ms: 1200, land: 760, hand: ['open', 0.1, 0.84], go: [[0.26, -0.08], [0.66, 0.06]], fx: [[0.44, 'swish'], [0.62, 'thud']],
    f: [[0.28, { root: [0, 0, 6], torso: 14, head: 10, legN: -16, nu: 214, nf: 74, fu: 84, ff: 0 }], [[0.44, 0.58], { root: [-4, 0, 0], torso: -14, head: -8, legN: 30, shinN: -20, nu: 70, nf: -6, fu: -30, ff: 20 }]] },
  // both hands round his mouth
  boo: { ms: 1700, land: 700, go: [[0.3, 0.24], [0.8, 0.24]], fx: [[0.34, 'dark'], [0.4, 'shake']],
    f: [[0.24, { torso: 8, head: 6, nu: 54, nf: 118, fu: 54, ff: 118 }], [0.4, { torso: -14, head: -12, nu: 58, nf: 116, fu: 58, ff: 116 }], [0.52, { torso: -6, head: -4 }], [0.66, { torso: -15, head: -13, nu: 58, nf: 116, fu: 58, ff: 116 }]] },
  // one finger, three times, always the same button
  poke: { ms: 1450, land: 420, hand: ['open', 0.08, 0.9], go: [[0.22, 0.88], [0.8, 0.96]], fx: [[0.3, 'thud'], [0.48, 'thud'], [0.66, 'thud']],
    f: [[0.2, { torso: -4, head: -8, nu: 56, nf: 50 }], [0.3, { torso: -8, nu: 76, nf: 10 }], [0.38, { torso: -3, nu: 58, nf: 46 }], [0.48, { torso: -9, head: -10, nu: 76, nf: 10 }], [0.56, { torso: -3, nu: 58, nf: 46 }], [[0.66, 0.74], { torso: -12, head: -12, nu: 78, nf: 8 }]] },
  // the windmill: eyes shut, both arms, six times round
  mill: { ms: 1900, land: 380, hand: ['swing', 0.06, 0.94], go: [[0.14, 0.6], [0.2, 0.86], [0.84, 1.06]], fx: [[0.2, 'swish'], [0.32, 'swish'], [0.44, 'swish'], [0.56, 'swish'], [0.68, 'swish'], [0.8, 'swish']],
    f: [[0.1, { torso: 6, head: -16, nu: 170, nf: 20, fu: -20, ff: 30 }], [0.2, { torso: -10, head: -20, nu: 80, nf: 10, fu: 160, ff: 20 }], [0.32, { torso: -4, nu: -10, nf: 30, fu: 76, ff: 10 }], [0.44, { torso: -12, head: -22, nu: 84, nf: 10, fu: 164, ff: 20 }],
      [0.56, { torso: -4, nu: 168, nf: 20, fu: 74, ff: 10 }], [0.68, { torso: -13, head: -22, nu: 78, nf: 10, fu: -10, ff: 30 }], [0.8, { torso: -8, head: -18, nu: 30, nf: 30, fu: 82, ff: 10 }]] },
  // hands on his knees
  puffed: { ms: 2100, land: 900, go: [[0.2, 0.3], [0.5, 0.4], [0.8, 0.3]], fx: [[0.12, 'steps'], [0.46, 'swish']],
    f: [[0.2, { root: [0, 0, 22], torso: -34, head: 10, legF: -10, shinF: 16, legN: 6, shinN: 12, nu: 40, nf: 12, fu: 40, ff: 12 }], [0.34, { root: [0, 0, 16], torso: -28, head: 16 }], [0.46, { root: [0, 0, 20], torso: -30, nu: 84, nf: 14 }], [[0.62, 0.8], { root: [0, 0, 22], torso: -35, head: 6, legF: -10, shinF: 16, legN: 6, shinN: 12, nu: 40, nf: 12, fu: 40, ff: 12 }]] },
  // the loudmouth: rolls it back so far the whole street can read it
  bigone: { ms: 1650, land: 1000, hand: ['swing', 0.1, 0.86], go: [[0.2, 0.4], [0.46, 0.4], [0.6, 1.06], [0.76, 1.06]], fx: [[0.14, 'steps'], [0.52, 'swish'], [0.61, 'thud'], [0.61, 'shake']],
    f: [[0.2, { torso: 6, head: -10, nu: -40, nf: 60, fu: 60, ff: 30 }], [[0.36, 0.5], { root: [4, 0, 6], torso: 24, head: -6, legN: -18, legF: 8, nu: -112, nf: 30, fu: 84, ff: 0 }], [[0.61, 0.72], { root: [-4, 0, 6], torso: -26, head: 6, legF: -24, legN: 28, nu: 104, nf: 0, fu: -50, ff: 40 }]] },
  // tells the left side of the street, then the right, then you
  tells: { ms: 1900, land: 900, fx: [[0.4, 'steps']],
    f: [[0.2, { torso: 9, head: 16, nu: 100, nf: -10, fu: -40, ff: 0 }], [0.42, { torso: -6, head: -14, nu: -20, nf: 30, fu: 100, ff: -8 }], [[0.64, 0.8], { torso: 10, head: -8, nu: 34, nf: 126, fu: 36, ff: 124 }]] },
  // both hands up over his head, and down
  bothhands: { ms: 1450, land: 800, hand: ['swing', 0.14, 0.84], go: [[0.26, 0.5], [0.55, 1], [0.7, 1]], fx: [[0.46, 'swish'], [0.56, 'thud'], [0.57, 'dust']],
    f: [[[0.28, 0.42], { root: [0, 0, -12], torso: 14, head: 10, nu: 178, nf: 24, fu: 174, ff: 24 }], [[0.56, 0.66], { root: [0, 0, 14], torso: -26, head: -8, legF: -14, shinF: 12, legN: 18, nu: 62, nf: 4, fu: 58, ff: 6 }]] },
  // the process server: asks your name, and the paper is already in your pocket
  serve: { ms: 1600, land: 900, go: [[0.26, 0.6], [0.54, 0.98], [0.66, 0.98], [0.86, 0.3]], fx: [[0.1, 'steps'], [0.55, 'card'], [0.58, 'thud']],
    f: [[0.24, { torso: -6, head: -12, fu: 30, ff: 84, nu: -20, nf: 30 }], [0.38, { torso: -8, head: 8, fu: 36, ff: 70 }], [[0.55, 0.64], { torso: -14, head: 4, legF: -10, legN: 12, nu: 68, nf: 10, fu: 10, ff: 40 }], [0.76, { torso: 10, head: -14, fu: 60, ff: 122, nu: 6, nf: 10 }]] },
  // the corner of the briefcase, on his way past
  briefcase: { ms: 1200, land: 560, hand: ['swing', 0.06, 0.88], go: [[0.24, 0.5], [0.46, 1.08], [0.62, 1.2]], fx: [[0.36, 'swish'], [0.47, 'thud'], [0.48, 'card']],
    f: [[0.28, { torso: 8, head: 4, legF: 10, legN: -12, nu: -44, nf: 0 }], [[0.47, 0.58], { root: [-2, 0, 2], torso: -8, head: -10, legF: -20, legN: 20, nu: 62, nf: 0, fu: -30, ff: 60 }]] },
  // the old client: nine years, all in the one arm
  nine: { ms: 1500, land: 840, hand: ['swing', 0.2, 0.82], go: [[0.3, 0.6], [0.42, 0.6], [0.56, 0.98], [0.76, 0.9]], fx: [[0.1, 'steps'], [0.57, 'thud']],
    f: [[[0.26, 0.4], { torso: -4, head: -18, nu: -14, nf: 40, fu: -8, ff: 40 }], [[0.57, 0.66], { root: [-3, 0, 8], torso: -22, head: 4, legF: -14, legN: 16, nu: 88, nf: 6 }], [0.8, { torso: -14, head: -20, nu: 20, nf: 20 }]] },
  // two fists on your chest, like a door nobody opened
  promised: { ms: 1500, land: 520, go: [[0.24, 0.9], [0.34, 1.02], [0.74, 1.02]], fx: [[0.36, 'thud'], [0.6, 'thud']],
    f: [[0.22, { torso: 6, head: 8, nu: 100, nf: 60, fu: 98, ff: 62 }], [0.36, { torso: -14, head: -10, nu: 72, nf: 16, fu: 70, ff: 18 }], [0.48, { torso: 2, nu: 100, nf: 58, fu: 98, ff: 60 }], [[0.6, 0.72], { root: [0, 0, 8], torso: -18, head: -20, nu: 70, nf: 18, fu: 68, ff: 20 }]] },
  // his hand under your chin: look at me
  lookatme: { ms: 1650, land: 800, hand: ['open', 0.1, 0.86], go: [[0.3, 0.9], [0.8, 0.96]], fx: [[0.5, 'thud']],
    f: [[0.28, { torso: -8, head: -16, nu: 80, nf: 30 }], [[0.5, 0.74], { root: [0, 0, 2], torso: -12, head: 12, nu: 100, nf: 30, fu: 24, ff: 70 }]] },
  // ---- Ray's own (Dec 22)
  // Patrolman Russo: straight off the academy wall, overhead and square
  stick: { ms: 1150, land: 560, go: [[0.24, 0.5], [0.48, 1], [0.62, 1]], fx: [[0.4, 'swish'], [0.49, 'thud']],
    f: [[0.12, { torso: 3, head: 0, nu: 20, nf: 90 }], [0.3, { root: [0, 0, -8], torso: 9, head: -4, nu: 168, nf: 34, fu: 60, ff: 40 }], [[0.49, 0.58], { root: [0, 0, 6], torso: -14, head: 4, legF: -14, legN: 14, nu: 72, nf: 2, fu: -20, ff: 60 }]] },
  // one flat hand on your chest, the other one waiting for your number
  number: { ms: 1650, land: 760, hand: ['open', 0.1, 0.88], go: [[0.26, 0.86], [0.8, 0.86]], fx: [[0.46, 'thud'], [0.62, 'write']],
    f: [[0.26, { torso: 2, head: -6, nu: 80, nf: 40 }], [[0.46, 0.56], { torso: -8, head: -8, nu: 86, nf: 4, fu: 16, ff: 60 }], [[0.68, 0.8], { torso: -4, head: 4, nu: 84, nf: 6, fu: 52, ff: 64 }]] },
  // three taps, all exactly alike
  drill: { ms: 1500, land: 420, go: [[0.2, 0.9], [0.82, 0.98]], fx: [[0.28, 'thud'], [0.48, 'thud'], [0.68, 'thud']],
    f: [[0.18, { torso: 2, nu: 112, nf: 40 }], [0.28, { torso: -8, nu: 74, nf: 6 }], [0.38, { torso: 2, nu: 112, nf: 40 }], [0.48, { torso: -8, nu: 74, nf: 6 }], [0.58, { torso: 2, nu: 112, nf: 40 }], [[0.68, 0.78], { torso: -8, head: -4, nu: 74, nf: 6 }]] },
  // the bogus cop: the tin comes out, held a little too high and a little too long
  tin: { ms: 1600, land: 800, hand: ['open', 0.08, 0.88], go: [[0.3, 0.4], [0.52, 0.74], [0.8, 0.7]], fx: [[0.42, 'flash'], [0.54, 'thud']],
    f: [[0.2, { torso: -4, head: 10, nu: -10, nf: 70 }], [[0.38, 0.62], { torso: 8, head: -12, nu: 112, nf: 16, fu: -16, ff: 60 }], [0.72, { torso: -4, head: 14, nu: 96, nf: 30 }]] },
  // looks both ways, drops the hat brim, and hits you from the pocket
  dropact: { ms: 1500, land: 940, hand: ['swing', 0.4, 0.86], go: [[0.34, 0.14], [0.62, 1.04], [0.76, 1.04]], fx: [[0.52, 'swish'], [0.63, 'thud']],
    f: [[0.16, { torso: 3, head: 18 }], [0.32, { torso: -3, head: -14 }], [0.46, { root: [0, 0, 12], torso: 12, head: -6, nu: -58, nf: 74 }], [[0.63, 0.72], { root: [0, 0, -4], torso: -20, head: -8, legF: -20, legN: 22, nu: 112, nf: 42, fu: -40, ff: 60 }]] },
  // Internal Affairs: licks the pencil, writes, underlines it
  notes: { ms: 1950, land: 1000, fx: [[0.3, 'write'], [0.5, 'write'], [0.72, 'write']],
    f: [[0.16, { torso: 4, head: -6, nu: 60, nf: 116, fu: 38, ff: 98 }], [0.3, { torso: -6, head: 14, nu: 46, nf: 88, fu: 46, ff: 96 }], [0.4, { nu: 40, nf: 98 }], [0.5, { nu: 50, nf: 86 }], [[0.62, 0.68], { head: -10, torso: 2 }], [0.76, { torso: -6, head: 16, nu: 54, nf: 80, fu: 46, ff: 96 }]] },
  // steps in close and holds up the one finger
  question: { ms: 1600, land: 860, hand: ['open', 0.2, 0.86], go: [[0.36, 0.8], [0.8, 0.8]], fx: [[0.14, 'steps'], [0.54, 'dark']],
    f: [[0.3, { root: [0, 0, 0], torso: 2, head: 4, fu: -24, ff: 60 }], [[0.52, 0.62], { torso: -12, head: 10, nu: 74, nf: 66, fu: -30, ff: 70 }], [0.76, { torso: -14, head: 4, nu: 72, nf: 48 }]] },
  // a hand on your shoulder that turns out to weigh a lot
  sitson: { ms: 1450, land: 780, hand: ['open', 0.12, 0.84], go: [[0.3, 0.9], [0.76, 1.06]], fx: [[0.36, 'steps'], [0.55, 'thud'], [0.56, 'dust']],
    f: [[0.34, { torso: -2, head: 10, nu: 124, nf: -6 }], [[0.55, 0.7], { root: [0, 0, 12], torso: -20, head: 12, legF: -10, shinF: 10, legN: 12, nu: 70, nf: 10, fu: 20, ff: 50 }]] },
  // the sergeant: no windup at all, thirty years of practice
  oldschool: { ms: 980, land: 420, hand: ['swing', 0.1, 0.78], go: [[0.2, 0.7], [0.41, 1.08], [0.56, 1.08]], fx: [[0.42, 'thud'], [0.43, 'shake']],
    f: [[0.24, { torso: 6, head: -4, nu: 30, nf: 96 }], [[0.42, 0.54], { root: [-3, 0, 4], torso: -16, head: -4, legF: -16, legN: 14, nu: 60, nf: 62, fu: 30, ff: 60 }]] },
  // hits you, looks round at the kid, hits you again
  watchkid: { ms: 1700, land: 460, hand: ['swing', 0.08, 0.9], go: [[0.2, 0.9], [0.84, 1]], fx: [[0.27, 'thud'], [0.7, 'thud']],
    f: [[0.16, { torso: 8, nu: 120, nf: 50 }], [0.28, { torso: -14, head: 2, nu: 76, nf: 8 }], [[0.42, 0.52], { torso: 8, head: 20, nu: 10, nf: 40, fu: -46, ff: 10 }], [0.6, { torso: 10, head: -4, nu: 128, nf: 46, fu: 0, ff: 30 }], [[0.7, 0.8], { torso: -18, head: -6, legF: -12, legN: 14, nu: 70, nf: 6 }]] },
  // both hands on it, from behind his ear
  bigstick: { ms: 1650, land: 960, hand: ['swing', 0.12, 0.86], go: [[0.36, 0.4], [0.58, 1.04], [0.74, 1.04]], fx: [[0.5, 'swish'], [0.59, 'thud'], [0.6, 'shake'], [0.61, 'dust']],
    f: [[[0.3, 0.44], { root: [5, 0, 0], torso: 22, head: -8, legN: -14, legF: 10, nu: 148, nf: 78, fu: 122, ff: 86 }], [[0.59, 0.7], { root: [-5, 0, 10], torso: -28, head: 2, legF: -22, shinF: 12, legN: 26, nu: 64, nf: 6, fu: 54, ff: 22 }]] },
  // the rookie: starts forward, thinks better of it, fixes his cap
  firstweek: { ms: 1900, land: 900, fx: [[0.2, 'steps']], go: [[0.24, 0.1], [0.44, -0.02], [0.9, 0]],
    f: [[0.24, { torso: -8, head: -4, nu: 40, nf: 40, legF: -8, legN: 8 }], [0.42, { torso: 8, head: 10, nu: 10, nf: 60, legF: 4, legN: -4 }], [[0.62, 0.76], { torso: 2, head: 6, nu: 122, nf: 62 }]] },
  // the palooka: one foot. Then the other foot
  setsfeet: { ms: 2100, land: 1200, fx: [[0.3, 'thud'], [0.31, 'dust'], [0.62, 'thud'], [0.63, 'shake']],
    f: [[0.2, { torso: 6, legF: -26, shinF: 20, nu: 14, nf: 40, fu: 14, ff: 40 }], [0.3, { root: [0, 0, 6], torso: -4, legF: -14, shinF: 4 }], [0.5, { torso: -8, legF: -14, legN: 26, shinN: -30 }], [[0.62, 0.8], { root: [0, 0, 14], torso: -6, head: 6, legF: -16, shinF: 8, legN: 18, shinN: -4, nu: 40, nf: 84, fu: 44, ff: 80 }]] },
  // the arm goes back, and back, and you have time to think about it
  wayback: { ms: 2300, land: 1400, fx: [[0.3, 'swish'], [0.7, 'dark']],
    f: [[0.24, { torso: 8, head: -4, nu: -40, nf: 40, fu: 60, ff: 30 }], [0.5, { root: [4, 0, 4], torso: 20, head: -8, nu: -104, nf: 40, fu: 86, ff: 6, legN: -12, legF: 10 }], [[0.7, 0.86], { root: [7, 0, 6], torso: 29, head: -14, nu: -138, nf: 34, fu: 96, ff: 0, legN: -18, legF: 14 }]] },
  // and here it is
  lightsout: { ms: 1500, land: 820, hand: ['swing', 0, 0.86], go: [[0.36, 0.2], [0.54, 0.96], [0.74, 0.96]], fx: [[0.44, 'swish'], [0.55, 'thud'], [0.55, 'flash'], [0.56, 'shake'], [0.58, 'dust']],
    f: [[[0.06, 0.34], { root: [8, 0, 6], torso: 31, head: -14, nu: -142, nf: 30, fu: 98, ff: 0, legN: -20, legF: 14 }], [[0.55, 0.7], { root: [-8, 0, 12], torso: -36, head: 14, legF: -30, shinF: 18, legN: 34, nu: 126, nf: 16, fu: -70, ff: 30 }]] },
  // ---- Nora's own (Dec 22)
  // the deadbeat: waves it off with one hand and jabs with the other
  nextweek: { ms: 1250, land: 700, hand: ['swing', 0.4, 0.82], go: [[0.3, 0.3], [0.56, 1], [0.7, 1]], fx: [[0.2, 'swish'], [0.57, 'thud']],
    f: [[0.16, { torso: 6, head: 10, fu: 84, ff: 60 }], [0.3, { torso: 8, head: -8, fu: 70, ff: 20, nu: 10, nf: 80 }], [[0.57, 0.66], { torso: -14, head: 4, legF: -12, legN: 12, nu: 88, nf: 4, fu: 20, ff: 70 }]] },
  // both pockets inside out: see?
  pockets: { ms: 1800, land: 900, go: [[0.4, 0.2], [0.6, 0.66], [0.76, 0.2]], fx: [[0.3, 'tear'], [0.6, 'thud']],
    f: [[0.2, { torso: -8, head: 14, nu: 6, nf: 40, fu: 4, ff: 40 }], [[0.34, 0.46], { torso: 8, head: -10, nu: 62, nf: -20, fu: -62, ff: 20 }], [0.6, { torso: -16, head: -6, legN: 30, nu: 40, nf: 20, fu: -40, ff: 20 }], [0.76, { torso: 6, head: -8, nu: 60, nf: -18, fu: -60, ff: 20 }]] },
  // ducks his own punches
  bothfists: { ms: 1350, land: 440, hand: ['swing', 0.08, 0.86], go: [[0.2, 0.86], [0.78, 1]], fx: [[0.33, 'thud'], [0.62, 'thud']],
    f: [[0.2, { root: [0, 0, 12], torso: -10, head: 18, nu: 40, nf: 90, fu: 50, ff: 90 }], [0.33, { root: [0, 0, 6], torso: -20, head: 20, nu: 92, nf: 8 }], [0.48, { torso: -12, head: 18, nu: 40, nf: 90, fu: 44, ff: 84 }], [[0.62, 0.7], { torso: -22, head: 22, fu: 92, ff: 8, nu: 30, nf: 90 }]] },
  // old money: a short sharp rap with the silver end, as if you were a door
  owncane: { ms: 1100, land: 520, go: [[0.24, 0.6], [0.47, 0.94], [0.6, 0.94]], fx: [[0.36, 'swish'], [0.47, 'thud']],
    f: [[0.28, { torso: 8, head: -14, nu: 96, nf: 66 }], [[0.47, 0.56], { torso: -4, head: -10, legF: -6, legN: 6, nu: 78, nf: 10, fu: -28, ff: 60 }]] },
  // snaps his fingers over his shoulder, and paper happens to you
  lawyers: { ms: 1700, land: 960, fx: [[0.3, 'thud'], [0.5, 'card'], [0.62, 'card'], [0.72, 'write']],
    f: [[0.18, { torso: 6, head: -10, nu: 70, nf: 90 }], [0.3, { torso: 8, head: 14, nu: 130, nf: 60 }], [[0.54, 0.76], { torso: 4, head: -16, nu: 84, nf: 6, fu: -34, ff: 60 }]] },
  // walks right up under your chin, and then the cane, twice the arc
  whoiam: { ms: 1700, land: 1020, go: [[0.3, 0.86], [0.46, 0.7], [0.61, 1.04], [0.74, 1.04]], fx: [[0.1, 'steps'], [0.54, 'swish'], [0.61, 'thud'], [0.62, 'shake']],
    f: [[0.28, { torso: -10, head: -18, nu: 10, nf: 10 }], [0.46, { torso: 18, head: -8, nu: 170, nf: 50, fu: 40, ff: 30 }], [[0.61, 0.7], { root: [0, 0, 6], torso: -20, head: 0, legF: -16, legN: 18, nu: 72, nf: 0, fu: -40, ff: 40 }]] },
  // the dealer: five cards off the deck, straight at your face
  dealout: { ms: 1300, land: 560, go: [[0.2, 0.1], [0.7, 0.2]], fx: [[0.3, 'card'], [0.44, 'card'], [0.58, 'card']],
    f: [[0.18, { torso: 4, head: 6, nu: 46, nf: 96, fu: 44, ff: 90 }], [0.3, { torso: -6, nu: 92, nf: -4 }], [0.37, { nu: 56, nf: 80 }], [0.44, { torso: -8, nu: 86, nf: -4 }], [0.51, { nu: 56, nf: 80 }], [[0.58, 0.68], { torso: -10, head: -4, nu: 98, nf: -6 }]] },
  // slips one from under, looks the other way while he does it
  bottomcard: { ms: 1600, land: 900, go: [[0.4, 0.3], [0.6, 0.6], [0.76, 0.3]], fx: [[0.36, 'swish'], [0.56, 'card']],
    f: [[0.24, { torso: 2, head: 18, nu: 44, nf: 92, fu: 48, ff: 88 }], [0.4, { head: 20, nu: 30, nf: 100, fu: 54, ff: 88 }], [[0.56, 0.68], { torso: -12, head: -8, nu: 56, nf: 18, fu: 48, ff: 88 }]] },
  // the bank: rakes it all in, and you with it
  rakes: { ms: 1450, land: 760, hand: ['open', 0.1, 0.86], go: [[0.36, 0.86], [0.54, 0.92], [0.76, 0.6]], fx: [[0.52, 'thud'], [0.56, 'card'], [0.64, 'card']],
    f: [[0.32, { torso: -12, head: 4, nu: 110, nf: -10, fu: 104, ff: -8 }], [0.52, { torso: -16, nu: 78, nf: 10, fu: 74, ff: 10 }], [[0.66, 0.78], { root: [3, 0, 0], torso: 12, head: -10, nu: 20, nf: 90, fu: 24, ff: 86 }]] },
  // both arms round the pot
  pot: { ms: 1750, land: 860, fx: [[0.36, 'thud'], [0.5, 'card']],
    f: [[0.24, { torso: 6, head: 8, nu: 90, nf: -10, fu: 86, ff: -10 }], [[0.42, 0.74], { root: [0, 0, 12], torso: -24, head: 20, nu: 66, nf: 62, fu: 70, ff: 58, legF: -8, shinF: 10 }]] },
  // the lookout: turns the collar into you and keeps walking
  barge: { ms: 1150, land: 560, go: [[0.24, 0.3], [0.49, 1.16], [0.64, 1.06]], fx: [[0.2, 'steps'], [0.49, 'thud'], [0.5, 'shake']],
    f: [[0.24, { torso: -8, head: 14, nu: -20, nf: 60, fu: -30, ff: 50, legF: -14, legN: 14 }], [[0.49, 0.6], { root: [-6, 0, 4], torso: -32, head: 22, legF: -26, shinF: 10, legN: 24, nu: -30, nf: 70, fu: -36, ff: 60 }]] },
  // one hand up for quiet, and a long look down the street
  doorcheck: { ms: 1950, land: 900, fx: [[0.3, 'steps'], [0.7, 'dark']],
    f: [[0.2, { torso: 6, head: 20, nu: 10, nf: 20 }], [[0.38, 0.56], { torso: 13, head: 14, fu: 90, ff: 70, nu: -8, nf: 30 }], [[0.7, 0.84], { torso: -4, head: -10, nu: 44, nf: 96, fu: 30, ff: 60 }]] },
  // the rival bookkeeper: the flat of the ledger, then a line in it
  column: { ms: 1500, land: 560, go: [[0.2, 0.8], [0.37, 1], [0.48, 1], [0.64, 0.4]], fx: [[0.3, 'swish'], [0.38, 'thud'], [0.7, 'write']],
    f: [[0.22, { torso: 12, head: -4, nu: -50, nf: 10 }], [[0.38, 0.46], { torso: -14, head: 2, legF: -12, legN: 12, nu: 92, nf: 6, fu: -20, ff: 50 }], [[0.66, 0.8], { torso: -4, head: 16, nu: 52, nf: 74, fu: 56, ff: 84 }]] },
  // three little ones, counting
  carry: { ms: 1500, land: 420, go: [[0.18, 0.86], [0.84, 0.96]], fx: [[0.28, 'card'], [0.46, 'card'], [0.64, 'card'], [0.65, 'thud']],
    f: [[0.18, { torso: 4, head: 6, nu: 20, nf: 80 }], [0.28, { torso: -6, nu: 64, nf: 20 }], [0.37, { torso: 2, nu: 60, nf: 80 }], [0.46, { torso: -8, nu: 88, nf: 16 }], [0.55, { torso: 4, nu: 100, nf: 70 }], [[0.64, 0.76], { torso: -14, head: -4, nu: 118, nf: 4 }]] },
  // opens it at your page, runs a finger down, and slams it shut on you
  callsin: { ms: 1950, land: 1300, go: [[0.44, 0.2], [0.66, 1.02], [0.8, 1.02]], fx: [[0.16, 'card'], [0.3, 'write'], [0.4, 'write'], [0.67, 'thud'], [0.67, 'shake'], [0.68, 'card']],
    f: [[0.16, { torso: -4, head: 16, nu: 54, nf: 76, fu: 60, ff: 92 }], [0.36, { torso: -8, head: 20, nu: 50, nf: 76, fu: 44, ff: 82 }], [0.52, { torso: 14, head: -10, nu: 152, nf: 40, fu: 60, ff: 60 }], [[0.67, 0.78], { root: [0, 0, 6], torso: -26, head: -4, legF: -18, legN: 20, nu: 78, nf: 4, fu: 66, ff: 16 }]] },
  // the man in the wet coat: one slow hand, all the way up to your collar
  coldhands: { ms: 1900, land: 1050, hand: ['open', 0.1, 0.9], go: [[0.3, 0.4], [0.55, 0.94], [0.8, 0.94]], fx: [[0.2, 'fog'], [0.56, 'fog']],
    f: [[0.3, { root: [0, 0, 0], torso: -4, head: 8, nu: 40, nf: 0 }], [[0.55, 0.76], { torso: -14, head: 16, nu: 98, nf: 10, fu: 88, ff: 0 }]] },
  // stands there and lets it run off him
  drips: { ms: 2200, land: 1000, fx: [[0.12, 'fog'], [0.34, 'tear'], [0.6, 'fog']],
    f: [[[0.3, 0.5], { root: [0, 0, 8], torso: -10, head: 24, nu: -4, nf: 4, fu: 4, ff: 4 }], [0.68, { root: [0, 0, 8], torso: -8, head: 18, nu: 4, nf: 2 }], [0.84, { torso: -4, head: -6 }]] },
  // gets hold of you and walks backward, toward the water
  pullsin: { ms: 1800, land: 1040, hand: ['open', 0.12, 0.88], go: [[0.32, 1.06], [0.48, 1.06], [0.8, 0.2]], fx: [[0.34, 'thud'], [0.5, 'steps'], [0.58, 'fog'], [0.7, 'steps']],
    f: [[0.32, { torso: -20, head: 8, nu: 92, nf: 0, fu: 88, ff: 2, legF: -16, legN: 16 }], [0.46, { torso: -8, nu: 78, nf: 50, fu: 74, ff: 52 }], [[0.62, 0.8], { root: [6, 0, 6], torso: 20, head: 10, nu: 68, nf: 66, fu: 64, ff: 66, legN: -18, legF: 12 }]] },
  // ---- how a card's blow takes them (instead of the one flinch)
  'hit-snap': { ms: 950, land: 0, go: [[0.2, -0.1], [0.6, -0.04]], f: [[0.14, { root: [6, 0, -22], torso: 15, head: 34, legF: 10, legN: -14, nu: -50, nf: 20, fu: -54, ff: 20 }], [0.46, { root: [0, 0, 6], torso: 5, head: 8 }]] },
  'hit-fold': { ms: 1050, land: 0, go: [[0.18, -0.06], [0.6, -0.04]], f: [[[0.16, 0.42], { root: [0, 0, 30], torso: -30, head: -20, legF: -14, shinF: 24, legN: 12, shinN: 16, nu: 46, nf: 62, fu: 44, ff: 62 }], [0.7, { torso: -10, head: -4 }]] },
  'hit-fly': { ms: 1400, land: 0, go: [[0.22, -0.34], [0.55, -0.34]], fx: [[0.24, 'thud'], [0.26, 'dust']], f: [[0.14, { root: [14, 0, -30], torso: 20, head: 30, legF: -30, legN: 14, nu: 70, nf: 10, fu: 74, ff: 10 }], [[0.34, 0.5], { root: [6, 0, 70], torso: -18, head: -10, legF: -40, shinF: 60, legN: 30, shinN: 40, nu: 10, nf: 20, fu: 14, ff: 20 }]] },
  'hit-spin': { ms: 950, land: 0, go: [[0.2, -0.14], [0.6, -0.08]], f: [[0.16, { root: [2, 0, 6], torso: 22, head: 24, legF: 12, legN: -8, nu: 62, nf: 40, fu: -66, ff: 30 }], [0.4, { torso: -10, head: -8, nu: 20, fu: 10 }]] },
  // ---- while they wait
  'fidget-roll': { ms: 1500, land: 0, f: [[0.3, { torso: 4, head: 8, nu: -8, fu: -6 }], [0.6, { torso: -3, head: -9 }]] },
  'fidget-look': { ms: 1900, land: 0, f: [[[0.26, 0.6], { torso: 6, head: 15 }]] },
  'fidget-step': { ms: 1500, land: 0, go: [[0.3, 0.07], [0.7, 0.07]], f: [[0.2, { legF: -9, legN: 9 }], [0.5, { torso: -5, head: -5 }], [0.8, { legF: 6, legN: -7 }]] },
  'fidget-bounce': { ms: 1300, land: 0, f: [[0.15, { root: [0, -10, -10] }], [0.3, { root: [0, -16, 6] }], [0.45, { root: [0, -6, -10] }], [0.6, { root: [0, 8, 6] }], [0.75, { root: [0, 2, -10] }]] },
  'fidget-cuffs': { ms: 1500, land: 0, f: [[[0.28, 0.66], { head: -8, torso: -2, fu: 30, ff: 92, nu: 26, nf: 88 }], [0.48, { fu: 34, ff: 84, nu: 22, nf: 96 }]] },
};

// ------------------------------------------------------------ across the table (they face you)
const T: Record<string, Move> = {
  // the chair goes back, his hand comes out of his coat, and he is over the table
  knife: { ms: 1500, land: 800, fx: [[0.12, 'thud'], [0.44, 'swish'], [0.53, 'tear'], [0.54, 'shake']],
    f: [[[0.24, 0.38], { root: [2, 0, -46, 1.04], torso: 4, head: -6, nu: -128, nf: -30 }], [[0.54, 0.7], { root: [-3, -20, 34, 1.24], torso: -6, head: 6, nu: -24, nf: 26, fu: 14, ff: -20 }]] },
  // looks past you, at nothing
  away: { ms: 2300, land: 1000, f: [[0.24, { torso: 3, head: [13, 12, 6] }], [0.6, { root: [0, 0, 12], torso: 4, head: [16, 14, 12] }], [0.76, { torso: 2, head: [4, 2, 6] }]] },
  // no, no, no: both hands up
  no: { ms: 1900, land: 850, f: [[0.16, { root: [0, 0, -8], head: -9, nu: -22, nf: -48, fu: 22, ff: 48 }], [0.28, { head: 8 }], [0.4, { head: -9, nu: -18, nf: -56, fu: 18, ff: 56 }], [0.52, { head: 8 }], [0.66, { head: -4, nu: -22, nf: -46, fu: 22, ff: 46 }]] },
  // leans right in to sell it
  swear: { ms: 1900, land: 900, f: [[[0.26, 0.68], { root: [0, 0, 22, 1.09], torso: -2, head: 4, fu: -8, ff: 34 }], [0.46, { head: -4, fu: -8, ff: 44 }]] },
  // folds up small, then breathes
  shrink: { ms: 2100, land: 950, f: [[[0.28, 0.58], { root: [0, 0, 34, 0.96], torso: 2, head: [15, 0, 14], fu: -6, ff: 10, nu: 6, nf: -10 }], [0.8, { root: [0, 0, -8, 1.01], head: -4 }]] },
  // up out of the chair toward the door, and back down
  up: { ms: 1800, land: 850, fx: [[0.12, 'thud'], [0.2, 'steps'], [0.72, 'thud']], f: [[0.2, { root: [-2, 0, -60], head: 14, nu: 12, nf: 16, fu: -12, ff: -16 }], [[0.38, 0.56], { root: [7, 90, -44], torso: 5, head: 18 }], [0.74, { root: [0, 10, 14], head: -8 }]] },
  // a flashbulb, right in your eyes
  flash: { ms: 1500, land: 680, fx: [[0.45, 'flash']], f: [[[0.24, 0.42], { root: [0, 0, -6], torso: 2, head: 8, nu: -50, nf: -84 }], [0.5, { root: [0, 0, 4], torso: -3, head: -8, nu: -56, nf: -92 }]] },
  // everything in the tray goes up at once
  burn: { ms: 2100, land: 960, fx: [[0.3, 'swish'], [0.42, 'fire']], f: [[0.24, { root: [0, 0, 16], torso: 3, head: 9, fu: -10, ff: 26 }], [[0.46, 0.7], { root: [0, 0, -26, 0.97], torso: -4, head: -12, fu: 14, ff: -30, nu: -14, nf: -30 }]] },
  // her head goes down; when it comes up her face is shut
  veil: { ms: 2200, land: 1000, f: [[[0.26, 0.5], { root: [0, 0, 16], torso: 2, head: [14, 0, 14], nu: -8, nf: 16 }], [[0.68, 0.84], { root: [0, 0, -12, 1.03], torso: -2, head: -7 }]] },
  // a flat hand on the table: that name is finished
  spike: { ms: 1500, land: 700, fx: [[0.46, 'thud'], [0.46, 'shake']], f: [[0.28, { root: [0, 0, -14], torso: 3, head: -8, fu: 24, ff: 30 }], [[0.47, 0.72], { root: [0, 0, 18, 1.08], torso: -4, head: 7, fu: -10, ff: -14 }]] },
  // the hand goes up, and across
  bless: { ms: 2200, land: 1000, f: [[0.22, { root: [0, 0, -8], head: -6, fu: 34, ff: 36 }], [0.34, { fu: 14, ff: 20, head: 6 }], [0.48, { fu: 30, ff: 10, torso: 3 }], [0.62, { fu: 30, ff: 46, torso: -3, head: -4 }], [0.78, { root: [0, 0, 6], head: 8 }]] },
  // leans across for what you owe
  plate: { ms: 2100, land: 1000, fx: [[0.4, 'write']], f: [[[0.3, 0.52], { root: [0, 0, 24, 1.1], torso: -4, head: 6, fu: -16, ff: -10 }], [0.72, { root: [0, 0, -6], torso: 3, head: -6, fu: 10, ff: 12 }]] },
  // ---- how a card takes them
  'hit-jump': { ms: 900, land: 0, f: [[0.14, { root: [0, 0, -40, 0.95], torso: 3, head: -12, fu: 16, ff: 20, nu: -16, nf: -20 }], [0.42, { root: [0, 0, 8], head: 6 }]] },
  'hit-glare': { ms: 1500, land: 0, f: [[[0.16, 0.6], { root: [4, 14, 8, 0.97], torso: 5, head: 20, nu: -34, nf: -50 }]] },
  'hit-sink': { ms: 1500, land: 0, f: [[[0.3, 0.66], { root: [0, 0, 32, 0.95], torso: -2, head: [12, 0, 10] }]] },
  // ---- while they wait
  'fidget-door': { ms: 2100, land: 0, f: [[[0.22, 0.56], { head: 13, torso: 2 }]] },
  'fidget-lean': { ms: 2300, land: 0, f: [[[0.3, 0.7], { root: [0, 0, -12, 0.98], torso: 3, head: -5 }]] },
  'fidget-shift': { ms: 1700, land: 0, f: [[0.26, { root: [0, -9, 5], torso: -3, head: 4 }], [0.6, { root: [0, 7, 2], torso: 2, head: -3 }]] },
  'fidget-drum': { ms: 1500, land: 0, f: [[0.16, { ff: 7 }], [0.26, { ff: 0 }], [0.36, { ff: 7 }], [0.46, { ff: 0 }], [0.56, { ff: 7 }], [0.7, { ff: 0, head: -4 }]] },
};
export const MOVES: Readonly<Record<string, Move>> = {
  ...Object.fromEntries(Object.entries(K).map(([k, m]) => [`k:${k}`, m])),
  ...Object.fromEntries(Object.entries({ r: R, n: N, j: J, p: P }).flatMap(([h, t]) => Object.entries(t).map(([k, m]) => [`${h}:${k}`, m]))),
  ...Object.fromEntries(Object.entries(E).map(([k, m]) => [`e:${k}`, m])),
  ...Object.fromEntries(Object.entries(T).map(([k, m]) => [`t:${k}`, m])),
};
export const isMove = (name: string): boolean => name in MOVES;

// ------------------------------------------------------------ playing them
const EASE = 'cubic-bezier(.35,.05,.3,1)';
/** What is playing on each puppet, so the next move can take over cleanly. */
const live = new WeakMap<Element, { anims: Animation[]; timers: number[]; held: HTMLElement[]; prop?: HTMLElement }>();
export function stopMove(pz: Element): void {
  const l = live.get(pz);
  if (!l) return;
  l.anims.forEach((a) => a.cancel()); l.timers.forEach((t) => clearTimeout(t));
  l.held.forEach((e) => { e.style.animation = ''; });
  l.prop?.remove();
  live.delete(pz);
}
// 'g g-shaw-fu', 'o-g o-g-fu' and 'g g-fu' are all his far arm; the same joint for every puppet
const joint = (pz: Element, j: string): HTMLElement | null => pz.querySelector<HTMLElement>(`.g[class$="g-${j}"], .g[class$="-${j}"], .o-g[class$="g-${j}"]`);
const HANDS: Record<string, string> = {
  open: '.pf-open, [class$="-openN"], [class$="-openF"], [class$="-openL"], [class$="-openR"]',
  swing: '.pf-swing, .p-jabF, [class$="-swingN"]',
  point: '.p-pointF',
};
const FISTS = '.pf-fist, .p-fistF, [class$="-fistN"], [class$="-fistF"], [class$="-handL"], [class$="-handR"]';

/**
 * Play a move on a puppet. gap: how many stage pixels lie between him and the other man (0 at a table).
 * dir: which way forward is on the screen (1 right, -1 left).
 */
export function playMove(stage: HTMLElement, pz: HTMLElement, name: string, gap: number, dir: 1 | -1): void {
  const m = MOVES[name];
  stopMove(pz);
  if (!m) return;
  const anims: Animation[] = [], timers: number[] = [], held: HTMLElement[] = [];
  const run = (el: Element, frames: Keyframe[], easing = 'linear'): void => { anims.push(el.animate(frames, { duration: m.ms, easing })); };
  const parts = new Set(m.f.flatMap(([, p]) => Object.keys(p) as Joint[]));
  // across a table the table hangs on the same joint as he does: he gets up, it stays where it is
  const table = pz.querySelector('.pc[class$="-table"]');
  for (const j of parts) {
    const el = joint(pz, j);
    if (!el) continue;
    if (j === 'root' && table) { rise(pz, el, m, run); continue; }
    // only the poses that name the joint: before the first and after the last it eases from and to where it rests
    const moved = m.f.some(([, p]) => Array.isArray(p[j])), sized = m.f.some(([, p]) => Array.isArray(p[j]) && p[j].length > 3);
    const turn = (): string => { const r = getComputedStyle(el).rotate; return r === 'none' ? '0deg' : r; }, r0 = turn();
    // his breathing stops on this joint while the move plays: two animations of one joint can paint the wrong one in Chrome
    el.style.animation = 'none'; held.push(el);
    const first: Keyframe = { offset: 0, easing: EASE, rotate: r0, ...(moved ? { translate: '0 0' } : {}), ...(sized ? { scale: '1' } : {}) }, kf: Keyframe[] = [first];
    for (const [at, p] of m.f) {
      const v = p[j];
      if (v === undefined) continue;
      const [r, x, y, s] = Array.isArray(v) ? v : [v, 0, 0, 1];
      const k: Keyframe = { rotate: `${r}deg`, easing: EASE, ...(moved ? { translate: `${x}px ${y}px` } : {}), ...(sized ? { scale: String(s ?? 1) } : {}) };
      for (const t of Array.isArray(at) ? at : [at]) kf.push({ ...k, offset: t });
    }
    kf.sort((x, y) => (x.offset as number) - (y.offset as number)); // a pose may fall inside another's hold
    kf.push({ ...first, offset: 1, rotate: turn() });
    run(el, kf);
  }
  if (m.go && gap) {
    // measured in the puppet's own (scaled, maybe mirrored) pixels
    const box = pz.offsetWidth ? pz.getBoundingClientRect().width / pz.offsetWidth : 1, view = stage.getBoundingClientRect().width / 1280 || 1;
    const mirrored = new DOMMatrix(getComputedStyle(pz.parentElement!).transform).a < 0;
    const far = (Math.max(0, gap) / (box / view || 1)) * dir * (mirrored ? -1 : 1);
    const at = (t: number, g: number): Keyframe => ({ offset: t, translate: `${(far * g).toFixed(1)}px 0px`, easing: EASE });
    run(pz, [at(0, 0), ...m.go.map(([t, g]) => at(t, g)), at(1, 0)]);
  }
  if (m.fade) run(pz, [{ offset: 0, opacity: 1 }, ...m.fade.map(([t, o]) => ({ offset: t, opacity: o })), { offset: 1, opacity: 1 }]);
  if (m.hand) {
    const [h, a, b] = m.hand, up = [...pz.querySelectorAll(HANDS[h]!)];
    if (up.length) {
      const flip = (on: number, off: number): Keyframe[] => [{ offset: 0, opacity: off }, { offset: a, opacity: off }, { offset: a, opacity: on }, { offset: b, opacity: on }, { offset: b, opacity: off }, { offset: 1, opacity: off }];
      up.forEach((el) => run(el, flip(1, 0)));
      pz.querySelectorAll(FISTS).forEach((el) => {
        // a puppet with only one spare hand picture keeps his other fist
        const side = /(N|F|L|R)$/.exec(el.className)?.[1];
        if (!side || up.some((u) => u.className.endsWith(side)) || el.matches('.pf-fist')) run(el, flip(0, 1));
      });
    }
  }
  let prop: HTMLElement | undefined;
  const fist = m.hold && joint(pz, 'fh');
  if (m.hold && fist) {
    // it hangs on the hand's own joint, so it turns and travels with the arm
    const [p, a, b] = m.hold, [src, w, turn, x, y] = PROPS[p];
    const pic = document.createElement('img');
    pic.className = 'mv-held'; pic.src = src; pic.alt = '';
    pic.style.cssText = `left:${FIST[0] + x}px;top:${FIST[1] + y}px;width:${w}px;rotate:${turn}deg`;
    fist.prepend(pic); // behind his fingers
    run(pic, [{ offset: 0, opacity: 0 }, { offset: a, opacity: 0 }, { offset: a, opacity: 1 }, { offset: b, opacity: 1 }, { offset: b, opacity: 0 }, { offset: 1, opacity: 0 }]);
    prop = pic;
  }
  for (const [t, f] of m.fx ?? []) timers.push(window.setTimeout(() => effect(stage, pz, f, dir), t * m.ms));
  live.set(pz, { anims, timers, held, ...(prop ? { prop } : {}) });
  timers.push(window.setTimeout(() => { if (live.get(pz)?.timers === timers) stopMove(pz); }, m.ms + 10));
}

/** The root's poses, given to the man alone (his body and his arms), turning about the same point the root does. */
function rise(pz: HTMLElement, root: HTMLElement, m: Move, run: (el: Element, frames: Keyframe[]) => void): void {
  const origin = (e: HTMLElement): number[] => getComputedStyle(e).transformOrigin.split(' ').map(parseFloat);
  const [rx, ry] = origin(root) as [number, number];
  for (const j of ['torso', 'arms']) {
    const el = joint(pz, j);
    if (!el) continue;
    const [ex, ey] = origin(el) as [number, number], dx = rx - ex, dy = ry - ey;
    const at = (offset: number, v: Turn): Keyframe => {
      const [r, x, y, s = 1] = Array.isArray(v) ? v : [v, 0, 0];
      return { offset, easing: EASE, transform: `translate(${dx + x}px, ${dy + y}px) rotate(${r}deg) scale(${s}) translate(${-dx}px, ${-dy}px)` };
    };
    run(el, [at(0, 0), ...m.f.flatMap(([t, p]) => (p.root === undefined ? [] : (Array.isArray(t) ? t : [t]).map((o) => at(o, p.root!)))), at(1, 0)]);
  }
}

/** A move from the art boards, with him crossing the street to land it: only the steps, on top of the move's class. */
export function stride(stage: HTMLElement, pz: HTMLElement, gap: number, dir: 1 | -1, ms: number, land: number, go: number): void {
  stopMove(pz);
  if (!gap || !go) return;
  const box = pz.getBoundingClientRect().width / (pz.offsetWidth || 1), view = stage.getBoundingClientRect().width / 1280 || 1;
  const mirrored = new DOMMatrix(getComputedStyle(pz.parentElement!).transform).a < 0;
  const far = (gap / (box / view || 1)) * dir * (mirrored ? -1 : 1) * go, hit = Math.min(0.7, land / ms);
  const a = pz.animate([{ offset: 0, translate: '0px 0px', easing: EASE }, { offset: hit * 0.92, translate: `${far.toFixed(1)}px 0px` }, { offset: Math.min(0.8, hit + 0.2), translate: `${far.toFixed(1)}px 0px`, easing: EASE }, { offset: 1, translate: '0px 0px' }], { duration: ms });
  const timers = [window.setTimeout(() => { if (live.get(pz)?.timers === timers) stopMove(pz); }, ms + 10)];
  live.set(pz, { anims: [a], timers, held: [] });
}

// ------------------------------------------------------------ what goes with them
function add(stage: HTMLElement, cls: string, html: string, style: string, ms: number): HTMLElement {
  const el = document.createElement('div');
  el.className = `mvx ${cls}`; el.style.cssText = style; el.innerHTML = html;
  (stage.querySelector('#fx') ?? stage).appendChild(el);
  window.setTimeout(() => el.remove(), ms);
  return el;
}
function effect(stage: HTMLElement, pz: HTMLElement, f: Fx, dir: 1 | -1): void {
  if (!pz.isConnected) return;
  const r = stage.getBoundingClientRect(), k = 1280 / (r.width || 1280), b = pz.getBoundingClientRect();
  const x = Math.round((b.left + b.width / 2 - r.left) * k), y = Math.round((b.top + b.height * 0.42 - r.top) * k);
  if (f === 'shake') { shake(stage); audio.sfx('stamp', { rate: 0.6, vol: 0.9 }); }
  else if (f === 'thud') audio.sfx('stamp', { rate: 0.5, vol: 0.45 });
  else if (f === 'swish') audio.sfx('slide', { rate: 1.7, vol: 0.4 });
  else if (f === 'steps') audio.sfx('steps', { rate: 1.5, vol: 0.4 });
  else if (f === 'tear') audio.sfx('tear', { rate: 1.1, vol: 0.6 });
  else if (f === 'write') audio.sfx('slide', { rate: 0.8, vol: 0.5 });
  else if (f === 'flash') { add(stage, 'mvx-flash', '', '', 900); audio.sfx('lighter', { rate: 0.7 }); }
  else if (f === 'dark') add(stage, 'mvx-dark', '', '', 1500);
  else if (f === 'dust') add(stage, 'mvx-dust', '', `left:${x + dir * 60 - 130}px;top:440px`, 900);
  else if (f === 'fog') { add(stage, 'mvx-fog', '', '', 2400); audio.sfx('slide', { vol: 0.5, rate: 0.5 }); }
  else if (f === 'fire') { add(stage, 'mvx-fire', [1, 2, 4, 1].map((n, i) => `<img src="game/fx/flame-${n}.webp" alt="" style="left:${i * 84}px;animation-delay:${i * 60}ms">`).join(''), `left:${Math.max(300, x + dir * 170 - 170)}px;top:${stage.classList.contains('fp') ? 330 : 300}px`, 1500); audio.sfx('burn', { vol: 0.6 }); }
  else if (f === 'red') add(stage, 'mvx-red', '', '', 900);
  else if (f === 'papers') {
    const px = x + dir * 150;
    add(stage, 'mvx-papers', Array.from({ length: 9 }, (_, i) => `<i style="--dx:${dir * (60 + i * 46)}px;--dy:${-150 + ((i * 67) % 210)}px;--r:${200 + i * 95}deg;animation-delay:${(i % 4) * 35}ms"></i>`).join(''), `left:${px}px;top:${y - 30}px`, 1500);
    audio.sfx('tear', { rate: 1.3, vol: 0.5 });
  } else if (f.startsWith('toss:')) {
    const p = f.slice(5) as Prop, to = dir < 0 ? 264 : 965, from = x + dir * 70, w = Math.round(PROPS[p][1] * 0.5);
    add(stage, 'mvx-throw thing', `<img src="${propPic(p)}" alt="" style="width:${w}px">`, `left:${from - w / 2}px;top:${y - 50}px;--dx:${to - from}px;--dy:20px`, 520);
    audio.sfx('draw', { rate: 1.1 });
  } else if (f === 'card' || f === 'bottle') {
    // thrown from his hand to the other man
    const to = dir < 0 ? 264 : 965, from = x + dir * 70;
    add(stage, `mvx-throw ${f}`, `<img src="${f === 'card' ? 'game/cards/paper-newsprint.webp' : 'game/props/bottle.webp'}" alt="">`, `left:${from}px;top:${y - 40}px;--dx:${to - from}px;--dy:${f === 'card' ? 60 : 10}px`, 520);
    audio.sfx('draw', { rate: 1.3 });
  }
}

// ------------------------------------------------------------ while nobody is doing anything
/** Now and then someone on stage does something small. who: the puppets that may, each with the names of his own habits. */
export function fidget(stage: HTMLElement, who: { pz: HTMLElement; habits: string[]; dir: 1 | -1; gap: number }[]): void {
  const free = who.filter((w) => w.habits.length && !live.has(w.pz) && w.pz.classList.length === 1);
  const w = free[Math.floor(Math.random() * free.length)];
  if (w) playMove(stage, w.pz, w.habits[Math.floor(Math.random() * w.habits.length)]!, w.gap, w.dir);
}
