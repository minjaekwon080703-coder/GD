// Every shape of data the rules use. All of it is plain data (numbers, text, lists),
// so a whole fight can be saved, copied and replayed.

import type { Rng } from './rng';

// ---------- cards ----------

export type Side = 'street' | 'interrogation' | 'both';
export type FightKind = 'street' | 'interrogation';
/** What a card does. 'strike/pressure' is a Strike in street fights and Pressure in interrogations. */
export type CardType = 'strike' | 'pressure' | 'strike/pressure' | 'evidence' | 'calm' | 'echo' | 'habit' | 'memory' | 'wound' | 'doubt'
  // Harold Pruitt's Objections: Set face-down, they spring on the opponent's matching move.
  | 'objection';
export type Paper = 'starter' | 'newsprint' | 'casefile' | 'photo' | 'silver' | 'bone' | 'junk';
export type Tag = 'motive' | 'means' | 'opportunity' | 'none' | 'any';
export type Status = 'dazed' | 'winded' | 'sweating' | 'flustered';
export type Family = 'plain' | 'contradictions' | 'dirty' | 'echoes' | 'onetwo' | 'clock' | 'memory' | 'junk'
  // Ray Doyle's families (Card pool - Ray Doyle.md)
  | 'chains' | 'book' | 'offbook' | 'turnover' | 'trail'
  // Nora Malone's families (Card pool - Nora Malone.md)
  | 'entries' | 'callin' | 'penance' | 'deep' | 'search'
  // John Doe's families (Card pool - John Doe.md)
  | 'lastround' | 'dryspell' | 'onrun' | 'napkin' | 'blackout'
  // Harold Pruitt's families (Card pool - Harold Pruitt.md)
  | 'lines' | 'objections' | 'billable' | 'record' | 'depth'
  // Shared combo cards (Dec 11, 2026): cards that come back to your hand, and what pays off long turns
  | 'returns';
/** Who is playing: Kessler, or another character after the first solve (Gameplay.md, Other playable characters). */
export type Hero = 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt';
/** Ray's two-sided cards: the typed badge side (front) or the pencil street side (back). */
export type Face = 'b' | 's';

/** A number that may change when the card is upgraded: [normal, upgraded]. */
export type N = number | [number, number];

/** Things the cards count. */
export type Counter =
  | 'otherStrikes' // Strikes already played this turn (Dirty and echoed Strikes count)
  | 'timesHurt' // how many times you lost minutes this fight, to a hit or to your own card (Getting even)
  | 'minutesLost' // minutes lost this fight (hits, Stalls, your own costs; not the 3-minute ticks)
  | 'liesCaught' // lies cancelled or torn down this fight
  | 'lastMoveMinutes' // what the opponent's last move tried to cost you, before Calm
  | 'composureLost' // Composure the suspect has already lost this fight
  // Added Dec 10, 2026 (cards with more combos):
  | 'dazed' | 'sweating' | 'winded' | 'flustered' // turns of that status on the target (or the most on anyone, for costs)
  | 'calmNow' // Calm you have up right now (blocks the coming moves)
  | 'cardsPlayed' // cards you've played from your hand this turn
  | 'held' // turns this copy has stayed in your hand (Hold)
  | 'edgeNow' // your Edge
  // Ray Doyle (Card pool - Ray Doyle.md):
  | 'chain' // his held Strike chain
  | 'trail' // trail marks found tonight
  | 'badgeFight' | 'streetFight' // badge / street sides played this fight
  | 'badgeTurn' | 'streetTurn' // ... this turn
  | 'preventedTurn' // minutes your Calm has prevented this turn
  | 'enemies' // opponents still standing
  | 'switchTurn' // times he changed sides this turn (Dec 22)
  // Nora Malone (Card pool - Nora Malone.md):
  | 'owed' // Owed marks on the target
  | 'undertow' // her Undertow right now
  | 'under' // cards the bay has taken this fight
  | 'sightings' // Dewey's trail marks found tonight
  | 'turnsPassed' // turns gone by this fight (this one included)
  | 'blackmailFight' // Blackmail cards played this fight
  // John Doe (Card pool - John Doe.md):
  | 'drink' // his Drink right now (0 to 10)
  | 'heatNow' // Heat right now (the night's, plus what this fight has added)
  | 'haze' // blackouts tonight
  | 'notesTonight' // notes left tonight (this fight's included)
  | 'notesLanded' // notes from last loop that changed Kessler's route
  | 'soberTurn' | 'soberFight' // sober-text cards played this turn / this fight
  // Harold Pruitt (Card pool - Harold Pruitt.md):
  | 'facts' // sealed facts on the record (the night's, plus what this fight has added)
  | 'factsHere' // 1 if this suspect already has a fact they hold on the record
  | 'steps' // steps in the open line
  | 'billFight' // Billable cards played this fight
  | 'deacon' | 'friend' | 'fees' // the Fees columns (fees is both added together)
  // Slay the Spire style cards (Dec 22, 2026):
  | 'strikesOwned' // Strikes in your hand, draw pile and discard pile (not the card being played)
  | 'pairs' // cards in your hand that share a name with another one there
  | 'grown' // what this card has gained from grow, growAll and growNight
  | 'witness'; // 1 while a witness walks with him

export type MoveKind = 'swing' | 'grab' | 'run' | 'backup' | 'lie' | 'stall' | 'other';

export type Cond =
  | { shown: MoveKind[] } // the target's shown move is one of these kinds
  | { shownLie: true } // the shown move is a lie (real or made)
  | { targetHas: Status }
  | { atLeast: [Counter, number] }
  | { clammed: true } // the target has clammed up this fight (Ray)
  | { turned: true } // this card was turned over (Ray's Turnover)
  | { switched: true } // this card is the other side from the one before (Ray, Dec 22)
  | { kind: FightKind }
  | { kesslerHurt: true } // Kessler already beat this opponent tonight (Ray's trail)
  | { below: [Counter, number] } // a counter is under a number (Nora: Undertow under 30)
  | { seenDewey: true } // the target has seen Dewey tonight (Nora's Asked after him)
  | { broke: true }; // the target is beaten (John's Flophouse alibi: if this breaks the suspect)

export type Trigger = 'play' | 'burn' | 'junk' // Dec 22: a card played from the hand, a card Burned on your turn, an unplayable card drawn
  | 'strike' | 'turnStart' | 'turnEnd' | 'lieCaught' | 'echo' | 'bigHit' | 'dirty' | 'calm'
  | 'chainBreak' | 'chain5' | 'turnover' | 'street' // Ray
  | 'switch' | 'switch1' | 'switch3' // Ray (Dec 22): every change of sides, the first of a turn, the third of a turn
  | 'bayTakes' | 'callIn' // Nora
  | 'note' // John: whenever he leaves a Note
  | 'drinkUp' // John: whenever his Drink goes up (The empties)
  | 'calmUp' // Pruitt: whenever a card gives him Calm (Death by paperwork)
  | 'hurt' // Pruitt: whenever a hit costs you minutes (Thicker skin)
  | 'selfHurt' // John: whenever one of your own cards costs you minutes (Every bruise)
  | 'objection' // Pruitt: whenever an Objection springs
  | 'stopped' // Pruitt: whenever a hit on you is prevented to the last minute; the one who threw it is the target (Countersuit)
  | 'heldFirm'; // Pruitt: their turn is over and no move of theirs cost you a minute (War of attrition)

export type Flag =
  | 'rhythm' // the third Strike each turn deals double
  | 'strikePlus' // Strikes deal +n
  | 'killerInstinct' // each Strike gives the next Strike this turn +n
  | 'scarTissue' // Wounds can be played for 0: n damage, then Burn
  | 'anyTag' // Evidence cancels any lie, whatever its tag
  | 'polygraph' // every shown move is also a lie with the suspect's usual tag
  | 'dirtyFree' // Dirty cards cost 0
  | 'secondTake' // the first card played each turn echoes next turn
  | 'nerveUp' // +n Nerve every turn
  // Ray:
  | 'chainOnBadge' // the first badge side each turn adds 1 Chain
  | 'chainPer1' // Strikes deal +1 per Chain instead of per 3
  | 'idleKeep' // a hit takes only 1 Chain, not half (before Dec 22: a turn without a Strike doesn't break it)
  | 'cleanRecord' // badge sides add no Word
  | 'thirdBadgeFree' // every third badge side costs 0
  | 'streetPlus' // street sides deal +n
  | 'turnedBadgePlus' | 'turnedStreetPlus' // turned-over sides deal +n
  | 'trailPlus' // Trail counts +n for every card
  // Nora:
  | 'owedDouble' // Owed marks count double when called in (Sins of the fathers)
  | 'squeeze' // calling in deals +n per mark
  | 'collector' // each call-in puts 1 Owed back
  | 'owedFloor' // a big hit can't take their Owed below 2 (Accounts receivable)
  | 'firstOwes' // your first card each turn puts 1 Owed (Standing order)
  | 'stillWater' // the bay takes a card only every other turn
  | 'calmLowers' // each Calm lowers the Undertow by n (Benediction)
  | 'compound' // at the start of each turn, +1 Owed if they owe 2 or more
  | 'kneeler' // at the start of each turn, if Undertow is under 30, prevent 2 minutes
  | 'lowTide' | 'bottomFeeder' | 'drownedLuck' // whenever the bay takes a card: prevent 3 / +1 Owed / draw 1
  | 'judgement' // Dec 22: a mark is worth n more against what they have left
  | 'nextOfKin' // Dec 22: when someone goes down, half of their marks move to the next one
  | 'veil' // Dec 22: whenever Owed marks go on someone, prevent n minutes
  | 'doubleEntry' // your next Entry this turn puts 1 more
  // John:
  | 'dogHair' // Strikes deal +1 per 2 Drink (Hair of the dog)
  | 'bender' // drunk-text Strikes deal +n
  | 'punchDrunk' // hits against you cost 1 less minute per 3 Drink
  | 'pickled' // the hand reads drunk text from Drink 3
  | 'pickledPlus' // Strikes deal +1 per Drink above 5
  | 'wagon' // Drink can't rise this fight
  | 'plainSpeak' // sober-text Pressure deals +n
  | 'lucid' // once a turn, the first card played reads its sober text
  | 'heatStrike3' | 'heatStrike2' // Strikes deal +1 per 3 (per 2) Heat
  | 'fugitive' // while Heat is 7 or more, the first hit each turn costs no minutes
  | 'postscript' // Notes left this fight count as two
  | 'noteDouble' // the next Note this fight counts as two (Pass it to the bartender)
  // Pruitt:
  | 'patientMan' // your first Leading each turn draws 1
  | 'leadingDouble' // Leading cards count as 2 steps
  | 'autoLine' // each turn you start with no line open, a line opens on its own
  | 'counselsTable' // up to 3 Objections can be set at once
  | 'handThatFeeds' // your first Billable each turn costs 0
  | 'lawyerShield' // street: the first hit each turn costs n fewer minutes
  // Combo cards (Dec 11, 2026):
  | 'backPocket' // the first card costing 2 or more each turn goes back to your hand
  | 'sleight' // a card that goes back to your hand costs 0 the next time you play it this turn
  | 'momentum' // every 4th card you play each turn gives n Nerve
  | 'quickHands' // a card that goes back to your hand deals +n this turn
  | 'quickDraw' // ... and you draw n
  | 'interest' // Nora: at the start of each turn, each opponent's Owed doubles (up to +n)
  | 'bottomsUp' // John: whenever Drink goes up, the next Strike this turn deals +n
  | 'glassJaw' // John: every hit on you costs n more
  | 'keepCalm' // Pruitt: all of your unused Calm carries over, not half
  | 'longCross'; // Pruitt: Leading cards add 1 more step; once a turn, a Question doesn't close the line

/** The small reusable pieces that card effects are built from. */
export type Effect =
  | { k: 'dmg'; n: N; per?: { c: Counter; n: N; every?: number; cap?: number }; per2?: { c: Counter; n: N; every?: number }; times?: N | 'X'; timesPer?: Counter; all?: boolean; upTo?: number; random?: boolean }
  | { k: 'calm'; n: N; per?: { c: Counter; n: N; every?: number; cap?: number }; loose?: boolean } // loose: only for this turn, never carried over or counted (Play dead)
  | { k: 'draw'; n: N; per?: { c: Counter; n: N; every?: number; cap?: number } }
  | { k: 'drawEvidence'; n: N; shownTag?: boolean }
  | { k: 'status'; s: Status; n: N; all?: boolean }
  // Slay the Spire style cards (Dec 22, 2026):
  | { k: 'copySelf' } // a copy of this card goes to your discard pile, for this fight
  | { k: 'grow'; n: N } // this copy deals +n for the rest of the fight (read by the counter 'grown')
  | { k: 'growAll'; n: N } // ... every copy of this card does
  | { k: 'growNight'; n: N } // ... this copy, for the rest of the night
  | { k: 'doubleCrack' } // double the target's Cracking
  | { k: 'crackNow' } // the target takes damage equal to its Cracking now, past lies and Guard; Cracking stays
  | { k: 'burnHand'; n: N } // burn every other card in your hand, n damage for each
  | { k: 'freeRandom' } // a random card in your hand costs 0 for the rest of the fight
  | { k: 'drip'; n: N } // n damage to every opponent, not raised by Edge
  | { k: 'crack'; n: N; all?: boolean } // Cracking (Dec 22): hurts by itself at the start of his move, then drops by 1
  | { k: 'edge'; n: N; per?: { c: Counter; n: N; every?: number } }
  | { k: 'discountNext'; n: N } // the next card you play this turn costs n less
  | { k: 'extraStrike'; n: N } // counts as n more Strikes played this turn (for Strike chains)
  | { k: 'cool'; n: N }
  | { k: 'nerve'; n: N }
  | { k: 'stance'; s: Stance } // simplify #14: how you sit at the table, as a card
  | { k: 'pay'; n: N } // lose minutes as your own cost
  | { k: 'debt'; n: N } // lose minutes at the start of next turn
  | { k: 'addCard'; card: string; n: N; fades?: boolean }
  | { k: 'if'; cond: Cond; then: Effect[]; else?: Effect[] }
  | { k: 'evidence'; tag: Tag; bonus: N } // cancel a matching shown lie (+bonus) or tear down a told one (+half)
  | { k: 'memory'; lie: string; n: N } // cancel or tear down one named lie
  | { k: 'makeLie' } // the shown move becomes a lie with the usual tag
  | { k: 'peek'; n: N } // see more of the opponent's coming moves
  | { k: 'cancelMove'; only?: MoveKind[] } // the shown move doesn't happen
  | { k: 'loseHalf' } // the target loses half of what it has left
  | { k: 'stripLies' } // every told lie loses its block
  | { k: 'echoSelf' } // this card echoes next turn
  | { k: 'echoLast'; times?: number } // next turn, replay the last card played this turn
  | { k: 'replayLast' } // right now, replay the last card played this turn
  | { k: 'echoMostExpensive' }
  | { k: 'echoCosts'; costs: number[] } // next turn, replay every card played this turn with one of these costs
  | { k: 'echoAll' } // every card played this turn echoes next turn
  | { k: 'echoNext'; type: CardType } // the next card of this type played this turn echoes
  | { k: 'redraw' } // discard the picked cards, then draw that many
  | { k: 'burnDead' } // burn one picked card that can't be played in this fight
  | { k: 'nextStrike'; n: N } // next turn, your first Strike deals +n
  | { k: 'habit'; on: Trigger; fx: Effect[] } // lasts the fight: do fx whenever the trigger happens
  | { k: 'flag'; flag: Flag; n?: N } // lasts the fight: a standing rule
  | { k: 'envelope' } // Whitcomb's envelope: the interrogation ends, paid off
  | { k: 'denial'; tag: Tag; n: N } // a clue memory in the final fight: cancel or tear down one of his denials with this tag
  // Ray:
  | { k: 'chain'; n: N; per?: { c: Counter; n: N; every?: number } } // add to the held Strike chain
  | { k: 'chainKeep' } // Chain doesn't break this turn
  | { k: 'chainRestore' } // Chain goes back to what it was before it last broke
  | { k: 'word'; n: number } // Word up or down
  | { k: 'wordZero' }
  | { k: 'turnHand' } // turn over every two-sided card in your hand
  | { k: 'nerveNext'; n: N } // +n Nerve next turn
  | { k: 'nextLieLess'; n: N } // the target's next lie blocks n less
  // Nora:
  | { k: 'owe'; n: N; per?: { c: Counter; n: N; every?: number; cap?: number }; all?: boolean; ifShown?: MoveKind[]; times?: 'X' } // put Owed marks on the target
  | { k: 'freeze'; n: N } // nobody's marks can be wiped for n turns (Frozen account)
  | { k: 'owedDouble'; cap: number } // double their Owed (up to +cap)
  | { k: 'callIn'; n: N; keep?: number | 'all'; plus?: { c: Counter; n: N; every?: number }; all?: boolean; cash?: number } // Blackmail: deal n per Owed mark, then remove them
  | { k: 'unowe'; n: number | 'all'; undertowPer?: number } // remove Owed marks (Let it go: -1 Undertow per mark)
  | { k: 'undertow'; n: number } // Undertow up or down
  // Combo cards (Dec 11, 2026). One rule for all of them: a card can come back to your hand at most twice a turn,
  // and a card that brings cards back (kw.returns) is never brought back itself.
  | { k: 'returnLast'; n?: N; only?: 'blackmail' | 'leading'; flip?: boolean; free?: boolean; cheaper?: N } // the last n cards you played this turn go back to your hand
  | { k: 'copyLast' } // a copy of the last card you played goes to your hand; it Fades
  | { k: 'discardToHand'; n: N } // the top n cards of your discard pile go to your hand
  | { k: 'discardToTop' } // the top card of your discard pile goes on top of your draw pile
  | { k: 'doubleNext' } // the next card you play this turn is played twice
  | { k: 'bothNext' } // Ray: the next card you play this turn plays both of its sides (Night court)
  | { k: 'chainSpend' } // Ray: Chain drops to 0 (spent, not broken)
  | { k: 'goUnder' } // put the picked card from your hand under
  | { k: 'bringBack'; n: number } // bring back cards from under into your hand
  | { k: 'cleanBreak' } // if this breaks the suspect, the break counts as clean (Spare him)
  | { k: 'cash'; n: number } // pay cash (negative) or get it
  | { k: 'unwound' } // remove every Wound in your hand
  // John:
  | { k: 'drink'; n: number } // Drink up or down
  | { k: 'drinkTo'; n: number } // Drink goes to n
  | { k: 'heat'; n: number } // Heat after the fight (Lay low is -1)
  | { k: 'heatTo'; n: number } // Heat goes to n
  | { k: 'blackoutAfter' } // he blacks out when this fight ends
  | { k: 'discardRandom'; n: number } // discard n random cards from your hand
  | { k: 'edgeTurn'; n: N } // +n Edge until the turn ends (Lead with the chin)
  | { k: 'doubleEdge' } // your Edge doubles (See red)
  | { k: 'noCalm' } // no Calm at all this turn
  | { k: 'exposed' } // the next hit you take is doubled (Throw everything)
  | { k: 'soberTurn' } // this turn the hand reads sober text (Lucid moment, drunk)
  | { k: 'deadLetter' } // take back a Note left at this stop earlier tonight: it costs 0 this fight
  // Pruitt:
  | { k: 'open'; steps: number } // a Foundation: open a line (if none is open), with this many steps already in it
  | { k: 'step'; n: number } // a Leading card: add steps to the open line
  | { k: 'close'; n: N; perStep: N; per?: { c: Counter; n: N; every?: number; cap?: number }; keep?: boolean; two?: number } // a Question: close the line and deal n + perStep per step
  | { k: 'fees'; deacon: number; friend: number } // Billable: add to the Fees columns
  | { k: 'reopen' } // once a fight: a broken line opens again with its old steps (Rephrase)
  | { k: 'oath' } // the next lie they tell doesn't break the line (Under oath)
  | { k: 'withdraw' } // take a set Objection back into your hand
  | { k: 'doubleCalm' } // your Calm doubles (Double jeopardy)
  | { k: 'wear'; n: N } // their hits and stalls cost n fewer for the rest of the fight (Wear him down)
  | { k: 'gag'; n: number } // for n turns no hit costs more than 1 minute; then 1 less Nerve for a turn (Gag order)
  // what an Objection does when it springs (on the move being made):
  | { k: 'shield'; n: N } // prevent up to n of this move's minutes
  | { k: 'halveMove' } // this move's numbers are halved
  | { k: 'lineSafe' } // the open line can't break this turn
  | { k: 'reflect' } // they take half of this move themselves, and you lose that half less
  | { k: 'skipNext' } // none of their moves next turn
  | { k: 'lucky'; n: N; big: N } // n damage, or big one time in three
  | { k: 'uniformIn'; n: number } // a uniform turns up in n turns and ends the street fight
  | { k: 'drawLess'; n: number } // draw n fewer next turn
  | { k: 'slip' }; // end a street fight now: no card, no cash, +1 Heat

export interface Keywords {
  burn?: boolean; // once played, gone until the fight ends
  hold?: boolean; // stays in hand at the end of the turn
  opener?: boolean; // always in the first hand
  fades?: boolean; // burned if still in hand at the end of the turn
  sellOut?: boolean; // to play it, burn another real card from your hand (not a Wound, Doubt or Regret)
  turnover?: boolean; // Ray: after one side is played, it comes back next turn showing the other side
  entry?: boolean; // Nora: an Entry card (puts Owed marks; read by Double entry)
  note?: boolean; // John: left at this stop as a note for Kessler instead of discarded (while note slots remain)
  believed?: boolean; // John: ignores Nobody believes a drunk
  sure?: boolean; // John: this note always lands (The last note)
  signed?: boolean; // John: next loop Kessler comes to this stop first (Signed John Doe)
  follows?: boolean; // Ray: whenever he changes sides, it comes back from the discard pile to his hand (once a turn)
  returns?: boolean; // brings cards back to your hand: never brought back itself
  comeback?: boolean; // goes back to your hand after you play it (twice a turn at most)
}

export interface CardDef {
  id: string;
  /** Simplify #14: a how-you-sit card (its name and rule come from the hero's stances). */
  sit?: Stance;
  name: string;
  side: Side;
  type: CardType;
  paper: Paper;
  family: Family;
  cost: N | 'X';
  /** Hidden Guilt added each time it is played. Never printed. */
  dirty?: number;
  tag?: Tag;
  /** Minutes paid to play it (printed as a clock stamp). */
  timeCost?: number;
  /** Dirty price (Dec 18): Nerve lost next turn when played (printed as a shaking-hand stamp). */
  shakes?: number;
  /** Dirty price: Heat on the 0-5 meter when played (printed as a HEAT stamp). */
  heatCost?: number;
  /** Dirty price for a habit: minutes lost at the start of every turn while it is in play (printed as a clock stamp with /TURN). */
  tick?: number;
  /** Costs 1 less for every `every` of this counter. */
  costLess?: { c: Counter; every: number };
  kw?: Keywords;
  fx: Effect[];
  /** Rules text. "{a|b}" prints a normally and b when upgraded. */
  text: string;
  /** What changes on upgrade beyond the [normal, upgraded] numbers. */
  up?: { kw?: Keywords; fx?: Effect[] };
  /** False for cards that never upgrade (starting junk, memories). */
  canUpgrade?: boolean;
  /** Needs a pick from the hand when played. */
  pick?: 'any' | 'dead' | 'sell';
  /** Whose card it is (none = Kessler's). */
  hero?: Hero;
  /** Ray's two-sided cards: which side this def is, and the id of the other side. The deck holds the badge id. */
  face?: Face;
  twin?: string;
  /** Ray's card stock (rarity), printed as the paper: white, ruled buff, manila, red-edged. */
  stock?: 'white' | 'buff' | 'manila' | 'red' | 'trail';
  /** A badge side that doesn't add Word / doesn't clam the suspect up. */
  noWord?: boolean;
  noClam?: boolean;
  /** Counts as whichever side he needs (Plain clothes). */
  anySide?: boolean;
  /** A crossed-out side that can't be played (No badge tonight). */
  blank?: boolean;
  /** Only playable while the draw pile is empty (Last page). */
  needEmptyDraw?: boolean;
  /** Only playable with this much Trail (Cigarette ash). */
  needTrail?: number;
  /** Turnover extras: the turned-over side costs 0 (Flip side) / plays twice (Coin toss). */
  turnedFree?: boolean;
  turnedTwice?: boolean;
  /** Nora's holy-card printing (rarity): plain sepia, hand-tinted, gilt-edged, die-cut lace. */
  print?: 'sepia' | 'tinted' | 'gilt' | 'lace' | 'start';
  /** Nora: a Blackmail card (printed). It raises the Undertow by this much when played (3 unless the card says). */
  blackmail?: number;
  /** Nora: only works in this kind of fight (Pressure point, Settle up). */
  only?: FightKind;
  /** Nora: only playable with this many Sightings (Same table). */
  needSightings?: number;
  /** John's napkin stock (rarity): plain paper, printed bar napkin, linen, a lipstick kiss. */
  napkin?: 'plain' | 'bar' | 'linen' | 'kiss' | 'start';
  /** Pruitt's paper (rarity): carbon on onionskin, typed original, certified page, red-ruled exhibit. */
  brief?: 'carbon' | 'original' | 'certified' | 'exhibit' | 'start';
  /** Pruitt's printed tribes: a Foundation opens a line, Leading adds steps, a Question closes it. */
  line?: 'foundation' | 'leading' | 'question';
  /** Pruitt: a Billable card, and which Fees column it adds to. */
  billable?: 'deacon' | 'friend' | 'both';
  /** Pruitt: an Objection, and the move it springs on (an attack, a lie, or any move). */
  objection?: 'attack' | 'lie' | 'any';
}

/** One real copy of a card in a deck. */
export interface CardInst {
  uid: number;
  id: string;
  up?: boolean;
  /** Added during a fight and thrown away after it. */
  temp?: boolean;
  /** This copy Fades even if the card normally doesn't. */
  fades?: boolean;
  /** Can't be played this turn (a Grab and the like). */
  locked?: boolean;
  /** A darkroom finish (Gameplay.md, Darkroom finishes). Gone at dawn with the deck. */
  finish?: Finish;
  /** Extra damage this copy has earned tonight (Notches). */
  grow?: number;
  /** Costs 0 Nerve (his old self's offer). */
  free?: boolean;
  /** A ruined print: the card it was before it went black (it is a Wound now). */
  was?: string;
  /** Turns this copy has stayed in the hand through Hold (Trench coat develops with it). */
  held?: number;
  /** Ray: came back by Turnover and can only be played on this side. */
  turned?: Face;
  /** Ray: the face showing in the hand (the player turns it over). */
  showing?: Face;
}

/** double: Fuse, the effect repeats the first time it's played each fight. solar: Push it,
 * +50% to its numbers once 30 minutes are lost this fight. fog: Push it, costs 1 less and Fades.
 * ruined: Push it went wrong, the print went black and is a Wound for the night. */
export type Stance = 'lean' | 'sit' | 'stand';
export type Finish = 'double' | 'solar' | 'fog' | 'ruined';

// ---------- opponents ----------

export type MoveFx =
  | { k: 'hit'; n: number; times?: number; noCalm?: boolean; halfCalm?: boolean; wound?: boolean; woundIfHurt?: boolean; perWound?: number; perTab?: number }
  | { k: 'stall'; n: number }
  | { k: 'lock'; n: number } // n cards in your next hand can't be played
  | { k: 'discardNext'; n: number } // discard n random cards from your next hand
  | { k: 'windup' }
  | { k: 'feint' }
  | { k: 'lift'; n: number }
  | { k: 'run' }
  | { k: 'heat'; n: number }
  | { k: 'backup'; enemy: string }
  | { k: 'mouthOff'; lock?: number }
  | { k: 'lawyer'; turns: number }
  | { k: 'bolt'; turns: number } // he makes for the door: gone in this many turns unless broken (a second Bolt doesn't reset it)
  | { k: 'evidenceTax'; n: number }
  | { k: 'dirtyDiscount'; n: number } // Dirty cards cost n less next turn (His last story)
  | { k: 'lateEdition'; heat: number; need: number } // +heat unless you deal him `need` Composure damage this turn
  | { k: 'wound' }
  | { k: 'give'; card: string; to: 'deck' | 'hand'; fades?: boolean; temp?: boolean } // a card for you: a Regret, a Doubt, the Envelope
  | { k: 'heal'; n: number }
  | { k: 'hurry' } // the lawyer arrives a turn sooner
  | { k: 'nod' } // every bodyguard hits you
  | { k: 'counter'; n: number } // while shown: every clean Strike you play costs you n minutes
  | { k: 'verse'; n: number } // his punches cost n more for the rest of the fight
  | { k: 'rally'; n: number } // Coyle's Rally: every dockhand's hit costs n more this turn
  | { k: 'guard'; n: number } // while shown: he blocks the next n damage this turn (Shaw's version of your Calm)
  | { k: 'repeat' } // he does his last move again (Shaw's version of your Echo)
  | { k: 'word'; n: number } // Kessler turns it round on Ray: Word +n
  | { k: 'flash'; n: number } // Shutterbug's flashbulb: your next hand is n cards short
  | { k: 'burnDraw'; n: number } // the Torch: the top n cards of your draw pile burn for this fight
  | { k: 'rattle'; n: number } // Dec 22, on Kessler: hits and Stalls cost him half again for n turns
  | { k: 'unsteady'; n: number } // Dec 22, on Kessler: his cards hit a quarter softer for n turns
  | { k: 'cover'; n: number; all?: boolean } // Dec 22: he (or all of them) gains Guard: blocks the next n damage, until his next move
  | { k: 'blind'; n: number } // on Kessler: for n turns you can't see what they will do next
  | { k: 'cut'; n: number } // on Kessler: Bleeding (n minutes at the end of your turn, then 1 less)
  | { k: 'grief'; n: number } // on Kessler: for n turns, every card past your 2nd costs minutes
  | { k: 'enrage'; n: number } // Dec 22: he gains Edge (every hit and Stall costs n more, all fight)
  | { k: 'egg'; n: number } // the bookie: every other man standing gains Edge
  | { k: 'drink'; n: number } // on John: Drink goes up or down
  | { k: 'swipe' } // the Fence: takes your best card until you beat him
  | { k: 'frisk' }; // Vice sergeant: takes one card from your next hand until you hurt him hard in one turn

export interface LieDef { id: string; tag: Tag; block: number; perGuard?: number }

export interface Move {
  id: string;
  name: string;
  kind: MoveKind;
  text: string;
  /** Weight when the opponent picks by odds. */
  odds?: number;
  /** How many times a fight it can be shown. */
  max?: number;
  /** Only when he is the last one standing. */
  onlyWhenAlone?: boolean;
  /** Only while somebody else is standing with him (the bookie's odds). */
  onlyWithOthers?: boolean;
  lie?: LieDef;
  fx: MoveFx[];
}

/** Dec 22: effects that belong to one enemy each (SIGNATURES in data/effects.ts). */
export type SigId = 'retainer' | 'slippery' | 'tithe' | 'union' | 'partner' | 'mirror' | 'rhythm';

export type Trait =
  | 'counterpunch' // every Strike past your 2nd in a turn costs you minutes (FIGHT.counterpunch)
  | 'vig' // his hits cost FIGHT.vigPerTurn more for every turn the fight has run
  | 'hunter' // protect-a-witness: goes for the witness whenever they have fewer minutes left than you
  | 'knowsYourHook' // your first Strike each turn deals half damage to him
  | 'shrugItOff' // takes half damage on his Wind up turns
  | 'bleed' // each Wound in your hand at the end of your turn costs 2 minutes
  | 'gangUp' // if three of them Jab in one turn, you also take a Wound
  | 'doubleGuilt' // Dirty cards played against her add double Guilt
  | 'absolution' // whenever a bodyguard falls, he gets back Composure
  // Dec 22 (more enemies): one trick each
  | 'bigShoulders' // the doorman: no single hit takes more than FACES.doorCap off him
  | 'asleep' // the night watchman: snores behind his Guard until a hit gets through or FACES.sleepTurns are up
  | 'coat' // the tall man: beaten, he falls into two small ones
  | 'master' // the dog man: loses his dog, gains Edge; falls, and the dog runs
  | 'leaky' // the bagman: damage knocks cash out of his bag
  | 'preacher' // the street preacher: every Dirty card gives him Edge; beaten clean, Guilt comes off
  | 'framed' // the man off Lark's list: Dirty cards hit him half again as hard
  // John's and Pruitt's own (Dec 22)
  | 'bounty' // the bounty man: every hit costs 1 more for each Heat; beaten, Heat drops
  | 'double' // the man you see twice: while John is drunk every hit of his lands twice, and so does every hit on everyone
  | 'heckler' // Pruitt starts each turn with half the Calm he saved
  | 'swinger' // the windmill: a hit Calm stops whole costs him Grit
  | 'loud' // the loudmouth: you always see two moves; an Objection that catches one costs him the next
  | 'patient' // the old client: after FACES.clientTurns turns he sits down and it counts as a win
  // Ray's and Nora's own (Dec 22)
  | 'byTheBook' // Patrolman Russo: every badge side Ray plays gives him Guard
  | 'bogus' // the bogus cop: while his badge is out Ray's badge sides do half; while it's away, the street sides do
  | 'writesUp' // the Internal Affairs man: writes down every street side, and leaves with the report
  | 'covered' // the sergeant: his rookie takes every second hit meant for him
  | 'watched' // the rookie: if he goes down, Word gets round
  | 'skips' // the deadbeat: some of his marks drop off every turn
  | 'rich' // old money: Guard every turn, until he owes enough
  | 'sameTable' // the card table: a mark on one is a mark on all; each one who falls gives the others Edge
  | 'keepsBooks' // the rival bookkeeper: each hit of his that lands puts a mark on her, and he calls them in
  | 'tide' // the man in the wet coat: Edge for the Undertow; beaten, it drops
  | 'toldBefore'; // from loop 5 he opens with his first lie already told

export interface ToldLie { id: string | null; name: string; tag: Tag; block: number }

export interface Enemy {
  key: number;
  def: string;
  name: string;
  pool: 'grit' | 'composure';
  hp: number;
  maxHp: number;
  moves: Move[];
  /** A fixed order of move ids, or none if he picks by odds. */
  cycle: string[] | null;
  cyclePos: number;
  /** Coming moves, already rolled. queue[0] is the shown move. */
  queue: string[];
  /** How many of the coming moves the player can see (at least 1). */
  seen: number;
  /** The last moves he showed (for "never the same three turns running"). */
  history: string[];
  used: Record<string, number>;
  statuses: Record<Status, number>;
  /** Cracking (Dec 22): what he loses at the start of his next move. */
  cracking?: number;
  told: ToldLie[];
  traits: Trait[];
  /** Worn down (Pruitt): his hits and stalls cost this much less, all fight. */
  worn?: number;
  /** Guard (Dec 22): damage he still blocks, until his next move. */
  cover?: number;
  /** The effect only he has (data/effects.ts), the last turn it fired, and its count. */
  sig?: SigId;
  sigTurn?: number;
  sigN?: number;
  usualTag: Tag | null;
  /** Breaks on the spot after this many caught lies. */
  crackAt: number | null;
  windup: boolean;
  feint: boolean;
  /** The shown move won't happen this turn. */
  cancelled: boolean;
  /** His Edge: minutes added to every punch (the Choirboy's verses) and Stall (enrage). */
  verse: number;
  /** The shown move was turned into a lie with this tag. */
  madeLie: Tag | null;
  /** Cards he took off you (Frisk): back to your hand when you hurt him FIGHT.friskBack in one turn. */
  frisked?: CardInst[];
  /** Your best card, in the Fence's pocket until he falls. */
  swiped?: CardInst[];
  /** The bagman: cash still in the bag, and damage counted toward the next bill. */
  purse?: number;
  spill?: number;
  /** Cash he has lifted from you. */
  lifted: number;
  /** Grit or Composure damage he has taken this turn (after told lies). */
  hurtTurn?: number;
  /** A boss steadied this fight (Dec 17): the turn it happened, half damage for the rest of it. Once a fight. */
  steadied?: number;
  /** Dec 18: a boss past half Grit or Composure has switched to his second cycle (EnemyDef.phase2). */
  phased?: boolean;
  gone: 'beaten' | 'fled' | null;
  /** The pocket watch: his shown move doesn't land this turn and comes again next turn. */
  rewind?: boolean;
  /** Damage his shown Guard move has already blocked this turn. */
  guarded?: number;
  /** The last move he made (Shaw's remembered Echo repeats it). */
  lastDone?: string;
  /** Ray's badge made him clam up: his next lie blocks this much more (or less, if negative: Lineup). */
  clam?: number;
  /** He has clammed up at least once this fight. */
  clammed?: boolean;
  /** Nora: Owed marks on him (ledger lines). */
  owed?: number;
  /** Nora: he has seen Dewey tonight (Asked after him). */
  sawDewey?: boolean;
  /** Pruitt's Mistrial: none of his moves next turn. */
  skipNext?: boolean;
  puppet: string;
}

// ---------- the fight ----------

export interface Played {
  uid: number;
  id: string;
  up: boolean;
  cost: number;
  x: number;
  target: number;
  fromHand: boolean;
  type: CardType;
}

export type EchoMark =
  | { k: 'last'; times: number; src: number }
  | { k: 'most'; src: number }
  | { k: 'costs'; costs: number[]; src: number }
  | { k: 'all'; src: number };

export interface Ghost { id: string; up: boolean; x: number; target: number }

export type Standing = { on: Trigger; fx: Effect[]; from: string } | { flag: Flag; n: number; from: string };

export interface Caught { lie: string | null; honest: boolean; how: 'cancel' | 'tear' }

export type Outcome = 'won' | 'knockedOut' | 'escaped' | 'walked' | 'dawn';

export interface Fight {
  /** Dec 19: this fight plays in negative (Kessler, once a run): card hits give Calm, card Calm hits. */
  negative?: boolean;
  /** Dec 22, The hearing (Pruitt, once a run): turns still to last. Nothing he does hurts them; last them all and he wins. */
  hearing?: number;
  /** Dec 22, The lost night (John, once a run): this one is already hurt, and hits harder for it. */
  lostNight?: boolean;
  /** Double-exposed copies already repeated this fight (by uid). */
  doubled?: number[];
  /** The run's Guilt tier (0 low to 3 worst), for his old self's voice. */
  guiltTier?: number;
  /** His old self has cut in this fight (at most once per interrogation). */
  oldSelfDone?: boolean;
  /** Interrogations: how Kessler sits at the table (Gameplay.md, Stances). None until he picks one. */
  stance?: Stance;
  /** The turn the stance was last changed (once a turn). */
  stanceTurn?: number;
  /** The black cat is in this fight (Kessler), has spoken, and the card its paw is on (this turn only). */
  cat?: boolean;
  catDone?: boolean;
  catPaw?: number;
  /** The cat comes and goes (Dec 18): on the table edge now, and turns left before it walks in or out. */
  catHere?: boolean;
  catWait?: number;
  /** Lean on him has spoken this fight. */
  leanSpoke?: boolean;
  kind: FightKind;
  encounter: string;
  rng: Rng;
  turn: number;
  phase: 'player' | 'over';
  outcome: Outcome | null;
  ambush: boolean;
  late: boolean;
  loop: number;

  maxNerve: number;
  drawPerTurn: number;
  nerve: number;
  calm: number;
  edge: number;
  /** The next card played this turn costs this much less (Get mean). */
  discount?: number;
  cool: number;
  /** John (Dec 22): Edge that goes when the turn ends, the turn he can't gain Calm in, and the doubled hit he has coming. */
  edgeTurn?: number;
  noCalmTurn?: number;
  exposed?: boolean;
  /** Pruitt (Dec 22): Calm that isn't carried over (Play dead), what was carried into this turn, and turns of Gag order left. */
  calmLoose?: number;
  calmKept?: number;
  gag?: number;
  /** Dec 22, Kessler, John and Pruitt: the fuller set of effects is on (data/effects.ts), and the turns of each on him. */
  effects?: boolean;
  me?: { rattled: number; off: number; blind?: number; bleed?: number; grief?: number };

  hand: CardInst[];
  draw: CardInst[];
  discard: CardInst[];
  burned: CardInst[];
  /** Habits in play: out of the deck until the fight ends. */
  habitsPlayed: CardInst[];
  nextUid: number;
  /** Cards with a uid from here up were added during this fight. */
  baseUid: number;

  enemies: Enemy[];
  nextKey: number;

  /** Minutes lost this fight: hits, Stalls and your own costs. The knockout count. */
  minutesLost: number;
  /** How many times minutes were lost, whatever took them (Getting even). */
  timesHurt?: number;
  /** Minutes this fight has taken off the clock: minutesLost plus 3 per turn. */
  elapsed: number;
  /** Minutes on the clock before 6:00 when the fight began. */
  minutesLeft: number;

  standing: Standing[];
  played: Played[];
  strikesThisTurn: number;
  marks: EchoMark[];
  echoNextOfType: CardType[];
  ghosts: Ghost[];
  firstStrikeBonus: number;
  // Combo cards (Dec 11, 2026), all reset at the start of each turn:
  /** How many times each copy (uid) has come back to your hand this turn (2 at most). */
  returned?: Record<number, number>;
  /** Copies that cost 0 the next time they're played this turn (Sleight of hand, Back to the witness). */
  freeNow?: number[];
  /** Copies that cost less the next time they're played this turn (Pick it back up upgraded). */
  cheaperNow?: Record<number, number>;
  /** Copies that deal more the next time they're played this turn (Quick hands). */
  returnBonus?: Record<number, number>;
  /** Double down: the next card played this turn is played twice. */
  doubleNext?: number;
  /** Back pocket / Long cross: the turn they were last used (once a turn). */
  backPocketTurn?: number;
  longCrossTurn?: number;
  /** John's Bottoms up: + damage on the next Strike this turn. */
  strikeBoost?: number;
  nextStrikeBonus: number;
  debt: number;
  lastMoveMinutes: number;
  locksNext: number;
  discardsNext: number;
  evidenceTax: number;
  evidenceTaxNext: number;
  /** Dirty cards cost this much less this turn, and next turn (His last story). */
  dirtyDiscount?: number;
  dirtyDiscountNext?: number;
  mouthOff: boolean;
  mouthOffNext: boolean;
  lawyerIn: number | null;
  /** The countdown in lawyerIn is him running, not a lawyer: running out ends as 'escaped'. */
  bolting?: boolean;
  /** A Dirty card has been played this fight (the preacher counts). */
  sinned?: boolean;
  /** Cards the Fence gave back: sharpened for the night. */
  sharpened?: number[];
  /** The cash in this fight comes out of the bagman's bag, not their pockets. */
  bagged?: boolean;
  /** Who frisks your next hand (enemy key). */
  friskNext?: number;
  /** Protect a witness: they have their own minutes; hits at them don't cost yours. Down = no reward. */
  ward?: { name: string; hp: number; max: number; down?: boolean };
  /** Timed fight: the countdown in lawyerIn is the target getting away. */
  timed?: boolean;
  /** The Deacon's table: street cards hit the bodyguards, interrogation cards hit him. */
  table: boolean;
  /** Drew an extra card this turn. */
  dug: boolean;
  /** Whitcomb's envelope was taken: a win with no clue and no memory. */
  paidOff: boolean;
  /** Bonus Nerve on turn 1 (hip flask, coffee). */
  firstTurnNerve: number;
  /** Extra damage on memory cards (the clipping). */
  memoryPlus: number;

  keepsakes: string[];
  usedKeepsakes: string[];
  // ---- Exhibits (data/relics.ts): only set when he carries any ----
  relics?: string[];
  /** The counting ones (matchbox, bent nail): how far along, carried from fight to fight. */
  relicN?: Record<string, number>;
  /** The black glove, the dog tag and tonight's wedding ring have done their one thing. */
  /** The black ledger is open (the next hit this turn is worth more), the guitar has played this turn, their last turn cost him nothing. */
  ledger?: boolean; guitarDone?: boolean; unhurt?: boolean;
  gloveUsed?: boolean; dogTagUsed?: boolean; ringUsed?: boolean;
  /** Exhibits that do one thing a fight and have done it (spent bullet, marked ace, sewing kit). */
  relicDone?: string[];
  /** The cocktail shaker (John): the turn it last poured a card. */
  shakerTurn?: number;
  /** Nerve the key ring keeps, and an empty hand for the candle end. */
  keptNerve?: number; emptyHand?: boolean;
  /** Burned cards the ashtray has already answered. */
  ashSeen?: number;
  /** Kessler's later nights: opponents this much tougher (a share of their Grit or Composure). */
  tough?: number;
  /** Cards taken out of the deck for good during this fight (a bandage on a Wound). */
  removed: number[];

  caught: Caught[];
  guilt: number;
  heat: number;
  cash: number;
  cashStart: number;
  /** Someone ran off with the reward. */
  rewardLost: boolean;
  /** Reinforcements still to come: [turn, enemy id]. */
  reinforce: [number, string][];
  /** Beating the first opponent ends the fight: the rest scatter (Iron Mike Coyle). */
  boss?: boolean;
  /** Another one walks in every n turns, never more than cap of them standing: [n, enemy id, cap]. */
  every?: [number, string, number];
  /** Coyle's Rally this turn: dockhands hit for this much more. */
  rally?: number;
  /** Clue memories played this turn (all three in one turn is the Accusation). */
  cluesThisTurn?: number;
  /** Every card played from the hand this fight, by id (Shaw remembers your most-played card). */
  playedAll?: Record<string, number>;
  /** Damage cards have gained this fight, by card id (every copy) or 'u' + uid (one copy); and what a copy keeps for the night, by uid. */
  grown?: Record<string, number>;
  notched?: Record<number, number>;
  // ---- Ray Doyle (Card pool - Ray Doyle.md) ----
  hero?: Hero;
  /** His held Strike chain: carries between turns. */
  chain?: number;
  /** What Chain was before it last broke (Saved by the bell). */
  chainWas?: number;
  /** Chain doesn't break this turn (Keep your head, Hold the line ...). */
  chainKeep?: boolean;
  /** Word this fight added (badge sides in interrogations); the night adds it up. */
  word?: number;
  /** Word at the start of the fight (from the night). */
  wordStart?: number;
  /** Trail marks found tonight. */
  trail?: number;
  badgeFight?: number; streetFight?: number; badgeTurn?: number; streetTurn?: number;
  preventedTurn?: number;
  /** Cards coming back next turn by Turnover. */
  turnBack?: CardInst[];
  /** +Nerve next turn (Coffee and cigarettes). */
  nerveNext?: number;
  /** Kessler beat these opponents tonight (enemy def ids), for the trail cards. */
  kesslerHurt?: string[];
  /** Loyalty tier (0 low, 1 middle, 2 high): the whistle brings nobody at low. */
  loyaltyTier?: number;
  /** A uniform will take the next hit (the whistle). */
  uniform?: boolean;
  /** The St. Michael medal: the first Wound tonight is ignored (and was used in this fight). */
  medal?: boolean;
  medalUsed?: boolean;
  /** The pencil stub: this copy's two sides swap numbers for the fight. */
  swapped?: number[];
  // Dec 22, his build (the two-step): the side of the last card played, whether this one switched, switches this turn,
  // Night court waiting, loop 1 (no clamming up, no Word yet), and the once-a-run spar with his father.
  lastSide?: Face | 'any'; switched?: boolean; switchTurn?: number; bothNext?: boolean; noWord?: boolean;
  lesson?: boolean;
  // ---- Nora Malone (Card pool - Nora Malone.md) ----
  /** Dec 22, her build: marks can't be wiped through this turn; loop 1 (the bay takes nothing yet); and the once-a-run High tide. */
  frozen?: number; noBay?: boolean; highTide?: boolean;
  /** Her Undertow, 0 to 100 (carried from the night; the night takes back the change). */
  undertow?: number;
  undertowStart?: number;
  /** The bay starts taking cards at this Undertow (30; Coyle's tide chart makes it 45). */
  bayAt?: number;
  /** Cards the bay has taken this fight (out of play till the fight ends). */
  under?: CardInst[];
  /** The fake press card: the first card the bay takes comes back next turn. */
  pressBack?: CardInst[];
  /** Dewey's trail marks found tonight. */
  sightings?: number;
  /** Blackmail cards played this fight; and whether the break is clean (no Blackmail, or Spare him). */
  blackmailFight?: number;
  cleanBreak?: boolean;
  /** The rosary: the bay takes nothing this turn. */
  bayRest?: boolean;
  /** The card the bay took this turn (the rosary brings it back), and the turn it last took one (Still water). */
  bayLast?: number;
  bayTurn?: number;
  /** Double entry: the next Entry this turn puts this many more. */
  entryMore?: number;
  /** Cash the cufflink paid this fight. */
  cufflinkCash?: number;
  // ---- John Doe (Card pool - John Doe.md) ----
  /** His Drink, 0 to 10 (carried from the night; the night takes back the change). */
  drink?: number;
  /** Heat when the fight began (f.heat is what the fight adds). */
  heatBase?: number;
  /** Blackouts tonight (Haze), and notes left tonight before this fight / landed last loop. */
  haze?: number;
  notesBefore?: number;
  notesLanded?: number;
  /** Notes left this fight: the card, and how many it counts as. */
  notes?: { uid: number; id: string; up?: boolean; n: number; sure?: boolean; signed?: boolean }[];
  /** Note slots this fight (one a stop; two with notepaper), less notes already left here tonight. */
  noteSlots?: number;
  /** Notes left at this stop earlier tonight that Dead letter can take back. */
  stopNotes?: CardInst[];
  /** Cards taken back by Dead letter (uids). */
  takenBack?: number[];
  /** Drink reached 10, or a card says so: he blacks out when the fight ends. */
  blackoutAfter?: boolean;
  noBlackout?: boolean;
  /** Sober-text cards played this fight / this turn. */
  soberFight?: number; soberTurn?: number;
  /** The hand reads sober text this turn (Lucid moment, the peppermints). */
  lucidTurn?: number;
  /** The turn Lucid's once-a-turn sober read was used. */
  lucidUsed?: number;
  /** The church key: the first drunk-text Pressure isn't marked down (used). */
  keyUsed?: boolean;
  /** Vivian's handkerchief: the next card played is Believed. */
  believeNext?: boolean;
  /** Fugitive's luck: the turn its free hit was used. */
  fugitiveTurn?: number;
  /** The flask was full when the fight began (the bar fills it). */
  flaskFull?: boolean;
  // ---- Harold Pruitt (Card pool - Harold Pruitt.md) ----
  /** The line of questioning: open or not, and its steps. lineWas: the steps it had when it last broke. */
  line?: { open: boolean; steps: number };
  lineWas?: number;
  /** Rephrase used; the stenographer's pencil brings a broken line back next turn (steps). */
  rephrased?: boolean;
  pencilBack?: number;
  /** Under oath: the next lie doesn't break the line. Sidebar: the line can't break on this turn. */
  oath?: boolean;
  lineSafe?: number;
  /** Facts on the record when the fight began; the sealed facts this suspect holds that aren't; facts said this fight. */
  facts?: number;
  holds?: number[];
  heldOnRecord?: boolean;
  said?: number[];
  /** The Fees columns when the fight began, and what this fight has added. */
  deaconBase?: number; friendBase?: number;
  deacon?: number; friend?: number;
  billFight?: number; billTurn?: number;
  /** Leading cards played this turn (Patient man). */
  leadingTurn?: number;
  /** Objections set face-down, oldest first. */
  set?: CardInst[];
  /** What a springing Objection does to the move being made (reset after each move). */
  moveShield?: number;
  moveHalf?: boolean;
  moveReflect?: boolean;
  /** A witness walks with him tonight. */
  witness?: boolean;
  /** Abrams's visitor's pass: once a night, a line with no steps still gets a fact. */
  passReady?: boolean;
  passUsed?: boolean;
  /** Coyle's blackjack: street lines deal half again as much for the first 3 turns. */
  blackjack?: boolean;
  /** Know your rights: a uniform turns up when this reaches 0. */
  uniformIn?: number;
  /** Play dead: draw this many fewer next turn. */
  drawLess?: number;
  /** Nobody hits a lawyer: the turn its first-hit cut was used. */
  lawyerTurn?: number;
}

/** Everything the screen and the logs need to know about what just happened. */
export type Event =
  | { t: 'turn'; turn: number; nerve: number }
  | { t: 'draw'; cards: number[]; reshuffled?: boolean; skipped?: number }
  | { t: 'play'; uid: number; id: string; up: boolean; cost: number; ghost?: boolean }
  | { t: 'dmg'; enemy: number; n: number; blocked: number; hp: number }
  | { t: 'beaten'; enemy: number; cracked?: boolean }
  | { t: 'calm'; n: number; total: number; kept?: boolean }
  | { t: 'status'; enemy: number; s: Status; turns: number }
  | { t: 'crack'; enemy: number; now: number } // Cracking on him changed
  | { t: 'guard'; enemy: number; n: number; now: number } // he gained Guard
  | { t: 'sig'; enemy: number; id: SigId; n: number; hp?: number } // his own effect fired
  | { t: 'onMe'; s: 'rattled' | 'off' | 'blind' | 'bleed' | 'grief'; turns: number } // an effect landed on Kessler
  | { t: 'enraged'; enemy: number; n: number; now: number } // he gained Edge
  | { t: 'buff'; what: 'edge' | 'cool' | 'nerve'; n: number }
  | { t: 'lost'; n: number; prevented: number; why: string; enemy?: number }
  | { t: 'wound'; why: string }
  | { t: 'burn'; uid: number; id: string; why: string }
  | { t: 'discard'; uids: number[]; why: string }
  | { t: 'add'; id: string; to: 'hand' | 'discard' }
  | { t: 'lie'; enemy: number; what: 'told' | 'cancelled' | 'torn' | 'made' | 'stripped'; name: string; honest?: boolean; block?: number }
  | { t: 'move'; enemy: number; move: string; name: string; cancelled?: boolean }
  | { t: 'roll'; what: string; odds: string; roll: number; result: string }
  | { t: 'locked'; uids: number[] }
  | { t: 'echo'; id: string; when: 'queued' | 'replayed' }
  | { t: 'peek'; enemy: number; seen: number }
  | { t: 'cash'; n: number; why: string }
  | { t: 'heat'; n: number; why: string }
  | { t: 'shakes'; n: number; why: string } // a Dirty card's price: Nerve lost next turn
  | { t: 'guilt'; n: number; why: string }
  | { t: 'joined'; enemy: number; name: string }
  | { t: 'fled'; enemy: number }
  | { t: 'sat'; enemy: number } // the old client stops, and sits down on the kerb
  | { t: 'keepsake'; id: string }
  | { t: 'relic'; id: string } // an exhibit did its thing
  | { t: 'note'; text: string }
  /** The black cat (Kessler): a paw on a card, a free Dirty card, or the Nerve it pays when you follow it. */
  | { t: 'cat'; text: string; uid?: number; paid?: boolean }
  /** His old self's voice: a cut-in offering a Dirty card, or Lean on him talking when drawn. */
  | { t: 'oldSelf'; text: string; id?: string }
  /** People remember failure: Kessler's changed opener, or their uneasy deja vu (Gameplay.md). */
  | { t: 'remember'; who: 'kessler' | 'them'; text: string }
  | { t: 'stance'; s: Stance }
  /** Ray: the held chain moved, a suspect clammed up, Word went up, a card turned over. */
  | { t: 'chain'; n: number; broke?: boolean }
  | { t: 'switch'; to: Face }
  | { t: 'flash'; face: Face; n: number }
  | { t: 'clam'; enemy: number }
  | { t: 'word'; n: number }
  | { t: 'turned'; uid: number }
  /** A line spoken (Ray's own lines, the shared cast's reactions), shown like the old self's cut-ins. */
  | { t: 'say'; who: string; text: string }
  /** Nora: Owed marks on an opponent changed; the Undertow moved; the bay took a card or gave one back. */
  | { t: 'owed'; enemy: number; n: number; wiped?: boolean }
  | { t: 'fold'; enemy: number; half?: boolean }
  | { t: 'undertow'; n: number; now: number }
  | { t: 'bay'; uid: number; back?: boolean }
  /** John: Drink moved (the hand may flip); a card was left as a note. */
  | { t: 'drink'; n: number; now: number; flipped?: 'drunk' | 'sober' }
  | { t: 'noteLeft'; uid: number; id: string; n: number }
  /** Pruitt: the line opened, moved or broke; a sealed fact went on the record; an Objection was set or sprang. */
  | { t: 'line'; open: boolean; steps: number; broke?: boolean }
  | { t: 'fact'; n: number; enemy: number }
  | { t: 'set'; uid: number; id: string }
  | { t: 'sprung'; uid: number; id: string; enemy: number }
  | { t: 'over'; outcome: Outcome };

export type FightAction =
  | { t: 'play'; uid: number; target?: number; mode?: 'cancel' | 'tear'; picks?: number[]; x?: number; face?: Face | 'both'; noNote?: boolean }
  | { t: 'flip'; uid: number } // Ray: turn a card over in the hand (free)
  | { t: 'keep'; id: 'whistle' | 'pencil'; uid?: number } // Ray's keepsakes used in a fight
  | { t: 'ray-item'; id: 'speed-loader' | 'smelling-salts' | 'handcuffs' }
  | { t: 'nora-keep'; id: 'funeral-card' | 'rosary' } // Nora's keepsakes used in a fight
  | { t: 'nora-item'; id: 'candle-stub' | 'sealed-envelope' | 'holy-water' | 'hush-money'; target?: number }
  | { t: 'john-keep'; id: 'old-flask' | 'peppermints' | 'handkerchief' } // John's keepsakes used in a fight
  | { t: 'john-item'; id: 'black-coffee' | 'pint-of-rye' | 'aspirin' }
  | { t: 'pruitt-keep'; id: 'cigarette-case' | 'spectacles'; target?: number } // Pruitt's keepsakes used in a fight
  | { t: 'pruitt-item'; id: 'aspirin-bottle' | 'iodine' | 'deacons-envelope' }
  | { t: 'end' }
  | { t: 'stance'; s: Stance } // interrogations: lean in, sit back or stand up, once a turn, free
  | { t: 'lighter'; uid: number }
  | { t: 'watch'; target?: number } // the pocket watch: undo a shown hit or Stall
  | { t: 'notebook'; target?: number; mode?: 'cancel' | 'tear' } // the dead informant's notebook
  | { t: 'hymnal' } // the hymnal: the last card you played this turn plays again, free
  | { t: 'item'; id: 'bandage' | 'snub-nose' | 'coffee' }
  | { t: 'dig' }; // pay Nerve to draw one more card, once a turn

export interface Step<S> { state: S; events: Event[]; error?: string }
