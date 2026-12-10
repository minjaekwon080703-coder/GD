// Side cases (Gameplay.md, Side cases): small trails inside the main run. A note under the office door
// tells you a problem; on a later loop a stray clue at a stop names a place and an hour; you go there
// then and settle it in a street fight. Rewards are cash or a keepsake, never clues, Nerve or Guilt off.
// PLACEHOLDER WRITING: the writing chat replaces the lines. Hours are minutes after 10:00 pm.
import type { StopKind } from './night';

export interface SideCase {
  id: string; title: string;
  /** The note under the door: the witness and the problem. */
  note: string;
  /** Where the stray clue turns up (a later loop than the note), and what it says. */
  clueAt: StopKind; clue: string;
  /** Where and when you catch them, and who. */
  catchAt: StopKind; from: number; to: number; encounter: string;
  /** What you get: a keepsake (cash if you can't carry it) or cash. */
  keepsake?: string; cash: number;
  done: string;
}

export const SIDE_CASES: SideCase[] = [
  { id: 'camera', title: 'THE STOLEN CAMERA', note: 'A press photographer, hands shaking: somebody lifted his Speed Graphic outside the Courier. "Every picture I own is in that box."',
    clueAt: 'pawn', clue: 'His camera, on the pawn shop shelf. The ticket says it came in from a kid who drinks at the pub, most nights about one.',
    catchAt: 'pub', from: 165, to: 225, encounter: 'pickpocket', cash: 20, done: 'The camera goes back to its owner. He pays what he can.' },
  { id: 'sister', title: 'THE MISSING SISTER', note: 'The hatcheck girl from the hotel: her sister hasn’t been home in three nights. "She said she had a job. She never has a job."',
    clueAt: 'diner', clue: 'The night cook remembers her: she left with two men who train at the boxing gym. They come in after half past twelve.',
    catchAt: 'gym', from: 150, to: 210, encounter: 'hired-muscle', keepsake: 'rosary', cash: 15, done: 'The sister goes home. The hatcheck girl presses her rosary into your hand.' },
  { id: 'shakedown', title: 'THE SHAKEDOWN', note: 'A grocer on Third: two boys come round every week for "insurance". This week they broke his window.',
    clueAt: 'booth', clue: 'Overheard in the next booth: the boys spend their take at the all-night diner, around two.',
    catchAt: 'diner', from: 240, to: 300, encounter: 'corner-boys', cash: 25, done: 'The boys won’t be back. The grocer’s envelope is thicker than you’d like.' },
  { id: 'watch', title: 'THE WIDOW’S WATCH', note: 'A widow in black: her husband’s watch was taken off his body at the morgue. "It stopped when he did."',
    clueAt: 'evidence', clue: 'The evidence log has a gap where the watch should be, signed by a man who sells to the pawn shop before half past twelve.',
    catchAt: 'pawn', from: 90, to: 150, encounter: 'knife-man', keepsake: 'pocket-watch', cash: 15, done: 'She looks at the watch a long time, then gives it back to you. "He’d want it ticking."' },
  { id: 'ferry', title: 'THE FERRYMAN’S DEBT', note: 'The night ferryman owes the wrong people, and they’ve started counting his fingers.',
    clueAt: 'chapel', clue: 'The priest says the collector gets patched up at the doctor’s back room most nights, late, after half past three.',
    catchAt: 'doctor', from: 330, to: 390, encounter: 'dock-thug', keepsake: 'ferry-timetable', cash: 15, done: 'The debt is forgotten. The ferryman gives you his timetable, every crossing underlined.' },
  { id: 'badge', title: 'THE BENT BADGE', note: 'An old beat cop, retired: someone is shaking down his old street wearing a badge with his number on it.',
    clueAt: 'doctor', clue: 'The doctor patched a man with a badge on his belt. He trains at the boxing gym, around four.',
    catchAt: 'gym', from: 360, to: 420, encounter: 'crooked-cop', keepsake: 'old-badge', cash: 15, done: 'You take the badge back. The old cop says to keep it: "It still opens a few doors."' },
  { id: 'letters', title: 'THE LOVE LETTERS', note: 'A society wife in a veil: someone has her old letters and wants a price for each one. "My husband reads everything."',
    clueAt: 'darkroom', clue: 'The darkroom man copied the letters for a fellow who pays in cash at the diner, around four.',
    catchAt: 'diner', from: 360, to: 420, encounter: 'cop-and-thug', cash: 25, done: 'The letters go in the stove. She pays in an envelope that smells of violets.' },
  { id: 'fixed', title: 'THE FIXED FIGHT', note: 'A boxer’s mother: they told her boy to lie down in the fourth, and he won’t. "They’ll kill him."',
    clueAt: 'gym', clue: 'The trainer says the men who set the fix drink at the pub after three.',
    catchAt: 'pub', from: 300, to: 360, encounter: 'corner-boys', keepsake: 'cigarette-case', cash: 15, done: 'The fix is off. The boy’s mother sends his cigarette case: "He doesn’t smoke. You do."' },
  { id: 'poorbox', title: 'THE POOR BOX', note: 'The priest, embarrassed: the poor box has been emptied every night this week, the lock picked clean.',
    clueAt: 'pawn', clue: 'The pawnbroker took a sack of church coins from a light-fingered kid. He prays at the chapel before midnight, for luck.',
    catchAt: 'chapel', from: 60, to: 120, encounter: 'pickpocket', cash: 15, done: 'The coins go back in the box. The priest blesses you, and slips you a few of them.' },
  { id: 'stock', title: 'THE BARMAN’S STOCK', note: 'The barman at the pub: three cases of good whiskey walked out the back door. "The good stuff. Not the stuff I sell you."',
    clueAt: 'evidence', clue: 'A seized-goods slip: the same cases, sold back out by a dock man who fences at the pawn shop around three.',
    catchAt: 'pawn', from: 300, to: 360, encounter: 'dock-thug', keepsake: 'hip-flask', cash: 15, done: 'The barman gets his whiskey back and fills a flask for you.' },
];
export const SIDE_CASE = Object.fromEntries(SIDE_CASES.map((c) => [c.id, c])) as Record<string, SideCase>;
/** Each game holds between 1 and 5 side cases (the person's answer, December 10, 2026). */
export const SIDE_COUNT: [number, number] = [1, 5];
