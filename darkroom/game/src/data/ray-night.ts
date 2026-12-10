// Ray Doyle's night (Gameplay.md, Other playable characters; Script - Ray Doyle). Every number is a DRAFT.
import type { KeepsakeDef, ItemDef, StopKind } from './night';

/** Loyalty (to Shaw), hidden like Guilt: 0 to 100. Starts high: he's sure his father is clean. */
export const LOYALTY = { start: 70, high: 60, low: 30, pocket: 12, push: 15, cover: 8 } as const;
/** 0 low, 1 middle, 2 high. */
export const loyaltyTier = (l: number): 0 | 1 | 2 => (l >= LOYALTY.high ? 2 : l >= LOYALTY.low ? 1 : 0);
/** What he calls his father, by tier (Script: "What he calls his father tells you his Loyalty"). */
export const POP = ['the lieutenant', 'my father', 'Pop'] as const;

/** Kessler's walk through his own night, the same every loop (minutes after 10:00 pm). Arrive while he's there:
 * the face-to-face. Arrive after: a trail mark, and the first time, a trail card. */
export interface RouteStop { kind: StopKind; from: number; to: number; card: string; line: string }
export const KESSLER_ROUTE: RouteStop[] = [
  { kind: 'hotel', from: 30, to: 90, card: "r-vivian-s-door", line: "Mrs. Lark, just after he leaves. She's holding her drink like it's gone cold in her hand." },
  { kind: 'pub', from: 100, to: 140, card: 'r-the-lighter', line: "His matchbooks on every table. Starlight Room. He never strikes them. He just leaves them, like he's paying." },
  { kind: 'studio', from: 150, to: 200, card: 'r-the-studio', line: 'Moreau, white as his paper. Kessler stood him in front of his own work.' },
  { kind: 'diner', from: 205, to: 245, card: '', line: 'A cup at the end of the counter, still warm. Two sugars. He always took two.' },
  { kind: 'waterfront', from: 250, to: 300, card: 'r-the-waterfront', line: "Coyle's men, already bleeding. He got here first and didn't stay." },
  { kind: 'chapel', from: 330, to: 380, card: 'r-the-chapel', line: 'Kessler, in the last pew. Not praying. Waiting for the Deacon to finish.' },
  { kind: 'precinct', from: 440, to: 470, card: "r-shaw-s-steps", line: '5:20. My father and Walt Kessler on the precinct steps in the rain, saying nothing. Two men who used to be partners.' },
];
/** The first trail mark he ever finds teaches where Kessler starts the night. */
export const TEN_OCLOCK = { card: 'r-ten-o-clock', line: '10:06. He leaves his office and turns left. He always turns left.' };
/** Which suspect Kessler has already broken when Ray gets there after him (Shaken witness, Fresh blood). */
export const ROUTE_HURT: Partial<Record<StopKind, string>> = { hotel: 'vivian', studio: 'moreau', chapel: 'deacon', waterfront: 'dockhand' };

/** Ray's 8 keepsakes (Gameplay.md). The badge starts every night; five are sold at the pawn shop; two are dropped. */
export const RAY_KEEPSAKES: KeepsakeDef[] = [
  { id: 'badge', name: "The badge he shouldn't carry", effect: 'Flash it', text: "Once a fight, the first badge side he plays across the table doesn't make the suspect clam up and doesn't spread the word." },
  { id: 'whistle', name: "His father's police whistle", effect: 'Blow it', text: 'Once a fight, a uniform steps in and takes one hit for him. At low Loyalty, nobody comes.', inFight: true },
  { id: 'pencil', name: 'A pencil stub', effect: 'Rewrite', text: "Once a fight, rewrite a card: its badge side and street side swap numbers for this fight.", inFight: true },
  { id: 'taped-knuckles', name: 'Taped knuckles', effect: '', text: 'Every fight starts with a Strike chain of 1 already going.' },
  { id: 'call-box-key', name: 'Call-box key', effect: 'Call in', text: "Once a night, call in from a police box: the desk tells him Kessler's next stop and hour." },
  { id: 'st-michael', name: "His mother's St. Michael medal", effect: '', text: 'Once a night, the first Wound he would take is ignored.' },
  { id: 'coyle-brass', name: "Coyle's brass knuckles", effect: '', text: 'A hit no longer breaks his carried-over Strike chain.' },
  { id: 'pitch-pipe', name: "The Choirboy's pitch pipe", effect: 'Both sides', text: 'Once a fight, play both sides of one card, paying its cost once.', inFight: true },
];
export const RAY_PAWN_KEEPSAKES = ['whistle', 'pencil', 'taped-knuckles', 'call-box-key', 'st-michael'];
/** The pickup lines (Script, section 6). */
export const RAY_KEEPSAKE_LINE: Record<string, string> = {
  whistle: "Pop's whistle. He lost it in '39. Somebody pawned it for a quarter.",
  pencil: "A stub of a pencil, chewed. The kind cadets use to fix a carbon when the sergeant isn't looking.",
  'taped-knuckles': 'Academy tape, the ring\'s colours. Somebody wore these through a whole season.',
  'call-box-key': 'My call-box key. They took the badge and forgot the key.',
  'st-michael': 'St. Michael, patron of policemen. She gave it to Pop on their wedding day. He gave it back.',
  'coyle-brass': "Iron Mike's brass. Still warm. A union man's insurance.",
  'pitch-pipe': 'A pitch pipe, worn smooth. He hums before he swings. Now I know why.',
};

/** Ray's 5 items (3 pockets like Kessler). Each works like one of Kessler's (`as`), with Ray's own twist. */
export const RAY_ITEMS: (ItemDef & { as?: string })[] = [
  { id: 'speed-loader', name: 'Speed loader', price: 5, at: 'pawn', use: 'fight', text: 'Mid-fight, reload 2 rounds: +2 Nerve this turn.' },
  { id: 'patrol-lift', name: 'Patrol car lift', price: 5, at: 'pawn', use: 'walk', as: 'cab-fare', text: 'Cross to another lane with no walking time. At low Loyalty the car also adds +1 Heat.' },
  { id: 'teletype', name: 'Teletype slip', price: 3, at: 'pawn', use: 'map', as: 'late-edition', text: "Shows Kessler's last stop on the trail and flips the face-down pins in the next 3 rows." },
  { id: 'smelling-salts', name: 'Smelling salts', price: 4, at: 'diner', use: 'both', as: 'bandage', text: 'Remove 1 Wound card on the spot, in a fight too.' },
  { id: 'handcuffs', name: 'Handcuffs', price: 6, at: 'pawn', use: 'fight', as: 'snub-nose', text: 'End a street fight at once, with no card and no cash, for +2 Heat. Not against mini bosses or Shaw.' },
];
export const TELETYPE_ROWS = 3;
export const PATROL_LIFT_HEAT = 1;

// ---------- his old bedroom in Shaw's house: the four riddles (Gameplay.md, Ray's room riddles) ----------
export type RayRiddle = 'photo' | 'radio' | 'typewriter' | 'hatch';
export const RAY_RIDDLES: RayRiddle[] = ['photo', 'radio', 'typewriter', 'hatch'];
/** The class photo: eight cadets of '45, their cap numbers, and the duty roster on the cork board.
 * The four still on the force, read in order of rank, give the padlock's code. */
export const CLASS_PHOTO: { name: string; cap: number; rank?: string; order?: number }[] = [
  { name: 'Brennan', cap: 4, rank: 'Sergeant', order: 2 },
  { name: 'Healy', cap: 8 },
  { name: 'Malloy', cap: 7, rank: 'Lieutenant', order: 1 },
  { name: 'Doyle', cap: 0 }, // his own face, scratched out
  { name: 'Russo', cap: 2, rank: 'Patrolman', order: 4 },
  { name: 'Keane', cap: 5 },
  { name: 'Ostrowski', cap: 1, rank: 'Detective', order: 3 },
  { name: 'Byrne', cap: 9 },
];
export const RAY_RIDDLE_ANSWER = { photo: '7412', radio: '1630', typewriter: 'HATCH' } as const;
/** What each riddle gives. Keepsakes go on his shelf for good; the rest is a standing change every night. */
export const RAY_RIDDLE_PRIZE: Record<RayRiddle, { keepsake?: string; text: string }> = {
  photo: { keepsake: 'call-box-key', text: 'The call-box key, and his cadet notebook: the trail marks in the next 6 rows show face-up every night.' },
  radio: { keepsake: 'st-michael', text: "His mother's St. Michael medal, and the police band: Shaw's patrols show on the night map every night." },
  typewriter: { keepsake: 'pencil', text: 'The pencil stub, and a fourth item pocket.' },
  hatch: { text: 'The carbon copy of the 1945 log, in Shaw\'s hand where he corrected it. It goes on his case board.' },
};
/** First look and solved lines (Script, section 6). */
export const RAY_RIDDLE_LINES: Record<RayRiddle, { look: string; done: string }> = {
  photo: { look: 'The academy class of \'45. Forty boys in caps. My face is scratched out. I did that, the day they suspended me.', done: 'The men still on the force, in the order they made rank. The numbers on their caps. Four of them. The footlocker clicks.' },
  radio: { look: "Mother's Philco. Pop says leave it off. There's a recipe card propped against it in her hand: pound cake. A number in the margin. Not an oven temperature.", done: '1630. The police band, low. Dispatch reading out cars. And something taped inside the back: her St. Michael medal. She hid things in here. She hid them from him.' },
  typewriter: { look: "The ribbon's still in it. You can read a ribbon, if you know how, the way you read a carbon. It reads backwards.", done: "Held to the shaving mirror: HATCH. In my own hand. In my own typing. I don't remember typing it." },
  hatch: { look: "A hook on a pole in the closet, behind Pop's old coats. Pop says there's nothing in the closet but coats.", done: 'A carbon. The 1945 log, the night of the Lark call. 3:15, in my typing. And over it, in pencil, my father\'s hand: "3:20. Both at desks." He corrected the time before he told me to type it.' },
};

/** Ray's five endings (Script, section 7). */
export const RAY_ENDINGS = ['two-names', 'fathers-name', 'like-father', 'wrong-man', 'ray-too-many-loops'] as const;
export type RayEndingId = (typeof RAY_ENDINGS)[number];
