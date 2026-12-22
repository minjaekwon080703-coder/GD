// John Doe's night (Gameplay.md, Other playable characters; Card pool and Script - John Doe). Every number is a DRAFT.
import type { ItemDef, KeepsakeDef, StopKind } from './night';
import { KESSLER_ROUTE, type RouteStop } from './ray-night';

export const JOHN = {
  drinkStart: 4, // the tank sobers everyone, but not all the way: one more and he is drunk (was 2; balance bot, Dec 22)
  barDrink: 3, // a drink at the pub (Charlie's bar fills the flask too)
  barPrice: 1,
  hourDrop: 1, // Drink falls by 1 for every hour on the map
  blackoutMinutes: 30, // lost to a blackout (60 if he has already blacked out tonight; never more than 30 with the watch)
  blackoutAgain: 60,
  blackoutDrink: 4, // Drink after he comes to
  wrongNoteOdds: 0.2, // about 1 in 5 blackouts leaves a note he doesn't remember writing (it sends Kessler the wrong way)
  heatStart: 4, // every night (his wanted poster makes it 2)
  heatPoster: 2,
  catchMinutes: 60, // a catch fight costs an hour, even if he wins (Coyle's net needle skips it once a night)
  catchOdds: 0.04, // a patrol finds him: 4% per Heat on every walk (Kessler's ambushes are 2%)
  noteSlots: 1, // notes a stop a night (2 with notepaper and an envelope)
  trustCleared: 2, // notes that have landed in all: Kessler comes to write Crane's word down (Cleared)
  trustLastNote: 3, // ... and enough for him to believe the last note
  fallLoop: 3, // he can sign for it from loop 3
} as const;

/** Kessler's night, the pencil line on John's map. A note left at one of these stops before he leaves it lands. */
export const JOHN_ROUTE: RouteStop[] = KESSLER_ROUTE;
/** Signed John Doe: next loop, Kessler comes to that stop first (10:20 to 11:20). */
export const SIGNED_FIRST = { from: 20, to: 80 } as const;
/** Where a blackout wakes him (the script's wake-up lines). */
export const COMES_TO_KINDS: StopKind[] = ['diner', 'pub', 'chapel', 'doctor', 'waterfront'];

/** John's 8 keepsakes. The flask starts every night; three at the pawn shop; the rest from people and the tank. */
export const JOHN_KEEPSAKES: KeepsakeDef[] = [
  { id: 'old-flask', name: "Kessler's old hip flask", effect: 'A swig', text: 'Once a fight, when full: +2 Drink, draw 1. The bar fills it.', inFight: true },
  { id: 'dime', name: 'A dime for the phone', effect: '', text: 'Once a night, at a phone booth, leave a Note card from your deck as a note for Kessler. It lands.' },
  { id: 'stopped-watch', name: 'A wristwatch stopped at 2:20', effect: '', text: 'Blackouts cost half an hour, never a whole one.' },
  { id: 'peppermints', name: 'Peppermints', effect: 'Hide it', text: 'Once a fight, the hand reads sober for a turn.', inFight: true },
  { id: 'church-key', name: 'A church key', effect: '', text: 'Once a fight, the first Evidence you play drunk still cancels its lie.' },
  { id: 'handkerchief', name: "Vivian's handkerchief", effect: 'Hold it', text: 'Once a fight, the next card you play is Believed: its damage goes past the lies he told, and drunk Evidence works.', inFight: true },
  { id: 'net-needle', name: "Coyle's net needle", effect: '', text: 'Once a night, a catch fight costs no hour.' },
  { id: 'wanted-poster', name: 'His own wanted poster', effect: '', text: 'Heat starts at 2 instead of 4.' },
];
export const JOHN_PAWN_KEEPSAKES = ['stopped-watch', 'peppermints', 'church-key'];
/** The pickup lines (Script, section 6). */
export const JOHN_KEEPSAKE_LINE: Record<string, string> = {
  dime: 'A dime. The stranger said "for a call". He was gone before I looked up.',
  'stopped-watch': "A watch stopped at 2:20. I don't know why I want it. I want it.",
  peppermints: "Peppermints. The waitress says they hide it. They don't.",
  'church-key': "A bottle opener on a ring. Every drunk's best friend.",
  handkerchief: 'Her handkerchief. Lace. It smells like a nice house.',
  'net-needle': "A net needle, bone. Coyle won't miss it. Coyle won't miss anything tonight.",
  'wanted-poster': "My wanted poster. The drawing's a different fella. Handsome fella.",
};

/** John's 5 items (3 pockets). `as` = the Kessler item it works like on the map. */
export const JOHN_ITEMS: (ItemDef & { as?: string })[] = [
  { id: 'black-coffee', name: 'Black coffee', price: 2, at: 'diner', use: 'both', text: '-3 Drink, on the map or mid-fight.' },
  { id: 'pint-of-rye', name: 'A pint of rye', price: 3, at: 'pawn', use: 'both', text: '+3 Drink, on the map or mid-fight.' },
  { id: 'borrowed-hat', name: 'A borrowed hat', price: 4, at: 'pawn', use: 'map', text: '-2 Heat: the patrols look past him.' },
  { id: 'notepaper', name: 'Notepaper and an envelope', price: 3, at: 'diner', use: 'map', text: 'Tonight, two notes a stop.' },
  { id: 'aspirin', name: 'Aspirin', price: 3, at: 'chapel', use: 'both', as: 'bandage', text: 'Remove 1 Wound card on the spot, in a fight too.' },
];
export const BORROWED_HAT_HEAT = 2;

/** The stranger's trade (the phone booth in John's night): the dime or his wanted poster, for $5 or +2 Heat. */
export const JOHN_STRANGER = { cash: 5, heat: 2 } as const;

// ---------- the drunk tank: four riddles (Script, section 6) ----------
export type JohnRiddle = 'tally' | 'brick' | 'envelope' | 'drain';
export const JOHN_RIDDLES: JohnRiddle[] = ['tally', 'brick', 'envelope', 'drain'];
/** The tally wall: old scratches among his marks. The arrow says which brick moves. */
export const TALLY_SCRATCHES = ['J.D. 1945  →  third from the drain', 'R.F. loves M.', 'NEVER AGAIN  (and under it, in other hands: again, again)', 'Sept. 41 (a calendar of strokes)', 'GOD HELP ME — Tues', 'Shaw is a'] as const;
/** The loose brick's 1945 Courier crossword, half done in his hand: the first letters down the side spell the answer. */
export const BRICK_CROSSWORD: { clue: string; answer: string }[] = [
  { clue: 'Where a drunk sleeps it off, in the park (5)', answer: 'BENCH' },
  { clue: 'What a drunk leaves along the bar (7)', answer: 'EMPTIES' },
  { clue: "A night's last call; also what the wire carries (4)", answer: 'NEWS' },
  { clue: 'Coin for the telephone, small change (4)', answer: 'CENT' },
  { clue: 'Hours, when the clock shows two and twenty past (4)', answer: 'HALF' },
];
export const JOHN_RIDDLE_ANSWER = { tally: '3', brick: 'BENCH', envelope: '1945' } as const;
export const JOHN_RIDDLE_PRIZE: Record<JohnRiddle, { keepsake?: string; text: string }> = {
  tally: { text: 'The bent spoon behind the third brick, and every night after starts with 1 less Heat.' },
  brick: { keepsake: 'stopped-watch', text: 'The crossword spells BENCH: where they picked him up. The stopped watch is his now (blackouts cost half an hour).' },
  envelope: { text: 'His 1945 booking card: picked up 2:55 am, bench across from the Courier. Kessler believes one more of his notes (+1 trust).' },
  drain: { text: 'The matchbook under the grate: "the tall one in the booth. 2:20." Kessler’s route shows in ink, and the last note and the precinct’s door open.' },
};

/** John's five endings (Script, section 7). */
export const JOHN_ENDINGS = ['cleared', 'stopped', 'the-last-note', 'took-the-fall', 'john-too-many-loops'] as const;
export type JohnEndingId = (typeof JOHN_ENDINGS)[number];
