// Replay changes (the person's picks, December 13, 2026; Design the engagement and replay changes):
// stop twists at loop 3 and loop 5, the killer's walk after the pier (3:45 to 5:00), the evidence
// shuffle, side cases as clippings on the desk, endings board hints and achievement stamps.
// Every line here is DRAFT (written Dec 13). Change numbers and words here, not in the rules code.
import type { StopKind } from './night';

export const REPLAY = {
  twistLoop: 3, // from this loop each counter's keeper has something new
  rememberLoop: 5, // from this loop the keeper remembers what you did there before
  tailFrom: 345, // 3:45: the killer walks off the pier
  tailSplit: 385, // 4:25: he has moved on to the second stop
  tailTo: 420, // 5:00: he is home, and gone
  tailClose: 0.4, // on his heels: the odds he turns and has friends waiting
  tailFar: 0.15, // hanging back, then closing in at his second stop
  tailMinutes: 15,
  tailCash: 10, // a tail when the opportunity clue is already yours: what falls out of his coat
  clippings: 3, // side case clippings on the desk at dawn
  clueShuffle: true, // tests turn it off (tests/setup.ts) so Vivian, Moreau and Whitcomb hold their old clues
};

// ---------- stop twists ----------
export type TwistDo = 'hot' | 'waitress' | 'poorbox' | 'roll' | 'shelf' | 'regular' | 'crates';
export interface Twist { kind: StopKind; do: TwistDo; label: string; cost: number; minutes: number; heat?: number; guilt?: number; cash?: number; text: string; done: string }
/** Loop 3 on: one new offer per counter, once a night. Written for the merged stops (the doctor's work is at the chapel, the gym's at the darkroom). */
export const TWISTS: Twist[] = [
  { kind: 'pawn', do: 'hot', label: 'HOT GOODS', cost: 6, minutes: 0, heat: 2,
    text: 'From under the counter: two photographs still warm from somebody else’s pocket. Cheap, and the cops are looking for them.',
    done: 'He wraps it in yesterday’s paper. "You didn’t get it here."' },
  { kind: 'diner', do: 'waitress', label: 'ASK THE WAITRESS', cost: 3, minutes: 5,
    text: 'The night waitress has started watching the window. She says a man walks past at a quarter to four, every night, wet to the knees.',
    done: 'She leans in and names the two places he passes, in order. She doesn’t want the tip back.' },
  { kind: 'chapel', do: 'poorbox', label: 'THE POOR BOX', cost: 0, minutes: 0, cash: 10, guilt: 3,
    text: 'The poor box by the door. Nobody is watching. Nobody ever is, here.',
    done: 'Ten dollars in coins, in your coat. The candles don’t move.' },
  { kind: 'darkroom', do: 'roll', label: 'A STRANGER’S ROLL', cost: 0, minutes: 15,
    text: 'A roll of film nobody came back for, in the drawer under the enlarger. Develop it and see whose streets these are.',
    done: 'Street corners, all of them tonight’s, all of them a little ahead of you.' },
  { kind: 'evidence', do: 'shelf', label: 'THE BACK SHELF', cost: 0, minutes: 5, heat: 2,
    text: 'The clerk has gone for coffee and left the back shelf unlocked. One more box, if you don’t sign for it.',
    done: 'You walk out with two. The sign-out book only knows about one.' },
  { kind: 'booth', do: 'regular', label: 'THE REGULAR', cost: 4, minutes: 5,
    text: 'An old informant in the next booth, the one who always knows who is holding what. Four dollars and he tells you who to lean on.',
    done: '' },
  { kind: 'pub', do: 'crates', label: 'CARRY CRATES', cost: 0, minutes: 15, cash: 12,
    text: 'The barman is short a man in the cellar. Fifteen minutes of crates, cash in hand.',
    done: 'Your back hurts and your pocket doesn’t.' },
];
export const TWIST: Partial<Record<StopKind, Twist>> = Object.fromEntries(TWISTS.map((t) => [t.kind, t]));

/** Loop 5 on: the keeper remembers you, by the last thing you did there. A perk, once a night per counter.
 *  free = no time lost for the visit; cash = $5; cool = Heat -1; hot = Heat +1; rows = the next 3 rows face-up; tail = his route tonight. */
export type Perk = 'free' | 'cash' | 'cool' | 'hot' | 'rows' | 'tail' | 'none';
export const REMEMBER: Partial<Record<StopKind, Record<string, [string, Perk]>>> = {
  pawn: {
    _: ['The man in the cage looks up. "You again. Never the same hour twice, but you always come." He waves you in ahead of the line.', 'free'],
    dirty: ['"The one with the dirty cards." He slides a rag across the counter before you ask. No waiting tonight.', 'free'],
    copy: ['"Another copy? I kept the drawer open for you." He has it half out already.', 'free'],
    twist: ['"The hot one. Two cops were in asking after you." He doesn’t smile. Somebody will hear you were here.', 'hot'],
  },
  diner: {
    _: ['The counterman pours before you sit down. "Black. You always forget to drink it."', 'free'],
    twist: ['The waitress catches your eye and taps the window twice. He walked past again tonight, the same way.', 'tail'],
  },
  chapel: {
    _: ['The sexton nods from the back pew like you’re one of the regulars. Maybe you are. Nobody here is looking for you.', 'cool'],
    remove: ['"Leaving more of yourself on the rail?" He has kept the last thing you left, in a drawer, in case you want it back.', 'free'],
    heal: ['He has the needle threaded before you get your coat off. "Same side as last time."', 'free'],
    twist: ['The poor box has a new padlock. The sexton watches your hands the whole time you’re in.', 'hot'],
  },
  darkroom: {
    _: ['The red light is already on. Somebody left your tray rinsed and waiting.', 'free'],
    push: ['Black prints pinned along the line: the ones you ruined. Somebody kept them. Somebody left the light on for you.', 'free'],
    twist: ['Another unclaimed roll in the drawer, with your name pencilled on the can.', 'rows'],
  },
  evidence: {
    _: ['The clerk turns the sign-out book around before you ask. Your name is on every page of it now.', 'free'],
    twist: ['The clerk has counted the boxes since last time. He counts them again while you watch, out loud.', 'hot'],
  },
  booth: {
    _: ['Your booth. The waitress stopped bringing menus a while ago. The street forgets you a little faster here now.', 'cool'],
  },
  pub: {
    _: ['The barman sets a glass down before you’re on the stool. "On the house. You’ve broken up worse."', 'cash'],
    cardgame: ['The sailors deal you in without asking, and somebody pushes a few bills your way for luck.', 'cash'],
    barfight: ['The barman keeps one hand under the bar the whole time you’re in.', 'none'],
    crates: ['"The man from the cellar." The barman tucks five dollars in your top pocket. "For the back."', 'cash'],
  },
};
export const PERK_LINE: Record<Perk, string> = {
  free: 'No time lost for this visit.', cash: '+$5.', cool: 'Heat -1.', hot: 'Heat +1.', rows: 'The next 3 rows are turned face-up.', tail: 'You know where the killer walks tonight.', none: '',
};

// ---------- the killer's walk, 3:45 to 5:00 ----------
/** The stops he can pass on the way home from the pier (two a night, in order). */
export const TAIL_KINDS: StopKind[] = ['diner', 'pawn', 'chapel', 'booth', 'pub', 'darkroom', 'evidence'];
export const TAIL_TEXT = {
  seen: 'Through the window, under the streetlamp: a man in a wet coat, hat down. The man from the pier.',
  close: 'Quick, but he may have friends waiting.',
  far: 'Safer: catch him at his next stop before 5:00.',
  farNext: 'Across the street, lighting a cigarette in a doorway. He hasn\u2019t looked back once.',
  follow: 'Close in now.',
  hangBack: 'You let him get half a block ahead. He turns toward the',
  ambush: 'He turns into an alley and you follow. Two men step out of a doorway behind you. He was never alone.',
  got: 'He walks you right to it: the corner where he waited, the hour on the church clock, the way he went home. You know when he did it now.',
  lost: 'By 5:00 the streets are empty. He got home without you.',
  have: 'He drops something as he turns a corner. You already know when he did it; you pocket the cash.',
  leg: (to: string): string => `3:45. Down at the docks the man from the pier walks off the boards and up into the town, toward the ${to}.`,
};

// ---------- the evidence shuffle ----------
export type ClueType = 'motive' | 'means' | 'opp';
export type Holder = 'vivian' | 'moreau' | 'whitcomb';
export const CLUE_MEM: Record<ClueType, string> = { motive: 'why-i-did-it', means: 'how-i-did-it', opp: 'when-i-did-it' };
export const CLUE_NAME: Record<ClueType, string> = { motive: 'Motive', means: 'Means', opp: 'Opportunity' };
/** Who holds each clue: two set-ups, one per game (each suspect holds one, so no one gives two). Vivian always holds the
 *  Motive: she is much the hardest of the three to break (bot: about 1 in 5 early), so a lead-and-break-again on her sank
 *  the pin rate to 8%. Moreau and Whitcomb swap Means and Opportunity, and every clue has two versions of its words. */
export const CLUE_SETUPS: Record<ClueType, Holder>[] = [
  { motive: 'vivian', means: 'moreau', opp: 'whitcomb' },
  { motive: 'vivian', means: 'whitcomb', opp: 'moreau' },
];
/** What each holder says when the clue comes out: two versions each, one per game. */
export const CLUE_TEXT: Record<Holder, Partial<Record<ClueType, [string, string]>>> = {
  vivian: {
    motive: ['"Edmund was going to the papers about the fixed cases. Your cases, Walter. You knew before I did."',
      '"He kept your name in his diary, with a figure under it every month. He had worked out who was being paid."'],
  },
  moreau: {
    means: ['"I held the lamp. You told me where to stand him, and you made the call yourself."',
      '"The photograph was pasted up in my darkroom. Your hands on the brush. I only fixed the print."'],
    opp: ['"My contact sheet has the clock tower in it. Twenty past two, and your hat in the frame."',
      '"You came into my studio at two and you were gone by half past. I timed the bath. I always time the bath."'],
  },
  whitcomb: {
    opp: ['"Your car was at the pier at twenty past two. I wrote the plate down. I never printed it."',
      '"The desk log had you off duty from two to four that night. I bought the page. It’s in my safe."'],
    means: ['"The money for the man on the pier went through my paper’s books. You signed for the envelope yourself."',
      '"I ran the photograph that put it on Abrams. You brought me the plate. I never asked where you got it."'],
  },
};
export const HOLDER_NAME: Record<Holder, string> = { vivian: 'Vivian', moreau: 'Moreau', whitcomb: 'Whitcomb' };
/** The first break of a suspect who holds Means or Opportunity: a lead, not the clue. */
export const LEAD_TEXT: Record<Holder, string> = {
  vivian: 'Vivian breaks, but only so far. A lead, not the clue: she knows more than she said about that night. She needs a few nights to sweat it. Break her again on a later loop (the case board says which) and she gives up the rest.',
  moreau: 'Moreau breaks, but only so far. A lead, not the clue: he held a lamp for somebody. He needs a few nights to sweat it. Break him again on a later loop (the case board says which) and he gives up the rest.',
  whitcomb: 'Whitcomb breaks, but only so far. A lead, not the clue: he saw a car at the pier. He needs a few nights to sweat it. Break him again on a later loop (the case board says which) and he gives up the rest.',
};
export const TAIL_LEAD = 'You follow him home and learn the way he walks. A lead on when he did it, not the clue yet. Tail him again, or break the one who knows, on a later loop (the case board says which).';

// ---------- endings board: hints for the prints not found yet ----------
export const ENDING_HINT: Record<string, string> = {
  confession: 'Save Crane, carry his words to the precinct, and finish what he left out.',
  'too-late': 'Get all the way to the precinct desk with Crane already dead, and sign.',
  burned: 'The Deacon’s drawer holds a negative. There is a stove right there.',
  'new-fixer': 'At the very worst of your Guilt, the Deacon offers you a chair.',
  'silent-dawn': 'At 5:00, with the case made and Crane dead, a telephone rings. Hang up.',
  silenced: 'Reach Crane before 3:15 and make sure nobody hears what he says.',
  'half-truth': 'Reach Crane before 3:15 and send in his confession the way he signed it.',
  'too-many-loops': 'Let the seventh night run out with nothing settled.',
  erased: 'Let the nights run out with your Guilt at its worst.',
  'two-names': 'As Ray: follow your father’s whole trail, then face Kessler.',
  'fathers-name': 'As Ray: hand over the carbon with your father’s name on it.',
  'like-father': 'As Ray: burn the carbon.',
  'wrong-man': 'As Ray: take Kessler in when he offers himself.',
  'ray-too-many-loops': 'As Ray: let the seventh night run out.',
  'he-walks-in': 'As Nora: let your brother walk in on his own legs.',
  'called-in': 'As Nora: hold his own ledger over him when he finally breaks.',
  'the-ferry': 'As Nora: catch him at the ferry rail, and let him go.',
  'new-books': 'As Nora: open the Deacon’s drawer and take his books for yourself.',
  'strangers-grave': 'As Nora: never corner him, and let the nights run out.',
  'nora-too-many-loops': 'As Nora: corner him once, and still let the nights run out.',
  cleared: 'As John: earn Kessler’s trust, then have Crane write it down.',
  stopped: 'As John: remember what you saw, then walk into the precinct after 3:15.',
  'the-last-note': 'As John: write the last note, and end a night on it.',
  'took-the-fall': 'As John: late in the case, take the blame at the precinct.',
  'john-too-many-loops': 'As John: let the seventh night run out.',
  'stay-granted': 'As Pruitt: get enough facts on the record before you knock on the judge’s door.',
  'out-of-turn': 'As Pruitt: at the judge’s door, say it out loud instead of filing it.',
  'on-retainer': 'As Pruitt: take more of the Deacon’s money than your friend’s.',
  'the-friends-name': 'As Pruitt: bring your friend to the judge’s door.',
  'pruitt-too-many-loops': 'As Pruitt: let the seventh night run out.',
};

// ---------- achievement stamps: for show only, kept across games ----------
export interface Stamp { id: string; name: string; how: string }
export const STAMPS: Stamp[] = [
  { id: 'three', name: 'ALL THREE', how: 'Hold motive, means and opportunity.' },
  { id: 'early', name: 'BY LOOP 4', how: 'Make the accusation by loop 4.' },
  { id: 'crane', name: 'CRANE LIVES', how: 'Save Silas Crane.' },
  { id: 'tail', name: 'SHADOW', how: 'Tail the killer home from the pier.' },
  { id: 'coyle', name: 'IRON MIKE', how: 'Beat Iron Mike Coyle on his pier.' },
  { id: 'shaw', name: 'OLD FRIENDS', how: 'Beat Mickey Shaw.' },
  { id: 'side3', name: 'FAVORS', how: 'Close three side cases in one game.' },
  { id: 'regular', name: 'REGULAR', how: 'Have a keeper remember you.' },
  { id: 'cold', name: 'COLD NIGHT', how: 'Reach 6:00 with no Heat at all.' },
  { id: 'clean', name: 'CLEAN HANDS', how: 'End a case with Guilt under 15.' },
];
