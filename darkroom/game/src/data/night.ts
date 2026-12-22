// The night as data: the map's rules, the stops, the prices, Moreau's schedule, keepsakes and items.
// (Night map layout.md and Gameplay.md.) Change numbers here, not in the rules code.
import { RAY_ITEMS, RAY_KEEPSAKES } from './ray-night';
import { NORA_ITEMS, NORA_KEEPSAKES } from './nora-night';
import { JOHN_ITEMS, JOHN_KEEPSAKES } from './john-night';
import { PRUITT_ITEMS, PRUITT_KEEPSAKES } from './pruitt-night';

export type Lane = 'docks' | 'downtown' | 'market' | 'hills' | 'street';
export type StopKind = 'fight' | 'pawn' | 'diner' | 'chapel' | 'doctor' | 'gym' | 'darkroom' | 'evidence' | 'booth' | 'phone' | 'flashback' | 'studio' | 'pub' | 'hotel' | 'courier' | 'jazz' | 'waterfront' | 'precinct' | 'beat' | 'event';

export const NIGHT = {
  newStreetShare: 20, // % of street rolls that meet one of the 3 new street enemies (Dec 13)
  minutes: 480, // 10:00 pm to 6:00 am
  crane: 315, // 3:15 am: Crane dies on the waterfront. A fixed point of every night, like 6:00
  miniBossCash: 15,
  lateAt: 180, // 1:00 am: the tougher street enemies
  walkLane: 5, // Dec 22 (the person: longer runs): 5 again (10 from Dec 18)
  farMinutes: 60, // Dec 18: the fourth column (Market street) on the wide rows: 60 minutes to cross into it, whatever lane you're in
  thinKeep: 0.3, // Dec 18: after tonight's sit-down (or a boss fight) only this share of the later rows' suspect places (or boss gyms) stays on the map
  walkCross: 20, // per lane crossed
  stopMinutes: 5, // Dec 22 (the person: longer runs, mainly by cutting the minutes stops take): 5 (15 from Dec 18, 10 before)
  secondUpgradeMinutes: 5, // Dec 22: was 15
  // The blessing's deals (Dec 19, "deals with a catch"): Blood money cash, Guilt added by Blood money / Wrong crowd,
  // Heat from a Silver print, stops Fast feet makes free, and how much weaker (Wrong crowd) or stronger (Lie low) opponents start.
  boon: { bloodCash: 80, guilt: 10, heat: 2, freeStops: 3, softFights: 3, hardFights: 2, soft: 15 },
  flashbackMinutes: 60, // Dec 18 (the person): a Flashback takes an hour (was 20)
  flashbackGuilt: 1,
  nerveBonusCap: 3, // +1 per loop from the Flashback, up to 6 Nerve in all
  ambushPerHeat: 0.02,
  phoneMinutes: 5, // the phone booth: 5 again since Dec 22 (10 from Dec 18)
  phoneFavor: [3, 2] as [number, number], // the voice's favor: Heat -3 for +2 hidden Guilt (DRAFT)
  strayClueOdds: 0.15, // a won street fight: 15% a stray clue falls out of their pockets (DRAFT)
  rainCross: 5, // rain: each lane crossed takes 5 more minutes (DRAFT)
  rainAmbush: 0.5, // rain: ambush odds halved (DRAFT)
  heatMax: 10,
  heatStreetFight: 1,
  // The first night guides a new player (the person, Dec 12, 2026): row 1 is all street fights (no Heat for it),
  // row 2 is one street with Moreau's photo studio, so the second stop is always an interrogation. Loop 1 only.
  guidedFirstNight: true,
  heatFailedInterrogation: 3,
  boothHeat: 3,
  payoffHeat: 2,
  hotPricesAt: 7,
  hotPriceExtra: 2,
  streetCash: [2, 5] as [number, number],
  barFightCash: 5,
  pockets: 3,
  streetMapRows: 6, // the office's street map: rows of pins face-up at the start of every night
  keepsakeSlots: 4,
  keepKeepsakes: true, // Dec 18: Kessler's keepsakes stay with him across loops (the other heroes' still reset at dawn)
  startCash: 20, // decided: every night starts with $20
  tipRows: 3,
  lateEditionRows: 5,
  coffeeFights: 2,
  clippingBonus: 4,
  oldBadgeUntil: 4,
  cardGameBet: 9,
  cardGameWin: 0.5,
  cardGameSilver: 0.03, // Dec 18: was 0.1 (silver rarer)
  pawnCards: 3, // DRAFT (invented)
  pawnKeepsakes: 2,
  dirtyUpgradeGuilt: 1,
  thirdChairLoop: 3, // the Deacon's third bodyguard in the back room (Another chair at the table)
  // Guilt builds up over the whole case (it lives in the run). Tiers picked by the user, December 10, 2026:
  // low 0-14, middle 15-44, high 45+, and the worst endings (The new fixer, Erased) from 75.
  middleGuilt: 15,
  negativeFrom: 3, // Dec 19: the once-a-run fight in negative can come from this loop (Kessler, ordinary street fights)
  negativeOdds: 0.25, // ... the chance each such fight is the one
  negativeSure: 6, // ... and from this loop the next one surely is
  // Dec 22: the once-a-run fights of John (The lost night, on the first walk of a night) and Pruitt (The hearing, an ordinary street fight)
  surpriseFrom: 4, // can come from this loop
  surpriseOdds: 0.3, // the chance each time
  surpriseSure: 6, // and from this loop the next one surely is
  lostNightTo: 180, // The lost night: he wakes at 1:00 ...
  lostNightRow: 5, // ... this many rows on ...
  lostNightCards: 3, // ... with this many cards he didn't pick ...
  lostNightDrink: 6, // ... and this much Drink in him
  mirrorTier: 2, // Dec 19: from this Guilt tier (high) the old self in the office mirror swaps a card in tonight's deck, once a night
  highGuilt: 45, // from here the voice's 10:00 call adds its postscript
  worstGuilt: 75,
  // The ending path (Concept v1.md, Gameplay.md):
  finalCallAt: 420, // DRAFT (picked as the default Dec 10, 2026): the voice's final call at 5:00 am (Crane dead, the accusation made)
  leadGap: 5, // Dec 17 (longer runs): 5, so the killer is pinned around loop 6 (was 4, loop 5). Moreau: the clue comes from a break this many loops after the first. Retuned Dec 13 with the one-interrogation-a-night cap:
  // only the Means holder needs the second break now (Moreau, or Whitcomb in the shuffle's second set-up); the Opportunity comes at once.
  keptMax: 3, // cards remembered from dead nights, in every starting deck after (Dec 13, 2026)
  // Exhibits stay for the whole case, so the later nights push back harder (Dec 22): this share more Grit and Composure
  // for each loop past the first, on top of FIGHT.loopScale. Kessler only.
  relicTough: 0.08,
  loopLimit: 9, // Dec 17: 9 loops (was 7): the ninth night ending with nothing settled is Too many loops (or Erased at the worst Guilt)
  shawGrit: 15, // Shaw comes back with +15 Grit each time
  shawMemories: 7, // the most remembered moves he keeps (one a night)
  craneScene: 5, // DRAFT (invented): Guilt for SHUT HIM UP (Silenced)
} as const;

// ---------- the map ----------
export const MAP = {
  rows: 40,
  split: { from: 4, to: 8, length: 5 },
  bridge: { from: 9, to: 14, length: 2 },
  chokeBands: [[3, 8], [9, 16], [17, 24]] as [number, number][],
  place: { first: [1, 3] as [number, number], gap: [3, 5] as [number, number] },
  // Dec 18 (the person: "the map doesn't always have to be 3 columns"): with the split and the bridge off (simplify #4),
  // the rows from 3 on come in stretches: a few rows of three lanes, then a wide stretch with a fourth column (Market
  // street, 60 minutes to cross into) or a narrow stretch of two (Docks and Hills).
  shape: { from: 3, normal: [2, 3] as [number, number], wide: [2, 3] as [number, number], narrow: [1, 2] as [number, number] },
} as const;

/** Dec 18: Kessler's Flashback is on the map only on these loops (the person: "spread them out, maybe 2, 4, 6"). */
export const FLASHBACK_LOOPS = [2, 4, 6, 8];
/** Dec 18: the far column's stops (Market street, 60 minutes to reach): richer than the rest. Dec 19: the first row of each
 *  stretch is a boss's own place (the Choirboy's gym, Mickey Shaw's beat), used for nothing else. */
export const FAR_WEIGHTS: [StopKind, number][] = [['fight', 25], ['evidence', 20], ['darkroom', 20], ['pawn', 20], ['chapel', 15]];
/** Dec 18: the places that thin out once tonight's one sit-down is used (the person: they "dominate the map"). */
export const THIN_TALK: StopKind[] = ['studio', 'hotel', 'courier', 'jazz', 'pub'];

/** Lanes left to right. A lane's place in this list decides how many lanes a crossing crosses. */
export const LANE_ORDER: Lane[] = ['docks', 'downtown', 'market', 'hills'];
export const LANE_NAME: Record<Lane, string> = { docks: 'Docks', downtown: 'Downtown', market: 'Market', hills: 'Hills', street: 'One street' };

/** Random stops (face-down pins) and their weights. */
export const STOP_WEIGHTS: [StopKind, number][] = [
  // Dec 13: the doctor folded into the chapel, the gym into the darkroom (their weights went with them).
  ['fight', 45], ['pawn', 7], ['diner', 7], ['chapel', 13], ['darkroom', 14], ['evidence', 7], ['booth', 7],
];

/** Rows kept for places that come later. Each one still draws a random stop. (The precinct, the last of them, is built.) */
export const RESERVED: { place: string; lane: Lane; rows: number[] }[] = [];
/** The suspects' places: a pin every 6 rows in its lane (rows at a shift of 0). Each lane's rows shift by 0 to 5 every night. */
export type PlaceKind = 'hotel' | 'courier' | 'jazz' | 'chapel' | 'waterfront' | 'precinct';
export const PLACES: { kind: PlaceKind; lane: Lane; rows: number[] }[] = [
  { kind: 'hotel', lane: 'downtown', rows: [1, 7, 13, 19, 25, 31, 37] },
  { kind: 'courier', lane: 'downtown', rows: [3, 9, 15, 21, 27, 33, 39] },
  { kind: 'jazz', lane: 'downtown', rows: [5, 11, 17, 23, 29, 35] },
  { kind: 'chapel', lane: 'hills', rows: [5, 11, 17, 23, 29, 35] },
  // Coyle's pier before 3:15 (Crane behind him), the scene from 3:15 to 3:45 (the nobody).
  { kind: 'waterfront', lane: 'docks', rows: [3, 9, 15, 21, 27, 33, 39] },
  // The police precinct: open after 3:15 once the accusation is made (Gameplay.md). Downtown's fourth place, on its own rows.
  { kind: 'precinct', lane: 'downtown', rows: [14, 20, 26, 32, 38] },
];
export const PLACE_SHIFT: [number, number] = [0, 5];

export const STOP_NAME: Record<StopKind, string> = {
  phone: 'Phone booth',
  fight: 'Street fight', pawn: 'Pawn shop', diner: 'All-night diner', chapel: 'Chapel', doctor: "Doctor's back room", gym: 'Boxing gym',
  darkroom: 'Darkroom', evidence: 'Evidence room', booth: 'Quiet booth', flashback: 'Flashback', studio: 'Photo studio', pub: 'Pub',
  hotel: 'Hotel bar', courier: 'Courier building', jazz: 'Jazz club', waterfront: 'Waterfront', precinct: 'Police precinct',
  event: 'Chance meeting', // Dec 22: a random event (data/events.ts)
  beat: "Shaw's beat", // Dec 19: Mickey Shaw's own place, on Market street; nothing else happens there
};
/** Stops that take NIGHT.stopMinutes once you do something there. */
export const SERVICE: StopKind[] = ['pub', 'chapel', 'doctor', 'gym', 'darkroom', 'evidence', 'booth', 'pawn', 'diner'];

/** Street fight odds by lane, in the order of STREET_ENCOUNTERS: [before 1:00, after 1:00]. */
export const LANE_ODDS: Record<Lane, [number[], number[]]> = {
  docks: [[40, 20, 10, 10, 5, 15], [30, 30, 10, 10, 5, 15]],
  downtown: [[15, 10, 25, 15, 25, 10], [5, 20, 25, 15, 25, 10]],
  market: [[15, 10, 30, 15, 15, 15], [5, 20, 30, 15, 15, 15]],
  hills: [[20, 10, 15, 25, 5, 25], [10, 20, 15, 25, 5, 25]],
  street: [[30, 15, 15, 15, 10, 15], [20, 25, 15, 15, 10, 15]],
};

/** Who ambushes you, by Heat: [lowest Heat, highest Heat, encounters with weights]. */
export const AMBUSHERS: [number, number, [string, number][]][] = [
  [1, 3, [['pickpocket', 1], ['knife-man', 1], ['corner-boys', 1]]], // DRAFT (invented): an even three-way split
  [4, 6, [['crooked-cop', 1], ['cop-and-thug', 1]]], // DRAFT (invented): "often with a dock thug" read as 50%
  [7, 10, [['deacons-men', 1]]],
];

// ---------- Moreau ----------
/** His night, in minutes after 10:00 pm. The same every loop. */
export const MOREAU_SCHEDULE: { place: 'studio' | 'pub'; from: number; to: number }[] = [
  { place: 'studio', from: 0, to: 180 }, // 10:00 pm to 1:00 am
  { place: 'pub', from: 210, to: 300 }, // 1:30 to 3:00 am
  { place: 'studio', from: 345, to: 480 }, // 3:45 to 6:00 am
];

// ---------- the other suspects (Gameplay.md, Suspect schedules) ----------
export type SuspectId = 'vivian' | 'whitcomb' | 'deacon' | 'nobody';
export interface SuspectDef {
  id: SuspectId; name: string; short: string;
  /** Where and when, in minutes after 10:00 pm. `back` is the jazz club's back room, behind the Choirboy. */
  schedule: { place: PlaceKind; from: number; to: number; back?: boolean }[];
  /** What breaking them gives you to keep (the nobody gives nothing but his reason). */
  prize?: string;
  prizeLine: string;
}
export const SUSPECTS: Record<SuspectId, SuspectDef> = {
  vivian: {
    id: 'vivian', name: 'Vivian Lark', short: 'Vivian',
    schedule: [{ place: 'hotel', from: 0, to: 180 }, { place: 'chapel', from: 210, to: 330 }], // 10:00 to 1:00, then 1:30 to 3:30
    prize: 'why-i-did-it', prizeLine: 'Vivian breaks. The Motive clue is yours to keep: Why I did it.',
  },
  whitcomb: {
    id: 'whitcomb', name: 'Lyle Whitcomb', short: 'Whitcomb',
    schedule: [{ place: 'courier', from: 0, to: 420 }], // 10:00 to 5:00 (Dec 19, the person: one place per boss; the hotel bar is Vivian's, the jazz club the Deacon's)
    prize: 'when-i-did-it', prizeLine: 'Whitcomb breaks. The Opportunity clue is yours to keep: When I did it.',
  },
  deacon: {
    id: 'deacon', name: 'The Deacon', short: 'The Deacon',
    schedule: [{ place: 'jazz', from: 0, to: 360, back: true }, { place: 'chapel', from: 390, to: 480 }], // 10:00 to 4:00 behind the Choirboy, then 4:30 to 6:00
    prize: 'the-negative', prizeLine: 'The Deacon breaks. You take the Negative instead of burning it.',
  },
  // Tonight's killer: one of five, picked at random for each new game (run.nobody), the same one every loop.
  nobody: {
    id: 'nobody', name: 'The nobody', short: 'The nobody',
    schedule: [{ place: 'waterfront', from: 315, to: 345 }], // the scene, 3:15 to 3:45: the only place to catch him
    prizeLine: 'He breaks, and the reason is small.',
  },
};
export const SUSPECT_IDS: SuspectId[] = ['vivian', 'whitcomb', 'deacon', 'nobody'];
/** The Choirboy's keepsake. Not sold anywhere. */
export const HYMNAL = 'hymnal';
/** Iron Mike Coyle's keepsake. Not sold anywhere. */
export const CARGO_HOOK = 'cargo-hook';

// ---------- rewards and prices ----------
/** Paper odds: newsprint / case-file / photo / silver. Dec 18: silver halved or less (was 1 street, 3 table): a silver card
 *  on about 1.5% of street reward screens and 2.8% of interrogation ones (tools/sim/silver.sim.ts). */
export const PAPER_ODDS = {
  street: [['newsprint', 51], ['casefile', 40.5], ['photo', 8], ['silver', 0.5]],
  interrogation: [['newsprint', 31], ['casefile', 51], ['photo', 17], ['silver', 1]],
  pawn: [['newsprint', 50], ['casefile', 40], ['photo', 10]], // DRAFT (invented): the street odds without silver
} as const;
export const CARD_PRICE: Record<string, number> = { newsprint: 6, casefile: 9, photo: 18 };
export const PRICE = { keepsake: 30, tradeIn: 15, tip: 4, payoff: 6, patch: 5 } as const; // patch: the chapel's poor box for the Wounds (Dec 13, DRAFT)
/** The pawn shop's A COPY slip: another copy of a card you already carry, by its paper (once a visit). */
export const COPY_PRICE: Partial<Record<string, number>> = { starter: 4, newsprint: 6, casefile: 9, photo: 15 };

export interface KeepsakeDef { id: string; name: string; effect: string; text: string; inFight?: boolean }
/** Kessler's 6 keepsakes not tied to mini bosses (8 with the hymnal and cargo hook). The lighter is the starting one.
 *  Cut from 12 to 8 on December 10, 2026: the hip flask, cigarette case, ferry timetable and rosary moved to the
 *  other playable characters (John Doe, Harold Pruitt, Nora Malone x2; Gameplay.md). */
export const KEEPSAKES: KeepsakeDef[] = [
  { id: 'lighter', name: 'The lighter', effect: 'Burn it', text: 'Once per fight, burn a card from your hand: it is out for this fight only (back in your deck afterwards), and you draw a fresh one.', inFight: true },
  { id: 'pocket-watch', name: 'The pocket watch', effect: 'Rewind', text: 'Once per fight, the shown hit or Stall misses: you lose nothing.', inFight: true },
  { id: 'notebook', name: "The dead informant's notebook", effect: 'Dirt on everyone', text: 'Once per interrogation, cancel or tear down any lie, whatever its clue. It makes no memory.', inFight: true },
  { id: 'old-badge', name: 'Old badge', effect: '', text: 'Street fights you choose add no Heat until Heat reaches 4.' },
  { id: 'silver-dollar', name: 'Lucky silver dollar', effect: '', text: 'Card rewards offer 4 cards instead of 3.' },
  { id: 'clipping', name: 'The clipping', effect: '', text: 'Memory cards deal +4 damage.' },
];
export const KEEPSAKE: Record<string, KeepsakeDef> = {
  ...Object.fromEntries(KEEPSAKES.map((k) => [k.id, k])),
  hymnal: { id: 'hymnal', name: 'Hymnal', effect: '', text: 'Once per fight, the last card you played this turn plays again, free. The Choirboy drops it.', inFight: true },
  'cargo-hook': { id: 'cargo-hook', name: 'Cargo hook', effect: '', text: '+1 Edge in every street fight. Iron Mike Coyle drops it.' },
  ...Object.fromEntries(RAY_KEEPSAKES.map((k) => [k.id, k])), // Ray Doyle's 8 (data/ray-night.ts)
  ...Object.fromEntries(NORA_KEEPSAKES.map((k) => [k.id, k])), // Nora Malone's 8 (data/nora-night.ts)
  ...Object.fromEntries(JOHN_KEEPSAKES.map((k) => [k.id, k])), // John Doe's 8 (data/john-night.ts)
  ...Object.fromEntries(PRUITT_KEEPSAKES.map((k) => [k.id, k])), // Harold Pruitt's 8 (data/pruitt-night.ts)
};

export interface ItemDef { id: string; name: string; price: number; at: 'diner' | 'pawn' | 'chapel'; text: string; use: 'map' | 'fight' | 'both' | 'walk' }
export const ITEMS: ItemDef[] = [
  { id: 'cab-fare', name: 'Cab fare', price: 5, at: 'pawn', use: 'walk', text: 'Cross to another lane with no walking time.' },
  { id: 'late-edition', name: 'The late edition', price: 3, at: 'diner', // moved from the pawn shop when coffee was cut (Dec 13)
    use: 'map', text: 'Flip the face-down pins in the next 5 rows.' },
  { id: 'bandage', name: 'Bandage', price: 4, at: 'pawn', use: 'both', text: 'Remove 1 Wound card on the spot, in a fight too.' },
  { id: 'snub-nose', name: 'Snub nose 38', price: 6, at: 'pawn', use: 'fight', text: 'End a street fight at once, with no card and no cash, for +2 Heat.' },
];
export const ITEM: Record<string, ItemDef> = Object.fromEntries([...ITEMS, ...RAY_ITEMS, ...NORA_ITEMS, ...JOHN_ITEMS, ...PRUITT_ITEMS].map((i) => [i.id, i]));
