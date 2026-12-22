// Ray Doyle's cards, as data (Card pool - Ray Doyle.md, December 10, 2026; every number a DRAFT).
//
// Every card has two sides, each its own CardDef: the badge side (typed, the front) keeps the card's
// id and is what the deck holds; the street side (pencil, the back) is `<id>.s`. The player picks a
// side when playing it. Keywords like Hold, Fades and Burn belong to the whole card (both sides).
// Upgrades raise the main numbers by about a third, rounded up, on both sides together.
//
// Stock (rarity) rides on Kessler's paper tiers so the reward odds and prices stay the same:
// white = newsprint, ruled buff = casefile, manila = photo, red-edged = silver.

import type { CardDef, CardType, Counter, Effect, Family, Keywords, N, Paper, Side, Status, Tag } from '../engine/types';

const up = (n: number): number => Math.ceil((n * 4) / 3);
/** A number that upgrades by a third. */
const U = (n: number): N => (n === 0 ? 0 : [n, up(n)]);
/** The same number as printed text: "{5|7}". */
const T = (n: number): string => `{${n}|${up(n)}}`;

const dmg = (n: number, o: Partial<Extract<Effect, { k: 'dmg' }>> = {}): Effect => ({ k: 'dmg', n: U(n), ...o });
const calm = (n: number): Effect => ({ k: 'calm', n: U(n) });
const draw = (n: number): Effect => ({ k: 'draw', n });
const st = (s: Status, n: number): Effect => ({ k: 'status', s, n });
const ev = (tag: Tag, bonus: number): Effect => ({ k: 'evidence', tag, bonus: U(bonus) });
const chain = (n: number): Effect => ({ k: 'chain', n });
const at = (c: Counter, n: number) => ({ atLeast: [c, n] as [Counter, number] });
const iff = (cond: Extract<Effect, { k: 'if' }>['cond'], then: Effect[], otherwise?: Effect[]): Effect => ({ k: 'if', cond, then, ...(otherwise ? { else: otherwise } : {}) });
const per = (c: Counter, n: N, every?: number, cap?: number) => ({ per: { c, n, ...(every ? { every } : {}), ...(cap ? { cap } : {}) } });
const habit = (on: Extract<Effect, { k: 'habit' }>['on'], fx: Effect[]): Effect => ({ k: 'habit', on, fx });
const flag = (f: Extract<Effect, { k: 'flag' }>['flag'], n?: N): Effect => ({ k: 'flag', flag: f, ...(n === undefined ? {} : { n }) });

/** One side: its type, where it works, what it does and its printed text. */
interface S { type: CardType; fx: Effect[]; text: string; side?: Side; tag?: Tag; noWord?: boolean; blank?: boolean; needTrail?: number; anySide?: boolean }
interface R {
  name: string; stock: 'W' | 'B' | 'M' | 'R' | 'start'; cost: N; b: S; s: S; kw?: Keywords;
  costLess?: CardDef['costLess']; turnedFree?: boolean; turnedTwice?: boolean;
}

/** Where a side works, from its type: Strike only in street fights, Pressure and Evidence only across the table. */
function sideOf(x: S): Side {
  if (x.side) return x.side;
  if (x.type === 'strike') return 'street';
  if (x.type === 'pressure' || x.type === 'evidence') return 'interrogation';
  return 'both';
}

const PAPER: Record<R['stock'], Paper> = { W: 'newsprint', B: 'casefile', M: 'photo', R: 'silver', start: 'starter' };
const STOCK: Record<R['stock'], NonNullable<CardDef['stock']>> = { W: 'white', B: 'buff', M: 'manila', R: 'red', start: 'white' };
export const rayId = (name: string): string => 'r-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');

function two(family: Family, r: R): CardDef[] {
  const id = rayId(r.name);
  const base = {
    name: r.name, paper: PAPER[r.stock], family, cost: r.cost, hero: 'ray' as const, stock: STOCK[r.stock],
    ...(r.kw ? { kw: r.kw } : {}), ...(r.costLess ? { costLess: r.costLess } : {}),
    ...(r.turnedFree ? { turnedFree: true } : {}), ...(r.turnedTwice ? { turnedTwice: true } : {}),
    ...(r.stock === 'start' ? { canUpgrade: true } : {}),
  };
  const mk = (x: S, face: 'b' | 's'): CardDef => ({
    ...base, id: face === 'b' ? id : `${id}.s`, face, twin: face === 'b' ? `${id}.s` : id,
    side: sideOf(x), type: x.type, fx: x.fx, text: x.text,
    ...(x.tag ? { tag: x.tag } : {}), ...(x.noWord ? { noWord: true } : {}), ...(x.blank ? { blank: true } : {}), ...(x.anySide ? { anySide: true } : {}), ...(x.needTrail ? { needTrail: x.needTrail } : {}),
  });
  return [mk(r.b, 'b'), mk(r.s, 's')];
}
const fam = (family: Family, rows: R[]) => rows.flatMap((r) => two(family, r));

const TO: Keywords = { turnover: true };

// ---------- starting deck (12) ----------
const START = fam('plain', [
  { name: 'Nightstick', stock: 'start', cost: 1, b: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` } },
  { name: 'Notebook and pencil', stock: 'start', cost: 1, b: { type: 'pressure', fx: [dmg(6)], text: `${T(6)} damage` }, s: { type: 'pressure', fx: [dmg(4), draw(1)], text: `${T(4)} damage. Draw 1` } },
  { name: 'Keep your head', stock: 'start', cost: 1, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'calm', fx: [calm(4), { k: 'chainKeep' }], text: `Prevent ${T(4)} minutes. Hits can't cut Chain this turn` } },
  { name: 'Case file', stock: 'start', cost: 1, b: { type: 'evidence', tag: 'opportunity', fx: [ev('opportunity', 8), dmg(4)], text: `${T(4)} damage. If the shown move is an Opportunity lie, cancel it and deal +${T(8)}` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'Second look', stock: 'start', cost: 1, kw: TO, b: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'Off duty', stock: 'start', cost: 0, b: { type: 'calm', fx: [calm(3), draw(1)], text: `Prevent ${T(3)} minutes. Draw 1` }, s: { type: 'strike', fx: [dmg(4), chain(1)], text: `${T(4)} damage. Adds 1 extra Chain` } },
]);

// ---------- Held chains (18) ----------
const CHAINS = fam('chains', [
  { name: 'Keep it coming', stock: 'W', cost: 0, b: { type: 'calm', fx: [draw(1)], text: 'Draw 1' }, s: { type: 'strike', fx: [dmg(3), iff(at('chain', 3), [draw(1)])], text: `${T(3)} damage. If Chain is 3 or more, draw 1` } },
  { name: 'Bob and weave', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'calm', fx: [calm(4), chain(1)], text: `Prevent ${T(4)} minutes. +1 Chain` } },
  { name: 'Stick and move', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` }, s: { type: 'strike', fx: [dmg(5), { k: 'calm', n: 2 }], text: `${T(5)} damage. Prevent 2 minutes` } },
  { name: 'Counterpunch', stock: 'B', cost: 1, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'preventedTurn', n: 1 }, per2: { c: 'chain', n: 1 } }], text: 'Damage equal to the minutes prevented this turn, plus Chain' } },
  { name: 'Roadwork', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('turnStart', [{ k: 'calm', n: 0, per: { c: 'chain', n: 1, every: 2 } }])], text: 'At the start of each turn, prevent 1 minute per 2 Chain' }, s: { type: 'habit', fx: [flag('idleKeep')], text: 'A hit takes only 1 Chain off you, not half' } },
  { name: 'Late round', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(10)], text: `${T(10)} damage` }, s: { type: 'strike', fx: [dmg(8, per('chain', 2))], text: `${T(8)} damage, +2 per Chain` } },
  { name: 'Three piece', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage` }, s: { type: 'strike', fx: [iff(at('chain', 3), [dmg(3, { times: 3 })], [dmg(3)])], text: `${T(3)} damage, three times if Chain is 3 or more` } },
  { name: 'Cutman', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('chainBreak', [{ k: 'calm', n: 4 }])], text: 'Whenever a hit cuts Chain, prevent 4 minutes' }, s: { type: 'habit', fx: [habit('chain5', [{ k: 'edge', n: 1 }])], text: 'Whenever Chain reaches 5, gain 1 Edge' } },
  { name: 'Saved by the bell', stock: 'B', cost: 1, kw: { burn: true }, b: { type: 'calm', fx: [calm(10)], text: `Prevent ${T(10)} minutes` }, s: { type: 'calm', fx: [{ k: 'chainRestore' }], text: 'Chain goes back to what it was before it was last cut' } },
  { name: 'Grind it out', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(8), st('sweating', 1)], text: `${T(8)} damage. Sweating 1` }, s: { type: 'strike', fx: [{ k: 'chain', n: 0, per: { c: 'enemies', n: 1 } }, dmg(6, { all: true })], text: `${T(6)} damage to every enemy. +1 Chain per enemy hit` } },
  { name: 'Title fight', stock: 'M', cost: 1, b: { type: 'habit', fx: [flag('chainOnBadge')], text: 'The first badge side each turn adds 1 Chain' }, s: { type: 'habit', fx: [flag('chainPer1')], text: 'Your hits deal +1 per Chain instead of per 3 Chain' } },
  { name: 'Twelve rounds', stock: 'M', cost: 3, b: { type: 'pressure', fx: [dmg(14)], text: `${T(14)} damage` }, s: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'chain', n: 2 }, times: 2 }, { k: 'chainKeep' }], text: "2 damage per Chain, twice. Hits can't cut Chain this turn" } },
  { name: 'Knockout', stock: 'R', cost: 5, costLess: { c: 'chain', every: 2 }, b: { type: 'pressure', fx: [dmg(30)], text: `${T(30)} damage. Costs 1 less per 2 Chain` }, s: { type: 'strike', fx: [dmg(40)], text: `${T(40)} damage. Costs 1 less per 2 Chain` } },
]);

// ---------- By the book (16) ----------
const BOOK = fam('book', [
  { name: 'Read him his rights', stock: 'W', cost: 1, b: { type: 'pressure', noWord: true, fx: [dmg(6)], text: `${T(6)} damage. Doesn't add Word` }, s: { type: 'calm', fx: [calm(4)], text: `Prevent ${T(4)} minutes` } },
  { name: 'Proper channels', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(6), iff(at('badgeTurn', 1), [{ k: 'calm', n: 2 }])], text: `Prevent ${T(6)} minutes, +2 if you've played a badge side this turn` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'Procedure', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(3, per('badgeFight', 2, undefined, 10))], text: `${T(3)} damage, +2 per badge side played this fight (up to +10)` }, s: { type: 'strike', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'Witness statement', stock: 'W', cost: 1, b: { type: 'evidence', tag: 'motive', fx: [ev('motive', 8), dmg(4)], text: `${T(4)} damage. If the shown move is a Motive lie, cancel it and deal +${T(8)}` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'Duty roster', stock: 'W', cost: 0, kw: { fades: true }, b: { type: 'calm', fx: [draw(2)], text: 'Draw 2' }, s: { type: 'strike', fx: [dmg(3)], text: `${T(3)} damage` } },
  { name: 'Desk sergeant', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(5), draw(1)], text: `Prevent ${T(5)} minutes. Draw 1` }, s: { type: 'calm', side: 'street', fx: [calm(7)], text: `Prevent ${T(7)} minutes (street only)` } },
  { name: 'Sworn affidavit', stock: 'B', cost: 2, b: { type: 'evidence', tag: 'any', fx: [ev('any', 10), dmg(6)], text: `${T(6)} damage. Cancels a lie of any kind for +${T(10)}` }, s: { type: 'pressure', fx: [dmg(6)], text: `${T(6)} damage (no clam up)` } },
  { name: 'Precinct pull', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(7), iff({ clammed: true }, [dmg(5)])], text: `${T(7)} damage; +5 if the suspect has clammed up this fight` }, s: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` } },
  { name: 'By the numbers', stock: 'B', cost: 1, b: { type: 'habit', fx: [flag('thirdBadgeFree')], text: 'Every third badge side you play costs 0' }, s: { type: 'strike', fx: [dmg(7)], text: `${T(7)} damage` } },
  { name: 'Lineup', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(6), { k: 'nextLieLess', n: 4 }], text: `${T(6)} damage. The suspect's next lie blocks 4 less` }, s: { type: 'strike', fx: [dmg(6, { all: true, upTo: 2 })], text: `${T(6)} damage to two enemies` } },
  { name: 'Search warrant', stock: 'B', cost: 1, b: { type: 'evidence', tag: 'means', fx: [ev('means', 8), dmg(4), draw(1)], text: `${T(4)} damage. If the shown move is a Means lie, cancel it and deal +${T(8)}. Draw 1` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'In triplicate', stock: 'B', cost: 1, b: { type: 'pressure', fx: [iff(at('badgeFight', 3), [dmg(3, { times: 3 })], [dmg(3)])], text: `${T(3)} damage, three times if you've played 3 or more badge sides this fight` }, s: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` } },
  { name: 'Cold case file', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(8, per('liesCaught', 4))], text: `${T(8)} damage, +4 per lie caught this fight` }, s: { type: 'strike', fx: [dmg(8)], text: `${T(8)} damage` } },
  { name: 'Clean record', stock: 'M', cost: 1, b: { type: 'habit', fx: [flag('cleanRecord')], text: 'Badge sides add no Word this fight' }, s: { type: 'habit', fx: [{ k: 'edge', n: 1 }], text: '+1 Edge' } },
  { name: 'Department seal', stock: 'M', cost: 2, kw: { burn: true }, b: { type: 'evidence', tag: 'any', fx: [ev('any', 0)], text: 'Cancel any shown lie' }, s: { type: 'strike', fx: [dmg(10)], text: `${T(10)} damage` } },
  { name: 'The full report', stock: 'R', cost: 4, b: { type: 'pressure', fx: [{ k: 'dmg', n: 0, per: { c: 'badgeFight', n: [6, 8] } }], text: '{6|8} damage per badge side played this fight' }, s: { type: 'strike', fx: [dmg(20)], text: `${T(20)} damage` } },
]);

// ---------- Off the books (16) ----------
const SP = 'strike/pressure' as const;
const OFFBOOK = fam('offbook', [
  { name: 'Back alley', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` }, s: { type: SP, fx: [dmg(6)], text: `${T(6)} damage` } },
  { name: 'Word on the street', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: 'pressure', fx: [dmg(4), draw(1)], text: `${T(4)} damage. Draw 1` } },
  { name: 'Rough it', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(4)], text: `Prevent ${T(4)} minutes` }, s: { type: 'strike', fx: [dmg(3, per('streetTurn', 2))], text: `${T(3)} damage, +2 per street side played this turn` } },
  { name: 'Collar grab', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: SP, fx: [dmg(5), iff({ kind: 'street' }, [st('dazed', 1)], [st('sweating', 1)])], text: `${T(5)} damage. Dazed 1 (street) or Sweating 1 (table)` } },
  { name: 'Off the clock', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` }, s: { type: 'calm', fx: [calm(3), { k: 'discountNext', n: 1 }], text: `Prevent ${T(3)} minutes. Your next card this turn costs 1 less` } },
  { name: 'Friend at the bar', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage` }, s: { type: 'pressure', fx: [dmg(3, per('streetFight', 1, undefined, 8))], text: `${T(3)} damage, +1 per street side played this fight (up to +8)` } },
  { name: 'Snitch', stock: 'B', cost: 1, b: { type: 'evidence', tag: 'opportunity', fx: [ev('opportunity', 8), dmg(4)], text: `${T(4)} damage. If the shown move is an Opportunity lie, cancel it and deal +${T(8)}` }, s: { type: 'pressure', fx: [dmg(6), { k: 'peek', n: 2 }], text: `${T(6)} damage. See the suspect's next 2 moves` } },
  { name: 'Dark corner', stock: 'B', cost: 2, b: { type: 'calm', fx: [calm(8)], text: `Prevent ${T(8)} minutes` }, s: { type: 'strike', fx: [dmg(10), st('winded', 1)], text: `${T(10)} damage. Winded 1` } },
  { name: 'Leaning', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(6)], text: `${T(6)} damage` }, s: { type: 'pressure', fx: [dmg(8), st('sweating', 2)], text: `${T(8)} damage. Sweating 2` } },
  { name: 'Unofficial', stock: 'B', cost: 1, b: { type: 'habit', fx: [{ k: 'cool', n: 1 }], text: '+1 Cool' }, s: { type: 'habit', fx: [habit('street', [{ k: 'calm', n: 1 }])], text: 'Each street side you play prevents 1 minute' } },
  { name: 'Wrong side of town', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(8)], text: `${T(8)} damage` }, s: { type: 'strike', fx: [iff(at('streetTurn', 3), [dmg(5, { all: true, times: 2 })], [dmg(5, { all: true })])], text: `${T(5)} damage to every enemy, twice if you've played 3 or more street sides this turn` } },
  { name: 'Pocket the note', stock: 'B', cost: 1, b: { type: 'calm', fx: [draw(2)], text: 'Draw 2' }, s: { type: 'pressure', fx: [dmg(4), { k: 'word', n: -1 }], text: `${T(4)} damage. Word goes down by 1` } },
  { name: 'Street smarts', stock: 'M', cost: 1, b: { type: 'habit', fx: [iff({ kind: 'interrogation' }, [{ k: 'edge', n: 1 }])], text: '+1 Edge in interrogations' }, s: { type: 'habit', fx: [flag('streetPlus', 2)], text: 'Street sides deal +2' } },
  { name: 'Gone native', stock: 'M', cost: 2, b: { type: 'pressure', fx: [dmg(10)], text: `${T(10)} damage` }, s: { type: SP, fx: [{ k: 'dmg', n: 0, per: { c: 'streetFight', n: [4, 5] } }], text: '{4|5} damage per street side played this fight' } },
  { name: 'The whole street knows', stock: 'R', cost: 4, b: { type: 'pressure', fx: [dmg(25)], text: `${T(25)} damage` }, s: { type: SP, fx: [{ k: 'wordZero' }, dmg(20)], text: `Word drops to 0. ${T(20)} damage` } },
]);

// ---------- Turnover (14) ----------
const TURN = fam('turnover', [
  { name: 'Good cop bad cop', stock: 'W', cost: 1, kw: TO, b: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: 'pressure', fx: [dmg(7)], text: `${T(7)} damage` } },
  { name: 'Feint', stock: 'W', cost: 1, kw: TO, b: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` }, s: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` } },
  { name: 'Second thought', stock: 'W', cost: 0, kw: TO, b: { type: 'calm', fx: [draw(1)], text: 'Draw 1' }, s: { type: 'strike', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'Double check', stock: 'W', cost: 1, kw: TO, b: { type: 'evidence', tag: 'none', fx: [dmg(4), draw(1)], text: `${T(4)} damage. Draw 1` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'Change of heart', stock: 'W', cost: 1, kw: TO, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` } },
  { name: 'Flip side', stock: 'W', cost: 1, kw: TO, turnedFree: true, b: { type: 'pressure', fx: [dmg(6)], text: `${T(6)} damage. Turned over, it costs 0` }, s: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage. Turned over, it costs 0` } },
  { name: 'Switch hitter', stock: 'B', cost: 1, kw: TO, b: { type: 'pressure', fx: [dmg(5), iff({ turned: true }, [dmg(3)])], text: `${T(5)} damage, +3 if turned over` }, s: { type: 'strike', fx: [dmg(5), iff({ turned: true }, [dmg(3)])], text: `${T(5)} damage, +3 if turned over` } },
  { name: 'Both ends', stock: 'B', cost: 2, kw: TO, b: { type: 'pressure', fx: [dmg(9)], text: `${T(9)} damage` }, s: { type: 'strike', fx: [dmg(9)], text: `${T(9)} damage` } },
  { name: 'Revolving door', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('turnover', [draw(1)])], text: 'Whenever a card turns over, draw 1' }, s: { type: 'habit', fx: [habit('turnover', [chain(1)])], text: 'Whenever a card turns over, +1 Chain' } },
  { name: 'Two faced', stock: 'B', cost: 1, kw: TO, b: { type: 'pressure', fx: [dmg(4), st('flustered', 1)], text: `${T(4)} damage. Flustered 1` }, s: { type: 'strike', fx: [dmg(4), st('dazed', 1)], text: `${T(4)} damage. Dazed 1` } },
  { name: 'One way glass', stock: 'B', cost: 1, kw: TO, b: { type: 'pressure', fx: [dmg(6), { k: 'peek', n: 1 }], text: `${T(6)} damage. See the suspect's next move` }, s: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` } },
  { name: 'Shift change', stock: 'M', cost: 2, b: { type: 'calm', fx: [{ k: 'turnHand' }], text: 'Turn over every card in your hand' }, s: { type: 'calm', fx: [{ k: 'turnHand' }, draw(2)], text: 'Turn over every card in your hand. Draw 2' } },
  { name: 'Night and day', stock: 'M', cost: 1, b: { type: 'habit', fx: [flag('turnedBadgePlus', 3)], text: 'Turned-over badge sides deal +3' }, s: { type: 'habit', fx: [flag('turnedStreetPlus', 3)], text: 'Turned-over street sides deal +3' } },
  { name: 'Coin toss', stock: 'R', cost: 3, kw: TO, turnedTwice: true, b: { type: 'pressure', fx: [dmg(15)], text: `${T(15)} damage. Turned over, it plays twice` }, s: { type: 'strike', fx: [dmg(15)], text: `${T(15)} damage. Turned over, it plays twice` } },
]);

// ---------- The trail (10) ----------
const TRAIL = fam('trail', [
  { name: 'Footprints', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(3, per('trail', 1))], text: `${T(3)} damage, +1 per Trail` }, s: { type: 'strike', fx: [dmg(3, per('trail', 2))], text: `${T(3)} damage, +2 per Trail` } },
  { name: 'Fresh blood', stock: 'W', cost: 1, b: { type: 'calm', fx: [{ k: 'calm', n: U(4), per: { c: 'trail', n: 1 } }], text: `Prevent ${T(4)} minutes, +1 per Trail` }, s: { type: 'strike', fx: [dmg(5), iff({ kesslerHurt: true }, [dmg(4)])], text: `${T(5)} damage; +4 against an enemy Kessler already hurt tonight` } },
  { name: 'Shaken witness', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(5), iff({ kesslerHurt: true }, [dmg(5)])], text: `${T(5)} damage; +5 against a suspect Kessler broke tonight` }, s: { type: 'calm', fx: [calm(4)], text: `Prevent ${T(4)} minutes` } },
  { name: 'Retrace his steps', stock: 'B', cost: 1, b: { type: 'calm', fx: [{ k: 'draw', n: 0, per: { c: 'trail', n: 1, every: 2 } }], text: 'Draw 1 per 2 Trail' }, s: { type: 'strike', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'Same bartender', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(6, per('trail', 1))], text: `${T(6)} damage, +1 per Trail` }, s: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage (no clam up)` } },
  { name: 'Cigarette ash', stock: 'B', cost: 0, b: { type: 'evidence', tag: 'any', needTrail: 3, fx: [ev('any', 6)], text: `Only with Trail 3 or more: cancels a lie of any kind for +${T(6)}` }, s: { type: 'strike', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'His last stop', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(8), iff(at('trail', 4), [ev('any', 0)])], text: `${T(8)} damage; with Trail 4 or more, cancel the shown lie` }, s: { type: 'strike', fx: [dmg(10)], text: `${T(10)} damage` } },
  { name: 'Hot on his heels', stock: 'M', cost: 1, b: { type: 'habit', fx: [flag('trailPlus', 1)], text: 'Trail counts +1 for every card' }, s: { type: 'habit', fx: [{ k: 'chain', n: 0, per: { c: 'trail', n: 1, every: 2 } }], text: '+1 Chain per 2 Trail' } },
  { name: 'One step behind', stock: 'M', cost: 2, b: { type: 'pressure', fx: [{ k: 'dmg', n: 0, per: { c: 'trail', n: [3, 4] } }], text: '{3|4} damage per Trail' }, s: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'trail', n: [3, 4] } }], text: '{3|4} damage per Trail' } },
  { name: 'Close enough to touch', stock: 'R', cost: 5, costLess: { c: 'trail', every: 2 }, b: { type: 'pressure', fx: [dmg(40)], text: `${T(40)} damage. Costs 1 less per 2 Trail` }, s: { type: 'strike', fx: [dmg(40)], text: `${T(40)} damage. Costs 1 less per 2 Trail` } },
]);

// ---------- Plain (6) ----------
const PLAIN = fam('plain', [
  { name: 'Notepad', stock: 'W', cost: 1, b: { type: 'evidence', tag: 'none', fx: [dmg(3), draw(1)], text: `${T(3)} damage. Draw 1` }, s: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` } },
  { name: 'Coffee and cigarettes', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(7)], text: `Prevent ${T(7)} minutes` }, s: { type: 'calm', fx: [calm(5), { k: 'nerveNext', n: 1 }], text: `Prevent ${T(5)} minutes. +1 Nerve next turn` } },
  { name: 'Raincoat', stock: 'B', cost: 1, kw: { hold: true }, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'calm', side: 'street', fx: [calm(8)], text: `Prevent ${T(8)} minutes (street only)` } },
  { name: 'Hunch', stock: 'B', cost: 1, b: { type: 'calm', fx: [{ k: 'peek', n: 2 }, draw(1)], text: "See the opponent's next 2 moves. Draw 1" }, s: { type: 'strike', fx: [dmg(5), draw(1)], text: `${T(5)} damage. Draw 1` } },
]);

// ---------- trail cards: what he keeps between loops (only in the face-to-face with Kessler) ----------
/** Kessler's five lies in the face-to-face (Script - Ray Doyle, section 5). */
export const KESSLER_LIES = {
  smoke: 'kf-smoke', knew: 'kf-knew', desk: 'kf-desk', water: 'kf-water', father: 'kf-father',
} as const;
const trailCard = (name: string, fx: Effect[], text: string): CardDef => ({
  id: rayId(name), name, side: 'interrogation', type: 'memory', paper: 'bone', family: 'trail', cost: 0, hero: 'ray', stock: 'trail',
  kw: { hold: true, burn: true }, fx, text, canUpgrade: false,
});
const TRAIL_CARDS: CardDef[] = [
  trailCard('Ten o\'clock', [{ k: 'dmg', n: 5 }], '5 damage'),
  trailCard('The lighter', [{ k: 'memory', lie: KESSLER_LIES.smoke, n: 6 }], 'Cancel "I don\'t smoke", or tear it down once told. 6 damage'),
  trailCard('The waterfront', [{ k: 'memory', lie: KESSLER_LIES.water, n: 4 }, { k: 'nextLieLess', n: 4 }], 'Cancel "I haven\'t been on the waterfront", or tear it down. 4 damage. His next lie blocks 4 less'),
  trailCard('Vivian\'s door', [{ k: 'memory', lie: KESSLER_LIES.knew, n: 6 }], 'Cancel "I never knew her", or tear it down once told. 6 damage'),
  trailCard('The studio', [{ k: 'dmg', n: 6 }], '6 damage'),
  trailCard('The chapel', [{ k: 'memory', lie: KESSLER_LIES.desk, n: 8 }], 'Cancel "I was at my desk at 3:15", or tear it down once told. 8 damage'),
  trailCard('Shaw\'s steps', [{ k: 'memory', lie: KESSLER_LIES.father, n: 8 }], 'Cancel "Your father had nothing to do with it", or tear it down. 8 damage'),
];
/** The trail cards in the order Ray can learn them, with what teaches each (Card pool - Ray Doyle.md). */
export const TRAIL_CARD_IDS = TRAIL_CARDS.map((c) => c.id);

// ---------- Combo cards (Dec 11, 2026): build a big Chain, then cash it in one swing ----------
const RAY_COMBO = [
  ...fam('chains', [
    { name: 'Ride along', stock: 'M', cost: [2, 1], b: { type: 'habit', fx: [habit('turnover', [chain(2)])], text: 'Whenever a card turns over, +2 Chain' }, s: { type: 'habit', fx: [habit('turnover', [chain(1), draw(1)])], text: 'Whenever a card turns over, +1 Chain and draw 1' } },
    { name: 'Book him', stock: 'M', cost: 2, b: { type: 'pressure', fx: [dmg(0, per('chain', U(9))), { k: 'chainSpend' }], text: `${T(9)} damage per Chain, then Chain drops to 0` }, s: { type: 'strike', fx: [dmg(0, per('chain', U(10))), { k: 'chainSpend' }], text: `${T(10)} damage per Chain, then Chain drops to 0` } },
  ]),
  ...fam('turnover', [
    { name: 'Back on the beat', stock: 'B', cost: 0, kw: { returns: true }, b: { type: 'calm', fx: [{ k: 'returnLast', flip: true }], text: 'Return the last card you played to your hand, other side up' }, s: { type: 'calm', fx: [{ k: 'returnLast', flip: true }, chain(1)], text: 'Return the last card you played to your hand, other side up. +1 Chain' } },
  ]),
];

// ---------- The two-step (Dec 22, 2026): badge, street, badge, street. Every change of sides builds Chain ----------
const TWO_STEP = [
  ...fam('chains', [
    { name: 'Protect and serve', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(5), iff({ switched: true }, [{ k: 'calm', n: 4 }])], text: `Prevent ${T(5)} minutes, +4 if your last card was a street side` }, s: { type: SP, fx: [iff({ switched: true }, [{ k: 'dmg', n: [10, 12] }], [dmg(6)])], text: `${T(6)} damage, and 4 more if your last card was a badge side` } },
    { name: 'Right behind you', stock: 'B', cost: 0, kw: { follows: true }, b: { type: 'calm', fx: [calm(3)], text: `Prevent ${T(3)} minutes. When you change sides, this comes back to your hand (once a turn)` }, s: { type: SP, fx: [dmg(4)], text: `${T(4)} damage. When you change sides, this comes back to your hand (once a turn)` } },
    { name: 'Long arm of the law', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(0, per('switchTurn', U(4)))], text: `${T(4)} damage for every time you changed sides this turn, this card too` }, s: { type: 'strike', fx: [dmg(0, per('switchTurn', U(4)))], text: `${T(4)} damage for every time you changed sides this turn, this card too` } },
    { name: 'Double shift', stock: 'M', cost: [2, 1], b: { type: 'habit', fx: [habit('switch1', [{ k: 'nerve', n: 1 }])], text: 'The first time you change sides each turn, +1 Nerve' }, s: { type: 'habit', fx: [habit('switch1', [draw(2)])], text: 'The first time you change sides each turn, draw 2' } },
    { name: 'Split knuckles', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('switch', [{ k: 'calm', n: U(2) }])], text: `Whenever you change sides, prevent ${T(2)} minutes` }, s: { type: 'habit', fx: [habit('switch', [{ k: 'dmg', n: U(2), all: true }])], text: `Whenever you change sides, ${T(2)} damage to everyone against you` } },
  ]),
  ...fam('turnover', [
    { name: 'Plain clothes', stock: 'W', cost: 0, b: { type: 'calm', anySide: true, fx: [draw(1)], text: 'Counts as whichever side you need. Draw 1' }, s: { type: 'calm', anySide: true, fx: [draw(1)], text: 'Counts as whichever side you need. Draw 1' } },
    { name: 'Night court', stock: 'R', cost: [3, 2], b: { type: 'calm', fx: [calm(6), { k: 'bothNext' }], text: `Prevent ${T(6)} minutes. The next card you play this turn plays both of its sides` }, s: { type: 'calm', fx: [chain(2), { k: 'bothNext' }], text: '+2 Chain. The next card you play this turn plays both of its sides' } },
    { name: 'Keep them guessing', stock: 'B', cost: [1, 0], b: { type: 'habit', fx: [habit('switch3', [iff({ kind: 'street' }, [st('winded', 1)], [st('flustered', 1)])])], text: 'The third time you change sides in a turn, they are Off balance for 1 turn' }, s: { type: 'habit', fx: [habit('switch3', [iff({ kind: 'street' }, [st('dazed', 1)], [st('sweating', 1)])])], text: 'The third time you change sides in a turn, they are Rattled for 1 turn' } },
  ]),
];
// Cards he no longer finds (Dec 22). Old saves may still hold one, so the rules keep them.
const RETIRED: readonly CardDef[] = [
  ...fam('chains', [
    { name: 'Hold the line', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` }, s: { type: 'strike', fx: [dmg(5), { k: 'chainKeep' }], text: `${T(5)} damage. If you're hit this turn, Chain doesn't break` } },
    { name: 'Short left', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage` }, s: { type: 'strike', fx: [dmg(4, per('chain', 1))], text: `${T(4)} damage, +1 per Chain` } },
    { name: 'Body work', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(4)], text: `Prevent ${T(4)} minutes` }, s: { type: 'strike', fx: [dmg(3, { times: 2 }), { k: 'extraStrike', n: 1 }], text: `${T(3)} damage twice. Counts as two Strikes` } },
    { name: 'Footwork', stock: 'W', cost: 1, b: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes` }, s: { type: 'strike', fx: [dmg(4), chain(1)], text: `${T(4)} damage. Adds 1 extra Chain` } },
    { name: 'Ring rust', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(6)], text: `${T(6)} damage` }, s: { type: 'strike', fx: [iff(at('chain', 1), [dmg(6)], [dmg(10)])], text: `${T(6)} damage, +4 if Chain is 0` } },
  ]),
  ...fam('offbook', [
    { name: 'No badge tonight', stock: 'W', cost: 0, kw: { fades: true }, b: { type: 'calm', blank: true, fx: [], text: '(crossed out)' }, s: { type: SP, fx: [dmg(5)], text: `${T(5)} damage` } },
  ]),
  ...fam('plain', [
    { name: 'Billy club', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: 'strike', fx: [dmg(7)], text: `${T(7)} damage` } },
    { name: 'Hard look', stock: 'W', cost: 1, b: { type: 'pressure', fx: [dmg(7)], text: `${T(7)} damage` }, s: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` } },
  ]),
];
const SIDES: readonly CardDef[] = [...CHAINS, ...BOOK, ...OFFBOOK, ...TURN, ...TRAIL, ...PLAIN, ...RAY_COMBO, ...TWO_STEP];
/** Ray's 80 reward cards (badge ids: the deck holds the badge side). */
export const RAY_REWARDS: readonly CardDef[] = SIDES.filter((d) => d.face === 'b');
export const RAY_ALL: readonly CardDef[] = [...START, ...SIDES, ...RETIRED, ...TRAIL_CARDS];

/** Ray's 12-card starting deck (badge ids). */
export const RAY_STARTING_DECK: readonly string[] = [
  ...Array(4).fill(rayId('Nightstick')), rayId('Notebook and pencil'), rayId('Notebook and pencil'),
  ...Array(3).fill(rayId('Keep your head')), rayId('Case file'), rayId('Second look'), rayId('Off duty'),
];
