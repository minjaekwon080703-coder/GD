// Interrogation stances, one set per hero (the person picked "own names and own effects", Dec 12, 2026).
// The three slots stay lean / sit / stand in the rules; each hero gives them their own words and their own catch.
// Every number is a DRAFT, checked with the balance bot (tools/sim).
import type { Hero, Stance } from '../engine/types';

export interface StanceDef {
  name: string;
  /** What it does, short, two lines for the tab (joined with a line break there). */
  does: [string, string];
  /** The hover note: the whole rule in a sentence. */
  tip: string;
  /** Minutes added to (or taken off) each of his words while you sit like this. */
  hurt: number;
}

export const STANCES: Record<Hero, Record<Stance, StanceDef>> = {
  kessler: {
    lean: { name: 'LEAN IN', does: ['PRESSURE +2', 'HURT +1'], hurt: 1, tip: 'Lean in: Pressure cards deal 2 more, his words cost you 1 more minute.' },
    sit: { name: 'SIT BACK', does: ['HURT −1', 'PRESSURE −1'], hurt: -1, tip: 'Sit back: his words cost you 1 minute less, Pressure cards deal 1 less.' },
    stand: { name: 'STAND UP', does: ['EVIDENCE +2', 'NO CALM'], hurt: 0, tip: 'Stand up: Evidence cards deal 2 more, no Calm cards.' },
  },
  // Ray: the badge or the street. His two-sided cards lean one way or the other.
  ray: {
    lean: { name: 'PRESS HIM', does: ['STREET SIDES +1', 'HURT +1'], hurt: 1, tip: 'Press him: street sides deal 1 more, his words cost you 1 more minute.' },
    sit: { name: 'BY THE BOOK', does: ['HURT −1', 'STREET SIDES −1'], hurt: -1, tip: 'By the book: his words cost you 1 minute less, street sides deal 1 less.' },
    stand: { name: 'BADGE OUT', does: ['BADGE SIDES +2', 'NO STREET SIDES'], hurt: 0, tip: 'Badge out: badge sides deal 2 more, street sides can’t be played.' },
  },
  // Nora: the ledger and the Undertow.
  nora: {
    lean: { name: 'LEAN CLOSE', does: ['ENTRIES +1 OWED', 'HURT +1'], hurt: 1, tip: 'Lean close: each Entry card puts 1 more Owed mark, his words cost you 1 more minute.' },
    sit: { name: 'FOLD HANDS', does: ['UNDERTOW −2', 'BLACKMAIL −2'], hurt: 0, tip: 'Fold your hands: Blackmail raises the Undertow 2 less, but deals 2 less.' },
    stand: { name: 'OPEN THE LEDGER', does: ['CALL IN +1 A MARK', 'UNDERTOW +2'], hurt: 0, tip: 'Open the ledger: calling in deals 1 more for every Owed mark, but Blackmail raises the Undertow 2 more.' },
  },
  // John: how the drink sits with him.
  john: {
    lean: { name: 'IN HIS FACE', does: ['DRUNK EVIDENCE WORKS', 'HURT +1'], hurt: 1, tip: 'In his face: your Evidence cancels lies even when you are drunk, his words cost you 1 more minute.' },
    sit: { name: 'SLUMP', does: ['HURT −1', 'DRINK +1 A TURN'], hurt: -1, tip: 'Slump: his words cost you 1 minute less, but Drink goes up 1 at the end of each turn.' },
    stand: { name: 'STRAIGHTEN UP', does: ['DRINK −1 A TURN', 'NO CALM'], hurt: 0, tip: 'Straighten up: Drink goes down 1 at the end of each turn, no Calm cards.' },
  },
  // Pruitt: the courtroom manners.
  pruitt: {
    lean: { name: 'APPROACH', does: ['QUESTIONS +1 A STEP', 'HURT +1'], hurt: 1, tip: 'Approach the witness: Questions deal 1 more for every step in the line, his words cost you 1 more minute.' },
    sit: { name: 'TAKE A SEAT', does: ['HURT −1', 'QUESTIONS −2'], hurt: -1, tip: 'Take a seat: his words cost you 1 minute less, Questions deal 2 less.' },
    stand: { name: 'FOR THE RECORD', does: ['LIES KEEP THE LINE', 'HURT +1'], hurt: 1, tip: 'For the record: a lie he tells doesn’t break your line, but his words cost you 1 more minute.' },
  },
};
export const stanceOf = (hero: Hero | undefined, s: Stance): StanceDef => STANCES[hero ?? 'kessler'][s];
