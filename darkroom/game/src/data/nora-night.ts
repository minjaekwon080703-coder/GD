// Nora Malone's night (Gameplay.md, Other playable characters; Script - Nora Malone). Every number is a DRAFT.
import type { KeepsakeDef, ItemDef, StopKind } from './night';

/** The Undertow, hidden like Guilt: 0 to 100. It never resets at dawn. */
export const UNDERTOW = {
  deep: 30, under: 60, // tiers: Shallow 0-29, Deep 30-59, Under 60+
  books: 75, // break the Deacon this deep and his drawer is open to her (The new books)
  pettyCash: 2, // the adding machine's petty cash, and the Deacon's fold of bills on loop 1
  pettyCashDollars: 10,
  bills: 2, billsDollars: 10,
  tip: 3, // working the Deacon's books for a tip (the pawn shop's tip)
  clean: 3, // a clean break (no Blackmail) lowers it this much
  keptFloor: 8, // the bay never takes her starting deck below this many cards
} as const;
/** 0 Shallow, 1 Deep, 2 Under. */
export const undertowTier = (u: number): 0 | 1 | 2 => (u >= UNDERTOW.under ? 2 : u >= UNDERTOW.deep ? 1 : 0);
export const TIER_NAME = ['Shallow', 'Deep', 'Under'] as const;

/** Old debts: a suspect she broke starts every later fight owing her this much (3 if the break was clean). */
export const OLD_DEBT = { broken: 2, clean: 3 } as const;

/** Where Dewey can be cornered, and when (minutes after 10:00 pm). He moves to dodge whatever she did last loop. */
export interface Hideout { kind: StopKind; from: number; to: number; where: string }
export const HIDEOUTS: Hideout[] = [
  { kind: 'waterfront', from: 360, to: 380, where: 'the ferry slip, waiting on the 4:10' },
  { kind: 'chapel', from: 300, to: 340, where: 'the side door of the chapel, third candle from the left' },
  { kind: 'diner', from: 180, to: 220, where: 'the back booth at the diner, under a hat' },
  { kind: 'pub', from: 150, to: 200, where: 'the snug at the pub, nursing a Chesterfield' },
  { kind: 'pawn', from: 240, to: 280, where: 'the pawn shop, pricing his own camera' },
];
/** The stops his trail can pass through (a mark is left once he's been and gone). */
export const TRAIL_KINDS: StopKind[] = ['pub', 'diner', 'chapel', 'pawn', 'doctor', 'hotel', 'courier', 'waterfront', 'gym'];
/** How many of tonight's trail marks show face-up on the map, by Undertow tier: the deeper she is, the more she sees. */
export const TRAIL_SHOWN = [1, 2, 4] as const;
/** Sightings that put his hiding place on the map (or the Under tier). */
export const HIDEOUT_SHOWN = 3;
/** The first sighting: the first night her Undertow passes 30, or loop 3, at the first stop after 2:10. */
export const SIGHTING = { loop: 3, clock: 250 } as const;
/** Which suspect works at a stop (for Asked after him: they've seen Dewey tonight if his trail went past them). */
export const SUSPECT_AT: Partial<Record<StopKind, string>> = { hotel: 'vivian', courier: 'whitcomb', jazz: 'deacon', studio: 'moreau', pub: 'moreau' };

/** Nora's 8 keepsakes (Gameplay.md). The funeral card starts every night; four at the pawn shop; the rest from people. */
export const NORA_KEEPSAKES: KeepsakeDef[] = [
  { id: 'funeral-card', name: "Dewey's funeral card", effect: 'Call it in', text: 'Once a fight, call in every Owed mark at half value, without his book: no Undertow.', inFight: true },
  { id: 'ferry-timetable', name: 'Ferry timetable', effect: '', text: 'The first lane crossing each night is free, and it shows the nearest of Dewey’s trail marks.' },
  { id: 'rosary', name: 'Rosary', effect: 'Pray it', text: 'Once a fight, the Undertow drops by 5, and the card the bay took this turn comes back.', inFight: true },
  { id: 'red-pen', name: 'Her red-ink fountain pen', effect: '', text: 'Every fight starts with 1 Owed mark on the opponent.' },
  { id: 'press-card', name: "Dewey's fake press card", effect: '', text: 'The first card the bay takes each fight comes back next turn.' },
  { id: 'cufflink', name: "Whitcomb's cufflink", effect: '', text: 'Calling in Owed marks also pays $1 per mark.' },
  { id: 'hatpin', name: "Vivian's hatpin", effect: '', text: 'Once a fight, a big hit wipes only half of their Owed marks.' },
  { id: 'tide-chart', name: "Coyle's tide chart", effect: '', text: 'The bay starts taking cards at 45 Undertow instead of 30.' },
];
export const NORA_PAWN_KEEPSAKES = ['ferry-timetable', 'rosary', 'red-pen'];
/** The pickup lines (Script, section 6). */
export const NORA_KEEPSAKE_LINE: Record<string, string> = {
  'ferry-timetable': 'The 4:10 circled in pencil. Your circle, Dewey.',
  rosary: 'A rosary, the beads worn flat. Not mine. Somebody prayed it to the bone.',
  'red-pen': 'My red pen. I lost it the week of the funeral.',
  'press-card': 'A press card with your face and somebody else’s name. The stranger was gone before I looked up.',
  cufflink: 'A gold cufflink, monogrammed. He won’t miss it. He’ll miss it.',
  hatpin: 'Her hatpin. Long enough to mean it.',
  'tide-chart': 'Coyle’s tide chart, the high water marked in grease pencil.',
};

/** Nora's 5 items (3 pockets like Kessler). `as` = the Kessler item it works like on the map. */
export const NORA_ITEMS: (ItemDef & { as?: string })[] = [
  { id: 'candle-stub', name: 'Candle stub', price: 3, at: 'chapel', use: 'fight', text: 'Mid-fight, light two more candles: +2 Nerve this turn.' },
  { id: 'sealed-envelope', name: 'Sealed envelope', price: 5, at: 'pawn', use: 'fight', text: 'Mid-fight, put 2 Owed marks on the opponent at once.' },
  { id: 'holy-water', name: 'Holy water', price: 4, at: 'chapel', use: 'both', as: 'bandage', text: 'Remove 1 Wound card on the spot, in a fight too.' },
  { id: 'lost-found', name: 'Lost-and-found slip', price: 3, at: 'diner', use: 'map', text: "Shows Dewey's last stop and flips the face-down pins in the next 3 rows." },
  { id: 'hush-money', name: 'Hush money', price: 6, at: 'pawn', use: 'fight', text: 'End a street fight at once, with no card and no cash, for +5 Undertow. Not against mini bosses.' },
];
export const LOST_FOUND_ROWS = 3;

/** The stranger's trade (the phone booth in Nora's night): the press card for a card from her deck, $10 or +2 Heat. */
export const STRANGER = { cash: 10, heat: 2 } as const;

// ---------- the church counting room: the four riddles (Gameplay.md, Nora's room riddles) ----------
export type NoraRiddle = 'hymns' | 'adder' | 'window' | 'ledger';
export const NORA_RIDDLES: NoraRiddle[] = ['hymns', 'adder', 'window', 'ledger'];
/** Sunday's hymns on the board, and the hymnal index's first lines: first letters spell the cash box's word. */
export const HYMN_BOARD: { n: number; line: string }[] = [
  { n: 77, line: 'Thou art the way, to Thee alone' },
  { n: 104, line: 'Immortal, invisible, God only wise' },
  { n: 312, line: 'Dear Lord and Father of mankind' },
  { n: 29, line: 'Eternal Father, strong to save' },
];
/** Red herrings in the index, so the board has to be read. */
export const HYMN_INDEX: { n: number; line: string }[] = [
  { n: 12, line: 'Abide with me, fast falls the eventide' },
  { n: 29, line: 'Eternal Father, strong to save' },
  { n: 51, line: 'O God, our help in ages past' },
  { n: 77, line: 'Thou art the way, to Thee alone' },
  { n: 88, line: 'Lead, kindly Light, amid the encircling gloom' },
  { n: 104, line: 'Immortal, invisible, God only wise' },
  { n: 140, line: 'Faith of our fathers, living still' },
  { n: 203, line: 'Holy God, we praise Thy name' },
  { n: 312, line: 'Dear Lord and Father of mankind' },
  { n: 344, line: 'Sweet Sacrament divine' },
];
/** The votives each dawn: a 3x4 rack, lit candles read as row and column give a page in the drawer's ledger. */
export const VOTIVES = { rows: 3, cols: 4, lit: [[1, 3], [2, 1], [3, 4]] as [number, number][], page: '314' } as const;
export const NORA_RIDDLE_ANSWER = { hymns: 'TIDE', adder: 'BOSS', window: '314' } as const;
export const NORA_RIDDLE_PRIZE: Record<NoraRiddle, { keepsake?: string; text: string }> = {
  hymns: { keepsake: 'rosary', text: 'The rosary, and a tide line on the chapel glass that shows how deep she is, every night.' },
  adder: { keepsake: 'red-pen', text: 'Her red pen, and $10 of petty cash on the blotter every night (taking it: Undertow +2).' },
  window: { keepsake: 'ferry-timetable', text: 'The ferry timetable, and every night starts with 1 Sighting.' },
  ledger: { text: 'Proof Dewey is alive: "D.M., passage and keep." It opens Called in and He walks in.' },
};

/** Nora's six endings (Script, section 7). */
export const NORA_ENDINGS = ['he-walks-in', 'called-in', 'the-ferry', 'new-books', 'strangers-grave', 'nora-too-many-loops'] as const;
export type NoraEndingId = (typeof NORA_ENDINGS)[number];
