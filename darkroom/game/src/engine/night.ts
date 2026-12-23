// One night: the clock, the map, Heat, cash, the deck, keepsakes, items, stops and Moreau.
// Pure rules: stepNight(night, action) returns the new night and what happened. No screen code here.

import { RELIC, RELIC_N, relicPool, relicsFor, type RelicKind } from '../data/relics';
import { CAT_DEALS, LIFE, SCRAP_LINE, type Mark } from '../data/life';
import { CAT, CAT_CHAPEL, CAT_FOLLOW, CAT_MATCH, CAT_STASH_LINE, CAT_TIP } from '../data/cat';
import { CARDS, COMBO_CARDS, isCurse, LIE_MEMORIES, REWARD_POOL, STANCE_CARDS, kesslerDeck } from '../data/cards';
import { ENCOUNTERS, ENEMIES, NEW_FACES, NEW_STREET, PAIRS, STREET_ENCOUNTERS } from '../data/enemies';
import { FACES } from '../data/faces';
import {
  AMBUSHERS, CARD_PRICE, COPY_PRICE, CARGO_HOOK, ITEM, KEEPSAKE, KEEPSAKES, LANE_NAME, LANE_ODDS, MOREAU_SCHEDULE, NIGHT, PAPER_ODDS, PRICE, SERVICE, STOP_NAME, HYMNAL, SUSPECTS, SUSPECT_IDS,
  ITEMS, FLASHBACK_LOOPS, STOP_WEIGHTS, THIN_TALK, type ItemDef, type Lane, type StopKind, type SuspectId,
} from '../data/night';
import { FIGHT } from '../data/tuning';
import { fightResult, startFight, stepFight, type FightSetup } from './fight';
import { placeEvents, earlyFlashback, guideFirstNight, noFlashback, lanesCrossed, lanesOf, mergeStops, rollMap, stopAt, type NightMap, type Stop, noBeat } from './map';
import { DIRTY_COST, EVENT, EVENTS, eventOf, eventsOf, type EventChoice, type EventDef, type EventPick } from '../data/events';
import { GLIMPSE, LINKS_FROM_LOOP, POCKET, POCKET_ODDS, glimpseWho, nextPocket, steadyRoll } from '../data/crosslinks';
import { nextFloat, nextInt, pickWeighted, rollChance, seedRng, shuffle, type Rng } from './rng';
import { activeRules, ruleEnemies, ruleMul, ruleSum, TONIGHT, TONIGHT_FROM, TWO_TONIGHT_FROM } from '../data/rules';
import { MERGED_K, CAP_BOSS, CAP_TALK, goalOf, spentLine, stopIs, talkSpent } from './pacing';
import type { CardDef, CardInst, Event, Fight, FightAction, FightKind } from './types';
import { DEJA_VU, DEJA_VU_LOOP, KESSLER_OPENER, SHAW_REMEMBERS, CRANE_DIED, type Failure } from '../data/remember';
import { OWED, SIDE_CASE, SIDE_CASES } from '../data/sides';
import { FAVORS_KEPT, HEAT5, SET_KEEPSAKE, SIMPLE, SLOW, bossPlaces, heat5For, heatStep, laddered, mergedStopsFor, opened, rebuilt, unlocked } from '../data/simplify';
import { CLUE_MEM, CLUE_NAME, CLUE_SETUPS, CLUE_TEXT, HOLDER_NAME, LEAD_TEXT, PERK_LINE, REMEMBER, REPLAY, TAIL_KINDS, TAIL_LEAD, TAIL_TEXT, TWIST, type ClueType, type Holder, type Twist } from '../data/replay';
import { NOBODIES } from '../data/enemies';
import type { Move } from './types';
import type { Hero } from './types';
import { RAY_REWARDS, RAY_STARTING_DECK, TRAIL_CARD_IDS } from '../data/ray';
import {
  KESSLER_ROUTE, LOYALTY, PATROL_LIFT_HEAT, POP, RAY_ENDINGS, RAY_ITEMS, RAY_KEEPSAKE_LINE, RAY_PAWN_KEEPSAKES, RAY_RIDDLE_ANSWER, RAY_RIDDLE_LINES,
  RAY_RIDDLE_PRIZE, RAY_RIDDLES, ROUTE_HURT, TELETYPE_ROWS, TEN_OCLOCK, loyaltyTier, type RayRiddle,
} from '../data/ray-night';
import { NORA_REWARDS, NORA_STARTING_DECK } from '../data/nora';
import {
  HIDEOUTS, HIDEOUT_SHOWN, LOST_FOUND_ROWS, NORA_ENDINGS, NORA_ITEMS, NORA_KEEPSAKE_LINE, NORA_PAWN_KEEPSAKES, NORA_RIDDLE_ANSWER, NORA_RIDDLE_PRIZE, NORA_RIDDLES,
  OLD_DEBT, SIGHTING, STRANGER, SUSPECT_AT, TRAIL_KINDS, TRAIL_SHOWN, UNDERTOW, undertowTier, type Hideout, type NoraRiddle,
} from '../data/nora-night';
import { DEACONS_MEN, DEWEY_CORNER, DEWEY_DODGE, DEWEY_ENDS, DEWEY_MARKS, NORA_ARRIVE, NORA_CAST, NORA_ITEM_LINES, NORA_NOBODIES, NORA_RIDDLE_ROWS, PRINTER } from '../data/nora-lines';
import { JOHN_REWARDS, JOHN_STARTING_DECK, johnId } from '../data/john';
import {
  BORROWED_HAT_HEAT, COMES_TO_KINDS, JOHN, JOHN_ENDINGS, JOHN_ITEMS, JOHN_KEEPSAKE_LINE, JOHN_PAWN_KEEPSAKES, JOHN_RIDDLE_ANSWER, JOHN_RIDDLE_PRIZE, JOHN_RIDDLES,
  JOHN_ROUTE, JOHN_STRANGER, SIGNED_FIRST, type JohnRiddle,
} from '../data/john-night';
import { BLOTTER, CHARLIE, COMES_TO, DEACONS_MEN_TO_JOHN, JOHN_ARRIVE, JOHN_CAST, JOHN_HEAT, JOHN_ITEM_LINES, JOHN_NOBODIES, JOHN_RIDDLE_ROWS, KILLER, MORNING_AFTER, NOTE_TEXT, ROUTE_LINES, SARGE, SHAW_AT_BARS, TANK_WAKE, UNIFORMS, WRONG_NOTES } from '../data/john-lines';
import type { RouteStop } from '../data/ray-night';
import { PRUITT_REWARDS, PRUITT_STARTING_DECK, pruittId } from '../data/pruitt';
import {
  FACT_COUNT, FEES_TIER_NAME, FRIEND_ROUTE, PRUITT, PRUITT_ENDINGS, PRUITT_ITEMS, PRUITT_KEEPSAKE_LINE, PRUITT_PAWN_KEEPSAKES, PRUITT_RIDDLE_ANSWER, PRUITT_RIDDLE_PRIZE,
  PRUITT_RIDDLES, SEALED_FACTS, WITNESS_AT, WITNESS_NAME, factsHeld, feesTier, type PruittRiddle, type Witness,
} from '../data/pruitt-night';
import { ABRAMS_GLASS, ATTORNEY_ROOM, CRANE_WITNESS, DEACONS_MEN_TO_PRUITT, EDITH, FEES_MOVES, FRIEND_NOTES, FRIENDS_NAME, PRUITT_ARRIVE, PRUITT_CAST, PRUITT_ITEM_LINES, PRUITT_NOBODIES, PRUITT_OPENING, PRUITT_RIDDLE_ROWS, WITNESS_WALK } from '../data/pruitt-lines';
const LAST_NOTE = 'j-the-last-note';
import { LOYALTY_MOVES, RAY_ARRIVE, RAY_CAST, RAY_F2F_LOST, KESSLER_F2F_OPENER, RAY_ITEM_LINES, SHAW_TO_RAY, SHAWS_MEN, TYPING_POOL } from '../data/ray-lines';

// ---------- what a night is made of ----------

/** What carries over from loop to loop. */
export interface Run {
  loop: number;
  /** Random events met this case, by the loop last seen; and the ones that already came back. */
  events?: Record<string, number>;
  eventsBack?: string[];
  /** Cut scenes seen this case, to watch again from the case board (Dec 18): 'fb:<hero>:<k>', 'crane', 'crane:<hero>', 'mem:<card id>'. */
  reels?: string[];
  /** One world: whose cards have turned up in a tough's pockets this run. */
  pockets?: Hero[];
  /** Max Nerve gained at Flashbacks (0 to 3). */
  nerveBonus: number;
  /** Memory cards earned: lie memories and clue memories. */
  memories: string[];
  /** Places where Moreau has been seen: their pins show his hours from then on. */
  seen: { studio: boolean; pub: boolean };
  /** Where the other suspects have been seen, as "vivian@hotel". Their hours show on those pins in later loops. */
  sightings: string[];
  /** Hidden Guilt. Never shown to players. */
  guilt: number;
  /** Which of the five nobodies is tonight's killer (1 to 5): picked once for each new game, the same every loop. */
  nobody?: number;
  /** A card from a dead night (Gameplay.md): picked at dawn, offered in the next night's first reward, plain side. Not set since Dec 13, 2026 (see kept). */
  deadCard?: string;
  /** Dec 19: the once-a-run fight in negative has come (Kessler, loop NIGHT.negativeFrom on). */
  negDone?: boolean;
  /** Dec 22: the hero's once-a-run fight has come (the lost night, the hearing, High tide, his father's lesson). */
  surpriseDone?: boolean;
  /** Mini bosses (coyle, choirboy) that already paid out their silver print this run: later kills pay a photo card (Dec 18). */
  silverPaid?: string[];
  /** Cards remembered from dead nights (Dec 13, 2026): one picked at each dawn joins every starting deck after, up to 3 (the oldest goes). */
  kept?: string[];
  /** Which kept cards are sharpened (upgraded), in the same order as kept (Dec 17: combos build over the case). */
  keptUp?: boolean[];
  /** Kessler's office riddles solved, in chain order (Gameplay.md, Kessler's office). */
  office?: Riddle[];
  /** The office comes alive (Dec 19, data/life.ts): drawer scraps found (0 to 3), the drawer's silver prints and the
   *  one taken (it starts every night), the marks each loop left in the room, the Pressure level. */
  scraps?: number;
  drawer?: { offer: string[]; card?: string };
  marks?: Mark[];
  pressure?: number;
  /** People remember failure: the last time someone beat him, by who ('enc:<id>' for street crews), and on which loop. */
  failed?: Record<string, { how: Failure; loop: number }>;
  /** Side cases (Gameplay.md): this game's cases in order, the one open now, and how far along it is. */
  side?: SideRun;
  /** Favors owed by closed side cases (ids of OWED in data/sides.ts): kept for the rest of the game, every loop. */
  owed?: string[];
  /** The accusation on the case board: his own photo, with all three clues tied to it. It stays made (Dec 10, 2026). */
  accused?: 'him';
  /** Moreau and Whitcomb, broken once: they let a lead slip, and give up the clue only when broken again on a later night (Dec 13, 2026). Holds the loop of the first break. */
  leads?: Record<string, number>;
  /** Loop pacing (Dec 13): tonight's random rule card (loop 5 on), and the stray clues pinned to the case board. */
  tonight?: string;
  /** The second tonight card, from loop 8 (Dec 17). */
  tonight2?: string;
  loose?: string[];
  /** The murmur tutorial's lines already said, once per save (data/tutorial.ts). */
  taught?: string[];
  /** Wrong accusations made so far (each one is a warning: the killer changes). */
  warnings?: number;
  /** After a warning, a new random tough stands over the new nobody at the scene (Concept v1.md). An encounter id. */
  guard?: string;
  /** The loop of the last warning (the voice mentions it at the next dawn). */
  warnedLoop?: number;
  /** Shaw has been beaten once: stage 2 has begun. From then on he waits on the precinct steps. */
  stage2?: boolean;
  /** The loop he was first beaten on. */
  stage2Loop?: number;
  /** How many nights he has come for you (he comes back +15 Grit each time). */
  shawFights?: number;
  /** The last few street crews met (they can't come straight back), and whether the man off Lark's list has come. */
  recentCrews?: string[];
  listMan?: boolean;
  /** He remembers: your most-played card of each night, as one of his moves (stacks, one a night). */
  shawMoves?: string[];
  /** Crane died on the night before this one (Kessler's opener on the pier changes). */
  craneDied?: boolean;
  /** Matchbooks picked up, by stop kind, kept for good (Gameplay.md, Matchbooks). */
  matchbooks?: StopKind[];
  /** The stray cat: how many loops you've followed it (one a loop), and the loop of the last one. */
  cat?: { steps: number; loop: number; stash?: boolean; matched?: boolean };
  /** Keepsakes unlocked for good (the office riddles, side cases): one can be carried from 10:00. */
  unlocked?: string[];
  /** The unlocked keepsake he carries from 10:00, picked at the office shelf. */
  carry?: string;
  /** Exhibits (data/relics.ts): every one he has found, in order, kept for the whole case. The night's own list is n.relics. */
  relics?: string[];
  /** Street fights won over the case (every third drops an exhibit), and the bosses whose three have been laid out. */
  relicWins?: number;
  relicBosses?: string[];
  /** The little safe: what he hadn't spent at dawn. */
  safeCash?: number;
  /** The keepsakes at 6:00: all back in the coat at 10:00 the next night (Dec 18, NIGHT.keepKeepsakes). */
  coat?: string[];
  /** Games saved on Dec 22, when the other four kept only one: it still comes back once, then the coat takes over. */
  oneKept?: string;
  /** Story bits that play once a game: the lighter-and-matchbook question, Lean on him left at the chapel. */
  once?: { askedLighter?: boolean; leanLeft?: boolean; leanAnswered?: boolean; tailed?: boolean; remembered?: boolean };
  /** The evidence shuffle (Dec 13): which set-up holds the clues (CLUE_SETUPS) and which version of each clue's words. */
  clues?: { set: number; text: Record<ClueType, number> };
  /** The last thing you did at each counter, for the keepers who remember you (loop 5 on). */
  stopMemo?: Partial<Record<StopKind, string>>;
  /** Who is playing: Kessler (the default) or Ray Doyle. */
  hero?: Hero;
  /** Ray Doyle's run (only when hero is 'ray'). */
  ray?: RayRun;
  /** Nora Malone's run (only when hero is 'nora'). */
  nora?: NoraRun;
  /** John Doe's run (only when hero is 'john'). */
  john?: JohnRun;
  /** Harold Pruitt's run (only when hero is 'pruitt'). */
  pruitt?: PruittRun;
}
/** What Pruitt keeps from loop to loop (Card pool - Harold Pruitt): the record, the two Fees columns, the attorney room's riddles. */
export interface PruittRun {
  /** Sealed facts on the record (1 to 7). The record stays across loops; it never resets. */
  record: number[];
  /** Fees: the Deacon's column and the friend's, 0 to 100. They don't reset at dawn. */
  deacon: number;
  friend: number;
  /** Attorney-room riddles solved, in order. */
  rooms: PruittRiddle[];
  /** He has walked a witness to Crane at least once (a friend's note stops asking). */
  walked?: boolean;
  /** He has met the friend face to face (Kessler). */
  friendMet?: boolean;
  /** The first time things happened (the script's teaching beats play once). */
  taught?: string[];
}
/** Pruitt's night: the witness on his arm, the envelopes, once-a-night things. */
export interface PruittNight {
  /** The witness walking with him, if any; walked: Crane has said it in front of one tonight. */
  witness: Witness | null;
  walked: boolean;
  /** The two envelopes (the Deacon's on the pier, the friend's under the door) are taken tonight. */
  deaconEnv?: boolean;
  friendEnv?: boolean;
  /** Abrams's visitor's pass is used tonight. */
  passUsed?: boolean;
  /** The stranger's trade at the phone booth is done tonight. */
  stranger?: boolean;
  /** The night judge has heard him tonight. */
  heard?: boolean;
  /** Kessler walks with him to the judge's house. */
  withFriend?: boolean;
  /** He has met the friend tonight. */
  friendMet?: boolean;
  /** A subpoena served: this suspect stays put till `until`. */
  held?: { id: SuspectId; place: StopKind; stage: number; until: number };
  /** The court reporter's first finish tonight was free (the transcript riddle). */
  edithFree?: boolean;
  /** The Deacon's men have stepped in on the pier tonight (won or lost). */
  menMet?: boolean;
}
/** What John keeps from loop to loop (Gameplay.md, John Doe): the tank's riddles, and what Kessler made of his notes. */
export interface JohnRun {
  /** Drunk-tank riddles solved, in order. */
  rooms: JohnRiddle[];
  /** Notes that have landed, in all loops, less the wrong-way ones: how far Kessler believes him. */
  trust: number;
  /** Notes that landed last loop (they changed Kessler's route). */
  landedLast: number;
  /** Where a Signed John Doe note landed last loop: Kessler comes there first tonight. */
  signed?: StopKind;
  /** How last loop ended for him, for the blotter: arrested for Crane, stopped the killer, or nothing much. */
  lastFate?: 'arrested' | 'stopped' | 'none';
  /** A blackout note sent Kessler the wrong way last loop. */
  wrongLast?: boolean;
  /** The first time things happened (the script's teaching beats play once). */
  taught?: string[];
}
/** John's night: Drink, blackouts, notes left, once-a-night things. */
export interface JohnNight {
  /** Drink, 0 to 10. It falls by 1 for every hour on the map, from `dryAt`. */
  drink: number;
  dryAt: number;
  /** Blackouts tonight. */
  haze: number;
  /** Notes left tonight: where, the card, how many it counts as, and whether it landed. */
  notes: { kind: StopKind; row: number; lane: Lane; uid: number; id: string; up?: boolean; n: number; clock: number; landed: boolean; sure?: boolean; signed?: boolean }[];
  /** Notes a blackout left that he doesn't remember writing. */
  wrong: number;
  flaskFull: boolean;
  /** Once-a-night things: the net needle, the dime, the stranger's trade; notepaper tonight. */
  needleUsed?: boolean;
  dimeUsed?: boolean;
  stranger?: boolean;
  notepaper?: boolean;
  /** He blacks out as soon as this fight (and its reward) is over. */
  blackoutDue?: boolean;
  /** The fight on the walk was a catch fight (it costs an hour). */
  catching?: boolean;
  /** He stopped the 3:15 killer tonight. */
  stopped?: boolean;
  /** The last note was left where Kessler will read it, with the drain's matchbook and enough trust. */
  lastNote?: boolean;
}
/** What Nora keeps from loop to loop (Gameplay.md, Nora Malone): the Undertow, old debts, her riddles, Dewey. */
export interface NoraRun {
  /** The Undertow, hidden like Guilt: 0 to 100. Never resets at dawn. */
  undertow: number;
  /** Old debts: each suspect she has broken (by enemy id) starts every later fight with this many Owed marks. */
  debts: Record<string, number>;
  /** Counting-room riddles solved, in order. */
  rooms: NoraRiddle[];
  /** She has seen Dewey alive (the twist has landed). */
  seen?: boolean;
  /** She has cornered him at least once (Stranger's grave needs never). */
  cornered?: boolean;
  /** What she did last loop that Dewey dodges, and where he hid. */
  lastDewey?: 'ferry' | 'dirt' | 'shallow' | 'lost';
  lastHide?: StopKind;
  /** Cards the bay has kept for good out of her starting deck (past 60, at dawn). */
  kept: string[];
  /** Her Undertow has passed 30 at least once (the first sighting's trigger). */
  wentDeep?: boolean;
  /** The first time the bay took a card / kept one (the script's teaching beats play once). */
  bayTaught?: boolean;
  keptTaught?: boolean;
}
/** Nora's night: Dewey's trail, sightings, once-a-night things. */
export interface NoraNight {
  /** Dewey's trail tonight: stops he passes through, and when he leaves each. */
  trail: { kind: StopKind; after: number }[];
  /** Where he can be cornered tonight (null before she has seen him). */
  hide: Hideout | null;
  /** Trail marks found tonight, by stop kind. */
  marks: StopKind[];
  /** Sightings tonight (marks found, plus the chapel window's 1). */
  sightings: number;
  /** She has cornered Dewey tonight (one a night). */
  met: boolean;
  /** Kessler has crossed her path tonight. */
  kessler?: boolean;
  /** The envelope on the blotter (the Deacon's bills on loop 1, petty cash later) is gone tonight. */
  blotter?: boolean;
  /** The stranger's trade is done tonight. */
  stranger?: boolean;
  /** She played Blackmail on someone tonight (Dewey dodges it). */
  dirt?: boolean;
}
/** What Ray keeps from loop to loop (Gameplay.md, Ray Doyle): Loyalty, the trail cards he has learned, his bedroom riddles. */
export interface RayRun {
  /** Loyalty to Shaw, hidden like Guilt: 0 to 100. */
  loyalty: number;
  /** Trail cards learned, by card id: they join every face-to-face with Kessler. */
  trail: string[];
  /** Bedroom riddles solved, in order. */
  rooms: RayRiddle[];
  /** The carbon copy of the 1945 log is on his case board (the ceiling hatch). */
  carbon?: boolean;
  /** How the last face-to-face went, if he lost it (Ray's opener next time), or 'missed' when he never found Kessler. */
  lastF2F?: 'bolt' | 'beat' | 'missed';
}
/** Ray's night: Word on the street, trail marks found, the face-to-face, once-a-night keepsakes. */
export interface RayNight {
  /** Word: how far the talk of a cop with a tin has spread tonight. */
  word: number;
  /** Trail marks found tonight, by stop kind. */
  marks: StopKind[];
  /** The face-to-face with Kessler has happened tonight (one a night). */
  met: boolean;
  /** Enemy ids Kessler has already broken tonight (they're shaken when Ray gets there). */
  hurt: string[];
  keyUsed?: boolean;
  medalUsed?: boolean;
  /** Suspects whose log clue he has already pocketed or pushed tonight. */
  clues: string[];
}
/** The nine endings (Concept v1.md), in the gallery's order. */
export const ENDINGS = ['confession', 'too-late', 'burned', 'new-fixer', 'silent-dawn', 'silenced', 'half-truth', 'too-many-loops', 'erased'] as const;
export type EndingId = (typeof ENDINGS)[number] | (typeof RAY_ENDINGS)[number] | (typeof NORA_ENDINGS)[number] | (typeof JOHN_ENDINGS)[number] | (typeof PRUITT_ENDINGS)[number];
/** The ending path's choices: Crane's confession, Shaw walking up, the voice's final call, the Deacon's drawer, the Confess card. */
export type SceneKind = 'crane' | 'shaw' | 'call' | 'negative' | 'confess' | 'ray-clue' | 'ray-kessler' | 'ray-carbon'
  | 'ray-phone' | 'nora-dewey' | 'nora-walk' | 'nora-ferry' | 'nora-books' | 'nora-stranger'
  | 'john-crane' | 'john-precinct' | 'john-phone'
  | 'pruitt-judge' | 'pruitt-friend' | 'pruitt-phone';
/** Follow the stray cat this many times (one a loop) and it leads you to the stash (DRAFT). */
export const CAT_STEPS = 3;
export const CAT_STASH = 30;
/** A keepsake unlocked for good: the office shelf can send it out with him from 10:00. */
/** Does a closed side case owe you this favor? (Any of the five heroes.) */
export const owes = (run: Run, id: string): boolean => !!run.owed?.includes(id) && favorKept(id);
/** Side case favors trimmed to six (simplify #38): the cut ones are never owed. */
export const favorKept = (id: string): boolean => !SIMPLE.favors6 || (FAVORS_KEPT as readonly string[]).includes(id);
/** A once-a-night favor: true (and marked used) the first time tonight. */
function owedOnce(n: Night, id: string): boolean {
  if (!owes(n.run, id) || n.owedUsed?.includes(id)) return false;
  (n.owedUsed ??= []).push(id); return true;
}
const OWED_SLOTS = 1, OWED_CASH = 20, OWED_ROWS = 4, OWED_GRIT = 10, OWED_COMPOSURE = 12;
const startKeepsake = (run: Run): string => (run.hero === 'ray' ? 'badge' : run.hero === 'nora' ? 'funeral-card' : run.hero === 'john' ? 'old-flask' : run.hero === 'pruitt' ? 'cigarette-case' : 'lighter');
/** Keepsakes stay across loops: Kessler's since Dec 18, the other four's since Dec 23 (the person: "also keeping keepsakes"). */
export const keepsKeepsakes = (): boolean => NIGHT.keepKeepsakes;
/** How many keepsakes you can carry: 4, or 5 once Dot owes you. */
export const keepsakeSlots = (n: Night): number => NIGHT.keepsakeSlots + (owes(n.run, 'sister') ? OWED_SLOTS : 0);
/** Knocked out: the minutes it costs (none the first time tonight once Mrs. Feld's nephew keeps an eye out). */
function koSleep(n: Night): number {
  if (owedOnce(n, 'watch')) { say(n, 'good', `${OWED.watch!.name}: a cab at the curb before you hit the ground. No time lost.`); return 0; }
  // round 3: a knockout costs more (and enemies hit a little softer): you also carry the beating, a Wound in the deck
  if (FIGHT.knockoutWound) { n.deck.push({ uid: n.nextUid++, id: 'wound' }); say(n, 'bad', 'The pavement leaves its mark: a Wound in your deck.'); }
  if (holds(n, 'hotel-key')) return Math.max(0, FIGHT.knockoutSleep - RELIC_N.hotelMinutes);
  return FIGHT.knockoutSleep;
}
const koText = (m: number): string => (m ? `You come to ${m} minutes later` : 'You come to at once');
function unlock(n: Night, id: string): void { if (!(n.run.unlocked ??= []).includes(id)) n.run.unlocked.push(id); }
// The first suspect to notice the lighter and the matchbook he never uses (Gameplay.md, Starting deck story tie-ins). PLACEHOLDER lines.
const LIGHTER_ASK: Record<string, string> = {
  vivian: 'A lighter and a book of matches, and you never light a thing. What are you keeping them for, detective?',
  whitcomb: 'You carry fire twice over and never use it. A man like that is saving it for something.',
  deacon: 'Two flames in your pocket, and both of them cold. The Lord notices these things. So do I.',
  moreau: 'Those matches. Where did you get those matches?',
  any: 'You’ve got a lighter and a book of matches. Why carry both if you never smoke?',
};

/** A stray clue: it moves an open side case on, or pins a suspect's hours, or says nothing new. */
function strayClue(n: Night): string | null {
  const t = strayClue0(n);
  if (t) { const l = (n.run.loose ??= []); l.push(t); if (l.length > 6) l.shift(); } // pinned to the case board as a loose end (Dec 13)
  return t;
}
function strayClue0(n: Night): string | null {
  const sid = sideNow(n.run), sr = n.run.side;
  if (sid && sr && sr.stage === 'open') { sr.stage = 'clue'; sr.loop = n.run.loop; const c = SIDE_CASE[sid]!; return `A scrap about ${c.title.toLowerCase()}: ${c.clue}`; }
  const miss = (['vivian', 'whitcomb', 'deacon'] as const).find((id) => !n.run.sightings.some((x) => x.startsWith(`${id}@`)));
  if (miss) { const p = SUSPECTS[miss].schedule[0]!; n.run.sightings.push(`${miss}@${p.place}`); return `A note with ${SUSPECTS[miss].name}'s hours at the ${STOP_NAME[p.place].toLowerCase()} on it.`; }
  return null;
}

/** What the voice says in the phone booth. One true thing, said sideways; now and then a favor. PLACEHOLDER lines. */
function phoneCall(n: Night): { text: string; favor?: boolean } {
  const [favorRoll, r1] = nextFloat(n.rng); n.rng = r1;
  void favorRoll; // the favor was cut (Dec 13); the roll stays so seeded nights roll the same
  const hid = SIDE_CASES.find((c) => c.hidden && !n.run.matchbooks?.includes(c.hidden.matchbook) && !n.run.side?.ids.includes(c.id));
  const [pick, r2] = nextInt(n.rng, 0, 2); n.rng = r2;
  if (pick === 0 && hid) return { text: `“Ever read the inside of a matchbook from the ${STOP_NAME[hid.hidden!.matchbook].toLowerCase()}? People write the strangest things.”` };
  if (pick <= 1) { const t = strayClue(n); if (t) return { text: `“You’re looking in the wrong places.” ${t}` }; }
  for (const row of n.map.rows.slice(n.row, n.row + NIGHT.tipRows)) for (const s of row) s.up = true;
  return { text: `“Look three streets ahead, detective. Then look again.” The next ${NIGHT.tipRows} rows turn face-up.` };
}
// What Kessler notices, the first and second time (PLACEHOLDER lines for the writing chat).
const CAT_LINES = [
  'A black cat on the step, watching you like it knows you. It slips off down the alley before you can reach it.',
  'The same black cat. Different street. It looks back once, the way a man does when he wants to be followed.',
];
/** The three matchbook sets, and what a full set gives for good (DRAFT). */
const OLD_SETS: { id: 'bars' | 'allnight' | 'rackets' | 'counters'; name: string; kinds: StopKind[]; gives: string }[] = [
  { id: 'bars', name: 'The bars', kinds: ['pub', 'hotel', 'jazz'], gives: 'Your tab is good all over town: +$5 at the start of every night.' },
  { id: 'allnight', name: 'The all-nighters', kinds: ['diner', 'pawn', 'chapel'], gives: 'The all-night pharmacy remembers you: every night starts with a Bandage in your pocket.' },
  { id: 'rackets', name: 'The rackets', kinds: ['evidence', 'booth', 'darkroom'], gives: 'Word gets around: your first fight each night, you start with +1 Nerve.' },
];
/** Simplify #40: two sets, and a finished one puts a keepsake on the office shelf for good (setKeepsake). */
const SHELF_SETS: typeof OLD_SETS = [
  { id: 'bars', name: 'The bars', kinds: ['pub', 'hotel', 'jazz'], gives: 'Something waits on the shelf by the office door.' },
  { id: 'counters', name: 'The counters', kinds: ['pawn', 'chapel', 'darkroom', 'evidence'], gives: 'Something waits on the shelf by the office door.' },
];
export const MATCH_SETS = SIMPLE.matchToShelf ? SHELF_SETS : OLD_SETS;
/** The keepsake a finished set unlocks (Kessler's set list; the other heroes get the first pawn keepsake of theirs not yet unlocked). */
export function setKeepsake(run: Run, set: string): string | undefined {
  const own = (run.hero ?? 'kessler') === 'kessler' ? [SET_KEEPSAKE[set]!] : (run.hero === 'ray' ? RAY_PAWN_KEEPSAKES : run.hero === 'nora' ? NORA_PAWN_KEEPSAKES : run.hero === 'john' ? JOHN_PAWN_KEEPSAKES : PRUITT_PAWN_KEEPSAKES);
  return own.find((k) => k && !run.unlocked?.includes(k));
}
export const matchSetDone = (run: Run, id: string): boolean => {
  const set = MATCH_SETS.find((x) => x.id === id);
  return !!set && set.kinds.every((k) => run.matchbooks?.includes(k));
};
export type Weather = 'clear' | 'rain' | 'fog';
/** Weather odds for a night (DRAFT). Loop 1 is always clear. */
export const WEATHER_ODDS: [Weather, number][] = [['clear', 4], ['rain', 4], ['fog', 2]];
export interface SideRun {
  ids: string[];
  at: number;
  /** note: waiting under the office door; open: read; clue: the clue is found; done: all closed. */
  stage: 'note' | 'open' | 'clue' | 'done';
  /** The loop the stage was reached on (the clue only turns up on a later loop than the stage before it). */
  loop: number;
  /** Clippings on the desk (Dec 13): cases closed for good, the loop one was last pinned, cases whose clue was found before you switched. */
  closed?: string[]; pinLoop?: number; clued?: string[];
}
/** The side case open now (or waiting under the door), if any. */
export const sideNow = (run: Run): string | null => (run.side && run.side.stage !== 'done' ? run.side.ids[run.side.at] ?? null : null);
/** The newspaper clippings on the office desk at dawn: up to 3 side cases not closed yet, a different handful each loop.
 *  Empty once one is pinned tonight. The case you are chasing comes first. */
export function sideOffer(run: Run): string[] {
  const sr = run.side;
  if (!sr || sr.pinLoop === run.loop || !unlocked(run, 'sides')) return []; // simplify part 5: side cases from loop 3
  const open = sr.ids.filter((id) => !sr.closed?.includes(id) && !SIDE_CASE[id]?.hidden);
  if (!open.length) return [];
  const cur = sideNow(run), first = cur && sr.stage !== 'note' && open.includes(cur) ? [cur] : [];
  const rest = open.filter((id) => !first.includes(id)), k = rest.length ? ((run.loop - 1) * 2) % rest.length : 0;
  return [...first, ...rest.slice(k), ...rest.slice(0, k)].slice(0, REPLAY.clippings);
}

// ---------- Kessler's office: four riddles in a chain ----------
export type Riddle = 'crossword' | 'safe' | 'cabinet' | 'floor';
export const RIDDLES: Riddle[] = ['crossword', 'safe', 'cabinet', 'floor'];
/** The answers. The crossword's word, dialed on a letter phone, opens the safe (R-A-I-N is 7-2-4-6). */
export const RIDDLE_ANSWER = { crossword: 'RAIN', safe: '7246', cabinet: 'c,a,d,b' } as const;
/** The four photo frames in the cabinet, each with a clock in it (minutes after 10:00 pm). */
export const CABINET_FRAMES: { id: string; clock: number; label: string }[] = [
  { id: 'a', clock: 95, label: '11:35' }, { id: 'b', clock: 455, label: '5:35' }, { id: 'c', clock: 20, label: '10:20' }, { id: 'd', clock: 315, label: '3:15' },
];
/** Keepsakes kept out of the pawn shop until their riddle is solved. */
export const OFFICE_KEEPSAKES: Partial<Record<Riddle, string>> = { safe: 'silver-dollar', floor: 'clipping' };
export const solved = (run: Run, r: Riddle): boolean => !!run.office?.includes(r);

// ---------- Kessler's office comes alive (Dec 19, data/life.ts) ----------
/** Is this part of the office on yet? Kessler's only, from its loop. */
export const lifeOn = (run: Run, what: 'remembers' | 'bench' | 'drawer' | 'catDoor'): boolean => LIFE.on && (run.hero ?? 'kessler') === 'kessler' && run.loop >= LIFE[what];
/** The desk drawer's three numbers, the same all game (from the game's seed, not the loop's). */
export const drawerCode = (seed: string): string => { let r = seedRng(`${seed}/drawer`), out = ''; for (let i = 0; i < 3; i++) { const [d, r2] = nextInt(r, 0, 9); r = r2; out += d; } return out; };
/** The drawer's numbers as the scraps found so far show them ('4 7 _'). */
export const drawerShown = (n: Pick<Night, 'seed' | 'run'>): string => drawerCode(n.seed).split('').map((d, i) => (i < (n.run.scraps ?? 0) ? d : '_')).join(' ');
/** The bench can print tonight: on, before the first step, a kept card still dull, not used yet tonight. */
export const benchReady = (n: Night): boolean => lifeOn(n.run, 'bench') && n.mode.m === 'map' && n.row === 0 && !n.keptSharpened && !n.benchTried &&
  (n.run.kept ?? []).some((id, i) => !n.run.keptUp?.[i] && CARDS[id]?.canUpgrade !== false);
/** After each fight: who put him down first tonight, the first card burned, and now and then a drawer scrap. */
function officeAfterFight(n: Night, src: FightSource, name: string, outcome: string, burned: string[]): void {
  if (!LIFE.on || (n.run.hero ?? 'kessler') !== 'kessler') return;
  if (outcome !== 'won' && outcome !== 'dawn' && outcome !== 'escaped' && !n.lostTo) n.lostTo = name;
  const ash = burned.find((id) => CARDS[id] && id !== 'wound');
  if (ash && !n.ashCard) n.ashCard = ash;
  if (outcome !== 'won' || (src !== 'street' && src !== 'ambush') || !lifeOn(n.run, 'drawer') || n.scrapTonight || (n.run.scraps ?? 0) >= 3 || n.run.drawer) return;
  const k = n.run.scraps ?? 0;
  if (k > 0 && nextFloat(seedRng(`${n.seed}/scrap${n.run.loop}/${n.stats.fightsWon}`))[0] >= LIFE.scrapOdds) return;
  n.run.scraps = k + 1; n.scrapTonight = true;
  const code = drawerCode(n.seed).split(''), shown = code.map((d, i) => (i === k ? d : '_')).join(' ');
  say(n, 'good', SCRAP_LINE(shown, k + 1));
}
/** A kept card sharpened for good (the dawn screen before loop 3, the bench after). */
function sharpenKept(n: Night, i: number): string | null {
  if (n.keptSharpened) return 'One a morning';
  const id = n.run.kept?.[i];
  if (!id || !CARDS[id] || CARDS[id]!.canUpgrade === false) return "That one can't be sharpened";
  const up = [...(n.run.keptUp ?? [])];
  while (up.length < (n.run.kept?.length ?? 0)) up.push(false);
  if (up[i]) return 'Already sharp';
  up[i] = true;
  n.run.keptUp = up; n.keptSharpened = true;
  // tonight's copy in the deck comes up sharp too
  const c = n.deck.find((x) => x.id === id && !x.up); if (c && n.mode.m === 'map') c.up = true;
  return null;
}
/** Item pockets: three, and a fourth once the office cabinet is open. */
export const pocketsOf = (n: Night): number => NIGHT.pockets + (solved(n.run, 'cabinet') || n.run.ray?.rooms.includes('typewriter') || n.run.pruitt?.rooms.includes('glass') ? 1 : 0) + (holds(n, 'lockbox') ? RELIC_N.pockets : 0);
/** Dec 22: does this card belong to a part of the hero's game that hasn't opened yet? (On loop 1: Heat and Haze cards, Billables,
 *  Nora's bay, Ray's Word and trail; until loop 3: Note cards, the witness, Dewey.) */
export function laterCard(run: Run, d: CardDef): boolean {
  const sides = [d, ...(d.twin && CARDS[d.twin] ? [CARDS[d.twin]!] : [])], fx = JSON.stringify(sides.map((x) => [x.fx, x.costLess]));
  if (!opened(run, 'second') && (!!d.billable || /"(heat\w*|haze|blackoutAfter|fugitive|deacon|friend|billFight|fees)"/.test(fx))) return true;
  if (run.hero === 'nora' && d.hero === 'nora' && ((!opened(run, 'second') && /Undertow|\bbay\b|\bunder\b/.test(d.text)) || (!opened(run, 'chase') && /Sighting|Dewey/.test(d.text)))) return true;
  if (run.hero === 'ray' && d.hero === 'ray' && !opened(run, 'second') && sides.some((x) => /\bWord\b|\bclam|Trail|Kessler/.test(x.text))) return true;
  return !opened(run, 'chase') && (sides.some((x) => x.kw?.note) || /"(note\w*|postscript|deadLetter|witness)"/.test(fx));
}
/** The starting deck of whoever is playing. */
export const startDeck = (run: Run): readonly string[] => {
  if (run.hero === 'ray') return RAY_STARTING_DECK;
  // the slow start (Dec 22): a card whose rule hasn't come yet is a plain one until it does
  if (run.hero === 'john') return JOHN_STARTING_DECK.map((id) => (laterCard(run, CARDS[id]!) ? johnId('Swig') : id));
  if (run.hero === 'pruitt') return PRUITT_STARTING_DECK.map((id) => (laterCard(run, CARDS[id]!) ? pruittId('Duck') : id));
  if (run.hero !== 'nora') return kesslerDeck();
  // The bay keeps what it takes past 60: those copies are gone from her starting deck for good.
  const out = [...NORA_STARTING_DECK];
  for (const id of run.nora?.kept ?? []) { const i = out.indexOf(id); if (i >= 0) out.splice(i, 1); }
  return out;
};
const lockedKeepsake = (run: Run, id: string): boolean => Object.entries(OFFICE_KEEPSAKES).some(([r, k]) => k === id && !solved(run, r as Riddle));
export const newRun = (hero: Hero = 'kessler'): Run => ({
  loop: 1, nerveBonus: 0, memories: [], seen: { studio: false, pub: false }, sightings: [], guilt: 0,
  ...(hero === 'ray' ? { hero, ray: { loyalty: LOYALTY.start, trail: [], rooms: [] } } : {}),
  ...(hero === 'nora' ? { hero, nora: { undertow: 0, debts: {}, rooms: [], kept: [] } } : {}),
  ...(hero === 'john' ? { hero, john: { rooms: [], trust: 0, landedLast: 0 } } : {}),
  ...(hero === 'pruitt' ? { hero, pruitt: { record: [], deacon: 0, friend: 0, rooms: [] } } : {}),
});
export const isPruitt = (n: { run: Run }): boolean => n.run.hero === 'pruitt';
export const isJohn = (n: { run: Run }): boolean => n.run.hero === 'john';
export const isNora = (n: { run: Run }): boolean => n.run.hero === 'nora';
export const isRay = (n: { run: Run }): boolean => n.run.hero === 'ray';
/** The toughs that can stand over a new nobody after a warning. */
export const GUARDS = ['dock-thug', 'hired-muscle', 'knife-man', 'crooked-cop', 'corner-boys', 'cop-and-thug'] as const;
/** The nobody's fight for this run (nobody-1 to nobody-5). */
export const nobodyEncounter = (run: Run): string => `nobody-${run.nobody ?? 1}`;

export interface NightSettings { nerve: number; draw: number }

export interface Offer { id: string; up?: boolean; price?: number; sold?: boolean; /** The card from a dead night. */ dead?: boolean }

/** A stop you are standing in. */
export interface StopState {
  kind: StopKind;
  /** The stop's minutes (NIGHT.stopMinutes) have been paid (they are charged the first time you do something there). */
  paid: boolean;
  /** Its one-time service has been used. */
  used: boolean;
  upgrades: number;
  cards: Offer[];
  keepsakes: (string | null)[];
  /** The one exhibit on the pawn shop's shelf (null once bought). */
  relic?: string | null;
  sold: string[];
  moreau: boolean;
  /** The other suspects who are here right now. */
  who: SuspectId[];
  dirtyDone: boolean;
  /** The pawn shop's A COPY has been used this visit. */
  copied?: boolean;
  /** Nobody you came for is here: the page says so with this stamp (and only WALK ON). */
  gone?: string;
  /** What just happened here, for the screen. */
  note: string;
  /** Heat as you walked in (the quiet booth's torn notice shows it). */
  heatWas?: number;
  /** The loop 3 twist (a new offer) has been taken this visit; the loop 5 keeper's words, if he remembered you. */
  twisted?: boolean; remember?: string;
  /** The killer is passing this stop right now (3:45 to 5:00): 'seen' first time, 'near' at his second stop after hanging back. */
  tail?: 'seen' | 'near';
}

export type FightSource = 'street' | 'ambush' | 'bar' | 'moreau' | 'choirboy' | 'side' | 'coyle' | 'guard' | 'shaw' | 'final' | 'kessler' | 'dewey' | 'killer' | SuspectId;
export type SuspectFate = 'not met' | 'broken' | 'walked' | 'paid off';
export type Mode =
  | { m: 'map' }
  | { m: 'fight'; src: FightSource; stage: number }
  | { m: 'reward'; cards: Offer[]; why: string }
  | { m: 'stop'; s: StopState }
  /** A story beat with a choice. `at` says where Shaw walks up: right after the nobody, or on the precinct steps. */
  | { m: 'scene'; k: SceneKind; at?: 'scene' | 'steps'; who?: string }
  /** A random event (Dec 22, data/events.ts): choosing, or done with what happened. back: he remembers it from an earlier loop. */
  | { m: 'event'; id: string; back?: boolean; done?: string; got?: string[] }
  | { m: 'over' };

export interface NightLine { clock: number; kind: 'head' | 'walk' | 'stop' | 'roll' | 'good' | 'bad'; text: string }

export interface NightStats {
  stops: number; fightsWon: number; fightsLost: number; ambushes: number; cashEarned: number; cardsAdded: string[]; memoriesEarned: string[];
  moreau: 'not met' | 'broken' | 'walked';
  suspects: Record<SuspectId, SuspectFate>;
  choirboy: boolean;
}

export interface Night {
  /** Random events (Dec 22): walks left that take no time, somebody waiting on the next walk, and what winning this fight adds. */
  rides?: number;
  jumped?: boolean;
  evWin?: { cash?: number; photo?: boolean };
  /** Dec 19: the old self in the office mirror swapped a card in tonight's deck (once a night, high Guilt, Kessler). */
  mirror?: { from: string; to: string };
  /** A kept card was sharpened this dawn (one a morning, Dec 17). */
  keptSharpened?: boolean;
  /** The office (Dec 19): the bench was tried and missed tonight; who first put him down tonight; the first card
   *  burned tonight; a drawer scrap dropped tonight; the cat's door and its two deals. */
  benchTried?: boolean;
  lostTo?: string;
  ashCard?: string;
  scrapTonight?: boolean;
  catDoor?: 'open' | 'done';
  catDeals?: string[];
  seed: string;
  /** The black cat's lines waiting to be shown (Kessler): its nightly tip, what it says when you follow it, the chapel step. */
  catSay?: string[];
  /** The chapel step line has been said tonight. */
  catChapel?: boolean;
  /** Tonight's tip (the cat on the office windowsill says it again). */
  catTip?: string;
  /** Tonight's weather, seen from the office window (Gameplay.md, Weather at the window). */
  weather: Weather;
  /** The rackets' matchbook set: its first-fight Nerve is used tonight. */
  racketsUsed?: boolean;
  /** Once-a-night favors (side cases) already used tonight. */
  owedUsed?: string[];
  /** The phone booth's call, waiting to be read (and maybe answered yes or no). */
  call?: { text: string; favor?: boolean; /** Simplify #29: Heat is up, so the booth offers to lay low (NIGHT.phoneMinutes, Heat down). */ lay?: boolean };
  rng: Rng;
  run: Run;
  settings: NightSettings;
  /** Minutes after 10:00 pm. 480 is 6:00 am. */
  clock: number;
  heat: number;
  cash: number;
  deck: CardInst[];
  nextUid: number;
  keepsakes: string[];
  /** Exhibits he carries, in the order found (missing in saves from before Dec 22). */
  relics?: string[];
  /** How far along the counting ones are, and whether the wedding ring has saved him tonight. */
  relicN?: Record<string, number>;
  ringUsed?: boolean;
  perfumeUsed?: boolean;
  /** A boss went down: three exhibits on the ground, take one (stays until it is picked). */
  relicPick?: { boss: string; ids: string[] };
  items: string[];
  map: NightMap;
  /** Row 0 is the start, before the first row. */
  row: number;
  lane: Lane | null;
  /** The road walked: [row, lane] of every stop so far. */
  path: [number, Lane][];
  mode: Mode;
  fight: Fight | null;
  /** Where the walk was heading when an ambush cut in. */
  pending: { row: number; lane: Lane } | null;
  moreau: { minStage: number; warned: boolean; broken: boolean; gossip: boolean };
  suspects: Record<SuspectId, { minStage: number; warned: boolean; broken: boolean }>;
  /** The Choirboy is beaten: the jazz club's back room is open. */
  choirboyDown: boolean;
  /** A mini boss's keepsake lying at your feet while you carry four: cut one loose (or leave the new one). */
  drop: string | null;
  /** 3:15 has passed: Crane is dead. */
  crane: boolean;
  /** Crane's 3:15 cut scene has already played tonight (the screen plays it the moment the clock reaches 3:15, even mid-fight). */
  craneSeen?: boolean;
  flashbackTaken: boolean;
  /** The blessing at dusk (loop 2 on): open until you walk. What a picked tip leaves running tonight:
   *  freeStops (stops that cost no time), soft (fights whose first opponent starts weaker), quiet (Heat rises ignored). */
  boon?: { open: boolean; freeStops?: number; soft?: number; softBy?: number; quiet?: number };
  /** The per-loop cap (Dec 13): the suspect questioned tonight (a failed one still uses the slot), and a lost boss fight. */
  slots?: { talk?: string; bossLost?: boolean };
  /** Dec 18: map spots already rolled for thinning tonight (row/lane). */
  thinned?: string[];
  /** Fights left with +1 Nerve on the first turn (coffee). */
  coffee: number;
  ferryUsed: boolean;
  /** One world: tonight's passing figure and pocket find have shown. */
  glimpsed?: boolean;
  pocketFound?: boolean;
  /** Iron Mike Coyle is down tonight. */
  coyleDown?: boolean;
  /** The tough over the nobody is down tonight (after a warning). */
  guardDown?: boolean;
  /** Crane was taken off the pier and is carrying his confession in: 3:15 passes and he lives. */
  craneSaved?: boolean;
  /** Counters whose loop 3 twist or loop 5 memory has been used tonight (once a night each). */
  twists?: StopKind[]; remembered?: StopKind[];
  /** The killer's walk home after the pier (3:45 to 5:00): his two stops, and how far you got. known: you were told the route. */
  tail?: { route: [StopKind, StopKind]; state: 'none' | 'far' | 'done'; known?: boolean; told?: boolean };
  /** Shaw is down tonight; shawHeld: he beat you on the precinct steps, and holds the door till dawn. */
  shawDown?: boolean;
  /** Dec 18: he has come for you tonight (Dec 19: only ever on his own beat, on Market street). */
  shawOut?: boolean;
  /** Dec 18: Mickey on his beat (before the ending path) is beaten tonight. */
  shawBeat?: boolean;
  shawHeld?: boolean;
  /** Shaw walks up as soon as the nobody's reward is taken. */
  shawNext?: boolean;
  /** After Shaw falls on the steps, go back into the precinct. */
  resume?: 'precinct';
  /** The stop to stand in again after this fight (the jazz club, once the Choirboy is down). */
  backTo?: StopState;
  /** A reward waiting behind a scene (Coyle's silver print behind Crane's confession). */
  later?: Offer[];
  /** The voice's final call has come tonight. */
  called?: boolean;
  /** Every card played from the hand tonight, by id (Shaw remembers; Dirty ones join his old self's moves). */
  played?: Record<string, number>;
  /** How the case ended, if it did. The night is over too. */
  ending?: EndingId;
  /** Ray Doyle's night (only when the run's hero is 'ray'). */
  ray?: RayNight;
  /** Nora Malone's night (only when the run's hero is 'nora'). */
  nora?: NoraNight;
  /** John Doe's night (only when the run's hero is 'john'). */
  john?: JohnNight;
  /** Harold Pruitt's night (only when the run's hero is 'pruitt'). */
  pruitt?: PruittNight;
  /** How Silent dawn came: he hung up on the final call, or put the Confess card down. */
  endHow?: 'hang' | 'walk';
  stats: NightStats;
  log: NightLine[];
}

/** The blessing at dusk (Dec 19 rework, person picked "deals with a catch"): eight deals, each a gain and a cost;
 *  each night three come up at random (two once Guilt is middle or worse), seeded by the night. 'remove' = Clean slate. */
export type Boon = 'blood' | 'silver' | 'remove' | 'coffee' | 'crowd' | 'feet' | 'lielow' | 'photos';
export const BOONS: Boon[] = ['blood', 'silver', 'remove', 'coffee', 'crowd', 'feet', 'lielow', 'photos'];
/** The paper the Two photos deal's Dirty card is drawn from: any paper that has Dirty cards in this hero's pool. */
const CARDS_DIRTY_PAPER = (n: Night): string => poolOf(n).find((d) => d.dirty)?.paper ?? 'photo';
export function boonsFor(n: Pick<Night, 'seed' | 'run'>): Boon[] {
  const [all] = shuffle(seedRng(`${n.seed}/boon${n.run.loop}`), BOONS);
  return all.slice(0, guiltTier(n.run.guilt) >= 2 ? 2 : 3);
}

export type NightAction =
  | { t: 'walk'; lane: Lane; cab?: boolean }
  | { t: 'fight'; a: FightAction }
  | { t: 'fightItem'; id: 'bandage' | 'snub-nose' | 'coffee' | 'speed-loader' | 'smelling-salts' | 'handcuffs' | 'candle-stub' | 'sealed-envelope' | 'holy-water' | 'hush-money' | 'black-coffee' | 'pint-of-rye' | 'aspirin' | 'aspirin-bottle' | 'iodine' | 'deacons-envelope'; target?: number }
  | { t: 'endFight' }
  | { t: 'take'; i: number }
  /** On the reward screen, instead of a card: upgrade one card in the deck, or cut one out. */
  | { t: 'cut'; id: string }
  /** Take one of the three exhibits a boss left. */
  | { t: 'relicPick'; id: string }
  | { t: 'stop'; do: string; i?: number; uid?: number; id?: string; trade?: string }
  | { t: 'leave' }
  | { t: 'item'; id: string }
  | { t: 'wait' }
  | { t: 'keepDead'; uid: number | null }
  | { t: 'sharpenKept'; i: number }
  | { t: 'riddle'; which: Riddle; answer?: string }
  /** The office (Dec 19): the desk drawer's lock and its prints, the bench's print, the cat's deal (null walks away). */
  | { t: 'drawer'; answer: string }
  | { t: 'drawerTake'; i: number }
  | { t: 'bench'; i: number; ok: boolean }
  | { t: 'catDeal'; id: string | null }
  | { t: 'sideNote'; id?: string }
  | { t: 'dial'; number: string }
  | { t: 'callAnswer'; yes: boolean }
  | { t: 'carry'; id: string | null }
  /** A choice at a random event, with the cards it points at. */
  | { t: 'event'; i: number; uids?: number[] }
  | { t: 'boon'; pick: Boon; id?: string }
  /** A choice in a scene (Crane's confession, Shaw, the final call, the Deacon's drawer, the Confess card). */
  | { t: 'scene'; pick: string; uid?: number }
  /** The accusation on the case board: whose photo is in the WHO slot with all three clues tied to it. */
  | { t: 'accuse'; who: string }
  /** Ray's bedroom riddles, solved from the room (no time). */
  | { t: 'rayRiddle'; which: RayRiddle; answer?: string }
  /** Ray's call-box key: once a night, the desk tells him Kessler's next stop. */
  | { t: 'callbox' }
  /** Kessler's office mirror at high Guilt: his old self swaps one clean card in tonight's deck for a Dirty one (Dec 19). */
  | { t: 'mirror' }
  /** Nora's counting-room riddles, the envelope on the blotter, the stranger's trade. */
  | { t: 'noraRiddle'; which: NoraRiddle; answer?: string }
  | { t: 'blotter' }
  /** John's drunk-tank riddles, solved from the tank (no time). */
  | { t: 'johnRiddle'; which: JohnRiddle; answer?: string }
  /** Pruitt's attorney-room riddles, and the two envelopes (the Deacon's, the friend's), before the first step. */
  | { t: 'pruittRiddle'; which: PruittRiddle; answer?: string }
  | { t: 'envelope'; which: 'deacon' | 'friend' }
  | { t: 'dev'; do: 'clock' | 'cash' | 'heat' | 'dawn' | 'place' | 'nerve' | 'draw' | 'clues' | 'accused' | 'stage2' | 'guilt' | 'negative'; n?: number; kind?: StopKind };

export interface NightStep { state: Night; events: Event[]; error?: string }

// ---------- reading a night ----------

export const clockLabel = (clock: number): string => {
  const t = (22 * 60 + clock) % (24 * 60), h = Math.floor(t / 60), m = t % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
export const isLate = (n: Night): boolean => n.clock >= NIGHT.lateAt;
/** Which Guilt tier the run is in: 0 low, 1 middle, 2 high, 3 the worst. */
export const guiltTier = (guilt: number): 0 | 1 | 2 | 3 => (guilt >= NIGHT.worstGuilt ? 3 : guilt >= NIGHT.highGuilt ? 2 : guilt >= NIGHT.middleGuilt ? 1 : 0);
export const maxNerve = (n: Night): number => Math.min(FIGHT.maxNerveCap, n.settings.nerve + n.run.nerveBonus + (n.run.owed?.includes('room512') ? 1 : 0));
export const wounds = (n: Night): CardInst[] => n.deck.filter((c) => c.id === 'wound');
export const hot = (n: Night): boolean => !heat5For(n.run.hero) && n.heat >= NIGHT.hotPricesAt; // simplify #19: Heat no longer raises prices
/** The top of the Heat meter: 5 pips for Kessler (simplify #19), 10 before. */
export const heatMax = (n: Night): number => (heat5For(n.run.hero) ? HEAT5.max : NIGHT.heatMax);
/** A shop price: $2 more at Heat 7 or higher. */
export const price = (n: Night, base: number): number => Math.max(1, Math.floor((base + (hot(n) ? NIGHT.hotPriceExtra : 0) + ruleSum(n.run, 'prices') - (holds(n, 'pawn-ticket') && n.mode.m === 'stop' && n.mode.s.kind === 'pawn' ? RELIC_N.pawnOff : 0)) * (n.run.hero === 'nora' ? FIGHT.noraPrice : 1)));

// ---------- exhibits (data/relics.ts) ----------
/** Does he carry this exhibit tonight? */
export const holds = (n: Night, id: string): boolean => !!n.relics?.includes(id);
/** The exhibits he hasn't found yet. */
const relicsLeft = (n: Night, kind: RelicKind): string[] => relicPool(n.run.hero).filter((r) => r.kind === kind && !holds(n, r.id)).map((r) => r.id);
/** Hand him an exhibit: this one, or a random ordinary one he hasn't found (rolled from the night). Returns the id, or null
 *  when there is none to give (he has it already, or he has them all). */
export function giveRelic(n: Night, id?: string): string | null {
  if (!relicsFor(n.run.hero)) return null;
  const left = id === undefined ? relicsLeft(n, 'plain') : [];
  const got = id ?? (left.length ? left[int(n, 0, left.length - 1)]! : undefined);
  if (!got || !RELIC[got] || holds(n, got)) return null;
  (n.relics ??= []).push(got);
  if (got === 'wanted-poster') n.heat = Math.max(n.heat, heatFloor(n));
  say(n, 'good', `An exhibit: ${RELIC[got]!.name}. ${RELIC[got]!.text}${RELIC[got]!.catch ? ` ${RELIC[got]!.catch}` : ''}`);
  const curse = RELIC[got]!.curse;
  if (curse) addCard(n, curse);
  if (got === 'desk-bell') for (let i = 0; i < RELIC_N.bell; i++) giveRelic(n);
  if (got === 'suitcase') repack(n);
  if (got === 'street-lamp') lampRows(n);
  if (got === 'roll-of-bills') n.cash += RELIC_N.bills;
  return got;
}
/** Is there still an ordinary exhibit to find? */
export const relicsToFind = (n: Night): boolean => relicsFor(n.run.hero) && relicsLeft(n, 'plain').length > 0;
/** Take one away (a trade). True if he had it. */
export function takeRelic(n: Night, id: string): boolean {
  if (!holds(n, id)) return false;
  n.relics = n.relics!.filter((r) => r !== id);
  const curse = RELIC[id]?.curse, at = curse ? n.deck.findIndex((c) => c.id === curse) : -1; // its bad card goes with it
  if (at >= 0) n.deck.splice(at, 1);
  if (n.relicN) delete n.relicN[id];
  return true;
}
/** The suitcases: every starting card in the deck becomes a random card from the reward pool (no Dirty or silver ones). */
function repack(n: Night): void {
  const pool = poolOf(n).filter((d) => !d.dirty && d.paper !== 'silver' && d.paper !== 'starter');
  for (const c of n.deck) if (CARDS[c.id]?.paper === 'starter' && pool.length) { c.id = pool[int(n, 0, pool.length - 1)]!.id; delete c.up; }
  say(n, 'good', 'The suitcases: every card you start with is something else tonight.');
}
/** What the exhibits he already has do as a new night starts. */
function relicDusk(n: Night): void {
  if (holds(n, 'suitcase')) repack(n);
  for (const id of n.relics!) if (RELIC[id]?.curse) n.deck.push({ uid: n.nextUid++, id: RELIC[id]!.curse! });
  if (holds(n, 'roll-of-bills')) n.cash += RELIC_N.bills;
  if (n.run.safeCash) { n.cash += n.run.safeCash; say(n, 'good', `The little safe: $${n.run.safeCash} from last night.`); }
  if (holds(n, 'street-lamp')) lampRows(n);
}
function lampRows(n: Night): void { for (const row of n.map.rows.slice(n.row, n.row + RELIC_N.lampRows)) for (const s of row) s.up = true; }
/** What a street win's cash is multiplied by: nothing with the blackthorn, three on every third win with the raffle ticket. */
function streetTimes(n: Night): number {
  let times = 1;
  if (holds(n, 'raffle-ticket')) {
    const k = ((n.relicN ??= {})['raffle-ticket'] ?? 0) + 1;
    n.relicN['raffle-ticket'] = k % RELIC_N.raffle;
    if (k >= RELIC_N.raffle) { times = RELIC_N.raffleTimes; say(n, 'good', 'The raffle ticket comes up: this one pays triple.'); }
  }
  return holds(n, 'blackthorn') ? 0 : times;
}
/** The wanted poster keeps Heat from dropping under this. */
const heatFloor = (n: Night): number => (holds(n, 'wanted-poster') ? RELIC_N.posterHeat : 0);
/** A street fight won: every third one over the case, something falls out of their pockets. */
function relicDrop(n: Night): void {
  if (!relicsFor(n.run.hero)) return;
  n.run.relicWins = (n.run.relicWins ?? 0) + 1;
  if (n.run.relicWins % RELIC_N.dropEvery === 0) giveRelic(n);
}
/** A boss beaten for the first time in the case lays out three; ordinary ones fill in when the boss ones run short. */
function relicBoss(n: Night, boss: string): void {
  if (!relicsFor(n.run.hero) || n.run.relicBosses?.includes(boss)) return;
  (n.run.relicBosses ??= []).push(boss);
  let ids: string[];
  [ids, n.rng] = shuffle(n.rng, relicsLeft(n, 'boss'));
  // the other four: the first boss of the case always has the one that is theirs alone
  const own = n.run.relicBosses!.length === 1 ? ids.findIndex((id) => RELIC[id]!.only && n.run.hero !== undefined && n.run.hero !== 'kessler') : -1;
  if (own >= RELIC_N.bossChoice) ids.splice(int(n, 0, RELIC_N.bossChoice - 1), 0, ids.splice(own, 1)[0]!);
  if (ids.length < RELIC_N.bossChoice) { const [more, rng] = shuffle(n.rng, relicsLeft(n, 'plain')); n.rng = rng; ids.push(...more); }
  if (ids.length) n.relicPick = { boss, ids: ids.slice(0, RELIC_N.bossChoice) };
}

/** Is this suspect at this place right now? The stage of their schedule, or -1. */
export function suspectAt(n: Night, id: SuspectId, place: StopKind, clock = n.clock): number {
  const st = n.suspects[id];
  if (st.broken || (id === 'nobody' && n.craneSaved)) return -1;
  if (id !== 'nobody' && !unlocked(n.run, 'suspects')) return -1; // simplify part 5: Vivian, Whitcomb and the Deacon from loop 2
  const h = n.pruitt?.held; // Pruitt's subpoena: he stays put an hour longer
  if (h && h.id === id && h.place === place && clock >= SUSPECTS[id].schedule[h.stage]!.from && clock < h.until && h.stage >= st.minStage) return h.stage;
  return SUSPECTS[id].schedule.findIndex((s, i) => i >= st.minStage && s.place === place && clock >= s.from && clock < s.to);
}
export const whoIsAt = (n: Night, place: StopKind, clock = n.clock): SuspectId[] => SUSPECT_IDS.filter((id) => suspectAt(n, id, place, clock) >= 0);

/** Is Moreau at this place right now? */
export function moreauAt(n: Night, place: 'studio' | 'pub', clock = n.clock): number {
  if (n.moreau.broken) return -1;
  return MOREAU_SCHEDULE.findIndex((s, i) => i >= n.moreau.minStage && s.place === place && clock >= s.from && clock < s.to);
}

/** The ferry and the one-world pocket finds come in on loop 3 (Dec 13 trims). */
export const FERRY_FROM = 3, POCKETS_FROM = 3;
export interface WalkOption { lane: Lane; stop: Stop; crossed: number; minutes: number; rolls: number; cab: boolean; free: boolean }
/** Where you can walk from here, and what each walk costs. */
/** Dec 18 (the person: suspect places "dominate the map and there's nothing to do"): once tonight's sit-down is used
 *  (or a boss fought), each later stop of these kinds stays only NIGHT.thinKeep of the time; the rest turn into
 *  ordinary stops, face-up. Kessler only (the other heroes have no one-a-night cap). Seeded, so a night replays the same. */
export function thinPlaces(n: Night, kinds: StopKind[]): void {
  if (!bossPlaces(n.run.hero)) return;
  if (!laddered(n.run.hero)) kinds = kinds.filter((k) => k === 'gym'); // John and Pruitt have no one-a-night cap: only the Choirboy's gyms thin out
  const done = (n.thinned ??= []);
  for (const row of n.map.rows.slice(n.row)) for (const st of row) {
    if (!kinds.includes(st.kind) || st.lane === 'street') continue;
    const key = `${st.row}/${st.lane}`;
    if (done.includes(key)) continue;
    done.push(key);
    let rng = seedRng(`${n.seed}/thin${n.run.loop}/${key}`), keep: number;
    [keep, rng] = nextFloat(rng);
    if (keep < NIGHT.thinKeep) continue;
    let [k] = pickWeighted(rng, STOP_WEIGHTS);
    if (k === 'diner') k = 'pawn'; else if (k === 'booth') k = st.row % 2 ? 'chapel' : 'darkroom'; else if (k === 'evidence' && !unlocked(n.run, 'evidence')) k = 'pawn';
    st.kind = k; st.up = true;
  }
}

export function walkOptions(n: Night): WalkOption[] {
  if (n.row >= n.map.rows.length) return [];
  return lanesOf(n.map, n.row + 1).map((lane) => {
    const crossed = n.row === 0 || !n.lane ? 0 : lanesCrossed(n.map, n.row, n.lane, lane);
    const fire = activeRules(n.run).find((r) => r.laneCross && r.laneCross[0] === lane)?.laneCross?.[1] ?? 0; // tonight's fire on the docks
    let minutes = crossed > 0 ? crossed * (NIGHT.walkCross + (n.weather === 'rain' ? NIGHT.rainCross : 0) + ruleSum(n.run, 'cross')) + fire : NIGHT.walkLane;
    // Dec 18: the far column (Market street on a wide row) is an hour's walk from any other lane
    if (lane === 'market' && n.map.wide && n.lane !== 'market') minutes = Math.max(minutes, NIGHT.farMinutes);
    if (crossed > 0 && holds(n, 'compass')) minutes = Math.max(NIGHT.walkLane, minutes - RELIC_N.mapMinutes);
    if (holds(n, 'dead-mans-shoes')) minutes += RELIC_N.shoesMinutes;
    if (holds(n, 'toy-car') && n.row < RELIC_N.carWalks) minutes = 0;
    // the ferry is a loop 3 unlock (Dec 13): before that it doesn't run
    const free = crossed > 0 && n.run.loop >= FERRY_FROM && ((!!n.nora && n.keepsakes.includes('ferry-timetable') && !n.ferryUsed) // Nora's ferry timetable
      || (owes(n.run, 'ferry') && !n.owedUsed?.includes('ferry'))); // Gus's ferry, once a night
    if (n.rides) minutes = 0; // the police car (a random event)
    return { lane, stop: stopAt(n.map, n.row + 1, lane)!, crossed, minutes, rolls: crossed > 0 ? 2 : 1, cab: crossed > 0 && (n.items.includes('cab-fare') || n.items.includes('patrol-lift') || n.items.includes('taxi-fare')), free };
  });
}

/** Can this card be upgraded at this kind of stop? */
export function canUpgradeAt(c: CardInst, where: 'gym' | 'darkroom' | 'pawn'): boolean {
  const d = CARDS[c.id];
  if (!d || c.up || d.canUpgrade === false || d.type === 'wound' || d.type === 'doubt' || d.type === 'memory') return false;
  if (where === 'pawn') return !!d.dirty;
  if (d.dirty) return false; // Dirty cards upgrade only at the pawn shop
  const fits = (x: CardDef | undefined): boolean => !!x && (x.side === 'both' || (where === 'darkroom' ? x.side === 'street' || x.side === 'interrogation' : x.side === (where === 'gym' ? 'street' : 'interrogation')));
  return fits(d) || (!!d.twin && fits(CARDS[d.twin])); // Ray's cards: either side will do
}

/** Can this card take a darkroom finish? Not Dirty, not a memory, junk or a temp card, and one finish only. */
export function canFinish(c: CardInst): boolean {
  const d = CARDS[c.id];
  return !!d && !c.finish && !c.temp && !d.dirty && d.type !== 'wound' && d.type !== 'doubt' && d.type !== 'memory';
}
/** The other copy a Fuse would use up (the same card, no finish). */
export function fuseTwin(deck: CardInst[], c: CardInst): CardInst | undefined {
  return deck.find((x) => x !== c && x.id === c.id && canFinish(x));
}
/** Can the pawn shop copy this card? Anything you carry but junk, memories, Dirty cards and silver prints. */
export function canCopy(c: CardInst): boolean {
  const d = CARDS[c.id];
  return !!d && COPY_PRICE[d.paper] != null && !d.dirty && d.type !== 'wound' && d.type !== 'doubt' && d.type !== 'memory';
}
export const copyPrice = (n: Night, c: CardInst): number => price(n, COPY_PRICE[CARDS[c.id]!.paper] ?? 99);

// ---------- starting a night ----------

export function newNight(run: Run, seed: string, settings: NightSettings): Night {
  const [map, rng] = rollMap(seedRng(`${seed}/loop${run.loop}`));
  if (run.loop <= 1 && NIGHT.guidedFirstNight) guideFirstNight(map); // fight first, then an interrogation
  if (!laddered(run.hero) || run.loop < 2) noBeat(map); // Dec 19: Mickey Shaw walks his own beat from loop 2 (Kessler); before that it's the Choirboy's gym
  if (laddered(run.hero) && !FLASHBACK_LOOPS.includes(run.loop)) noFlashback(map); // Dec 18: Kessler's Flashbacks on loops 2, 4, 6 and 8 only
  else if (run.loop <= 2) earlyFlashback(map); // a Flashback within reach on the first two nights (round 3)
  mergeStops(map, mergedStopsFor(run.hero), unlocked(run, 'evidence')); // simplify #22, part 5
  if (EVENTS.on) placeEvents(map, seedRng(`${seed}/events${run.loop}`), EVENTS.share, EVENTS.fromRow); // Dec 23: all five
  const n: Night = {
    seed, rng, run: structuredClone(run), settings: { ...settings },
    weather: run.loop <= 1 || SIMPLE.noWeather ? 'clear' : pickWeighted(seedRng(`${seed}/weather${run.loop}`), WEATHER_ODDS)[0],
    clock: 0, heat: 0, cash: NIGHT.startCash,
    deck: [...startDeck(run).map((id) => ({ id, up: false })), ...(run.kept ?? []).map((id, k) => ({ id, up: !!run.keptUp?.[k] })), ...(run.drawer?.card ? [{ id: run.drawer.card, up: false }] : [])].map((c, i) => ({ uid: i + 1, id: c.id, ...(c.up ? { up: true } : {}) })), nextUid: startDeck(run).length + (run.kept?.length ?? 0) + (run.drawer?.card ? 1 : 0) + 1,
    keepsakes: keepsKeepsakes() && run.coat ? [...run.coat] : [startKeepsake(run), ...(run.oneKept ? [run.oneKept] : [])], items: [],
    ...(relicsFor(run.hero) && run.relics?.length ? { relics: [...run.relics] } : {}),
    map, row: 0, lane: null, path: [], mode: { m: 'map' }, fight: null, pending: null,
    moreau: { minStage: 0, warned: false, broken: false, gossip: false },
    suspects: { vivian: { minStage: 0, warned: false, broken: false }, whitcomb: { minStage: 0, warned: false, broken: false }, deacon: { minStage: 0, warned: false, broken: false }, nobody: { minStage: 0, warned: false, broken: false } },
    choirboyDown: false, drop: null, crane: false,
    flashbackTaken: false, coffee: 0, ferryUsed: false, ...(run.loop >= 2 && (run.hero ?? 'kessler') === 'kessler' ? { boon: { open: true } } : {}), // Ray, Nora and John have no voice on the phone
    ...(run.hero === 'ray' ? { ray: { word: 0, marks: [], met: false, hurt: [], clues: [] } } : {}),
    ...(run.hero === 'nora' ? { nora: { trail: [], hide: null, marks: [], sightings: run.nora?.rooms.includes('window') ? 1 : 0, met: false } } : {}),
    ...(run.hero === 'john' ? { john: { drink: JOHN.drinkStart, dryAt: 0, haze: 0, notes: [], wrong: 0, flaskFull: false } } : {}),
    ...(run.hero === 'pruitt' ? { pruitt: { witness: null, walked: false } } : {}),
    stats: { stops: 0, fightsWon: 0, fightsLost: 0, ambushes: 0, cashEarned: 0, cardsAdded: [], memoriesEarned: [], moreau: 'not met', suspects: { vivian: 'not met', whitcomb: 'not met', deacon: 'not met', nobody: 'not met' }, choirboy: false },
    log: [],
  };
  // A new game picks tonight's killer, from his own seed so the rest of the night rolls the same.
  if (!n.run.nobody) n.run.nobody = nextInt(seedRng(`${seed}/nobody`), 1, 5)[0];
  // A new game also picks its side cases, 1 to 5 of the pool, from their own seed.
  if (!n.run.side) {
    // Dec 13: every case is in the pool; a few come up as clippings on the desk each dawn (sideOffer).
    const [ids] = shuffle(seedRng(`${seed}/sides`), SIDE_CASES.filter((c) => !c.hidden).map((c) => c.id));
    n.run.side = { ids, at: 0, stage: 'note', loop: run.loop };
  }
  // The evidence shuffle (Dec 13): who holds which clue, and the words of each, picked once a game.
  if (!n.run.clues) {
    let r = seedRng(`${seed}/clues`), v: number;
    [v, r] = nextInt(r, 0, CLUE_SETUPS.length - 1);
    const text = { motive: 0, means: 0, opp: 0 } as Record<ClueType, number>;
    for (const t of ['motive', 'means', 'opp'] as ClueType[]) [text[t], r] = nextInt(r, 0, 1);
    n.run.clues = REPLAY.clueShuffle ? { set: v, text } : { set: 0, text: { motive: 0, means: 0, opp: 0 } };
  }
  // The killer's walk home after the pier (Kessler's case): two stops, in order, from 3:45.
  if ((run.hero ?? 'kessler') === 'kessler' && unlocked(run, 'tail')) { // simplify part 5: the tail from loop 3
    const tailKinds = mergedStopsFor(run.hero) ? [...new Set(TAIL_KINDS.map((k) => (k === 'diner' ? 'pawn' : k)).filter((k) => k !== 'booth'))] : TAIL_KINDS;
    const [kinds] = shuffle(seedRng(`${seed}/tail${run.loop}`), tailKinds);
    n.tail = { route: [kinds[0]!, kinds[1]!], state: 'none' };
  }
  // The black cat (Dec 17): Kessler's guide sits on one stop's step every night and says so on the map (its tip).
  // The other heroes see a black cat on a step too, and that is all it is for them.
  // (Before Dec 17: a silent stray that led to a stash after three loops; simplify #43 had cut it.)
  if (catTalks(run) || catSits(run) || (!SIMPLE.noCat && (n.run.cat?.steps ?? 0) < CAT_STEPS)) {
    const spots = n.map.rows.slice(2, -2).flat().filter((s) => !s.reserved && !(CAT.on ? ['flashback', 'waterfront', 'precinct', 'event'] : ['fight', 'flashback', 'waterfront']).includes(s.kind));
    if (spots.length) {
      const spot = spots[nextInt(seedRng(`${seed}/cat${run.loop}`), 0, spots.length - 1)[0]]!;
      spot.cat = true;
      if (catTalks(run)) { n.catTip = (CAT_TIP[spot.kind] ?? CAT_TIP.any).replace('[stop]', STOP_NAME[spot.kind].toLowerCase()); (n.catSay ??= []).push(n.catTip); }
    }
  }
  if (n.run.carry && n.run.unlocked?.includes(n.run.carry) && !n.keepsakes.includes(n.run.carry) && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(n.run.carry); // carried from the office shelf
  if (!SIMPLE.matchToShelf && matchSetDone(n.run, 'bars')) n.cash += 5;
  if (!SIMPLE.matchToShelf && matchSetDone(n.run, 'allnight')) n.items.push('bandage'); // the all-nighters (coffee was cut Dec 13)
  // The rule ladder and tonight's card (Dec 13): a card is drawn from loop 5, never last night's.
  if (n.run.loop >= TONIGHT_FROM) {
    const pool = TONIGHT.filter((r) => r.id !== run.tonight);
    n.run.tonight = pool[nextInt(seedRng(`${seed}/tonight${run.loop}`), 0, pool.length - 1)[0]]!.id;
    // From loop 8 (EVERYTHING AT ONCE): a second card, never the first one or last night's second.
    if (n.run.loop >= TWO_TONIGHT_FROM) {
      const pool2 = TONIGHT.filter((r) => r.id !== n.run.tonight && r.id !== run.tonight2);
      n.run.tonight2 = pool2[nextInt(seedRng(`${seed}/tonight2${run.loop}`), 0, pool2.length - 1)[0]]!.id;
    } else delete n.run.tonight2;
  } else { delete n.run.tonight; delete n.run.tonight2; }
  for (const r of activeRules(n.run)) {
    if (r.startHeat) n.heat = Math.max(n.heat, heatStep(r.startHeat, heat5For(run.hero)));
    if (r.cash) n.cash = Math.max(0, n.cash + r.cash);
    if (r.fog) n.weather = 'fog';
  }
  // Favors owed by closed side cases (December 11, 2026): every night, for the rest of the game.
  if (owes(run, 'letters')) { n.cash += OWED_CASH; n.stats.cashEarned += OWED_CASH; }
  // Fog: the regular places (hotel, Courier, jazz club, chapel, studio, pub, pier) start face-down past the first row.
  if (n.weather === 'fog') for (const row of n.map.rows.slice(1)) for (const s of row) s.up = false;
  for (const s of n.map.rows[0]!) s.up = true; // you start next to the first row
  if (owes(run, 'camera')) for (const row of n.map.rows.slice(0, OWED_ROWS)) for (const s of row) s.up = true; // Hirsch's early prints
  if (solved(run, 'crossword')) for (const row of n.map.rows.slice(0, NIGHT.streetMapRows)) for (const s of row) s.up = true; // the office's street map
  // Ray's cadet notebook (the class photo): Kessler's stops in the first rows show face-up every night.
  if (run.ray?.rooms.includes('photo')) for (const row of n.map.rows.slice(0, NIGHT.streetMapRows)) for (const s of row) if (rayRoute(n).some((r) => r.kind === s.kind)) s.up = true;
  if (n.nora) deweysNight(n);
  if (n.john) johnsNight(n);
  if (n.pruitt) pruittsNight(n);
  // The cat's door (Dec 19): from loop 5, about one night in five, two of its deals wait behind a crack by the door.
  if (lifeOn(run, 'catDoor') && CAT.on && nextFloat(seedRng(`${seed}/catdoor${run.loop}`))[0] < LIFE.catDoorOdds) {
    n.catDoor = 'open'; n.catDeals = shuffle(seedRng(`${seed}/catdeals${run.loop}`), CAT_DEALS.map((d) => d.id))[0].slice(0, 2);
  }
  if (n.relics) relicDusk(n);
  n.heat = Math.max(n.heat, heatFloor(n)); // the wanted poster
  say(n, 'head', `Loop ${run.loop}. Seed ${seed}.`);
  say(n, 'roll', `Tonight's map: ${map.split[0] < 0 ? 'three lanes all night; ' : `the Market splits off on rows ${map.split[0]} to ${map.split[1]}; the swing bridge is rows ${map.bridge[0]} and ${map.bridge[1]}; `}` +
    `chokepoints on rows ${map.chokes.join(', ')} (the Flashback is on row ${map.flashback}); the studio on rows ${map.studio.join(', ')}; the pub on rows ${map.pub.join(', ')}; the hotel bar on ${map.places.hotel.join(', ')}; the Courier on ${map.places.courier.join(', ')}; the jazz club on ${map.places.jazz.join(', ')}; the chapel on ${map.places.chapel.join(', ')}.`);
  return n;
}

/** Dawn: the next loop's night. What stays is in the run; everything else starts over. */
export function nextNight(n: Night, seed: string): Night {
  if (n.ending) throw new Error('The case is over');
  const run = { ...n.run, loop: n.run.loop + 1 };
  // The room remembers (Dec 19): the night just over leaves one mark in the office.
  if (lifeOn(run, 'remembers')) {
    const mark: Mark = n.lostTo ? { loop: n.run.loop, k: 'pin', what: n.lostTo } : n.ashCard ? { loop: n.run.loop, k: 'ash', what: n.ashCard } : { loop: n.run.loop, k: 'bottle' };
    run.marks = [...(n.run.marks ?? []), mark].slice(-LIFE.marksMax);
  }
  if (n.relicPick) { n = structuredClone(n); giveRelic(n, n.relicPick!.ids[0]); } // six o'clock came before he could choose: the first one is in his pocket
  run.relics = [...(n.relics ?? [])]; // exhibits stay for the whole case (the person, Dec 22)
  if (n.relics?.includes('little-safe')) run.safeCash = Math.min(RELIC_N.safe, n.cash); else delete run.safeCash;
  if (!run.relics.length) delete run.relics;
  delete run.oneKept;
  if (keepsKeepsakes()) run.coat = [...n.keepsakes]; // what he has at 6:00 is in his coat at 10:00 (a traded-away lighter stays gone)
  // Shaw remembers: tonight's most-played card becomes one of his moves (one a night, stacking).
  const best = mostPlayed(n);
  if (best) run.shawMoves = [...(n.run.shawMoves ?? []), best].slice(-NIGHT.shawMemories);
  if (n.crane && !n.craneSaved) run.craneDied = true; else delete run.craneDied;
  if (run.john && n.john) run.john = johnRunAfter(n);
  if (run.nora && run.nora.undertow >= UNDERTOW.under) {
    // Past 60, at dawn, the bay keeps one card from her deck for good.
    const nr = run.nora = structuredClone(run.nora);
    const left = startDeck(run);
    if (left.length > UNDERTOW.keptFloor) {
      const [i] = nextInt(seedRng(`${seed}/bay${run.loop}`), 0, left.length - 1);
      nr.kept.push(left[i]!);
    }
  }
  return newNight(run, seed, n.settings);
}

// ---------- leads (Dec 13, 2026) ----------
/** Moreau and Whitcomb only half break the first time: a lead tonight, the clue on a later night. True when this break gives the clue. */
export function secondBreak(n: Night, who: string): boolean {
  if (clueOf(n.run, who) !== 'means') return true; // only the Means holder needs a second break (Dec 13 pacing; the shuffle picks who)
  const leads = (n.run.leads ??= {});
  if (leads[who] !== undefined && leads[who]! + NIGHT.leadGap <= n.run.loop) return true;
  if (leads[who] === undefined) leads[who] = n.run.loop;
  return false;
}

// ---------- the evidence shuffle, the killer's walk, the keepers (Dec 13, 2026; data/replay.ts) ----------
/** Who holds motive, means and opportunity this game. */
export const holders = (run: Run): Record<ClueType, Holder> => CLUE_SETUPS[run.clues?.set ?? 0] ?? CLUE_SETUPS[0]!;
export const clueOf = (run: Run, who: string): ClueType | null => (['motive', 'means', 'opp'] as ClueType[]).find((t) => holders(run)[t] === who) ?? null;
function giveClue(n: Night, t: ClueType, words: string): void {
  const mem = CLUE_MEM[t];
  n.run.memories.push(mem); n.stats.memoriesEarned.push(mem);
  say(n, 'good', `${words} The ${CLUE_NAME[t]} clue is yours to keep: ${CARDS[mem]?.name ?? mem}.`);
}
/** A clue holder breaks: Motive comes out the first time; Means and Opportunity only on a later break (a lead first). */
function breakClue(n: Night, who: Holder): void {
  const t = clueOf(n.run, who);
  if (!t || n.run.memories.includes(CLUE_MEM[t])) return;
  const words = `${HOLDER_NAME[who]}: ${CLUE_TEXT[who][t]![n.run.clues?.text[t] ?? 0]}`;
  if (t === 'motive') giveClue(n, t, `${HOLDER_NAME[who]} breaks. ${words}`);
  else if (secondBreak(n, who)) giveClue(n, t, `${HOLDER_NAME[who]} breaks again, and this time all the way. ${words}`);
  else say(n, 'good', LEAD_TEXT[who]);
}
/** The loop 3 twist on offer at this counter, if any (once a night each). */
export function twistHere(n: Night, s: StopState): Twist | null {
  const tw = TWIST[s.kind];
  if (SIMPLE.fuseOnly && tw?.do === 'roll') return null; // simplify #24: the darkroom's loop 3 news is Fuse now
  if (tw?.do === 'shelf') return null; // Dec 18 (the person): the evidence room's back shelf is gone
  if (!tw || n.run.loop < REPLAY.twistLoop || s.twisted || n.twists?.includes(s.kind)) return null;
  if ((tw.do === 'waitress' || tw.do === 'regular') && (n.run.hero ?? 'kessler') !== 'kessler') return null; // their nights have no clue board
  return tw;
}
function stopTwist(n: Night, s: StopState): string | Event[] {
  const tw = twistHere(n, s);
  if (!tw) return 'Nothing new here tonight';
  if (n.cash < tw.cost) return 'Not enough cash';
  n.cash -= tw.cost; n.clock += tw.minutes;
  s.twisted = true; (n.twists ??= []).push(s.kind);
  (n.run.stopMemo ??= {})[s.kind] = 'twist';
  if (tw.cash) { n.cash += tw.cash; n.stats.cashEarned += tw.cash; }
  if (tw.guilt) n.run.guilt += tw.guilt;
  if (tw.heat) addHeat(n, tw.heat, tw.label.toLowerCase());
  let more = '';
  if (tw.do === 'hot') { const [o] = rollCards(n, [['photo', 1]], [() => true], 'Hot goods'); if (o) { addCard(n, o.id); more = ` ${CARDS[o.id]!.name}, into the deck.`; } }
  if (tw.do === 'waitress' && n.tail) { n.tail.known = true; more = ` First the ${STOP_NAME[n.tail.route[0]].toLowerCase()}, then the ${STOP_NAME[n.tail.route[1]].toLowerCase()}. From a quarter to four until five.`; }
  if (tw.do === 'roll') flip(n, NIGHT.lateEditionRows, 'A stranger\u2019s roll');
  if (tw.do === 'shelf') { const o = s.cards.find((x) => !x.sold); if (o) { o.sold = true; addCard(n, o.id); more = ` ${CARDS[o.id]!.name}.`; } }
  let text = tw.done + more;
  if (tw.do === 'regular') {
    const h = holders(n.run), t = (['motive', 'means', 'opp'] as ClueType[]).find((x) => !n.run.memories.includes(CLUE_MEM[x]));
    if (t) text = `"${HOLDER_NAME[h[t]]}," he says into his coffee. "${HOLDER_NAME[h[t]]} knows the ${CLUE_NAME[t].toLowerCase()}. Nobody else does." He won\u2019t say how he knows.`;
    else { addHeat(n, -1, 'The regular'); text = '"You know everything I know." He buys your coffee instead, and the street forgets you a little.'; }
  }
  s.note = text;
  say(n, 'stop', `${tw.label}: ${text}`);
  dawnCheck(n);
  return [];
}
/** Loop 5 on: the keeper remembers the last thing you did here, says so, and does you a turn (once a night). */
function rememberYou(n: Night, s: StopState): void {
  const lines = REMEMBER[s.kind], memo = n.run.stopMemo?.[s.kind];
  if (SIMPLE.noKeeperMemo || n.run.loop < REPLAY.rememberLoop || !lines || !memo || n.remembered?.includes(s.kind)) return;
  const [line, perk] = lines[memo] ?? lines._!;
  (n.remembered ??= []).push(s.kind); (n.run.once ??= {}).remembered = true;
  if (perk === 'free') s.paid = true;
  if (perk === 'cash') { n.cash += 5; n.stats.cashEarned += 5; }
  if (perk === 'cool') addHeat(n, -1, 'A regular');
  if (perk === 'hot') addHeat(n, 1, 'Somebody remembers you');
  if (perk === 'rows') flip(n, 3, 'Your name on the can');
  if (perk === 'tail' && n.tail) n.tail.known = true;
  s.remember = `${line} ${PERK_LINE[perk]}`.trim();
  say(n, 'stop', s.remember);
}
/** 3:45 to 5:00: is the man from the pier passing this stop right now? */
function tailCheck(n: Night, s: StopState): void {
  const t = n.tail;
  if (!t || t.state === 'done' || !n.crane || n.craneSaved || n.suspects.nobody.broken || n.clock < REPLAY.tailFrom || n.clock >= REPLAY.tailTo) return;
  const leg = n.clock < REPLAY.tailSplit ? 0 : 1;
  if (t.state === 'far' && stopIs(s.kind, t.route[1], n.run.hero)) s.tail = 'near';
  else if (t.state === 'none' && stopIs(s.kind, t.route[leg]!, n.run.hero)) s.tail = 'seen';
  if (s.tail) say(n, 'stop', s.tail === 'near' ? TAIL_TEXT.farNext : TAIL_TEXT.seen);
}
function stopTail(n: Night, s: StopState, how: string | undefined): string | Event[] {
  const t = n.tail;
  if (!t || !s.tail) return 'Nobody to follow';
  if (how === 'far') {
    if (s.tail !== 'seen' || n.clock >= REPLAY.tailSplit) return 'Too late to hang back';
    t.state = 'far'; t.known = true; delete s.tail;
    s.note = `${TAIL_TEXT.hangBack} ${STOP_NAME[t.route[1]].toLowerCase()}.`;
    say(n, 'stop', s.note);
    return [];
  }
  const odds = s.tail === 'near' ? REPLAY.tailFar : REPLAY.tailClose;
  t.state = 'done'; delete s.tail;
  n.clock += REPLAY.tailMinutes;
  const [amb, roll, rng] = rollChance(n.rng, odds);
  n.rng = rng;
  say(n, 'roll', `Tailing him: ${Math.round(odds * 100)}% he has friends waiting. Roll ${roll.toFixed(3)}: ${amb ? 'he does' : 'he doesn\u2019t'}.`);
  if (dawnCheck(n)) return [];
  if (amb) { say(n, 'bad', TAIL_TEXT.ambush); n.stats.ambushes++; return begin(n, streetCrew(n, n.lane ?? 'street'), 'street'); }
  (n.run.once ??= {}).tailed = true;
  const h = holders(n.run).opp;
  if (n.run.memories.includes(CLUE_MEM.opp)) { n.cash += REPLAY.tailCash; n.stats.cashEarned += REPLAY.tailCash; say(n, 'good', `${TAIL_TEXT.have} +$${REPLAY.tailCash}.`); }
  else if (secondBreak(n, h)) giveClue(n, 'opp', TAIL_TEXT.got);
  else say(n, 'good', TAIL_LEAD);
  n.mode = { m: 'map' };
  return [];
}

/** Achievement stamps (cosmetic, kept across games by the app): the ones this night has earned so far. */
export function stampsNow(n: Night): string[] {
  const r = n.run, got: string[] = [];
  if ((['motive', 'means', 'opp'] as ClueType[]).every((t) => r.memories.includes(CLUE_MEM[t]))) got.push('three');
  if (r.accused === 'him' && r.loop <= 4) got.push('early');
  if (n.craneSaved) got.push('crane');
  if (r.once?.tailed) got.push('tail');
  if (n.coyleDown) got.push('coyle');
  if (n.shawDown) got.push('shaw');
  if ((r.side?.closed?.length ?? 0) >= 3) got.push('side3');
  if (r.once?.remembered) got.push('regular');
  if (n.mode.m === 'over' && !n.ending && n.heat === 0) got.push('cold');
  if (n.ending && r.guilt < NIGHT.middleGuilt) got.push('clean');
  return got;
}

// ---------- small helpers that change the night ----------

function say(n: Night, kind: NightLine['kind'], text: string): void { n.log.push({ clock: n.clock, kind, text }); }

// ---------- the black cat (Dec 17; data/cat.ts) ----------
/** Kessler's talking cat. */
export const catTalks = (run: Run): boolean => CAT.on && (run.hero ?? 'kessler') === 'kessler';
/** The other heroes: a black cat on a step, nothing more. */
export const catSits = (run: Run): boolean => CAT.on && (run.hero ?? 'kessler') !== 'kessler';
/** The cat talks: into the night's notebook, and onto the screen (catSay, shown by ui/tutor.ts). */
function catLine(n: Night, text: string): void { say(n, 'stop', `The cat: “${text}”`); (n.catSay ??= []).push(text); }
/** Kessler walks onto a stop: the cat's own stop pays him (and costs a little Guilt), the chapel it won't enter. */
function catArrive(n: Night, kind: StopKind, here: boolean): void {
  const cat = (n.run.cat ??= { steps: 0, loop: 0 });
  if (kind === 'chapel' && !n.catChapel) { n.catChapel = true; say(n, 'stop', CAT_CHAPEL); (n.catSay ??= []).push(CAT_CHAPEL); }
  if (!here || cat.loop >= n.run.loop) return;
  cat.loop = n.run.loop; cat.steps++;
  if (!cat.matched) { cat.matched = true; say(n, 'stop', CAT_MATCH); (n.catSay ??= []).push(CAT_MATCH); }
  if (!cat.stash && n.run.loop >= CAT.stashLoop) {
    cat.stash = true;
    n.cash += CAT.stash; n.stats.cashEarned += CAT.stash;
    const miss = (['vivian', 'whitcomb', 'deacon'] as const).find((id) => !n.run.sightings.some((x) => x.startsWith(`${id}@`)));
    if (miss) { const p = SUSPECTS[miss].schedule[0]!.place; n.run.sightings.push(`${miss}@${p}`); }
    catLine(n, CAT_STASH_LINE);
    say(n, 'good', `$${CAT.stash} in a tobacco tin behind a loose brick${miss ? `, and a torn page of somebody's diary with ${SUSPECTS[miss].name}'s hours on it` : ''}.`);
    return;
  }
  n.cash += CAT.gift; n.stats.cashEarned += CAT.gift;
  n.run.guilt += CAT.followGuilt; // never shown
  catLine(n, CAT_FOLLOW[(cat.steps - 1) % CAT_FOLLOW.length]!);
}
function int(n: Night, a: number, b: number): number { const [v, r] = nextInt(n.rng, a, b); n.rng = r; return v; }
function addHeat(n: Night, d: number, why: string): void {
  const before = n.heat;
  // Ray at high Loyalty: patrols are called off, and a little less sticks to him (DRAFT: 1 less on gains of 2 or more).
  if (isRay(n) && d >= 2 && rayTier(n) === 2) d -= 1;
  const h5 = heat5For(n.run.hero);
  d = heatStep(d, h5); // simplify #19: the 0-5 meter moves half as far
  if (d > 0 && ((h5 && laddered(n.run.hero) && n.run.loop <= 1) || !opened(n.run, 'second'))) return; // and nothing raises it on loop 1
  if (d > 0 && holds(n, 'perfume') && !n.perfumeUsed) { n.perfumeUsed = true; say(n, 'good', `${why}: Heat would rise, but all anyone remembers is the perfume.`); return; }
  if (d > 0 && n.boon?.quiet) { n.boon.quiet--; say(n, 'good', `${why}: Heat would rise, but you are lying low.`); return; } // the Lie low deal
  n.heat = Math.max(heatFloor(n), Math.min(heatMax(n), n.heat + d));
  if (n.heat !== before) say(n, d > 0 ? 'bad' : 'good', `${why}: Heat ${d > 0 ? '+' : ''}${n.heat - before} (now ${n.heat}).`);
}
function addCard(n: Night, id: string, up = false): void {
  n.deck.push({ uid: n.nextUid++, id, ...(up ? { up: true } : {}) });
  n.stats.cardsAdded.push(id);
}
function flip(n: Night, rows: number, why: string): void {
  let count = 0;
  for (let r = n.row + 1; r <= n.row + rows; r++) for (const s of n.map.rows[r - 1] ?? []) if (!s.up) { s.up = true; count++; }
  say(n, 'good', `${why}: ${count} face-down pin${count === 1 ? '' : 's'} in the next ${rows} rows turned over.`);
}
function dawnCheck(n: Night): boolean {
  if (n.clock < NIGHT.minutes) return false;
  n.clock = NIGHT.minutes;
  n.mode = { m: 'over' };
  n.fight = null;
  n.pending = null;
  say(n, 'head', "Six o'clock. The night is over.");
  // The last loop ends with nothing settled: Too many loops, or Erased at the worst Guilt.
  if (n.ray && !n.ray.met && n.run.ray && !n.run.ray.lastF2F && opened(n.run, 'chase')) n.run.ray.lastF2F = 'missed';
  if (n.nora && n.run.nora && !n.ending) {
    const nr = n.run.nora;
    if (n.nora.hide && !n.nora.met) nr.lastDewey = n.nora.marks.includes('waterfront') || n.path.some(([r, l]) => stopAt(n.map, r, l)?.kind === 'waterfront') ? 'ferry' : n.nora.dirt ? 'dirt' : noraTier(n) === 0 ? 'shallow' : nr.lastDewey;
  }
  if (n.john && n.john.lastNote && !n.ending) endWith(n, 'the-last-note');
  if (!n.ending && n.run.loop >= NIGHT.loopLimit) endWith(n, isPruitt(n) ? 'pruitt-too-many-loops' : isJohn(n) ? 'john-too-many-loops' : isRay(n) ? 'ray-too-many-loops' : isNora(n) ? (n.run.nora?.cornered ? 'nora-too-many-loops' : 'strangers-grave') : n.run.guilt >= NIGHT.worstGuilt ? 'erased' : 'too-many-loops');
  return true;
}

/** The case ends here: the night is over, and so is the run. */
function endWith(n: Night, id: EndingId): void {
  n.ending = id;
  n.mode = { m: 'over' };
  n.fight = null;
  n.pending = null;
  say(n, 'head', `The end: ${id.replace(/-/g, ' ')}.`);
}

// ---------- card offers ----------

const sideOk = (d: CardDef, side: FightKind | null, deep = 0): boolean => !side || d.side === side || d.side === 'both' || (!!d.twin && !deep && sideOk(CARDS[d.twin]!, side, 1)); // John's faces are twins both ways
/** The reward pool of whoever is playing. */
// The combo cards (return to hand and friends) are in every hero's pool; Kessler's REWARD_POOL already holds them.
const poolOf = (n: Night): readonly CardDef[] => [...(opened(n.run, 'chase') ? poolOf0(n) : poolOf0(n).filter((d) => !laterCard(n.run, d))), ...(SIMPLE.noStances ? STANCE_CARDS : [])]; // simplify #14: the how-you-sit cards
const poolOf0 = (n: Night): readonly CardDef[] => (isRay(n) ? [...RAY_REWARDS, ...COMBO_CARDS] : isNora(n) ? [...NORA_REWARDS, ...COMBO_CARDS] : isJohn(n) ? [...JOHN_REWARDS, ...COMBO_CARDS] : isPruitt(n) ? [...PRUITT_REWARDS, ...COMBO_CARDS] : REWARD_POOL);
const silverOf = (n: Night): readonly CardDef[] => poolOf(n).filter((d) => d.paper === 'silver');
/** A mini boss's print: silver the first time he goes down this run, a photo card after that (Dec 18: silver rarer). */
function bossPrint(n: Night, who: 'coyle' | 'choirboy'): Offer {
  const paid = (n.run.silverPaid ??= []);
  const first = !paid.includes(who);
  if (first) paid.push(who);
  const pool = first ? silverOf(n) : poolOf(n).filter((d) => d.paper === 'photo');
  return { id: pool[int(n, 0, pool.length - 1)]!.id };
}
/** Dec 19: what the fight in negative pays: three different silver cards to pick from. */
function negativePrints(n: Night): Offer[] {
  const pool = [...silverOf(n)], out: Offer[] = [];
  while (out.length < 3 && pool.length) out.push({ id: pool.splice(int(n, 0, pool.length - 1), 1)[0]!.id });
  return out;
}
/** What the mini boss had on him, by the card's paper. */
const printWhy = (who: string, cards: readonly Offer[] | undefined): string => `${who} had a ${CARDS[cards?.[0]?.id ?? '']?.paper === 'silver' ? 'silver' : 'photo'} card on him.`;
/** The items sold to whoever is playing (Kessler's, Ray's or Nora's). */
/** A stop's name after tonight's merges: the diner is the pawn shop and the quiet booth the phone booth where they are folded in. */
export const folded = (n: { run: Run }, kind: StopKind): StopKind => (mergedStopsFor(n.run.hero) ? MERGED_K[kind] ?? kind : kind);
/** Where an item is sold tonight. */
export const itemAt = (n: { run: Run }, it: ItemDef): StopKind => folded(n, it.at);
export const heroItems = (n: { run: Run }): readonly ItemDef[] => (n.run.hero === 'ray' ? RAY_ITEMS : n.run.hero === 'nora' ? NORA_ITEMS : n.run.hero === 'john' ? JOHN_ITEMS : n.run.hero === 'pruitt' ? PRUITT_ITEMS : ITEMS);

/** Roll `count` different cards. `rules[i]` narrows slot i; paper comes from the odds table. */
function rollCards(n: Night, odds: readonly (readonly [string, number])[], rules: ((d: CardDef) => boolean)[], why: string): Offer[] {
  const out: Offer[] = [];
  for (const rule of rules) {
    let pick: CardDef | undefined;
    for (let tries = 0; tries < 30 && !pick; tries++) {
      const [paper, r1] = pickWeighted(n.rng, odds);
      n.rng = r1;
      const pool = poolOf(n).filter((d) => d.paper === paper && rule(d) && !out.some((o) => o.id === d.id));
      if (!pool.length) continue; // nothing left on that paper: roll the paper again
      pick = pool[int(n, 0, pool.length - 1)];
    }
    pick ??= poolOf(n).find((d) => rule(d) && !out.some((o) => o.id === d.id)) ?? poolOf(n).find((d) => !out.some((o) => o.id === d.id))!;
    out.push({ id: pick.id });
  }
  say(n, 'roll', `${why}: ${out.map((o) => CARDS[o.id]!.name).join(', ')}.`);
  return out;
}
/** A fight's reward: 2 cards from the fight's side, the rest from anywhere. */
function rewardCards(n: Night, side: FightKind): Offer[] {
  const count = (n.keepsakes.includes('silver-dollar') ? 4 : 3) - (holds(n, 'gas-mask') ? RELIC_N.maskCards : 0);
  const rules = Array.from({ length: count }, (_x, i) => (d: CardDef) => sideOk(d, i < 2 ? side : null));
  const out = rollCards(n, PAPER_ODDS[side], rules, 'Reward offered');
  // The card from a dead night takes the last place in the night's first reward, on its plain side.
  const dead = n.run.deadCard;
  if (dead && CARDS[dead]) {
    delete n.run.deadCard;
    if (!out.some((o) => o.id === dead)) out[out.length - 1] = { id: dead, dead: true };
    else out.find((o) => o.id === dead)!.dead = true;
    say(n, 'roll', `A card from a dead night comes round again: ${CARDS[dead]!.name}.`);
  }
  return out;
}
/** Which cards can come back from a dead night: real cards, not junk or memories. */
export function canKeepDead(c: CardInst): boolean {
  const d = CARDS[c.id];
  return !!d && !c.temp && d.type !== 'wound' && d.type !== 'doubt' && d.type !== 'memory';
}

// ---------- fights ----------

/** Dec 22: does this hero's once-a-run fight come now? A chance from loop NIGHT.surpriseFrom, sure from NIGHT.surpriseSure. */
function surpriseNow(n: Night, name: string): boolean {
  if (!SIMPLE.surprise || n.run.surpriseDone || n.run.loop < NIGHT.surpriseFrom) return false;
  const [hit, roll, rng] = rollChance(n.rng, NIGHT.surpriseOdds); n.rng = rng;
  say(n, 'roll', `${name}: ${NIGHT.surpriseOdds * 100}%. Roll ${roll.toFixed(3)}: ${hit ? 'yes' : 'no'}.`);
  if (!hit && n.run.loop < NIGHT.surpriseSure) return false;
  n.run.surpriseDone = true;
  return true;
}
/** John's lost night: he wakes at 1:00, rows further on, with cards he didn't pick and a man who is hurt and very angry. */
function lostNight(n: Night): Event[] {
  const jn = n.john!, row = Math.min(n.map.rows.length - 1, NIGHT.lostNightRow), here = n.map.rows[row - 1] ?? [];
  const s = here[int(n, 0, here.length - 1)];
  n.clock = Math.max(n.clock, NIGHT.lostNightTo); jn.dryAt = n.clock; jn.drink = NIGHT.lostNightDrink;
  if (s) { n.row = row; n.lane = s.lane; n.path.push([row, s.lane]); for (const x of here) x.up = true; }
  const got = rollCards(n, PAPER_ODDS.street, Array.from({ length: NIGHT.lostNightCards }, (_x, i) => (d: CardDef) => sideOk(d, i < 2 ? 'street' : null)), 'The lost night');
  for (const c of got) n.deck.push({ uid: n.nextUid++, id: c.id });
  say(n, 'bad', `One o’clock. Three hours I can’t account for. Cards in my pocket I don’t remember picking up: ${got.map((c) => CARDS[c.id]!.name).join(', ')}. And a man with blood on his collar who says I started it.`);
  return begin(n, 'hired-muscle', 'street', -1, 'lostNight');
}
function begin(n: Night, encounter: string, src: FightSource, stage = -1, special?: FightSetup['special']): Event[] {
  // Dec 22: once a run, an ordinary corner turns into the hero's own fight. Ray: his father is waiting with two sticks.
  const plain = src === 'street' && ENCOUNTERS[encounter]!.kind === 'street' && !ENCOUNTERS[encounter]!.boss && !ENCOUNTERS[encounter]!.type && ENCOUNTERS[encounter]!.enemies.length === 1 && !encounter.startsWith('shaw');
  if (n.ray && plain && surpriseNow(n, 'His father\u2019s lesson')) { encounter = 'fathers-lesson'; special = 'lesson'; }
  else if (n.nora && plain && surpriseNow(n, 'High tide')) special = 'highTide';
  const moreau = src === 'moreau';
  const suspect = moreau || isSuspect(src);
  const warned = moreau ? n.moreau.warned : isSuspect(src) ? n.suspects[src].warned : false;
  // Word spreads: someone else was warned tonight.
  const wordSpread = !SIMPLE.noWarnSpread && suspect && ((!moreau && n.moreau.warned) || SUSPECT_IDS.some((id) => id !== src && n.suspects[id].warned));
  // Only this suspect's own lie memories join.
  const lies = new Set(suspect ? ENEMIES[ENCOUNTERS[encounter]!.enemies[0]!]!.moves.flatMap((m) => (m.lie ? [m.lie.id] : [])) : []);
  let firstTurnNerve = 0;
  if (n.coffee > 0) { firstTurnNerve++; n.coffee--; }
  if (!SIMPLE.matchToShelf && matchSetDone(n.run, 'rackets') && !n.racketsUsed) { firstTurnNerve++; n.racketsUsed = true; }
  if (owes(n.run, 'stock')) firstTurnNerve++; // Mac's first round
  if (owes(n.run, 'shakedown') && ENCOUNTERS[encounter]!.kind === 'street') firstTurnNerve++; // Russo's coffee, out on the street
  const [roll, rng] = nextFloat(n.rng);
  n.rng = rng;
  const setup: FightSetup = {
    encounter, deck: n.deck, rng: seedRng(`${n.seed}/${n.clock}/${roll}`), minutesLeft: NIGHT.minutes - n.clock,
    late: isLate(n), loop: n.run.loop, maxNerve: maxNerve(n), drawPerTurn: n.settings.draw, ambush: src === 'ambush', cash: n.cash,
    keepsakes: n.keepsakes, firstTurnNerve, memoryPlus: n.keepsakes.includes('clipping') ? NIGHT.clippingBonus : 0,
    extraHand: [], guiltTier: guiltTier(n.run.guilt), ...(catTalks(n.run) ? { cat: true } : {}),
    ...(suspect ? { memories: Object.entries(LIE_MEMORIES).filter(([lie, id]) => lies.has(lie) && n.run.memories.includes(id)).map(([, id]) => id), warned, wordSpread } : {}),
    ...(moreau ? { gossip: n.moreau.gossip } : {}),
    ...(relicsFor(n.run.hero) ? { relics: n.relics ?? [], relicN: n.relicN ?? {}, ringUsed: !!n.ringUsed, tough: NIGHT.relicTough * (n.run.loop - 1) } : {}),
  };
  if (moreau) n.moreau.gossip = false;
  if (n.keepsakes.includes(CARGO_HOOK) && ENCOUNTERS[encounter]!.kind === 'street') setup.startEdge = 1;
  if (holds(n, 'sealed-letter') && n.stats.fightsWon + n.stats.fightsLost === 0) setup.startEdge = (setup.startEdge ?? 0) + RELIC_N.letterEdge;
  if (holds(n, 'briar-pipe')) addHeat(n, RELIC_N.pipeHeat, 'The pipe smoke gives you away');
  // Danny Kowalski (every street fight) and the switchboard girl (every interrogation): the first of them starts softer.
  const kind = ENCOUNTERS[encounter]!.kind, owedHit = kind === 'street' ? 'fixed' : kind === 'interrogation' ? 'switchboard' : null;
  if (owedHit && owes(n.run, owedHit)) {
    const off = owedHit === 'fixed' ? OWED_GRIT : OWED_COMPOSURE;
    setup.extra = { ...(setup.extra ?? {}), hp: (setup.extra?.hp ?? 0) - off };
    say(n, 'good', `${OWED[owedHit]!.name}: ${owedHit === 'fixed' ? 'Danny gets one in first' : 'she read me his calls'}. ${off} off his ${kind === 'street' ? 'Grit' : 'Composure'}.`);
  }
  // The ladder (Dec 13): late crews and wary suspects.
  const lateGrit = kind === 'street' && isLate(n) ? ruleSum(n.run, 'lateGrit') : 0;
  const held = (moreau || isSuspect(src)) && src !== 'nobody' ? (clueOf(n.run, src) ? CLUE_MEM[clueOf(n.run, src)!] : SUSPECTS[src as SuspectId]?.prize) : undefined;
  const wary = (held && n.run.memories.includes(held)) || (n.run.leads?.[src] !== undefined && n.run.leads[src]! < n.run.loop) ? ruleSum(n.run, 'waryComposure') : 0; // broken on an earlier night
  if (lateGrit + wary) setup.extra = { ...(setup.extra ?? {}), hp: (setup.extra?.hp ?? 0) + lateGrit + wary };
  if (n.boon?.soft) { n.boon.soft--; setup.extra = { ...(setup.extra ?? {}), hp: (setup.extra?.hp ?? 0) - (n.boon.softBy ?? 0) }; } // Wrong crowd (weaker) / Lie low (stronger)
  if (moreau || src === 'vivian' || src === 'whitcomb' || (src === 'deacon' && !(n.choirboyDown && SUSPECTS.deacon.schedule[stage]?.back))) {
    (n.slots ??= {}).talk = src; // the per-loop cap: a failed one still uses it
    thinPlaces(n, THIN_TALK); // Dec 18: with tonight's sit-down used, most of the later suspect places drop off the map
  }
  if (src === 'coyle') thinPlaces(n, ['gym', 'beat']); // ... and after a boss fight, most of the later boss stops
  if (src === 'shaw') setup.extra = { hp: NIGHT.shawGrit * (n.run.shawFights ?? 0), moves: (n.run.shawMoves ?? []).map(shawMove), every: 3 };
  if (n.ray && n.run.ray) {
    // Ray: no lie memories between loops; Word, the trail and Loyalty come in instead. Trail cards only face Kessler.
    const ray = n.ray, rr = n.run.ray;
    Object.assign(setup, {
      hero: 'ray', noWord: !opened(n.run, 'second'), word: ray.word, trail: ray.marks.length, kesslerHurt: ray.hurt, loyaltyTier: rayTier(n), medal: !ray.medalUsed,
      memories: src === 'kessler' ? [...rr.trail] : [],
    } satisfies Partial<FightSetup>);
  }
  if (n.nora && n.run.nora) {
    // Nora: no lie memories; the books remember instead (old debts). The Undertow and Dewey's trail come in.
    const no = n.nora, nr = n.run.nora;
    Object.assign(setup, {
      hero: 'nora', noBay: !opened(n.run, 'second'), undertow: nr.undertow, sightings: no.sightings, debts: nr.debts, memories: [],
      sawDewey: no.trail.filter((t) => n.clock > t.after && SUSPECT_AT[t.kind]).map((t) => SUSPECT_AT[t.kind]!),
    } satisfies Partial<FightSetup>);
  }
  if (n.john && n.run.john) {
    // John: his lie memories come in like Kessler's (napkins, blank when drunk); Drink, Heat, Haze and the notes come in too.
    const jn = n.john, here = johnNotesHere(n);
    Object.assign(setup, {
      hero: 'john', noBlackout: !opened(n.run, 'second'), drink: jn.drink, heat: n.heat, haze: jn.haze, notesBefore: jn.notes.reduce((a, x) => a + x.n, 0), notesLanded: n.run.john.landedLast,
      noteSlots: Math.max(0, (jn.notepaper ? 2 : JOHN.noteSlots) - here.length), stopNotes: here.map((x) => ({ uid: x.uid, id: x.id, ...(x.up ? { up: true } : {}) })),
      flaskFull: jn.flaskFull, memoryPlus: 0, firstTurnNerve,
    } satisfies Partial<FightSetup>);
  }
  if (n.pruitt && n.run.pruitt) {
    // Pruitt: no lie memories; the record, the Fees columns, the witness and the visitor's pass come in instead.
    const pr = n.run.pruitt, held = isSuspect(src) || src === 'moreau' ? factsHeld(src) : [];
    Object.assign(setup, {
      hero: 'pruitt', facts: pr.record.length, holds: held.filter((x) => !pr.record.includes(x)), heldOnRecord: held.some((x) => pr.record.includes(x)),
      deacon: pr.deacon, friend: pr.friend, witness: !!n.pruitt.witness, pass: !n.pruitt.passUsed, memories: [],
    } satisfies Partial<FightSetup>);
  }
  if (src === 'final') {
    // Only the final fight takes the clue memories and the Negative.
    setup.memories = ['why-i-did-it', 'how-i-did-it', 'when-i-did-it', 'the-negative'].filter((id) => n.run.memories.includes(id));
    if (stage === 1) setup.extra = { moves: dirtyMoves(n), every: 3 };
  }
  // Dec 19: once a run, one ordinary street fight from loop NIGHT.negativeFrom plays in negative (Kessler only): a
  // chance each fight, sure by loop NIGHT.negativeSure so every long case gets one. Never a boss or Shaw.
  if (src === 'street' && kind === 'street' && (n.run.hero ?? 'kessler') === 'kessler' && !n.run.negDone && n.run.loop >= NIGHT.negativeFrom
    && !n.evWin && !ENCOUNTERS[encounter]!.boss && !encounter.startsWith('shaw')) {
    const [hit, roll, rng] = rollChance(n.rng, NIGHT.negativeOdds); n.rng = rng;
    say(n, 'roll', `In negative: ${NIGHT.negativeOdds * 100}%. Roll ${roll.toFixed(3)}: ${hit ? 'yes' : 'no'}.`);
    if (hit || n.run.loop >= NIGHT.negativeSure) { setup.negative = true; n.run.negDone = true; }
  }
  // Dec 22: Pruitt's is The hearing: one man, an ordinary corner, and damage does nothing.
  if (n.pruitt && plain && surpriseNow(n, 'The hearing')) setup.special = 'hearing';
  if (special) setup.special = special;
  if (special === 'highTide') setup.tideCards = [...(n.run.nora?.kept ?? [])];
  const step = startFight(setup);
  n.fight = step.state;
  n.mode = { m: 'fight', src, stage };
  const extra: Event[] = [];
  if (n.ray) return [...rayOpeners(n, src, encounter), ...step.events];
  if (n.nora) return [...noraOpeners(n, src, encounter), ...step.events];
  if (n.john) return [...johnOpeners(n, src, encounter), ...step.events];
  if (n.pruitt) return [...pruittOpeners(n, src, encounter), ...step.events];
  const once = (n.run.once ??= {});
  if (suspect && !once.askedLighter && n.deck.some((c) => c.id === 'matchbook')) {
    once.askedLighter = true;
    extra.push({ t: 'remember', who: 'them', text: LIGHTER_ASK[src] ?? LIGHTER_ASK.any! });
  }
  if (suspect && once.leanLeft && !once.leanAnswered) {
    once.leanAnswered = true;
    extra.push({ t: 'oldSelf', text: 'You left me on a rail with the candles. Cute. I’m still the hand you reach with.' });
  }
  return [...remembered(n, failKey(src, encounter)), ...extra, ...(src === 'shaw' ? shawRemembers(n) : []), ...step.events];
}

/** Your most-played card of tonight (not junk, memories or Wounds): what Shaw will remember. */
export function mostPlayed(n: Night): string | null {
  let best: string | null = null, most = 0;
  for (const [id, k] of Object.entries(n.played ?? {})) {
    const d = CARDS[id];
    if (!d || d.type === 'wound' || d.type === 'doubt' || d.type === 'memory' || d.paper === 'junk') continue;
    if (k > most) { best = id; most = k; }
  }
  return best;
}
const firstNum = (v: unknown): number => (Array.isArray(v) ? Number(v[0]) : Number(v)) || 0;
/** How one of your cards becomes one of Shaw's moves (Gameplay.md, Mickey Shaw: He remembers). */
export function shawMove(id: string, i: number): Move {
  const d = CARDS[id]!, mid = `mem-${i}`;
  const dmg = firstNum(d.fx.find((x) => x.k === 'dmg' && 'n' in x)?.['n' as never]) || 6;
  const calm = firstNum(d.fx.find((x) => x.k === 'calm')?.['n' as never]) || 6;
  const wound = !!d.dirty;
  const plus = wound ? ', plus a Wound' : '';
  if (d.type === 'strike' || d.type === 'strike/pressure') return { id: mid, name: d.name, kind: 'swing', fx: [{ k: 'hit', n: dmg, ...(wound ? { wound: true } : {}) }], text: `Your ${d.name}, used on you: ${dmg} minutes${plus}` };
  if (d.type === 'calm') return { id: mid, name: d.name, kind: 'other', fx: [{ k: 'guard', n: calm }, ...(wound ? [{ k: 'wound' as const }] : [])], text: `Your ${d.name}: he blocks the next ${calm} damage this turn${plus}` };
  if (d.type === 'echo') return { id: mid, name: d.name, kind: 'other', fx: [{ k: 'repeat' }, ...(wound ? [{ k: 'wound' as const }] : [])], text: `Your ${d.name}: he does his last move again${plus}` };
  if (d.type === 'habit') return { id: mid, name: d.name, kind: 'other', fx: [{ k: 'verse', n: 2 }, ...(wound ? [{ k: 'wound' as const }] : [])], text: `Your ${d.name}: +2 minutes on all his hits for the rest of the fight${plus}` };
  return { id: mid, name: d.name, kind: 'grab', fx: [{ k: 'lock', n: 1 }, ...(wound ? [{ k: 'wound' as const }] : [])], text: `"I know that trick": one card in your next hand can't be played${plus}` };
}
/** His old self's Anger: every Dirty card played tonight joins his cycle as an attack. DRAFT (invented): 8 minutes and a Wound each. */
export function dirtyMoves(n: Night): Move[] {
  const out: Move[] = [];
  for (const [id, k] of Object.entries(n.played ?? {})) {
    const d = CARDS[id];
    if (!d?.dirty) continue;
    for (let i = 0; i < k; i++) out.push({ id: `dirty-${out.length}`, name: d.name, kind: 'swing', fx: [{ k: 'hit', n: 8, wound: true }], text: `Your ${d.name}, from tonight: 8 minutes and a Wound` });
  }
  return out;
}
/** Shaw speaks openly: he remembers, and grows surer each night he comes (Gameplay.md, People remember failure). */
function shawRemembers(n: Night): Event[] {
  const k = n.run.shawFights ?? 0;
  if (!k) return [];
  return [{ t: 'remember', who: 'them', text: SHAW_REMEMBERS[Math.min(k, SHAW_REMEMBERS.length) - 1]! }];
}

/** Loop rules on tonight. The rule-ladder thread points this at data/rules.ts (activeRules); the bots set it too. */

/** Pick from weighted rows with a 0..1 position. */
function pickRow(rows: readonly (readonly [string, number])[], at: number): string {
  const total = rows.reduce((s, [, w]) => s + w, 0);
  let left = at * total;
  for (const [id, w] of rows) { left -= w; if (left < 0) return id; }
  return rows[rows.length - 1]![0];
}

/** Which street crew you meet. Dec 22 (more enemies): never one of the last three, and new faces and pairs join by loop. */
export function streetCrew(n: Night, lane: Lane): string {
  const recent = n.run.recentCrews ?? [];
  const pick = rollCrew(n, lane, recent);
  n.run.recentCrews = [...recent, pick].slice(-FACES.noRepeat);
  if (pick === 'list-man') n.run.listMan = true;
  return pick;
}

function rollCrew(n: Night, lane: Lane, recent: string[]): string {
  const fresh = <T extends readonly [string, number]>(rows: readonly T[]): readonly T[] => { const left = rows.filter(([id, w]) => w > 0 && !recent.includes(id)); return left.length ? left : rows; };
  const odds = LANE_ODDS[lane][isLate(n) ? 1 : 0], loop = n.run.loop, kessler = (n.run.hero ?? 'kessler') === 'kessler';
  // The man off Lark's list, once a case.
  if (FACES.on && kessler && !n.run.listMan && loop >= FACES.listFrom) {
    const [hit, , r] = rollChance(n.rng, FACES.listOdds); n.rng = r;
    if (hit) { say(n, 'stop', 'He says my name before I see him. I know the face. It was on Lark’s list, third from the bottom. I sold what put him away.'); return 'list-man'; }
  }
  // John's and Pruitt's own: about one a night.
  const own = FACES.on && !kessler ? NEW_FACES.filter((x) => x.hero === n.run.hero && loop >= x.from && !recent.includes(x.id)) : [];
  if (own.length) {
    const [hit, , r] = rollChance(n.rng, FACES.ownShare / 100); n.rng = r;
    if (hit) {
      const [i, r2] = nextInt(n.rng, 0, own.length - 1); n.rng = r2;
      say(n, 'roll', `Somebody who knows you (${LANE_NAME[lane]}): ${own[i]!.id}.`);
      return own[i]!.id;
    }
  }
  const [f, rng] = nextFloat(n.rng);
  n.rng = rng;
  // One roll: the new faces, the pairs, the Dec 13 pool, then the old table (tonight's rule crews take an even share of that).
  let pct = f * 100;
  const faces = fresh(NEW_FACES.filter((x) => loop >= x.from && (!x.hero || (kessler && x.hero === 'kessler'))).map((x) => [x.id, 1] as const));
  const facePct = FACES.on && faces.some(([id]) => !recent.includes(id)) ? FACES.share[Math.min(loop, FACES.share.length - 1)]! : 0;
  const pairPct = FACES.on && loop >= FACES.pairsFrom ? FACES.pairShare : 0;
  const newPct = NEW_STREET[lane]!.every(([id]) => recent.includes(id)) ? 0 : FACES.on && loop > 1 ? FACES.dec13Share : NIGHT.newStreetShare;
  if (pct < facePct) {
    const pick = pickRow(faces, pct / facePct);
    say(n, 'roll', `Somebody I haven’t had the pleasure of (${LANE_NAME[lane]}): ${pick}.`);
    return pick;
  }
  pct -= facePct;
  if (pct < pairPct) {
    const pick = pickRow(fresh(PAIRS.map((id) => [id, 1] as const)), pct / pairPct);
    say(n, 'roll', `Two of them on this corner (${LANE_NAME[lane]}): ${pick}.`);
    return pick;
  }
  pct -= pairPct;
  if (pct < newPct) {
    const pick = pickRow(fresh(NEW_STREET[lane]!), pct / newPct);
    say(n, 'roll', `A new face on this corner (${LANE_NAME[lane]}): ${pick}.`);
    return pick;
  }
  const table = STREET_ENCOUNTERS.map((id, i) => [id, odds[i]!] as const);
  let chosen: string = pickRow(fresh(table), (pct - newPct) / (100 - facePct - pairPct - newPct));
  const extra = ruleEnemies(n.run).filter((id) => ENCOUNTERS[id] && !recent.includes(id));
  if (extra.length) { // the rules' own crews: an even share with the usual ones
    const [g, r2] = nextFloat(n.rng); n.rng = r2;
    if (g < extra.length / (extra.length + STREET_ENCOUNTERS.length)) chosen = extra[Math.floor(g * (extra.length + STREET_ENCOUNTERS.length)) % extra.length]!;
  }
  say(n, 'roll', `Who is on this corner (${LANE_NAME[lane]}, ${isLate(n) ? 'after' : 'before'} 1:00): ${table.map(([id, w]) => `${id} ${w}%`).join(', ')}. Roll ${f.toFixed(3)}: ${chosen}.`);
  return chosen;
}

function chosenFightHeat(n: Night, why: string): void {
  if (n.keepsakes.includes('old-badge') && n.heat < (heat5For(n.run.hero) ? Math.ceil(NIGHT.oldBadgeUntil / 2) : NIGHT.oldBadgeUntil)) { say(n, 'good', `${why}: the old badge keeps it quiet. No Heat.`); return; }
  addHeat(n, NIGHT.heatStreetFight, why);
}

/** Step onto a stop: turn it and the next row face-up, then do what the stop does. */
function arrive(n: Night, row: number, lane: Lane): Event[] {
  const stop = stopAt(n.map, row, lane)!;
  n.row = row; n.lane = lane; n.pending = null;
  n.path.push([row, lane]);
  if (holds(n, 'street-lamp')) lampRows(n);
  stop.up = true;
  for (const s of n.map.rows[row] ?? []) s.up = true; // the next row is next to you now
  if (n.weather === 'clear') for (const s of n.map.rows[row + 1] ?? []) s.up = true; // a clear night: you see one row further
  n.stats.stops++;
  say(n, 'walk', `Row ${row}, ${LANE_NAME[lane]}: ${STOP_NAME[stop.kind]}.`);
  if (dawnCheck(n)) return [];
  if (catTalks(n.run)) catArrive(n, stop.kind, !!stop.cat);
  else if (stop.cat && !catSits(n.run) && (n.run.cat?.loop ?? 0) < n.run.loop) {
    const cat = (n.run.cat ??= { steps: 0, loop: 0 });
    cat.steps++; cat.loop = n.run.loop;
    if (cat.steps < CAT_STEPS) say(n, 'stop', CAT_LINES[cat.steps - 1] ?? CAT_LINES[0]!);
    else {
      n.cash += CAT_STASH; n.stats.cashEarned += CAT_STASH;
      const miss = (['vivian', 'whitcomb', 'deacon'] as const).find((id) => !n.run.sightings.some((x) => x.startsWith(`${id}@`)));
      if (miss) { const p = SUSPECTS[miss].schedule[0]!.place; n.run.sightings.push(`${miss}@${p}`); }
      say(n, 'good', `The black cat stops at a loose brick and waits. Behind it: $${CAT_STASH} in a tobacco tin${miss ? `, and a torn page of somebody's diary with ${SUSPECTS[miss].name}'s hours on it` : ''}. The cat is gone.`);
    }
  }
  const set = MATCH_SETS.find((x) => x.kinds.includes(stop.kind));
  if (set && !n.run.matchbooks?.includes(stop.kind)) {
    (n.run.matchbooks ??= []).push(stop.kind);
    say(n, 'good', `A matchbook from the ${STOP_NAME[stop.kind].toLowerCase()} goes in your pocket.`);
    if (matchSetDone(n.run, set.id)) {
      say(n, 'good', `${set.name}: the set is complete. ${set.gives}`);
      const k = SIMPLE.matchToShelf ? setKeepsake(n.run, set.id) : undefined;
      if (k) { (n.run.unlocked ??= []).push(k); say(n, 'good', `${KEEPSAKE[k]?.name ?? k} is on the office shelf now, for good. One shelf keepsake can come with you from 10:00.`); }
    }
    const hid = SIDE_CASES.find((c) => c.hidden?.matchbook === stop.kind);
    if (hid) say(n, 'stop', 'Inside the cover, a number in pencil, the kind of thing you write down in a hurry.');
  }
  const sid = unlocked(n.run, 'sides') ? sideNow(n.run) : null, side = sid ? SIDE_CASE[sid] : undefined, sr = n.run.side;
  const bossPlace = bossPlaces(n.run.hero) && (stop.kind === 'gym' || stop.kind === 'beat'); // Dec 19: side cases never meet at a boss's own place
  if (side && sr && !bossPlace && sr.stage === 'open' && sr.loop < n.run.loop && stopIs(stop.kind, side.clueAt, n.run.hero)) {
    sr.stage = 'clue'; sr.loop = n.run.loop;
    say(n, 'good', `${side.title}: ${side.clue}`);
  }
  if (side && sr && !bossPlace && sr.stage === 'clue' && stopIs(stop.kind, side.catchAt, n.run.hero) && n.clock >= side.from && n.clock <= side.to) {
    say(n, 'stop', `${side.title}: they're here, right on time.`);
    return begin(n, side.encounter, 'side');
  }
  if (n.ray) {
    const out = rayArrive(n, stop.kind);
    if (out) return out;
  }
  if (n.nora) {
    const out = noraArrive(n, stop.kind, row, lane);
    if (out) return out;
  }
  if (n.john) {
    const out = johnArrive(n, stop.kind);
    if (out) return out;
  }
  if (n.pruitt) {
    const out = pruittArrive(n, stop.kind);
    if (out) return out;
  }
  passingFigure(n, stop.kind);
  if (stop.kind === 'waterfront' && n.tail && n.clock >= NIGHT.crane) n.tail.known = true; // you saw him on the boards: you'll know which way he walks

  if (stop.kind === 'phone') {
    // The phone booth: it rings as you pass. The voice, cryptic; sometimes it offers a favor (Gameplay.md).
    n.clock += NIGHT.phoneMinutes;
    n.call = phoneCall(n);
    if (mergedStopsFor(n.run.hero) && SIMPLE.boothInPhone && n.heat > 0) n.call.lay = true; // the quiet booth lives here now
    say(n, 'stop', `The phone booth rings. ${n.call.text}`);
    n.mode = { m: 'map' };
    return [];
  }
  if (stop.kind === 'event') { eventArrive(n); return []; }
  if (stop.kind === 'fight') {
    if (n.run.loop <= 1 && row === 1 && NIGHT.guidedFirstNight) say(n, 'stop', 'Every way out of the office runs into trouble tonight. Nobody will count this one against you.');
    else chosenFightHeat(n, 'A street fight');
    return begin(n, streetCrew(n, lane), 'street');
  }
  if (stop.kind === 'studio') {
    const stage = moreauAt(n, 'studio');
    // its own page, never a straight drop back to the map (playtest Dec 18)
    if (stage < 0) { const t = n.moreau.broken ? 'The studio is empty. Moreau has said all he will say tonight.' : 'The studio is dark. Nobody answers.'; say(n, 'stop', t); n.mode = { m: 'stop', s: emptyStop('studio', t, n.moreau.broken ? '[MOREAU IS DONE]' : '[NOBODY IN]') }; return []; }
    n.run.seen.studio = true;
  }
  const who = whoIsAt(n, stop.kind);
  for (const id of who) if (!n.run.sightings.includes(`${id}@${stop.kind}`)) n.run.sightings.push(`${id}@${stop.kind}`);
  if (stop.kind === 'waterfront' && !who.length) {
    const st = n.suspects.nobody, gone = st.broken || n.stats.suspects.nobody !== 'not met';
    if (n.craneSaved) { const t = 'The waterfront. Coyle’s boys are gone, and so is the old man. The fog has the pier to itself.'; say(n, 'stop', t); n.mode = { m: 'stop', s: emptyStop('waterfront', t, '[CRANE IS SAFE]') }; return []; }
    if (n.clock < NIGHT.crane && !gone) {
      // Early: Coyle's pier. Fight him to reach Crane, or wait in the fog for 3:15.
      n.mode = { m: 'stop', s: { kind: 'waterfront', paid: false, used: false, upgrades: 0, cards: [], keepsakes: [], sold: [], moreau: false, who: [], dirtyDone: false, note: n.run.craneDied ? CRANE_DIED : '' } };
      return [];
    }
    const t = gone ? 'The waterfront. Uniforms and chalk on the boards. Nothing left here for you tonight.' : 'The waterfront. Chalk on the boards where Crane lay. Whoever did it is long gone.';
    say(n, 'stop', t);
    // its own page (playtest Dec 13: walking in used to drop you straight back on the map, so it looked like nothing was there)
    n.mode = { m: 'stop', s: emptyStop('waterfront', `${t} Crane dies here at 3:15. Come before then to reach him; the killer is on the pier from 3:15 to 3:45.`, n.clock >= NIGHT.crane ? '[CRANE IS DEAD]' : '[NOBODY HERE]') };
    return [];
  }
  if (stop.kind === 'beat') {
    // Dec 19 (the person: each boss gets a place of his own): Mickey Shaw's beat on Market street. Nothing else happens here.
    if (n.shawBeat || n.shawDown) { const t = 'Shaw’s beat. The call box on the corner, and nobody walking past it. Mickey has gone home for the night.'; say(n, 'stop', t); n.mode = { m: 'stop', s: emptyStop('beat', t, '[MICKEY WENT HOME]') }; return []; }
    n.mode = { m: 'stop', s: { ...precinctStop(), kind: 'beat' } };
    return [];
  }
  if (stop.kind === 'precinct') {
    if (n.run.accused !== 'him') { say(n, 'stop', 'The precinct. The lantern over the door is lit. Nothing in there for me until I know what I’d be telling them.'); n.mode = { m: 'map' }; return []; }
    if (n.clock < NIGHT.crane) { say(n, 'stop', 'The precinct. Not yet. Whatever I say in there has to come after a quarter past three.'); n.mode = { m: 'map' }; return []; }
    if (n.shawHeld) { say(n, 'stop', 'Mickey is still on the steps, rubbing his knuckles. He isn’t moving tonight.'); n.mode = { m: 'map' }; return []; }
    if (!n.shawDown) { n.mode = { m: 'scene', k: 'shaw', at: 'steps' }; return []; }
    n.mode = { m: 'stop', s: precinctStop() };
    return [];
  }
  if ((stop.kind === 'hotel' || stop.kind === 'courier' || stop.kind === 'jazz') && !unlocked(n.run, 'suspects')) {
    // Simplify part 5: loop 1 is Moreau's night. The other suspects' places are shut until loop 2.
    const t = stop.kind === 'hotel' ? 'The hotel bar. A chain across the door: private party.' : stop.kind === 'courier' ? 'The Courier building. The night man won’t let anybody up.' : 'The jazz club. Dark tonight. A card in the window says the band is back tomorrow.';
    say(n, 'stop', t);
    n.mode = { m: 'stop', s: emptyStop(stop.kind, t, '[CLOSED TONIGHT]') };
    return [];
  }
  if ((stop.kind === 'hotel' || stop.kind === 'courier') && !who.length) {
    const t = stop.kind === 'hotel' ? 'The hotel bar. Her stool is empty.' : 'The Courier building. The presses are quiet and his office is dark.';
    say(n, 'stop', t);
    const id: SuspectId = stop.kind === 'hotel' ? 'vivian' : 'whitcomb', st = n.suspects[id];
    const next = SUSPECTS[id].schedule.find((x) => x.place !== stop.kind && n.clock < x.to);
    const where = st.broken ? 'You already broke her.' : next ? `${stop.kind === 'hotel' ? 'She' : 'He'} left${n.clock >= SUSPECTS[id].schedule[0]!.to ? ` at ${clockLabel(SUSPECTS[id].schedule[0]!.to)}` : ''}. Try the ${STOP_NAME[next.place].toLowerCase()} from ${clockLabel(next.from)} to ${clockLabel(next.to)}.` : 'Gone for the night.';
    n.mode = { m: 'stop', s: emptyStop(stop.kind, `${t} ${where}`, stop.kind === 'hotel' ? '[VIVIAN LEFT]' : '[WHITCOMB LEFT]') };
    return [];
  }
  const s: StopState = { kind: stop.kind, paid: false, used: false, upgrades: 0, cards: [], keepsakes: [], sold: [], moreau: false, who, dirtyDone: false, note: '' };
  if (stop.kind === 'studio') s.moreau = true;
  // tonight's one sit-down already used: say so on the page instead of only refusing the button (playtest Dec 18)
  const spent = talkSpent(n);
  if (spent && (stop.kind === 'studio' || (stop.kind === 'pub' && s.moreau))) s.note = spentLine(spent, 'Moreau');
  else if (spent && who.some((id) => id !== 'nobody' && !(id === 'deacon' && n.choirboyDown))) s.note = spentLine(spent, who.filter((id) => id !== 'nobody').map((id) => SUSPECTS[id].short).join(' and '));
  if (stop.kind === 'pub' && moreauAt(n, 'pub') >= 0) { s.moreau = true; n.run.seen.pub = true; }
  if (stop.kind === 'evidence') {
    // At least 2 interrogation cards and at least 1 Evidence.
    s.cards = rollCards(n, PAPER_ODDS.interrogation, [(d) => d.type === 'evidence', (d) => d.side !== 'street', () => true], 'Evidence room');
  }
  if (stop.kind === 'pawn') {
    // The shelf holds one card of each paper he sells (silver is never sold).
    s.cards = (['newsprint', 'casefile', 'photo'] as const).flatMap((paper) => rollCards(n, [[paper, 1]], [() => true], `Pawn shop, ${paper}`)).map((o) => ({ ...o, price: CARD_PRICE[CARDS[o.id]!.paper]! }));
    const forSale = n.ray ? RAY_PAWN_KEEPSAKES : n.nora ? NORA_PAWN_KEEPSAKES : n.john ? JOHN_PAWN_KEEPSAKES : n.pruitt ? PRUITT_PAWN_KEEPSAKES : KEEPSAKES.filter((k) => !lockedKeepsake(n.run, k.id)).map((k) => k.id);
    const [mixed, rng] = shuffle(n.rng, forSale.filter((id) => !n.keepsakes.includes(id)));
    n.rng = rng;
    s.keepsakes = unlocked(n.run, 'keepsakeShop') ? mixed.slice(0, NIGHT.pawnKeepsakes) : []; // simplify part 5: keepsakes for sale from loop 2
    if (relicsFor(n.run.hero) && unlocked(n.run, 'keepsakeShop') && n.run.loop > 1) { const left = relicsLeft(n, 'plain'); if (left.length) s.relic = left[int(n, 0, left.length - 1)]!; }
  }
  n.mode = { m: 'stop', s };
  rememberYou(n, s);
  tailCheck(n, s);
  // The quiet booth happens as you sit down.
  if (stop.kind === 'booth') { s.heatWas = n.heat; stopAction(n, s, { t: 'stop', do: 'sit' }); }
  return [];
}

const emptyStop = (kind: StopKind, note: string, gone: string): StopState => ({ kind, paid: true, used: true, upgrades: 0, cards: [], keepsakes: [], sold: [], moreau: false, who: [], dirtyDone: false, note, gone });
const precinctStop = (): StopState => ({ kind: 'precinct', paid: false, used: false, upgrades: 0, cards: [], keepsakes: [], sold: [], moreau: false, who: [], dirtyDone: false, note: '' });

/** The Deacon has a third bodyguard: from loop 3, in the jazz club's back room only. */
export const deaconChair = (n: Night, id: SuspectId, stage: number): boolean => id === 'deacon' && n.run.loop >= NIGHT.thirdChairLoop && !!SUSPECTS.deacon.schedule[stage]?.back;
const isSuspect = (src: FightSource): src is SuspectId => src === 'vivian' || src === 'whitcomb' || src === 'deacon' || src === 'nobody';

function afterFight(n: Night): Event[] {
  n.fight = null;
  if (dawnCheck(n)) return [];
  if (n.john?.blackoutDue) { n.pending = null; johnBlackout(n); if (dawnCheck(n)) return []; n.mode = { m: 'map' }; return []; }
  if (n.pending) return arrive(n, n.pending.row, n.pending.lane);
  if (n.shawNext) { n.shawNext = false; n.mode = { m: 'scene', k: 'shaw', at: 'scene' }; return []; }
  if (n.backTo) {
    const s = n.backTo; delete n.backTo;
    // Dec 18 (the person: bosses can be revisited unless time passes): lose to Coyle, the Choirboy or Mickey at the
    // precinct and you're still standing at their stop: try again, if the clock still lets you (Coyle: before 3:15).
    const again = bossPlaces(n.run.hero) && ((s.kind === 'waterfront' && !n.coyleDown && n.clock < NIGHT.crane) || (s.kind === 'gym' && !n.choirboyDown) || (s.kind === 'beat' && !n.shawBeat && !n.shawDown));
    if ((n.choirboyDown && s.kind === 'jazz') || again) { if (again) s.note = 'Still standing. Barely. You can go again, or walk on.'; n.mode = { m: 'stop', s }; return []; }
  }
  if (n.resume === 'precinct') { delete n.resume; n.mode = n.ray ? { m: 'scene', k: 'ray-carbon' } : { m: 'stop', s: precinctStop() }; return []; }
  n.mode = { m: 'map' };
  return [];
}

/** Who a fight is with, for remembering failure: suspects and bosses by name, street crews by encounter. */
const failKey = (src: FightSource, encounter: string): string => (src === 'street' || src === 'ambush' || src === 'bar' || src === 'coyle' || src === 'guard' ? `enc:${encounter}` : src);
const lineFor = <T>(table: Record<string, T>, key: string): T | undefined => table[key] ?? table.any;

/** Kessler's changed opener, and from loop 5 their deja vu, if an earlier loop went badly with them. */
function remembered(n: Night, key: string): Event[] {
  const was = n.run.failed?.[key];
  if (!was || was.loop >= n.run.loop) return [];
  const out: Event[] = [];
  const mine = lineFor(KESSLER_OPENER, key)?.[was.how] ?? KESSLER_OPENER.any![was.how];
  if (mine) out.push({ t: 'remember', who: 'kessler', text: mine });
  const face = key === 'nobody' ? DEJA_VU[`nobody-${n.run.nobody ?? 1}`] : undefined; // which of the five nobodies
  if (n.run.loop >= DEJA_VU_LOOP) out.push({ t: 'remember', who: 'them', text: face ?? lineFor(DEJA_VU, key)! });
  return out;
}

/** Write down how this fight went with them: a loss is remembered, a win (or a payoff) clears it. */
function rememberFight(n: Night, src: FightSource, encounter: string, outcome: string, paidOff: boolean): void {
  const key = failKey(src, encounter);
  if (outcome === 'won' || paidOff) { if (n.run.failed) delete n.run.failed[key]; return; }
  if (outcome === 'dawn') return;
  const how: Failure = outcome === 'escaped' || src === 'nobody' ? 'away' : src === 'moreau' || isSuspect(src) ? 'walked' : 'beat';
  (n.run.failed ??= {})[key] = { how, loop: n.run.loop };
}

function endFight(n: Night): Event[] {
  const f = n.fight!, mode = n.mode as Extract<Mode, { m: 'fight' }>, r = fightResult(f);
  const evWin = n.evWin; delete n.evWin;
  for (const [id, k] of Object.entries(f.playedAll ?? {})) (n.played ??= {})[id] = (n.played[id] ?? 0) + k;
  if ((mode.src === 'nobody' || mode.src === 'shaw' || mode.src === 'final') && r.outcome !== 'won') (n.slots ??= {}).bossLost = true; // one boss shot a night
  if (mode.src !== 'final' && mode.src !== 'shaw') rememberFight(n, mode.src, f.encounter, r.outcome, !!r.paidOff);
  const name = f.enemies.length === 1 ? f.enemies[0]!.name : `${f.enemies.length} of them`;
  officeAfterFight(n, mode.src, name, r.outcome, f.burned.map((c) => c.id));
  if (f.encounter === 'shaw-patrol' && r.outcome === 'won') n.shawBeat = true; // Dec 18: Mickey on his beat is down for the night
  n.clock += r.minutes;
  n.run.guilt = Math.max(0, n.run.guilt + r.guilt); // the street preacher can take some off
  n.cash = f.cash;
  if (f.relics) {
    n.relicN = { ...f.relicN };
    if (f.ringUsed) n.ringUsed = true;
    const won = r.outcome === 'won' && !r.paidOff, back = won && holds(n, 'beer-mug') ? Math.min(RELIC_N.mug, r.minutesLost) : 0;
    if (back) { n.clock -= back; say(n, 'good', `The beer mug: ${back} of those minutes come back.`); }
    if (won && holds(n, 'pearl-necklace') && r.guilt === 0) n.run.guilt = Math.max(0, n.run.guilt - RELIC_N.pearls);
    if (r.outcome === 'won' && !r.paidOff && r.minutesLost === 0 && holds(n, 'wallet-photo')) { n.cash += RELIC_N.wallet; n.stats.cashEarned += RELIC_N.wallet; say(n, 'good', `Not a minute lost. The empty wallet: +$${RELIC_N.wallet}.`); }
  }
  if (r.outcome === 'won' && (mode.src === 'coyle' || mode.src === 'choirboy' || mode.src === 'shaw' || f.encounter === 'shaw-patrol')) relicBoss(n, f.encounter === 'shaw-patrol' ? 'shaw' : mode.src);
  else if (r.reward && f.kind === 'street' && (mode.src === 'street' || mode.src === 'ambush' || mode.src === 'bar')) relicDrop(n);
  n.deck = n.deck.filter((c) => !r.removed.includes(c.uid));
  if (r.sharpened) n.deck = n.deck.map((c) => (r.sharpened!.includes(c.uid) ? { ...c, up: true } : c)); // back from the Fence
  for (const c of n.deck) { const more = r.notched?.[c.uid]; if (more) c.grow = (c.grow ?? 0) + more; } // Notches
  for (const c of r.newCards) {
    if (c.id === 'wound' && owedOnce(n, 'poorbox')) { say(n, 'good', `${OWED.poorbox!.name}: the Wound is struck out.`); continue; }
    n.deck.push({ uid: n.nextUid++, id: c.id });
  }
  if (r.outcome === 'won' && holds(n, 'doctors-bag')) {
    const i = n.deck.findIndex((c) => c.id === 'wound');
    if (i >= 0) { n.deck.splice(i, 1); say(n, 'good', 'The doctor’s bag: one Wound comes out of your deck.'); }
  }
  if (r.heat) addHeat(n, r.heat, 'In the fight');
  say(n, r.outcome === 'won' ? 'good' : 'bad', `Fight with ${name}: ${r.outcome}. ${r.turns} turn${r.turns === 1 ? '' : 's'}, ${r.minutes} minutes off the clock (${r.minutesLost} lost to hits and costs).`);
  if (n.nora && r.undertow !== undefined) {
    noraUndertow(n, r.undertow - n.run.nora!.undertow, '');
    if (r.blackmail) n.nora.dirt = true;
    if (r.under && !n.run.nora!.bayTaught) { n.run.nora!.bayTaught = true; say(n, 'stop', 'Something\u2019s gone from my hand. I didn\u2019t put it down. I can smell the bay. That\u2019s what it\u2019s like down there, Dewey. You don\u2019t let go of things. They\u2019re taken.'); }
  }
  if (mode.src === 'dewey') return deweyFought(n, r);
  if (n.john) {
    const out = johnFought(n, f, mode, r);
    if (out) return out;
  }
  if (n.pruitt) {
    const out = pruittFought(n, mode, r);
    if (out) return out;
  }
  if (n.ray) {
    if (r.word !== undefined && r.word > n.ray.word) say(n, 'bad', `Word gets round: a cop with a tin is asking questions (Word ${r.word}).`);
    if (r.word !== undefined) n.ray.word = r.word;
    if (r.medalUsed) n.ray.medalUsed = true;
  }

  if (mode.src === 'kessler') {
    if (r.outcome === 'won') { n.stats.fightsWon++; if (dawnCheck(n)) return []; return rayKesslerWon(n); }
    if (r.outcome !== 'dawn') n.stats.fightsLost++;
    n.run.ray!.lastF2F = r.outcome === 'escaped' ? 'bolt' : 'beat';
    say(n, 'bad', r.outcome === 'escaped' ? 'Same time tomorrow, Doyle. You know where.' : 'He takes me apart with my own father\'s stories, and finishes his coffee.');
    if (r.outcome === 'knockedOut') n.clock += koSleep(n);
    return afterFight(n);
  }

  if (mode.src === 'final') {
    // His old self. Losing, or six o'clock, is Erased. Denial broken: Anger. Anger beaten: the Confess card.
    if (r.outcome !== 'won') { n.stats.fightsLost++; endWith(n, 'erased'); return []; }
    n.stats.fightsWon++;
    if (n.clock >= NIGHT.minutes) { endWith(n, 'erased'); return []; }
    if (mode.stage === 0) { say(n, 'stop', 'The denials are gone. What’s left of him doesn’t want to talk any more.'); return begin(n, 'old-self-anger', 'final', 1); }
    n.fight = null;
    n.mode = { m: 'scene', k: 'confess' };
    return [];
  }

  if (mode.src === 'coyle') {
    if (r.outcome === 'won') {
      n.stats.fightsWon++; n.coyleDown = true;
      n.cash += NIGHT.miniBossCash; n.stats.cashEarned += NIGHT.miniBossCash;
      say(n, 'good', `Iron Mike Coyle is down. $${NIGHT.miniBossCash} from his coat. "All right. He's back of the crates."`);
      const hook = n.ray ? 'coyle-brass' : n.nora ? 'tide-chart' : n.john ? 'net-needle' : n.pruitt ? 'blackjack' : CARGO_HOOK;
      if (!n.keepsakes.includes(hook)) {
        if (n.keepsakes.length < keepsakeSlots(n)) { n.keepsakes.push(hook); say(n, 'good', n.ray ? RAY_KEEPSAKE_LINE[hook]! : n.nora ? NORA_KEEPSAKE_LINE[hook]! : n.john ? JOHN_KEEPSAKE_LINE[hook]! : n.pruitt ? PRUITT_KEEPSAKE_LINE[hook]! : 'His cargo hook is on the boards. You keep it.'); }
        else { n.drop = hook; say(n, 'stop', `${n.ray ? 'His brass knuckles are' : n.nora ? 'His tide chart is' : n.john ? 'His net needle is' : n.pruitt ? 'His blackjack is' : 'His cargo hook is'} on the boards, and you are carrying four keepsakes. One has to stay behind.`); }
      }
      if (dawnCheck(n)) return [];
      n.fight = null;
      n.later = [bossPrint(n, 'coyle')];
      if (n.nora) {
        // Coyle, falling: the body they pulled out was a stranger. Crane lives, and talks about Dewey from loop 3.
        n.craneSaved = true;
        say(n, 'stop', `Coyle: ${NORA_CAST.coyle!['He falls']![0]!}`);
        say(n, 'stop', `Crane: ${NORA_CAST.crane![n.run.loop >= 3 ? 'About Dewey (loop 3 on)' : 'About Dewey (loops 1-2)']![0]!}`);
        n.mode = { m: 'reward', cards: n.later, why: printWhy('Coyle', n.later) };
        delete n.later;
        return [];
      }
      if (n.pruitt) {
        // Pruitt: Coyle's down. Crane will talk in front of a witness; without one, he's already told his lawyer.
        say(n, 'stop', `Coyle: ${unparen(PRUITT_CAST.coyle?.['He falls']?.[0] ?? 'All right. He\u2019s back of the crates.')}`);
        if (n.pruitt.witness && !n.pruitt.walked) craneHeard(n);
        else say(n, 'stop', `Crane: ${unparen(PRUITT_CAST.crane?.[n.run.loop >= 4 ? 'Loop 4 on' : 'Loop 2 on, at 10:00']?.[0] ?? 'You my lawyer?')}`);
        n.mode = { m: 'reward', cards: n.later, why: printWhy('Coyle', n.later) };
        delete n.later;
        return [];
      }
      if (n.john) {
        // John: Coyle's down, and the 3:15 killer is already on the pier. He can stop it himself.
        say(n, 'stop', `Coyle: ${(JOHN_CAST.coyle?.['He falls']?.[0] ?? 'Go on, then.').replace(/^\([^)]*\)\s*/, '')}`);
        return begin(n, nobodyEncounter(n.run), 'killer');
      }
      if (n.ray) {
        // Crane won't confess to Ray ("Get me someone who wasn't there"), but he lives, and goes to the precinct himself.
        n.craneSaved = true;
        say(n, 'stop', RAY_CAST.crane!['Crane at 3:15, if Ray saved him']![0]!.replace(/\s*\(the build.*$/, ''));
        n.mode = { m: 'reward', cards: n.later, why: printWhy('Coyle', n.later) };
        delete n.later;
        return [];
      }
      n.mode = { m: 'scene', k: 'crane' };
      return [];
    }
    if (r.outcome !== 'dawn') n.stats.fightsLost++;
    if (r.outcome === 'knockedOut') { const ko = koSleep(n); n.clock += ko; say(n, 'bad', `Knocked out. ${koText(ko)}, at the end of the pier.`); }
    return afterFight(n);
  }

  if (mode.src === 'shaw') {
    n.run.shawFights = (n.run.shawFights ?? 0) + 1;
    if (r.outcome === 'won') {
      n.stats.fightsWon++; n.shawDown = true;
      n.cash += NIGHT.miniBossCash; n.stats.cashEarned += NIGHT.miniBossCash;
      if (!n.run.stage2) { n.run.stage2 = true; n.run.stage2Loop = n.run.loop; }
      if (n.ray) say(n, 'good', `${popName(n) === 'Pop' ? 'Pop' : 'My father'} is down on the precinct steps. "${SHAW_TO_RAY['He falls']![n.run.loop >= 5 ? 1 : 0]![0]!}"`); else
      say(n, 'good', mode.stage === 1 ? 'Mickey is down on the precinct steps. "Go on, then. Say it."' : 'Mickey is down in the rain. "You keep pulling that thread and it\'s the both of us, Walt."');
      if (mode.stage === 1) n.resume = 'precinct';
      if (dawnCheck(n)) return [];
      n.fight = null;
      n.mode = { m: 'reward', cards: rewardCards(n, 'street'), why: 'Mickey Shaw is down. Take one.' };
      return [];
    }
    if (r.outcome !== 'dawn') n.stats.fightsLost++;
    if (mode.stage === 1) n.shawHeld = true;
    if (r.outcome === 'knockedOut') { const ko = koSleep(n); n.clock += ko; say(n, 'bad', `Knocked out. ${koText(ko)}. ${mode.stage === 1 ? 'Mickey is still on the steps.' : 'Mickey has closed the case without you.'}`); }
    return afterFight(n);
  }

  if (mode.src === 'guard') {
    // The tough over the nobody (after a warning). Beat him and the nobody is yours to question.
    if (r.outcome === 'won') {
      n.stats.fightsWon++; n.guardDown = true;
      if (dawnCheck(n)) return [];
      const stage = suspectAt(n, 'nobody', 'waterfront');
      if (stage >= 0) {
        say(n, 'good', 'The tough is down. The man behind him didn’t run. You put him on a crate and sit down across from him.');
        return begin(n, nobodyEncounter(n.run), 'nobody', stage);
      }
      say(n, 'bad', 'The tough is down, and the man he was paid to watch is gone into the fog.');
    } else if (r.outcome !== 'dawn') {
      n.stats.fightsLost++;
      if (r.outcome === 'knockedOut') { const ko = koSleep(n); n.clock += ko; say(n, 'bad', `Knocked out. ${koText(ko)} on the wet boards.`); }
    }
    return afterFight(n);
  }

  if (mode.src === 'side') {
    const side = SIDE_CASE[sideNow(n.run) ?? '']!, sr = n.run.side!;
    if (r.outcome === 'won') {
      n.stats.fightsWon++;
      // Much stronger (December 11, 2026): the cash always, Kessler's keepsake if it's his case, and a favor owed for good.
      const kessler = (n.run.hero ?? 'kessler') === 'kessler';
      const keep = kessler && side.keepsake && !n.keepsakes.includes(side.keepsake) && n.keepsakes.length < keepsakeSlots(n) ? side.keepsake : null;
      if (keep) n.keepsakes.push(keep);
      n.cash += side.cash; n.stats.cashEarned += side.cash;
      if (kessler && side.keepsake) unlock(n, side.keepsake);
      say(n, 'good', `${side.title}, closed. ${side.done} $${side.cash}.`);
      const owed = OWED[side.id];
      if (owed && favorKept(side.id) && !owes(n.run, side.id)) { (n.run.owed ??= []).push(side.id); say(n, 'good', `A favor owed, for good: ${owed.name}. ${owed.text} ${owed.line}`); }
      (sr.closed ??= []).push(side.id);
      sr.stage = sr.ids.some((id) => !sr.closed!.includes(id) && !SIDE_CASE[id]?.hidden) ? 'note' : 'done';
      sr.loop = n.run.loop;
    } else if (r.outcome !== 'dawn') {
      n.stats.fightsLost++;
      if (r.outcome === 'knockedOut') { const ko = koSleep(n); n.clock += ko; say(n, 'bad', `Knocked out. ${koText(ko)}. They're gone.`); }
    }
    return afterFight(n);
  }

  if (mode.src === 'moreau') {
    if (!n.ray && !n.nora && !n.pruitt) for (const lie of r.honestLies) {
      const mem = LIE_MEMORIES[lie];
      if (mem && !n.run.memories.includes(mem)) { n.run.memories.push(mem); n.stats.memoriesEarned.push(mem); say(n, 'good', `A memory to keep: ${CARDS[mem]!.name}.`); }
    }
    if (r.outcome === 'won') {
      n.moreau.broken = true;
      n.stats.moreau = 'broken';
      n.stats.fightsWon++;
      if (n.ray) { say(n, 'good', 'Moreau breaks.'); if (dawnCheck(n)) return []; return rayClue(n, 'moreau', rewardCards(n, 'interrogation')); }
      if (n.nora) { noraBroke(n, 'moreau', !!r.clean); if (dawnCheck(n)) return []; n.fight = null; n.mode = { m: 'reward', cards: rewardCards(n, 'interrogation'), why: 'Moreau talks. Take one.' }; return []; }
      breakClue(n, 'moreau');
      if (dawnCheck(n)) return [];
      n.fight = null;
      n.mode = { m: 'reward', cards: rewardCards(n, 'interrogation'), why: 'Moreau talks. Take one.' };
      return [];
    }
    if (r.outcome !== 'dawn') {
      n.stats.fightsLost++;
      n.stats.moreau = 'walked';
      n.moreau.warned = true;
      n.moreau.minStage = mode.stage + 1;
      addHeat(n, NIGHT.heatFailedInterrogation, 'A failed interrogation');
      const next = MOREAU_SCHEDULE[n.moreau.minStage];
      say(n, 'bad', next ? `Moreau walks, and he is warned. He will be at the ${next.place} from ${clockLabel(next.from)}, harder to break.` : 'Moreau walks and goes home. He is gone for the night.');
    }
    return afterFight(n);
  }

  if (isSuspect(mode.src)) {
    const id = mode.src, def = SUSPECTS[id], st = n.suspects[id];
    if (!n.ray && !n.nora && !n.pruitt) for (const lie of r.honestLies) {
      const mem = LIE_MEMORIES[lie];
      if (mem && !n.run.memories.includes(mem)) { n.run.memories.push(mem); n.stats.memoriesEarned.push(mem); say(n, 'good', `A memory to keep: ${CARDS[mem]!.name}.`); }
    }
    if (r.paidOff) {
      st.broken = true; n.stats.suspects[id] = 'paid off'; n.stats.fightsWon++;
      n.stats.cashEarned += FIGHT.envelopeCash;
      say(n, 'bad', `${def.short} pays you to stop asking. $${FIGHT.envelopeCash}, and nothing learned.`);
      return afterFight(n);
    }
    if (r.outcome === 'won') {
      st.broken = true; n.stats.suspects[id] = 'broken'; n.stats.fightsWon++;
      if (n.ray) { say(n, 'good', `${def.short} talks.`); if (dawnCheck(n)) return []; return rayClue(n, id, rewardCards(n, 'interrogation')); }
      if (n.nora) {
        noraBroke(n, f.enemies[0]!.def, !!r.clean);
        if (dawnCheck(n)) return [];
        n.fight = null;
        n.later = rewardCards(n, 'interrogation');
        // The Deacon's drawer, open to the deepest bookkeeper he ever had (The new books).
        if (id === 'deacon' && n.run.nora!.undertow >= UNDERTOW.books) { n.mode = { m: 'scene', k: 'nora-books' }; return []; }
        n.mode = { m: 'reward', cards: n.later, why: `${def.short} talks. Take one.` };
        delete n.later;
        return [];
      }
      // Stage 1: as soon as the nobody is caught, Shaw walks up to close the case (until he has been beaten once).
      // Catching him opens the case past the man on the pier (round 3 playtest: a forced Shaw fight right after made no sense).
      // Shaw still walks up to take him off your hands; his fight waits on the precinct steps.
      if (id === 'nobody') { if (!n.run.stage2) { n.run.stage2 = true; n.run.stage2Loop = n.run.loop; } n.shawNext = true; }
      // The Deacon after 3:15 with Crane dead: keep the Negative, burn it, or (at the worst Guilt) take Crane's chair.
      if (id === 'deacon' && n.crane && !n.craneSaved) {
        if (dawnCheck(n)) return [];
        n.fight = null;
        n.mode = { m: 'scene', k: 'negative' };
        return [];
      }
      if (id === 'vivian' || id === 'whitcomb') breakClue(n, id);
      else if (!def.prize) say(n, 'good', def.prizeLine);
      else if (!n.run.memories.includes(def.prize)) { n.run.memories.push(def.prize); n.stats.memoriesEarned.push(def.prize); say(n, 'good', def.prizeLine); }
      if (dawnCheck(n)) return [];
      n.fight = null;
      n.mode = { m: 'reward', cards: rewardCards(n, 'interrogation'), why: `${def.short} talks. Take one.` };
      return [];
    }
    if (r.outcome !== 'dawn') {
      n.stats.fightsLost++; n.stats.suspects[id] = 'walked';
      st.warned = true; st.minStage = mode.stage + 1;
      addHeat(n, NIGHT.heatFailedInterrogation, 'A failed interrogation');
      const next = def.schedule[st.minStage];
      if (id === 'nobody') say(n, 'bad', 'He gets away. A missed catch: he is gone for the night.');
      else say(n, 'bad', next ? `${def.short} walks, and is warned. Next: the ${STOP_NAME[next.place].toLowerCase()} from ${clockLabel(next.from)}, harder to break.` : `${def.short} walks and is gone for the night.`);
    }
    return afterFight(n);
  }

  if (mode.src === 'choirboy') {
    if (r.outcome === 'won') {
      n.stats.fightsWon++; n.stats.choirboy = true; n.choirboyDown = true;
      n.cash += NIGHT.miniBossCash; n.stats.cashEarned += NIGHT.miniBossCash;
      say(n, 'good', `The Choirboy is down. $${NIGHT.miniBossCash} from his pockets, and the back room is open.`);
      const hymnal = n.ray ? 'pitch-pipe' : HYMNAL;
      if (n.nora) say(n, 'stop', `The Choirboy: ${NORA_CAST.choirboy!['He falls']![0]!}`);
      else if (!n.keepsakes.includes(hymnal)) {
        if (n.keepsakes.length < keepsakeSlots(n)) { n.keepsakes.push(hymnal); say(n, 'good', n.ray ? RAY_KEEPSAKE_LINE[hymnal]! : 'He drops his hymnal. You keep it.'); }
        else { n.drop = hymnal; say(n, 'stop', `He drops his ${n.ray ? 'pitch pipe' : 'hymnal'}, and you are carrying four keepsakes. One has to stay behind.`); }
      }
      if (dawnCheck(n)) return [];
      n.fight = null;
      const print = [bossPrint(n, 'choirboy')];
      n.mode = { m: 'reward', cards: print, why: printWhy('The Choirboy', print) };
      return [];
    }
    if (r.outcome !== 'dawn') n.stats.fightsLost++;
    if (r.outcome === 'knockedOut') { const ko = koSleep(n); n.clock += ko; say(n, 'bad', `Knocked out. ${koText(ko)}, on the pavement outside.`); }
    return afterFight(n);
  }

  if (r.outcome === 'won') n.stats.fightsWon++; else if (r.outcome !== 'dawn') n.stats.fightsLost++;
  if (r.outcome === 'knockedOut') { const ko = koSleep(n); n.clock += ko; say(n, 'bad', `Knocked out. ${koText(ko)}, with nothing.`); }
  if (r.reward) {
    const cashTimes = streetTimes(n);
    const pocket = r.bagged ? 0 : Math.round((mode.src === 'bar' ? NIGHT.barFightCash : int(n, NIGHT.streetCash[0], NIGHT.streetCash[1])) * ruleMul(n.run, 'streetCash')) * cashTimes; // the bag man's own bag already paid
    const cash = pocket + (cashTimes && holds(n, 'buffalo-nickel') ? RELIC_N.nickel : 0) + (evWin?.cash ?? 0);
    n.cash += cash;
    n.stats.cashEarned += cash;
    if (cash || !r.bagged) say(n, cash ? 'good' : 'bad', cash ? `From their pockets: $${cash}.` : 'Nobody pays a man with a stick like that. No cash.');
    if ((mode.src === 'street' || mode.src === 'ambush') && unlocked(n.run, 'sides')) { // stray clues come with the side cases (loop 3)
      const [hit, roll, rng] = rollChance(n.rng, NIGHT.strayClueOdds); n.rng = rng;
      say(n, 'roll', `Stray clue: ${NIGHT.strayClueOdds * 100}%. Roll ${roll.toFixed(3)}: ${hit ? 'yes' : 'no'}.`);
      if (hit) { const t = strayClue(n); if (t) say(n, 'good', `Something else falls out of their pockets. ${t}`); }
      pocketFind(n);
    }
    if (dawnCheck(n)) return [];
    const neg = !!n.fight?.negative, lost = !!n.fight?.lostNight, heard = n.fight?.hearing !== undefined, tide = !!n.fight?.highTide, lesson = !!n.fight?.lesson;
    if (tide && n.run.nora?.kept.length) { say(n, 'good', `The bay gives back what it kept: ${n.run.nora.kept.map((id) => CARDS[id]!.name).join(', ')}. ${n.run.nora.kept.length === 1 ? 'It is' : 'They are'} yours again from tomorrow.`); n.run.nora.kept = []; }
    n.fight = null;
    // Dec 19: the fight in negative pays in silver: three silver cards, take one.
    if (evWin?.photo) { n.mode = { m: 'reward', cards: rollCards(n, [['photo', 1]], [() => true, () => true, () => true], 'The table in the laundry'), why: 'What they were playing for. Take one.' }; return []; }
    n.mode = neg ? { m: 'reward', cards: negativePrints(n), why: 'The negative develops into silver. Take one.' }
      : lost || heard || tide || lesson ? { m: 'reward', cards: negativePrints(n), why: lost ? 'Whatever I did in those three hours, it paid. Take one.' : heard ? 'Case dismissed. Take one.' : tide ? 'The water goes out, and leaves things on the step. Take one.' : 'He hangs up his stick. "Better," he says. Take one.' } : { m: 'reward', cards: rewardCards(n, 'street'), why: 'You won. Take one.' };
    return [];
  }
  return afterFight(n);
}

// ---------- Ray Doyle (Gameplay.md, Ray Doyle; Script - Ray Doyle) ----------

/** Ray's Loyalty tier: 0 low, 1 middle, 2 high. */
export const rayTier = (n: Night): 0 | 1 | 2 => loyaltyTier(n.run.ray?.loyalty ?? LOYALTY.start);
/** What Ray calls his father tonight (the Loyalty tell). */
export const popName = (n: Night): string => POP[rayTier(n)];
const pick1 = (n: Night, xs: readonly string[]): string => xs[int(n, 0, xs.length - 1)]!;

/** Loyalty moves (pocketing a log clue raises it, pushing one lowers it). Says the tier line when it crosses a tier. */
function moveLoyalty(n: Night, d: number): void {
  const rr = n.run.ray;
  if (!rr) return;
  const was = rayTier(n);
  rr.loyalty = Math.max(0, Math.min(100, rr.loyalty + d));
  const now = rayTier(n);
  if (now < was) say(n, 'stop', LOYALTY_MOVES['Loyalty drops a tier']![was === 2 ? 0 : 1]!.replace(/^\((from|to) \w+\)\s*/, ''));
  if (now > was) say(n, 'stop', LOYALTY_MOVES['Loyalty rises a tier']![now === 1 ? 0 : 1]!.replace(/^\((from|to) \w+\)\s*/, ''));
}

/** Learn a trail card for good (it joins every face-to-face from now on). */
function learnTrail(n: Night, id: string, line: string): void {
  const rr = n.run.ray!;
  if (!id || rr.trail.includes(id)) return;
  rr.trail.push(id);
  n.stats.memoriesEarned.push(id);
  say(n, 'good', `${line} A trail card to keep: ${CARDS[id]!.name}.`);
}

/** Kessler's walk as Ray meets it: with the diner folded into the pawn shop, his late cup is a late purchase. */
export const rayRoute = (n: { run: Run }): RouteStop[] => KESSLER_ROUTE.map((r) => {
  const kind = folded(n, r.kind);
  return kind === r.kind ? r : { ...r, kind, line: 'A cup on the pawnbroker\u2019s counter, still warm. Two sugars. He always took two.' };
});
/** Kessler's next stop and hour from now on (the call box, the teletype). */
export function kesslerNext(n: Night): (typeof KESSLER_ROUTE)[number] | undefined {
  return rayRoute(n).find((r) => r.to >= n.clock);
}
function callTheDesk(n: Night, why: string): void {
  const r = kesslerNext(n);
  say(n, 'good', r ? `${why}: Kessler, the ${STOP_NAME[r.kind].toLowerCase()}, ${clockLabel(r.from)} to ${clockLabel(r.to)}.` : `${why}: nobody's seen Kessler since the precinct steps.`);
}

/** Ray steps onto a stop: his arrival line, then the trail. Returns events if the stop is taken over (the face-to-face, the precinct, the call box). */
/** One world: once a night from loop 2, another hero passes through a stop (never named, no effect). */
function passingFigure(n: Night, kind: StopKind): void {
  if (n.glimpsed) return;
  const hero = n.run.hero ?? 'kessler', who = glimpseWho(hero, n.run.loop);
  const line = who && GLIMPSE[hero][who]?.[kind];
  if (!line) return;
  n.glimpsed = true;
  say(n, 'stop', line.replace('{t}', clockLabel(n.clock).replace(/ [ap]m$/, '')));
}
/** One world: after a won street fight, sometimes another hero's card is in the tough's pockets. */
function pocketFind(n: Night): void {
  if (n.pocketFound || n.run.loop < Math.max(LINKS_FROM_LOOP, POCKETS_FROM)) return;
  const hero = n.run.hero ?? 'kessler', who = nextPocket(hero, n.run.pockets ?? []);
  if (!who || steadyRoll(`${n.seed}:${n.run.loop}:${n.clock}:pocket`) >= POCKET_ODDS) return;
  n.pocketFound = true;
  (n.run.pockets ??= []).push(who);
  say(n, 'stop', POCKET[who]);
}

/** Ray rings the desk from the call box. */
function rayCallsIn(n: Night): void {
  if (opened(n.run, 'second')) callTheDesk(n, 'The desk'); else say(n, 'stop', 'The desk says all quiet. Go home, Doyle.');
  if (rayTier(n) === 0) addHeat(n, 1, 'The desk puts him on hold and tells someone');
  n.mode = { m: 'map' };
}
function rayArrive(n: Night, kind: StopKind): Event[] | null {
  const ray = n.ray!, rr = n.run.ray!, tier = rayTier(n);
  const arrive = RAY_ARRIVE[kind]?.[tier]?.[n.run.loop >= 3 ? 1 : 0];
  if (arrive && kind !== 'fight') say(n, 'stop', arrive);
  const r = opened(n.run, 'second') ? rayRoute(n).find((x) => x.kind === kind) : undefined; // his trail starts on loop 2 (Dec 22)
  if (r && kind === 'precinct') {
    if (n.clock >= r.from && n.clock <= r.to) learnTrail(n, r.card, r.line);
  } else if (r && n.clock >= r.from && n.clock <= r.to && !ray.met && opened(n.run, 'chase')) {
    // The face-to-face: Kessler is here. One a night.
    ray.met = true;
    say(n, 'stop', `${clockLabel(n.clock)}. Kessler is here.`);
    return begin(n, 'kessler-f2f', 'kessler');
  } else if (r && n.clock > r.to) {
    // A trail mark: he has been and gone.
    if (!ray.marks.includes(kind)) ray.marks.push(kind);
    const hurt = ROUTE_HURT[kind];
    if (hurt && !ray.hurt.includes(hurt)) ray.hurt.push(hurt);
    if (!rr.trail.includes(TEN_OCLOCK.card)) {
      say(n, 'stop', 'Ash still warm in the tray. He was here twenty minutes ago, and he left the way he came. Write it down. Where he\'s been tells you where he\'s going.');
      learnTrail(n, TEN_OCLOCK.card, TEN_OCLOCK.line);
    }
    if (r.card) learnTrail(n, r.card, r.line); else say(n, 'stop', r.line);
  }
  if (kind === 'phone') {
    // Ray's phone booth is a police call box: the desk tells him where Kessler is headed.
    n.clock += NIGHT.phoneMinutes;
    if (canLayLow(n)) { n.mode = { m: 'scene', k: 'ray-phone' }; return []; } // Dec 22: the quiet booth lives here now
    rayCallsIn(n);
    return [];
  }
  if (kind === 'precinct') {
    if (n.clock < NIGHT.crane || !rr.carbon) { n.mode = { m: 'map' }; return []; }
    if (n.shawHeld) { say(n, 'stop', `${popName(n) === 'Pop' ? 'Pop' : 'My father'} is still on the steps. He isn't moving tonight.`); n.mode = { m: 'map' }; return []; }
    // Low Loyalty, the last loops: Shaw waits on the steps for his son.
    if (tier === 0 && n.run.loop >= NIGHT.thirdChairLoop + 2 && !n.shawDown) {
      n.resume = 'precinct';
      return begin(n, 'shaw', 'shaw', 1);
    }
    n.mode = { m: 'scene', k: 'ray-carbon' };
    return [];
  }
  return null;
}

/** Openers for Ray's fights: Kessler by loop, the cast's lines to Ray, Shaw's men at low Loyalty. */
function rayOpeners(n: Night, src: FightSource, encounter: string): Event[] {
  const out: Event[] = [], rr = n.run.ray!, late = n.run.loop >= 5;
  if (src === 'kessler') {
    const lost = rr.lastF2F === 'bolt' ? 'Kessler walked (bolted)' : rr.lastF2F === 'beat' ? 'Kessler beat him' : rr.lastF2F === 'missed' ? 'Ray never found him' : '';
    if (lost && n.run.loop > 1) out.push({ t: 'say', who: 'ray', text: RAY_F2F_LOST[lost]! });
    out.push({ t: 'say', who: 'kessler', text: KESSLER_F2F_OPENER[Math.min(Math.max(1, n.run.loop - (SIMPLE.slowStart ? SLOW.chase - 1 : 0)), KESSLER_F2F_OPENER.length) - 1]!.replace(/^Ray\. \(first time he uses the name\)/, 'Ray.') });
    return out;
  }
  if (src === 'shaw') {
    out.push({ t: 'say', who: 'shaw', text: SHAW_TO_RAY['The fight starts']![late ? 1 : 0]![0]! });
    return out;
  }
  const cast = RAY_CAST[src === 'moreau' || isSuspect(src) ? src : encounter];
  if (cast) {
    const was = n.run.failed?.[failKey(src, encounter)];
    const mine = was && was.loop < n.run.loop ? Object.entries(cast).find(([k]) => k.startsWith("Ray's opener") && k.includes(was.how === 'beat' ? 'beat' : 'walked')) : undefined;
    if (mine) out.push({ t: 'say', who: 'ray', text: mine[1][0]! });
    const enemy = ENCOUNTERS[encounter]?.enemies[0];
    const trail = enemy && n.ray!.hurt.includes(enemy) ? Object.entries(cast).find(([k]) => k.startsWith('Trail mark')) : undefined;
    const open = trail?.[1][0] ?? (cast.Opener ?? cast['The fight starts'])?.[0];
    if (open) out.push({ t: 'say', who: 'them', text: open });
    if (n.run.loop >= DEJA_VU_LOOP && cast['Deja vu (loop 5)']) out.push({ t: 'say', who: 'them', text: cast['Deja vu (loop 5)']![0]! });
  } else if (rayTier(n) === 0 && ENCOUNTERS[encounter]?.enemies.includes('crooked-cop')) {
    out.push({ t: 'say', who: 'them', text: pick1(n, SHAWS_MEN['Fight starts']!) });
  }
  return out;
}

/** After a fight Ray won against a suspect: the log clue (pocket it or push it), then the reward. */
function rayClue(n: Night, who: string, reward: Offer[]): Event[] {
  n.later = reward;
  n.fight = null;
  if (n.ray!.clues.includes(who)) { n.mode = { m: 'reward', cards: reward, why: 'They talk. Take one.' }; delete n.later; return []; }
  n.ray!.clues.push(who);
  n.mode = { m: 'scene', k: 'ray-clue', who };
  return [];
}

/** Ray beat Kessler across the table. */
function rayKesslerWon(n: Night): Event[] {
  const rr = n.run.ray!;
  delete rr.lastF2F;
  const all = TRAIL_CARD_IDS.every((id) => rr.trail.includes(id));
  if (rayTier(n) < 2 && (all || n.run.loop >= NIGHT.loopLimit)) {
    // The last face-to-face: Kessler doesn't break; he tells him. Two names.
    for (const line of TWO_NAMES_TALK) say(n, 'stop', line);
    endWith(n, 'two-names');
    return [];
  }
  n.fight = null;
  say(n, 'stop', 'All right. All right. I did it, kid. The picture, the paste, the phone. Cuff me. Your old man\'ll be proud.');
  n.later = rewardCards(n, 'interrogation');
  n.mode = { m: 'scene', k: 'ray-kessler' };
  return [];
}
/** The last face-to-face, in the log (Script, section 5). */
const TWO_NAMES_TALK = [
  'Kessler: You\'ve got them all. The lighter, the widow, the chapel, the steps. Your father on the steps.',
  'Ray: Tell me about 3:15.',
  'Kessler: 3:15 is a lie. Lark died at twenty to three. I walked him under the lamp and walked on. I gave the man with the gun the street and the hour from a phone booth.',
  'Kessler: I was back at my desk at three. Your father worked it out by breakfast. He told a cadet to type 3:15.',
  'Ray: He told me.',
  'Kessler: That\'s the whole of it, Ray. Two names. Mine for the murder. His for the morning after.',
  'Ray: And mine on the page.',
  'Kessler: Come on. I was going in anyway. I go in every night, one way or another. Tonight I\'d like the company.',
];

/** Ray's bedroom riddles: the class photo, the radio, the typewriter, then the ceiling hatch. */
function rayRiddle(n: Night, which: RayRiddle, answer: string | undefined): string | null {
  const rr = n.run.ray!;
  if (!RAY_RIDDLES.includes(which) || rr.rooms.includes(which)) return 'Already open';
  if (which === 'hatch' && !(['photo', 'radio', 'typewriter'] as const).every((x) => rr.rooms.includes(x))) return 'Only coats in the closet';
  const want = (RAY_RIDDLE_ANSWER as Record<string, string>)[which];
  if (want && (answer ?? '').toUpperCase().replace(/\s/g, '') !== want) return which === 'radio' ? 'Static' : which === 'typewriter' ? 'That isn’t what the ribbon says' : 'The padlock doesn’t give';
  rr.rooms.push(which);
  const prize = RAY_RIDDLE_PRIZE[which];
  if (prize.keepsake) {
    unlock(n, prize.keepsake);
    if (!n.keepsakes.includes(prize.keepsake) && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(prize.keepsake);
  }
  if (which === 'hatch') rr.carbon = true;
  say(n, 'good', RAY_RIDDLE_LINES[which].done);
  return null;
}

// ---------- Nora Malone (Gameplay.md, Nora Malone; Script - Nora Malone) ----------

/** Nora's Undertow tier tonight: 0 Shallow, 1 Deep, 2 Under. */
export const noraTier = (n: { run: Run }): 0 | 1 | 2 => undertowTier(n.run.nora?.undertow ?? 0);
const noraLine = (n: Night, xs: readonly string[] | undefined): string | undefined => (xs?.length ? xs[int(n, 0, xs.length - 1)] : undefined);

/** Move the Undertow (night level). Crossing 30 for the first time is what lets her see Dewey. */
function noraUndertow(n: Night, d: number, why: string): void {
  const nr = n.run.nora;
  if (!nr || !d) return;
  const was = nr.undertow, tier = noraTier(n);
  nr.undertow = Math.max(0, Math.min(100, was + d));
  if (why) say(n, 'roll', `${why}: Undertow ${d > 0 ? '+' : ''}${nr.undertow - was} (now ${nr.undertow}).`);
  else say(n, 'roll', `Undertow ${d > 0 ? '+' : ''}${nr.undertow - was} in the fight (now ${nr.undertow}).`);
  if (nr.undertow >= UNDERTOW.deep) nr.wentDeep = true;
  const now = noraTier(n);
  if (now > tier) say(n, 'stop', now === 1 ? 'The water\u2019s at my knees now. It\u2019s always a little colder after.' : 'It\u2019s at my chin. It\u2019s very calm under here, Dewey.');
  if (now < tier) say(n, 'stop', 'I can feel the floor under my feet again. Just.');
}

/** Tonight's Dewey: where he hides (dodging whatever she did last loop) and the trail he leaves on the way there. */
function deweysNight(n: Night): void {
  const no = n.nora!, nr = n.run.nora!;
  if (!nr.seen) return;
  // He moves his hiding place: never where he was last loop, and away from the ferry if she came to it.
  const avoid = new Set<StopKind>([...(nr.lastHide ? [nr.lastHide] : []), ...(nr.lastDewey === 'ferry' ? ['waterfront' as StopKind] : [])]);
  const onMap = new Set(n.map.rows.flat().map((x) => x.kind));
  const pool = HIDEOUTS.filter((h) => !avoid.has(h.kind) && onMap.has(h.kind));
  const hide = (pool.length ? pool : HIDEOUTS)[int(n, 0, (pool.length ? pool : HIDEOUTS).length - 1)]!;
  no.hide = hide;
  // His trail: up to 4 marks at other stops, each left an hour or two before he hides.
  const kinds = TRAIL_KINDS.filter((k) => k !== hide.kind && onMap.has(k));
  const [mixed, rng] = shuffle(n.rng, kinds);
  n.rng = rng;
  no.trail = mixed.slice(0, 4).map((kind, i) => ({ kind, after: Math.max(20, hide.from - 60 * (4 - i) - int(n, 0, 30)) }));
  // The deeper she is, the more of his trail shows on the map.
  const shown = no.trail.slice(0, TRAIL_SHOWN[noraTier(n)]).map((t) => t.kind);
  if (no.sightings >= HIDEOUT_SHOWN || noraTier(n) === 2) shown.push(hide.kind);
  for (const row of n.map.rows) for (const x of row) if (shown.includes(x.kind)) x.up = true;
  say(n, 'roll', `Dewey tonight: hides at ${STOP_NAME[hide.kind].toLowerCase()} ${clockLabel(hide.from)} to ${clockLabel(hide.to)}; trail ${no.trail.map((t) => `${STOP_NAME[t.kind].toLowerCase()} after ${clockLabel(t.after)}`).join(', ')}.`);
}

/** Nora steps onto a stop: her arrival line, Kessler crossing her path, Dewey's sighting, his trail, cornering him, the stranger. */
function noraArrive(n: Night, kind: StopKind, row: number, lane: Lane): Event[] | null {
  void row; void lane;
  const no = n.nora!, nr = n.run.nora!, tier = noraTier(n);
  const key = kind === 'waterfront' && no.hide?.kind === 'waterfront' ? 'ferry' : kind;
  const arrive = NORA_ARRIVE[key]?.[tier]?.[n.run.loop >= 3 ? 1 : 0];
  if (arrive && kind !== 'fight') say(n, 'stop', arrive);
  // Kessler meets her once a night, a figure crossing her path on his own walk.
  const k = KESSLER_ROUTE.find((r) => folded(n, r.kind) === kind && n.clock >= r.from && n.clock <= r.to);
  if (k && !no.kessler) {
    no.kessler = true;
    const K = NORA_CAST.kessler!;
    say(n, 'stop', `Kessler: ${(n.run.loop >= 2 ? K['Deja vu']![0]!.replace(/^.*From loop 2: "?/, '').replace(/"$/, '') : K['First meeting']![0]!)}`);
    if (nr.seen && n.run.loop >= 3) say(n, 'stop', `Kessler: ${K['If she tells him Dewey\'s alive']![0]!.replace(/^\(a long pause\)\s*/, '')}`);
  }
  // The first sighting: the first night her Undertow has passed 30, or loop 3, at the first stop after 2:10.
  if (!nr.seen && n.clock >= SIGHTING.clock && opened(n.run, 'chase') && (nr.wentDeep || n.run.loop >= SIGHTING.loop)) {
    nr.seen = true;
    n.mode = { m: 'scene', k: 'nora-dewey' };
    n.pending = { row, lane };
    return [];
  }
  if (!no.hide) return phoneStranger(n, kind);
  // Cornering him: he's here.
  if (kind === no.hide.kind && n.clock >= no.hide.from && n.clock <= no.hide.to && !no.met) {
    no.met = true; nr.cornered = true;
    say(n, 'stop', `${clockLabel(n.clock)}. ${no.hide.where[0]!.toUpperCase()}${no.hide.where.slice(1)}. Dewey.`);
    return begin(n, 'dewey', 'dewey');
  }
  if (kind === no.hide.kind && !no.met) {
    const dodge = DEWEY_DODGE.find((d) => d[0]!.startsWith(nr.lastDewey === 'ferry' ? 'She came to the ferry' : nr.lastDewey === 'dirt' ? 'She used his dirt' : nr.lastDewey === 'lost' ? 'She cornered him and lost' : 'She stayed shallow'));
    say(n, 'stop', n.clock < no.hide.from ? 'Not yet. A cup on the table, still clean. Somebody\u2019s expected.' : `Gone. ${dodge?.[1]?.replace(/^\((note|note on the rail|across the street)\)\s*/, '') ?? 'Gone.'}`);
  }
  // A trail mark: he's been and gone.
  const t = no.trail.find((x) => x.kind === kind);
  if (t && n.clock > t.after && !no.marks.includes(kind)) {
    no.marks.push(kind); no.sightings++;
    const mark = DEWEY_MARKS[(no.marks.length - 1) % DEWEY_MARKS.length]!;
    say(n, 'good', `${mark[1]} (Sightings ${no.sightings}.)`);
    if (no.sightings === HIDEOUT_SHOWN) {
      for (const r of n.map.rows) for (const x of r) if (x.kind === no.hide.kind) x.up = true;
      say(n, 'good', `I know where you\u2019ll be, Dewey. ${no.hide.where[0]!.toUpperCase()}${no.hide.where.slice(1)}, ${clockLabel(no.hide.from)}.`);
    }
  }
  return phoneStranger(n, kind);
}
/** Nora's phone booth has no voice on it: a stranger in a turned-up collar offers a trade (his face is never shown). */
function phoneStranger(n: Night, kind: StopKind): Event[] | null {
  if (kind === 'precinct') { say(n, 'stop', 'The precinct. The lantern over the door is lit. Nothing in there for me. Not yet.'); n.mode = { m: 'map' }; return []; }
  if (kind !== 'phone') return null;
  n.clock += NIGHT.phoneMinutes;
  if (!canLayLow(n) && (n.nora!.stranger || n.keepsakes.includes('press-card') || (n.run.unlocked ?? []).includes('press-card'))) { say(n, 'stop', 'The phone booth. It doesn\u2019t ring. Nobody calls me.'); n.mode = { m: 'map' }; return []; }
  n.mode = { m: 'scene', k: 'nora-stranger' };
  return [];
}

/** The shared cast's lines as she sits down or squares up (Script, section 4). */
function noraOpeners(n: Night, src: FightSource, encounter: string): Event[] {
  const out: Event[] = [];
  if (src === 'dewey') {
    out.push({ t: 'say', who: 'dewey', text: DEWEY_CORNER['Sitting down']![0]! });
    return out;
  }
  const key = src === 'moreau' || isSuspect(src) ? src : encounter === 'choirboy' ? 'choirboy' : encounter === 'coyle' ? 'coyle' : encounter;
  const cast = NORA_CAST[key];
  if (cast) {
    const was = n.run.failed?.[failKey(src, encounter)];
    const mine = was && was.loop < n.run.loop ? Object.entries(cast).find(([k]) => k.startsWith("Nora's opener") && k.includes(was.how === 'beat' ? 'beat' : 'walked')) : undefined;
    if (mine) out.push({ t: 'say', who: 'nora', text: mine[1][0]! });
    const open = (cast.Opener ?? cast['The fight starts'] ?? cast['She finds him'])?.[0];
    if (open) out.push({ t: 'say', who: 'them', text: open });
    const enemy = ENCOUNTERS[encounter]?.enemies[0];
    if (enemy && n.run.nora!.debts[enemy] && cast['Old debt']) out.push({ t: 'say', who: 'them', text: cast['Old debt']![0]! });
    if (n.run.loop >= DEJA_VU_LOOP && cast['Deja vu (loop 5)']) out.push({ t: 'say', who: 'them', text: cast['Deja vu (loop 5)']![0]! });
    return out;
  }
  if (encounter === 'deacons-men') { const l = noraLine(n, DEACONS_MEN['Fight starts']); if (l) out.push({ t: 'say', who: 'them', text: l }); }
  const nob = Object.entries(NORA_NOBODIES).find(([k]) => ENCOUNTERS[encounter]?.enemies[0] && ENEMIES[ENCOUNTERS[encounter]!.enemies[0]!]!.name.toLowerCase().includes(k.replace(/^the /i, '').split(' ')[0]!.toLowerCase()));
  if (nob && src === 'nobody') out.push({ t: 'say', who: 'them', text: n.run.loop >= DEJA_VU_LOOP ? nob[1].dejaVu : nob[1].opener });
  return out;
}

/** A suspect broke: the books remember (old debts), and a clean break off Whitcomb's or Vivian's table leaves a keepsake. */
function noraBroke(n: Night, enemyId: string, clean: boolean): void {
  const nr = n.run.nora!;
  nr.debts[enemyId] = Math.max(nr.debts[enemyId] ?? 0, clean ? OLD_DEBT.clean : OLD_DEBT.broken);
  const name = ENEMIES[enemyId]?.name ?? 'He';
  const about = NORA_CAST[enemyId]?.['About Dewey'];
  if (about) say(n, 'stop', `${name}: ${about[nr.seen && about.length > 2 ? 2 : nr.undertow >= UNDERTOW.deep && about.length > 1 ? 1 : 0]!.replace(/^\((Shallow|Deep|after she's seen him)\)\s*/, '')}`);
  if (clean) {
    noraUndertow(n, -UNDERTOW.clean, 'A clean break');
    const prize = enemyId === 'whitcomb' ? 'cufflink' : enemyId === 'vivian' ? 'hatpin' : null;
    if (prize && !n.keepsakes.includes(prize)) {
      unlock(n, prize);
      if (n.keepsakes.length < keepsakeSlots(n)) { n.keepsakes.push(prize); say(n, 'good', NORA_KEEPSAKE_LINE[prize]!); }
      else { n.drop = prize; say(n, 'stop', `${NORA_KEEPSAKE_LINE[prize]!} I'm carrying four keepsakes. One has to stay behind.`); }
    }
  }
  say(n, 'good', `${name} is in the books now. ${clean ? 'Three lines, in red.' : 'Two lines.'} The books remember.`);
}

/** After cornering Dewey (Script, section 5, How cornering him ends). */
function deweyFought(n: Night, r: ReturnType<typeof fightResult>): Event[] {
  const nr = n.run.nora!, no = n.nora!;
  nr.lastHide = no.hide?.kind;
  if (r.outcome !== 'won') {
    if (r.outcome !== 'dawn') n.stats.fightsLost++;
    nr.lastDewey = 'lost';
    say(n, 'bad', `Dewey: ${DEWEY_CORNER.Bolt![1] ?? DEWEY_CORNER.Bolt![0]!}`);
    if (r.outcome === 'knockedOut') n.clock += koSleep(n);
    return afterFight(n);
  }
  n.stats.fightsWon++;
  if (dawnCheck(n)) return [];
  n.fight = null;
  const proof = nr.rooms.includes('ledger');
  if (r.blackmail && proof) {
    say(n, 'stop', `Dewey: ${DEWEY_ENDS['He breaks to Blackmail']!}`);
    endWith(n, 'called-in');
    return [];
  }
  n.mode = { m: 'scene', k: proof && noraTier(n) === 0 && !r.blackmail ? 'nora-walk' : 'nora-ferry' };
  return [];
}

/** The counting room's riddles: the hymn board, the adding machine, the chapel window, then the private ledger. */
function noraRiddle(n: Night, which: NoraRiddle, answer: string | undefined): string | null {
  const nr = n.run.nora!;
  if (!NORA_RIDDLES.includes(which) || nr.rooms.includes(which)) return 'Already open';
  if (which === 'ledger' && !nr.rooms.includes('window')) return 'Behind that page, a ledger I\u2019ve never been allowed to see';
  if (which === 'window' && !nr.rooms.includes('adder')) return 'The page is in his locked drawer';
  const want = (NORA_RIDDLE_ANSWER as Record<string, string>)[which];
  if (want && (answer ?? '').toUpperCase().replace(/\s/g, '') !== want) return which === 'hymns' ? 'The cash box stays shut' : which === 'adder' ? 'The drawer doesn\u2019t give' : 'Not that page';
  nr.rooms.push(which);
  const prize = NORA_RIDDLE_PRIZE[which];
  if (prize.keepsake) {
    unlock(n, prize.keepsake);
    if (!n.keepsakes.includes(prize.keepsake) && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(prize.keepsake);
  }
  if (which === 'window' && n.nora) n.nora.sightings++;
  say(n, 'good', NORA_RIDDLE_ROWS.find((r) => r[0]!.toLowerCase().includes(which === 'hymns' ? 'hymn' : which === 'adder' ? 'adding' : which === 'window' ? 'window' : 'private'))?.[2] ?? 'It opens.');
  if (which === 'ledger' && !nr.seen) { nr.seen = true; say(n, 'stop', 'He\u2019s alive. He\u2019s been alive the whole time. From tomorrow I\u2019m not looking for who drowned you, Dewey. I\u2019m looking for you.'); }
  return null;
}

// ---------- John Doe (Gameplay.md, Other playable characters; Script - John Doe) ----------

export const johnDrunkNow = (n: { john?: JohnNight }): boolean => (n.john?.drink ?? 0) >= FIGHT.drunkAt;
const johnSay = (n: Night, xs: readonly string[] | undefined): string | undefined => (xs?.length ? xs[int(n, 0, xs.length - 1)] : undefined);
const unparen = (s: string): string => s.replace(/^\([^)]*\)\s*/, '').trim();

/** Kessler's night, as the pencil line on John's map: a Signed John Doe note that landed last loop brings him there first. */
export function johnRoute(n: { run: Run }): RouteStop[] {
  const sg = n.run.john?.signed;
  const route = JOHN_ROUTE.map((r) => ({ ...r, kind: folded(n, r.kind) }));
  if (!sg) return route;
  return [{ kind: sg, from: SIGNED_FIRST.from, to: SIGNED_FIRST.to, card: '', line: '' }, ...route.filter((r) => r.from >= SIGNED_FIRST.to && r.kind !== sg)];
}
/** Where he is standing: the stop he walked to, or the one he was walking to when they caught him. */
const johnHere = (n: Night): { row: number; lane: Lane } | null => n.pending ?? (n.lane ? { row: n.row, lane: n.lane } : null);
/** Notes already left at the stop he's standing at (a Dead letter can take one back). */
export function johnNotesHere(n: Night): JohnNight['notes'] {
  const h = johnHere(n);
  return h && n.john ? n.john.notes.filter((x) => x.row === h.row && x.lane === h.lane) : [];
}

/** Move Drink on the map (0 to 10). Reaching 10 is a blackout. */
function johnDrink(n: Night, d: number, why: string): void {
  const jn = n.john!;
  const was = jn.drink;
  jn.drink = Math.max(0, Math.min(FIGHT.drinkMax, was + d));
  if (jn.drink === was) return;
  if (why) say(n, 'roll', `${why}: Drink ${d > 0 ? '+' : ''}${jn.drink - was} (now ${jn.drink}).`);
  if (was < FIGHT.drunkAt && jn.drink >= FIGHT.drunkAt) say(n, 'stop', 'The room’s got a nice tilt to it now. Everything I write from here comes out crooked.');
  if (was >= FIGHT.drunkAt && jn.drink < FIGHT.drunkAt) say(n, 'stop', 'The floor’s flat again. Damn it.');
  if (jn.drink >= FIGHT.drinkMax && opened(n.run, 'second')) johnBlackout(n);
}
/** Drink falls by 1 for every hour on the map. */
function johnDry(n: Night): void {
  const jn = n.john!;
  const h = Math.floor((n.clock - jn.dryAt) / 60);
  if (h <= 0) return;
  jn.dryAt += h * 60;
  johnDrink(n, -h * JOHN.hourDrop, h === 1 ? 'An hour on his feet' : `${h} hours on his feet`);
}

/** Drink 10: he loses half an hour (an hour the second time; never more than half with the watch) and wakes a stop or two further on. */
function johnBlackout(n: Night): void {
  const jn = n.john!;
  const mins = n.keepsakes.includes('stopped-watch') || !jn.haze ? JOHN.blackoutMinutes : JOHN.blackoutAgain;
  jn.haze++; jn.drink = JOHN.blackoutDrink; delete jn.blackoutDue;
  n.clock += mins; jn.dryAt = n.clock;
  say(n, 'bad', `Blackout. ${mins} minutes gone (Haze ${jn.haze}).`);
  const [hit, roll, rng] = rollChance(n.rng, JOHN.wrongNoteOdds); n.rng = rng;
  say(n, 'roll', `A note he doesn't remember: ${JOHN.wrongNoteOdds * 100}%. Roll ${roll.toFixed(3)}: ${hit ? 'yes' : 'no'}.`);
  if (hit) {
    jn.wrong++;
    const w = WRONG_NOTES[int(n, 0, WRONG_NOTES.length - 1)]!;
    say(n, 'bad', `In my pocket, a pencil stub worn down, and a napkin that says "${w[0]}". ${w[1]}`);
  }
  if (dawnCheck(n)) return;
  // He comes to a stop or two further on, somewhere he can walk on from.
  const last = n.map.rows.length - 1;
  const row = Math.min(last, n.row + int(n, 1, 2));
  if (row > n.row) {
    const here = n.map.rows[row - 1] ?? [];
    const pref = here.filter((s) => COMES_TO_KINDS.some((k) => k === s.kind));
    const pool = pref.length ? pref : here;
    const s = pool[int(n, 0, pool.length - 1)];
    if (s) {
      n.row = row; n.lane = s.lane; n.path.push([row, s.lane]); s.up = true;
      for (const x of n.map.rows[row] ?? []) x.up = true;
      const key = Object.keys(COMES_TO).find((k) => k.toLowerCase().startsWith(STOP_NAME[s.kind].toLowerCase().split(' ')[0]!)) ?? (s.kind === 'waterfront' ? 'Docks corner' : '');
      say(n, 'stop', mins > JOHN.blackoutMinutes ? COMES_TO['Any (60 minutes lost)']! : COMES_TO[key] ?? `${STOP_NAME[s.kind]}. I don't remember the walk.`);
    }
  }
  n.mode = { m: 'map' };
}

/** The tank at ten: the sergeant, the blotter (his hints), Shaw at the bars, Heat, and the route if the drain's open. */
function johnsNight(n: Night): void {
  const jr = n.run.john!, loop = n.run.loop;
  const poster = (n.run.unlocked ?? []).includes('wanted-poster');
  n.heat = opened(n.run, 'second') ? Math.max(0, (poster ? JOHN.heatPoster : JOHN.heatStart) - (jr.rooms.includes('tally') ? 1 : 0)) : 0; // nobody hunts him on loop 1
  for (const k of ['wanted-poster', 'dime'] as const) if ((n.run.unlocked ?? []).includes(k) && !n.keepsakes.includes(k) && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(k);
  if (jr.rooms.includes('brick') && !n.keepsakes.includes('stopped-watch') && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push('stopped-watch');
  const tank = johnTank(jr, loop);
  say(n, 'stop', tank.wake);
  say(n, 'stop', `The sergeant: ${tank.sarge}`);
  if (tank.shaw) say(n, 'stop', `Shaw, at the bars: ${tank.shaw}`);
  // The blotter: what happened to him last loop, then the first room he hasn't opened.
  for (const t of tank.blotter) say(n, 'stop', `The blotter: ${t}`);
  if (opened(n.run, 'second')) say(n, 'roll', `Heat starts at ${n.heat}.${poster ? ' (His wanted poster: a different fella.)' : ''}`);
  if (jr.signed) say(n, 'good', `${ROUTE_LINES['First time the pencil route shifts on the map']} The ${STOP_NAME[jr.signed].toLowerCase()} first, at ${clockLabel(SIGNED_FIRST.from)}.`);
  if (jr.rooms.includes('drain')) {
    const kinds = new Set(johnRoute(n).map((r) => r.kind));
    for (const row of n.map.rows) for (const s of row) if (kinds.has(s.kind)) s.up = true;
    say(n, 'good', ROUTE_LINES['Late loops, route in ink (after the drain riddle)']!);
  }
}

/** The quiet booth lives in the phone booth now (John, Pruitt): with Heat on, he can pull the door shut and lay low. */
export const canLayLow = (n: Night): boolean => mergedStopsFor(n.run.hero) && SIMPLE.boothInPhone && n.heat > 0;
function layLow(n: Night): void {
  n.clock += NIGHT.stopMinutes;
  addHeat(n, -NIGHT.boothHeat, 'Laying low in the booth');
  say(n, 'stop', 'I pull the door shut and let the street forget me for a while.');
  n.mode = { m: 'map' };
  dawnCheck(n);
}

/** John steps onto a stop: his line (by Drink), Kessler crossing his path, Charlie, the phone, the precinct. */
function johnArrive(n: Night, kind: StopKind): Event[] | null {
  const jn = n.john!, jr = n.run.john!;
  const tier = johnDrunkNow(n) ? 1 : 0;
  const line = JOHN_ARRIVE[kind]?.[tier]?.[n.run.loop >= 3 ? 1 : 0];
  if (line && kind !== 'fight') say(n, 'stop', line);
  const k = johnRoute(n).find((r) => r.kind === kind && n.clock >= r.from && n.clock <= r.to);
  if (k) {
    const K = JOHN_CAST.kessler ?? {};
    const pick = kind === 'precinct' && n.run.loop >= 3 ? K['On the precinct steps, late loops'] : jr.landedLast && n.run.loop >= 3 ? K['Loop 3 on, after a note changed his route'] : jr.landedLast ? K['On the street, after finding a note'] : K['At the pub, loop 1'];
    if (pick?.[0]) say(n, 'stop', `The tall one: ${unparen(pick[0])}`);
  }
  if (kind === 'darkroom') say(n, 'stop', `Charlie: ${unparen(n.run.loop >= 3 ? CHARLIE['Loop 3 on']! : CHARLIE['Charlie, first visit']!)}`);
  if (kind === 'phone') {
    n.clock += NIGHT.phoneMinutes;
    if (jn.dimeUsed && jn.stranger && !canLayLow(n)) { say(n, 'stop', 'The phone booth. Nobody on the line but the operator, and she’s heard enough from me.'); n.mode = { m: 'map' }; return []; }
    n.mode = { m: 'scene', k: 'john-phone' };
    return [];
  }
  if (kind === 'precinct') {
    if (!jr.rooms.includes('drain') && n.run.loop < JOHN.fallLoop) { say(n, 'stop', 'The precinct. I came out of there at ten. I’m not walking back in on my own two feet.'); n.mode = { m: 'map' }; return []; }
    n.mode = { m: 'scene', k: 'john-precinct' };
    return [];
  }
  return null;
}

/** What Kessler made of tonight's notes, for tomorrow: landed ones change his route and add to how far he believes John. */
export function johnRunAfter(n: Night): JohnRun {
  const jr = structuredClone(n.run.john!), jn = n.john!;
  const landed = jn.notes.filter((x) => x.landed).reduce((a, x) => a + x.n, 0);
  jr.landedLast = landed;
  jr.trust = Math.max(0, jr.trust + landed - jn.wrong);
  jr.wrongLast = jn.wrong > 0;
  const signed = [...jn.notes].reverse().find((x) => x.landed && x.signed);
  if (signed) jr.signed = signed.kind; else delete jr.signed;
  jr.lastFate = jn.stopped ? 'stopped' : n.crane && !n.craneSaved ? 'arrested' : 'none';
  return jr;
}
/** The tank at ten (Script, section 2): his tally line, the sergeant, Shaw at the bars from loop 2, and the blotter's hints. */
export function johnTank(jr: JohnRun, loop: number): { wake: string; sarge: string; shaw: string | null; blotter: string[] } {
  const i = Math.min(loop, 7) - 1;
  const hint = (start: string): string | undefined => BLOTTER.find((b) => b[0]!.startsWith(start))?.[1];
  const read: (string | undefined)[] = [];
  if (loop === 1) read.push(hint('First night'));
  else if (!opened({ loop, hero: 'john' }, 'chase')) read.push(undefined); // the notes for Kessler come later
  else {
    read.push(jr.lastFate === 'arrested' ? hint('Crane died') : jr.lastFate === 'stopped' ? hint('John stopped') : jr.landedLast < 2 && opened({ loop: loop - 1, hero: 'john' }, 'chase') ? hint('Fewer than 2') : undefined);
    if (!jr.landedLast && !jr.signed && opened({ loop: loop - 1, hero: 'john' }, 'chase')) read.push(hint('Kessler\'s route didn\'t change'));
    const room = !jr.rooms.includes('tally') ? 'The tally' : !jr.rooms.includes('brick') ? 'The loose brick' : !jr.rooms.includes('envelope') ? 'The property' : !jr.rooms.includes('drain') ? 'The drain' : null;
    if (room) read.push(hint(room));
  }
  return { wake: TANK_WAKE[i]!, sarge: SARGE[i]!, shaw: loop >= 2 ? SHAW_AT_BARS[i]! : null, blotter: read.filter((x): x is string => !!x) };
}
/** Find a nobody's line by the enemy's name (the drunk, the sailor, the cab driver...). */
function johnNobody<T>(table: Record<string, T>, encounter: string): T | undefined {
  const e = ENCOUNTERS[encounter]?.enemies[0];
  const name = e ? ENEMIES[e]!.name.toLowerCase() : '';
  return Object.entries(table).find(([k]) => name.includes(k.replace(/^the /i, '').split(' ')[0]!.toLowerCase()))?.[1];
}

/** The shared cast's lines as he sits down or squares up (Script, section 4). */
function johnOpeners(n: Night, src: FightSource, encounter: string): Event[] {
  const out: Event[] = [];
  const drunk = johnDrunkNow(n), loop = n.run.loop;
  if (encounter === 'catch') {
    const l = loop >= 3 ? johnSay(n, UNIFORMS['Loop 3 on']) : johnSay(n, UNIFORMS['Fight starts']);
    if (l) out.push({ t: 'say', who: 'them', text: l });
    return out;
  }
  if (src === 'killer') {
    const l = johnNobody(KILLER, encounter);
    if (l) out.push({ t: 'say', who: 'them', text: unparen(l) });
    return out;
  }
  const key = src === 'moreau' || (isSuspect(src) && src !== 'nobody') ? src : encounter === 'choirboy' ? 'choirboy' : encounter === 'coyle' ? 'coyle' : encounter;
  const cast = JOHN_CAST[key];
  if (cast && Object.keys(cast).length) {
    const was = n.run.failed?.[failKey(src, encounter)];
    const mine = was && was.loop < loop ? Object.entries(cast).find(([k]) => k.startsWith("John's opener") && k.includes(was.how === 'beat' ? 'beat' : 'walked')) : undefined;
    if (mine) out.push({ t: 'say', who: 'john', text: unparen(mine[1][0]!) });
    const open = (cast.Opener ?? cast['The fight starts'])?.[0];
    if (open) out.push({ t: 'say', who: 'them', text: unparen(open) });
    if (key === 'whitcomb' && loop >= 3 && cast['Second look (loop 3 on)']) out.push({ t: 'say', who: 'them', text: unparen(cast['Second look (loop 3 on)']![0]!) });
    if (key === 'vivian' && loop >= 3 && !drunk && cast['Kind (loop 3 on, sober)']) out.push({ t: 'say', who: 'them', text: unparen(cast['Kind (loop 3 on, sober)']![0]!) });
    if (drunk && cast['Not believed (drunk)']) out.push({ t: 'say', who: 'them', text: unparen(cast['Not believed (drunk)']![0]!) });
    if (loop >= DEJA_VU_LOOP && cast['Deja vu (loop 5)']) out.push({ t: 'say', who: 'them', text: unparen(cast['Deja vu (loop 5)']![0]!) });
    return out;
  }
  if (encounter === 'deacons-men') { const l = johnSay(n, DEACONS_MEN_TO_JOHN['Fight starts']); if (l) out.push({ t: 'say', who: 'them', text: l }); }
  const nob = johnNobody(JOHN_NOBODIES, encounter);
  if (nob && src === 'nobody') out.push({ t: 'say', who: 'them', text: loop >= DEJA_VU_LOOP ? nob.dejaVu : nob.opener });
  return out;
}

/** Everything a John fight changes on the map: Drink, the flask, notes left (and whether they land), catch fights, the killer, his suspects. */
function johnFought(n: Night, f: Fight, mode: Extract<Mode, { m: 'fight' }>, r: ReturnType<typeof fightResult>): Event[] | null {
  const jn = n.john!, jr = n.run.john!;
  if (r.drink !== undefined) { jn.drink = r.drink; jn.dryAt = n.clock; }
  if (r.flaskUsed) jn.flaskFull = false;
  if (r.blackout && opened(n.run, 'second')) jn.blackoutDue = true;
  // Notes he took back (a Dead letter): back in his deck.
  for (const uid of r.takenBack ?? []) {
    const i = jn.notes.findIndex((x) => x.uid === uid);
    if (i < 0) continue;
    const [x] = jn.notes.splice(i, 1);
    n.deck.push({ uid: x!.uid, id: x!.id, ...(x!.up ? { up: true } : {}) });
  }
  // Notes left: they stay at the stop (out of his deck tonight). They land if Kessler comes by before he leaves it.
  const h = johnHere(n);
  for (const x of r.notes ?? []) {
    if (!h) break;
    const kind = stopAt(n.map, h.row, h.lane)?.kind ?? 'fight';
    const visit = johnRoute(n).find((s) => s.kind === kind && n.clock < s.to);
    const landed = !!x.sure || !!visit;
    jn.notes.push({ kind, row: h.row, lane: h.lane, uid: x.uid, id: x.id, ...(x.up ? { up: true } : {}), n: x.n, clock: n.clock, landed, ...(x.sure ? { sure: true } : {}), ...(x.signed ? { signed: true } : {}) });
    n.deck = n.deck.filter((c) => c.uid !== x.uid);
    const name = CARDS[x.id]?.name ?? 'Note';
    const text = Object.entries(NOTE_TEXT).find(([k]) => k.startsWith(name))?.[1]?.[johnDrunkNow(n) && x.id !== LAST_NOTE ? 1 : 0];
    say(n, landed ? 'good' : 'stop', `A note left at the ${STOP_NAME[kind].toLowerCase()}${x.n > 1 ? ` (it counts as ${x.n})` : ''}${text ? `: "${text}"` : ''}. ${landed ? (visit ? `He'll be by before ${clockLabel(visit.to)}.` : 'This one gets there.') : ROUTE_LINES['A note didn\'t land']!}`);
    if (x.id === LAST_NOTE && landed && jr.rooms.includes('drain') && jr.trust + 1 >= JOHN.trustLastNote) {
      jn.lastNote = true;
      const L = JOHN_CAST.kessler?.["John's last note lands (The last note path)"];
      say(n, 'good', L?.[0] ? unparen(L[0]) : 'He’ll read it. This one, he’ll read.');
    }
  }
  // A catch fight costs an hour, win or lose (Coyle's net needle skips it, once a night).
  if (jn.catching) {
    delete jn.catching;
    if (r.outcome === 'won' && n.keepsakes.includes('net-needle') && !jn.needleUsed) { jn.needleUsed = true; say(n, 'good', 'The net needle through the cuff’s hinge. Gone before they’ve got the wagon in gear.'); }
    else { n.clock += JOHN.catchMinutes; say(n, 'bad', `${johnSay(n, UNIFORMS['They lose']) ?? ''} An hour in the back of a wagon, all the same.`.trim()); }
  }
  if (mode.src === 'killer') {
    if (r.outcome === 'won') {
      n.stats.fightsWon++; n.craneSaved = true; jn.stopped = true;
      const C = JOHN_CAST.crane?.['If John stops the killer'];
      if (C?.[0]) say(n, 'good', `Crane: ${unparen(C[0])}`);
      if (dawnCheck(n)) return [];
      n.fight = null;
      n.mode = { m: 'scene', k: 'john-crane' };
      return [];
    }
    if (r.outcome !== 'dawn') n.stats.fightsLost++;
    say(n, 'bad', 'A shot over the water. I’m on the boards. The old man isn’t getting up either.');
    if (r.outcome === 'knockedOut') n.clock += koSleep(n);
    delete n.later;
    return afterFight(n);
  }
  if ((mode.src === 'moreau' || (isSuspect(mode.src) && mode.src !== 'nobody')) && r.outcome === 'won' && !r.paidOff) {
    // His suspects talk, sober or not; the lie memories keep (napkins in his pocket). Vivian, broken sober and clean, leaves her handkerchief.
    for (const lie of r.honestLies) {
      const mem = LIE_MEMORIES[lie];
      if (mem && !n.run.memories.includes(mem)) {
        n.run.memories.push(mem); n.stats.memoriesEarned.push(mem);
        say(n, 'good', `${n.stats.memoriesEarned.length === 1 ? MORNING_AFTER['First one'] : MORNING_AFTER['Later ones']} (${CARDS[mem]!.name}.)`);
      }
    }
    n.stats.fightsWon++;
    if (mode.src === 'moreau') { n.moreau.broken = true; n.stats.moreau = 'broken'; }
    else { n.suspects[mode.src as SuspectId].broken = true; n.stats.suspects[mode.src as SuspectId] = 'broken'; }
    if (mode.src === 'vivian' && r.clean && jn.drink < FIGHT.drunkAt && !n.keepsakes.includes('handkerchief')) {
      unlock(n, 'handkerchief');
      if (n.keepsakes.length < keepsakeSlots(n)) { n.keepsakes.push('handkerchief'); say(n, 'good', JOHN_KEEPSAKE_LINE.handkerchief!); }
      else { n.drop = 'handkerchief'; say(n, 'stop', `${JOHN_KEEPSAKE_LINE.handkerchief!} I'm carrying four things already. One has to stay.`); }
    }
    if (dawnCheck(n)) return [];
    n.fight = null;
    n.mode = { m: 'reward', cards: rewardCards(n, 'interrogation'), why: `${mode.src === 'moreau' ? 'Moreau' : SUSPECTS[mode.src as SuspectId].short} talks. Take one.` };
    return [];
  }
  return null;
}

/** The drunk tank's riddles: the tally wall, the loose brick, the property envelope, then the drain. Only from the tank (before the first step). */
function johnRiddle(n: Night, which: JohnRiddle, answer: string | undefined): string | null {
  const jr = n.run.john!;
  if (!JOHN_RIDDLES.includes(which) || jr.rooms.includes(which)) return 'Already open';
  if (which === 'brick' && !jr.rooms.includes('tally')) return 'The brick won’t move with fingers';
  if (which === 'drain' && !(jr.rooms.includes('tally') && jr.rooms.includes('brick') && jr.rooms.includes('envelope'))) return 'Four bolts. Not yet';
  const want = (JOHN_RIDDLE_ANSWER as Record<string, string>)[which];
  if (want && (answer ?? '').toUpperCase().replace(/\s/g, '') !== want) return which === 'tally' ? 'Not that brick' : which === 'brick' ? 'The letters don’t spell it' : 'Not that year';
  jr.rooms.push(which);
  const prize = JOHN_RIDDLE_PRIZE[which];
  if (prize.keepsake) {
    unlock(n, prize.keepsake);
    if (!n.keepsakes.includes(prize.keepsake) && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(prize.keepsake);
  }
  if (which === 'tally') n.heat = Math.max(0, n.heat - 1);
  if (which === 'envelope') jr.trust++;
  if (which === 'drain') { const kinds = new Set(johnRoute(n).map((r) => r.kind)); for (const row of n.map.rows) for (const s of row) if (kinds.has(s.kind)) s.up = true; }
  const row = JOHN_RIDDLE_ROWS.find((r) => r[0]!.toLowerCase().includes(which === 'tally' ? 'tally' : which === 'brick' ? 'brick' : which === 'envelope' ? 'envelope' : 'drain'));
  say(n, 'good', row?.[2] ?? prize.text);
  return null;
}

// ---------- Harold Pruitt (Gameplay.md, Other playable characters; Script - Harold Pruitt) ----------

/** His voice tonight: 0 Clean, 1 Retained (the Deacon's column leads), 2 Befriended (the friend's leads). */
export const pruittTier = (n: { run: Run }): 0 | 1 | 2 => feesTier(n.run.pruitt?.deacon ?? 0, n.run.pruitt?.friend ?? 0);
const once = (n: Night, key: string): boolean => {
  const t = (n.run.pruitt!.taught ??= []);
  if (t.includes(key)) return false;
  t.push(key);
  return true;
};
const sayRows = (n: Night, rows: readonly (readonly string[])[] | undefined, kind: NightLine['kind'] = 'stop'): void => {
  for (const [who, line] of rows ?? []) if (line && !/^\(.*\)$/.test(line)) say(n, kind, `${who === 'Pruitt' ? '' : `${who}: `}${unparen(line)}`);
};

/** The Fees columns move (0 to 100, kept for good). Crossing 30, 50 and 70 shows the script's lines. */
function pruittFees(n: Night, deacon: number, friend: number, why: string): void {
  const pr = n.run.pruitt!;
  const was = { deacon: pr.deacon, friend: pr.friend };
  pr.deacon = Math.max(0, Math.min(100, pr.deacon + deacon));
  pr.friend = Math.max(0, Math.min(100, pr.friend + friend));
  if (pr.deacon === was.deacon && pr.friend === was.friend) return;
  say(n, 'roll', `${why}: Deacon ${pr.deacon}${pr.deacon !== was.deacon ? ` (${pr.deacon > was.deacon ? '+' : ''}${pr.deacon - was.deacon})` : ''}, Friend ${pr.friend}${pr.friend !== was.friend ? ` (${pr.friend > was.friend ? '+' : ''}${pr.friend - was.friend})` : ''}.`);
  if (was.deacon < PRUITT.shadowAt && pr.deacon >= PRUITT.shadowAt) say(n, 'bad', FEES_MOVES['Deacon column passes 30']![0]!);
  for (const at of PRUITT.friendShows) if (was.friend < at && pr.friend >= at) say(n, 'good', FEES_MOVES[`Friend column passes ${at}`]![0]!);
}

/** Facts go on the record (they stay across loops). The first one plays the script's beat. */
function onRecord(n: Night, facts: readonly number[], who: string): void {
  const pr = n.run.pruitt!;
  for (const x of facts) {
    if (pr.record.includes(x)) continue;
    pr.record.push(x);
    const f = SEALED_FACTS[x - 1]!;
    say(n, 'good', `On the record, fact ${x}: "${f.says[who] ?? f.crane}"`);
  }
  if (facts.length && once(n, 'fact')) sayRows(n, PRUITT_OPENING.fact, 'good');
}

/** 10:00 on Coyle's pier: the confession on loop 1 (it teaches by story), Crane's later-loop line, then what the attorney room gave him. */
function pruittsNight(n: Night): void {
  const pr = n.run.pruitt!, loop = n.run.loop;
  if (loop === 1) { sayRows(n, PRUITT_OPENING.pier); sayRows(n, PRUITT_OPENING.pierTells); sayRows(n, PRUITT_OPENING.pierRule); }
  else say(n, 'stop', `Crane: ${unparen(PRUITT_CAST.crane?.[loop >= 4 ? 'Loop 4 on' : 'Loop 2 on, at 10:00']?.[0] ?? 'You my lawyer?')}`);
  if (opened(n.run, 'second')) say(n, 'stop', `${FEES_TIER_NAME[pruittTier(n)]}. Deacon ${pr.deacon}, Friend ${pr.friend}. ${pr.record.length} of ${FACT_COUNT} facts on the record.`);
  if (pr.rooms.includes('book') && !n.keepsakes.includes('visitors-pass') && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push('visitors-pass');
  for (const k of ['steno-pencil', 'loupe', 'calling-card'] as const) if ((n.run.unlocked ?? []).includes(k) && !n.keepsakes.includes(k) && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(k);
  if (pr.rooms.includes('transcript')) for (const row of n.map.rows) for (const s of row) if (s.kind === 'darkroom') s.up = true;
}

/** The attorney room at dawn (Script, section 2): Abrams behind the glass, the room's line, and the friend's note (his hints). */
export function pruittRoom(run: Run, loop: number): { abrams: [string, string]; room: string; note: { text: string; reply: string; hand: boolean } | null; money: string } {
  const pr = run.pruitt ?? { record: [], deacon: 0, friend: 0, rooms: [] };
  const i = Math.min(loop, ABRAMS_GLASS.length) - 1;
  const row = (start: string): string[] | undefined => FRIEND_NOTES.find((r) => r[0]!.startsWith(start));
  const has = (x: number): boolean => pr.record.includes(x);
  const rooms = pr.rooms;
  let pick: string[] | undefined;
  if (loop === 1) pick = undefined;
  else if (pr.record.length < 2) pick = row('Fewer than 2');
  else if (!pr.walked && opened({ loop, hero: 'pruitt' }, 'chase')) pick = row('No witness');
  else if (!has(1) && !has(2)) pick = row('Facts 1 and 2');
  else if (!rooms.includes('book')) pick = row('The sign-in book');
  else if (!rooms.includes('glass')) pick = row('The frosted glass');
  else if (!rooms.includes('transcript')) pick = row('The transcript');
  else if (!rooms.includes('lining')) pick = row('The cigarette case');
  else if (pr.friend >= PRUITT.friendShows[1] && !pr.friendMet) pick = row('Friend column 50');
  const first = row('First night');
  return {
    abrams: [unparen(ABRAMS_GLASS[i]![0]!), unparen(ABRAMS_GLASS[i]![1]!)],
    room: ATTORNEY_ROOM[Math.min(loop, ATTORNEY_ROOM.length) - 1]!,
    note: pick ? { text: pick[1]!.replace(/^"|"$/g, ''), reply: pick[2]!, hand: pr.friend >= PRUITT.friendShows[0] } : null,
    money: first?.[2] ?? '',
  };
}

/** The two envelopes, before the first step: the Deacon's on the pier, the friend's under the attorney-room door. */
function pruittEnvelope(n: Night, which: 'deacon' | 'friend'): string | null {
  const pn = n.pruitt!;
  if (!opened(n.run, 'second')) return 'Not tonight';
  if (which === 'deacon') {
    if (pn.deaconEnv) return 'Already in my coat';
    pn.deaconEnv = true;
    n.cash += PRUITT.deaconEnvelope.cash; n.stats.cashEarned += PRUITT.deaconEnvelope.cash;
    if (once(n, 'deaconEnv')) sayRows(n, PRUITT_OPENING.pierEnvelope); else say(n, 'stop', FEES_MOVES['He takes a Deacon envelope']![int(n, 0, 1)] ?? '');
    say(n, 'good', `The Deacon's envelope: $${PRUITT.deaconEnvelope.cash}.`);
    pruittFees(n, PRUITT.deaconEnvelope.deacon, 0, 'The Deacon’s money');
    return null;
  }
  if (pn.friendEnv) return 'Already in my coat';
  pn.friendEnv = true;
  n.cash += PRUITT.friendEnvelope.cash; n.stats.cashEarned += PRUITT.friendEnvelope.cash;
  if (once(n, 'friendEnv')) sayRows(n, PRUITT_OPENING.envelope); else say(n, 'stop', FEES_MOVES['He takes the friend\'s envelope']![0]!);
  say(n, 'good', `The friend's envelope: $${PRUITT.friendEnvelope.cash}.`);
  pruittFees(n, 0, PRUITT.friendEnvelope.friend, 'The friend’s money');
  return null;
}

/** The attorney room's riddles: the sign-in book, the frosted glass, the transcript box, then the cigarette case's lining. */
function pruittRiddle(n: Night, which: PruittRiddle, answer: string | undefined): string | null {
  const pr = n.run.pruitt!;
  if (!PRUITT_RIDDLES.includes(which) || pr.rooms.includes(which)) return 'Already open';
  if (which === 'transcript' && !pr.rooms.includes('glass')) return 'Twelve hundred pages. Which one?';
  if (which === 'lining' && !(['book', 'glass', 'transcript'] as const).every((x) => pr.rooms.includes(x))) return 'It’s only a lining. Not yet';
  const want = (PRUITT_RIDDLE_ANSWER as Record<string, string>)[which];
  const got = (answer ?? '').replace(/[^0-9]+/g, ',').replace(/^,|,$/g, '');
  if (want && got !== want) return which === 'book' ? 'I came those Thursdays' : which === 'glass' ? 'Backwards, it says something else' : 'Not that page';
  pr.rooms.push(which);
  const prize = PRUITT_RIDDLE_PRIZE[which];
  if (prize.keepsake) {
    unlock(n, prize.keepsake);
    if (!n.keepsakes.includes(prize.keepsake) && n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(prize.keepsake);
  }
  if (which === 'transcript') for (const r of n.map.rows) for (const s of r) if (s.kind === 'darkroom') s.up = true;
  const row = PRUITT_RIDDLE_ROWS.find((r) => r[0]!.toLowerCase().includes(which === 'book' ? 'sign-in' : which === 'glass' ? 'glass' : which === 'transcript' ? 'transcript' : 'lining'));
  say(n, 'good', row?.[2] ?? prize.text);
  return null;
}

/** Crane says it in front of the witness: 2 sealed facts on the record (3 with Edith's steno machine). */
function craneHeard(n: Night): void {
  const pn = n.pruitt!, pr = n.run.pruitt!, w = pn.witness!;
  const key = w === 'keane' ? 'A priest (Father Keane)' : w === 'edith' ? 'The court reporter (Edith Pell)' : 'Vivian Lark';
  say(n, 'stop', `Crane: ${unparen(CRANE_WITNESS.Before ?? '')}`);
  say(n, 'stop', unparen(WITNESS_WALK[key]?.pier ?? ''));
  const k = w === 'edith' ? PRUITT.craneFactsEdith : PRUITT.craneFacts;
  const facts = SEALED_FACTS.map((x) => x.n).filter((x) => !pr.record.includes(x)).slice(0, k);
  onRecord(n, facts, 'crane');
  say(n, 'stop', `Crane: ${unparen(CRANE_WITNESS.After ?? '')}`);
  say(n, 'good', unparen(WITNESS_WALK[key]?.after ?? ''));
  pn.walked = true; pn.witness = null; pr.walked = true;
}

/** Pruitt steps onto a stop: his line by Fees tier, the friend, Edith, the phone booth, and the witness walk on the pier. */
function pruittArrive(n: Night, kind: StopKind): Event[] | null {
  const pn = n.pruitt!, pr = n.run.pruitt!;
  if (n.clock >= PRUITT.hearing && !pn.heard && opened(n.run, 'second')) {
    // Five o'clock: wherever he was walking, he walks to the night judge's house.
    say(n, 'stop', PRUITT_ARRIVE.judge?.[pruittTier(n)]?.[n.run.loop >= 3 ? 1 : 0] ?? 'The night judge\u2019s house.');
    n.mode = { m: 'scene', k: 'pruitt-judge' };
    return [];
  }
  const line = PRUITT_ARRIVE[kind]?.[pruittTier(n)]?.[n.run.loop >= 3 ? 1 : 0];
  if (line) say(n, 'stop', line);
  if (kind === 'darkroom') say(n, 'stop', `Edith: ${unparen(n.run.loop >= 3 ? EDITH['Loop 3 on']! : EDITH['Edith, first visit']!)}`);
  // The friend: from Friend 70 (20 with the case-lining proof), Kessler is on his route, and Pruitt can sit down with him.
  const ready = pr.friend >= PRUITT.friendShows[2] || (pr.rooms.includes('lining') && pr.friend >= PRUITT.friendProof);
  const k = ready && !pn.friendMet && FRIEND_ROUTE.find((r) => folded(n, r.kind) === kind && n.clock >= r.from && n.clock <= r.to);
  if (k) {
    pn.friendMet = true; pr.friendMet = true;
    const K = PRUITT_CAST.kessler ?? {};
    say(n, 'stop', `Kessler: ${unparen(K['First meeting (Friend 70+, at a stop)']?.[0] ?? '')}`);
    say(n, 'stop', `Kessler: ${unparen(K['Pruitt asks why']?.[0] ?? '')}`);
    if (pr.rooms.includes('lining')) say(n, 'stop', `Kessler: ${unparen(K['Pruitt says he knows (after the case lining)']?.[0] ?? '')}`);
    n.mode = { m: 'scene', k: 'pruitt-friend' };
    return [];
  }
  if (kind === 'phone') {
    n.clock += NIGHT.phoneMinutes;
    if (pn.stranger && !canLayLow(n)) { say(n, 'stop', 'The phone booth. A dial tone, and somebody else’s cigarette in the tray.'); n.mode = { m: 'map' }; return []; }
    n.mode = { m: 'scene', k: 'pruitt-phone' };
    return [];
  }
  if (kind === 'precinct') { say(n, 'stop', 'The precinct. Nothing I can say in there that I’m allowed to say.'); n.mode = { m: 'map' }; return []; }
  if (kind === 'waterfront' && pn.witness && !pn.walked && n.clock < NIGHT.crane && !n.craneSaved) {
    // The Deacon's men break up the walk from Deacon 30 (beat them and the walk goes on).
    if (pr.deacon >= PRUITT.shadowAt && !pn.menMet) {
      pn.menMet = true;
      say(n, 'bad', `${unparen(CRANE_WITNESS['If the Deacon\'s men break it up'] ?? '')}`);
      n.pending = { row: n.row, lane: n.lane! };
      n.path.pop(); n.stats.stops--;
      return begin(n, 'deacons-men', 'street');
    }
    if (n.coyleDown) { craneHeard(n); n.mode = { m: 'map' }; return []; }
  }
  return null;
}

/** The shared cast as they sit down or square up (Script, section 4). */
function pruittOpeners(n: Night, src: FightSource, encounter: string): Event[] {
  const out: Event[] = [];
  const loop = n.run.loop, pr = n.run.pruitt!;
  if (src === 'street' && once(n, 'street')) {
    for (const [who, line] of [...(PRUITT_OPENING.street ?? []), ...(PRUITT_OPENING.streetHalf ?? [])]) if (!/^\(.*\)$/.test(line!)) out.push({ t: 'say', who: who === 'Pruitt' ? 'pruitt' : 'them', text: unparen(line!) });
  }
  if (encounter === 'deacons-men') {
    const l = pr.deacon >= PRUITT.shadowAt ? DEACONS_MEN_TO_PRUITT['Shadowing (Deacon column 30+)'] : DEACONS_MEN_TO_PRUITT['Fight starts'];
    if (l?.length) out.push({ t: 'say', who: 'them', text: l[int(n, 0, l.length - 1)]! });
    return out;
  }
  const key = src === 'moreau' || (isSuspect(src) && src !== 'nobody') ? src : encounter === 'choirboy' ? 'choirboy' : encounter === 'coyle' ? 'coyle' : '';
  const cast = key ? PRUITT_CAST[key] : undefined;
  if (cast) {
    const was = n.run.failed?.[failKey(src, encounter)];
    const mine = was && was.loop < loop ? Object.entries(cast).find(([k]) => k.startsWith("Pruitt's opener") && k.includes(was.how === 'beat' ? 'beat' : 'walked')) : undefined;
    if (mine) out.push({ t: 'say', who: 'pruitt', text: unparen(mine[1][0]!) });
    const open = (cast.Opener ?? cast['The fight starts'])?.[0];
    if (open) out.push({ t: 'say', who: 'them', text: unparen(open) });
    if (key === 'deacon' && pr.deacon >= PRUITT.shadowAt && cast['Leverage, to him']) out.push({ t: 'say', who: 'them', text: unparen(cast['Leverage, to him']![int(n, 0, cast['Leverage, to him']!.length - 1)]!) });
    if (loop >= DEJA_VU_LOOP && cast['Deja vu (loop 5)']) out.push({ t: 'say', who: 'them', text: unparen(cast['Deja vu (loop 5)']![0]!) });
    return out;
  }
  const nob = johnNobody(PRUITT_NOBODIES, encounter);
  if (nob && src !== 'ambush') out.push({ t: 'say', who: 'them', text: loop >= DEJA_VU_LOOP ? nob.dejaVu : nob.opener });
  return out;
}

/** What a Pruitt fight changes on the map: the Fees columns, facts on the record, the pass, the walk, his suspects. */
function pruittFought(n: Night, mode: Extract<Mode, { m: 'fight' }>, r: ReturnType<typeof fightResult>): Event[] | null {
  const pn = n.pruitt!;
  if (r.deacon || r.friend) pruittFees(n, r.deacon ?? 0, r.friend ?? 0, 'Billable');
  if (r.passUsed) pn.passUsed = true;
  const who = mode.src === 'moreau' || isSuspect(mode.src) ? mode.src : '';
  if (r.said?.length) onRecord(n, r.said, who);
  // The Deacon's men on the pier: lose, and the witness goes home.
  if (n.fight?.encounter === 'deacons-men' && pn.witness && !pn.walked) {
    if (r.outcome !== 'won') {
      say(n, 'bad', `${DEACONS_MEN_TO_PRUITT['They break up the witness walk']?.[0] ?? 'Everybody home.'} ${WITNESS_NAME[pn.witness]} goes home in their cab.`);
      pn.witness = null; n.pending = null;
    } else say(n, 'good', DEACONS_MEN_TO_PRUITT['They lose']?.[int(n, 0, 1)] ?? 'They step back.');
    return null;
  }
  if (who && r.outcome === 'won' && !r.paidOff) {
    n.stats.fightsWon++;
    if (who === 'moreau') { n.moreau.broken = true; n.stats.moreau = 'broken'; }
    else { n.suspects[who as SuspectId].broken = true; n.stats.suspects[who as SuspectId] = 'broken'; }
    // Broken cleanly (DRAFT: with a fact said in the same fight): Moreau's loupe, Vivian's calling card.
    const drop = r.said?.length ? (who === 'moreau' ? 'loupe' : who === 'vivian' ? 'calling-card' : null) : null;
    if (drop && !n.keepsakes.includes(drop)) {
      unlock(n, drop);
      if (n.keepsakes.length < keepsakeSlots(n)) { n.keepsakes.push(drop); say(n, 'good', PRUITT_KEEPSAKE_LINE[drop]!); }
      else { n.drop = drop; say(n, 'stop', `${PRUITT_KEEPSAKE_LINE[drop]!} I carry four things already. One has to stay.`); }
    }
    if (dawnCheck(n)) return [];
    n.fight = null;
    n.mode = { m: 'reward', cards: rewardCards(n, 'interrogation'), why: `${who === 'moreau' ? 'Moreau' : SUSPECTS[who as SuspectId].short} talks. Take one.` };
    return [];
  }
  return null;
}

// ---------- stops ----------

function stopAction(n: Night, s: StopState, a: Extract<NightAction, { t: 'stop' }>): string | Event[] {
  const pay = (): void => { if (!s.paid && SERVICE.includes(s.kind)) { s.paid = true; if (n.boon?.freeStops) n.boon.freeStops--; else n.clock += NIGHT.stopMinutes; } }; // Fast feet: no time
  const spend = (cost: number): boolean => { if (n.cash < cost) return false; n.cash -= cost; return true; };
  const card = (): CardInst | undefined => n.deck.find((c) => c.uid === a.uid);

  if (a.do === 'question') {
    const id = a.id as SuspectId;
    if (!SUSPECTS[id]) return 'Nobody by that name';
    const stage = suspectAt(n, id, s.kind);
    if (stage < 0 || !s.who.includes(id)) return `${SUSPECTS[id].short} is not here`;
    if (SUSPECTS[id].schedule[stage]!.back && !n.choirboyDown && !bossPlaces(n.run.hero)) return 'The Choirboy is on the back room door'; // Dec 18: Kessler's Choirboy trains at the gym; beat him there and the back room is a free talk
    const opened = id === 'deacon' && n.choirboyDown && !!SUSPECTS[id].schedule[stage]!.back; // you fought your way to his door: the back room is a free talk (round 3)
    if (id !== 'nobody' && !opened && n.slots?.talk && !n.ray && !n.nora && !n.john && !n.pruitt) return `${CAP_TALK} (${n.slots.talk === 'moreau' ? 'Moreau' : SUSPECTS[n.slots.talk as SuspectId]?.short ?? n.slots.talk})`;
    if (id === 'nobody' && n.slots?.bossLost) return CAP_BOSS;
    if (dawnCheck(n)) return [];
    if (id === 'nobody' && n.run.guard && !n.guardDown) {
      say(n, 'stop', `${ENCOUNTERS[n.run.guard]!.name} steps out of the fog between you and him. Somebody is paying for tonight's killer to get home.`);
      return begin(n, n.run.guard, 'guard');
    }
    if (id === 'nobody') {
      const enc = nobodyEncounter(n.run);
      say(n, 'stop', `${ENEMIES[enc]!.name} is still on the pier. You put him on a crate and sit down across from him.`);
      return begin(n, enc, id, stage);
    }
    say(n, 'stop', `You sit down across from ${SUSPECTS[id].name}.`);
    // Another chair at the table: from loop 3 a third bodyguard sits in, in the back room only.
    return begin(n, deaconChair(n, id, stage) ? 'deacon-back' : id, id, stage);
  }
  if (a.do === 'choirboy' && (bossPlaces(n.run.hero) ? s.kind === 'gym' : s.kind === 'jazz')) {
    if (n.choirboyDown) return 'The Choirboy is already down';
    if (s.kind === 'gym') { say(n, 'stop', 'The Choirboy is working the heavy bag, humming a hymn. He stops when he sees you, and wraps his hands.'); thinPlaces(n, ['gym']); n.backTo = s; }
    else { say(n, 'stop', 'You walk up to the back room door. The Choirboy stops humming.'); n.backTo = s; } // win, and you're still in the club: the back room is open (playtest Dec 13: you couldn't get back to the Deacon)
    return begin(n, 'choirboy', 'choirboy');
  }
  if (a.do === 'twist') return stopTwist(n, s);
  if (a.do === 'tail') return stopTail(n, s, a.id);
  if (a.do === 'witness') {
    // Pruitt: ask a witness to walk to the pier with him (once a night, before 3:15).
    if (!n.pruitt || !opened(n.run, 'chase')) return 'Not tonight';
    const w = (Object.keys(WITNESS_AT) as Witness[]).find((x) => WITNESS_AT[x] === s.kind);
    if (!w || (w === 'vivian' && !s.who.includes('vivian'))) return 'Nobody here to ask';
    if (n.pruitt.walked || n.pruitt.witness) return n.pruitt.witness ? 'Somebody is already on my arm' : 'Crane has said it once tonight';
    if (n.crane) return 'Too late. The old man is dead';
    pay();
    n.pruitt.witness = w;
    say(n, 'stop', `${WITNESS_NAME[w]}: ${unparen(WITNESS_WALK[WITNESS_NAME[w] === 'Father Keane' ? 'A priest (Father Keane)' : WITNESS_NAME[w] === 'Edith Pell' ? 'The court reporter (Edith Pell)' : 'Vivian Lark']?.agree ?? 'Yes.')}`);
    n.mode = { m: 'map' };
    return [];
  }
  switch (`${s.kind}/${a.do}`) {
    case 'waterfront/coyle': {
      if (n.coyleDown) return 'Coyle is already down';
      if (n.clock >= NIGHT.crane) return 'Too late for that';
      say(n, 'stop', 'You walk out along Coyle’s pier. "Nobody sees the old man. Turn around, copper."');
      if (bossPlaces(n.run.hero)) n.backTo = s; // Dec 18: lose, and you can try him again before 3:15
      return begin(n, 'coyle', 'coyle');
    }
    case 'beat/shaw': {
      if (n.shawBeat || n.shawDown) return 'Mickey has gone home for the night';
      n.shawOut = true; n.backTo = s;
      thinPlaces(n, ['beat']); // most of his later corners drop off the map, like the Choirboy's gyms
      say(n, 'stop', 'Mickey Shaw steps out from the call box, pulling his gloves on. "Go home, Walt. Last time I ask nice."');
      return begin(n, 'shaw-patrol', 'street');
    }
    case 'precinct/turnin': {
      if (n.run.accused !== 'him' || n.clock < NIGHT.crane) return 'Not yet';
      if (n.slots?.bossLost) return CAP_BOSS;
      say(n, 'stop', 'You go up the steps and in. A desk sergeant, a form. Before you can say it, the man you used to be is sitting across the desk.');
      return begin(n, 'old-self-denial', 'final', 0);
    }
    case 'waterfront/wait': {
      if (n.clock >= NIGHT.crane) return 'It is past 3:15 already';
      n.clock = NIGHT.crane;
      if (n.tail) n.tail.known = true;
      s.who = whoIsAt(n, 'waterfront');
      for (const id of s.who) if (!n.run.sightings.includes(`${id}@waterfront`)) n.run.sightings.push(`${id}@waterfront`);
      s.note = '3:15. A shout on the pier, then a splash. Crane is dead, ten yards from you, and the man who did it is still standing there.';
      n.crane = true;
      n.log.push({ clock: NIGHT.crane, kind: 'bad', text: '3:15. On the waterfront, Crane is dead. You were there, and still too late.' });
      break;
    }
    case 'pub/drink': {
      // John: a drink at the bar. It fills the flask too.
      if (!n.john) return 'Not tonight';
      if (n.cash < JOHN.barPrice) return 'Not enough cash';
      n.cash -= JOHN.barPrice; pay();
      n.john.flaskFull = true;
      say(n, 'stop', 'Charlie\u2019s cousin pours. I don\u2019t ask for the bottle. I fill the flask from it anyway.');
      johnDrink(n, JOHN.barDrink, 'A drink at the bar');
      if (n.mode.m === 'map') return [];
      break;
    }
    case 'studio/interrogate': case 'pub/interrogate': {
      const place = s.kind === 'studio' ? 'studio' : 'pub', stage = moreauAt(n, place);
      if (stage < 0 || !s.moreau) return 'Moreau is not here';
      if (s.kind === 'pub' && s.used) return 'You have had your one thing at the pub';
      if (n.slots?.talk && !n.ray && !n.nora && !n.john && !n.pruitt) return `${CAP_TALK} (${n.slots.talk === 'moreau' ? 'Moreau' : SUSPECTS[n.slots.talk as SuspectId]?.short ?? n.slots.talk})`;
      pay(); s.used = true;
      if (dawnCheck(n)) return [];
      say(n, 'stop', `You sit Moreau down at the ${place}.`);
      return begin(n, 'moreau', 'moreau', stage);
    }
    case 'pub/gossip':
      if (s.used) return 'You have had your one thing at the pub';
      pay(); s.used = true; n.moreau.gossip = true;
      s.note = 'The barman talks. Next time you face Moreau, you will see his first two moves.';
      break;
    case 'pub/cardgame': {
      if (s.used) return 'You have had your one thing at the pub';
      if (!unlocked(n.run, 'cardGame')) return 'No game tonight. The sailors are still sober'; // simplify part 5: from loop 2
      if (!spend(NIGHT.cardGameBet)) return `The sailors want $${NIGHT.cardGameBet} on the table`;
      pay(); s.used = true; (n.run.stopMemo ??= {}).pub = 'cardgame';
      const [win, roll, rng] = rollChance(n.rng, NIGHT.cardGameWin);
      n.rng = rng;
      say(n, 'roll', `The card game: ${NIGHT.cardGameWin * 100}% to win. Roll ${roll.toFixed(3)}: ${win ? 'won' : 'lost'}.`);
      if (!win) { s.note = `The sailors take your $${NIGHT.cardGameBet}.`; break; }
      const cards = rollCards(n, [['photo', 1]], [() => true, () => true, () => true], 'Card game winnings');
      const [silver, roll2, rng2] = rollChance(n.rng, NIGHT.cardGameSilver);
      n.rng = rng2;
      say(n, 'roll', `A silver print on the table: ${NIGHT.cardGameSilver * 100}%. Roll ${roll2.toFixed(3)}: ${silver ? 'yes' : 'no'}.`);
      if (silver) {
        const pool = silverOf(n);
        cards[int(n, 0, cards.length - 1)] = { id: pool[int(n, 0, pool.length - 1)]!.id };
      }
      if (dawnCheck(n)) return [];
      n.mode = { m: 'reward', cards, why: 'You clean the sailors out. Take one.' };
      return [];
    }
    case 'pub/barfight':
      if (s.used) return 'You have had your one thing at the pub';
      pay(); s.used = true; (n.run.stopMemo ??= {}).pub = 'barfight';
      if (dawnCheck(n)) return [];
      chosenFightHeat(n, 'A bar fight');
      return begin(n, 'dock-thug', 'bar');
    case 'chapel/remove': {
      const c = card();
      if (s.used) return 'One card a visit';
      if (!c) return 'Pick a card';
      if (isCurse(c.id)) return `${CARDS[c.id]!.name} can’t be removed`;
      pay(); s.used = true;
      n.deck = n.deck.filter((x) => x !== c);
      s.note = `${CARDS[c.id]!.name} is gone from your deck.`;
      if (c.id === 'lean-on-him' && !n.run.once?.leanLeft) { (n.run.once ??= {}).leanLeft = true; say(n, 'stop', 'The first time you leave Lean on him on the chapel rail. The candles don’t flicker. You almost wish they had.'); }
      break;
    }
    case 'chapel/heal': case 'doctor/heal': {
      // the doctor was folded into the chapel (Dec 13): the deacon patches you up, for the poor box
      if (s.kind === 'chapel' ? s.sold.includes('heal') : s.used) return 'He has done what he can';
      const count = wounds(n).length;
      if (!count) return 'You have no Wounds';
      if (s.kind === 'chapel' && !spend(price(n, PRICE.patch))) return 'Not enough cash for the poor box';
      pay(); if (s.kind === 'chapel') s.sold.push('heal'); else s.used = true;
      n.deck = n.deck.filter((c) => c.id !== 'wound');
      s.note = `${s.kind === 'chapel' ? 'The deacon at the rail stitches you up' : 'The doctor stitches you up'}: ${count} Wound${count === 1 ? '' : 's'} removed.`;
      break;
    }
    case 'gym/upgrade': case 'darkroom/upgrade': {
      const c = card();
      if (s.kind === 'gym' && bossPlaces(n.run.hero)) return 'The gym is the Choirboy’s. Train at the darkroom'; // Dec 19: a boss's place is only his
      if (s.upgrades >= 2) return 'Two upgrades a visit at most';
      if (!c || !canUpgradeAt(c, s.kind as 'gym' | 'darkroom')) return "That card can't be upgraded here";
      let lit = '';
      if (s.upgrades === 0) pay(); else n.clock += NIGHT.secondUpgradeMinutes;
      s.upgrades++;
      c.up = true;
      s.note = `${lit}${CARDS[c.id]!.name} is upgraded.${s.upgrades === 1 ? ` Stay ${NIGHT.secondUpgradeMinutes} more minutes to upgrade a second card.` : ''}`;
      break;
    }
    case 'darkroom/fuse': case 'darkroom/push': {
      // Darkroom finishes (Gameplay.md): they use the second-upgrade slot, 10 more minutes.
      const c = card();
      // Dec 18 (the person: Fuse "didn't work"): it hid behind develop-one-first, then SECOND ONE. Fuse is now a first
      // print on its own (the visit's minutes) or the second one (the second's minutes).
      if (a.do === 'push' && s.upgrades !== 1) return s.upgrades === 0 ? 'Develop one card first' : 'Two prints a visit at most';
      if (s.upgrades >= 2) return 'Two prints a visit at most';
      if (!c || !canFinish(c)) return "That card can't take a finish";
      const name = CARDS[c.id]!.name;
      if (!unlocked(n.run, 'fuse')) return 'Not tonight'; // simplify part 5: Fuse from loop 3
      if (a.do === 'push' && SIMPLE.fuseOnly) return 'Push it is gone'; // simplify #24
      if (a.do === 'fuse') {
        const twin = fuseTwin(n.deck, c);
        if (!twin) return 'Fuse needs two copies of the same card';
        n.deck = n.deck.filter((x) => x !== twin);
        if (twin.up) c.up = true;
        c.finish = 'double';
        s.note = n.ray ? `${TYPING_POOL['Carbon copy']} ${name} has a carbon copy.` : n.nora ? `${PRINTER['Two-colour print']} ${name}: a two-colour print.` : `Two negatives on one print: ${name} is double-exposed.`;
      } else {
        if (!c.up) return 'Only a developed (upgraded) card can be pushed';
        const roll = int(n, 1, 3);
        if (roll === 1) { c.finish = 'solar'; s.note = n.ray ? `${TYPING_POOL['Red ribbon']} ${name}, in red.` : n.nora ? `${PRINTER['Gilt edge']} ${name}, gilt-edged.` : `${name} comes out solarized.`; }
        else if (roll === 2) { c.finish = 'fog'; if (n.nora) delete c.fades; else c.fades = true; s.note = n.ray ? `${TYPING_POOL['Struck out']} ${name}, struck out.` : n.nora ? `${PRINTER.Overprinted} ${name}, overprinted.` : `${name} comes out fogged.`; }
        else { c.was = c.id; c.id = 'wound'; c.up = false; c.finish = 'ruined'; delete c.fades; s.note = n.ray ? `The page jams and tears in the platen. ${name} is ruined: a Wound for the night.` : n.nora ? `The plate slips and smears. ${name} is ruined: a Wound for the night.` : `${name} goes black in the tray. Ruined: a Wound for the night.`; }
      }
      if (n.pruitt) {
        // Edith's finishes: Certified copy (Fuse), Read back / Stricken from the record (Push).
        s.note = c.finish === 'double' ? `${EDITH['Certified copy']} ${name}: a certified copy.` : c.finish === 'solar' ? `${EDITH['Read back']} ${name}, read back.` : c.finish === 'fog' ? `${EDITH['Stricken from the record']} ${name}, stricken.` : s.note;
        if (n.run.pruitt?.rooms.includes('transcript') && !n.pruitt.edithFree) { n.pruitt.edithFree = true; s.upgrades++; s.note += ' She doesn\u2019t charge me the time.'; break; }
      }
      if (s.upgrades === 0) pay(); else n.clock += NIGHT.secondUpgradeMinutes;
      s.upgrades++;
      break;
    }
    case 'evidence/take': {
      const o = s.cards[a.i ?? -1];
      if (s.used || !o) return 'One card a visit';
      pay(); s.used = true; o.sold = true;
      addCard(n, o.id);
      s.note = `You sign out ${CARDS[o.id]!.name}.`;
      break;
    }
    case 'booth/sit':
      if (s.used) return 'You have had your quiet minute';
      pay(); s.used = true;
      if (n.heat > 0) { addHeat(n, -NIGHT.boothHeat, 'The quiet booth'); s.note = `You lie low. Heat is down to ${n.heat}.`; }
      else { const g = goalOf(n.run, n.clock, n.slots?.talk); s.note = g.text ? `Nobody is looking for you. You sit with the case a minute. ${g.text}` : 'Nobody is looking for you. A quiet minute.'; } // booth tips fold into the goal line (Dec 13)
      break;
    case 'pawn/card': {
      const o = s.cards[a.i ?? -1];
      if (!o || o.sold) return 'Sold';
      if (!spend(price(n, o.price!))) return 'Not enough cash';
      pay(); o.sold = true;
      addCard(n, o.id);
      s.note = `Bought ${CARDS[o.id]!.name}.`;
      break;
    }
    case 'pawn/item': case 'diner/item': case 'chapel/item': {
      const it = ITEM[a.id ?? ''];
      if (!it || itemAt(n, it) !== s.kind || !heroItems(n).includes(it)) return 'Not sold here';
      if (s.kind === 'pawn' && s.sold.includes(it.id)) return 'Sold'; // DRAFT (invented): one of each item a visit
      if (n.items.length >= pocketsOf(n)) return 'Your pockets are full';
      if (!spend(price(n, it.price))) return 'Not enough cash';
      pay(); s.sold.push(it.id);
      n.items.push(it.id);
      s.note = `Bought: ${it.name}.`;
      if (s.kind === 'chapel') pay();
      break;
    }
    case 'pawn/keepsake': {
      const id = s.keepsakes[a.i ?? -1];
      if (!id) return 'Sold';
      if (a.trade) {
        if (!n.keepsakes.includes(a.trade)) return "You don't have that to trade";
        if (!spend(price(n, PRICE.tradeIn))) return 'Not enough cash';
        n.keepsakes = n.keepsakes.map((k) => (k === a.trade ? id : k));
      } else {
        if (n.keepsakes.length >= keepsakeSlots(n)) return 'You carry four already: trade one in';
        if (!spend(price(n, PRICE.keepsake))) return 'Not enough cash';
        n.keepsakes.push(id);
      }
      pay(); s.keepsakes[a.i!] = null;
      s.note = n.pruitt ? PRUITT_KEEPSAKE_LINE[id] ?? `Bought: ${KEEPSAKE[id]!.name}.` : n.ray ? RAY_KEEPSAKE_LINE[id] ?? `Bought: ${KEEPSAKE[id]!.name}.` : n.nora ? NORA_KEEPSAKE_LINE[id] ?? `Bought: ${KEEPSAKE[id]!.name}.` : `Bought: ${KEEPSAKES.find((k) => k.id === id)!.name}.`;
      break;
    }
    case 'pawn/relic': {
      if (!s.relic) return 'Sold';
      if (!spend(price(n, RELIC_N.price))) return 'Not enough cash';
      pay();
      s.note = `Bought: ${RELIC[s.relic]!.name}.`;
      giveRelic(n, s.relic); s.relic = null;
      break;
    }
    case 'pawn/tip':
      if (s.sold.includes('tip')) return 'He has told you what he knows';
      // Nora pays for a tip with a page of the Deacon's books, not cash: it pulls her down.
      if (n.nora) noraUndertow(n, UNDERTOW.tip, 'Working his books for a tip');
      else if (!spend(price(n, PRICE.tip))) return 'Not enough cash';
      pay(); s.sold.push('tip');
      flip(n, NIGHT.tipRows, 'A tip from the informant');
      s.note = `The face-down pins in the next ${NIGHT.tipRows} rows are turned over.`;
      break;
    case 'pawn/payoff':
      if (n.heat <= 0) return 'Nobody is looking for you';
      if (!spend(PRICE.payoff)) return 'Not enough cash'; // never costs more, even when prices are up
      pay();
      addHeat(n, -NIGHT.payoffHeat, 'Paying off the informant');
      s.note = `Heat is down to ${n.heat}.`;
      break;
    case 'pawn/copy': {
      const c = card();
      if (s.copied) return 'One copy a visit';
      if (!c || !canCopy(c)) return "He can't get another one of those";
      if (!spend(copyPrice(n, c))) return 'Not enough cash';
      pay(); s.copied = true;
      addCard(n, c.id);
      s.note = `He has a drawer of everything. Another ${CARDS[c.id]!.name}, near enough the same.`;
      break;
    }
    case 'pawn/dirty': {
      const c = card();
      if (s.dirtyDone) return 'One a visit'; // DRAFT (invented)
      if (!c || !canUpgradeAt(c, 'pawn')) return 'Only a Dirty card that is not upgraded yet';
      pay(); s.dirtyDone = true;
      c.up = true;
      n.run.guilt += NIGHT.dirtyUpgradeGuilt;
      s.note = `${CARDS[c.id]!.name} is upgraded.`;
      break;
    }
    case 'flashback/relive':
      if (n.flashbackTaken) return 'You have been back there once tonight';
      if (n.run.nerveBonus >= NIGHT.nerveBonusCap || maxNerve(n) >= FIGHT.maxNerveCap) return 'There is nothing more to steady';
      n.clock += NIGHT.flashbackMinutes;
      n.flashbackTaken = true; s.used = true;
      n.run.nerveBonus++;
      n.run.guilt += NIGHT.flashbackGuilt;
      s.note = `You go back to that night. Max Nerve is now ${maxNerve(n)}.`;
      say(n, 'good', `The Flashback: max Nerve +1 (now ${maxNerve(n)}), ${NIGHT.flashbackMinutes} minutes.`);
      break;
    default: return 'Not something you can do here';
  }
  (n.run.stopMemo ??= {})[s.kind] = a.do; // the keepers remember (loop 5 on)
  if (s.note) say(n, 'stop', s.note);
  dawnCheck(n);
  return [];
}

// ---------- random events (Dec 22, 2026; data/events.ts) ----------

/** Which event is on this corner: one not met yet this case, or one that comes back because he remembers it. */
function eventArrive(n: Night): void {
  const tier = guiltTier(n.run.guilt), loop = n.run.loop;
  const fits = eventsOf(n.run.hero).filter((e) => tier >= (e.guilt ?? 0));
  let seen = (n.run.events ??= {});
  const comesBack = (e: EventDef): boolean => !!e.back && seen[e.id] !== undefined && seen[e.id]! < loop && !n.run.eventsBack?.includes(e.id);
  let pool = fits.filter((e) => seen[e.id] === undefined || comesBack(e));
  if (!pool.length) {
    // every one of them met: start over, but never one already met tonight
    seen = n.run.events = Object.fromEntries(Object.entries(seen).filter(([, l]) => l === loop));
    delete n.run.eventsBack;
    pool = fits.filter((e) => seen[e.id] === undefined);
    if (!pool.length) pool = fits;
  }
  const e = pool[int(n, 0, pool.length - 1)]!, back = comesBack(e);
  if (back) (n.run.eventsBack ??= []).push(e.id);
  seen[e.id] = loop;
  say(n, 'stop', `${e.name}. ${back ? e.back! : e.text}`);
  n.mode = { m: 'event', id: e.id, ...(back ? { back } : {}) };
}
/** The cards a choice can point at. */
export function eventCards(n: Night, what: EventPick['what']): CardInst[] {
  return n.deck.filter((c) => {
    const d = CARDS[c.id];
    if (!d || c.temp || isCurse(c.id)) return false; // an exhibit's bad card stays put
    if (what === 'remove') return d.type !== 'memory';
    if (what === 'upgrade') return canUpgradeAt(c, 'gym') || canUpgradeAt(c, 'darkroom');
    if (what === 'copy') return canCopy(c);
    return canCopy(c) && d.paper !== 'photo'; // trade: there has to be better paper than this
  });
}
/** Why a choice can't be taken right now, or null. */
export function eventBlocked(n: Night, c: EventChoice): string | null {
  if (c.cost && n.cash < c.cost) return 'Not enough cash';
  if (c.pick && eventCards(n, c.pick.what).length < c.pick.count) return 'No card for that';
  if (c.pick?.what === 'remove' && n.deck.length - c.pick.count < EVENT_DECK_FLOOR) return 'The deck is thin enough';
  if (c.items && n.items.length >= pocketsOf(n)) return 'Your pockets are full';
  if (c.heal && !c.nerve && !c.drink && !wounds(n).length) return 'You have no Wound';
  return null;
}
/** The choices on offer: the ones that need a memory only when it came back, the ones for a first meeting only then. */
export const eventChoices = (n: Night, m: Extract<Mode, { m: 'event' }>): EventChoice[] => eventOf(m.id, n.run.hero).choices.filter((c) => (m.back ? !c.first : !c.again));

/** An event never thins the deck below this. */
const EVENT_DECK_FLOOR = 8;
const PAPER_UP: Partial<Record<string, 'newsprint' | 'casefile' | 'photo'>> = { starter: 'newsprint', newsprint: 'casefile', casefile: 'photo' };
/** What a choice does to the hero's own meter. Dirty is Guilt for Kessler (hidden, so it isn't listed), and theirs for the others. */
function eventMeters(n: Night, c: EventChoice, name: string, got: string[]): void {
  const h = n.run.hero, dirty = c.dirty ?? 0;
  if (n.run.ray) {
    const d = (c.loyalty ?? 0) - dirty * DIRTY_COST.ray, was = n.run.ray.loyalty;
    if (d) moveLoyalty(n, d);
    if (n.run.ray.loyalty !== was) got.push(`LOYALTY ${d > 0 ? 'UP' : 'DOWN'}`);
  } else if (n.run.nora) {
    const was = n.run.nora.undertow;
    noraUndertow(n, (c.undertow ?? 0) + dirty * DIRTY_COST.nora, name);
    if (n.run.nora.undertow !== was) got.push(`UNDERTOW ${n.run.nora.undertow > was ? '+' : ''}${n.run.nora.undertow - was}`);
  } else if (n.john) {
    const was = n.john.drink, d = (c.drink ?? 0) + (dirty ? DIRTY_COST.john : 0);
    johnDrink(n, d > 0 ? Math.max(0, Math.min(d, FIGHT.drinkMax - 1 - was)) : d, name); // an event never puts him under by itself
    if (n.john.drink !== was) got.push(`DRINK ${n.john.drink > was ? '+' : ''}${n.john.drink - was}`);
  } else if (n.run.pruitt) {
    const was = { ...n.run.pruitt };
    const deacon = (c.deacon ?? 0) + dirty * DIRTY_COST.pruitt;
    if (deacon || c.friend) pruittFees(n, deacon, c.friend ?? 0, name);
    if (n.run.pruitt.deacon !== was.deacon) got.push(`DEACON +${n.run.pruitt.deacon - was.deacon}`);
    if (n.run.pruitt.friend !== was.friend) got.push(`FRIEND +${n.run.pruitt.friend - was.friend}`);
  } else if ((h ?? 'kessler') === 'kessler') n.run.guilt += dirty;
}
function takeEvent(n: Night, m: Extract<Mode, { m: 'event' }>, i: number, uids: number[]): string | Event[] {
  const c = eventChoices(n, m)[i];
  if (m.done !== undefined) return 'That is done';
  if (!c) return 'Pick one';
  const why = eventBlocked(n, c);
  if (why) return why;
  const got: string[] = [], name = EVENT[m.id]!.name;
  const picked = [...new Set(uids)].map((u) => n.deck.find((x) => x.uid === u));
  if (c.pick) {
    const ok = eventCards(n, c.pick.what);
    if (picked.length !== c.pick.count || picked.some((x) => !x || !ok.includes(x))) return `Pick ${c.pick.count === 1 ? 'a card' : `${c.pick.count} cards`} first`;
  }
  const cardOf = (id: string): string => CARDS[id]!.name;
  n.clock += c.minutes ?? EVENTS.minutes;
  if (c.cost) n.cash -= c.cost;
  eventMeters(n, c, name, got);
  const paid = (cash: number): void => { n.cash += cash; n.stats.cashEarned += cash; got.push(`+$${cash}`); };
  if (c.cash) paid(c.cash);
  if (c.bet) {
    const [win, roll, rng] = rollChance(n.rng, c.bet.odds); n.rng = rng;
    say(n, 'roll', `${name}: ${c.bet.odds * 100}% to win. Roll ${roll.toFixed(3)}: ${win ? 'won' : 'lost'}.`);
    if (win) paid(c.bet.cash);
    m.done = win ? 'The middle one. The pea is there. He looks more surprised than I do.' : 'The middle one. Nothing under it. There never is.';
  }
  const heat0 = n.heat;
  if (c.cool) { if (n.heat) say(n, 'good', `${name}: Heat ${-n.heat} (now 0).`); n.heat = 0; }
  if (c.heat) addHeat(n, c.heat, name);
  if (n.heat !== heat0) got.push(`HEAT ${n.heat > heat0 ? '+' : ''}${n.heat - heat0}`);
  for (const x of picked as CardInst[]) {
    if (c.pick!.what === 'upgrade') { x.up = true; got.push(`UPGRADED: ${cardOf(x.id)}`); continue; }
    if (c.pick!.what === 'copy') { addCard(n, x.id, !!x.up); got.push(`COPIED: ${cardOf(x.id)}`); continue; }
    n.deck = n.deck.filter((y) => y !== x);
    got.push(`GONE: ${cardOf(x.id)}`);
    if (c.pick!.what === 'trade') {
      const [o] = rollCards(n, [[PAPER_UP[CARDS[x.id]!.paper] ?? 'photo', 1]], [() => true], name);
      addCard(n, o!.id); got.push(`NEW: ${cardOf(o!.id)}`);
    }
  }
  if (c.ruin) {
    const pool = n.deck.filter((x) => { const d = CARDS[x.id]; return d && !isCurse(x.id) && d.type !== 'memory' && d.type !== 'wound' && d.type !== 'doubt'; });
    if (pool.length) { const x = pool[int(n, 0, pool.length - 1)]!; n.deck = n.deck.filter((y) => y !== x); got.push(`RUINED: ${cardOf(x.id)}`); }
  }
  if (c.wound) {
    if (owedOnce(n, 'poorbox')) say(n, 'good', `${OWED.poorbox!.name}: the Wound is struck out.`);
    else { n.deck.push({ uid: n.nextUid++, id: 'wound' }); got.push('A WOUND'); }
  }
  if (c.heal) {
    const off = wounds(n).slice(0, c.heal);
    n.deck = n.deck.filter((x) => !off.includes(x));
    if (off.length) got.push(off.length === 1 ? 'A WOUND GONE' : `${off.length} WOUNDS GONE`);
  }
  if (c.gain) {
    const pool = c.gain === 'silver' ? silverOf(n) : c.gain === 'photo' ? poolOf(n).filter((d) => d.paper === 'photo') : [];
    const id = typeof c.gain === 'object' ? c.gain.id : pool[int(n, 0, pool.length - 1)]!.id;
    addCard(n, id); got.push(`NEW: ${cardOf(id)}`);
  }
  for (const id of c.items ?? []) if (n.items.length < pocketsOf(n)) { n.items.push(id); got.push(ITEM[id]!.name.toUpperCase()); }
  if (c.nerve) { n.coffee += c.nerve; got.push(`+1 NERVE, NEXT ${c.nerve === 1 ? 'FIGHT' : `${c.nerve} FIGHTS`}`); }
  if (c.rides) { n.rides = (n.rides ?? 0) + c.rides; got.push(`${c.rides} FREE WALKS`); }
  if (c.jumped) n.jumped = true;
  if (c.flip) flip(n, c.flip, name);
  if (c.relic) { const id = giveRelic(n); if (id) got.push(`EXHIBIT: ${RELIC[id]!.name.toUpperCase()}`); else paid(EVENTS.relicCash); }
  m.done ??= c.done; m.got = got;
  say(n, 'stop', `${c.label[0]}${c.label.slice(1).toLowerCase()}. ${m.done}${got.length ? ` (${got.join(', ')})` : ''}`);
  if (dawnCheck(n)) return [];
  if (c.fight) { n.evWin = { cash: c.fight.cash, photo: c.fight.photo }; return [{ t: 'remember', who: 'kessler', text: m.done }, ...begin(n, c.fight.encounter, 'street')]; }
  if (c.offer) {
    const odds = c.offer.paper === 'any' ? PAPER_ODDS.street : [[c.offer.paper, 1] as const];
    const cards = rollCards(n, odds, [() => true, () => true, () => true], name).map((o) => ({ ...o, ...(c.offer!.up && CARDS[o.id]!.canUpgrade !== false ? { up: true } : {}) }));
    n.mode = { m: 'reward', cards, why: m.done };
  }
  return [];
}

// ---------- the one way in: an action ----------

export function stepNight(night: Night, action: NightAction): NightStep {
  const n = structuredClone(night);
  const fail = (error: string): NightStep => ({ state: night, events: [], error });
  const done = (events: Event[] = []): NightStep => {
    // 3:15 is fixed: wherever you are, it happens.
    if (!n.crane && n.clock >= NIGHT.crane) {
      n.crane = true;
      const there = n.mode.m === 'stop' && n.mode.s.kind === 'waterfront';
      if (n.craneSaved) n.log.push({ clock: NIGHT.crane, kind: 'good', text: '3:15. A quarter past three comes and goes. Silas Crane is still breathing, with his name on a confession.' });
      else n.log.push({ clock: NIGHT.crane, kind: 'bad', text: there ? '3:15. On the waterfront, Crane is dead. You were there, and still too late.' : '3:15. On the waterfront, Crane is dead. You were somewhere else.' });
    }
    // 3:45: the killer walks off the pier. If you know his way home, you hear which way he went.
    const tl = n.tail;
    if (tl && tl.known && !tl.told && tl.state !== 'done' && n.crane && !n.craneSaved && !n.suspects.nobody.broken && n.clock >= REPLAY.tailFrom && n.clock < REPLAY.tailTo) {
      tl.told = true;
      n.log.push({ clock: REPLAY.tailFrom, kind: 'stop', text: `${TAIL_TEXT.leg(STOP_NAME[tl.route[0]].toLowerCase())} After that, the ${STOP_NAME[tl.route[1]].toLowerCase()}.` });
    }
    // Pruitt: at 5:00 the night judge hears the stay at his house, wherever he was walking.
    if (n.pruitt && n.mode.m === 'map' && !n.pruitt.heard && !n.ending && n.clock >= PRUITT.hearing && n.clock < NIGHT.minutes) n.mode = { m: 'scene', k: 'pruitt-judge' };
    // The voice's final call (Writing.md): Crane is dead, the accusation is made, and it is five o'clock.
    if (n.mode.m === 'map' && !n.called && !n.ending && n.crane && !n.craneSaved && n.run.accused === 'him' && n.clock >= NIGHT.finalCallAt && n.clock < NIGHT.minutes) {
      n.called = true;
      n.mode = { m: 'scene', k: 'call' };
    }
    return { state: n, events };
  };

  if (action.t === 'dev') {
    if (n.mode.m === 'over') return fail('The night is over');
    if (action.do === 'cash') n.cash = Math.max(0, n.cash + (action.n ?? 10));
    if ((action.do === 'nerve' || action.do === 'draw') && action.n) n.settings[action.do] = action.n; // from the next fight on
    if (action.do === 'heat') n.heat = Math.max(0, Math.min(heatMax(n), action.n ?? 0));
    if (action.do === 'place' && action.kind) {
      // test panel: every stop on the next row becomes this kind, face-up
      if (n.mode.m !== 'map') return fail('Only from the map');
      for (const st of n.map.rows[n.row] ?? []) { st.kind = action.kind; st.up = true; }
    }
    // test panel: jump the case ahead (the three clues, the accusation, Shaw beaten once, Guilt, the Negative)
    const give = (id: string): void => { if (!n.run.memories.includes(id)) n.run.memories.push(id); };
    if (action.do === 'clues' || action.do === 'accused') ['why-i-did-it', 'how-i-did-it', 'when-i-did-it'].forEach(give);
    if (action.do === 'accused') n.run.accused = 'him';
    if (action.do === 'stage2') { n.run.stage2 = true; n.run.stage2Loop ??= n.run.loop; }
    if (action.do === 'guilt') n.run.guilt = Math.max(0, action.n ?? 0);
    if (action.do === 'negative') give('the-negative');
    if (action.do === 'clock' || action.do === 'dawn') {
      if (n.mode.m === 'fight') return fail('Finish the fight first');
      n.clock = action.do === 'dawn' ? NIGHT.minutes : n.clock + (action.n ?? 30);
      dawnCheck(n);
    }
    say(n, 'head', `Test panel: ${action.do}${action.n === undefined ? '' : ` ${action.n}`}${action.kind ? ` ${action.kind}` : ''}.`);
    return done();
  }

  if (action.t === 'relicPick') {
    if (!n.relicPick?.ids.includes(action.id)) return fail('Nothing to take');
    n.relicPick = undefined;
    giveRelic(n, action.id);
    return done();
  }
  if (action.t === 'cut') {
    // Four keepsakes and a fifth at your feet: one of the five is left behind for the night.
    if (!n.drop || n.mode.m === 'fight' || n.mode.m === 'over') return fail('Nothing to cut loose');
    if (action.id !== n.drop) {
      if (!n.keepsakes.includes(action.id)) return fail("You don't carry that");
      n.keepsakes = n.keepsakes.filter((k) => k !== action.id);
      n.keepsakes.push(n.drop);
      say(n, 'stop', `You leave ${KEEPSAKE[action.id]?.name ?? action.id} behind and keep ${KEEPSAKE[n.drop]?.name ?? n.drop}.`);
    } else say(n, 'stop', `You leave ${KEEPSAKE[n.drop]?.name ?? n.drop} where it fell.`);
    n.drop = null;
    return done();
  }
  if (action.t === 'callAnswer') {
    // The phone booth's favor: say yes and the voice takes Heat off, for hidden Guilt.
    if (!n.call) return fail('Nobody on the line');
    const fav = n.call.favor, lay = n.call.lay;
    n.call = undefined;
    if (lay && action.yes) {
      n.clock += NIGHT.stopMinutes;
      addHeat(n, -NIGHT.boothHeat, 'Laying low in the booth');
      say(n, 'stop', 'You pull the door shut and let the street forget you for a while.');
      dawnCheck(n);
      return done();
    }
    if (fav && action.yes) { addHeat(n, -NIGHT.phoneFavor[0], 'A favor on the phone'); n.run.guilt += NIGHT.phoneFavor[1]; say(n, 'stop', '“Done. Don’t thank me. You’ll pay.”'); }
    else if (fav) say(n, 'stop', '“Suit yourself, detective.” The line clicks.');
    return done();
  }
  if (action.t === 'carry') {
    // The office shelf: one unlocked keepsake goes with him from 10:00 (it takes a slot), picked before the first step.
    if (n.mode.m !== 'map' || n.row !== 0) return fail('Only before you leave the office');
    if (action.id !== null && !n.run.unlocked?.includes(action.id)) return fail('Not unlocked');
    if (n.run.carry) n.keepsakes = n.keepsakes.filter((k) => k !== n.run.carry);
    n.run.carry = action.id ?? undefined;
    if (action.id) {
      if (n.keepsakes.includes(action.id)) return done();
      if (n.keepsakes.length >= keepsakeSlots(n)) return fail('Your pockets are full');
      n.keepsakes.push(action.id);
      say(n, 'stop', `You take ${KEEPSAKE[action.id]?.name ?? action.id} off the shelf.`);
    }
    return done();
  }
  if (action.t === 'dial') {
    // The office phone: a number from inside a matchbook opens a hidden side case (the call is its note).
    if (n.mode.m !== 'map') return fail('Not now');
    const c = SIDE_CASES.find((x) => x.hidden && x.hidden.number === action.number && n.run.matchbooks?.includes(x.hidden.matchbook));
    if (!c) return fail('Nobody picks up');
    const sr = (n.run.side ??= { ids: [], at: 0, stage: 'done', loop: n.run.loop });
    if (sr.ids.includes(c.id)) return fail('The line is dead now');
    // The call is pinned at once, over whatever you were chasing (a found clue is kept for later).
    if (sr.stage === 'clue' && sr.ids[sr.at]) (sr.clued ??= []).push(sr.ids[sr.at]!);
    sr.ids.push(c.id); sr.at = sr.ids.length - 1; sr.stage = 'open'; sr.loop = n.run.loop; sr.pinLoop = n.run.loop;
    say(n, 'stop', `${c.title}: ${c.hidden!.call}`);
    return done();
  }
  if (action.t === 'sideNote') {
    // The note under the office door: reading it opens the side case (Gameplay.md, Side cases).
    // Dec 13: the clippings on the desk at dawn. Pin one: it is the case you chase tonight (its clue can turn up tonight).
    const sr = n.run.side, offer = sideOffer(n.run), id = action.id ?? (offer.includes(sideNow(n.run) ?? '') ? sideNow(n.run) : offer[0]);
    if (n.mode.m !== 'map' || !sr || !id || !offer.includes(id)) return fail('Nothing on the desk');
    const cur = sideNow(n.run);
    if (cur && cur !== id && sr.stage === 'clue') (sr.clued ??= []).push(cur);
    if (cur !== id || sr.stage === 'note') { sr.at = sr.ids.indexOf(id); sr.stage = sr.clued?.includes(id) ? 'clue' : 'open'; }
    sr.loop = n.run.loop - 1; sr.pinLoop = n.run.loop;
    say(n, 'stop', `${SIDE_CASE[id]!.title}: pinned over the desk. ${SIDE_CASE[id]!.note.replace(/\n/g, ' ')}`);
    return done();
  }
  if (action.t === 'johnRiddle') {
    if (!n.john) return fail('Not tonight');
    if (n.mode.m !== 'map' || n.row !== 0) return fail('Only in the tank');
    const why = johnRiddle(n, action.which, action.answer);
    return why ? fail(why) : done();
  }
  if (action.t === 'pruittRiddle' || action.t === 'envelope') {
    if (!n.pruitt) return fail('Not tonight');
    if (n.mode.m !== 'map' || n.row !== 0) return fail('Only before the first step');
    const why = action.t === 'envelope' ? pruittEnvelope(n, action.which) : pruittRiddle(n, action.which, action.answer);
    return why ? fail(why) : done();
  }
  if (action.t === 'mirror') {
    // Dec 19: look into the office mirror at high Guilt and the old self looks back: once a night he takes one clean
    // card out of tonight's deck and leaves one of his Dirty ones in its place, at 0 Nerve. The deck is dealt fresh
    // every night, so the swap lasts until dawn.
    if ((n.run.hero ?? 'kessler') !== 'kessler' || n.mode.m !== 'map') return fail('Not now');
    if (guiltTier(n.run.guilt) < NIGHT.mirrorTier || n.mirror) return fail('Just the mirror');
    const clean = n.deck.filter((c) => { const d = CARDS[c.id]; return !!d && !d.dirty && d.type !== 'wound' && d.type !== 'doubt'; });
    const pool = REWARD_POOL.filter((d) => d.dirty);
    if (!clean.length || !pool.length) return fail('Just the mirror');
    const [i, r1] = nextInt(n.rng, 0, clean.length - 1), [p, r2] = nextInt(r1, 0, pool.length - 1);
    n.rng = r2;
    const out = clean[i]!, put: CardInst = { uid: n.nextUid++, id: pool[p]!.id, free: true };
    n.deck[n.deck.indexOf(out)] = put;
    n.mirror = { from: out.id, to: put.id };
    return done();
  }
  if (n.pruitt && (action.t === 'riddle' || action.t === 'accuse' || action.t === 'boon' || action.t === 'rayRiddle' || action.t === 'callbox' || action.t === 'noraRiddle' || action.t === 'blotter')) return fail('Not in Pruitt\u2019s night');
  if (n.john && (action.t === 'riddle' || action.t === 'accuse' || action.t === 'boon' || action.t === 'rayRiddle' || action.t === 'callbox' || action.t === 'noraRiddle' || action.t === 'blotter')) return fail('Not in John\'s night');
  if (action.t === 'noraRiddle' || action.t === 'blotter') {
    if (!n.nora) return fail('Not tonight');
    if (n.mode.m !== 'map') return fail('Not now');
    if (action.t === 'blotter') {
      // The envelope on the blotter: the Deacon's bills on loop 1, the adding machine's petty cash after.
      if (n.nora.blotter || !(n.run.loop === 1 || n.run.nora!.rooms.includes('adder'))) return fail('Nothing on the blotter');
      n.nora.blotter = true;
      const loop1 = n.run.loop === 1;
      n.cash += loop1 ? UNDERTOW.billsDollars : UNDERTOW.pettyCashDollars;
      say(n, 'stop', loop1 ? 'I take it. It sits in my purse like something washed up.' : 'Ten dollars of his petty cash. I don\u2019t have to take it. I take it.');
      noraUndertow(n, loop1 ? UNDERTOW.bills : UNDERTOW.pettyCash, 'The Deacon\u2019s money');
      return done();
    }
    const why = noraRiddle(n, action.which, action.answer);
    return why ? fail(why) : done();
  }
  if (n.nora && (action.t === 'riddle' || action.t === 'accuse' || action.t === 'boon' || action.t === 'rayRiddle' || action.t === 'callbox')) return fail('Not in Nora\'s night');
  if (action.t === 'rayRiddle' || action.t === 'callbox') {
    if (!n.ray) return fail('Not tonight');
    if (n.mode.m !== 'map') return fail('Not now');
    if (action.t === 'callbox') {
      if (!n.keepsakes.includes('call-box-key')) return fail('You need the key');
      if (n.ray.keyUsed) return fail('The desk has told you all it will tonight');
      n.ray.keyUsed = true;
      callTheDesk(n, 'A police box on the corner. My key still fits');
      if (rayTier(n) === 0) addHeat(n, 1, 'The desk tells the lieutenant');
      return done();
    }
    const why = rayRiddle(n, action.which, action.answer);
    return why ? fail(why) : done();
  }
  if (n.ray && (action.t === 'riddle' || action.t === 'accuse' || action.t === 'boon')) return fail('Not in Ray\'s night');
  if (action.t === 'riddle') {
    // Kessler's office: solved from the room while standing on the map, for no time (DRAFT: invented).
    if (n.mode.m !== 'map') return fail('Not now');
    const at = RIDDLES.indexOf(action.which);
    if (at < 0 || solved(n.run, action.which)) return fail('Already open');
    if (at > 0 && !solved(n.run, RIDDLES[at - 1]!)) return fail('It won’t budge');
    const want = (RIDDLE_ANSWER as Record<string, string>)[action.which];
    if (want && (action.answer ?? '').toUpperCase().replace(/\s/g, '') !== want.toUpperCase()) return fail('Not that');
    (n.run.office ??= []).push(action.which);
    const k = OFFICE_KEEPSAKES[action.which];
    if (k && !n.keepsakes.includes(k) && n.keepsakes.length < keepsakeSlots(n) + 1) n.keepsakes.push(k);
    if (k) unlock(n, k);
    if (action.which === 'crossword') say(n, 'good', 'The street map goes up on the office wall: every night now starts with the first rows of pins face-up.');
    if (action.which === 'safe') say(n, 'good', 'The safe opens: a brass key, and a lucky silver dollar.');
    if (action.which === 'cabinet') say(n, 'good', 'The cabinet opens: a screwdriver, and an old coat with a fourth pocket.');
    if (action.which === 'floor') {
      const miss = (['vivian', 'whitcomb', 'deacon'] as const).find((id) => !n.run.sightings.some((x) => x.startsWith(`${id}@`)));
      if (miss) { const p = SUSPECTS[miss].schedule[0]!.place; n.run.sightings.push(`${miss}@${p}`); }
      say(n, 'good', `Under the floorboard: the clipping, and an old notebook page${miss ? ` with ${SUSPECTS[miss].name}'s hours on it` : ''}.`);
    }
    return done();
  }
  // ---- the office (Dec 19): drawer, bench, the cat's door. Worked from the room on the map, for no time.
  if (action.t === 'drawer' || action.t === 'drawerTake') {
    if (n.mode.m !== 'map' || !lifeOn(n.run, 'drawer')) return fail('Not now');
    if (action.t === 'drawer') {
      if (n.run.drawer) return fail('Already open');
      if (action.answer !== drawerCode(n.seed)) return fail('Not that');
      const owned = new Set(n.deck.map((c) => c.id));
      const pool = silverOf(n).filter((d) => !owned.has(d.id) && !d.dirty).map((d) => d.id);
      n.run.drawer = { offer: shuffle(seedRng(`${n.seed}/drawer-prints`), pool)[0].slice(0, 3) };
      say(n, 'good', 'The drawer opens: three silver prints in a sleeve.');
      return done();
    }
    const d = n.run.drawer, id = d?.offer[action.i];
    if (!d || d.card || !id) return fail('Nothing to take');
    n.run.drawer = { ...d, card: id };
    addCard(n, id);
    say(n, 'good', `${CARDS[id]!.name} from the drawer: it starts every night with you now.`);
    return done();
  }
  if (action.t === 'bench') {
    if (!benchReady(n)) return fail(n.keptSharpened || n.benchTried ? 'The trays are done for tonight' : 'Not now');
    if (!action.ok) { n.benchTried = true; say(n, 'bad', 'The print is spoiled. Tomorrow.'); return done(); }
    const why = sharpenKept(n, action.i);
    if (why) return fail(why);
    say(n, 'good', `Printed sharp, for good: ${CARDS[n.run.kept![action.i]!]!.name}.`);
    return done();
  }
  if (action.t === 'catDeal') {
    if (n.mode.m !== 'map' || n.row !== 0 || n.catDoor !== 'open') return fail('Not now');
    if (action.id === null) { n.catDoor = 'done'; return done(); }
    const deal = CAT_DEALS.find((x) => x.id === action.id);
    if (!deal || !n.catDeals?.includes(deal.id)) return fail('Not on offer');
    n.catDoor = 'done';
    n.run.guilt += deal.guilt; // never shown
    if (deal.id === 'silver') { const pool = silverOf(n).filter((d) => !d.dirty), id = pool[int(n, 0, pool.length - 1)]!.id; addCard(n, id); say(n, 'good', `The cat's deal: ${CARDS[id]!.name} joins your deck tonight.`); }
    else if (deal.id === 'cash') { n.cash += 40; say(n, 'good', 'The cat\'s deal: $40.'); }
    else if (deal.id === 'nerve') { n.coffee += 3; say(n, 'good', 'The cat\'s deal: +1 Nerve on turn 1 of your next 3 fights.'); }
    else { addHeat(n, -4, 'The cat\'s deal'); }
    return done();
  }
  if (action.t === 'accuse') {
    // The case board: his photo in the WHO slot, all three clues tied to it. Anyone else's photo is the warning.
    if (n.mode.m === 'fight' || n.mode.m === 'over') return fail('Not now');
    if (n.run.accused === 'him') return fail('The accusation is made');
    if (!['why-i-did-it', 'how-i-did-it', 'when-i-did-it'].every((id) => n.run.memories.includes(id))) return fail('The accusation needs all three clues');
    if (action.who === 'him') {
      n.run.accused = 'him';
      say(n, 'good', 'The accusation: his own photograph in the WHO slot, three white strings tied to it. The precinct opens to him after 3:15.');
      return done();
    }
    // A warning: the killer changes (Concept v1.md). A different nobody kills tonight and every loop after,
    // and the old nobody's memory card is lost. The strings come down so the board can be tried again.
    n.run.warnings = (n.run.warnings ?? 0) + 1;
    n.run.warnedLoop = n.run.loop;
    const others = NOBODIES.map((_x, i) => i + 1).filter((k) => k !== (n.run.nobody ?? 1));
    n.run.nobody = others[nextInt(seedRng(`${n.seed}/warning${n.run.warnings}`), 0, others.length - 1)[0]]!;
    n.run.memories = n.run.memories.filter((m) => m !== LIE_MEMORIES['home-all-night']);
    if (n.run.failed) delete n.run.failed.nobody;
    const toughs = GUARDS.filter((g) => g !== n.run.guard);
    n.run.guard = toughs[nextInt(seedRng(`${n.seed}/guard${n.run.warnings}`), 0, toughs.length - 1)[0]]!;
    say(n, 'bad', 'The wrong photograph in the WHO slot. Somewhere in the city, a different man decides tonight is the night.');
    return done();
  }
  if (action.t === 'scene') {
    if (n.mode.m !== 'scene') return fail('Nothing to choose');
    const k = n.mode.k, at = n.mode.at, pick = action.pick;
    switch (`${k}/${pick}`) {
      case 'shaw/go':
        if (at === 'steps') return fail('Mickey is in the way');
        say(n, 'stop', 'Shaw takes the man by the elbow and walks him off the pier. He doesn\u2019t look back.');
        n.mode = { m: 'map' };
        return done();
      case 'shaw/fight':
        if (at !== 'steps') return fail('Not here');
        say(n, 'stop', at === 'steps' ? 'Mickey Shaw is sitting on the precinct steps, waiting for you. He gets up.' : 'Mickey Shaw walks up out of the rain, too fast. "Case closed, Walt. Go home."');
        return done(begin(n, 'shaw', 'shaw', at === 'steps' ? 1 : 0));
      case 'crane/carry':
        n.craneSaved = true;
        say(n, 'good', 'Crane signs. You put him in a cab with the notebook page in his coat. "Go on. I\'ll keep."');
        n.mode = { m: 'reward', cards: n.later ?? [], why: printWhy('Coyle', n.later) };
        delete n.later;
        if (!n.mode.cards.length) n.mode = { m: 'map' };
        return done();
      case 'crane/sit': endWith(n, 'half-truth'); return done();
      case 'crane/shut': n.run.guilt += NIGHT.craneScene; endWith(n, 'silenced'); return done();
      case 'call/hang': n.endHow = 'hang'; endWith(n, 'silent-dawn'); return done();
      case 'call/stay': say(n, 'stop', 'You stay on the line. The voice says nothing more, and neither do you.'); n.mode = { m: 'map' }; return done();
      case 'negative/keep': {
        const def = SUSPECTS.deacon;
        if (!n.run.memories.includes(def.prize!)) { n.run.memories.push(def.prize!); n.stats.memoriesEarned.push(def.prize!); }
        say(n, 'good', def.prizeLine);
        n.mode = { m: 'reward', cards: rewardCards(n, 'interrogation'), why: 'The Deacon talks. Take one.' };
        return done();
      }
      case 'negative/burn': endWith(n, 'burned'); return done();
      case 'negative/chair':
        if (n.run.guilt < NIGHT.worstGuilt) return fail('He makes no offer');
        endWith(n, 'new-fixer'); return done();
      case 'confess/confess': endWith(n, n.craneSaved ? 'confession' : 'too-late'); return done();
      case 'confess/walk': n.endHow = 'walk'; endWith(n, n.craneSaved ? 'half-truth' : 'silent-dawn'); return done();
      // ---- Ray ----
      case 'ray-clue/pocket': case 'ray-clue/push': {
        const push = pick === 'push';
        say(n, 'stop', `${n.mode.who === 'nobody' ? 'He' : SUSPECTS[n.mode.who as SuspectId]?.short ?? 'They'}: Your 3:15? Funny thing. The desk man that night is a lieutenant now. Shaw. Ask him who told him the time.`);
        say(n, 'stop', push ? pick1(n, LOYALTY_MOVES['He pushes a clue against Shaw']!) : pick1(n, LOYALTY_MOVES['He pockets a clue about the log']!));
        moveLoyalty(n, push ? -LOYALTY.push : LOYALTY.pocket);
        n.mode = { m: 'reward', cards: n.later ?? [], why: 'They talk. Take one.' };
        delete n.later;
        if (!n.mode.cards.length) n.mode = { m: 'map' };
        return done();
      }
      case 'ray-kessler/take': endWith(n, 'wrong-man'); return done();
      case 'ray-kessler/let':
        say(n, 'stop', 'Not yet. He signs nothing tonight. I want the rest of it.');
        n.mode = { m: 'reward', cards: n.later ?? [], why: 'Kessler talks. Take one.' };
        delete n.later;
        return done();
      case 'ray-carbon/hand':
        if (rayTier(n) === 2) return fail('Not him. Not Pop');
        endWith(n, 'fathers-name'); return done();
      case 'ray-carbon/burn': endWith(n, 'like-father'); return done();
      case 'ray-carbon/leave': say(n, 'stop', 'I fold the carbon back into my coat. Not tonight.'); n.mode = { m: 'map' }; return done();
      // ---- Nora ----
      case 'nora-dewey/on': {
        // The sighting is over: carry on to the stop she was walking to. From tomorrow, his trail shows.
        const p = n.pending; n.pending = null; n.mode = { m: 'map' };
        return done(p ? arrive(n, p.row, p.lane) : []);
      }
      case 'nora-walk/walk': endWith(n, 'he-walks-in'); return done();
      case 'nora-ferry/go': endWith(n, 'the-ferry'); return done();
      case 'nora-ferry/hold':
        if (!n.run.nora!.rooms.includes('ledger')) return fail('Hold him with what?');
        say(n, 'stop', `Dewey: ${DEWEY_ENDS['He breaks to Blackmail']!}`);
        noraUndertow(n, UNDERTOW.tip, 'His own book, read back to him');
        endWith(n, 'called-in'); return done();
      case 'nora-ferry/not':
        say(n, 'stop', 'The ferry horn. When it stops, the rail\u2019s empty. I nearly had you.');
        n.run.nora!.lastDewey = 'lost'; n.mode = { m: 'map' }; return done();
      case 'nora-books/take': endWith(n, 'new-books'); return done();
      case 'nora-books/close':
        say(n, 'stop', 'I close the drawer. Not tonight. Not his chair.');
        n.mode = { m: 'reward', cards: n.later ?? [], why: 'The Deacon talks. Take one.' }; delete n.later;
        if (!n.mode.cards.length) n.mode = { m: 'map' };
        return done();
      case 'nora-stranger/card': case 'nora-stranger/cash': case 'nora-stranger/heat': case 'nora-stranger/no': {
        n.nora!.stranger = true;
        if (pick === 'no') { say(n, 'stop', 'I shake my head. When I look up, the booth is empty, and the receiver\u2019s swinging.'); n.mode = { m: 'map' }; return done(); }
        if (pick === 'cash') { if (n.cash < STRANGER.cash) return fail('Not enough cash'); n.cash -= STRANGER.cash; }
        if (pick === 'heat') addHeat(n, STRANGER.heat, 'The stranger\u2019s price');
        if (pick === 'card') {
          // He picks it, sight unseen (never a Wound).
          const can = n.deck.filter((x) => x.id !== 'wound' && !isCurse(x.id));
          if (!can.length) return fail('Nothing he wants');
          const [k, r2] = nextInt(n.rng, 0, can.length - 1); n.rng = r2;
          const c = action.uid !== undefined ? n.deck.find((x) => x.uid === action.uid) ?? can[k]! : can[k]!;
          n.deck = n.deck.filter((x) => x !== c);
          say(n, 'stop', `He takes ${CARDS[c.id]!.name} without looking at it.`);
        }
        unlock(n, 'press-card');
        if (n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push('press-card'); else n.drop = 'press-card';
        say(n, 'good', NORA_KEEPSAKE_LINE['press-card']!);
        n.mode = { m: 'map' };
        return done();
      }
      case 'john-crane/write': {
        if (n.run.john!.trust < JOHN.trustCleared) return fail('Kessler wouldn\u2019t come. He doesn\u2019t believe me yet');
        endWith(n, 'cleared'); return done();
      }
      case 'john-crane/go': {
        say(n, 'stop', 'I put the old man in a cab. "Go on. I\u2019ll keep." First time I ever said it and meant it.');
        const print = n.later ?? [bossPrint(n, 'coyle')];
        n.mode = { m: 'reward', cards: print, why: printWhy('Coyle', print) };
        delete n.later;
        return done();
      }
      case 'john-precinct/stop': {
        if (!n.run.john!.rooms.includes('drain') || n.clock < NIGHT.crane) return fail(n.clock < NIGHT.crane ? 'Not before a quarter past three' : 'I don\u2019t know what I saw. Not yet');
        endWith(n, 'stopped'); return done();
      }
      case 'john-precinct/fall': {
        if (n.run.loop < JOHN.fallLoop) return fail('Not yet');
        endWith(n, 'took-the-fall'); return done();
      }
      case 'john-precinct/leave': say(n, 'stop', 'I back out the door before the sergeant looks up.'); n.mode = { m: 'map' }; return done();
      case 'john-phone/dime': {
        const jn = n.john!;
        if (!n.keepsakes.includes('dime') || jn.dimeUsed) return fail('No dime');
        const notes = n.deck.filter((x) => CARDS[x.id]?.kw?.note);
        const c = action.uid !== undefined ? notes.find((x) => x.uid === action.uid) : notes.find((x) => x.id === LAST_NOTE) ?? notes.find((x) => CARDS[x.id]?.kw?.signed) ?? notes[0];
        if (!c) return fail('Pick a Note card to read down the line');
        jn.dimeUsed = true;
        const h = { row: n.row, lane: n.lane! };
        n.deck = n.deck.filter((x) => x !== c);
        jn.notes.push({ kind: 'phone', row: h.row, lane: h.lane, uid: c.uid, id: c.id, ...(c.up ? { up: true } : {}), n: 1, clock: n.clock, landed: true, sure: true, ...(CARDS[c.id]?.kw?.signed ? { signed: true } : {}) });
        say(n, 'good', `I read ${CARDS[c.id]!.name} down the line to the desk, slow, for the tall one. It\u2019ll get there.`);
        const jr = n.run.john!;
        if (c.id === LAST_NOTE && jr.rooms.includes('drain') && jr.trust + 1 >= JOHN.trustLastNote) jn.lastNote = true;
        n.mode = { m: 'map' };
        return done();
      }
      case 'ray-phone/desk': rayCallsIn(n); return done();
      case 'ray-phone/lay': case 'nora-stranger/lay': case 'john-phone/lay': case 'pruitt-phone/lay': if (!canLayLow(n)) return fail('Nobody is looking for me'); layLow(n); return done();
      case 'john-phone/cash': case 'john-phone/heat': case 'john-phone/no': {
        const jn = n.john!;
        jn.stranger = true;
        if (pick === 'no') { say(n, 'stop', 'I hang up. The booth smells like somebody else\u2019s cigar.'); n.mode = { m: 'map' }; return done(); }
        if (pick === 'cash') { if (n.cash < JOHN_STRANGER.cash) return fail('Not enough cash'); n.cash -= JOHN_STRANGER.cash; }
        else addHeat(n, JOHN_STRANGER.heat, 'The stranger\u2019s price');
        const give = (n.run.unlocked ?? []).includes('dime') || n.keepsakes.includes('dime') ? 'wanted-poster' : 'dime';
        unlock(n, give);
        if (!n.keepsakes.includes(give)) { if (n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push(give); else n.drop = give; }
        say(n, 'good', JOHN_KEEPSAKE_LINE[give]!);
        n.mode = { m: 'map' };
        return done();
      }
      // ---- Pruitt ----
      case 'pruitt-judge/file': case 'pruitt-judge/say': case 'pruitt-judge/leave': {
        const pn = n.pruitt!, pr = n.run.pruitt!;
        pn.heard = true;
        if (pick === 'say') { endWith(n, 'out-of-turn'); return done(); }
        if (pick === 'leave') { say(n, 'stop', 'I don\u2019t knock. The brass fist can wait one more night.'); n.mode = { m: 'map' }; return done(); }
        if (pn.withFriend) { endWith(n, 'the-friends-name'); return done(); }
        if (pr.deacon >= PRUITT.retainerAt && pr.deacon > pr.friend) { endWith(n, 'on-retainer'); return done(); }
        if (pr.record.length >= PRUITT.stayFacts) { endWith(n, 'stay-granted'); return done(); }
        for (const [who, line] of PRUITT_OPENING.judge ?? []) say(n, 'stop', `${who === 'Pruitt' ? '' : `${who}: `}${unparen(line!)}`);
        say(n, 'bad', `${pr.record.length} of ${FACT_COUNT} facts on the record. He needs ${PRUITT.stayFacts}.`);
        n.mode = { m: 'map' };
        return done();
      }
      case 'pruitt-friend/walk': {
        const pr = n.run.pruitt!;
        if (!(pr.rooms.includes('lining') || n.run.loop >= 7)) return fail('He won\u2019t come. Not yet. I can\u2019t prove what I know');
        if (pr.friend <= pr.deacon) return fail('He won\u2019t walk with a man on the Deacon\u2019s books');
        n.pruitt!.withFriend = true;
        for (const [who, line] of FRIENDS_NAME) say(n, 'stop', `${who === 'Pruitt' ? '' : `${who}: `}${unparen(line!)}`);
        n.mode = { m: 'map' };
        return done();
      }
      case 'pruitt-friend/let':
        say(n, 'stop', 'I let him finish his drink. He\u2019ll be here tomorrow. He always is.');
        n.mode = { m: 'map' };
        return done();
      case 'pruitt-phone/cash': case 'pruitt-phone/heat': case 'pruitt-phone/no': {
        n.pruitt!.stranger = true;
        if (pick === 'no') { say(n, 'stop', 'I hang up. A lawyer never takes an offer he didn\u2019t solicit.'); n.mode = { m: 'map' }; return done(); }
        if (pick === 'cash') { if (n.cash < PRUITT.strangerCash) return fail('Not enough cash'); n.cash -= PRUITT.strangerCash; }
        else addHeat(n, PRUITT.strangerHeat, 'The stranger\u2019s price');
        unlock(n, 'steno-pencil');
        if (!n.keepsakes.includes('steno-pencil')) { if (n.keepsakes.length < keepsakeSlots(n)) n.keepsakes.push('steno-pencil'); else n.drop = 'steno-pencil'; }
        say(n, 'good', PRUITT_KEEPSAKE_LINE['steno-pencil']!);
        n.mode = { m: 'map' };
        return done();
      }
      default: return fail('Not one of the choices');
    }
  }
  if (action.t === 'boon') {
    // The blessing at dusk: one deal passed on by the voice, before the first step of the night. Each has a catch.
    if (!n.boon?.open || n.row !== 0 || n.mode.m !== 'map') return fail('The call is over');
    if (!boonsFor(n).includes(action.pick)) return fail('Not tonight');
    const pk = action.pick, B = NIGHT.boon;
    const card = (paper: string, dirty: boolean): string => { const pool = poolOf(n).filter((d) => d.paper === paper && !!d.dirty === dirty); return pool[int(n, 0, pool.length - 1)]!.id; };
    const wound = (): void => addCard(n, 'wound');
    if (pk === 'remove') {
      const c = n.deck.find((x) => x.id === action.id && canKeepDead(x));
      if (!c) return fail('Pick a card to set down');
      n.deck = n.deck.filter((x) => x !== c); // never takes Guilt off, even a Dirty card (Gameplay.md)
      n.cash = 0;
      say(n, 'good', `Clean slate: ${CARDS[c.id]!.name} is gone tonight. Your pockets are empty.`);
    }
    else if (pk === 'blood') { n.cash += B.bloodCash; n.run.guilt += B.guilt; say(n, 'good', `Blood money: +$${B.bloodCash}.`); }
    else if (pk === 'silver') { const id = card('silver', false); addCard(n, id); say(n, 'good', `Silver print: ${CARDS[id]!.name} joins your deck tonight.`); addHeat(n, B.heat, 'Hot property'); }
    else if (pk === 'coffee') { n.coffee += 99; wound(); say(n, 'good', 'Hot coffee: +1 Nerve on turn 1 of every fight tonight. A Wound joins your deck.'); }
    else if (pk === 'crowd') { n.boon.soft = B.softFights; n.boon.softBy = B.soft; n.run.guilt += B.guilt; say(n, 'good', `Wrong crowd: your next ${B.softFights} opponents start ${B.soft} weaker.`); }
    else if (pk === 'feet') { n.boon.freeStops = B.freeStops; wound(); say(n, 'good', `Fast feet: your next ${B.freeStops} stops cost no time. A Wound joins your deck.`); }
    else if (pk === 'lielow') { n.boon.quiet = 99; n.boon.soft = B.hardFights; n.boon.softBy = -B.soft; say(n, 'good', `Lie low: no Heat rises tonight. Your next ${B.hardFights} opponents start ${B.soft} stronger.`); }
    else { const a = card('photo', false), b = card('photo', false), d = card(CARDS_DIRTY_PAPER(n), true); addCard(n, a); addCard(n, b); addCard(n, d); say(n, 'good', `Two photos: ${CARDS[a]!.name} and ${CARDS[b]!.name} join your deck, and ${CARDS[d]!.name} (Dirty).`); }
    n.boon.open = false;
    return done();
  }
  if (action.t === 'walk') { n.drop = null; if (n.boon) n.boon.open = false; } // whatever was not picked up stays on the pavement

  switch (n.mode.m) {
    case 'scene': return fail('Choose first');
    case 'over': {
      if (action.t === 'sharpenKept') {
        // Dec 17 (combos over the case): once a dawn, sharpen one kept card for good. (From loop 3 Kessler does
        // it at the office bench instead, Dec 19: the dawn screen hides the row then.)
        const why = sharpenKept(n, action.i);
        if (why) return fail(why);
        say(n, 'good', `Sharpened for good: ${CARDS[n.run.kept![action.i]!]!.name}.`);
        return done();
      }
      if (action.t !== 'keepDead') return fail('The night is over');
      // A card from a dead night: one card of tonight's deck comes round again tomorrow.
      if (action.uid === null) return done();
      const c = n.deck.find((x) => x.uid === action.uid);
      if (!c || !canKeepDead(c)) return fail('That one goes back with the rest');
      // Kept (Dec 13, 2026): it joins every starting deck from tomorrow on. Up to 3; a fourth pushes out the oldest.
      const kept = [...(n.run.kept ?? []), c.id];
      const up = [...(n.run.keptUp ?? [])]; while (up.length < kept.length - 1) up.push(false);
      up.push(!!c.up); // a card sharpened tonight stays sharp
      const gone = kept.length > NIGHT.keptMax ? kept.shift() : undefined;
      if (gone) up.shift();
      n.run.kept = kept; n.run.keptUp = up;
      say(n, 'good', `Kept: ${CARDS[c.id]!.name} starts every night with me from now on.${gone ? ` ${CARDS[gone]!.name} doesn't.` : ''}`);
      return done();
    }

    case 'fight': {
      const f = n.fight!;
      if (action.t === 'endFight') return f.outcome ? done(endFight(n)) : fail('The fight is not over');
      if (action.t === 'fight' || action.t === 'fightItem') {
        if (action.t === 'fightItem' && !n.items.includes(action.id)) return fail("You don't have that");
        const fa: FightAction = action.t === 'fight' ? action.a
          : action.id === 'speed-loader' || action.id === 'smelling-salts' || action.id === 'handcuffs' ? { t: 'ray-item', id: action.id }
          : action.id === 'candle-stub' || action.id === 'sealed-envelope' || action.id === 'holy-water' || action.id === 'hush-money' ? { t: 'nora-item', id: action.id, ...(action.target !== undefined ? { target: action.target } : {}) }
          : action.id === 'black-coffee' || action.id === 'pint-of-rye' || action.id === 'aspirin' ? { t: 'john-item', id: action.id }
          : action.id === 'aspirin-bottle' || action.id === 'iodine' || action.id === 'deacons-envelope' ? { t: 'pruitt-item', id: action.id }
          : { t: 'item', id: action.id };
        const step = stepFight(f, fa);
        if (step.error) return fail(step.error);
        n.fight = step.state;
        if (action.t === 'fightItem') {
          n.items.splice(n.items.indexOf(action.id), 1);
          if (!n.pruitt) // Pruitt's item lines come from the fight
          say(n, 'stop', n.ray && RAY_ITEM_LINES[ITEM[action.id]!.name] ? RAY_ITEM_LINES[ITEM[action.id]!.name]! : n.nora && NORA_ITEM_LINES[ITEM[action.id]!.name] ? NORA_ITEM_LINES[ITEM[action.id]!.name]! : n.john && JOHN_ITEM_LINES[ITEM[action.id]!.name] ? JOHN_ITEM_LINES[ITEM[action.id]!.name]! : `Used: ${ITEM[action.id]!.name}.`);
        }
        return done(step.events);
      }
      return fail('You are in a fight');
    }

    case 'reward': {
      if (action.t !== 'take') return fail('Take one of the cards');
      const o = n.mode.cards[action.i];
      if (!o) return fail('Take one of the cards');
      addCard(n, o.id, !!o.up);
      say(n, 'good', `You take ${CARDS[o.id]!.name}.`);
      return done(afterFight(n));
    }

    case 'event': {
      if (action.t === 'leave') {
        if (n.mode.done === undefined) return fail('Pick one');
        n.mode = { m: 'map' };
        return done();
      }
      if (action.t !== 'event') return fail('Pick one first');
      const out = takeEvent(n, n.mode, action.i, action.uids ?? []);
      return typeof out === 'string' ? fail(out) : done(out);
    }

    case 'stop': case 'map': {
      if (action.t === 'item') {
        if (!n.items.includes(action.id)) return fail("You don't have that");
        const as = (ITEM[action.id] as { as?: string } | undefined)?.as ?? action.id; // Ray's items work like Kessler's
        if (n.john && JOHN_ITEMS.some((x) => x.id === action.id)) {
          const line = JOHN_ITEM_LINES[ITEM[action.id]!.name];
          if (action.id === 'black-coffee') johnDrink(n, -FIGHT.coffeeDrink, 'Black coffee');
          else if (action.id === 'pint-of-rye') johnDrink(n, FIGHT.ryeDrink, 'A pint of rye');
          else if (action.id === 'borrowed-hat') addHeat(n, -BORROWED_HAT_HEAT, 'A borrowed hat');
          else if (action.id === 'notepaper') { if (n.john.notepaper) return fail('You\u2019ve got paper already'); n.john.notepaper = true; }
          else {
            const w = n.deck.find((c) => c.id === 'wound');
            if (!w) return fail('You have no Wound');
            n.deck = n.deck.filter((c) => c !== w);
          }
          if (line) say(n, 'good', line);
          n.items.splice(n.items.indexOf(action.id), 1);
          if (n.john.blackoutDue === undefined && n.mode.m === 'map') dawnCheck(n);
          return done();
        }
        if (n.pruitt && PRUITT_ITEMS.some((x) => x.id === action.id)) {
          if (action.id === 'taxi-fare') return fail('Use it on a walk to another lane');
          if (action.id === 'aspirin-bottle' || action.id === 'deacons-envelope') return fail('Only in a fight');
          if (action.id === 'iodine') {
            const w = n.deck.find((c) => c.id === 'wound');
            if (!w) return fail('You have no Wound');
            n.deck = n.deck.filter((c) => c !== w);
          } else {
            // The subpoena: served on a suspect where he is, he stays put an hour longer.
            if (n.mode.m !== 'stop') return fail('Serve it where he is');
            const st = n.mode.s, id = st.who.find((x) => x !== 'nobody');
            if (!id) return fail('Nobody here to serve');
            const stage = suspectAt(n, id, st.kind);
            if (stage < 0) return fail('Nobody here to serve');
            n.pruitt.held = { id, place: st.kind, stage, until: SUSPECTS[id].schedule[stage]!.to + PRUITT.subpoenaMinutes };
          }
          say(n, 'good', PRUITT_ITEM_LINES[ITEM[action.id]!.name] ?? `Used: ${ITEM[action.id]!.name}.`);
          n.items.splice(n.items.indexOf(action.id), 1);
          return done();
        }
        if (action.id === 'lost-found' && n.nora) {
          const no = n.nora, last = [...no.trail].reverse().find((t) => t.after < n.clock);
          say(n, 'good', `${NORA_ITEM_LINES['Lost-and-found slip']!} ${last ? `He was at the ${STOP_NAME[last.kind].toLowerCase()} before ${clockLabel(last.after)}.` : no.hide ? 'Nothing yet tonight.' : 'Nobody\u2019s been asking for it.'}`);
          if (last) for (const r of n.map.rows) for (const x of r) if (x.kind === last.kind) x.up = true;
          flip(n, LOST_FOUND_ROWS, 'The lost-and-found slip');
        } else if (as === 'bandage' && n.nora) {
          const w = n.deck.find((c) => c.id === 'wound');
          if (!w) return fail('You have no Wound to bless');
          n.deck = n.deck.filter((c) => c !== w);
          say(n, 'good', NORA_ITEM_LINES['Holy water']!);
        } else if (n.nora && (action.id === 'candle-stub' || action.id === 'sealed-envelope' || action.id === 'hush-money')) return fail('Only in a fight');
        else if (as === 'late-edition' && n.ray) {
          const last = rayRoute(n).reverse().find((r) => r.to < n.clock);
          say(n, 'good', last ? `${RAY_ITEM_LINES['Teletype slip']} The ${STOP_NAME[last.kind].toLowerCase()}, till ${clockLabel(last.to)}.` : 'The teletype: nothing on Kessler yet tonight.');
          flip(n, TELETYPE_ROWS, 'The teletype slip');
        } else if (as === 'bandage' && n.ray) {
          const w = n.deck.find((c) => c.id === 'wound');
          if (!w) return fail('You have no Wound to bring round');
          n.deck = n.deck.filter((c) => c !== w);
          say(n, 'good', RAY_ITEM_LINES['Smelling salts']!);
        } else if (as === 'cab-fare' || as === 'snub-nose') return fail(as === 'cab-fare' ? 'Use it on a walk to another lane' : 'Only in a street fight');
        else if (action.id === 'coffee') { n.coffee += NIGHT.coffeeFights; say(n, 'good', `Coffee: +1 Nerve on the first turn of your next ${NIGHT.coffeeFights} fights.`); }
        else if (action.id === 'late-edition') flip(n, NIGHT.lateEditionRows, 'The late edition');
        else if (action.id === 'bandage') {
          const w = n.deck.find((c) => c.id === 'wound');
          if (!w) return fail('You have no Wound to bandage');
          n.deck = n.deck.filter((c) => c !== w);
          say(n, 'good', 'Bandage: a Wound is gone.');
        } else return fail(action.id === 'cab-fare' ? 'Use the cab stub on a walk to another lane' : 'Only in a street fight');
        n.items.splice(n.items.indexOf(action.id), 1);
        return done();
      }
      if (n.mode.m === 'stop') {
        if (action.t === 'leave') {
          const s = n.mode.s;
          if (s.kind === 'evidence' && !s.used && s.cards.length) return fail('Sign one out first');
          // Walking in and leaving without using the place still costs its minutes.
          if (!s.paid && SERVICE.includes(s.kind)) { s.paid = true; n.clock += NIGHT.stopMinutes; }
          n.mode = { m: 'map' };
          dawnCheck(n);
          return done();
        }
        if (action.t !== 'stop') return fail('Finish here first, or leave');
        const out = stopAction(n, n.mode.s, action);
        return typeof out === 'string' ? fail(out) : done(out);
      }
      if (action.t === 'wait') { n.clock = NIGHT.minutes; dawnCheck(n); return done(); }
      if (action.t !== 'walk') return fail('Pick where to walk');
      const opt = walkOptions(n).find((o) => o.lane === action.lane);
      if (!opt) return fail("You can't walk there");
      const cab = !!action.cab;
      if (cab && !opt.cab) return fail('A cab needs a cab fare, and another lane to go to');
      if (cab) {
        const lift = n.items.includes('cab-fare') ? 'cab-fare' : n.items.includes('taxi-fare') ? 'taxi-fare' : 'patrol-lift';
        if (lift === 'taxi-fare') say(n, 'stop', PRUITT_ITEM_LINES['Taxi fare']!);
        n.items.splice(n.items.indexOf(lift), 1);
        if (lift === 'patrol-lift') {
          say(n, 'stop', rayTier(n) === 0 ? 'A prowl car at the curb. "Get in. The lieutenant wants to know where you\'re going."' : 'A prowl car at the curb. "Get in, Doyle. We didn\'t see you."');
          if (rayTier(n) === 0) addHeat(n, PATROL_LIFT_HEAT, 'The patrol car calls it in');
        }
      }
      else if (opt.free && !(n.nora && n.keepsakes.includes('ferry-timetable') && !n.ferryUsed)) {
        owedOnce(n, 'ferry');
        say(n, 'good', `${OWED.ferry!.name}: the last ferry waits at the slip. No walking time.`);
      }
      else if (opt.free) {
        n.ferryUsed = true;
        // Nora's ferry timetable: the first crossing is free, and it shows the nearest of Dewey's trail marks.
        const mark = n.nora?.trail.find((t) => !n.nora!.marks.includes(t.kind));
        say(n, 'good', `The ferry, on the timetable\u2019s word: no walking time.${mark ? ` From the rail I can see the ${STOP_NAME[mark.kind].toLowerCase()}. You were there, Dewey.` : ''}`);
        if (mark) for (const r of n.map.rows) for (const x of r) if (x.kind === mark.kind) x.up = true;
      }
      // Pruitt: a witness on his arm walks slower (Vivian's calling card: no extra time).
      const slow = n.pruitt?.witness && !n.pruitt.walked && !n.keepsakes.includes('calling-card') ? PRUITT.walkMinutes : 0;
      const minutes = cab || opt.free ? 0 : opt.minutes + slow;
      if (n.rides && !cab) { n.rides--; if (!n.rides) { delete n.rides; say(n, 'stop', 'The police car runs dry. I leave it where somebody will find it.'); } }
      n.clock += minutes;
      say(n, 'walk', cab ? `A cab to the ${LANE_NAME[opt.lane]}: no walking time.` : `You walk ${opt.crossed ? `across ${opt.crossed} lane${opt.crossed === 1 ? '' : 's'}` : 'on'}: ${minutes} minutes.`);
      if (dawnCheck(n)) return done();
      const jumped = !!n.jumped; delete n.jumped; // the runner's bag (a random event): they are waiting, cab or no cab
      if (n.john) {
        if (n.path.length === 0 && surpriseNow(n, 'The lost night')) return done(lostNight(n)); // the first walk of the night
        johnDry(n);
        if (n.mode.m !== 'map' || dawnCheck(n)) return done();
      }
      if (n.john && !jumped) {
        // John: the patrols are looking for him. 4% per Heat on every walk; a catch fight costs an hour.
        if (!cab && n.heat > 0 && n.row > 0) {
          const chance = Math.min(0.9, n.heat * JOHN.catchOdds * (n.weather === 'rain' ? NIGHT.rainAmbush : 1) * (owes(n.run, 'badge') ? 0.5 : 1));
          const [hit, roll, rng] = rollChance(n.rng, chance);
          n.rng = rng;
          say(n, 'roll', `Patrol roll: ${(chance * 100).toFixed(0)}% at Heat ${n.heat}. Roll ${roll.toFixed(3)}: ${hit ? 'caught' : 'clear'}.`);
          if (hit) {
            n.stats.ambushes++;
            n.pending = { row: opt.stop.row, lane: opt.lane };
            n.john.catching = true;
            if (n.heat >= 7) say(n, 'stop', JOHN_HEAT['Very high Heat']!);
            say(n, 'bad', 'Two uniforms step out of a doorway. They act first.');
            return done(begin(n, 'catch', 'ambush'));
          }
        }
        return done(arrive(n, opt.stop.row, opt.lane));
      }
      // Ambush: 2% per Heat point on every walk; a lane crossing rolls twice. A cab rolls nothing.
      if (jumped || (!cab && n.heat > 0 && n.row > 0)) {
        // Ray: at high Loyalty the patrols are called off (half the odds); at low, Shaw's men are out looking (DRAFT x1.5).
        const loyal = n.ray ? [1.5, 1, 0.5][rayTier(n)]! : 1;
        const chance = n.heat * (heat5For(n.run.hero) ? HEAT5.perPip : NIGHT.ambushPerHeat) * loyal * (n.weather === 'rain' ? NIGHT.rainAmbush : 1) * (owes(n.run, 'badge') ? 0.5 : 1) * ruleMul(n.run, 'ambush') * (holds(n, 'fedora') ? RELIC_N.fedora : 1); // nobody looks twice in the rain; Doyle's old beat halves it
        for (let i = 0; i < opt.rolls; i++) {
          const [hit, roll, rng] = rollChance(n.rng, jumped ? 1 : chance);
          n.rng = rng;
          say(n, 'roll', `Ambush roll${opt.rolls > 1 ? ` ${i + 1} of ${opt.rolls}` : ''}: ${jumped ? 'they want the bag back' : `${(chance * 100).toFixed(0)}% at Heat ${n.heat}`}. Roll ${roll.toFixed(3)}: ${hit ? 'ambushed' : 'clear'}.`);
          if (!hit) continue;
          const hv = Math.max(1, heat5For(n.run.hero) ? Math.min(10, n.heat * 2) : n.heat); // who comes still goes by the old 0-10 bands
          const band = AMBUSHERS.find(([lo, hi]) => hv >= lo && hv <= hi)!;
          let [who, rng2] = pickWeighted(n.rng, band[2]);
          n.rng = rng2;
          if (n.ray && rayTier(n) === 0) who = isLate(n) ? 'cop-and-thug' : 'crooked-cop'; // Shaw's men
          n.stats.ambushes++;
          n.pending = { row: opt.stop.row, lane: opt.lane };
          say(n, 'bad', `Ambush on the way: ${who}. They act first.`);
          return done(begin(n, who, 'ambush'));
        }
      }
      return done(arrive(n, opt.stop.row, opt.lane));
    }
  }
}
