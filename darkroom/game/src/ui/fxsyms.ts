// Which symbols to show (ui/symbols.ts draws them): what is on Kessler, what is on an opponent, and what a shown move
// will do. Only for fights with the Dec 22 effects on (f.effects: Kessler); the other heroes keep their paper notes.
import { CARDS } from '../data/cards';
import { FIGHT } from '../data/tuning';
import { plainWords } from '../data/simplify';
import { resolveInst } from '../engine/cards';
import type { Enemy, Fight, Move, MoveFx } from '../engine/types';
import { cardView } from './card';
import { RULE, type Sym } from './symbols';

const turns = (n: number): string => `${n} turn${n === 1 ? '' : 's'}`;

/** On you: under the TURN and CASH notes. */
export function onMe(f: Fight): Sym[] {
  const out: Sym[] = [];
  if (f.me?.rattled) out.push({ id: 'rattled', n: f.me.rattled, name: 'Rattled', bad: true, tip: `Their hits and stalls cost you half again as much, for ${turns(f.me.rattled)}.` });
  if (f.me?.off) out.push({ id: 'off', n: f.me.off, name: 'Off balance', bad: true, tip: `Your cards hit a quarter softer, for ${turns(f.me.off)}.` });
  if (f.debt) out.push({ id: 'debt', n: f.debt, name: 'You owe', bad: true, tip: `Borrowed time: ${f.debt} minutes come due at the start of your next turn.` });
  if (f.evidenceTax) out.push({ id: 'files', n: `+${f.evidenceTax}`, name: 'Evidence costs more', bad: true, tip: `Evidence cards cost ${f.evidenceTax} more Nerve, this turn only.` });
  if (f.mouthOff) out.push({ id: 'mouth', n: `+${FIGHT.mouthOffMinutes}`, name: 'Mouthed off', bad: true, tip: `The corner boys’ Jabs cost ${FIGHT.mouthOffMinutes} minutes more this turn.` });
  if (f.edge) out.push({ id: 'edge', n: f.edge, name: 'Edge', tip: `Every hit you land does ${f.edge} more, all fight.` });
  if (f.cool) out.push({ id: 'cool', n: f.cool, name: 'Cool', tip: `Every Calm card prevents ${f.cool} more, all fight.` });
  if (f.strikesThisTurn) out.push({ id: 'strikes', n: f.strikesThisTurn, name: 'Strikes', tip: 'Strikes you have played this turn. Some cards count them.' });
  const pic = (id: string): string | null => cardView({ uid: 0, id }, f).art ?? null;
  const habits = new Map<string, number>();
  for (const h of f.standing) habits.set(h.from, 1);
  for (const id of habits.keys()) out.push({ id: 'steady', name: `Habit: ${plainWords(CARDS[id]?.name ?? id)}`, art: CARDS[id] ? pic(id) : null, tip: CARDS[id] ? `Stays all fight. ${plainWords(resolveInst({ uid: 0, id }).text)}` : 'Stays all fight.' });
  const echoes = new Map<string, number>();
  for (const g of f.ghosts) echoes.set(g.id, (echoes.get(g.id) ?? 0) + 1);
  for (const [id, n] of echoes) out.push({ id: 'echo', n: n > 1 ? n : '', name: `Echo: ${plainWords(CARDS[id]?.name ?? id)}`, art: CARDS[id] ? pic(id) : null, tip: 'Plays again by itself, free, at the start of your next turn.' });
  if (f.marks.length) out.push({ id: 'echo', name: 'Echo set', tip: 'At the end of the turn, an Echo card picks what to replay next turn.' });
  return out;
}

/** On him: under his Grit or Composure strip, or on his tag in a crowd. */
export function onThem(b: Enemy): Sym[] {
  const out: Sym[] = [], s = b.statuses;
  const rattled = s.dazed + s.sweating, off = s.winded + s.flustered;
  if (rattled) out.push({ id: 'rattled', n: rattled, name: 'Rattled', tip: `Takes half again as much from every hit, for ${turns(rattled)}.` });
  if (off) out.push({ id: 'off', n: off, name: 'Off balance', tip: `His hits${b.pool === 'composure' ? ', stalls and lies are' : ' are'} a quarter weaker, for ${turns(off)}.` });
  if (b.cracking) out.push({ id: 'cracking', n: b.cracking, name: 'Cracking', tip: RULE.cracking });
  if (b.verse) out.push({ id: 'edge', n: b.verse, name: 'Edge', bad: true, tip: `Every hit of his costs you ${b.verse} more, all fight.` });
  if (b.windup) out.push({ id: 'windup', name: 'Wound up', bad: true, tip: 'His next Swing hits double.' });
  if (b.feint) out.push({ id: 'feint', name: 'Feinted', bad: true, tip: 'His next Cut ignores Calm.' });
  if (b.steadied !== undefined) out.push({ id: 'steady', name: 'Steadied', bad: true, tip: `Damage past ${FIGHT.steadyAt} in one turn lands at half, for the rest of the fight.` });
  return out;
}

const FX: { [K in MoveFx['k']]?: (x: Extract<MoveFx, { k: K }>, f: Fight) => Sym } = {
  lawyer: (x) => ({ id: 'lawyer', n: x.turns, name: 'Asks for a lawyer', tip: `He walks out in ${turns(x.turns)}.` }),
  bolt: (x) => ({ id: 'door', n: x.turns, name: 'Makes for the door', tip: `Gone in ${turns(x.turns)} unless you break him.` }),
  hurry: () => ({ id: 'lawyer', n: '-1', name: 'The lawyer hurries', tip: 'The countdown is a turn shorter.' }),
  lock: (x) => ({ id: 'cuffs', n: x.n, name: 'Held down', tip: `${x.n} card${x.n === 1 ? '' : 's'} in your next hand can not be played.` }),
  discardNext: (x) => ({ id: 'discard', n: x.n, name: 'Lost cards', tip: `Knocks ${x.n} card${x.n === 1 ? '' : 's'} out of your next hand.` }),
  flash: (x) => ({ id: 'flash', n: x.n, name: 'Flashbulb', tip: `Your next hand is ${x.n} card${x.n === 1 ? '' : 's'} short.` }),
  frisk: () => ({ id: 'grab', name: 'Frisks you', tip: 'Takes a card from your next hand until you hurt him hard in one turn.' }),
  burnDraw: (x) => ({ id: 'fire', n: x.n, name: 'Burns cards', tip: `The top ${x.n} cards of your draw pile burn for this fight.` }),
  windup: () => ({ id: 'windup', name: 'Winds up', tip: 'His next Swing hits double.' }),
  feint: () => ({ id: 'feint', name: 'Feints', tip: 'His next Cut ignores Calm.' }),
  lift: (x, f) => ({ id: 'money', n: `-$${Math.min(x.n, f.cash)}`, name: 'Lifts your cash', tip: `Takes up to $${x.n}.` }),
  run: () => ({ id: 'run', name: 'Runs', tip: 'He gets away, and there is no reward.' }),
  backup: () => ({ id: 'backup', name: 'Calls for help', tip: 'Another man joins the fight.' }),
  heat: (x) => ({ id: 'heat', n: `+${x.n}`, name: 'Heat', tip: `Heat goes up ${x.n} unless he is beaten first.` }),
  lateEdition: (x) => ({ id: 'heat', n: `+${x.heat}`, name: 'Late edition', tip: `Heat goes up ${x.heat} unless you deal him ${x.need} this turn.` }),
  mouthOff: () => ({ id: 'mouth', name: 'Mouths off', tip: 'The Jabs hit harder next turn.' }),
  evidenceTax: (x) => ({ id: 'files', n: `+${x.n}`, name: 'Evidence costs more', tip: `Evidence cards cost ${x.n} more Nerve next turn.` }),
  wound: () => ({ id: 'wound', name: 'A Wound', tip: 'Puts a junk card in your deck.' }),
  give: (x) => ({ id: 'junk', name: 'Hands you a card', tip: `${CARDS[x.card]?.name ?? 'A card'} goes in your ${x.to}.` }),
  heal: (x) => ({ id: 'heal', n: `+${x.n}`, name: 'Pulls himself together', tip: `Gets ${x.n} back.` }),
  nod: () => ({ id: 'gang', name: 'A nod', tip: 'Every bodyguard hits you.' }),
  rally: (x) => ({ id: 'gang', n: `+${x.n}`, name: 'Rally', tip: `Every dockhand’s hit costs ${x.n} more this turn.` }),
  counter: (x) => ({ id: 'counter', n: x.n, name: 'Hits back', tip: `While this shows, every Strike you play costs you ${x.n} minutes.` }),
  guard: (x) => ({ id: 'guard', n: x.n, name: 'Guarded', tip: `Blocks the next ${x.n} damage this turn.` }),
  repeat: () => ({ id: 'echo', name: 'Again', tip: 'He does his last move again.' }),
  verse: (x) => ({ id: 'edge', n: `+${x.n}`, name: 'Edge', tip: `His punches cost ${x.n} more for the rest of the fight.` }),
  enrage: (x) => ({ id: 'edge', n: `+${x.n}`, name: 'Edge', tip: `Every hit of his costs ${x.n} more for the rest of the fight.` }),
  rattle: (x) => ({ id: 'rattled', n: x.n, name: 'Rattled', tip: `You take half again as much, for ${turns(x.n)}.` }),
  unsteady: (x) => ({ id: 'off', n: x.n, name: 'Off balance', tip: `Your cards hit a quarter softer, for ${turns(x.n)}.` }),
};
const one = (x: MoveFx, f: Fight): Sym | undefined => (FX[x.k] as ((x: MoveFx, f: Fight) => Sym) | undefined)?.(x, f);

/** What his shown move will do besides its minutes, all of it, in the order it happens. */
export function moveSyms(f: Fight, m: Move, lieBlock: number | null, inc?: { minutes: number; wound: boolean; noCalm: boolean; witness?: boolean }): Sym[] {
  const out: Sym[] = [];
  if (lieBlock !== null) out.push({ id: 'lie', n: lieBlock, name: 'A lie', tip: `If you end the turn it is told, and blocks ${lieBlock} damage. Evidence with its tag stops it.` });
  if (inc?.witness && inc.minutes) out.push({ id: 'witness', name: 'At the witness', tip: 'He goes for the witness, not you.' });
  if (inc?.noCalm) out.push({ id: 'nocalm', name: 'Past your Calm', tip: 'Calm will not stop it.' });
  if (inc?.wound) out.push({ id: 'wound', name: 'A Wound', tip: 'Puts a junk card in your deck.' });
  for (const x of m.fx) { const s = one(x, f); if (s && !out.some((o) => o.id === s.id && o.n === s.n)) out.push(s); }
  if (!out.length && inc?.minutes) out.push(m.kind === 'stall' ? { id: 'stall', name: 'A stall', tip: 'Runs the clock. Calm stops it like a hit.' } : { id: 'swing', name: 'A hit', tip: 'Costs you that many minutes.' });
  return out;
}
