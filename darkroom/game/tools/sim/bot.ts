// A fight bot for balance checks. It plays like a careful, not brilliant, player:
// each step it tries every card it could play (on every target), looks one play ahead,
// and keeps the play that leaves the fight in the best shape. Then it ends the turn.
// Nothing here is used by the game itself.

import { CARDS, COMBO_CARDS, RETIRED, REWARD_POOL, SPIRE_CARDS, kesslerDeck } from '../../src/data/cards';
import { ENCOUNTERS } from '../../src/data/enemies';
import { alive, faceInst, fightResult, incoming, owedWorth, startFight, stepFight, whyNot, type FightResult } from '../../src/engine/fight';
import { RAY_REWARDS, RAY_STARTING_DECK } from '../../src/data/ray';
import { NORA_REWARDS, NORA_STARTING_DECK } from '../../src/data/nora';
import { FIGHT } from '../../src/data/tuning';
import { JOHN_REWARDS, JOHN_STARTING_DECK } from '../../src/data/john';
import { PRUITT_REWARDS, PRUITT_STARTING_DECK } from '../../src/data/pruitt';
import { resolveInst, worksIn } from '../../src/engine/cards';
import { seedRng, nextInt, type Rng } from '../../src/engine/rng';
import { canCopy } from '../../src/engine/night';
import type { CardDef, CardInst, Fight, FightAction } from '../../src/engine/types';

/** How good a fight state is for Kessler (higher is better). */
function score(f: Fight): number {
  if ((f.outcome as string) === 'won') return 1e6 - f.minutesLost * 10;
  if (f.outcome && (f.outcome as string) !== 'won') return -1e6;
  const foes = alive(f);
  const hpLeft = foes.reduce((s, e) => s + Math.max(0, e.hp) + (e.traits.includes('coat') ? 60 : 0), 0); // the tall man still has two smaller men inside him
  const lost = incoming(f).reduce((s, r) => s + r.lost, 0);
  // Lasting things are worth a little up front: habits in play, Edge and Cool.
  const lasting = f.habitsPlayed.length * 6 + f.edge * 3 + f.cool * 3;
  // Cracking is damage on its way: n + (n - 1) + ... as long as he lasts.
  const cracking = foes.reduce((s, e) => s + Math.min(e.hp, (e.cracking ?? 0) * ((e.cracking ?? 0) + 1) / 2) * 0.8, 0);
  // Nora's Owed marks are damage in the bank (Blackmail calls them in at about 4 a mark); Undertow costs her later.
  const owed = f.hero === 'nora' ? foes.reduce((s, e) => s + Math.min(Math.max(0, e.hp), (e.owed ?? 0) * (owedWorth(f) || 3)), 0) * (FIGHT.owedWorth ? 0.9 : 1) - (f.undertow ?? 0) * 0.3 : 0;
  // Ray's Chain is half a point on every hit to come.
  const chain = f.hero === 'ray' && FIGHT.chainSwitch ? Math.min(20, f.chain ?? 0) * 2 : 0;
  // John: a blackout costs half an hour after, so stay under 10; in the street being drunk is half again the damage every turn to come.
  const dr = f.drink ?? 0, drunk = f.hero === 'john' ? -Math.max(0, dr - 8) * 6 + (f.kind === 'street' ? (dr >= 5 ? 5 : dr) : dr >= 5 ? -4 : 0) : 0;
  // Pruitt: an open line's steps are damage waiting for a Question (about 3 a step); a set Objection is a shield waiting.
  const line = f.hero === 'pruitt' ? (f.line?.open ? 2 + f.line.steps * 2.5 : 0) + (f.set?.length ?? 0) * 4 : 0;
  // ... and the Calm he won't need this turn is partly there the next.
  const spare = f.hero === 'pruitt' && f.kind === 'street' ? Math.min(20, Math.max(0, f.calm - incoming(f).reduce((s, r) => s + r.minutes, 0))) * FIGHT.calmKept * 0.8 : 0;
  return -hpLeft * 1.0 - lost * 1.3 + lasting + cracking + owed + drunk + line + spare + chain + f.hand.length * 0.5;
}

export function candidates(f: Fight): FightAction[] {
  const out: FightAction[] = [];
  const targets = alive(f).map((e) => e.key);
  for (const c0 of f.hand) {
   // Ray's cards: try the side that's up and the other side too.
   for (const face of CARDS[c0.id]?.twin && !c0.turned && f.hero !== 'john' ? (['b', 's'] as const) : [undefined]) {
    const c = face ? faceInst(c0, face) : c0;
    if (whyNot(f, c0, face)) continue;
    const r = resolveInst(c);
    const x = r.cost === 'X' ? f.nerve : undefined;
    const picks = r.def.pick === 'dead'
      ? f.hand.filter((h) => h.uid !== c.uid && !worksIn(CARDS[h.id]!, f.kind)).slice(0, 1).map((h) => h.uid)
      : r.def.pick === 'any' ? [] : undefined;
    for (const t of targets.length > 1 ? targets : [undefined]) {
      for (const mode of r.def.type === 'evidence' || r.def.type === 'memory' ? (['cancel', 'tear'] as const) : [undefined]) {
        out.push({ t: 'play', uid: c.uid, ...(face ? { face } : {}), ...(t !== undefined ? { target: t } : {}), ...(mode ? { mode } : {}), ...(picks ? { picks } : {}), ...(x !== undefined ? { x } : {}) });
      }
    }
   }
  }
  return out;
}

/** Play one whole fight. */
export function playFight(setup: Parameters<typeof playGreedy>[0]): FightResult {
  // Dec 13: the greedy bot stalls out against some interrogations (Vivian, the old self) that plain play wins every time.
  // A competent player would just play the cards: across a table, take the better of the two (fewer minutes when both win).
  let g: FightResult;
  try { g = playGreedy(setup); } catch (e) { // the greedy bot sat behind its Calm for good: count the plain play instead
    const p = playPlain(setup);
    if (process.env.STUCK) console.error(String(e));
    if (!p) throw e;
    return p;
  }
  if (ENCOUNTERS[setup.encounter]?.kind !== 'interrogation' || setup.hero) return g;
  const p = playPlain(setup);
  if (!p) return g;
  if (g.outcome !== 'won' && p.outcome === 'won') return p;
  if (g.outcome === 'won' && p.outcome === 'won' && p.minutes < g.minutes) return p;
  return g;
}
/** The opening state for whoever is playing. */
function openFight(setup: Parameters<typeof playGreedy>[0]): Fight {
  return startFight({ encounter: setup.encounter, deck: setup.deck, rng: seedRng(setup.seed), minutesLeft: 480, loop: setup.loop ?? 1, late: !!setup.late, ...(setup.maxNerve ? { maxNerve: setup.maxNerve } : {}), ...(setup.firstTurnNerve ? { firstTurnNerve: setup.firstTurnNerve } : {}), ...(setup.extra ? { extra: setup.extra } : {}), ...(setup.relics ? { relics: setup.relics, relicN: {}, ringUsed: true, tough: setup.tough ?? 0 } : {}),
    ...(setup.hero === 'ray' ? { hero: 'ray' as const, word: setup.word ?? 0, loyaltyTier: 1, medal: true } : {}),
    ...(setup.hero === 'nora' ? { hero: 'nora' as const, undertow: setup.undertow ?? 0, sightings: setup.sightings ?? 0 } : {}),
    ...(setup.hero === 'john' ? { hero: 'john' as const, drink: setup.drink ?? 4, heat: setup.heat ?? 4, haze: 0, notesBefore: 0, notesLanded: 0, noteSlots: 1, stopNotes: [], flaskFull: false, keepsakes: ['old-flask'] } : {}),
    ...(setup.hero === 'pruitt' ? { hero: 'pruitt' as const, facts: setup.facts ?? 0, holds: setup.holds ?? [], heldOnRecord: false, deacon: setup.deacon ?? 0, friend: setup.friend ?? 0, witness: !!setup.witness, pass: false, memories: [] } : {}) }).state;
}
/** Play every card in hand order, then end the turn. */
function playPlain(setup: Parameters<typeof playGreedy>[0]): FightResult | null {
  let f = openFight(setup);
  for (let t = 0; t < 60 && f.phase === 'player'; t++) {
    for (const c of [...f.hand]) { if (f.phase !== 'player') break; const tgt = alive(f)[0]?.key; const r = stepFight(f, { t: 'play', uid: c.uid, ...(tgt !== undefined ? { target: tgt } : {}) } as FightAction); if (!r.error) f = r.state; }
    if (f.phase === 'player') f = stepFight(f, { t: 'end' }).state;
  }
  return f.phase === 'player' ? null : fightResult(f); // 60 turns without an end: no use as a comparison
}
function playGreedy(setup: { encounter: string; deck: CardInst[]; seed: number; loop?: number; late?: boolean; maxNerve?: number; hero?: 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt'; word?: number; facts?: number; holds?: number[]; deacon?: number; friend?: number; witness?: boolean; undertow?: number; sightings?: number; drink?: number; heat?: number; firstTurnNerve?: number; extra?: { hp?: number }; stance?: 'lean' | 'sit' | 'stand'; relics?: string[]; tough?: number }): FightResult {
  let f = openFight(setup);
  if (setup.stance) { const r = stepFight(f, { t: 'stance', s: setup.stance }); if (!r.error) f = r.state; } // sits one way the whole fight
  let guard = 0;
  while (f.phase === 'player' && guard++ < 1500) {
    const base = score(f);
    let best: { s: number; f: Fight } | null = null;
    for (const a of candidates(f)) {
      const r = stepFight(f, a);
      if (r.error) continue;
      const s = score(r.state);
      if (!best || s > best.s) best = { s, f: r.state };
    }
    if (best && best.s > base - 0.01 && guard < 1490) { f = best.f; continue; }
    f = stepFight(f, { t: 'end' }).state;
  }
  if (f.phase === 'player') throw new Error(`Bot got stuck in ${setup.encounter}: turn ${f.turn}, clock ${f.elapsed}, played ${f.played.slice(-6).map((p) => p.id).join(' ')}`);
  return fightResult(f);
}

export const deckOf = (ids: readonly string[], upgraded = 0): CardInst[] =>
  ids.map((id, i) => ({ uid: i + 1, id, ...(i >= ids.length - upgraded && CARDS[id]!.canUpgrade !== false ? { up: true } : {}) }));

/**
 * A night's deck after `rewards` reward screens. With `choices` on, the bot also uses the old SHARPEN ONE and CUT ONE slips
 * (taken out of the game Dec 11, 2026; kept here to compare):
 * it cuts a Jab when it holds 3+ of them, upgrades its best new card every third reward, and takes a card otherwise.
 */
export function nightDeck(rng: Rng, rewards: number, choices: boolean, stopUpgrades = 0): [CardInst[], Rng] {
  const deck: CardInst[] = kesslerDeck().map((id, i) => ({ uid: i + 1, id }));
  let uid = deck.length + 1;
  const pool = REWARD_POOL.filter((d) => d.paper !== 'silver' && !(NO_COMBO() && isCombo(d)));
  for (let i = 0; i < rewards; i++) {
    const jabs = deck.filter((c) => c.id === 'jab');
    const upAble = deck.filter((c) => !c.up && CARDS[c.id]!.canUpgrade !== false && !CARDS[c.id]!.dirty);
    if (choices && i % 3 === 1 && jabs.length >= 3 && deck.length > 8) { deck.splice(deck.indexOf(jabs[0]!), 1); continue; }
    if (choices && i % 3 === 2 && upAble.length) { upAble.sort((a, b) => value(CARDS[b.id]!) - value(CARDS[a.id]!))[0]!.up = true; continue; }
    const offer: CardDef[] = [];
    for (let k = 0; k < 3; k++) { let j: number; [j, rng] = nextInt(rng, 0, pool.length - 1); offer.push(pool[j]!); }
    offer.sort((a, b) => value(b) - value(a));
    deck.push({ uid: uid++, id: offer[0]!.id });
  }
  let left = stopUpgrades;
  for (let i = deck.length - 1; i >= 0 && left > 0; i--) if (!deck[i]!.up && CARDS[deck[i]!.id]!.canUpgrade !== false && !CARDS[deck[i]!.id]!.dirty) { deck[i]!.up = true; left--; }
  return [deck, rng];
}

/** A rough night's deck: the starting twelve plus `adds` reward cards, drawn like the night's rewards would be. */
export function builtDeck(rng: Rng, adds: number, upgrades: number, lean: 'street' | 'interrogation' | 'mixed', hero: 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt' = 'kessler', copies = 0, copyFor: 'street' | 'interrogation' | 'mixed' = lean): [CardInst[], Rng] {
  // The pawn shop's A COPY (once a visit): the bot buys another of its best copyable card each time.
  const ids = [...(hero === 'ray' ? RAY_STARTING_DECK : hero === 'nora' ? NORA_STARTING_DECK : hero === 'john' ? JOHN_STARTING_DECK : hero === 'pruitt' ? PRUITT_STARTING_DECK : kesslerDeck())];
  const pool0 = (hero === 'ray' ? [...RAY_REWARDS, ...COMBO_CARDS] : hero === 'nora' ? [...NORA_REWARDS, ...COMBO_CARDS] : hero === 'john' ? [...JOHN_REWARDS, ...COMBO_CARDS] : hero === 'pruitt' ? [...PRUITT_REWARDS, ...COMBO_CARDS] : REWARD_POOL).filter((d) => d.paper !== 'silver' && (lean === 'mixed' || d.side === lean || d.side === 'both'));
  // NO_COMBO=1 leaves out the combo cards (Dec 11, 2026), to compare ordinary decks before and after.
  // NO_SPIRE=1: the pool before the Slay the Spire style cards (Dec 22, 2026).
  const pool1 = process.env.NO_SPIRE && hero === 'kessler' ? [...pool0.filter((d) => !SPIRE_CARDS.includes(d)), ...[...RETIRED].map((id) => CARDS[id]!)] : pool0;
  const pool = NO_COMBO() ? pool1.filter((d) => !isCombo(d)) : pool1;
  for (let i = 0; i < adds; i++) {
    // The bot picks the best of three by a plain rule: the most damage or calm per Nerve.
    const offer: CardDef[] = [];
    for (let k = 0; k < 3; k++) { let j: number; [j, rng] = nextInt(rng, 0, pool.length - 1); offer.push(pool[j]!); }
    offer.sort((a, b) => value(b) - value(a));
    ids.push(offer[0]!.id);
  }
  for (let c = 0; c < copies; c++) {
    const best = ids.filter((id) => canCopy({ uid: 0, id }) && (copyFor === 'mixed' || CARDS[id]!.side === copyFor || CARDS[id]!.side === 'both')).sort((x, y) => value(CARDS[y]!) - value(CARDS[x]!))[0];
    if (best) ids.push(best);
  }
  const deck: CardInst[] = ids.map((id, i) => ({ uid: i + 1, id }));
  // Upgrade the newest reward cards first (they are the ones you'd take to the gym).
  let left = upgrades;
  for (let i = deck.length - 1; i >= 0 && left > 0; i--) if (CARDS[deck[i]!.id]!.canUpgrade !== false) { deck[i]!.up = true; left--; }
  return [deck, rng];
}

const NO_COMBO = () => !!process.env.NO_COMBO;
/** The 24 combo cards: the shared ones (family 'returns') and each hero's three. */
const HERO_COMBO = new Set(['r-ride-along', 'r-book-him', 'r-back-on-the-beat', 'n-interest-on-interest', 'n-keep-the-receipt', 'n-call-in-the-whole-debt', 'j-bottoms-up', 'j-last-orders', 'j-same-again', 'p-long-cross', 'p-closing-argument', 'p-back-to-the-witness']);
export const isCombo = (d: CardDef): boolean => d.family === 'returns' || HERO_COMBO.has(d.id);

function value(d: CardDef): number {
  const cost = d.cost === 'X' ? 2 : Array.isArray(d.cost) ? d.cost[0] : d.cost;
  const nums = (d.text.match(/\d+/g) ?? []).map(Number);
  const top = nums.length ? Math.max(...nums.filter((n) => n < 60)) : 4;
  return (top + (d.type === 'habit' ? 8 : 0)) / (cost + 1) - (d.dirty ? 2 : 0);
}

export const STREET_FIGHTS = Object.values(ENCOUNTERS).filter((e) => e.kind === 'street' && e.id !== 'choirboy').map((e) => e.id);
export const TABLE_FIGHTS = ['moreau', 'vivian', 'whitcomb', 'deacon', 'nobody-1'];
