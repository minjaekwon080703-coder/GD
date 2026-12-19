// Loop pacing (Dec 13, 2026, "Build loop pacing and rule ladder"): one rule more on each of loops 2 to 4 (a fixed ladder,
// each rule stays on), then from loop 5 a random "tonight" card drawn at dawn on top of the ladder.
// Each rule is plain data the night reads; the hero murmurs it the first time it is on (data/tutorial.ts).
// HOOK for the fights thread: RULE_ENEMIES[ruleId] lists street encounter ids mixed into street fights while
// that rule is on (an even share with the lane's usual crews). Filled from ENEMY_HOOKS in data/enemies.ts.
import type { Lane } from './night';
import { PRESSURE } from './life';

export interface RuleDef {
  id: string;
  /** The name on the card, in capitals on screen. */
  name: string;
  /** What it does, one plain sentence. */
  text: string;
  /** Heat the night starts at. */
  startHeat?: number;
  /** Cash added at the start of the night (negative takes it). */
  cash?: number;
  /** Extra Grit on street crews after 1:00 am. */
  lateGrit?: number;
  /** Extra Composure on a suspect you have broken on an earlier loop (they know your face). */
  waryComposure?: number;
  /** Ambush odds multiplied by this. */
  ambush?: number;
  /** Minutes added to each lane crossed. */
  cross?: number;
  /** A lane where every crossing into it costs extra (the fire on the docks). */
  laneCross?: [Lane, number];
  /** Every price at the pawn shop and diner changes by this many dollars. */
  prices?: number;
  /** Street fight cash multiplied by this. */
  streetCash?: number;
  /** The night is foggy whatever the window said. */
  fog?: boolean;
}

/** The ladder: loop 2, 3 and 4 each add one rule, and it stays on for the rest of the case. */
export const LADDER: { loop: number; rule: RuleDef }[] = [
  { loop: 2, rule: { id: 'patrols', name: 'PATROLS OUT', text: 'Somebody called it in. Every night now starts at Heat 1.', startHeat: 1 } },
  { loop: 3, rule: { id: 'late-crews', name: 'LATE CREWS', text: 'After 1:00 am the street crews are meaner: +6 Grit.', lateGrit: 6 } },
  { loop: 4, rule: { id: 'wary', name: 'SUSPECTS GET WARY', text: 'Anyone you have broken on an earlier night sits down ready: +8 Composure.', waryComposure: 8 } },
  // Dec 17 (longer runs, 9 loops): two more rungs so loops 6 to 9 don't all play the same.
  { loop: 6, rule: { id: 'shakedown', name: 'SHAKEDOWN', text: 'Word is out you are good for it. Pawn shop and diner prices are $2 higher, and street crews carry a third less cash.', prices: 2, streetCash: 0.67 } },
  { loop: 8, rule: { id: 'two-cards', name: 'EVERYTHING AT ONCE', text: 'The whole city is on edge. Two tonight cards every night from now on.' } },
];
/** From this loop a second tonight card is drawn as well (the EVERYTHING AT ONCE rung). */
export const TWO_TONIGHT_FROM = 8;

/** Tonight cards: one drawn at random at each dawn from loop 5 on (never the same as last night's). */
export const TONIGHT: RuleDef[] = [
  { id: 'police-sweep', name: 'POLICE SWEEP', text: 'Cops on every corner. Ambushes twice as likely.', ambush: 2 },
  { id: 'loose-ends', name: 'LOOSE ENDS', text: 'Somebody is tidying up. The night starts at Heat 2, but street crews carry $3 more.', startHeat: 2, streetCash: 1.5 },
  { id: 'docks-fire', name: 'FIRE ON THE DOCKS', text: 'A warehouse is burning. Crossing into the Docks costs 15 more minutes.', laneCross: ['docks', 15] },
  { id: 'collection-night', name: 'COLLECTION NIGHT', text: 'The Deacon’s men are collecting. You start $10 short, and prices are $2 lower.', cash: -10, prices: -2 },
  { id: 'payday', name: 'PAYDAY', text: 'Somebody paid what they owed. You start with $10 more.', cash: 10 },
  { id: 'fog-bank', name: 'FOG BANK', text: 'The fog rolls in off the bay. Every pin past the first row starts face-down.', fog: true },
  { id: 'downpour', name: 'DOWNPOUR', text: 'Rain all night. Each lane crossed takes 5 more minutes; ambushes half as likely.', cross: 5, ambush: 0.5 },
  { id: 'quiet-night', name: 'A QUIET NIGHT', text: 'Nobody is out. No ambushes, but street crews carry half the cash.', ambush: 0, streetCash: 0.5 },
];
export const RULE: Record<string, RuleDef> = Object.fromEntries([...LADDER.map((l) => l.rule), ...TONIGHT].map((r) => [r.id, r]));

/** The fights thread's enemies, by rule id (HOOK: empty until the new enemies land). */
export const RULE_ENEMIES: Record<string, string[]> = {
  wary: ['the-tail'], 'police-sweep': ['vice-sergeant'], 'loose-ends': ['cleaner'], 'docks-fire': ['torch'], 'collection-night': ['collector'],
};

export const TONIGHT_FROM = 5;

/** What the rules read from the run. */
export interface RuleRun { loop: number; tonight?: string; tonight2?: string; /** Pressure level (Dec 19): this many notes on the office wall, all on every night. */ pressure?: number }
/** Pressure's notes as rules, level 1 first. */
export const PRESSURE_RULES: RuleDef[] = PRESSURE.map((p, i) => ({ id: `pressure-${i + 1}`, ...p }));

/** The rules on for this loop: the ladder so far, plus tonight's card (two from loop 8). */
export function activeRules(run: RuleRun): RuleDef[] {
  const out = LADDER.filter((l) => run.loop >= l.loop).map((l) => l.rule);
  if (run.pressure) out.push(...PRESSURE_RULES.slice(0, run.pressure));
  if (run.loop >= TONIGHT_FROM && run.tonight && RULE[run.tonight]) out.push(RULE[run.tonight]!);
  if (run.loop >= TWO_TONIGHT_FROM && run.tonight2 && RULE[run.tonight2]) out.push(RULE[run.tonight2]!);
  return out;
}
/** The rule this loop adds (the ladder's new step, or tonight's card), for the dawn and the murmur. */
export function newRule(run: RuleRun): RuleDef | null {
  const step = LADDER.find((l) => l.loop === run.loop);
  if (step) return step.rule;
  return run.loop >= TONIGHT_FROM && run.tonight ? RULE[run.tonight] ?? null : null;
}
/** Sum (or product) of one field over the rules that are on. */
export const ruleSum = (run: RuleRun, k: 'startHeat' | 'cash' | 'lateGrit' | 'waryComposure' | 'cross' | 'prices'): number =>
  activeRules(run).reduce((a, r) => a + (r[k] ?? 0), 0);
export const ruleMul = (run: RuleRun, k: 'ambush' | 'streetCash'): number =>
  activeRules(run).reduce((a, r) => a * (r[k] ?? 1), 1);
export const ruleEnemies = (run: RuleRun): string[] => activeRules(run).flatMap((r) => RULE_ENEMIES[r.id] ?? []);
