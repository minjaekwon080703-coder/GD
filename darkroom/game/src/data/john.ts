// John Doe's cards, as data (Card pool - John Doe.md, December 10, 2026; every number a DRAFT).
//
// Every card has two printings: the sober text (pencil) keeps the card's id and is what the deck holds; the
// drunk text (the scrawl over a glass ring) is `<id>.d`. The player doesn't pick: while Drink is 5 or more the
// whole hand reads drunk text. Both texts upgrade together, by about a third, rounded up.
//
// The napkin stock (rarity) rides on Kessler's paper tiers so the reward odds and prices stay the same:
// plain paper = newsprint, printed bar napkin = casefile, linen = photo, lipstick kiss = silver.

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
const drink = (n: number): Effect => ({ k: 'drink', n });
const drinkTo = (n: number): Effect => ({ k: 'drinkTo', n });
const heat = (n: number): Effect => ({ k: 'heat', n });
const peek = (n: number): Effect => ({ k: 'peek', n });
const at = (c: Counter, n: number) => ({ atLeast: [c, n] as [Counter, number] });
const below = (c: Counter, n: number) => ({ below: [c, n] as [Counter, number] });
const iff = (cond: Extract<Effect, { k: 'if' }>['cond'], then: Effect[], otherwise?: Effect[]): Effect => ({ k: 'if', cond, then, ...(otherwise ? { else: otherwise } : {}) });
const per = (c: Counter, n: N, every?: number, cap?: number) => ({ per: { c, n, ...(every ? { every } : {}), ...(cap ? { cap } : {}) } });
const habit = (on: Extract<Effect, { k: 'habit' }>['on'], fx: Effect[]): Effect => ({ k: 'habit', on, fx });
const flag = (f: Extract<Effect, { k: 'flag' }>['flag'], n?: N): Effect => ({ k: 'flag', flag: f, ...(n === undefined ? {} : { n }) });
const LAY_LOW = heat(-1);

/** One printing: its type, where it works, what it does and its text. Keywords here belong to this printing only. */
interface S { type: CardType; fx: Effect[]; text: string; side?: Side; tag?: Tag; kw?: Keywords }
type Stock = 'P' | 'B' | 'L' | 'K' | 'start';
interface R { name: string; stock: Stock; cost: N | 'X'; b: S; s: S; kw?: Keywords; costLess?: CardDef['costLess'] }

/** Where a printing works, from its type: Strike only in street fights, Pressure and Evidence only across the table. */
function sideOf(x: S): Side {
  if (x.side) return x.side;
  if (x.type === 'strike') return 'street';
  if (x.type === 'pressure' || x.type === 'evidence') return 'interrogation';
  return 'both';
}

const PAPER: Record<Stock, Paper> = { P: 'newsprint', B: 'casefile', L: 'photo', K: 'silver', start: 'starter' };
const NAPKIN: Record<Stock, NonNullable<CardDef['napkin']>> = { P: 'plain', B: 'bar', L: 'linen', K: 'kiss', start: 'start' };
export const johnId = (name: string): string => 'j-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
/** The drunk printing of a card id. */
export const drunkId = (id: string): string => `${id}.d`;

function two(family: Family, r: R): CardDef[] {
  const id = johnId(r.name);
  const base = {
    name: r.name, paper: PAPER[r.stock], family, cost: r.cost, hero: 'john' as const, napkin: NAPKIN[r.stock],
    ...(r.costLess ? { costLess: r.costLess } : {}), ...(r.stock === 'start' ? { canUpgrade: true } : {}),
  };
  const mk = (x: S, face: 'b' | 's'): CardDef => {
    const kw = { ...(r.kw ?? {}), ...(x.kw ?? {}) };
    return {
      ...base, id: face === 'b' ? id : drunkId(id), face, twin: face === 'b' ? drunkId(id) : id,
      side: sideOf(x), type: x.type, fx: x.fx, text: x.text,
      ...(Object.keys(kw).length ? { kw } : {}), ...(x.tag ? { tag: x.tag } : {}),
    };
  };
  return [mk(r.b, 'b'), mk(r.s, 's')];
}
const fam = (family: Family, rows: R[]) => rows.flatMap((r) => two(family, r));
const NOTE: Keywords = { note: true };
const SP: CardType = 'strike/pressure';

// ---------- starting deck (12) ----------
const START = fam('plain', [
  { name: 'Haymaker', stock: 'start', cost: 1, b: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` }, s: { type: 'strike', fx: [dmg(8), { k: 'pay', n: 2 }], text: `${T(8)} damage. Lose 2 minutes` } },
  { name: 'Talk it out', stock: 'start', cost: 1, b: { type: 'pressure', fx: [dmg(6)], text: `${T(6)} damage` }, s: { type: 'pressure', fx: [dmg(8)], text: `${T(8)} damage` } },
  { name: 'Duck', stock: 'start', cost: 1, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'calm', fx: [calm(8), { k: 'discardRandom', n: 1 }], text: `Prevent ${T(8)} minutes. Discard a random card` } },
  { name: 'Swig', stock: 'start', cost: 0, b: { type: 'calm', fx: [drink(2), draw(1)], text: '+2 Drink. Draw 1' }, s: { type: 'calm', fx: [drink(1), draw(2)], text: '+1 Drink. Draw 2' } },
  { name: 'Saw it happen', stock: 'start', cost: 1, b: { type: 'evidence', tag: 'opportunity', fx: [ev('opportunity', 8), dmg(4)], text: `${T(4)} damage. If the shown move is an Opportunity lie, cancel it and deal +${T(8)}` }, s: { type: 'evidence', tag: 'opportunity', fx: [dmg(4)], text: `${T(4)} damage. Cancels nothing` } },
  { name: 'Napkin note', stock: 'start', cost: 0, kw: NOTE, b: { type: 'calm', fx: [draw(1)], text: 'Draw 1. Note' }, s: { type: 'calm', fx: [draw(1)], text: 'Draw 1. Note' } },
]);

// ---------- Last round (16): drunk payoffs ----------
const LAST_ROUND = fam('lastround', [
  { name: 'Liquid courage', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(4)], text: `${T(4)} damage` }, s: { type: 'strike', fx: [dmg(4, per('drink', 1))], text: `${T(4)} damage, +1 per Drink` } },
  { name: 'Bar brawl', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: 'strike', fx: [dmg(4, { all: true })], text: `${T(4)} damage to every enemy` } },
  { name: 'One for the road', stock: 'P', cost: 0, b: { type: 'calm', fx: [drink(1)], text: '+1 Drink' }, s: { type: 'strike', fx: [drink(1), dmg(4)], text: `+1 Drink. ${T(4)} damage` } },
  { name: 'Broken bottle', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` }, s: { type: 'strike', kw: { fades: true }, fx: [dmg(10)], text: `${T(10)} damage. Fades` } },
  { name: 'Loose cannon', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` }, s: { type: 'strike', fx: [dmg(3, { times: 3, random: true })], text: `${T(3)} damage three times, at random enemies` } },
  { name: 'Sloppy jab', stock: 'P', cost: 0, b: { type: 'strike', fx: [dmg(3)], text: `${T(3)} damage` }, s: { type: 'strike', fx: [dmg(5), { k: 'pay', n: 1 }], text: `${T(5)} damage. Lose 1 minute` } },
  { name: 'Throw a stool', stock: 'P', cost: 2, b: { type: 'strike', fx: [dmg(9)], text: `${T(9)} damage` }, s: { type: 'strike', fx: [dmg(14), { k: 'discardRandom', n: 1 }], text: `${T(14)} damage. Discard a random card` } },
  { name: 'Hair of the dog', stock: 'B', cost: 1, b: { type: 'calm', fx: [calm(5), drink(1)], text: `Prevent ${T(5)} minutes. +1 Drink` }, s: { type: 'habit', fx: [flag('dogHair')], text: 'Habit: Strikes deal +1 per 2 Drink' } },
  { name: 'Last call', stock: 'B', cost: 2, b: { type: 'pressure', fx: [dmg(10)], text: `${T(10)} damage` }, s: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'drink', n: [2, 3] } }], text: '{2|3} damage per Drink' } },
  { name: 'Bender', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('turnStart', [drink(1)])], text: 'Habit: +1 Drink at the start of each turn' }, s: { type: 'habit', fx: [habit('turnStart', [drink(1)]), flag('bender', 2)], text: 'Habit: +1 Drink at the start of each turn. Drunk Strikes deal +2' } },
  { name: 'Belligerent', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(8)], text: `${T(8)} damage` }, s: { type: SP, fx: [dmg(8)], text: `${T(8)} damage, street or table` } },
  { name: 'Room is spinning', stock: 'B', cost: 1, b: { type: 'calm', fx: [draw(2)], text: 'Draw 2' }, s: { type: 'calm', fx: [draw(3), { k: 'discardRandom', n: 1 }], text: 'Draw 3, then discard 1 at random' } },
  { name: 'Mean drunk', stock: 'B', cost: 2, b: { type: 'strike', fx: [dmg(8)], text: `${T(8)} damage` }, s: { type: 'strike', fx: [dmg(12), { k: 'edge', n: 1 }], text: `${T(12)} damage. +1 Edge` } },
  { name: 'Pickled', stock: 'L', cost: 1, b: { type: 'habit', fx: [flag('pickled')], text: 'Habit: the hand reads drunk text from Drink 3' }, s: { type: 'habit', fx: [flag('pickledPlus')], text: 'Habit: Strikes deal +1 per Drink above 5' } },
  { name: 'Over the line', stock: 'L', cost: 3, b: { type: 'pressure', fx: [dmg(12)], text: `${T(12)} damage` }, s: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'drink', n: [3, 4] } }, { k: 'blackoutAfter' }], text: '{3|4} damage per Drink. You black out after this fight' } },
  { name: 'Bottom of the bottle', stock: 'K', cost: 4, costLess: { c: 'drink', every: 2 }, b: { type: 'pressure', fx: [dmg(20)], text: `${T(20)} damage. Costs 1 less per 2 Drink` }, s: { type: 'strike', fx: [dmg(40), drinkTo(10)], text: `${T(40)} damage. Drink goes to 10. Costs 1 less per 2 Drink` } },
]);

// ---------- Dry spell (16): sober payoffs ----------
const DRY_SPELL = fam('dryspell', [
  { name: 'Straight answer', stock: 'P', cost: 1, b: { type: 'pressure', fx: [dmg(9)], text: `${T(9)} damage` }, s: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'Clear eyes', stock: 'P', cost: 1, b: { type: 'calm', fx: [calm(6), drink(-1)], text: `Prevent ${T(6)} minutes. -1 Drink` }, s: { type: 'calm', fx: [calm(4), drink(-2)], text: `Prevent ${T(4)} minutes. -2 Drink` } },
  { name: 'Glass of water', stock: 'P', cost: 0, b: { type: 'calm', fx: [drink(-2), draw(1)], text: '-2 Drink. Draw 1' }, s: { type: 'calm', fx: [drink(-2)], text: '-2 Drink' } },
  { name: 'Remember it right', stock: 'P', cost: 1, b: { type: 'evidence', tag: 'any', fx: [ev('any', 6), dmg(3)], text: `${T(3)} damage. Cancels a lie of any kind for +${T(6)}` }, s: { type: 'evidence', tag: 'any', fx: [dmg(3)], text: `${T(3)} damage. Cancels nothing` } },
  { name: 'Steady hands', stock: 'P', cost: 1, b: { type: 'strike', fx: [iff(below('drink', 1), [dmg(8)], [dmg(5)])], text: `${T(5)} damage, +3 if Drink is 0` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'On the wagon', stock: 'P', cost: 1, b: { type: 'habit', fx: [flag('wagon')], text: "Habit: Drink can't rise this fight" }, s: { type: 'habit', fx: [habit('turnStart', [drink(-1)])], text: 'Habit: -1 Drink at the start of each turn' } },
  { name: 'Swear on it', stock: 'B', cost: 1, kw: { believed: true }, b: { type: 'pressure', fx: [dmg(10)], text: `${T(10)} damage. Believed` }, s: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage. Believed` } },
  { name: 'Honest face', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(7, per('soberTurn', 2))], text: `${T(7)} damage, +2 per sober card played this turn` }, s: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'Sober as a judge', stock: 'B', cost: 2, b: { type: 'pressure', fx: [iff(below('drink', 1), [dmg(12)], [dmg(6)])], text: `${T(12)} damage if Drink is 0, else ${T(6)}` }, s: { type: 'calm', fx: [drink(-3)], text: '-3 Drink' } },
  { name: 'Cold shower', stock: 'B', cost: 1, kw: { burn: true }, b: { type: 'calm', fx: [drinkTo(2), draw(2)], text: 'Drink goes to 2. Draw 2. Burn' }, s: { type: 'calm', fx: [drinkTo(2), draw(1)], text: 'Drink goes to 2. Draw 1. Burn' } },
  { name: "Nobody's fool", stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(8), st('flustered', 1)], text: `${T(8)} damage. Flustered 1` }, s: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'Lucid moment', stock: 'L', cost: 1, b: { type: 'habit', fx: [flag('lucid')], text: 'Habit: once a turn, the first card you play reads its sober text' }, s: { type: 'calm', fx: [{ k: 'soberTurn' }, draw(1)], text: 'This turn the hand reads sober text. Draw 1' } },
  { name: 'Clean slate', stock: 'L', cost: 2, kw: { burn: true }, b: { type: 'evidence', tag: 'any', fx: [ev('any', 0)], text: 'Cancel any shown lie. Burn' }, s: { type: 'evidence', tag: 'any', fx: [dmg(4)], text: `${T(4)} damage. Burn` } },
  { name: 'Stone cold sober', stock: 'K', cost: 4, b: { type: 'pressure', fx: [{ k: 'dmg', n: 0, per: { c: 'soberFight', n: [4, 6] } }], text: '{4|6} damage per sober card played this fight' }, s: { type: 'pressure', kw: { believed: true }, fx: [drinkTo(0), dmg(15)], text: `Drink goes to 0. ${T(15)} damage. Believed` } },
]);

// ---------- On the run (13): Heat ----------
const ON_THE_RUN = fam('onrun', [
  { name: 'Lay low', stock: 'P', cost: 1, b: { type: 'calm', fx: [calm(5), LAY_LOW], text: `Prevent ${T(5)} minutes. Lay low` }, s: { type: 'calm', fx: [calm(4), LAY_LOW], text: `Prevent ${T(4)} minutes. Lay low` } },
  { name: 'Desperate swing', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(3, per('heatNow', 1))], text: `${T(3)} damage, +1 per Heat` }, s: { type: 'strike', fx: [dmg(5, per('heatNow', 1))], text: `${T(5)} damage, +1 per Heat` } },
  { name: 'Back door', stock: 'P', cost: 0, kw: { fades: true }, b: { type: 'calm', fx: [calm(3), LAY_LOW], text: `Prevent ${T(3)} minutes. Lay low. Fades` }, s: { type: 'strike', fx: [dmg(3), LAY_LOW], text: `${T(3)} damage. Lay low. Fades` } },
  { name: 'Cornered', stock: 'P', cost: 1, b: { type: 'strike', fx: [iff(at('heatNow', 7), [dmg(8)], [dmg(4)])], text: `${T(4)} damage, +4 if Heat is 7 or more` }, s: { type: 'strike', fx: [iff(at('heatNow', 7), [dmg(10)], [dmg(6)])], text: `${T(6)} damage, +4 if Heat is 7 or more` } },
  { name: 'Wanted man', stock: 'P', cost: 1, b: { type: 'pressure', fx: [dmg(6, per('heatNow', 1))], text: `${T(6)} damage, +1 per Heat` }, s: { type: 'strike', fx: [dmg(4, per('heatNow', 1))], text: `${T(4)} damage, +1 per Heat` } },
  { name: 'Turn up your collar', stock: 'P', cost: 1, b: { type: 'calm', fx: [draw(1), LAY_LOW], text: 'Draw 1. Lay low' }, s: { type: 'calm', fx: [draw(1)], text: 'Draw 1' } },
  { name: 'Hot property', stock: 'B', cost: 2, b: { type: 'strike', fx: [dmg(10), heat(1)], text: `${T(10)} damage. +1 Heat` }, s: { type: 'strike', fx: [dmg(14), heat(2)], text: `${T(14)} damage. +2 Heat` } },
  { name: 'Flophouse alibi', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(8), iff({ broke: true }, [heat(-2)])], text: `${T(8)} damage. If this breaks the suspect, -2 Heat` }, s: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: 'Slip the beat cop a dollar', stock: 'B', cost: 1, b: { type: 'calm', fx: [heat(-2), { k: 'cash', n: -1 }], text: '-2 Heat. Lose $1' }, s: { type: 'calm', fx: [heat(-1), { k: 'cash', n: -1 }], text: '-1 Heat. Lose $1' } },
  { name: 'Nothing to lose', stock: 'B', cost: 1, b: { type: 'habit', fx: [flag('heatStrike3')], text: 'Habit: Strikes deal +1 per 3 Heat' }, s: { type: 'habit', fx: [flag('heatStrike2')], text: 'Habit: Strikes deal +1 per 2 Heat' } },
  { name: "Fugitive's luck", stock: 'L', cost: 1, b: { type: 'habit', fx: [flag('fugitive')], text: 'Habit: while Heat is 7 or more, the first hit each turn costs no minutes' }, s: { type: 'habit', fx: [flag('fugitive')], text: 'Habit: while Heat is 7 or more, the first hit each turn costs no minutes' } },
  { name: 'On the lam', stock: 'L', cost: 2, b: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'heatNow', n: [2, 3] } }], text: '{2|3} damage per Heat' }, s: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'heatNow', n: [3, 4] } }, heat(1)], text: '{3|4} damage per Heat. +1 Heat' } },
  { name: 'Most wanted', stock: 'K', cost: 4, costLess: { c: 'heatNow', every: 2 }, b: { type: 'pressure', fx: [dmg(25)], text: `${T(25)} damage. Costs 1 less per 2 Heat` }, s: { type: 'strike', fx: [dmg(30), { k: 'heatTo', n: 10 }], text: `${T(30)} damage. Heat goes to 10. Costs 1 less per 2 Heat` } },
]);

// ---------- Back of the napkin (14): notes ----------
const NAPKIN_FAM = fam('napkin', [
  { name: 'Scribble', stock: 'P', cost: 0, kw: NOTE, b: { type: 'calm', fx: [draw(1)], text: 'Draw 1. Note' }, s: { type: 'calm', fx: [draw(1)], text: 'Draw 1. Note' } },
  { name: 'Leave word', stock: 'P', cost: 1, kw: NOTE, b: { type: 'pressure', fx: [dmg(7)], text: `${T(7)} damage. Note` }, s: { type: 'strike', fx: [dmg(5)], text: `${T(5)} damage. Note` } },
  { name: 'Address on the back', stock: 'P', cost: 1, kw: NOTE, b: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes. Note` }, s: { type: 'calm', fx: [calm(5)], text: `Prevent ${T(5)} minutes. Note` } },
  { name: 'Pencil behind the ear', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(3, per('notesTonight', 2))], text: `${T(3)} damage, +2 per note left tonight` }, s: { type: 'strike', fx: [dmg(3, per('notesTonight', 3))], text: `${T(3)} damage, +3 per note left tonight` } },
  { name: 'For his eyes only', stock: 'P', cost: 1, b: { type: 'pressure', fx: [dmg(6, per('notesTonight', 2))], text: `${T(6)} damage, +2 per note left tonight` }, s: { type: 'pressure', fx: [dmg(4)], text: `${T(4)} damage` } },
  { name: 'Pass it to the bartender', stock: 'B', cost: 1, b: { type: 'calm', fx: [draw(2), flag('noteDouble')], text: 'Draw 2. Your next Note this fight counts as two' }, s: { type: 'calm', fx: [draw(1)], text: 'Draw 1' } },
  { name: 'Ghost writer', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('note', [draw(1)])], text: 'Habit: whenever you leave a Note, draw 1' }, s: { type: 'habit', fx: [habit('note', [{ k: 'edge', n: 1 }])], text: 'Habit: whenever you leave a Note, +1 Edge' } },
  { name: 'Signed John Doe', stock: 'B', cost: 1, kw: NOTE, b: { type: 'pressure', kw: { signed: true }, fx: [dmg(9)], text: `${T(9)} damage. Note: next loop Kessler comes to this stop first` }, s: { type: 'pressure', fx: [dmg(7)], text: `${T(7)} damage. Note` } },
  { name: 'Tucked under the door', stock: 'B', cost: 2, kw: NOTE, b: { type: 'calm', fx: [calm(8)], text: `Prevent ${T(8)} minutes. Note` }, s: { type: 'strike', fx: [dmg(10)], text: `${T(10)} damage. Note` } },
  { name: 'He got it', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(5, per('notesLanded', 3))], text: `${T(5)} damage, +3 per note from last loop that changed Kessler's route` }, s: { type: 'strike', fx: [dmg(3, per('notesLanded', 3))], text: `${T(3)} damage, +3 per note from last loop that changed Kessler's route` } },
  { name: 'Read between the lines', stock: 'B', cost: 1, b: { type: 'evidence', tag: 'none', fx: [peek(1), ev('none', 0), dmg(3)], text: `See the suspect's next move. ${T(3)} damage. Cancels a lie with no clue` }, s: { type: 'evidence', tag: 'none', fx: [dmg(3)], text: `${T(3)} damage. Cancels nothing` } },
  { name: 'Postscript', stock: 'L', cost: 1, b: { type: 'habit', fx: [flag('postscript')], text: 'Habit: Notes left this fight count as two' }, s: { type: 'habit', fx: [flag('postscript'), habit('note', [drink(1)])], text: 'Habit: Notes left this fight count as two. +1 Drink per Note' } },
  { name: 'Dead letter', stock: 'L', cost: 2, b: { type: 'calm', fx: [{ k: 'deadLetter' }], text: 'Take back a Note left at this stop earlier tonight. It costs 0 this fight' }, s: { type: 'calm', fx: [{ k: 'deadLetter' }], text: 'Take back a Note left at this stop earlier tonight. It costs 0 this fight' } },
  { name: 'The last note', stock: 'K', cost: 3, kw: NOTE, b: { type: 'pressure', kw: { sure: true, believed: true }, fx: [dmg(20)], text: `${T(20)} damage. Note: this note always lands` }, s: { type: 'strike', kw: { sure: true }, fx: [dmg(20)], text: `${T(20)} damage. Note: this note always lands` } },
]);

// ---------- Blackout (9): lost time ----------
const BLACKOUT = fam('blackout', [
  { name: 'Where am I', stock: 'P', cost: 0, b: { type: 'calm', fx: [draw(0, { per: { c: 'haze', n: 1, cap: 3 } })], text: 'Draw 1 per Haze (up to 3)' }, s: { type: 'calm', fx: [draw(0, { per: { c: 'haze', n: 1, cap: 3 } })], text: 'Draw 1 per Haze (up to 3)' } },
  { name: 'Fuzzy', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(3, per('haze', 2))], text: `${T(3)} damage, +2 per Haze` }, s: { type: 'strike', fx: [dmg(5, per('haze', 2))], text: `${T(5)} damage, +2 per Haze` } },
  { name: 'Lost hour', stock: 'B', cost: 1, b: { type: 'pressure', fx: [dmg(7, per('haze', 3))], text: `${T(7)} damage, +3 per Haze` }, s: { type: 'pressure', fx: [dmg(5)], text: `${T(5)} damage` } },
  { name: "Don't remember this", stock: 'B', cost: 1, b: { type: 'evidence', tag: 'any', fx: [iff(at('haze', 1), [ev('any', 6)]), dmg(3)], text: `${T(3)} damage. With Haze 1 or more, cancels a lie of any kind for +${T(6)}` }, s: { type: 'evidence', tag: 'any', fx: [dmg(3)], text: `${T(3)} damage` } },
  { name: 'Blood on my cuff', stock: 'B', cost: 2, b: { type: 'strike', fx: [dmg(8, per('haze', 4))], text: `${T(8)} damage, +4 per Haze` }, s: { type: 'strike', fx: [dmg(12, per('haze', 4))], text: `${T(12)} damage, +4 per Haze` } },
  { name: 'Pieces coming back', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('turnStart', [iff(at('haze', 1), [draw(1)])])], text: 'Habit: at the start of each turn, draw 1 if you blacked out tonight' }, s: { type: 'habit', fx: [{ k: 'edge', n: 0, per: { c: 'haze', n: 1 } }], text: '+1 Edge per Haze' } },
  { name: 'Bad night', stock: 'B', cost: 1, b: { type: 'calm', fx: [drink(-2), { k: 'calm', n: 0, per: { c: 'haze', n: [3, 4] } }], text: '-2 Drink. Prevent {3|4} minutes per Haze' }, s: { type: 'strike', fx: [drink(2), dmg(6)], text: `+2 Drink. ${T(6)} damage` } },
  { name: 'What did I do', stock: 'L', cost: 2, b: { type: 'pressure', fx: [{ k: 'dmg', n: 0, per: { c: 'haze', n: [6, 8] } }], text: '{6|8} damage per Haze' }, s: { type: 'strike', fx: [{ k: 'dmg', n: 0, per: { c: 'haze', n: [6, 8] } }], text: '{6|8} damage per Haze' } },
  { name: 'Out cold', stock: 'K', cost: 4, costLess: { c: 'haze', every: 1 }, b: { type: 'pressure', fx: [dmg(30)], text: `${T(30)} damage. Costs 1 less per Haze` }, s: { type: 'strike', fx: [dmg(30), { k: 'blackoutAfter' }], text: `${T(30)} damage. You black out after this fight. Costs 1 less per Haze` } },
]);

// ---------- Plain (4) ----------
const PLAIN = fam('plain', [
  { name: 'Elbow', stock: 'P', cost: 1, b: { type: 'strike', fx: [dmg(6)], text: `${T(6)} damage` }, s: { type: 'strike', fx: [dmg(7)], text: `${T(7)} damage` } },
  { name: 'Bummed smoke', stock: 'P', cost: 1, b: { type: 'pressure', fx: [dmg(8)], text: `${T(8)} damage` }, s: { type: 'pressure', fx: [dmg(7)], text: `${T(7)} damage` } },
  { name: 'Pocket lint', stock: 'P', cost: 0, b: { type: 'calm', fx: [draw(1)], text: 'Draw 1' }, s: { type: 'calm', kw: { fades: true }, fx: [draw(1)], text: 'Draw 1. Fades' } },
]);

// ---------- Combo cards (Dec 11, 2026): drink up, then pour it all into one swing ----------
const JOHN_COMBO = fam('lastround', [
  { name: 'Bottoms up', stock: 'L', cost: 1, b: { type: 'habit', fx: [flag('bottomsUp', [4, 5])], text: 'Habit: whenever Drink goes up, your next Strike this turn deals +{4|5}' }, s: { type: 'habit', fx: [flag('bottomsUp', [4, 5]), drink(1)], text: 'Habit: whenever Drink goes up, your next Strike this turn deals +{4|5}. +1 Drink' } },
  { name: 'Last orders', stock: 'L', cost: 2, b: { type: SP, fx: [dmg(0, { per: { c: 'drink', n: U(9) } }), { k: 'drinkTo', n: 0 }], text: `${T(9)} damage per Drink, then Drink drops to 0` }, s: { type: SP, fx: [dmg(0, { per: { c: 'drink', n: U(10) } }), { k: 'drinkTo', n: 0 }], text: `${T(10)} damage per Drink, then Drink drops to 0` } },
  { name: 'Same again', stock: 'B', cost: 0, kw: { returns: true }, b: { type: 'calm', fx: [{ k: 'returnLast' }, drink(1)], text: 'Return the last card you played to your hand. +1 Drink' }, s: { type: 'calm', fx: [{ k: 'returnLast', cheaper: 1 }, drink(2)], text: 'Return the last card you played to your hand; it costs 1 less this turn. +2 Drink' } },
]);
// ---------- His build (Dec 22, 2026; MJ: "one really going all in in damage"): hurt yourself, hit harder ----------
const ALL_IN = fam('lastround', [
  { name: 'One more', stock: 'P', cost: 0, b: { type: SP, fx: [dmg(4), drink(1)], text: `${T(4)} damage. +1 Drink` }, s: { type: SP, kw: { comeback: true }, fx: [dmg(4), drink(1)], text: `${T(4)} damage. +1 Drink. Goes back to your hand, twice a turn` } },
  { name: 'Bleed for it', stock: 'P', cost: 0, b: { type: SP, fx: [{ k: 'pay', n: 4 }, dmg(12)], text: `Lose 4 minutes. ${T(12)} damage` }, s: { type: SP, fx: [{ k: 'pay', n: 4 }, dmg(12)], text: `Lose 4 minutes. ${T(12)} damage` } },
  { name: 'Lead with the chin', stock: 'P', cost: 1, b: { type: 'calm', fx: [{ k: 'edgeTurn', n: U(3) }, { k: 'noCalm' }], text: `+${T(3)} Edge this turn. No Calm this turn` }, s: { type: 'calm', fx: [{ k: 'edgeTurn', n: U(3) }, { k: 'noCalm' }], text: `+${T(3)} Edge this turn. No Calm this turn` } },
  { name: 'Every bruise', stock: 'B', cost: [1, 0], b: { type: 'habit', fx: [habit('selfHurt', [{ k: 'edge', n: 1 }])], text: 'Habit: whenever your own card costs you minutes, +1 Edge' }, s: { type: 'habit', fx: [habit('selfHurt', [{ k: 'edge', n: 1 }])], text: 'Habit: whenever your own card costs you minutes, +1 Edge' } },
  { name: 'Glass jaw', stock: 'B', cost: [1, 0], b: { type: 'habit', fx: [flag('nerveUp'), flag('glassJaw', 2)], text: 'Habit: +1 Nerve every turn. Every hit costs you 2 more minutes' }, s: { type: 'habit', fx: [flag('nerveUp'), flag('glassJaw', 2)], text: 'Habit: +1 Nerve every turn. Every hit costs you 2 more minutes' } },
  { name: 'Throw everything', stock: 'B', cost: 'X', b: { type: SP, fx: [dmg(9, { times: 'X' }), { k: 'exposed' }], text: `${T(9)} damage X times. The next hit you take is doubled` }, s: { type: SP, fx: [dmg(9, { times: 'X' }), { k: 'exposed' }], text: `${T(9)} damage X times. The next hit you take is doubled` } },
  { name: 'See red', stock: 'L', cost: [1, 0], kw: { burn: true }, b: { type: 'calm', fx: [{ k: 'doubleEdge' }], text: 'Double your Edge. Burn' }, s: { type: 'calm', fx: [{ k: 'doubleEdge' }], text: 'Double your Edge. Burn' } },
  // Three ideas from other deckbuilders: bottles as weapons (Smith in Griftlands), a reward for sobering up on purpose
  // (the Watcher leaving Calm), a card that gets cheaper each time you are hurt (Blood for Blood).
  { name: 'The empties', stock: 'B', cost: 1, b: { type: 'habit', fx: [habit('drinkUp', [{ k: 'addCard', card: 'j-empty', n: 1 }])], text: 'Habit: whenever Drink goes up, an Empty goes to your hand: 0 cost, 5 damage' }, s: { type: 'habit', fx: [habit('drinkUp', [{ k: 'addCard', card: 'j-empty', n: 1 }]), drink(1)], text: 'Habit: whenever Drink goes up, an Empty goes to your hand: 0 cost, 5 damage. +1 Drink' } },
  { name: 'Splash of cold water', stock: 'B', cost: 0, b: { type: 'calm', fx: [drink(2)], text: '+2 Drink' }, s: { type: 'calm', fx: [drinkTo(2), { k: 'nerve', n: 2 }, { k: 'draw', n: [1, 2] }], text: 'Drink goes to 2. +2 Nerve. Draw {1|2}' } },
  { name: 'Getting even', stock: 'B', cost: 4, costLess: { c: 'timesHurt', every: 1 }, b: { type: SP, fx: [dmg(18)], text: `${T(18)} damage. Costs 1 less each time you lost minutes this fight` }, s: { type: SP, fx: [dmg(18)], text: `${T(18)} damage. Costs 1 less each time you lost minutes this fight` } },
  { name: 'Last man standing', stock: 'L', cost: [3, 2], kw: { burn: true }, b: { type: SP, fx: [dmg(0, per('minutesLost', 1))], text: 'Damage equal to the minutes you have lost this fight. Burn' }, s: { type: SP, fx: [dmg(0, per('minutesLost', 1))], text: 'Damage equal to the minutes you have lost this fight. Burn' } },
]);

/** Not a card he finds: The empties puts it in his hand. */
const EMPTY = fam('lastround', [
  { name: 'Empty', stock: 'P', cost: 0, kw: { burn: true }, b: { type: SP, fx: [dmg(5)], text: `${T(5)} damage. Burn` }, s: { type: SP, fx: [dmg(5)], text: `${T(5)} damage. Burn` } },
]);

// Cards he no longer finds (Dec 22: they kept him safe, and he is not the safe one). Old saves may still hold one, so
// the rules keep them.
const RETIRED = fam('plain', [
  { name: 'Plain speaking', stock: 'B', cost: 1, b: { type: 'habit', fx: [flag('plainSpeak', 2)], text: 'Habit: sober Pressure deals +2' }, s: { type: 'habit', fx: [habit('turnStart', [drink(-1)])], text: 'Habit: -1 Drink at the start of each turn' } },
  { name: 'Dry run', stock: 'B', cost: 1, b: { type: 'calm', side: 'interrogation', fx: [peek(2)], text: "See the suspect's next 2 moves" }, s: { type: 'calm', side: 'interrogation', fx: [peek(1)], text: "See the suspect's next move" } },
  { name: 'Gut feeling', stock: 'B', cost: 1, b: { type: 'calm', fx: [peek(2), draw(1)], text: "See the opponent's next 2 moves. Draw 1" }, s: { type: 'strike', fx: [dmg(5), draw(1)], text: `${T(5)} damage. Draw 1` } },
  { name: 'Stagger', stock: 'P', cost: 1, b: { type: 'calm', fx: [calm(4)], text: `Prevent ${T(4)} minutes` }, s: { type: 'calm', fx: [calm(6), st('dazed', 1)], text: `Prevent ${T(6)} minutes. Dazed 1` } },
  { name: 'Punch drunk', stock: 'B', cost: 1, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'habit', fx: [flag('punchDrunk')], text: 'Habit: hits against you cost 1 less minute per 3 Drink' } },
  { name: 'Came to', stock: 'P', cost: 1, b: { type: 'calm', fx: [iff(at('haze', 1), [calm(7)], [calm(4)])], text: `Prevent ${T(4)} minutes, +3 if you blacked out tonight` }, s: { type: 'calm', fx: [iff(at('haze', 1), [calm(9)], [calm(6)])], text: `Prevent ${T(6)} minutes, +3 if you blacked out tonight` } },
  { name: 'Duck into a doorway', stock: 'P', cost: 1, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'calm', fx: [calm(8), heat(1)], text: `Prevent ${T(8)} minutes. +1 Heat` } },
  { name: 'Over the rooftops', stock: 'B', cost: 2, b: { type: 'calm', fx: [calm(10), heat(-2)], text: `Prevent ${T(10)} minutes. Lay low twice` }, s: { type: 'calm', fx: [calm(12)], text: `Prevent ${T(12)} minutes` } },
  { name: 'Running scared', stock: 'B', cost: 1, b: { type: 'calm', fx: [{ k: 'calm', n: 0, per: { c: 'heatNow', n: 2, cap: 14 } }], text: 'Prevent 2 minutes per Heat (up to 14)' }, s: { type: 'calm', fx: [{ k: 'calm', n: 0, per: { c: 'heatNow', n: 2, cap: 14 } }, drink(1)], text: 'Prevent 2 minutes per Heat (up to 14). +1 Drink' } },
  { name: 'Overcoat', stock: 'B', cost: 1, b: { type: 'calm', kw: { hold: true }, fx: [calm(6)], text: `Prevent ${T(6)} minutes. Hold` }, s: { type: 'calm', side: 'street', fx: [calm(8)], text: `Prevent ${T(8)} minutes (street only)` } },
  { name: 'Cheap cigar', stock: 'P', cost: 1, b: { type: 'calm', fx: [calm(6)], text: `Prevent ${T(6)} minutes` }, s: { type: 'calm', fx: [calm(7)], text: `Prevent ${T(7)} minutes` } },
]);
const PRINTINGS: readonly CardDef[] = [...LAST_ROUND, ...DRY_SPELL, ...ON_THE_RUN, ...NAPKIN_FAM, ...BLACKOUT, ...PLAIN, ...JOHN_COMBO, ...ALL_IN];
/** John's 83 reward cards (sober ids: the deck holds the sober printing). */
export const JOHN_REWARDS: readonly CardDef[] = PRINTINGS.filter((d) => d.face === 'b');
export const JOHN_ALL: readonly CardDef[] = [...START, ...PRINTINGS, ...RETIRED, ...EMPTY];

/** John's 12-card starting deck (sober ids). */
export const JOHN_STARTING_DECK: readonly string[] = [
  ...Array(4).fill(johnId('Haymaker')), johnId('Bleed for it'), johnId('Talk it out'), johnId('Talk it out'),
  johnId('Duck'), johnId('One more'), johnId('Swig'), johnId('Saw it happen'), johnId('Napkin note'),
];
