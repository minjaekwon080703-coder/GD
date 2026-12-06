// Which puppet move goes with what, and where things sit on the 1280 x 720 screen. No rules here.
import type { CardType, Enemy, FightKind, MoveKind } from '../engine/types';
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
  hurt: { move: 'hit', ms: 960, land: 0 },
};

/** The two finished opponent puppets. Everyone else borrows the dock heavy until theirs is made. */
const THUG = {
  moves: { swing: { move: 'o-swing', ms: 1160, land: 520 }, grab: { move: 'o-grab', ms: 1460, land: 700 }, other: { move: 'o-grab', ms: 1460, land: 700 } },
  hurt: { move: 'o-hit', ms: 960, land: 0 },
};
const MOREAU = {
  moves: { lie: { move: 'o-lie', ms: 1860, land: 900 }, stall: { move: 'o-stall', ms: 2260, land: 1100 }, other: { move: 'o-stall', ms: 2260, land: 900 } },
  hurt: { move: 'o-crack', ms: 1160, land: 0 },
};
const QUIET: Anim = { move: '', ms: 700, land: 350 };

export function oppAnim(e: Enemy, kind: MoveKind): Anim {
  const m = (e.puppet === 'moreau' ? MOREAU.moves : THUG.moves) as Record<string, Anim>;
  if (kind === 'run' || kind === 'backup') return QUIET;
  return m[kind] ?? m.other ?? QUIET;
}
export const oppHurt = (e: Enemy): Anim => (e.puppet === 'moreau' ? MOREAU.hurt : THUG.hurt);
export const rigOf = (e: Enemy): Rig => (e.puppet === 'moreau' ? SET.felix_moreau : SET.dock_thug);
export const backOf = (kind: FightKind): Rig => (kind === 'interrogation' ? SET.felix_moreau : SET.dock_thug);

/** Where the scraps sit when there is one opponent (taken from the two fight mockups). */
export const SPOT = {
  street: { slip: [888, 44], name: [1090, 150, 150], strip: [1094, 202], notes: [1096, 236], stamp: [952, 212], bubble: [660, 150], time: [580, 144], lost: [584, 184], stat: 'GRIT' },
  interrogation: { slip: [892, 48], name: [1080, 210, 190], strip: [1084, 262], notes: [1086, 296], stamp: [930, 200], bubble: [660, 150], time: [726, 20], lost: [724, 110], stat: 'COMPOSURE' },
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
