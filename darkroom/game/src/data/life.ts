// Kessler's office comes alive (Dec 19, thread "Add secrets and life to the 3D room"). Four small things, one new
// one a loop so the game never piles them on at once (the person's rule: don't make it feel overwhelming):
//   loop 2  the room remembers: one mark a loop (a burned card in the ashtray, a print of whoever put him down,
//           another empty bottle) and a tally of loops scratched on the door frame. Story only.
//   loop 3  the darkroom bench: the morning's "sharpen one kept card for good" moves from the dawn screen onto the
//           enlarger, as a print you pull from the developer when it looks right.
//   loop 4  the filing cabinet's middle drawer (the person picked a desk drawer; the office has no desk, and the
//           cabinet already says 'the middle drawer is the thinnest'): a 3-digit lock; won street fights now and then drop a torn scrap with one digit.
//           Open it and pick 1 of 3 silver cards; it starts every night with him from then on.
//   loop 5  the cat's door: about one night in five, a crack opens in the wall by the door and the black cat
//           offers one deal (two to choose from) for Guilt. Walk away and nothing happens.
// Pressure (same day): after any ending, a new case can be started under stacking extra rules, nailed to the
// office wall as notes. Lines are DRAFT, written to Writing.md's rules (Kessler clipped, present tense).

export const LIFE = {
  /** Off in rule tests (tests/setup.ts), so old seeds roll the same. */
  on: true,
  /** The loop each one first shows up. */
  remembers: 2, bench: 3, drawer: 4, catDoor: 5,
  /** After the first scrap (a sure thing), a won street fight drops the next one this often. One a night at most. */
  scrapOdds: 0.35,
  /** The cat's door opens on about this share of nights. */
  catDoorOdds: 0.2,
  /** How many marks the room keeps (the oldest goes). */
  marksMax: 9,
  /** The bench: the print comes up over this many ms; pull it out between these (as a share of that). */
  developMs: 7000, sweet: [0.5, 0.78] as [number, number],
};

/** One mark a loop leaves in the office. */
export type MarkKind = 'pin' | 'ash' | 'bottle';
export interface Mark { loop: number; k: MarkKind; /** pin: who put him down; ash: the burned card's id. */ what?: string }

/** What Kessler says when you point at a mark. */
export const MARK_LINE = {
  pin: (who: string, loop: number): string => `Night ${loop}. ${who} put me on the floor. I pinned it up so I'd stop pretending it didn't happen.`,
  ash: (card: string, loop: number): string => `${card}. Burned on night ${loop}. The ash keeps coming back. The card doesn't.`,
  bottle: (loop: number): string => `Night ${loop}. Nothing went wrong, so I drank to that.`,
  tally: (n: number): string => n === 1 ? 'One scratch on the door frame. I don\'t remember making it.' : `${n} scratches on the door frame. My knife, my hand. I don\'t remember making any of them.`,
};

/** The scrap a street tough drops: which digit it shows ('_ 7 _'). */
export const SCRAP_LINE = (shown: string, k: number): string =>
  `A torn scrap in their pockets, one number on it in pencil: ${shown}. ${k === 1 ? 'Same pencil as the numbers on the lock of my filing cabinet. The middle drawer.' : k === 3 ? 'That\'s the last of it. The drawer.' : 'Another piece of the drawer.'}`;

export const DRAWER_TEXT = {
  name: 'The middle drawer',
  locked: 'The middle drawer of my filing cabinet. A three-number lock I never set.',
  stuck: 'Not that. The drawer doesn\'t move.',
  sheet: 'The middle drawer. Three brass wheels, 0 to 9. I never set this lock. Somebody did, with my pencil.',
  open: 'Inside, three prints in a sleeve, the good paper. Silver. Take one; it starts every night with me.',
  done: (card: string): string => `The drawer's empty but for the sleeve. ${card} is mine now, every night.`,
};

export const BENCH_TEXT = {
  name: 'The enlarger: develop a kept card',
  pick: 'One kept card under the enlarger. Pull the print from the developer when it looks right.',
  pull: 'PULL IT OUT',
  early: 'Too pale. It needed longer. The paper\'s gone. Tomorrow.',
  late: 'Too long. It went black in the tray. Tomorrow.',
  good: (card: string): string => `Sharp. ${card} comes up clean, for good.`,
  used: 'The trays are done for tonight.',
  none: 'Nothing kept to print. Not yet.',
};

/** The cat's deals. Each gives one thing for hidden Guilt (never shown as a number). */
export interface CatDeal { id: string; give: string; guilt: number; line: string }
export const CAT_DEALS: CatDeal[] = [
  { id: 'silver', give: 'A silver card joins your deck tonight.', guilt: 4, line: 'The good paper. Somebody else paid for it, Walter. Somebody always does.' },
  { id: 'cash', give: '$40 in your coat.', guilt: 3, line: 'Folded twice. It smells of the bay. Don\'t ask whose.' },
  { id: 'nerve', give: '+1 Nerve on turn 1 of your next 3 fights.', guilt: 3, line: 'Steady hands. I\'ll hold the shaking for you a while.' },
  { id: 'cool', give: 'Heat drops by 2.', guilt: 3, line: 'A word in the right ear. They\'ll look the other way. Tonight.' },
];
export const CAT_DOOR_TEXT = {
  name: 'A crack in the wall by the door',
  open: 'There was never a door here. There is tonight. The cat is sitting in it.',
  hello: 'In here, Walter. Quickly. One thing, on the house. You pay later. Everyone does.',
  walk: 'WALK AWAY',
  left: 'The crack is only a crack again.',
  took: 'The cat is gone. So is the door.',
};

/** Pressure: one note more per level, each stays on. Fields are the rule ladder's (data/rules.ts). */
export const PRESSURE_MAX = 10;
export const PRESSURE: { name: string; text: string; cash?: number; startHeat?: number; lateGrit?: number; cross?: number; prices?: number; streetCash?: number; waryComposure?: number; ambush?: number }[] = [
  { name: 'SHORT CHANGED', text: 'Every night starts $10 short.', cash: -10 },
  { name: 'HOT FROM THE START', text: 'Every night starts at Heat 2.', startHeat: 2 },
  { name: 'MEAN STREETS', text: 'After 1:00 am the street crews have +6 Grit.', lateGrit: 6 },
  { name: 'SORE FEET', text: 'Each lane crossed takes 3 more minutes.', cross: 3 },
  { name: 'MARKED UP', text: 'Pawn shop and diner prices are $2 higher.', prices: 2 },
  { name: 'THIN WALLETS', text: 'Street crews carry a quarter less cash.', streetCash: 0.75 },
  { name: 'THEY KNOW YOUR FACE', text: 'Suspects you broke before sit down with +6 Composure.', waryComposure: 6 },
  { name: 'COPS EVERYWHERE', text: 'Ambushes are half again as likely.', ambush: 1.5 },
  { name: 'MEANER STILL', text: 'After 1:00 am the street crews have 6 more Grit.', lateGrit: 6 },
  { name: 'NO FRIENDS LEFT', text: 'Every night starts at Heat 3, and $10 shorter still.', startHeat: 3, cash: -10 },
];
export const PRESSURE_TEXT = {
  board: 'Pressure',
  none: 'No notes on the nails. A clean case.',
  pick: 'Start this case under pressure? Each level keeps the ones before it. Finish a case to open the next level.',
  locked: 'Finish a case to open Pressure.',
  only: 'Only before the first step of a new case.',
};
