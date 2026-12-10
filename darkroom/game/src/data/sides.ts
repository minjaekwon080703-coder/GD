// Side cases (Gameplay.md, Side cases): small trails inside the main run. A note under the office door
// tells you a problem; on a later loop a stray clue at a stop names a place and an hour; you go there
// then and settle it in a street fight. Rewards are cash or a keepsake, never clues, Nerve or Guilt off.
// Lines written December 10, 2026: the note is the witness's own letter (a new line before the signature),
// the clue is Kessler's pencil on it, and the close is his narration. Hours are minutes after 10:00 pm.
import type { StopKind } from './night';

export interface SideCase {
  id: string; title: string;
  /** The note under the door, in the witness's own words; a new line before the signature. */
  note: string;
  /** Where the stray clue turns up (a later loop than the note), and Kessler's pencil note of it. */
  clueAt: StopKind; clue: string;
  /** Where and when you catch them, and who. */
  catchAt: StopKind; from: number; to: number; encounter: string;
  /** What you get: a keepsake (cash if you can't carry it) or cash. */
  keepsake?: string; cash: number;
  done: string;
  /** Hidden cases (Gameplay.md, Matchbook phone numbers): never picked at random; a number written inside one
   *  place's matchbook opens it when dialed on the office phone. The call is its note. */
  hidden?: { matchbook: StopKind; number: string; call: string };
}

export const SIDE_CASES: SideCase[] = [
  { id: 'camera', title: 'THE STOLEN CAMERA',
    note: 'Mr. Kessler,\nSomebody lifted my Speed Graphic outside the Courier tonight. Every picture I own is in that box. The desk sergeant laughed at me. They say you don’t.\nB. Hirsch, Courier staff',
    clueAt: 'pawn', clue: 'Pawn shop: his camera on the shelf. Ticket says a kid who drinks at the pub. Pub, 12:45 to 1:45.',
    catchAt: 'pub', from: 165, to: 225, encounter: 'pickpocket', cash: 20,
    done: 'The camera goes home in its box. He checks the film before he thanks me. Smart man.' },
  { id: 'sister', title: 'THE MISSING SISTER',
    note: 'Mister Kessler,\nMy sister Rosie ain’t been home in three nights. She said she had a job. Rosie never has a job. The police say girls run off. Not Rosie. Please.\nDot, hatcheck at the hotel',
    clueAt: 'diner', clue: 'Night cook saw Rosie leave with two from the boxing gym. Gym, 12:30 to 1:30.',
    catchAt: 'gym', from: 150, to: 210, encounter: 'hired-muscle', keepsake: 'rosary', cash: 15,
    done: 'Rosie goes home in a cab I pay for. Dot presses a rosary into my hand and won’t take it back.' },
  { id: 'shakedown', title: 'THE SHAKEDOWN',
    note: 'Mr. Kessler,\nTwo boys come to my store on Third every week for “insurance.” This week they put a brick through my window. My wife says don’t write to a policeman. I am writing anyway.\nA. Russo, Russo’s Grocery',
    clueAt: 'booth', clue: 'Next booth over: two boys bragging about Third Street. They spend it at the diner. Diner, 2:00 to 3:00.',
    catchAt: 'diner', from: 240, to: 300, encounter: 'corner-boys', cash: 25,
    done: 'The boys won’t be back on Third. Russo’s envelope is thicker than it ought to be. I take it anyway.' },
  { id: 'watch', title: 'THE WIDOW’S WATCH',
    note: 'Inspector,\nMy husband’s watch was taken from him at the city morgue. It stopped when his heart did. I should like it back, stopped or not. No one downtown answers my letters.\nMrs. H. Feld',
    clueAt: 'evidence', clue: 'Evidence log: a gap where the watch was, signed by a man who sells to the pawn shop. Pawn shop, 11:30 to 12:30.',
    catchAt: 'pawn', from: 90, to: 150, encounter: 'knife-man', keepsake: 'pocket-watch', cash: 15,
    done: 'She holds the watch a long time. Then she winds it and gives it to me. “He’d want it ticking.”' },
  { id: 'ferry', title: 'THE FERRYMAN’S DEBT',
    note: 'Kessler,\nI owe some fellas and now they’re counting my fingers. Nine left. I run the last ferry out. Ask anybody. Don’t ask them.\nGus',
    clueAt: 'chapel', clue: 'The priest: their collector gets stitched up in the doctor’s back room. Doctor, 3:30 to 4:30.',
    catchAt: 'doctor', from: 330, to: 390, encounter: 'dock-thug', keepsake: 'ferry-timetable', cash: 15,
    done: 'The collector forgets the debt. Gus gives me his timetable, every crossing underlined in pencil.' },
  { id: 'badge', title: 'THE BENT BADGE',
    note: 'Inspector Kessler,\nSomebody is working my old beat on Fourth with a badge that carries my number. Shaking down the same people I used to walk home. I put thirty years into that number.\nSgt. P. Doyle, retired',
    clueAt: 'doctor', clue: 'The doctor stitched a man with a badge on his belt. He trains at the gym. Gym, 4:00 to 5:00.',
    catchAt: 'gym', from: 360, to: 420, encounter: 'crooked-cop', keepsake: 'old-badge', cash: 15,
    done: 'I bring the badge back to Doyle. He turns it over and tells me to keep it. “Still opens a few doors. Maybe yours.”' },
  { id: 'letters', title: 'THE LOVE LETTERS',
    note: 'Mr. Kessler,\nSomeone has letters I wrote before I was married, and he wants a price for each one. My husband reads everything, even the things I burn. Please be discreet. I am told you can be.\nA friend, up in the Hills',
    clueAt: 'darkroom', clue: 'Darkroom: he copied her letters for a fellow who pays cash at the diner. Diner, 4:00 to 5:00.',
    catchAt: 'diner', from: 360, to: 420, encounter: 'cop-and-thug', cash: 25,
    done: 'The letters go in the stove, copies and all. She pays in an envelope that smells of violets. I don’t ask her name.' },
  { id: 'fixed', title: 'THE FIXED FIGHT',
    note: 'Mr. Kessler,\nThey told my boy Danny to lie down in the fourth. He won’t. He says a Kowalski never lay down for anybody. They will break his hands, or worse. He is nineteen.\nMrs. M. Kowalski',
    clueAt: 'gym', clue: 'Gym: the trainer says the men who set the fix drink at the pub after three. Pub, 3:00 to 4:00.',
    catchAt: 'pub', from: 300, to: 360, encounter: 'corner-boys', keepsake: 'cigarette-case', cash: 15,
    done: 'The fix is off. Danny’s mother sends his cigarette case. “He doesn’t smoke. You do.”' },
  { id: 'poorbox', title: 'THE POOR BOX',
    note: 'Mr. Kessler,\nSomeone is emptying our poor box. Not all at once: a little each night, as if he means to come back. I would rather he were fed than caught, but the widows on this street need it more than he does.\nFather T. Quinlan, the chapel',
    clueAt: 'pawn', clue: 'Pawn shop: a sack of church nickels, sold by a kid with quick hands. He prays at the chapel before midnight, for luck. Chapel, 11:00 to 12:00.',
    catchAt: 'chapel', from: 60, to: 120, encounter: 'pickpocket', cash: 15,
    done: 'The coins go back in the box. The father won’t hear of a reward, then presses a few of them on me anyway. For luck, he says.' },
  { id: 'stock', title: 'THE BARMAN’S STOCK',
    note: 'Kessler,\nThree cases of the good whiskey walked out my back door. The good stuff. Not the stuff I pour for you. You want to keep drinking here, find it.\nMac, behind the bar at the pub',
    clueAt: 'evidence', clue: 'Evidence room: a seized-goods slip for the same three cases, sold back out by a dock man who fences at the pawn shop. Pawn shop, 3:00 to 4:00.',
    catchAt: 'pawn', from: 300, to: 360, encounter: 'dock-thug', keepsake: 'hip-flask', cash: 15,
    done: 'Mac gets his whiskey back. He fills a flask from the top shelf and slides it over. “On the house. Once.”' },
  // ---- hidden: only through a number inside a matchbook (PLACEHOLDER lines) ----
  { id: 'switchboard', title: 'THE SWITCHBOARD GIRL', note: 'A switchboard girl, whispering: a man has been listening in on her line, and tonight he said her name.',
    hidden: { matchbook: 'jazz', number: '4417', call: 'A girl’s voice, very low: “You’re the one from the matchbook? He listens to every call. Find him before he finds me.”' },
    clueAt: 'courier', clue: 'A night editor at the Courier: the man buys the early edition at the hotel bar, half past four, every morning.',
    catchAt: 'hotel', from: 390, to: 450, encounter: 'knife-man', keepsake: 'notebook', cash: 40, done: 'The man’s notebook is full of other people’s calls. You keep it.' },
  { id: 'room512', title: 'ROOM 512', note: 'A man who won’t give his name wants to sell what he saw on the pier, before it’s too late to matter.',
    hidden: { matchbook: 'hotel', number: '0512', call: 'A man, out of breath: “I saw who was on the pier. Not on the phone. They’re already looking for me.”' },
    clueAt: 'booth', clue: 'From the next booth: the man was taken to the waterfront by a cop who isn’t on duty. Half past twelve.',
    catchAt: 'waterfront', from: 150, to: 210, encounter: 'crooked-cop', cash: 40, done: 'The witness gets on the first ferry out. He pays you in small bills and doesn’t look back.' },
];
export const SIDE_CASE = Object.fromEntries(SIDE_CASES.map((c) => [c.id, c])) as Record<string, SideCase>;
/** Each game holds between 1 and 5 side cases, from a pool of 10 (the person's answer, December 10, 2026). */
export const SIDE_COUNT: [number, number] = [1, 5];
