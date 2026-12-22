// Harold Pruitt's night (Gameplay.md, Other playable characters; Card pool and Script - Harold Pruitt). Every number is a DRAFT.
import type { ItemDef, KeepsakeDef, StopKind } from './night';
import { KESSLER_ROUTE, type RouteStop } from './ray-night';

export const PRUITT = {
  hearing: 420, // 5:00 am: the night judge hears the stay at his house
  stayFacts: 5, // a "full enough" record for the stay (5 of 7)
  feesTier: 30, // a column at 30 or more leads the voice (Retained / Befriended)
  shadowAt: 30, // Deacon 30+: his men shadow him and can break up the witness walk
  retainerAt: 60, // Deacon 60+ and leading: filing at five is On retainer
  friendShows: [30, 50, 70] as const, // the friend: handwriting, then the blind, then Kessler
  friendProof: 20, // with the case-lining proof, Kessler shows from Friend 20
  walkMinutes: 10, // each walk with a witness on his arm takes this much longer (the calling card / a taxi: none)
  craneFacts: 2, // facts Crane says in front of a witness (3 with Edith's steno machine)
  craneFactsEdith: 3,
  deaconEnvelope: { cash: 12, deacon: 5 }, // the Deacon's envelope (10:00, on the pier)
  friendEnvelope: { cash: 6, friend: 3 }, // the friend's envelope (under the attorney room door)
  strangerCash: 5, strangerHeat: 2, // the stranger's trade at the phone booth: the steno pencil
  subpoenaMinutes: 60, // a subpoena keeps a suspect where he is an hour longer
} as const;

/** The seven sealed facts (Script, section 1): Crane's words, who else holds each, and what each holder says on the record. */
export interface SealedFact { n: number; crane: string; holders: string[]; says: Record<string, string> }
export const SEALED_FACTS: SealedFact[] = [
  { n: 1, crane: 'Whitcomb paid. Ten thousand, cash.', holders: ['whitcomb', 'deacon'], says: { whitcomb: 'All right. I paid for a problem to go away. Ten thousand. I never said the word "kill".', deacon: 'Mr. Whitcomb paid. Ten thousand, in cash, in a church envelope. He never said the word either.' } },
  { n: 2, crane: 'The Deacon put it together. His word, his man.', holders: ['deacon', 'whitcomb'], says: { deacon: 'I brokered it. Money from one man, a gun from another. I’ve prayed over it every night since.', whitcomb: 'I didn’t know who to call. The Deacon did. He always does.' } },
  { n: 3, crane: 'I pulled the trigger. Hill street, under the lamp.', holders: ['deacon'], says: { deacon: 'Silas did the work. Silas always did the work. He’s been waiting three years to be asked.' } },
  { n: 4, crane: 'Twenty to three. Not quarter past. Never quarter past.', holders: ['moreau'], says: { moreau: 'I stamped it 3:15 because I was told 3:15. The light in the picture is wrong for 3:15. Any printer could tell you.' } },
  { n: 5, crane: 'A voice on the telephone gave me the street and the hour. From the booth across the Courier.', holders: ['whitcomb', 'deacon'], says: { whitcomb: 'There was a man in the booth across from my window that night. I saw him. I didn’t see his face.', deacon: 'The hour came down a telephone line. I never asked whose voice. I didn’t want to owe him.' } },
  { n: 6, crane: 'Somebody walked the editor to the lamp. Somebody he knew.', holders: ['vivian', 'moreau'], says: { vivian: 'Edmund went out that night to meet a man he trusted. He told me so at the door. He wouldn’t say who.', moreau: 'He came to the lamp with somebody. In the full negative there are two shadows. I cropped one.' } },
  { n: 7, crane: 'The kid with the camera was across the street because the editor sent him.', holders: ['vivian'], says: { vivian: 'Edmund sent Sol across the street with a camera. As insurance. He told me that too.' } },
];
export const FACT_COUNT = SEALED_FACTS.length;
/** The facts a suspect (enemy def id) holds, in the order they give them up (the ones the script gives them first). */
export const factsHeld = (who: string): number[] => [...SEALED_FACTS.filter((x) => x.holders[0] === who), ...SEALED_FACTS.filter((x) => x.holders.slice(1).includes(who))].map((x) => x.n);
/** How the case board says a fact before it's on the record: his narration stops short of it (Script: he can't say it). */
export const SEALED_LINE: Record<number, string> = {
  1: 'Who paid. A name I’ve shaken hands with.',
  2: 'Who arranged it. A name that signs my retainer.',
  3: 'Who pulled the trigger.',
  4: 'The hour. Not quarter past three.',
  5: 'A telephone. Not whose voice.',
  6: 'Somebody walked the editor to the lamp.',
  7: 'Why Sol was across the street.',
};

/** The three witnesses he can walk to Crane, once a night, and where he finds them. */
export type Witness = 'vivian' | 'keane' | 'edith';
export const WITNESS_AT: Record<Witness, StopKind> = { vivian: 'hotel', keane: 'chapel', edith: 'darkroom' };
export const WITNESS_NAME: Record<Witness, string> = { vivian: 'Vivian Lark', keane: 'Father Keane', edith: 'Edith Pell' };

/** Kessler's night: where the friend can be found once he's ready to be (Friend 70, or 20 with the proof). */
export const FRIEND_ROUTE: RouteStop[] = KESSLER_ROUTE.filter((r) => r.kind !== 'precinct');

/** Pruitt's 8 keepsakes (Gameplay.md). The cigarette case starts every night; two at the pawn shop; the rest from people and the room. */
export const PRUITT_KEEPSAKES: KeepsakeDef[] = [
  { id: 'cigarette-case', name: 'A silver cigarette case', effect: 'Offer a smoke', text: 'Once a fight, their shown move doesn’t happen. Nobody talks while they’re lighting up.', inFight: true },
  { id: 'law-ring', name: 'His law school ring', effect: '', text: 'Every fight starts with a Foundation in hand.' },
  { id: 'spectacles', name: 'Half-moon spectacles', effect: 'Over the top', text: 'Once a fight, see their next two moves.', inFight: true },
  { id: 'steno-pencil', name: "A stenographer's pencil", effect: '', text: 'Once a fight, a broken line picks up where it stopped, next turn.' },
  { id: 'visitors-pass', name: "Abrams's visitor's pass", effect: '', text: 'Once a night, a line with no steps still gets a fact.' },
  { id: 'loupe', name: "Moreau's loupe", effect: '', text: 'Leading cards deal 2 more.' },
  { id: 'calling-card', name: "Vivian's calling card", effect: '', text: 'Walking a witness to the pier takes no extra time.' },
  { id: 'blackjack', name: "Coyle's blackjack", effect: '', text: 'In a street fight, lines deal half again the damage for the first 3 turns.' },
];
export const PRUITT_PAWN_KEEPSAKES = ['law-ring', 'spectacles'];
/** The pickup lines (Script, section 5). */
export const PRUITT_KEEPSAKE_LINE: Record<string, string> = {
  'law-ring': 'My law school ring. Pawned in ’47 for a filing fee. I’d forgotten it had my initials on.',
  spectacles: 'Half-moons. A judge’s glasses. I’ve always wanted to look over the top of something.',
  'steno-pencil': 'A steno pencil, both ends sharpened. Edith’s kind. The stranger didn’t say.',
  'visitors-pass': 'Sol’s visitor’s pass. "A-14." I never gave it back. I never wanted to.',
  loupe: 'His loupe. He’ll miss it. He’ll buy another. He’ll never use it as well.',
  'calling-card': '"Mrs. Edmund Lark." Engraved. On the back, in ink: "Any hour."',
  blackjack: 'A blackjack. I’ve defended men for carrying these. I’ve never held one. It’s heavier than I thought.',
};

/** Pruitt's 5 items. `as` = the Kessler item it works like on the map. Iodine is sold at the chapel's table (DRAFT: the doctor sells nothing). */
export const PRUITT_ITEMS: (ItemDef & { as?: string })[] = [
  { id: 'aspirin-bottle', name: 'Aspirin bottle', price: 3, at: 'diner', use: 'fight', text: '+2 Nerve, mid-fight.' },
  { id: 'taxi-fare', name: 'Taxi fare', price: 5, at: 'pawn', use: 'walk', as: 'cab-fare', text: 'Cross to another lane with no walking time, a witness too.' },
  { id: 'subpoena', name: 'Subpoena', price: 6, at: 'pawn', use: 'map', text: 'Serve it where a suspect is: he stays put an hour longer.' },
  { id: 'iodine', name: 'Iodine and gauze', price: 4, at: 'chapel', use: 'both', as: 'bandage', text: 'Remove 1 Wound card on the spot, in a fight too.' },
  { id: 'deacons-envelope', name: "The Deacon's envelope", price: 6, at: 'pawn', use: 'fight', text: 'End a street fight at once: no card, no cash, +5 Deacon. Not against bosses.' },
];

// ---------- the attorney room: four riddles (Script, section 5) ----------
export type PruittRiddle = 'book' | 'glass' | 'transcript' | 'lining';
export const PRUITT_RIDDLES: PruittRiddle[] = ['book', 'glass', 'transcript', 'lining'];
/** The guard's sign-in book: his Thursdays for three years, and the three he missed. */
export const SIGN_IN_MISSED = [4, 11, 22] as const;
export const PRUITT_RIDDLE_ANSWER = { book: '4,11,22', glass: '212', transcript: '212' } as const;
export const PRUITT_RIDDLE_PRIZE: Record<PruittRiddle, { keepsake?: string; text: string }> = {
  book: { keepsake: 'visitors-pass', text: 'The briefcase opens to 4, 11, 22. Sol’s visitor’s pass is in the lid (once a night, a line with no steps still gets a fact).' },
  glass: { text: 'In the case’s shine, the right way round: 212. And the guard finds me a fourth pocket’s worth of room in the visitor’s locker.' },
  transcript: { text: 'Page 212: Walter Kessler’s testimony, and in the margin, "3:15?" in Edith’s hand. The court reporter’s office shows on every map now, and her first finish each night costs no time.' },
  lining: { text: 'Under the lining, engraved: W.K. The friend’s case. The friend is the man on page 212. He’ll show himself from Friend 20 now.' },
};

/** Pruitt's five endings (Script, section 6). */
export const PRUITT_ENDINGS = ['stay-granted', 'out-of-turn', 'on-retainer', 'the-friends-name', 'pruitt-too-many-loops'] as const;
export type PruittEndingId = (typeof PRUITT_ENDINGS)[number];

/** The voice by Fees: 0 Clean (both under 30), 1 Retained (Deacon leads, 30+), 2 Befriended (Friend leads, 30+). */
export function feesTier(deacon: number, friend: number): 0 | 1 | 2 {
  if (deacon >= PRUITT.feesTier && deacon > friend) return 1;
  if (friend >= PRUITT.feesTier && friend >= deacon) return 2;
  return 0;
}
export const FEES_TIER_NAME = ['Clean', 'Retained', 'Befriended'] as const;
