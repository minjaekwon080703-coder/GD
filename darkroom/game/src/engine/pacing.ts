// Loop pacing (Dec 13, 2026): the live goal line, merged stops and the per-loop cap's words.
// Kept apart from engine/night.ts so the other Dec 13 threads (stop twists, fights) touch different files.
import { MOREAU_SCHEDULE, NIGHT, STOP_NAME, SUSPECTS, type StopKind } from '../data/night';
import { CLUE_SETUPS } from '../data/replay';
import { mergedStopsFor } from '../data/simplify';
import type { Hero } from './types';

/** Stops folded into others (Dec 13): the doctor into the chapel (the deacon patches you), the gym into the darkroom (develop or train).
 *  Old data that still names the doctor or the gym (side cases, trails) means the stop it was folded into. */
export const MERGED: Partial<Record<StopKind, StopKind>> = { doctor: 'chapel', gym: 'darkroom' };
/** Kessler's counters merged in the simplify pass (#22): the diner into the pawn shop, the quiet booth into the phone booth. */
export const MERGED_K: Partial<Record<StopKind, StopKind>> = { diner: 'pawn', booth: 'phone' };
export const stopIs = (kind: StopKind, want: StopKind, hero?: Hero): boolean => kind === want || MERGED[want] === kind || (mergedStopsFor(hero) && MERGED_K[want] === kind);

export type Piece = 'motive' | 'means' | 'opportunity';
const PIECES0: { k: Piece; mem: string; who: 'vivian' | 'moreau' | 'whitcomb' }[] = [
  { k: 'motive', mem: 'why-i-did-it', who: 'vivian' },
  { k: 'means', mem: 'how-i-did-it', who: 'moreau' },
  { k: 'opportunity', mem: 'when-i-did-it', who: 'whitcomb' },
];
const at = (m: number): string => { const t = (22 * 60 + m) % (24 * 60), h = Math.floor(t / 60) % 12 || 12; return `${h}:${String(t % 60).padStart(2, '0')}`; };

function hours(who: 'vivian' | 'moreau' | 'whitcomb', clock: number): string {
  const sched = who === 'moreau' ? MOREAU_SCHEDULE.map((x) => ({ place: x.place as StopKind, from: x.from, to: x.to })) : SUSPECTS[who].schedule.map((x) => ({ place: x.place as StopKind, from: x.from, to: x.to }));
  const left = sched.filter((x) => x.to > clock);
  if (!left.length) return 'gone for tonight';
  return left.map((x) => `the ${STOP_NAME[x.place].toLowerCase()} ${at(Math.max(x.from, clock))} to ${at(x.to)}`).join(', then ');
}

export interface Goal { piece: Piece | null; who: string | null; text: string }
/** The weakest of motive, means and opportunity for the case, and where to get it tonight. Kessler's case only. */
export function goalOf(run: { loop: number; memories: string[]; leads?: Record<string, number>; hero?: string; accused?: string; clues?: { set: number } }, clock = 0, talked?: string): Goal {
  if (run.hero && run.hero !== 'kessler') return { piece: null, who: null, text: '' };
  // the evidence shuffle: who holds which piece this game
  const hold = CLUE_SETUPS[run.clues?.set ?? 0] ?? CLUE_SETUPS[0]!;
  const PIECES = PIECES0.map((p) => ({ ...p, who: hold[p.k === 'opportunity' ? 'opp' : p.k] }));
  // strength: held 3, a lead that is ripe tonight 1, a lead not ripe yet 2 (nothing to do tonight), nothing 0
  const strength = (p: (typeof PIECES0)[number]): number => {
    if (run.memories.includes(p.mem)) return 3;
    const l = run.leads?.[p.who];
    if (p.k === 'means' && l !== undefined) return l + NIGHT.leadGap <= run.loop ? 1 : 2;
    return 0;
  };
  // ties: the pieces that need a second break go first (they take nights to ripen), Vivian's motive last
  const tie: Record<Piece, number> = { means: 0, opportunity: 1, motive: 2 }; // the Means needs the second break
  const open = PIECES.filter((p) => strength(p) < 3).sort((a, b) => strength(a) - strength(b) || tie[a.k] - tie[b.k]);
  if (!open.length) return run.accused === 'him'
    ? { piece: null, who: null, text: 'All three are pinned. After 3:15: the scene on the pier, then the precinct.' }
    : { piece: null, who: null, text: 'All three are found. Pin him on the case board and tie the strings.' };
  const p = open[0]!, s = strength(p), name = p.who === 'moreau' ? 'Moreau' : SUSPECTS[p.who].short;
  const word = p.k.toUpperCase();
  if (s === 2) return { piece: p.k, who: p.who, text: `${word} is thin. ${name} is still sweating it: break him again on loop ${run.leads![p.who]! + NIGHT.leadGap} or later.` };
  if (talked) return { piece: p.k, who: p.who, text: `${word} is thin. One interrogation a night, and you've had yours (${talked === 'moreau' ? 'Moreau' : SUSPECTS[talked as 'vivian']?.short ?? talked}).` };
  return { piece: p.k, who: p.who, text: `${word} is thin. ${name}${s === 1 ? ' is ready to give up the rest' : ' holds it'}: ${hours(p.who, clock)}.` };
}

export const CAP_TALK = 'One interrogation a night. You’ve had yours';
/** Kessler's one sit-down a night is already used: who it was with ('' when it is still free). Other heroes have no cap. */
export function talkSpent(n: { slots?: { talk?: string }; ray?: unknown; nora?: unknown; john?: unknown; pruitt?: unknown }): string {
  const t = n.slots?.talk;
  if (!t || n.ray || n.nora || n.john || n.pruitt) return '';
  return t === 'moreau' ? 'Moreau' : t === 'vivian' ? 'Vivian Lark' : t === 'whitcomb' ? 'Whitcomb' : t === 'deacon' ? 'the Deacon' : t;
}
/** What Kessler says when he walks in on a suspect after tonight's sit-down is spent. */
export const spentLine = (who: string, here: string): string => `${here} is right there, but I've had my one sit-down tonight, with ${who}. Push a second one and the whole street hears about it. Tomorrow night.`;
export const CAP_BOSS = 'Not again tonight. You’ve had your shot';
