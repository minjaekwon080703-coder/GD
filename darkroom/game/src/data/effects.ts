// More fight effects for Kessler (Dec 22, 2026; MJ: "making the effects appear more. i feel like i havent seen rattled or
// stuff like that too often"). Before this, his starting deck had no card that made anyone Rattled or Off balance, and no
// enemy ever put either on him. Now, for Kessler only (switch: SIMPLE.effects):
//  - his starting twelve swap one Jab for a Hook and one Lean in for a Bright lamp;
//  - Rattled and Off balance also land on him, with the same rule as on them, and enemies can gain Edge;
//  - cancelling a lie leaves the suspect Rattled (EFFECTS.caughtRattles);
//  - Cracking is new: it hurts by itself at the start of his move, straight past lies, and drops by 1.
import type { MoveFx } from '../engine/types';

export const EFFECTS = {
  caughtRattles: 1, // turns of Rattled when a shown lie is cancelled (this turn is the first)
  bossEdge: 1, // Edge a boss gains when he changes gear at half
} as const;

/** Rattled and Cracking make long sit-downs shorter, so the ones the bot found easier start with this much more (Kessler only). */
export const TOUGHER: Readonly<Record<string, number>> = {
  'old-self-denial': 0.2, 'old-self-anger': 0.1, vivian: 0.12, deacon: 0.08,
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`nobody-${n}`, 0.14])),
};

interface More { fx: MoveFx[]; text: string }
const rattle = (n = 1): More => ({ fx: [{ k: 'rattle', n }], text: `You are Rattled for ${n} turn${n === 1 ? '' : 's'}` });
const unsteady = (n = 1): More => ({ fx: [{ k: 'unsteady', n }], text: `You are Off balance for ${n} turn${n === 1 ? '' : 's'}` });
const enrage = (n: number): More => ({ fx: [{ k: 'enrage', n }], text: `He gains ${n} Edge` });

/** What a move does on top of its own effects when Kessler is playing: enemy id, then move id. */
export const MORE: Readonly<Record<string, Record<string, More>>> = {
  'dock-thug': { 'heavy-swing': rattle() },
  'hired-muscle': { shove: unsteady(), 'wind-up': enrage(1) },
  pickpocket: { trip: unsteady() },
  'knife-man': { feint: rattle() },
  'crooked-cop': { 'flash-the-badge': unsteady() },
  'deacons-man': { sap: rattle() },
  'washed-up-boxer': { 'one-two': rattle(), haymaker: rattle() },
  shutterbug: { flashbulb: unsteady() },
  'card-sharp': { 'deal-you-in': unsteady() },
  'the-tail': { 'melt-back': enrage(1), follow: unsteady() },
  'vice-sergeant': { 'book-you': rattle() },
  cleaner: { 'cold-stare': rattle() },
  torch: { smoke: unsteady() },
  collector: { collect: rattle() },
  choirboy: { hook: rattle() },
  coyle: { grip: unsteady() },
  shaw: { grapple: unsteady() },
  'shaw-beat': { grapple: unsteady() },
  moreau: { 'pop-the-flash': unsteady() },
  vivian: { 'hard-look': rattle() },
  whitcomb: { 'kill-the-story': unsteady() },
  deacon: { leverage: rattle() },
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`nobody-${n}`, { 'cold-water': unsteady() }])),
};
