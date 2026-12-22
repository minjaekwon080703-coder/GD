// Which symbols to show (ui/symbols.ts draws them): what is on Kessler, what is on an opponent, and what a shown move
// will do. Only for fights with the Dec 22 effects on (f.effects: all five heroes).
import { CARDS } from '../data/cards';
import { FIGHT } from '../data/tuning';
import { plainWords } from '../data/simplify';
import { resolveInst } from '../engine/cards';
import { owedWorth } from '../engine/fight';
import type { Enemy, Fight, Move, MoveFx, SigId, Trait } from '../engine/types';
import { cardView } from './card';
import { FACES } from '../data/faces';
import { EFFECTS } from '../data/effects';
import { RULE, type Sym, type SymId } from './symbols';

const turns = (n: number): string => `${n} turn${n === 1 ? '' : 's'}`;

/** The effects that belong to one enemy: [symbol, name, rule, whose]. Resting the pointer on the chip says the rule. */
export const TRICKS: Record<SigId, [SymId, string, string, string]> = {
  retainer: ['retainer', 'On retainer', `His lawyer stops up to ${EFFECTS.retainer} damage from the first hit each turn.`, 'Whitcomb'],
  slippery: ['slippery', 'Slippery', 'The first hit each turn does half.', 'Pickpocket'],
  tithe: ['tithe', 'Tithe', `When you end your turn, he gets back ${EFFECTS.tithe} for each Nerve you did not spend.`, 'The Deacon'],
  union: ['union', 'Union man', `Gains ${EFFECTS.union} Guard every turn while a dockhand stands with him.`, 'Coyle'],
  partner: ['partner', 'Old partner', 'He knows your moves. The same card a second time in one turn hits him for half.', 'Shaw'],
  mirror: ['mirror', 'Same hands', 'What helps you helps him: Edge you gain gives him 1 Edge, and Calm gives him half as much Guard.', 'His old self'],
  rhythm: ['song', 'In time', `Every ${EFFECTS.rhythmEvery}th card you play, he jabs back for ${EFFECTS.rhythmMinutes} minutes. Calm stops it.`, 'The Choirboy'],
};
/** Older habits of theirs that nothing on screen used to say. (Vivian's rule and the retold lie stay unsaid on purpose.) */
export const TRAIT_SYMS: Partial<Record<Trait, [SymId, string, string, string]>> = {
  counterpunch: ['counter', 'Counterpunch', `Every Strike past your 2nd in a turn costs you ${FIGHT.counterpunch} minutes.`, 'Washed-up boxer'],
  vig: ['money', 'The vig', `His hits cost ${FIGHT.vigPerTurn} more for every turn this runs.`, 'Collector'],
  hunter: ['hunt', 'Hunter', 'Goes for the witness when they have fewer minutes left than you.', 'The Cleaner'],
  knowsYourHook: ['eye', 'Knows your hook', 'Your first Strike each turn does half.', 'Dock thug, late'],
  shrugItOff: ['steady', 'Shrugs it off', 'Takes half damage while he winds up.', 'Hired muscle, later'],
  bleed: ['wound', 'Opens old wounds', `Each Wound in your hand costs ${FIGHT.bleedMinutes} minutes when you end your turn.`, 'Knife man, late'],
  gangUp: ['gang', 'Gang up', 'If three of them Jab in one turn, you also take a Wound.', 'Corner boys, after 1:00'],
  bigShoulders: ['shoulders', 'Big shoulders', `No single hit takes more than ${FACES.doorCap} off him. Many small ones work.`, 'The doorman'],
  asleep: ['asleep', 'Asleep', `Snores behind his Guard for up to ${FACES.sleepTurns} turns. A hit that gets past it wakes him, and he loses a turn finding his feet.`, 'Night watchman'],
  coat: ['coat', 'Long coat', 'There are two of them in there. Beat him and they both come out.', 'The tall man'],
  master: ['dog', 'His dog', `Beat the dog first and he gains ${FACES.dogEdge} Edge. Beat him first and the dog runs home.`, 'The dog man'],
  leaky: ['money', 'Full bag', `He carries $${FACES.purse}. Every ${FACES.spillEvery} damage knocks $${FACES.spillCash} loose, and you keep it even if he gets away.`, 'The bagman'],
  preacher: ['preacher', 'He hears everything', `Each Dirty card you play gives him ${FACES.sermonEdge} Edge. Beat him without one and ${FACES.cleanGuilt} Guilt comes off you.`, 'Street preacher'],
  framed: ['framed', 'You put him away', 'He starts with 1 Edge for each step your Guilt has climbed. Dirty cards hit him half again as hard, but cost you double Guilt.', 'A man off Lark’s list'],
  bounty: ['framed', 'Paid by the head', `Every hit of his costs 1 more for each Heat you have. Beat him and your Heat drops by ${FACES.bountyHeat}.`, 'John: the bounty man'],
  double: ['double', 'Seeing double', 'While you are drunk there are two of him. Every hit of his lands twice, and so does anything you do to everyone.', 'John: the man you see twice'],
  heckler: ['heckler', 'He won’t shut up', 'Half of the Calm you saved is gone at the start of each turn.', 'Pruitt: the heckler'],
  swinger: ['windmill', 'Swings at anything', `Each swing your Calm stops whole costs him ${FACES.swingCost} Grit.`, 'Pruitt: the windmill'],
  loud: ['mouth', 'Says it out loud', 'You always see his next two moves. An Objection that catches one costs him the next one too.', 'Pruitt: the loudmouth'],
  patient: ['bench', 'He just wants to be heard', `Still on your feet after ${FACES.clientTurns} turns? He sits down, and it counts as a win.`, 'Pruitt: an old client'],
  byTheBook: ['badge', 'By the book', `Every badge side you play gives him ${FACES.bookGuard} Guard.`, 'Ray: Patrolman Russo'],
  bogus: ['act', 'Bogus badge', 'While his badge is out, your badge sides do half. When he drops the act, your street sides do half.', 'Ray: the bogus cop'],
  writesUp: ['notes', 'Writes it all down', `Counts every street side you play. At ${FACES.reportAt} he leaves with his report: ${FACES.reportHeat} Heat and no reward.`, 'Ray: the Internal Affairs man'],
  covered: ['rookie', 'The kid is watching', 'The rookie takes every second hit you aim at him.', 'Ray: the sergeant'],
  watched: ['mouth', 'Everybody likes him', `If he goes down, your Word goes up ${FACES.rookieWord}. Beat the sergeant and he runs home.`, 'Ray: the rookie'],
  skips: ['forgets', 'Never heard of it', `${FACES.skipsMarks} of his Owed marks drop off at the end of each of his turns.`, 'Nora: the deadbeat'],
  rich: ['tophat', 'Old money', `He gains ${FACES.richGuard} Guard every turn, unless he has ${FACES.richStop} Owed marks or more.`, 'Nora: old money'],
  sameTable: ['cards', 'One table', `An Owed mark on one of them goes on all of them. Each one who falls gives the others ${FACES.tableEdge} Edge.`, 'Nora: the card table'],
  keepsBooks: ['book', 'Keeps books too', `Every hit of his that gets through puts a mark on you. Every fourth turn he calls them in for ${FACES.tabMinutes} minutes each.`, 'Nora: the rival bookkeeper'],
  tide: ['wave', 'Out of the bay', `Every hit of his costs 1 more for each ${FACES.tideEvery} Undertow you have. Beat him and it drops by ${FACES.tideDrop}.`, 'Nora: the man in the wet coat'],
  absolution: ['heal', 'Absolution', `Gets back ${FIGHT.absolution} whenever a bodyguard falls.`, 'The Deacon, late'],
};
export const TRICK_HELP: [SymId, string, string][] = [...Object.values(TRICKS), ...Object.values(TRAIT_SYMS)].map(([id, name, tip, who]) => [id, name, `(${who}) ${tip}`]);

/** On you: under the TURN and CASH notes. */
export function onMe(f: Fight): Sym[] {
  const out: Sym[] = [];
  if (f.me?.rattled) out.push({ id: 'rattled', n: f.me.rattled, name: 'Rattled', bad: true, tip: `Their hits and stalls cost you half again as much, for ${turns(f.me.rattled)}.` });
  if (f.me?.off) out.push({ id: 'off', n: f.me.off, name: 'Off balance', bad: true, tip: `Your cards hit a quarter softer, for ${turns(f.me.off)}.` });
  if (f.me?.blind) out.push({ id: 'blind', n: f.me.blind, name: 'Blinded', bad: true, tip: `${RULE.blind} ${turns(f.me.blind)} left.` });
  if (f.me?.bleed) out.push({ id: 'bleed', n: f.me.bleed, name: 'Bleeding', bad: true, tip: RULE.bleed });
  if (f.me?.grief) out.push({ id: 'grief', n: f.me.grief, name: 'Grief', bad: true, tip: `${RULE.grief} ${turns(f.me.grief)} left.` });
  if (f.debt) out.push({ id: 'debt', n: f.debt, name: 'You owe', bad: true, tip: `Borrowed time: ${f.debt} minutes come due at the start of your next turn.` });
  if (f.evidenceTax) out.push({ id: 'files', n: `+${f.evidenceTax}`, name: 'Evidence costs more', bad: true, tip: `Evidence cards cost ${f.evidenceTax} more Nerve, this turn only.` });
  if (f.mouthOff) out.push({ id: 'mouth', n: `+${FIGHT.mouthOffMinutes}`, name: 'Mouthed off', bad: true, tip: `The corner boys’ Jabs cost ${FIGHT.mouthOffMinutes} minutes more this turn.` });
  // John, all in (Dec 22)
  if (f.exposed) out.push({ id: 'eye', n: 'x2', name: 'Wide open', bad: true, tip: 'The next hit you take is doubled.' });
  if (f.noCalmTurn === f.turn) out.push({ id: 'nocalm', name: 'Chin out', bad: true, tip: 'You can not gain Calm this turn.' });
  if (f.edgeTurn) out.push({ id: 'edge', n: `+${f.edgeTurn}`, name: 'Edge this turn', tip: `Every hit you land does ${f.edgeTurn} more until you end your turn.` });
  // Pruitt, the survivor (Dec 22)
  if (f.gag) out.push({ id: 'cuffs', n: f.gag, name: 'Gag order', tip: `No hit costs you more than 1 minute, for ${turns(f.gag)}. After that, 1 less Nerve for a turn.` });
  // Ray, the two-step (Dec 22): what he has built, and which side comes next
  if (f.hero === 'ray' && FIGHT.chainSwitch) {
    const bonus = f.standing.some((h) => 'flag' in h && h.flag === 'chainPer1') ? f.chain ?? 0 : Math.floor((f.chain ?? 0) / FIGHT.chainPer);
    if (f.chain) out.push({ id: 'chain', n: f.chain, name: 'Chain', tip: `Every hit you land does ${bonus} more. It grows by 1 each time you change sides, and a hit that costs you minutes cuts it in half.` });
    if (f.bothNext) out.push({ id: 'echo', name: 'Night court', tip: 'The next card you play this turn plays both of its sides.' });
  }
  if ((f.frozen ?? 0) >= f.turn && f.hero === 'nora') out.push({ id: 'steady', name: 'Frozen account', tip: `Nobody can wipe their marks, for ${turns(f.frozen! - f.turn + 1)}.` });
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
export function onThem(b: Enemy, f?: Fight): Sym[] {
  const out: Sym[] = [], s = b.statuses;
  if (b.owed) {
    const worth = f ? owedWorth(f) : 0, cover = b.owed * worth >= b.hp && worth > 0;
    out.push({ id: 'owed', n: worth ? `${b.owed * worth}/${b.hp}` : b.owed, name: cover ? 'He folds this turn' : `Owes ${b.owed}`, tip: worth ? `${b.owed} mark${b.owed === 1 ? '' : 's'} at ${worth} each. ${cover ? 'That covers all he has left: end your turn and he folds.' : `When that reaches the ${b.hp} he has left, he folds at the end of his turn.`} A Wound from him wipes them.` : 'Marks in the ledger. Call them in.' });
  }
  const rattled = s.dazed + s.sweating, off = s.winded + s.flustered;
  if (b.sig) { const [id, name, tip] = TRICKS[b.sig]; out.push({ id, name, tip, bad: true, n: b.sig === 'rhythm' ? `${b.sigN ?? 0}/${EFFECTS.rhythmEvery}` : '' }); }
  for (const t of b.traits) { const s0 = TRAIT_SYMS[t]; if (s0) out.push({ id: s0[0], name: s0[1], tip: s0[2], bad: true, ...(t === 'writesUp' ? { n: `${b.sigN ?? 0}/${FACES.reportAt}` } : t === 'keepsBooks' ? { n: b.sigN ?? 0 } : {}) }); }
  if (b.swiped?.length) out.push({ id: 'grab', name: `Has your ${plainWords(CARDS[b.swiped[0]!.id]?.name ?? 'card')}`, tip: 'Beat him and it comes back, sharpened for tonight.', bad: true });
  if (b.purse) out.push({ id: 'money', n: `$${b.purse}`, name: 'Still in the bag', tip: 'What he is carrying.' });
  if (b.cover) out.push({ id: 'guard', n: b.cover, name: 'Guard', bad: true, tip: RULE.guard });
  if (b.worn) out.push({ id: 'off', n: `-${b.worn}`, name: 'Worn down', tip: `Every hit of his costs you ${b.worn} fewer minutes, all fight.` });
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
  cover: (x) => ({ id: 'guard', n: `+${x.n}`, name: x.all ? 'Guard for all of them' : 'Guard', tip: `${x.all ? 'Each of them blocks' : 'He blocks'} the next ${x.n} damage on your next turn.` }),
  blind: (x) => ({ id: 'blind', n: x.n, name: 'Blinded', tip: `${RULE.blind} For ${turns(x.n)}.` }),
  cut: (x) => ({ id: 'bleed', n: x.n, name: 'Bleeding', tip: `${x.n} minutes at the end of your next turn, then 1 less each turn.` }),
  grief: (x) => ({ id: 'grief', n: x.n, name: 'Grief', tip: `For ${turns(x.n)}: ${RULE.grief}` }),
  enrage: (x) => ({ id: 'edge', n: `+${x.n}`, name: 'Edge', tip: `Every hit of his costs ${x.n} more for the rest of the fight.` }),
  egg: (x) => ({ id: 'edge', n: `+${x.n}`, name: 'Edge for the other one', tip: `Every hit from the man beside him costs ${x.n} more for the rest of the fight.` }),
  drink: (x) => ({ id: 'bottle', n: x.n > 0 ? `+${x.n}` : x.n, name: x.n > 0 ? 'He is buying' : 'Pours it out', tip: `Your Drink goes ${x.n > 0 ? 'up' : 'down'} ${Math.abs(x.n)}.` }),
  swipe: () => ({ id: 'grab', name: 'Takes your best card', tip: 'Beat him to get it back, sharpened for tonight. If he gets away you lose it until dawn.' }),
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
