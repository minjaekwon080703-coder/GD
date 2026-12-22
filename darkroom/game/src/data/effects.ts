// More fight effects for Kessler (Dec 22, 2026; MJ: "making the effects appear more. i feel like i havent seen rattled or
// stuff like that too often"). Before this, his starting deck had no card that made anyone Rattled or Off balance, and no
// enemy ever put either on him. Now, for Kessler only (switch: SIMPLE.effects):
//  - his starting twelve swap one Jab for a Hook and one Lean in for a Bright lamp;
//  - Rattled and Off balance also land on him, with the same rule as on them, and enemies can gain Edge;
//  - cancelling a lie leaves the suspect Rattled (EFFECTS.caughtRattles);
//  - Cracking is new: it hurts by itself at the start of his move, straight past lies, and drops by 1.
import type { MoveFx, SigId } from '../engine/types';

export const EFFECTS = {
  caughtRattles: 1, // turns of Rattled when a shown lie is cancelled (this turn is the first)
  bossEdge: 1, // Edge a boss gains when he changes gear at half
  griefAfter: 2, griefMinutes: 2, // Grief: cards you play each turn before it costs, and what each one after that costs
  retainer: 8, // damage Whitcomb's lawyer stops from the first hit each turn
  tithe: 3, // Composure the Deacon gets back for each Nerve you leave unspent
  union: 5, // Guard Coyle gains each turn while a dockhand stands
  rhythmEvery: 4, rhythmMinutes: 3, // the Choirboy answers every nth card
} as const;

/** Effects that belong to one enemy each (Dec 22; MJ: "make certain enemies or bosses give unique effects"). */
export const SIGNATURES: Readonly<Record<string, SigId>> = {
  whitcomb: 'retainer', pickpocket: 'slippery', deacon: 'tithe', coyle: 'union', shaw: 'partner', 'shaw-beat': 'partner',
  'old-self-denial': 'mirror', 'old-self-anger': 'mirror', choirboy: 'rhythm',
};

/** Rattled and Cracking make long sit-downs shorter, so the ones the bot found easier start with this much more
 *  (Kessler only). Coyle and the Deacon start with less, to make room for their own effects. */
export const TOUGHER: Readonly<Record<string, number>> = {
  'old-self-denial': 0.2, 'old-self-anger': 0.1, vivian: 0.12, deacon: -0.04, coyle: -0.1,
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`nobody-${n}`, 0.14])),
};

interface More { fx: MoveFx[]; text: string }
const plural = (n: number): string => `${n} turn${n === 1 ? '' : 's'}`;
const rattle = (n = 1): More => ({ fx: [{ k: 'rattle', n }], text: `You are Rattled for ${plural(n)}` });
const unsteady = (n = 1): More => ({ fx: [{ k: 'unsteady', n }], text: `You are Off balance for ${plural(n)}` });
const enrage = (n: number): More => ({ fx: [{ k: 'enrage', n }], text: `He gains ${n} Edge` });
const cover = (n: number, who = 'He'): More => ({ fx: [{ k: 'cover', n }], text: `${who} gains ${n} Guard` });
const coverAll = (n: number): More => ({ fx: [{ k: 'cover', n, all: true }], text: `All of them gain ${n} Guard` });
const blind = (n = 1): More => ({ fx: [{ k: 'blind', n }], text: `You are Blinded for ${plural(n)}` });
const cut = (n: number): More => ({ fx: [{ k: 'cut', n }], text: `You are Bleeding ${n}` });
const grief = (n = 1): More => ({ fx: [{ k: 'grief', n }], text: `You feel Grief for ${plural(n)}` });
const both = (...m: More[]): More => ({ fx: m.flatMap((x) => x.fx), text: m.map((x) => x.text).join('. ') });

/** What a move does on top of its own effects when Kessler is playing: enemy id, then move id. */
export const MORE: Readonly<Record<string, Record<string, More>>> = {
  'dock-thug': { 'heavy-swing': rattle() },
  'hired-muscle': { shove: unsteady(), 'wind-up': both(enrage(1), cover(6)) },
  pickpocket: { trip: unsteady() },
  'knife-man': { feint: rattle(), lunge: cut(3) },
  'crooked-cop': { 'flash-the-badge': unsteady(), 'call-backup': cover(6), cuffs: cover(6) },
  'corner-boy': { 'mouth-off': coverAll(2) },
  'deacons-man': { sap: rattle(), 'hold-him': cover(5) },
  'washed-up-boxer': { 'one-two': rattle(), haymaker: rattle(), clinch: cover(5) },
  shutterbug: { flashbulb: blind() },
  'card-sharp': { 'deal-you-in': unsteady() },
  'the-tail': { 'melt-back': enrage(1), follow: unsteady() },
  'vice-sergeant': { 'book-you': rattle(), frisk: cover(4) },
  cleaner: { 'cold-stare': rattle() },
  torch: { smoke: unsteady() },
  collector: { collect: rattle() },
  bodyguard: { grab: cover(4) },
  choirboy: { hook: rattle(), counter: cover(5) },
  coyle: { grip: unsteady() },
  shaw: { grapple: unsteady() },
  'shaw-beat': { grapple: unsteady() },
  moreau: { 'pop-the-flash': blind(), fuss: cover(6) },
  vivian: { silence: grief(), 'widows-veil': grief(), 'hard-look': rattle(), composes: cover(6, 'She') },
  whitcomb: { 'kill-the-story': unsteady() },
  deacon: { leverage: rattle() },
  ...Object.fromEntries([1, 2, 3, 4, 5].map((n) => [`nobody-${n}`, { 'cold-water': unsteady(), 'clam-up': cover(6) }])),
};
