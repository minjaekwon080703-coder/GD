// Every card in the game, as data. Numbers are Card pool.md's (December 6, 2026).
// A pair like [5, 7] means "5 normally, 7 when upgraded". In the text, {a|b} does the same.

import { RAY_ALL } from './ray';
import { NORA_ALL } from './nora';
import { JOHN_ALL } from './john';
import { PRUITT_ALL } from './pruitt';
import { SIMPLE, STANCE_CARD } from './simplify';
import { FACES } from './faces';
import type { CardDef, CardType, Effect, Family, Keywords, N, Paper, Side, Status, Tag, Counter, MoveKind } from '../engine/types';

// ---- short ways to write the effect pieces ----
const dmg = (n: N, o: Partial<Extract<Effect, { k: 'dmg' }>> = {}): Effect => ({ k: 'dmg', n, ...o });
const calm = (n: N): Effect => ({ k: 'calm', n });
const draw = (n: N): Effect => ({ k: 'draw', n });
const st = (s: Status, n: N, all?: boolean): Effect => ({ k: 'status', s, n, ...(all ? { all } : {}) });
const crack = (n: N): Effect => ({ k: 'crack', n });
const when = (cond: Extract<Effect, { k: 'if' }>['cond'], then: Effect[], otherwise?: Effect[]): Effect =>
  ({ k: 'if', cond, then, ...(otherwise ? { else: otherwise } : {}) });
const ev = (tag: Tag, bonus: N): Effect => ({ k: 'evidence', tag, bonus });
const per = (c: Counter, n: N, every?: number) => ({ per: { c, n, ...(every ? { every } : {}) } });
const shown = (...kinds: MoveKind[]) => ({ shown: kinds });

interface Row {
  name: string; type: CardType; cost: N | 'X'; fx: Effect[]; text: string;
  dirty?: number; tag?: Tag; timeCost?: number; shakes?: number; heatCost?: number; tick?: number; kw?: Keywords; up?: CardDef['up'];
  costLess?: CardDef['costLess']; pick?: CardDef['pick']; family?: Family; needEmptyDraw?: boolean;
}
const idOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const make = (side: Side, paper: Paper, family: Family, r: Row): CardDef => ({ id: idOf(r.name), side, paper, ...r, family: r.family ?? family });
const group = (side: Side, paper: Paper, family: Family, rows: Row[]) => rows.map((r) => make(side, paper, family, r));

// ---- starting deck (Gameplay.md) ----
const STARTERS: CardDef[] = [
  make('street', 'starter', 'plain', { name: 'Jab', type: 'strike', cost: 1, fx: [dmg(6)], text: '6 damage' }),
  make('interrogation', 'starter', 'plain', { name: 'Lean in', type: 'pressure', cost: 1, fx: [dmg(6)], text: '6 damage' }),
  make('both', 'starter', 'plain', { name: 'Keep cool', type: 'calm', cost: 1, fx: [calm(6)], text: 'Prevent 6 minutes' }),
  make('interrogation', 'starter', 'contradictions', { name: 'Matchbook', type: 'evidence', tag: 'means', cost: 1, fx: [ev('means', 8), dmg(4)], text: '4 damage. If the shown move is a Means lie, cancel it and deal +8' }),
  make('both', 'starter', 'echoes', { name: 'Deja vu', type: 'echo', cost: 1, fx: [{ k: 'echoLast' }], text: 'At the start of next turn, replay the last card you played this turn' }),
  make('both', 'starter', 'dirty', { name: 'Lean on him', type: 'strike/pressure', dirty: 1, timeCost: 5, cost: 0, fx: [dmg(10)], text: '10 damage' }),
].map((c) => ({ ...c, canUpgrade: false }));

// ---- street cards (33) ----
const STREET: CardDef[] = [
  ...group('street', 'newsprint', 'plain', [
    { name: 'Hook', type: 'strike', cost: 1, fx: [when({ targetHas: 'dazed' }, [dmg([9, 13])], [dmg([5, 7])]), st('dazed', [2, 3])], text: "{5|7} damage ({9|13} if he's already Dazed). Dazed {2|3}" },
    { name: 'Body shot', type: 'strike', cost: 1, fx: [dmg([6, 8]), when({ targetHas: 'winded' }, [draw(1)]), st('winded', [2, 3])], text: "{6|8} damage. If he's already Winded, draw 1. Winded {2|3}" },
    { name: 'Uppercut', type: 'strike', cost: [2, 3], costLess: { c: 'dazed', every: 1 }, fx: [dmg([14, 26])], text: '{14|26} damage. Costs 1 less for each turn of Dazed on him' },
    { name: 'Bar brawl', type: 'strike', cost: 1, fx: [dmg([5, 7], { all: true, per: { c: 'dazed', n: 2 } })], text: '{5|7} damage to every enemy, +2 to each for every turn of Dazed on them' },
    { name: 'Chase him down', type: 'strike', cost: 1, fx: [{ k: 'cancelMove', only: ['run'] }, dmg([7, 10]), st('winded', 2)], text: '{7|10} damage. Winded 2. If the shown move is Run, cancel it' },
    { name: 'Slip the punch', type: 'calm', cost: 1, fx: [calm([8, 11]), when(shown('swing'), [st('winded', 2)])], text: 'Prevent {8|11} minutes. If the shown move is a Swing, Winded 2' },
    { name: 'Clinch', type: 'calm', cost: 1, fx: [calm([6, 9]), { k: 'cancelMove', only: ['run', 'backup'] }, dmg(0, per('calmNow', 1, 3))], text: 'Prevent {6|9} minutes. If the shown move is Run or Call backup, cancel it. Then deal damage equal to a third of your Calm' },
    { name: 'Trench coat', type: 'calm', cost: 1, kw: { hold: true }, fx: [{ k: 'calm', n: [6, 9], per: { c: 'held', n: 3 } }], text: "Prevent {6|9} minutes, +3 for each turn you've held it" },
  ]),
  ...group('street', 'newsprint', 'onetwo', [
    { name: 'One two', type: 'strike', cost: 1, fx: [dmg([4, 5], { times: 2 }), { k: 'extraStrike', n: 1 }], text: '{4|5} damage twice. Counts as two Strikes' },
    { name: 'Combination', type: 'strike', cost: 1, fx: [dmg(3, per('otherStrikes', [3, 4])), when({ atLeast: ['otherStrikes', 2] }, [st('dazed', 2)])], text: "3 damage, +{3|4} for each other Strike you've played this turn. If that's 2 or more, Dazed 2" },
    { name: 'Double up', type: 'strike', cost: 1, fx: [dmg(4), { k: 'addCard', card: 'jab', n: [1, 2], fades: true }], text: '4 damage. Add {a Jab|2 Jabs} to your hand; {it Fades|they Fade}' },
    { name: 'Flurry', type: 'strike', cost: 0, fx: [dmg([3, 5]), when({ atLeast: ['otherStrikes', 2] }, [draw(1)])], text: "{3|5} damage. If you've played 2 or more other Strikes this turn, draw 1" },
    { name: 'Follow through', type: 'strike', cost: 1, family: 'echoes', fx: [dmg([5, 7]), { k: 'echoSelf' }], text: '{5|7} damage. It echoes next turn' },
    { name: 'Last call', type: 'strike', cost: 1, family: 'clock', fx: [dmg([4, 6], per('minutesLost', 1, 5))], text: '{4|6} damage, +1 for every 5 minutes lost this fight' },
    { name: 'Pay in blood', type: 'strike', cost: 0, timeCost: 6, family: 'clock', fx: [when({ atLeast: ['minutesLost', 30] }, [dmg([16, 22])], [dmg([12, 16])])], text: "{12|16} damage ({16|22} once you've lost 30 minutes this fight)" },
    { name: 'Cheap shot', type: 'strike', dirty: 1, shakes: 1, cost: 0, family: 'dirty', fx: [dmg([6, 9]), draw(1)], text: '{6|9} damage. Draw 1' },
    { name: 'Broken bottle', type: 'strike', dirty: 1, timeCost: 8, cost: 1, family: 'dirty', kw: { burn: true }, fx: [dmg([12, 16]), crack([3, 5])], text: '{12|16} damage. Cracking {3|5}' },
  ]),
  ...group('street', 'casefile', 'onetwo', [
    { name: 'Guard up', type: 'habit', cost: 1, fx: [{ k: 'habit', on: 'strike', fx: [calm([2, 3])] }], text: 'Whenever you play a Strike, prevent {2|3} minutes this turn' },
    { name: 'Pound away', type: 'strike', cost: 'X', fx: [dmg([6, 8], { times: 'X' })], text: '{6|8} damage, X times (X is the Nerve you spend)' },
    { name: 'Clear the room', type: 'strike', cost: [2, 3], family: 'plain', fx: [dmg([9, 16], { all: true }), st('dazed', [2, 3], true)], text: '{9|16} damage to every enemy. Dazed {2|3} to all' },
    { name: 'Spite', type: 'strike', cost: 1, family: 'clock', kw: { hold: true }, fx: [dmg([0, 5], per('lastMoveMinutes', 1))], text: "Damage equal to the minutes the opponent's last move tried to cost you (before Calm){|, +5}" },
    { name: 'Grudge', type: 'strike', cost: 4, family: 'clock', kw: { hold: true }, costLess: { c: 'minutesLost', every: 15 }, fx: [dmg([22, 28])], text: '{22|28} damage. Costs 1 less for every 15 minutes lost this fight' },
    { name: 'Play possum', type: 'calm', cost: 2, family: 'clock', fx: [calm([12, 15]), { k: 'nextStrike', n: [10, 14] }], text: 'Prevent {12|15} minutes. Next turn, your first Strike deals +{10|14}' },
    { name: 'Corner man', type: 'habit', cost: 1, family: 'plain', fx: [{ k: 'habit', on: 'turnStart', fx: [calm([3, 4])] }], text: 'At the start of each turn, prevent {3|4} minutes that turn' },
    { name: 'Brass knuckles', type: 'habit', dirty: 1, tick: 3, cost: [1, 0], family: 'dirty', fx: [{ k: 'flag', flag: 'strikePlus', n: 3 }], text: 'Your Strikes deal +3 damage' },
    { name: 'Boot to the ribs', type: 'strike', dirty: 1, timeCost: 6, cost: 0, family: 'dirty', fx: [when({ targetHas: 'dazed' }, [dmg([16, 22])], [dmg([8, 11])]), crack([2, 3])], text: '{8|11} damage, doubled if the opponent is Dazed. Cracking {2|3}' },
    { name: 'Lights out', type: 'strike', cost: 4, family: 'plain', costLess: { c: 'cardsPlayed', every: 2 }, fx: [dmg([28, 36])], text: "{28|36} damage. Costs 1 less for every 2 cards you've played this turn" },
  ]),
  ...group('street', 'photo', 'onetwo', [
    { name: 'Rhythm', type: 'habit', cost: [1, 0], fx: [{ k: 'flag', flag: 'rhythm' }], text: 'The third Strike you play each turn deals double damage' },
    { name: 'Killer instinct', type: 'habit', cost: [2, 1], fx: [{ k: 'flag', flag: 'killerInstinct', n: 2 }], text: 'Each Strike you play gives the next Strike this turn +2 damage (stacks)' },
    { name: 'Haymaker', type: 'strike', cost: 5, costLess: { c: 'otherStrikes', every: 1 }, fx: [dmg([45, 56])], text: "{45|56} damage. Costs 1 less for each Strike you've played this turn" },
    { name: 'Scar tissue', type: 'habit', cost: 1, family: 'clock', fx: [{ k: 'flag', flag: 'scarTissue', n: [8, 12] }], text: 'Wounds can be played for 0: they deal {8|12} damage, then Burn' },
    { name: 'Tire iron', type: 'strike', dirty: 1, timeCost: 12, heatCost: 1, cost: 0, family: 'dirty', kw: { sellOut: true }, pick: 'sell', fx: [dmg([24, 32]), st('dazed', 2)], text: '{24|32} damage. Dazed 2' },
    { name: 'Last round', type: 'strike', cost: 5, family: 'plain', fx: [dmg([20, 26], { all: true }), st('dazed', 2, true)], text: '{20|26} damage to every enemy. Dazed 2 to all' },
  ]),
];

// ---- interrogation cards (27) ----
const evidenceCard = (name: string, tag: Tag): Row => ({ name, type: 'evidence', tag, cost: 1, family: 'contradictions', fx: [ev(tag, [10, 12]), dmg([6, 8])], text: `{6|8} damage. If the shown move is a ${tag[0]!.toUpperCase()}${tag.slice(1)} lie, cancel it and deal +{10|12}` });
const TABLE: CardDef[] = [
  ...group('interrogation', 'newsprint', 'plain', [
    { name: 'Cold stare', type: 'pressure', cost: 1, fx: [dmg([4, 6]), when({ targetHas: 'sweating' }, [draw(2)], [draw(1)])], text: "{4|6} damage. Draw 1 (2 if he's Sweating)" },
    evidenceCard('Old photo', 'means'),
    evidenceCard('Hotel register', 'opportunity'),
    evidenceCard('Love letter', 'motive'),
    { name: 'Bright lamp', type: 'pressure', cost: 1, fx: [dmg([4, 6], per('sweating', 2)), st('sweating', [2, 3])], text: '{4|6} damage, +2 for each turn of Sweating on him. Sweating {2|3}' },
    { name: 'Press him', type: 'pressure', cost: [2, 3], costLess: { c: 'sweating', every: 1 }, fx: [dmg([13, 24])], text: '{13|24} damage. Costs 1 less for each turn of Sweating on him' },
    { name: 'Read him', type: 'pressure', cost: 0, family: 'contradictions', fx: [{ k: 'peek', n: 1 }, draw([1, 2])], text: "See the suspect's move after the shown one. Draw {1|2}" },
    { name: 'Spot the lie', type: 'pressure', cost: 1, family: 'contradictions', fx: [when({ shownLie: true }, [dmg([10, 14])], [dmg([5, 7])]), when({ shownLie: true }, [st('sweating', 2)])], text: '{5|7} damage. If the shown move is a lie, +{5|7} and Sweating 2' },
    { name: 'Loose thread', type: 'evidence', tag: 'none', cost: 0, family: 'contradictions', fx: [dmg([3, 5]), when({ shownLie: true }, [{ k: 'drawEvidence', n: 1, shownTag: true }])], text: '{3|5} damage. If the shown move is a lie, draw an Evidence card with its tag from your draw pile' },
    { name: 'Let it sink in', type: 'pressure', cost: 1, family: 'echoes', fx: [dmg([4, 6]), crack([2, 3]), { k: 'echoSelf' }], text: '{4|6} damage. Cracking {2|3}. It echoes next turn' },
    { name: 'Off the record', type: 'calm', cost: 1, fx: [calm([7, 10]), when({ targetHas: 'flustered' }, [dmg(0, per('calmNow', 1, 2))]), st('flustered', [2, 3])], text: "Prevent {7|10} minutes. If he's already Flustered, he loses Composure equal to half your Calm. Flustered {2|3}" },
    { name: 'Threaten', type: 'pressure', dirty: 1, shakes: 1, cost: 0, family: 'dirty', fx: [dmg([9, 12]), st('sweating', [2, 3])], text: '{9|12} damage. Sweating {2|3}' },
  ]),
  ...group('interrogation', 'casefile', 'contradictions', [
    { name: 'Let him talk', type: 'pressure', cost: 1, fx: [{ k: 'makeLie' }, draw([0, 1])], text: "The shown move becomes a lie with the suspect's usual clue tag{|. Draw 1}" },
    { name: 'Plant evidence', type: 'evidence', tag: 'any', dirty: 1, heatCost: 1, cost: [1, 0], family: 'dirty', kw: { burn: true }, fx: [ev('any', 0), dmg(8)], text: 'Cancel the shown lie, whatever its tag. 8 damage' },
    { name: 'Caught you', type: 'pressure', cost: 2, fx: [dmg(8, per('liesCaught', [4, 6]))], text: "8 damage, +{4|6} for each lie you've cancelled this fight" },
    { name: 'Cross examine', type: 'pressure', cost: 1, family: 'plain', fx: [dmg([3, 4], { times: 3, timesPer: 'liesCaught' }), crack([2, 3])], text: "{3|4} damage, 3 times, and once more for each lie you've cancelled this fight. Cracking {2|3}" },
    { name: 'Bribe', type: 'calm', dirty: 1, timeCost: 10, cost: [1, 0], family: 'dirty', kw: { fades: true, burn: true }, fx: [{ k: 'cancelMove' }], text: "The shown move doesn't happen" },
    { name: 'Proof sheet', type: 'evidence', tag: 'any', cost: 2, kw: { burn: true }, fx: [ev('any', 0), dmg([8, 12])], text: 'Cancel the shown lie, whatever its tag. {8|12} damage' },
    { name: 'Dossier', type: 'habit', cost: 2, fx: [{ k: 'habit', on: 'turnStart', fx: [{ k: 'drawEvidence', n: 1 }] }], up: { kw: { opener: true } }, text: 'At the start of each turn, draw an Evidence card from your draw pile (if there is one)' },
    { name: 'Say that again', type: 'echo', cost: [1, 0], family: 'echoes', fx: [{ k: 'echoNext', type: 'evidence' }], text: 'The next Evidence card you play this turn echoes next turn' },
    { name: 'Press pass', type: 'pressure', cost: [1, 0], fx: [dmg(4), { k: 'peek', n: 2 }], text: "4 damage. See the suspect's next two moves after the shown one" },
  ]),
  ...group('interrogation', 'photo', 'contradictions', [
    { name: 'Pattern', type: 'habit', cost: [1, 0], fx: [{ k: 'habit', on: 'lieCaught', fx: [draw(1), { k: 'nerve', n: 1 }] }], text: 'Whenever you cancel a lie, draw 1 and gain 1 Nerve' },
    { name: 'Breaking point', type: 'pressure', cost: [4, 3], family: 'plain', kw: { burn: true }, fx: [dmg(10, per('composureLost', 1))], text: 'Damage equal to the Composure the suspect has already lost this fight, +10' },
    { name: 'The whole story', type: 'pressure', cost: 5, fx: [{ k: 'stripLies' }, dmg([25, 32])], text: "{25|32} damage. Every told lie loses its block (they don't count as caught)" },
  ]),
  ...group('interrogation', 'silver', 'contradictions', [
    { name: 'Airtight case', type: 'habit', cost: [4, 3], fx: [{ k: 'flag', flag: 'anyTag' }, { k: 'drawEvidence', n: 2 }], text: 'Your Evidence cards cancel any lie, whatever its tag. Draw 2 Evidence cards from your draw pile' },
    { name: 'Polygraph', type: 'habit', cost: [2, 1], fx: [{ k: 'flag', flag: 'polygraph' }], text: 'Every move the suspect shows is also a lie with their usual clue tag, so matching Evidence cancels it' },
    { name: 'Frame him', type: 'pressure', dirty: 2, heatCost: 2, cost: 0, family: 'dirty', kw: { burn: true, sellOut: true }, pick: 'sell', up: { kw: { burn: false } }, fx: [{ k: 'loseHalf' }], text: 'The suspect loses half their remaining Composure' },
  ]),
];

// ---- cards that work in both (21) ----
const BOTH: CardDef[] = [
  ...group('both', 'newsprint', 'plain', [
    { name: 'Brace', type: 'calm', cost: [1, 2], fx: [calm([10, 22])], text: 'Prevent {10|22} minutes' },
    { name: 'Shake it off', type: 'calm', cost: 1, pick: 'any', fx: [calm([5, 8]), { k: 'redraw' }], text: 'Prevent {5|8} minutes. Discard any number of cards, then draw that many' },
    { name: 'Take a breath', type: 'calm', cost: 0, fx: [calm(3), draw([1, 2])], text: 'Prevent 3 minutes. Draw {1|2}' },
    { name: 'Wrong crowd', type: 'calm', cost: 1, pick: 'dead', fx: [calm([6, 9]), { k: 'burnDead' }, draw(2)], text: "Prevent {6|9} minutes. Burn a card in your hand that can't be played in this fight (a Wound or Doubt counts), then draw 2" },
    { name: 'Old news', type: 'echo', cost: 1, family: 'echoes', fx: [calm([5, 8]), { k: 'echoMostExpensive' }], text: 'Prevent {5|8} minutes. At the start of next turn, replay the most expensive card you played this turn' },
    { name: 'Borrowed time', type: 'calm', cost: 0, family: 'clock', fx: [calm([12, 15]), { k: 'debt', n: 4 }], text: 'Prevent {12|15} minutes now. Lose 4 minutes next turn' },
    { name: 'Rough him up', type: 'strike/pressure', dirty: 1, timeCost: 10, cost: 0, family: 'dirty', kw: { sellOut: true }, pick: 'sell', fx: [dmg([18, 24]), crack([3, 4])], text: '{18|24} damage. Cracking {3|4}' },
  ]),
  ...group('both', 'casefile', 'echoes', [
    { name: 'Twice told', type: 'echo', cost: 0, kw: { burn: true }, fx: [{ k: 'replayLast' }, draw([0, 1])], text: 'Replay the last card you played this turn{|. Draw 1}' },
    { name: 'Memory lane', type: 'echo', cost: [1, 0], kw: { fades: true }, fx: [{ k: 'echoLast', times: 2 }], text: 'At the start of next turn, replay the last card you played this turn twice' },
    { name: 'Nothing to lose', type: 'habit', cost: [1, 0], family: 'clock', fx: [{ k: 'habit', on: 'bigHit', fx: [{ k: 'edge', n: 1 }] }], text: 'Whenever a move costs you 10 or more minutes, gain 1 Edge' },
    { name: 'No sleep tonight', type: 'habit', cost: 1, family: 'clock', kw: { opener: true }, fx: [{ k: 'flag', flag: 'nerveUp', n: 1 }, { k: 'habit', on: 'turnEnd', fx: [{ k: 'pay', n: [5, 3] }] }], text: '+1 Nerve every turn. At the end of each turn, lose {5|3} minutes' },
    { name: 'Bad company', type: 'habit', cost: [1, 0], family: 'dirty', fx: [{ k: 'habit', on: 'dirty', fx: [{ k: 'edge', n: 1 }] }], text: 'Whenever you play a Dirty card, gain 1 Edge' },
    { name: 'Look the other way', type: 'calm', dirty: 1, shakes: 2, cost: 0, family: 'dirty', kw: { fades: true }, fx: [{ k: 'nerve', n: 2 }, draw([2, 3])], text: 'Gain 2 Nerve and draw {2|3}' },
    { name: 'Steel nerves', type: 'habit', cost: 1, family: 'plain', fx: [{ k: 'cool', n: [2, 3] }, { k: 'habit', on: 'calm', fx: [{ k: 'edge', n: 1 }] }], text: 'Gain {2|3} Cool. Whenever you play a Calm card, gain 1 Edge' },
    { name: 'Get mean', type: 'habit', cost: 1, family: 'plain', fx: [{ k: 'edge', n: [2, 3] }, { k: 'discountNext', n: 1 }], text: 'Gain {2|3} Edge. Your next card this turn costs 1 less' },
    { name: 'Second wind', type: 'calm', cost: 4, family: 'plain', fx: [calm([15, 20]), { k: 'cool', n: 2 }, { k: 'edge', n: 0, per: { c: 'calmNow', n: 1, every: 5 } }], text: 'Prevent {15|20} minutes. Gain 2 Cool, then 1 Edge for every 5 Calm you have' },
  ]),
  ...group('both', 'photo', 'echoes', [
    { name: 'Haunted', type: 'habit', cost: [1, 0], fx: [{ k: 'habit', on: 'echo', fx: [draw(1)] }], text: 'Whenever a card echoes, draw 1' },
    { name: 'No witnesses', type: 'habit', dirty: 1, heatCost: 1, cost: 1, family: 'dirty', fx: [{ k: 'flag', flag: 'dirtyFree' }], up: { kw: { opener: true } }, text: 'Dirty cards cost 0 this fight' },
    { name: 'Same old song', type: 'echo', cost: 1, fx: [{ k: 'echoCosts', costs: [1] }], up: { fx: [{ k: 'echoCosts', costs: [0, 1] }] }, text: 'Next turn, replay every {1-Nerve|0-Nerve and 1-Nerve} card you played this turn' },
    { name: 'Second take', type: 'habit', cost: [2, 1], fx: [{ k: 'flag', flag: 'secondTake' }], text: 'The first card you play each turn echoes next turn' },
  ]),
  make('both', 'silver', 'echoes', { name: 'Round and round', type: 'echo', cost: [2, 1], kw: { burn: true }, fx: [{ k: 'echoAll' }], text: 'Every card you play this turn echoes next turn' }),
];

// ---- combo cards (Dec 11, 2026): every hero can find these ----
// Cards that come back to your hand, and the cards that pay off a long turn. One rule keeps them from looping:
// a copy comes back to your hand at most twice a turn, and a card that brings cards back is never brought back.
const RET: Keywords = { returns: true };
const COMBO: CardDef[] = [
  ...group('both', 'casefile', 'returns', [
    { name: 'Pick it back up', type: 'echo', cost: 0, kw: { returns: true, burn: true }, fx: [{ k: 'returnLast', cheaper: [0, 1] }], text: 'Return the last card you played this turn to your hand{|. It costs 1 less this turn}' },
    { name: 'Old reliable', type: 'strike/pressure', cost: 1, kw: { comeback: true }, fx: [dmg([5, 7])], text: '{5|7} damage. Goes back to your hand after you play it (twice a turn at most)' },
    { name: 'Contact sheet', type: 'echo', cost: 1, kw: RET, fx: [{ k: 'discardToHand', n: [1, 2] }], text: 'Put the top {card|2 cards} of your discard pile into your hand' },
    { name: 'Quick hands', type: 'habit', cost: 1, fx: [{ k: 'flag', flag: 'quickHands', n: [2, 3] }], up: { fx: [{ k: 'flag', flag: 'quickHands', n: 3 }, { k: 'flag', flag: 'quickDraw', n: 1 }] }, text: 'Whenever a card goes back to your hand, it deals +{2|3} damage the next time you play it this turn{|, and you draw 1}' },
    { name: 'Pile on', type: 'strike/pressure', cost: 1, fx: [dmg(0, per('cardsPlayed', [2, 3]))], text: "{2|3} damage for every card you've played this turn, this one included" },
  ]),
  ...group('both', 'newsprint', 'returns', [
    { name: 'From the top', type: 'echo', cost: 0, kw: RET, fx: [{ k: 'discardToTop' }, draw([1, 2])], text: 'Put the top card of your discard pile on top of your draw pile. Draw {1|2}' },
  ]),
  ...group('both', 'photo', 'returns', [
    { name: 'Second print', type: 'echo', cost: [1, 0], kw: RET, fx: [{ k: 'copyLast' }], text: 'Add a copy of the last card you played to your hand. The copy Fades' },
    { name: 'Rewind', type: 'echo', cost: 1, kw: { returns: true, burn: true }, fx: [{ k: 'returnLast', n: [2, 3] }], text: 'Return the last {2|3} cards you played this turn to your hand' },
    { name: 'Back pocket', type: 'habit', cost: [2, 1], kw: RET, fx: [{ k: 'flag', flag: 'backPocket' }], text: 'The first card that costs 2 or more you play each turn goes back to your hand' },
    { name: 'Double down', type: 'echo', cost: [1, 0], fx: [{ k: 'doubleNext' }], text: 'The next card you play this turn is played twice' },
    { name: 'Momentum', type: 'habit', cost: [1, 0], fx: [{ k: 'flag', flag: 'momentum', n: 1 }], text: 'Every 4th card you play each turn gives 1 Nerve' },
  ]),
  make('both', 'silver', 'returns', { name: 'Sleight of hand', type: 'habit', cost: [2, 1], kw: RET, fx: [{ k: 'flag', flag: 'sleight' }], text: 'A card that goes back to your hand costs 0 the next time you play it this turn' }),
];
// ---- Slay the Spire style cards (Dec 22, 2026; MJ: "get more inspiration from slay the spire or other games like this"): Kessler's ----
// Copies that pile up, cards that grow, Cracking, payoffs for Burning cards, and habits that answer every card played.
const SPIRE: CardDef[] = [
  ...group('street', 'newsprint', 'onetwo', [
    { name: 'Every punch I know', type: 'strike', cost: 1, fx: [dmg(5, per('strikesOwned', [1, 2]))], text: '5 damage, +{1|2} for every other Strike in your hand, draw pile and discard pile' },
  ]),
  ...group('street', 'casefile', 'onetwo', [
    { name: 'Smash the glass', type: 'strike', cost: 1, fx: [dmg([3, 4]), { k: 'addCard', card: 'shard', n: [2, 3] }], text: '{3|4} damage. Add {2|3} Shards to your hand (0 Nerve, 4 damage, Burn)' },
    { name: 'Empty his pockets', type: 'strike', cost: 2, family: 'plain', fx: [dmg([15, 20]), when({ broke: true }, [{ k: 'cash', n: 10 }])], text: '{15|20} damage. If this beats him, get $10' },
  ]),
  ...group('interrogation', 'newsprint', 'plain', [
    { name: 'Needle him', type: 'pressure', cost: 0, fx: [dmg([3, 4], per('grown', 1)), { k: 'growAll', n: [2, 3] }], text: '{3|4} damage. Every Needle him deals +{2|3} for the rest of this fight' },
  ]),
  ...group('interrogation', 'casefile', 'plain', [
    { name: 'Raw nerve', type: 'pressure', cost: 1, fx: [crack([3, 5]), { k: 'crackNow' }], text: 'Cracking {3|5}. Then he takes damage equal to his Cracking, straight past lies' },
  ]),
  ...group('both', 'newsprint', 'plain', [
    { name: 'Bad temper', type: 'strike/pressure', cost: 0, family: 'onetwo', fx: [dmg([5, 7]), { k: 'copySelf' }], text: '{5|7} damage. Put a copy of this card in your discard pile (gone after the fight)' },
    { name: 'Slow leak', type: 'strike/pressure', cost: 1, fx: [crack([4, 6])], text: 'Cracking {4|6}' },
    { name: 'Take it on the chin', type: 'calm', cost: 1, family: 'clock', fx: [calm([15, 20]), { k: 'addCard', card: 'wound', n: 2 }], text: 'Prevent {15|20} minutes. Add 2 Wounds to your hand (gone after the fight)' },
  ]),
  ...group('both', 'casefile', 'plain', [
    { name: 'Sore spot', type: 'strike/pressure', cost: 1, fx: [dmg([6, 8], per('grown', 1)), { k: 'grow', n: [4, 6] }], text: '{6|8} damage. This card deals +{4|6} for the rest of this fight' },
    { name: 'Notches', type: 'strike/pressure', cost: 1, kw: { burn: true }, fx: [dmg([9, 12], per('grown', 1)), when({ broke: true }, [{ k: 'growNight', n: [4, 6] }])], text: '{9|12} damage. If this beats him, it deals +{4|6} for the rest of the night' },
    { name: 'Full house', type: 'strike/pressure', cost: 1, fx: [dmg(3, per('pairs', [4, 5]))], text: '3 damage, +{4|5} for each card in your hand that you hold two or more of' },
    { name: 'Twist the knife', type: 'strike/pressure', cost: 1, kw: { burn: true }, up: { kw: { burn: false } }, fx: [{ k: 'doubleCrack' }], text: 'Double his Cracking' },
    { name: 'Poison pen', type: 'habit', cost: 1, fx: [{ k: 'habit', on: 'turnStart', fx: [{ k: 'crack', n: [2, 3], all: true }] }], text: 'At the start of each turn, Cracking {2|3} on every opponent' },
    { name: 'Ashtray', type: 'habit', cost: 1, fx: [{ k: 'habit', on: 'burn', fx: [calm([3, 4])] }], text: 'Whenever a card Burns on your turn, prevent {3|4} minutes' },
    { name: 'Used to it', type: 'habit', cost: [1, 0], family: 'clock', fx: [{ k: 'habit', on: 'junk', fx: [draw(1)] }], text: "Whenever you draw a card that can never be played, like a Wound or a Doubt, draw 1" },
    { name: 'Small favor', type: 'echo', cost: [1, 0], kw: { burn: true }, fx: [{ k: 'freeRandom' }], text: 'A random card in your hand costs 0 for the rest of this fight' },
  ]),
  ...group('both', 'photo', 'plain', [
    { name: 'Burn after reading', type: 'habit', cost: [2, 1], fx: [{ k: 'habit', on: 'burn', fx: [draw(1)] }], text: 'Whenever a card Burns on your turn, draw 1' },
    { name: 'Burn the file', type: 'strike/pressure', cost: 2, kw: { burn: true }, fx: [{ k: 'burnHand', n: [6, 8] }], text: 'Burn every other card in your hand. {6|8} damage for each' },
    { name: 'Midnight oil', type: 'calm', cost: 0, timeCost: 6, family: 'clock', kw: { burn: true }, fx: [{ k: 'nerve', n: 2 }, draw([2, 3])], text: 'Gain 2 Nerve. Draw {2|3}' },
    { name: 'Last page', type: 'strike/pressure', cost: 0, needEmptyDraw: true, fx: [dmg([28, 36], { all: true })], text: 'Can only be played when your draw pile is empty. {28|36} damage to every opponent' },
    { name: 'Keep moving', type: 'habit', cost: [2, 1], fx: [{ k: 'habit', on: 'play', fx: [calm(1)] }], text: 'Whenever you play a card, prevent 1 minute' },
    { name: 'Dripping tap', type: 'habit', cost: [2, 1], fx: [{ k: 'habit', on: 'play', fx: [{ k: 'drip', n: 1 }] }], text: 'Whenever you play a card, deal 1 damage to every opponent' },
    { name: 'Short fuse', type: 'habit', cost: 2, fx: [{ k: 'habit', on: 'turnStart', fx: [{ k: 'edge', n: [1, 2] }] }], text: 'At the start of each turn, gain {1|2} Edge' },
  ]),
];
export const SPIRE_CARDS: readonly CardDef[] = SPIRE;
/** Out of the reward pool since Dec 22 (each did what another card does better). Still real cards: an older save or a kept card keeps working. */
export const RETIRED: ReadonlySet<string> = new Set(['press-pass', 'say-that-again', 'last-call', 'last-round', 'corner-man', 'memory-lane', 'same-old-song']);
/** The combo cards, in every hero's reward pool. */
export const COMBO_CARDS: readonly CardDef[] = COMBO;

// ---- outside the reward pool ----
const lieMemory = (name: string, lie: string, lieName: string, whose = 'his'): CardDef => ({
  ...make('interrogation', 'bone', 'memory', { name, type: 'memory', cost: 0, kw: { opener: true, hold: true, burn: true }, fx: [{ k: 'memory', lie, n: 12 }], text: `Cancel ${whose} ${lieName}, or tear it down once told. 12 damage` }),
  canUpgrade: false,
});
const OTHER: CardDef[] = [
  { ...make('both', 'junk', 'junk', { name: 'Wound', type: 'wound', cost: 0, fx: [], text: "Can't be played" }), canUpgrade: false },
  { ...make('both', 'junk', 'junk', { name: 'Doubt', type: 'doubt', cost: 0, fx: [], text: "Can't be played" }), canUpgrade: false },
  { ...make('both', 'junk', 'plain', { name: 'Smoke', type: 'calm', cost: 0, kw: { fades: true }, fx: [calm(4)], text: 'Prevent 4 minutes' }), canUpgrade: false },
  { ...make('street', 'junk', 'onetwo', { name: 'Shard', type: 'strike', cost: 0, kw: { burn: true }, fx: [dmg(4)], text: '4 damage' }), canUpgrade: false }, // Smash the glass
  lieMemory('Not so small', 'small-lie', 'Small lie'),
  lieMemory('Alibi in pieces', 'fake-alibi', 'Fake alibi'),
  lieMemory('Not a good man', 'good-man', 'He was a good man', 'her'),
  lieMemory('Too smooth', 'smooth-lie', 'Smooth lie'),
  lieMemory('Sermon on motive', 'sermon-motive', 'Motive Sermon'),
  lieMemory('Sermon on means', 'sermon-means', 'Means Sermon'),
  lieMemory('Sermon on opportunity', 'sermon-opportunity', 'Opportunity Sermon'),
  lieMemory('Nobody home', 'home-all-night', 'I was home all night'),
  // A heavier Doubt from Vivian: it costs minutes every time you draw it.
  { ...make('both', 'junk', 'junk', { name: 'Regret', type: 'doubt', cost: 0, fx: [], text: "Can't be played. Costs you 2 minutes each time you draw it" }), canUpgrade: false },
  // The card sharp's Deal you in: only for that fight.
  { ...make('both', 'junk', 'junk', { name: 'Bad hand', type: 'doubt', cost: 0, fx: [], text: "Can't be played. Gone after this fight" }), canUpgrade: false },
  // The powder man's: throw it before the end of the turn (fight.ts endTurn).
  { ...make('both', 'junk', 'junk', { name: 'Lit stick', type: 'strike', cost: 1, kw: { burn: true }, fx: [{ k: 'dmg', n: 14, all: true }], text: '14 damage to all of them. Still in your hand at the end of the turn: you lose 10 minutes' }), canUpgrade: false },
  // John's bottle thrower: throw it back, or keep it and it gets drunk. Pruitt's process server: pay to be rid of them (fight.ts endTurn).
  { ...make('both', 'junk', 'junk', { name: 'Loose bottle', type: 'strike', cost: 1, kw: { burn: true }, fx: [{ k: 'dmg', n: FACES.bottleHit }], text: `${FACES.bottleHit} damage. Still in your hand at the end of the turn: you drink it, +${FACES.bottleDrink} Drink` }), canUpgrade: false },
  { ...make('both', 'junk', 'junk', { name: 'Papers', type: 'calm', cost: 1, kw: { burn: true, hold: true }, fx: [], text: `Sign them and they are gone. Costs you ${FACES.papersMinutes} minutes at the end of every turn you hold them` }), canUpgrade: false },
  // Curses (Dec 22): they come with a boss's exhibit (data/relics.ts) and no stop or deal can take them out.
  { ...make('both', 'junk', 'junk', { name: 'Dead weight', type: 'doubt', cost: 0, fx: [], text: "Can't be played or removed" }), canUpgrade: false },
  { ...make('both', 'junk', 'junk', { name: 'Bad blood', type: 'doubt', cost: 0, fx: [], text: "Can't be played or removed. While you hold it, every card you play costs you 1 minute" }), canUpgrade: false },
  { ...make('both', 'junk', 'junk', { name: 'Cold sweat', type: 'doubt', cost: 0, fx: [], text: "Can't be played or removed. End a turn holding it and it costs you 2 minutes" }), canUpgrade: false },
  // Whitcomb's bribe. Only ever in your hand while he is across the table.
  { ...make('interrogation', 'junk', 'dirty', { name: 'Envelope', type: 'calm', dirty: 2, cost: 0, kw: { fades: true }, fx: [{ k: 'envelope' }], text: 'Take it: the interrogation ends as a win with $20. No clue, no memory' }), canUpgrade: false },
  { ...make('interrogation', 'bone', 'memory', { name: 'Why I did it', type: 'memory', cost: 0, kw: { hold: true, burn: true }, fx: [{ k: 'denial', tag: 'motive', n: 15 }], text: 'Cancel or tear down one of his Motive denials. 15 damage' }), canUpgrade: false },
  { ...make('interrogation', 'bone', 'memory', { name: 'When I did it', type: 'memory', cost: 0, kw: { hold: true, burn: true }, fx: [{ k: 'denial', tag: 'opportunity', n: 15 }], text: 'Cancel or tear down one of his Opportunity denials. 15 damage' }), canUpgrade: false },
  { ...make('interrogation', 'bone', 'memory', { name: 'The Negative', type: 'memory', cost: 0, kw: { hold: true, burn: true }, fx: [{ k: 'stripLies' }, { k: 'dmg', n: 30 }], text: 'The real picture. Every denial he has told drops, then 30 damage' }), canUpgrade: false },
  // The Means clue memory. Like the other two, a card only in the final fight.
  { ...make('interrogation', 'bone', 'memory', { name: 'How I did it', type: 'memory', cost: 0, kw: { hold: true, burn: true }, fx: [{ k: 'denial', tag: 'means', n: 15 }], text: 'Cancel or tear down one of his Means denials. 15 damage' }), canUpgrade: false },
];

// ---- how you sit (simplify #14, Dec 17): the stance tabs became three cards every hero can find ----
// Their names and rules are the hero's own (data/stances.ts); ui/card.ts writes them in for whoever is playing.
export const STANCE_CARDS: readonly CardDef[] = (['lean', 'sit', 'stand'] as const).map((st) => ({
  ...make('interrogation', 'casefile', 'plain', { name: st === 'lean' ? 'Lean in close' : st === 'sit' ? 'Sit back' : 'Stand up', type: 'habit', cost: 0, fx: [{ k: 'stance', s: st }], text: 'How you sit for the rest of the interrogation' }),
  id: STANCE_CARD[st], canUpgrade: false, sit: st,
}));
export const REWARD_POOL: readonly CardDef[] = [...STREET, ...TABLE, ...BOTH, ...COMBO, ...SPIRE].filter((c) => !RETIRED.has(c.id));
export const ALL_CARDS: readonly CardDef[] = [...STARTERS, ...STREET, ...TABLE, ...BOTH, ...COMBO, ...SPIRE, ...OTHER, ...STANCE_CARDS, ...RAY_ALL, ...NORA_ALL, ...JOHN_ALL, ...PRUITT_ALL];
export const CARDS: Readonly<Record<string, CardDef>> = Object.fromEntries(ALL_CARDS.map((c) => [c.id, c]));

/** Kessler's 12-card starting deck. */
export const STARTING_DECK: readonly string[] = [
  'jab', 'jab', 'jab', 'jab', 'lean-in', 'lean-in', 'keep-cool', 'keep-cool', 'keep-cool', 'matchbook', 'deja-vu', 'lean-on-him',
];

/** ... with one Jab a Hook and one Lean in a Bright lamp (Dec 22, 2026): the two cards that make a man Rattled. */
export const KESSLER_DECK: readonly string[] = [
  'jab', 'jab', 'jab', 'hook', 'lean-in', 'bright-lamp', 'keep-cool', 'keep-cool', 'keep-cool', 'matchbook', 'deja-vu', 'lean-on-him',
];
/** What Kessler starts a night with. */
export const kesslerDeck = (): readonly string[] => (SIMPLE.effects ? KESSLER_DECK : STARTING_DECK);

/** Which memory card each of a suspect's lies turns into. */
export const LIE_MEMORIES: Readonly<Record<string, string>> = {
  'small-lie': 'not-so-small', 'fake-alibi': 'alibi-in-pieces', 'good-man': 'not-a-good-man', 'smooth-lie': 'too-smooth',
  'sermon-motive': 'sermon-on-motive', 'sermon-means': 'sermon-on-means', 'sermon-opportunity': 'sermon-on-opportunity', 'home-all-night': 'nobody-home',
};

/** The curses: bad cards no stop, deal or stranger can take out of the deck. */
export const CURSES: readonly string[] = ['dead-weight', 'bad-blood', 'cold-sweat'];
export const isCurse = (id: string): boolean => CURSES.includes(id);
