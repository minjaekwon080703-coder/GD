// Harold Pruitt's cards, as data (Card pool - Harold Pruitt.md, December 10, 2026; every number a DRAFT).
//
// His cards are pages of testimony. Lines of questioning: a Foundation opens a line, Leading cards add steps,
// a Question closes it and deals its damage (more per step). Across the table a closed line with at least one
// step makes the suspect say a sealed fact they hold, and it goes on the record. Objections are Set face-down
// and spring on the opponent's matching move. Billable cards add to the Deacon or the Friend column.
// Upgrades raise the main numbers by about a third, rounded up; steps and Fees don't change.
//
// The paper (rarity) rides on Kessler's paper tiers so the reward odds and prices stay the same:
// carbon copy = newsprint, typed original = casefile, certified page = photo, red-ruled exhibit = silver.

import type { CardDef, CardType, Counter, Effect, Family, Keywords, N, Paper, Side, Status, Tag } from '../engine/types';

const up = (n: number): number => Math.ceil((n * 4) / 3);
/** A number that upgrades by a third. */
const U = (n: number): N => (n === 0 ? 0 : [n, up(n)]);
/** The same number as printed text: "{5|7}". */
const T = (n: number): string => `{${n}|${up(n)}}`;

const dmg = (n: number, o: Partial<Extract<Effect, { k: 'dmg' }>> = {}): Effect => ({ k: 'dmg', n: U(n), ...o });
const calm = (n: number, o: Partial<Extract<Effect, { k: 'calm' }>> = {}): Effect => ({ k: 'calm', n: U(n), ...o });
const draw = (n: number, o: Partial<Extract<Effect, { k: 'draw' }>> = {}): Effect => ({ k: 'draw', n, ...o });
const st = (s: Status, n: number): Effect => ({ k: 'status', s, n });
const ev = (tag: Tag, bonus: number): Effect => ({ k: 'evidence', tag, bonus: U(bonus) });
const at = (c: Counter, n: number) => ({ atLeast: [c, n] as [Counter, number] });
const below = (c: Counter, n: number) => ({ below: [c, n] as [Counter, number] });
const iff = (cond: Extract<Effect, { k: 'if' }>['cond'], then: Effect[], otherwise?: Effect[]): Effect => ({ k: 'if', cond, then, ...(otherwise ? { else: otherwise } : {}) });
const per = (c: Counter, n: N, every?: number, cap?: number) => ({ c, n, ...(every ? { every } : {}), ...(cap ? { cap } : {}) });
const habit = (on: Extract<Effect, { k: 'habit' }>['on'], fx: Effect[]): Effect => ({ k: 'habit', on, fx });
const flag = (f: Extract<Effect, { k: 'flag' }>['flag'], n?: N): Effect => ({ k: 'flag', flag: f, ...(n === undefined ? {} : { n }) });
// Lines of questioning
const open = (steps = 0): Effect => ({ k: 'open', steps });
const step = (n = 1): Effect => ({ k: 'step', n });
const close = (n: number, perStep: number, o: Partial<Extract<Effect, { k: 'close' }>> = {}): Effect => ({ k: 'close', n: U(n), perStep: U(perStep), ...o });
const fees = (deacon: number, friend: number): Effect => ({ k: 'fees', deacon, friend });
const shield = (n: number): Effect => ({ k: 'shield', n: U(n) });
const INTERROGATION = { kind: 'interrogation' as const };

type Pp = 'C' | 'O' | 'S' | 'E' | 'start';
interface R {
  name: string; p: Pp; cost: N; type: CardType; fx: Effect[]; text: string; id?: string;
  line?: CardDef['line']; bill?: CardDef['billable']; ob?: CardDef['objection'];
  tag?: Tag; kw?: Keywords; side?: Side; costLess?: CardDef['costLess']; canUpgrade?: boolean;
}

const PAPER: Record<Pp, Paper> = { C: 'newsprint', O: 'casefile', S: 'photo', E: 'silver', start: 'starter' };
const BRIEF: Record<Pp, NonNullable<CardDef['brief']>> = { C: 'carbon', O: 'original', S: 'certified', E: 'exhibit', start: 'start' };
export const pruittId = (name: string): string => 'p-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

/** Where a card works, from its type: Strike only in street fights, Pressure and Evidence only across the table. */
function sideOf(r: R): Side {
  if (r.side) return r.side;
  if (r.type === 'strike') return 'street';
  if (r.type === 'pressure' || r.type === 'evidence') return 'interrogation';
  return 'both';
}

function card(family: Family, r: R): CardDef {
  return {
    id: r.id ?? pruittId(r.name), name: r.name, side: sideOf(r), type: r.type, paper: PAPER[r.p], family, cost: r.cost,
    fx: r.fx, text: r.text, hero: 'pruitt', brief: BRIEF[r.p],
    ...(r.line ? { line: r.line } : {}), ...(r.bill ? { billable: r.bill } : {}), ...(r.ob ? { objection: r.ob } : {}),
    ...(r.tag ? { tag: r.tag } : {}), ...(r.kw ? { kw: r.kw } : {}), ...(r.costLess ? { costLess: r.costLess } : {}),
    ...(r.canUpgrade === false ? { canUpgrade: false } : {}),
  };
}
const fam = (family: Family, rows: R[]): CardDef[] => rows.map((r) => card(family, r));
const SP: CardType = 'strike/pressure';

// ---------- starting deck (12) ----------
const START = fam('plain', [
  { name: 'Where were you?', p: 'start', cost: 1, type: 'calm', line: 'foundation', fx: [open(), calm(3)], text: `Open a line. Prevent ${T(3)} minutes` },
  { name: "Isn't it true", p: 'start', cost: 1, type: SP, line: 'leading', fx: [step(), dmg(3)], text: `+1 step. ${T(3)} damage` },
  { name: 'Yes or no?', p: 'start', cost: 1, type: SP, line: 'question', fx: [close(5, 3)], text: `Close the line: ${T(5)} damage, +${T(3)} per step` },
  { name: 'Hat in hand', p: 'start', cost: 1, type: 'calm', fx: [calm(8)], text: `Prevent ${T(8)} minutes` },
  { name: 'Objection!', id: 'p-objection-start', p: 'start', cost: 1, type: 'objection', ob: 'attack', fx: [shield(8)], text: `Set. Springs on an attack: prevent up to ${T(8)} of it` },
  { name: "The friend's envelope", p: 'start', cost: 0, type: 'calm', bill: 'friend', fx: [fees(0, 2), draw(1)], text: '+2 Friend. Draw 1' },
  { name: 'The defense rests', p: 'start', cost: 1, type: SP, fx: [dmg(0, { per: per('calmNow', 1) }), { k: 'draw', n: [0, 1] }], text: 'Damage equal to your Calm. You keep the Calm{|. Draw 1}' },
]);

// ---------- Lines (19) ----------
const LINES = fam('lines', [
  { name: 'Establish the hour', p: 'C', cost: 1, type: 'calm', line: 'foundation', fx: [open(), calm(4)], text: `Open a line. Prevent ${T(4)} minutes` },
  { name: 'For the record', p: 'C', cost: [1, 0], type: 'calm', line: 'foundation', fx: [open(), draw(1)], text: 'Open a line. Draw 1' },
  { name: "You'd agree", p: 'C', cost: 1, type: SP, line: 'leading', fx: [step(), dmg(3)], text: `+1 step. ${T(3)} damage` },
  { name: 'And then?', p: 'C', cost: 0, type: 'calm', line: 'leading', fx: [step()], text: '+1 step', kw: {}, canUpgrade: false },
  { name: "Let's be clear", p: 'C', cost: 1, type: 'calm', line: 'leading', fx: [step(), calm(4)], text: `+1 step. Prevent ${T(4)} minutes` },
  { name: 'Answer the question', p: 'C', cost: 1, type: SP, line: 'question', fx: [close(6, 3)], text: `Close the line: ${T(6)} damage, +${T(3)} per step` },
  { name: 'Short and plain', p: 'C', cost: 1, type: SP, line: 'question', fx: [close(8, 0)], text: `Close the line: ${T(8)} damage, whatever the steps` },
  { name: 'Asked and answered', p: 'C', cost: 1, type: 'calm', line: 'leading', fx: [step(), iff({ shownLie: true }, [{ k: 'nextLieLess', n: U(3) }])], text: `+1 step. If their shown move is a lie, it blocks ${T(3)} less` },
  { name: 'Lay the foundation', p: 'O', cost: [2, 1], type: 'calm', line: 'foundation', fx: [open(1)], text: 'Open a line with 1 step already in it' },
  { name: "Isn't that so", p: 'O', cost: [1, 0], type: 'calm', line: 'leading', fx: [step(), iff(INTERROGATION, [st('sweating', 1)])], text: '+1 step. Sweating 1 (interrogation)' },
  { name: 'One more thing', p: 'O', cost: 1, type: SP, line: 'question', kw: { fades: true }, fx: [close(5, 3, { keep: true })], text: `Close the line: ${T(5)} damage, +${T(3)} per step. The line stays open. Fades` },
  { name: 'Rephrase', p: 'O', cost: 0, type: 'calm', fx: [{ k: 'reopen' }], text: 'Once a fight: reopen a line that broke, with its old steps', canUpgrade: false },
  { name: 'Under oath', p: 'O', cost: [1, 0], type: 'calm', line: 'leading', fx: [step(), { k: 'oath' }], text: "+1 step. The next lie they tell doesn't break the line" },
  { name: 'Patient man', p: 'O', cost: [1, 0], type: 'habit', fx: [flag('patientMan')], text: 'Habit: your first Leading each turn draws 1' },
  { name: 'Cross', p: 'O', cost: 2, type: SP, line: 'question', fx: [close(0, 4), iff(INTERROGATION, [st('flustered', 1)])], text: `Close the line: ${T(4)} damage per step. Flustered 1 (interrogation)` },
  { name: 'Leading the witness', p: 'S', cost: [1, 0], type: 'habit', fx: [flag('leadingDouble')], text: 'Habit: Leading cards count as 2 steps' },
  { name: 'Three years of questions', p: 'S', cost: [2, 1], type: 'habit', fx: [flag('autoLine')], text: 'Habit: each turn you start with no line open, a line opens on its own' },
  { name: 'Breaking point', p: 'S', cost: 1, type: SP, line: 'question', fx: [close(10, 0, { two: 3 })], text: `Close the line: ${T(10)} damage. With 3 or more steps, the suspect says 2 facts if they hold 2` },
  { name: 'No further questions', p: 'E', cost: 3, type: SP, line: 'question', kw: { burn: true }, fx: [close(0, 8)], text: `Close the line: ${T(8)} damage per step. Burn` },
]);

// ---------- Objections (16) ----------
const OBJECTIONS = fam('objections', [
  { name: 'Objection', p: 'C', cost: 1, type: 'objection', ob: 'attack', fx: [shield(8)], text: `Set. Springs on an attack: prevent up to ${T(8)} of it` },
  { name: 'Hearsay', p: 'C', cost: 1, type: 'objection', ob: 'lie', fx: [{ k: 'nextLieLess', n: U(5) }], text: `Set. Springs on a lie: it blocks ${T(5)} less` },
  { name: 'Relevance', p: 'C', cost: [1, 0], type: 'objection', ob: 'any', fx: [{ k: 'halveMove' }], text: "Set. Springs on any move: it's halved" },
  { name: 'Badgering', p: 'C', cost: 1, type: 'objection', ob: 'attack', fx: [shield(5), st('dazed', 1)], text: `Set. Springs on an attack: prevent up to ${T(5)} of it. Dazed 1 on them` },
  { name: 'Speculation', p: 'C', cost: 0, type: 'objection', ob: 'lie', fx: [{ k: 'draw', n: U(1) }], text: 'Set. Springs on a lie: draw {1|2}' },
  { name: 'Sidebar', p: 'C', cost: [1, 0], type: 'objection', ob: 'any', fx: [{ k: 'lineSafe' }], text: "Set. Springs on any move: your open line can't break this turn" },
  { name: 'Withdrawn', p: 'C', cost: 0, type: 'calm', fx: [{ k: 'withdraw' }, { k: 'draw', n: U(1) }], text: 'Take back a set Objection into your hand. Draw {1|2}' },
  { name: 'Sustained', p: 'O', cost: 1, type: 'objection', ob: 'attack', fx: [shield(12)], text: `Set. Springs on an attack: prevent all of it, up to ${T(12)}` },
  { name: 'Strike that', p: 'O', cost: 1, type: 'objection', ob: 'lie', fx: [{ k: 'cancelMove' }, dmg(6)], text: `Set. Springs on a lie: the lie is struck before it's told, and they take ${T(6)}` },
  { name: 'Move to strike', p: 'O', cost: [2, 1], type: 'objection', ob: 'any', kw: { fades: true }, fx: [{ k: 'cancelMove' }], text: "Set. Springs on any move: it doesn't happen. Fades" },
  { name: "Counsel's table", p: 'O', cost: [1, 0], type: 'habit', fx: [flag('counselsTable')], text: 'Habit: up to 3 Objections can be set at once' },
  { name: 'Out of order', p: 'O', cost: [1, 0], type: 'objection', ob: 'attack', fx: [{ k: 'reflect' }], text: 'Set. Springs on an attack: they take half of it themselves, and you lose that half less' },
  { name: 'Bench conference', p: 'O', cost: 1, type: 'objection', ob: 'any', fx: [{ k: 'peek', n: 2 }, shield(2)], text: `Set. Springs on any move: see their next 2 moves. Prevent up to ${T(2)} minutes of it` },
  { name: 'Standing objection', p: 'S', cost: 2, type: 'habit', fx: [habit('objection', [dmg(4)])], text: `Habit: whenever an Objection springs, ${T(4)} damage` },
  { name: 'Contempt', p: 'S', cost: [1, 0], type: 'objection', ob: 'lie', fx: [st('sweating', 2), st('flustered', 2)], text: 'Set. Springs on a lie: Sweating 2 and Flustered 2' },
  { name: 'Mistrial', p: 'E', cost: [3, 2], type: 'objection', ob: 'any', kw: { burn: true }, fx: [{ k: 'cancelMove' }, { k: 'skipNext' }], text: "Set. Springs on any move: it doesn't happen, and none of their moves next turn either. Burn" },
]);

// ---------- Billable (14) ----------
const BILLABLE = fam('billable', [
  { name: 'Retainer', p: 'C', cost: 0, type: 'calm', bill: 'deacon', fx: [fees(2, 0), { k: 'nerve', n: U(1) }], text: '+2 Deacon. +{1|2} Nerve' },
  { name: 'Envelope at the counter', p: 'C', cost: 0, type: 'calm', bill: 'friend', fx: [fees(0, 2), calm(3)], text: `+2 Friend. Prevent ${T(3)} minutes` },
  { name: 'Filed late', p: 'C', cost: 1, type: 'calm', bill: 'friend', fx: [calm(7), fees(0, 1)], text: `Prevent ${T(7)} minutes. +1 Friend` },
  { name: 'Docket fee', p: 'C', cost: 1, type: 'calm', bill: 'friend', fx: [calm(5), fees(0, 2)], text: `Prevent ${T(5)} minutes. +2 Friend` },
  { name: 'Cash on the table', p: 'O', cost: 1, type: SP, bill: 'deacon', fx: [dmg(3, { per: per('deacon', U(2), 10, 12) })], text: `${T(3)} damage, +{2|3} per 10 Deacon (up to +12)` },
  { name: 'Motion for a stay', p: 'O', cost: 2, type: 'calm', bill: 'friend', fx: [calm(10), fees(0, 3)], text: `Prevent ${T(10)} minutes. +3 Friend` },
  { name: "The Deacon's men", p: 'O', cost: 1, type: 'habit', side: 'street', bill: 'deacon', fx: [habit('turnStart', [dmg(4, { random: true })]), fees(3, 0)], text: `Habit (street): a Deacon man fights beside him, ${T(4)} damage each turn. +3 Deacon` },
  { name: 'Paid in advance', p: 'O', cost: 1, type: 'calm', bill: 'deacon', fx: [{ k: 'discountNext', n: 9 }, fees(2, 0)], text: 'Your next card this turn costs 0. +2 Deacon', kw: {} },
  { name: 'Blind trust', p: 'O', cost: 1, type: 'calm', bill: 'friend', fx: [iff(at('friend', 30), [draw(3)], [draw(2)]), fees(0, 2)], text: 'Draw 2, or 3 with Friend 30 or more. +2 Friend', canUpgrade: true },
  { name: 'Both ends', p: 'S', cost: [2, 1], type: 'calm', bill: 'both', fx: [fees(3, 3), { k: 'nerve', n: 2 }, draw(2)], text: '+3 Deacon and +3 Friend. +2 Nerve. Draw 2' },
  { name: 'Hand that feeds', p: 'S', cost: [1, 0], type: 'habit', fx: [flag('handThatFeeds')], text: 'Habit: your first Billable card each turn costs 0' },
  { name: 'Paid in full', p: 'E', cost: [3, 2], type: SP, kw: { burn: true }, fx: [dmg(0, { per: per('fees', 1, 1, 40) })], text: 'Damage equal to both columns added together (up to 40). Burn' },
]);

// ---------- On the record (14) ----------
const RECORD = fam('record', [
  { name: 'Read it back', p: 'C', cost: 1, type: SP, fx: [dmg(3, { per: per('facts', U(2)) })], text: `${T(3)} damage, +{2|3} per fact on the record` },
  { name: 'Prior statement', p: 'C', cost: 1, type: 'calm', fx: [calm(4, { per: per('facts', 1) })], text: `Prevent ${T(4)} minutes, +1 per fact on the record` },
  { name: 'Let the record show', p: 'C', cost: [1, 0], type: 'calm', line: 'foundation', fx: [iff(at('facts', 2), [open(1)], [open()])], text: 'Open a line. With 2 or more facts on the record, it starts with 1 step' },
  { name: 'Duly noted', p: 'C', cost: 1, type: 'pressure', fx: [dmg(5), iff(at('factsHere', 1), [st('sweating', 1)])], text: `${T(5)} damage. Sweating 1 if this suspect already has a fact on the record` },
  { name: 'Exhibit A', p: 'C', cost: 1, type: 'evidence', tag: 'any', fx: [ev('any', 6), dmg(4)], text: `${T(4)} damage. Cancels a lie of any kind for +${T(6)}` },
  { name: 'Entered into evidence', p: 'C', cost: [1, 0], type: 'calm', fx: [iff(below('facts', 2), [draw(1)], [draw(0, { per: per('facts', 1, 2) })])], text: 'Draw 1 per 2 facts on the record (at least 1)' },
  { name: 'The petition', p: 'O', cost: 2, type: 'calm', fx: [calm(0, { per: per('facts', U(2)) })], text: 'Prevent {2|3} minutes per fact on the record' },
  { name: 'Cite the record', p: 'O', cost: 1, type: SP, line: 'question', fx: [close(4, 0, { per: per('facts', U(2)) })], text: `Close the line: ${T(4)} damage, +{2|3} per fact on the record (steps don't count)` },
  { name: 'Matter of record', p: 'O', cost: [1, 0], type: 'habit', fx: [habit('turnStart', [calm(0, { per: per('facts', 1, 2) })])], text: 'Habit: each turn, prevent 1 minute per 2 facts on the record' },
  { name: 'Precedent', p: 'O', cost: [1, 0], type: 'calm', line: 'leading', fx: [iff(at('facts', 4), [step(2)], [step(1)])], text: '+1 step, or +2 with 4 or more facts on the record' },
  { name: 'Sworn statement', p: 'O', cost: 1, type: 'evidence', tag: 'any', fx: [ev('any', 0), dmg(5), iff(at('factsHere', 1), [{ k: 'stripLies' }])], text: `${T(5)} damage. Cancels a lie of any kind. If this suspect already has a fact on the record, every lie they've told loses its block` },
  { name: 'Brief', p: 'S', cost: [2, 1], type: 'habit', fx: [{ k: 'edge', n: 0, per: { c: 'facts', n: 1, every: 2 } }], text: '+1 Edge per 2 facts on the record' },
  { name: 'Stack of affidavits', p: 'S', cost: [1, 0], type: 'calm', kw: { hold: true }, fx: [draw(0, { per: per('facts', 1, 2) })], text: 'Draw 1 per 2 facts on the record. Hold' },
  { name: 'The whole record', p: 'E', cost: 4, type: SP, costLess: { c: 'facts', every: 2 }, fx: [dmg(0, { per: per('facts', U(6)) })], text: '{6|8} damage per fact on the record. Costs 1 less per 2 facts' },
]);

// ---------- Out of his depth (9): never cut down in a street fight ----------
const DEPTH = fam('depth', [
  { name: 'Duck', p: 'C', cost: 1, type: 'calm', side: 'street', fx: [calm(7)], text: `Prevent ${T(7)} minutes (street only)` },
  { name: 'Run for it', p: 'C', cost: 1, type: 'calm', side: 'street', fx: [calm(5), draw(1)], text: `Prevent ${T(5)} minutes. Draw 1 (street only)` },
  { name: 'Behind the witness', p: 'C', cost: 1, type: 'calm', fx: [iff(at('witness', 1), [calm(10)], [calm(4)])], text: `Prevent ${T(10)} minutes with a witness walking with him, else ${T(4)}` },
  { name: 'Fumble for change', p: 'O', cost: 0, type: 'calm', side: 'street', fx: [{ k: 'cash', n: -2 }, { k: 'cancelMove' }], text: 'Pay $2: their shown move doesn’t happen (street only)', canUpgrade: false },
  { name: 'Know your rights', p: 'O', cost: [1, 0], type: 'calm', side: 'street', fx: [{ k: 'uniformIn', n: 3 }], text: 'A uniform turns up in 3 turns and ends the street fight (no card, no cash). Not against bosses' },
  { name: 'Play dead', p: 'O', cost: 0, type: 'calm', fx: [{ k: 'calm', n: 99, loose: true }, { k: 'drawLess', n: 1 }], text: 'Prevent every minute this turn. Draw 1 fewer next turn', canUpgrade: false },
  { name: 'Slip out the back', p: 'O', cost: [2, 1], type: 'calm', side: 'street', fx: [{ k: 'slip' }], text: 'End a street fight now: no card, no cash, +1 Heat. Not against bosses' },
  { name: 'Nobody hits a lawyer', p: 'O', cost: [1, 0], type: 'habit', side: 'street', fx: [flag('lawyerShield', 3)], text: 'Habit (street): the first hit each turn costs 3 fewer minutes' },
  { name: 'Second wind', p: 'S', cost: 1, type: 'calm', side: 'street', fx: [{ k: 'nerve', n: 2 }, calm(4)], text: `+2 Nerve. Prevent ${T(4)} minutes (street only)` },
]);

// ---------- Combo cards (Dec 11, 2026): keep the line going, then one closing argument ----------
const PRUITT_COMBO = fam('lines', [
  { name: 'Long cross', p: 'S', cost: [2, 1], type: 'habit', fx: [flag('longCross')], text: "Habit: Leading cards add 1 more step. Once a turn, a Question doesn't close the line: the steps stay" },
  { name: 'Closing argument', p: 'S', cost: [3, 2], type: SP, line: 'question', kw: { burn: true }, fx: [close(0, 12, { per: per("billFight", 5) })], text: `Close the line: ${T(12)} damage per step, +5 per Billable card played this fight` },
  { name: 'Back to the witness', p: 'O', cost: 0, type: 'calm', kw: { returns: true }, fx: [{ k: 'returnLast', only: 'leading', free: true }], text: 'Return the last Leading card you played to your hand. It costs 0 this turn' },
]);
// ---------- His build (Dec 22, 2026; MJ: "focused on surviving, like giving damage nerfs and a lot of protection") ----------
const OUTLAST = fam('depth', [
  { name: 'Cease and desist', p: 'C', cost: 1, type: 'calm', fx: [calm(4), iff(INTERROGATION, [st('flustered', 2)], [st('winded', 2)])], text: `Prevent ${T(4)} minutes. Off balance 2` },
  { name: 'Wear him down', p: 'C', cost: 1, type: 'calm', kw: { burn: true }, fx: [{ k: 'wear', n: [2, 3] }], text: 'His hits cost {2|3} fewer minutes for the rest of the fight. Burn' },
  { name: 'Countersuit', p: 'O', cost: 1, type: 'habit', fx: [habit('stopped', [dmg(5)])], text: `Habit: whenever you prevent all of a hit, he takes ${T(5)}` },
  { name: 'War of attrition', p: 'O', cost: 2, type: 'habit', fx: [habit('heldFirm', [dmg(8)])], text: `Habit: if their moves cost you no minutes, ${T(8)} damage at the end of their turn` },
  { name: 'Double jeopardy', p: 'O', cost: [2, 1], type: 'calm', fx: [{ k: 'doubleCalm' }], text: 'Double your Calm' },
  // From Slay the Spire's Juggernaut and Monster Train's Living Armor.
  { name: 'Death by paperwork', p: 'O', cost: 2, type: 'habit', fx: [habit('calmUp', [dmg(3)])], text: `Habit: whenever you gain Calm, ${T(3)} damage` },
  { name: 'Thicker skin', p: 'O', cost: [1, 0], type: 'habit', fx: [habit('hurt', [{ k: 'cool', n: 1 }])], text: 'Habit: whenever a hit costs you minutes, your Calm cards prevent 1 more for the rest of the fight' },
  { name: 'Gag order', p: 'S', cost: [2, 1], type: 'calm', kw: { burn: true }, fx: [{ k: 'gag', n: 2 }], text: 'For 2 turns no hit costs more than 1 minute. Then 1 less Nerve for a turn. Burn' },
  { name: 'Continuance', p: 'E', cost: [3, 2], type: 'habit', fx: [flag('keepCalm')], text: 'Habit: all of your unused Calm carries over, not half' },
]);
// Cards he no longer finds (Dec 22). Old saves may still hold one, so the rules keep them.
const RETIRED = fam('depth', [
  { name: 'Expense account', p: 'C', cost: 1, type: SP, bill: 'deacon', fx: [dmg(7), fees(1, 0)], text: `${T(7)} damage. +1 Deacon` },
  { name: 'Overtime', p: 'C', cost: 1, type: SP, bill: 'friend', fx: [dmg(5), fees(0, 1), draw(1)], text: `${T(5)} damage. +1 Friend. Draw 1` },
  { name: 'Walk me through it', p: 'C', cost: 1, type: SP, line: 'foundation', fx: [open(), dmg(3)], text: `Open a line. ${T(3)} damage` },
  { name: 'Hush fee', p: 'C', cost: 1, type: 'strike', bill: 'deacon', fx: [dmg(8), fees(2, 0)], text: `${T(8)} damage (street only). +2 Deacon` },
  { name: 'Itemized', p: 'O', cost: 1, type: SP, fx: [dmg(0, { per: per('billFight', U(3)) })], text: '{3|4} damage per Billable card played this fight' },
  { name: 'Briefcase', p: 'C', cost: 1, type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` },
  { name: 'Talk him down', p: 'C', cost: 1, type: 'strike', fx: [dmg(6)], text: `He talks to a tough like a witness: ${T(6)} damage (street only)` },
  { name: 'Rolled newspaper', p: 'O', cost: 1, type: 'strike', fx: [dmg(7), st('dazed', 1)], text: `${T(7)} damage. Dazed 1` },
  { name: 'Lucky swing', p: 'O', cost: 1, type: 'strike', fx: [{ k: 'lucky', n: U(3), big: U(15) }], text: `${T(3)} damage, or ${T(15)} one time in three` },
  { name: 'Hit him with the law', p: 'E', cost: 3, type: 'strike', kw: { burn: true }, fx: [dmg(0, { per: per('facts', U(4)) })], text: '{4|6} damage per fact on the record. Burn' },
]);

/** Pruitt's 82 reward cards. */
export const PRUITT_REWARDS: readonly CardDef[] = [...LINES, ...OBJECTIONS, ...BILLABLE, ...RECORD, ...DEPTH, ...PRUITT_COMBO, ...OUTLAST];
export const PRUITT_ALL: readonly CardDef[] = [...START, ...PRUITT_REWARDS, ...RETIRED];

/** Pruitt's 12-card starting deck. */
export const PRUITT_STARTING_DECK: readonly string[] = [
  ...Array(2).fill(pruittId('Where were you?')), ...Array(2).fill(pruittId("Isn't it true")), ...Array(2).fill(pruittId('Yes or no?')),
  pruittId('Hat in hand'), pruittId('The defense rests'), pruittId('The defense rests'), pruittId('Cease and desist'), 'p-objection-start', pruittId("The friend's envelope"),
];
