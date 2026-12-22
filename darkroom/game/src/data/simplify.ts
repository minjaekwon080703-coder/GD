// Simplify the systems (Dec 17, 2026, thread "Simplify Darkroom's systems"; the person picked 1a 2a 3a 4a 5a 6a).
// Core loop: fight your way through the night before 6:00, break the suspects for Motive, Means and Opportunity,
// and pin the killer on the case board; at dawn the night resets, but what you learned stays.
// The review is project files darkroom/simplify/Darkroom simplify review.docx (numbers there are the # column).
// Every switch is on in the game; tests/setup.ts turns them off so the older rule tests keep their numbers,
// and tests/simplify.test.ts checks each one with it on.
import type { Hero } from '../engine/types';

export const SIMPLE = {
  /** #4: three lanes all night: no Market split, no swing bridge. */
  noSplitBridge: true,
  /** #43: the stray cat is gone. */
  noCat: true,
  /** #30: no weather roll; fog and rain only come as tonight cards (FOG BANK, DOWNPOUR). */
  noWeather: true,
  /** #22: the diner is folded into the pawn shop (its goods are sold there). */
  dinerInPawn: true,
  /** #22, #29: the quiet booth is folded into the phone booth: when Heat is up, the call offers to lay low. */
  boothInPhone: true,
  /** #19: Heat runs 0 to 5, only raises ambush odds (no price rise), and nothing raises it on loop 1. */
  heat5: true,
  /** #11: Doubt becomes a Wound; Regret shows as a Deep wound. */
  onlyWound: true,
  /** #12: two statuses with one name each in both fights (Rattled, Off balance). */
  twoStatuses: true,
  /** #14: no stance tabs; the three ways to sit are reward cards. */
  noStances: true,
  /** #24: Fuse only (no Push it), and only from loop 3, as the darkroom's twist. */
  fuseOnly: true,
  /** #28: keepers no longer remember your last buy (the loop 5 perk). */
  noKeeperMemo: true,
  /** #33: a warned suspect no longer makes every other suspect tougher. */
  noWarnSpread: true,
  /** #40, #42: a finished matchbook set unlocks a keepsake on the office shelf instead of its own bonus. */
  matchToShelf: true,
  /** #38: side case favors trimmed to six. */
  favors6: true,
  /** #47: the murmur tutorial says four lines; the rest is shown. */
  shortTutor: true,
  /** Part 5: the unlock ladder (Kessler's game; the other heroes keep their own story beats). */
  ladder: true,
  /** Dec 22: the fuller set of fight effects (data/effects.ts): Kessler, and the four others with their new builds. */
  effects: true,
  /** Dec 22 (the four others): loop 1 is only their own rule; the second half of their meter comes on loop 2, the story chase on loop 3. */
  slowStart: true,
  /** Dec 22 (the four others): one keepsake of their choice comes through the dawn with them (Kessler keeps them all). */
  oneKeepsake: true,
  /** Dec 22: one fight a case that breaks their own rules (John: The lost night. Pruitt: The hearing. Nora: High tide. Ray: His father's lesson). */
  surprise: true,
};

/** Part 5: the loop each thing first turns up on (Kessler). */
export const UNLOCK = {
  suspects: 2, // Vivian, Whitcomb and the Deacon's back room (the hotel bar, the Courier, the jazz club are shut on loop 1)
  evidence: 2, // the evidence room
  cardGame: 2, // the pub's card game
  keepsakeShop: 2, // keepsakes for sale at the pawn shop
  sides: 3, // side case clippings and stray clues
  tail: 3, // the killer's walk home after the pier
  fuse: 3, // the darkroom's Fuse
} as const;

/** Heat on the 0-5 scale: gains and drops are halved, rounding away from zero (+3 is +2, -2 is -1). */
export const HEAT5 = { max: 5, perPip: 0.04 } as const;
export const heatStep = (d: number, on = SIMPLE.heat5): number => (on ? Math.sign(d) * Math.ceil(Math.abs(d) / 2) : d);

/** The heroes on the Dec 22 build (thread "Give each character a different build"): their own way to fight, plus the parts of
 *  Kessler's newer game that suit them. */
export const rebuilt = (hero: Hero | undefined): boolean => hero === 'john' || hero === 'pruitt' || hero === 'nora' || hero === 'ray';
/** Effect symbols and the enemy effects behind them. */
export const effectsFor = (hero: Hero | undefined): boolean => SIMPLE.effects && ((hero ?? 'kessler') === 'kessler' || rebuilt(hero));

/** Heat 0 to 5 (#19): everyone but John, whose cards count Heat up to 10, so he keeps the long meter. */
export const heat5For = (hero: Hero | undefined): boolean => SIMPLE.heat5 && ((hero ?? 'kessler') === 'kessler' || (rebuilt(hero) && hero !== 'john'));
/** The stop merges (#22): all five. Ray's trail goes past the pawn shop instead of the diner (night.ts, rayRoute). */
export const mergedStopsFor = (hero: Hero | undefined): boolean => (SIMPLE.dinerInPawn || SIMPLE.boothInPhone) && ((hero ?? 'kessler') === 'kessler' || rebuilt(hero));
/** Is the unlock ladder on for this hero? */
export const laddered = (hero: Hero | undefined): boolean => SIMPLE.ladder && (hero ?? 'kessler') === 'kessler';
/** Has this thing turned up yet on this loop? Always yes for the other heroes or with the ladder off. */
export const unlocked = (run: { loop: number; hero?: Hero }, what: keyof typeof UNLOCK): boolean => !laddered(run.hero) || run.loop >= UNLOCK[what];

/** #11, #12: the plain words for junk cards and statuses, wherever card or move text is shown. */
const WORDS: [RegExp, string][] = [
  [/\bDazed\b/g, 'Rattled'], [/\bSweating\b/g, 'Rattled'], [/\bWinded\b/g, 'Off balance'], [/\bFlustered\b/g, 'Off balance'],
  [/\bDAZED\b/g, 'RATTLED'], [/\bSWEATING\b/g, 'RATTLED'], [/\bWINDED\b/g, 'OFF BALANCE'], [/\bFLUSTERED\b/g, 'OFF BALANCE'],
  [/\ba Doubt\b/g, 'a Wound'], [/\bDoubts\b/g, 'Wounds'], [/\bDoubt\b/g, 'Wound'],
  [/\ba Regret\b/g, 'a Deep wound'], [/\bRegret\b/g, 'Deep wound'],
];
export function plainWords(text: string): string {
  if (!SIMPLE.twoStatuses && !SIMPLE.onlyWound) return text;
  let t = text;
  for (const [re, to] of WORDS) {
    const status = /Dazed|Sweating|Winded|Flustered|DAZED|SWEATING|WINDED|FLUSTERED/.test(re.source);
    if (status ? SIMPLE.twoStatuses : SIMPLE.onlyWound) t = t.replace(re, to);
  }
  return t;
}

/** #14: the three stance cards every hero can find (names and rules come from data/stances.ts for the hero). */
export const STANCE_CARD = { lean: 'sit-lean', sit: 'sit-back', stand: 'sit-stand' } as const;

/** #40: a finished matchbook set unlocks this keepsake on the shelf (Kessler). The other heroes get the first of
 *  their pawn shop keepsakes they haven't unlocked. */
export const SET_KEEPSAKE: Record<string, string> = { bars: 'old-badge', counters: 'pocket-watch' };

/** #38: six favors kept from the pool of ten (cut: Dot's coat check, Russo's coffee (a second +1 Nerve), Danny (a Grit cut),
 *  Father Quinlan (a Wound cleaner)). Those cases pay cash only. */
export const FAVORS_KEPT = ['camera', 'watch', 'ferry', 'badge', 'letters', 'stock', 'switchboard', 'room512'] as const; // six from the pool, plus the two hidden cases

/** #47: the four tutorial lines kept. */
export const TUTOR_KEPT = ['clock', 'goal', 'lens', 'memory', 'keep'] as const;

/** The bosses keep their own places (the Choirboy at the gym) and can be tried again: all five. */
export const bossPlaces = (hero: Hero | undefined): boolean => laddered(hero) || (SIMPLE.ladder && rebuilt(hero));

/** The slow start: 'second' is the other half of their meter (John: blackouts, patrols and Heat cards; Pruitt: the Fees columns
 *  and the five o'clock judge; Nora: the bay takes cards; Ray: Word, clamming up and Kessler's trail), 'chase' their story
 *  (John: notes for Kessler; Pruitt: walking a witness to the pier; Nora: Dewey; Ray: Kessler face to face). */
export const SLOW = { second: 2, chase: 3 } as const;
export const opened = (run: { loop: number; hero?: Hero }, what: keyof typeof SLOW): boolean => !SIMPLE.slowStart || !rebuilt(run.hero) || run.loop >= SLOW[what];
