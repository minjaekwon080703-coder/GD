// Nora Malone's cards, as data (Card pool - Nora Malone.md, December 10, 2026; every number a DRAFT).
//
// Her cards are holy cards. Entries put Owed marks on the opponent; Blackmail cards call them in for a big hit and
// raise the Undertow (3 unless the card says). Upgrades raise the main numbers by about a third, rounded up;
// Owed counts and Undertow costs don't change.
//
// The printing (rarity) rides on Kessler's paper tiers so the reward odds and prices stay the same:
// plain sepia = newsprint, hand-tinted = casefile, gilt-edged = photo, die-cut lace = silver.

import type { CardDef, CardType, Counter, Effect, Family, FightKind, Keywords, N, Paper, Side, Status, Tag } from '../engine/types';

const up = (n: number): number => Math.ceil((n * 4) / 3);
/** A number that upgrades by a third. */
const U = (n: number): N => (n === 0 ? 0 : [n, up(n)]);
/** The same number as printed text: "{5|7}". */
const T = (n: number): string => `{${n}|${up(n)}}`;

const dmg = (n: number, o: Partial<Extract<Effect, { k: 'dmg' }>> = {}): Effect => ({ k: 'dmg', n: U(n), ...o });
const calm = (n: number, o: Partial<Extract<Effect, { k: 'calm' }>> = {}): Effect => ({ k: 'calm', n: U(n), ...o });
const draw = (n: number): Effect => ({ k: 'draw', n });
const st = (s: Status, n: number): Effect => ({ k: 'status', s, n });
const ev = (tag: Tag, bonus: number): Effect => ({ k: 'evidence', tag, bonus: U(bonus) });
const owe = (n: N, o: Partial<Extract<Effect, { k: 'owe' }>> = {}): Effect => ({ k: 'owe', n, ...o });
const call = (n: number, o: Partial<Extract<Effect, { k: 'callIn' }>> = {}): Effect => ({ k: 'callIn', n: U(n), ...o });
const tow = (n: number): Effect => ({ k: 'undertow', n });
const at = (c: Counter, n: number) => ({ atLeast: [c, n] as [Counter, number] });
const below = (c: Counter, n: number) => ({ below: [c, n] as [Counter, number] });
const iff = (cond: Extract<Effect, { k: 'if' }>['cond'], then: Effect[], otherwise?: Effect[]): Effect => ({ k: 'if', cond, then, ...(otherwise ? { else: otherwise } : {}) });
const per = (c: Counter, n: N, every?: number, cap?: number) => ({ per: { c, n, ...(every ? { every } : {}), ...(cap ? { cap } : {}) } });
const flag = (f: Extract<Effect, { k: 'flag' }>['flag'], n?: N): Effect => ({ k: 'flag', flag: f, ...(n === undefined ? {} : { n }) });

const habit = (on: Extract<Effect, { k: 'habit' }>['on'], fx: Effect[]): Effect => ({ k: 'habit', on, fx });

type Print = 'S' | 'T' | 'G' | 'L' | 'start';
interface R {
  name: string; print: Print; cost: N | 'X'; type: CardType; fx: Effect[]; text: string;
  tag?: Tag; kw?: Keywords; costLess?: CardDef['costLess']; side?: Side; only?: FightKind;
  /** A Blackmail card: Undertow it adds (3 unless the card says). */
  bm?: number; entry?: boolean; pick?: CardDef['pick']; needSightings?: number;
}

const PAPER: Record<Print, Paper> = { S: 'newsprint', T: 'casefile', G: 'photo', L: 'silver', start: 'starter' };
const PRINT: Record<Print, NonNullable<CardDef['print']>> = { S: 'sepia', T: 'tinted', G: 'gilt', L: 'lace', start: 'start' };
export const noraId = (name: string): string => 'n-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

/** Where a card works, from its type: Strike only in street fights, Pressure and Evidence only across the table. */
function sideOf(r: R): Side {
  if (r.side) return r.side;
  if (r.only) return r.only;
  if (r.type === 'strike') return 'street';
  if (r.type === 'pressure' || r.type === 'evidence') return 'interrogation';
  return 'both';
}

function card(family: Family, r: R): CardDef {
  return {
    id: noraId(r.name), name: r.name, side: sideOf(r), type: r.type, paper: PAPER[r.print], family, cost: r.cost,
    fx: r.fx, text: r.text, hero: 'nora', print: PRINT[r.print],
    ...(r.tag ? { tag: r.tag } : {}),
    ...(r.kw || r.entry ? { kw: { ...(r.kw ?? {}), ...(r.entry ? { entry: true } : {}) } } : {}),
    ...(r.costLess ? { costLess: r.costLess } : {}),
    ...(r.bm !== undefined ? { blackmail: r.bm } : {}),
    ...(r.only ? { only: r.only } : {}),
    ...(r.pick ? { pick: r.pick } : {}),
    ...(r.needSightings ? { needSightings: r.needSightings } : {}),
    ...(r.print === 'start' ? { canUpgrade: true } : {}),
  };
}
const fam = (family: Family, rows: R[]) => rows.map((r) => card(family, r));
const SP: CardType = 'strike/pressure';

// ---------- starting deck (12) ----------
const START = fam('plain', [
  { name: 'Prayer card', print: 'start', cost: 1, type: SP, fx: [dmg(5)], text: `${T(5)} damage` },
  { name: 'Make a note', print: 'start', cost: 1, type: 'calm', entry: true, fx: [owe(2), calm(3)], text: `2 Owed. Prevent ${T(3)} minutes` },
  { name: 'Keep your peace', print: 'start', cost: 1, type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` },
  { name: "Dewey's dirt", print: 'start', cost: 1, type: SP, bm: 3, fx: [call(4)], text: `Blackmail: call in ${T(4)} per Owed mark` },
  { name: 'Funeral notice', print: 'start', cost: 1, type: 'evidence', tag: 'means', fx: [ev('means', 8), dmg(4)], text: `${T(4)} damage. If the shown move is a Means lie, cancel it and deal +${T(8)}` },
]);

// ---------- Entries (18) ----------
const ENTRIES = fam('entries', [
  { name: 'Write it down', print: 'S', cost: 1, type: SP, entry: true, fx: [dmg(3), owe(1)], text: `${T(3)} damage. 1 Owed` },
  { name: 'Small favour', print: 'S', cost: 1, type: 'calm', entry: true, fx: [calm(5), owe(1)], text: `Prevent ${T(5)} minutes. 1 Owed` },
  { name: 'Running tab', print: 'S', cost: 0, type: 'calm', entry: true, fx: [iff(at('owed', 3), [draw(1)]), owe(1)], text: '1 Owed. If they already owe 3 or more, draw 1' },
  { name: 'IOU', print: 'S', cost: 1, type: 'calm', entry: true, fx: [owe(2), calm(2)], text: `2 Owed. Prevent ${T(2)} minutes` },
  { name: 'Double entry', print: 'S', cost: 1, type: 'calm', entry: true, fx: [owe(1), flag('doubleEntry')], text: '1 Owed. Your next Entry this turn puts 1 more' },
  { name: 'Note in the margin', print: 'S', cost: 1, type: 'pressure', entry: true, fx: [dmg(5), owe(1)], text: `${T(5)} damage. 1 Owed` },
  { name: 'Collection plate', print: 'S', cost: 1, type: 'strike', entry: true, fx: [dmg(5), owe(1)], text: `${T(5)} damage. 1 Owed` },
  { name: 'Compound interest', print: 'T', cost: 1, type: 'habit', fx: [flag('compound')], text: 'At the start of each turn, 1 Owed if they owe 2 or more' },
  { name: 'Back pay', print: 'T', cost: 2, type: 'calm', entry: true, fx: [owe(0, per('turnsPassed', 1, undefined, 5))], text: 'Owed equal to the turns gone by this fight (up to 5)' },
  { name: 'Cooked books', print: 'T', cost: 1, type: 'calm', entry: true, fx: [{ k: 'owedDouble', cap: 4 }], text: 'Double their Owed (up to +4)' },
  { name: 'Ledger line', print: 'T', cost: 1, type: 'calm', entry: true, fx: [calm(6), owe(2)], text: `Prevent ${T(6)} minutes. 2 Owed` },
  { name: 'Overdue', print: 'T', cost: 1, type: SP, fx: [dmg(0, per('owed', U(3)))], text: `${T(3)} damage per Owed mark. The marks stay` },
  { name: 'Standing order', print: 'T', cost: 1, type: 'habit', fx: [flag('firstOwes')], text: 'Your first card each turn puts 1 Owed' },
  { name: 'Witness to it', print: 'T', cost: 1, type: 'evidence', tag: 'any', entry: true, fx: [ev('any', 6), dmg(3), owe(2)], text: `${T(3)} damage and 2 Owed. Cancels a lie of any kind for +${T(6)}` },
  { name: 'Accounts receivable', print: 'G', cost: 1, type: 'habit', fx: [flag('owedFloor')], text: "A big hit can't take their Owed below 2" },
  { name: 'The whole column', print: 'G', cost: 2, type: 'calm', entry: true, fx: [owe(4), draw(1)], text: '4 Owed. Draw 1' },
  { name: 'Sins of the fathers', print: 'L', cost: 3, type: 'habit', fx: [flag('owedDouble')], text: 'Owed marks count double when called in' },
]);

// ---------- Calling in (16) ----------
const CALLING = fam('callin', [
  { name: 'Call it in', print: 'S', cost: 1, type: SP, bm: 3, fx: [call(3)], text: `Blackmail: call in ${T(3)} per mark` },
  { name: 'Pay up', print: 'S', cost: 1, type: SP, bm: 3, fx: [call(2, { cash: 1 })], text: `Blackmail: call in ${T(2)} per mark. +$1 per mark` },
  { name: 'Name the price', print: 'S', cost: 0, type: SP, bm: 3, fx: [call(1), draw(1)], text: `Blackmail: call in ${T(1)} per mark. Draw 1` },
  { name: 'Pressure point', print: 'S', cost: 1, type: 'pressure', bm: 3, fx: [call(4), st('sweating', 1)], text: `Blackmail: call in ${T(4)} per mark. Sweating 1` },
  { name: 'Settle up', print: 'S', cost: 1, type: 'strike', bm: 3, fx: [iff(at('owed', 3), [st('dazed', 1)]), call(3)], text: `Blackmail: call in ${T(3)} per mark. Dazed 1 if they owe 3 or more` },
  { name: 'Envelope under the door', print: 'S', cost: 1, type: SP, bm: 3, fx: [calm(0, per('owed', 1)), call(2)], text: `Blackmail: prevent 1 minute per mark, then call in ${T(2)} per mark` },
  { name: 'Bad debt', print: 'T', cost: 2, type: SP, bm: 5, fx: [call(5)], text: `Blackmail: call in ${T(5)} per mark. Undertow +5` },
  { name: 'Friends in the church', print: 'T', cost: 1, type: SP, bm: 3, fx: [iff(at('owed', 4), [{ k: 'evidence', tag: 'any', bonus: 0 }]), call(3)], text: `Blackmail: call in ${T(3)} per mark. With 4 or more marks, cancel the shown lie first` },
  { name: 'Tell his wife', print: 'T', cost: 1, type: 'pressure', bm: 3, fx: [call(4), st('flustered', 2)], text: `Blackmail: call in ${T(4)} per mark. Flustered 2` },
  { name: 'Foreclose', print: 'T', cost: 2, type: SP, bm: 3, fx: [call(3, { all: true })], text: `Blackmail: call in ${T(3)} per mark on every opponent` },
  { name: 'Hold it over him', print: 'T', cost: 1, type: SP, bm: 3, kw: { fades: true }, fx: [call(2, { keep: 'all' })], text: `Blackmail: call in ${T(2)} per mark and keep every mark` },
  { name: 'What Dewey knew', print: 'T', cost: 1, type: SP, bm: 3, fx: [call(3, { plus: { c: 'sightings', n: 2 } })], text: `Blackmail: call in ${T(3)} per mark, +2 per Sighting` },
  { name: 'Squeeze', print: 'G', cost: 1, type: 'habit', fx: [flag('squeeze')], text: 'Calling in deals +1 per mark' },
  { name: 'Collector', print: 'G', cost: 2, type: 'habit', fx: [flag('collector')], text: 'Each time you call in, put 1 Owed back' },
  { name: 'Day of reckoning', print: 'L', cost: 4, type: SP, bm: 8, costLess: { c: 'owed', every: 2 }, fx: [call(6)], text: `Blackmail: call in ${T(6)} per mark. Costs 1 less per 2 marks. Undertow +8` },
]);

// ---------- Penance (14) ----------
const PENANCE = fam('penance', [
  { name: 'Hail Mary', print: 'S', cost: 1, type: 'calm', fx: [calm(5), tow(-2)], text: `Prevent ${T(5)} minutes. Undertow -2` },
  { name: 'Let it go', print: 'S', cost: 0, type: 'calm', fx: [{ k: 'unowe', n: 'all', undertowPer: 1 }, draw(1)], text: 'Remove all their Owed: Undertow -1 per mark. Draw 1' },
  { name: 'Confession', print: 'S', cost: 1, type: 'calm', kw: { fades: true }, fx: [calm(4), tow(-3)], text: `Prevent ${T(4)} minutes. Undertow -3` },
  { name: 'Forgive the debt', print: 'S', cost: 1, type: 'pressure', fx: [dmg(4), { k: 'unowe', n: 1 }, tow(-3)], text: `${T(4)} damage. Remove 1 Owed. Undertow -3` },
  { name: 'Lenten', print: 'S', cost: 1, type: 'calm', fx: [iff(below('undertow', 30), [calm(8)], [calm(6)])], text: `Prevent ${T(6)} minutes, +2 if the Undertow is under 30` },
  { name: 'Act of contrition', print: 'T', cost: 1, type: 'calm', fx: [{ k: 'bringBack', n: 1 }, tow(-2)], text: 'Bring back 1 card from under. Undertow -2' },
  { name: 'Kneeler', print: 'T', cost: 1, type: 'habit', fx: [flag('kneeler')], text: 'At the start of each turn, if the Undertow is under 30, prevent 2 minutes' },
  { name: 'Alms', print: 'T', cost: 1, type: 'calm', fx: [{ k: 'cash', n: -3 }, tow(-5), draw(2)], text: 'Pay $3: Undertow -5. Draw 2' },
  { name: 'Spare him', print: 'T', cost: 2, type: 'pressure', fx: [dmg(10), { k: 'cleanBreak' }], text: `${T(10)} damage. If this breaks him, Undertow -5 and the break counts as clean` },
  { name: 'Still water', print: 'T', cost: 1, type: 'habit', fx: [flag('stillWater')], text: 'The bay takes a card only every other turn' },
  { name: 'Benediction', print: 'G', cost: 1, type: 'habit', fx: [flag('calmLowers')], text: 'Each Calm you play lowers the Undertow by 1' },
  { name: 'Grace', print: 'G', cost: 2, type: SP, fx: [dmg(30, per('undertow', -1))], text: `${T(30)} damage, minus the Undertow` },
  { name: 'Absolution', print: 'L', cost: 3, type: 'calm', kw: { burn: true }, fx: [tow(-15), { k: 'unwound' }], text: 'Undertow -15. Remove every Wound in your hand' },
]);

// ---------- Deep water (14) ----------
const DEEP = fam('deep', [
  { name: 'Cold water', print: 'S', cost: 1, type: 'calm', fx: [calm(4, per('under', 1))], text: `Prevent ${T(4)} minutes, +1 per card under` },
  { name: 'Going under', print: 'S', cost: 0, type: 'calm', pick: 'any', fx: [{ k: 'goUnder' }, draw(2)], text: 'Put a card from your hand under. Draw 2' },
  { name: 'Ballast', print: 'S', cost: 1, type: 'calm', kw: { hold: true }, fx: [calm(5)], text: `Prevent ${T(5)} minutes` },
  { name: 'Drag', print: 'S', cost: 1, type: 'pressure', fx: [dmg(5), iff(at('undertow', 60), [{ k: 'nextLieLess', n: 3 }])], text: `${T(5)} damage. With the Undertow at 60 or more, their next lie blocks 3 less` },
  { name: 'Salvage', print: 'T', cost: 1, type: 'calm', fx: [{ k: 'bringBack', n: 1 }, tow(2)], text: 'Bring back 1 card from under. Undertow +2' },
  { name: 'Low tide', print: 'T', cost: 1, type: 'habit', fx: [flag('lowTide')], text: 'Whenever the bay takes a card, prevent 3 minutes' },
  { name: 'Bottom feeder', print: 'T', cost: 1, type: 'habit', fx: [flag('bottomFeeder')], text: 'Whenever the bay takes a card, 1 Owed' },
  { name: 'Bay fog', print: 'T', cost: 1, type: 'calm', fx: [calm(8), tow(3)], text: `Prevent ${T(8)} minutes. Undertow +3` },
  { name: 'Fathoms', print: 'G', cost: 2, type: 'habit', fx: [{ k: 'edge', n: 0, per: { c: 'undertow', n: 1, every: 20 } }], text: '+1 Edge for every 20 Undertow' },
  { name: "Drowned man's luck", print: 'G', cost: 1, type: 'habit', fx: [flag('drownedLuck')], text: 'Whenever the bay takes a card, draw 1' },
  { name: 'Full fathom five', print: 'L', cost: 4, type: SP, costLess: { c: 'under', every: 1 }, fx: [dmg(0, per('undertow', 1))], text: 'Damage equal to the Undertow. Costs 1 less per card under' },
]);

// ---------- The search (10) ----------
const SEARCH = fam('search', [
  { name: 'Wet footprints', print: 'S', cost: 1, type: SP, fx: [dmg(3, per('sightings', 1))], text: `${T(3)} damage, +1 per Sighting` },
  { name: 'Familiar coat', print: 'S', cost: 1, type: 'calm', fx: [calm(4, per('sightings', 1))], text: `Prevent ${T(4)} minutes, +1 per Sighting` },
  { name: 'His handwriting', print: 'S', cost: 1, type: 'pressure', entry: true, fx: [dmg(4), owe(0, per('sightings', 1, 2))], text: `${T(4)} damage. 1 Owed per 2 Sightings` },
  { name: 'Ferry stub', print: 'T', cost: 1, type: 'calm', fx: [{ k: 'draw', n: 0, per: { c: 'sightings', n: 1, every: 2 } }], text: 'Draw 1 per 2 Sightings' },
  { name: 'Asked after him', print: 'T', cost: 1, type: 'pressure', fx: [iff({ seenDewey: true }, [dmg(10)], [dmg(6)])], text: `${T(6)} damage, +4 against someone who has seen Dewey tonight` },
  { name: 'Same table', print: 'T', cost: 0, type: 'evidence', tag: 'any', needSightings: 3, fx: [ev('any', 6)], text: `Only with 3 or more Sightings. Cancels a lie of any kind for +${T(6)}` },
  { name: "Brother's habits", print: 'T', cost: 2, type: SP, fx: [dmg(8), iff(at('sightings', 3), [{ k: 'peek', n: 2 }])], text: `${T(8)} damage. With 3 or more Sightings, see their next 2 moves` },
  { name: 'Close behind', print: 'G', cost: 1, type: 'habit', fx: [owe(0, { all: true, ...per('sightings', 1, 2) })], text: 'Every opponent: 1 Owed per 2 Sightings' },
  { name: 'Warm cup', print: 'G', cost: 2, type: SP, fx: [dmg(0, per('sightings', U(3)))], text: `${T(3)} damage per Sighting` },
  { name: 'Only he calls me Nora', print: 'L', cost: 5, type: SP, costLess: { c: 'sightings', every: 1 }, fx: [dmg(40)], text: `${T(40)} damage. Costs 1 less per Sighting` },
]);

// ---------- Plain (8) ----------
const PLAIN = fam('plain', [
  { name: 'Shawl', print: 'S', cost: 1, type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` },
  { name: 'The ledger', print: 'S', cost: 1, type: 'evidence', tag: 'none', fx: [ev('none', 0), dmg(3), draw(1)], text: `${T(3)} damage. Draw 1` },
  { name: 'Cup of tea', print: 'T', cost: 1, type: 'calm', fx: [calm(5), { k: 'nerveNext', n: 1 }], text: `Prevent ${T(5)} minutes. +1 Nerve next turn` },
  { name: 'Church bulletin', print: 'T', cost: 1, type: 'calm', fx: [{ k: 'peek', n: 2 }, draw(1)], text: "See their next 2 moves. Draw 1" },
  { name: 'Night bus', print: 'T', cost: 1, type: 'calm', side: 'street', fx: [calm(8)], text: `Prevent ${T(8)} minutes (street only)` },
]);

/** Nora's 80 reward cards. */
// ---------- Combo cards (Dec 11, 2026): let the debt grow, then call all of it in ----------
const NORA_COMBO = [
  ...fam('entries', [
    { name: 'Interest on interest', print: 'G', cost: [1, 0], type: 'habit', fx: [flag('interest', [12, 18])], text: 'At the start of each turn, the Owed on each opponent doubles (up to +{12|18})' },
    { name: 'Keep the receipt', print: 'T', cost: [1, 0], type: 'calm', kw: { returns: true }, fx: [{ k: 'returnLast', only: 'blackmail' }, owe(2)], text: 'Return the last Blackmail card you played to your hand. 2 Owed' },
  ]),
  ...fam('callin', [
    { name: 'Call in the whole debt', print: 'G', cost: 2, type: SP, bm: 3, fx: [call(10, { all: true })], text: `Blackmail: call in ${T(10)} per mark on every opponent` },
  ]),
];
// ---------- Slow debt (Dec 22, 2026): the marks do the work. Once they cover what someone has left, he folds ----------
const DEBT = [
  ...fam('entries', [
    { name: 'Pass the plate', print: 'S', cost: 0, type: 'calm', entry: true, fx: [owe(1), { k: 'copySelf' }], text: '1 Owed. Put a copy of this card in your discard pile' },
    { name: 'Final notice', print: 'T', cost: 'X', type: 'calm', entry: true, fx: [owe([2, 3], { times: 'X' })], text: '{2|3} Owed for every Nerve you spend' },
    { name: 'Wages of sin', print: 'T', cost: [1, 0], type: 'habit', fx: [habit('hurt', [owe(2)])], text: 'Whenever someone costs you minutes, he owes 2' },
    { name: 'Next of kin', print: 'T', cost: 1, type: 'habit', fx: [flag('nextOfKin'), owe([0, 2])], text: 'When someone goes down, half of what he owed moves to the next one{|. 2 Owed now}' },
    { name: 'Word gets round', print: 'S', cost: 1, type: 'calm', entry: true, fx: [owe([2, 3], { all: true })], text: 'Every opponent: {2|3} Owed' },
    { name: 'Judgement', print: 'L', cost: [3, 2], type: 'habit', fx: [flag('judgement')], text: 'Every Owed mark counts for 1 more against what they have left' },
  ]),
  ...fam('plain', [
    { name: 'Hand in his pocket', print: 'S', cost: 1, type: 'calm', fx: [calm(4, per('owed', 1))], text: `Prevent ${T(4)} minutes, +1 per Owed mark on them` },
    { name: 'Black veil', print: 'G', cost: 1, type: 'habit', fx: [flag('veil', [2, 3])], text: 'Whenever you put Owed on someone, prevent {2|3} minutes' },
    { name: 'Frozen account', print: 'T', cost: 2, type: 'calm', fx: [{ k: 'freeze', n: 2 }, calm(6), st('winded', 1)], text: `Prevent ${T(6)} minutes. Nobody can wipe their marks for 2 turns. Winded 1` },
  ]),
];
// Cards she no longer finds (Dec 22). Old saves may still hold one, so the rules keep them.
const RETIRED: readonly CardDef[] = [
  ...fam('entries', [
    { name: 'Carbon receipt', print: 'S', cost: 1, type: SP, entry: true, fx: [dmg(4), owe(1, { ifShown: ['swing', 'grab'] })], text: `${T(4)} damage. 1 Owed if their shown move is an attack` },
  ]),
  ...fam('callin', [
    { name: 'Quiet word', print: 'S', cost: 1, type: SP, bm: 3, fx: [call(2, { keep: 1 })], text: `Blackmail: call in ${T(2)} per mark. Keep 1 mark` },
  ]),
  ...fam('penance', [
    { name: 'Clean hands', print: 'S', cost: 1, type: SP, fx: [iff(at('blackmailFight', 1), [dmg(3)], [dmg(6)])], text: `${T(6)} damage, or ${T(3)} if you've played Blackmail this fight` },
  ]),
  ...fam('deep', [
    { name: 'Riptide', print: 'S', cost: 1, type: SP, fx: [dmg(4, per('under', 1))], text: `${T(4)} damage, +1 per card under` },
    { name: 'Sink or swim', print: 'S', cost: 1, type: SP, fx: [iff(at('undertow', 30), [dmg(7)], [dmg(4)])], text: `${T(7)} damage if the Undertow is 30 or more, else ${T(4)}` },
    { name: 'Dead weight', print: 'T', cost: 2, type: SP, fx: [dmg(0, per('under', U(3)))], text: `${T(3)} damage per card under` },
  ]),
  ...fam('plain', [
    { name: 'Umbrella', print: 'S', cost: 1, type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` },
    { name: 'Stern look', print: 'S', cost: 1, type: 'pressure', fx: [dmg(7)], text: `${T(7)} damage` },
    { name: 'Handbag swing', print: 'T', cost: 1, type: 'strike', fx: [dmg(7), st('dazed', 1)], text: `${T(7)} damage. Dazed 1` },
  ]),
];
export const NORA_REWARDS: readonly CardDef[] = [...ENTRIES, ...CALLING, ...PENANCE, ...DEEP, ...SEARCH, ...PLAIN, ...NORA_COMBO, ...DEBT];
export const NORA_ALL: readonly CardDef[] = [...START, ...NORA_REWARDS, ...RETIRED];

/** Nora's 12-card starting deck. */
export const NORA_STARTING_DECK: readonly string[] = [
  ...Array(3).fill(noraId('Prayer card')), noraId('Pass the plate'), ...Array(3).fill(noraId('Make a note')),
  ...Array(3).fill(noraId('Keep your peace')), noraId("Dewey's dirt"), noraId('Funeral notice'),
];
