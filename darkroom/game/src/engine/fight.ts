// The fight rules. Nothing here touches the screen: a fight is plain data, and every
// action returns a new fight plus the list of events that happened.

import { CAT, CAT_OFFER, CAT_PAID, CAT_PAW } from '../data/cat';
import { CARDS, REWARD_POOL } from '../data/cards';
import { ENCOUNTERS, ENEMIES, MOREAU_OPENING_LIE } from '../data/enemies';
import { FIGHT, scale } from '../data/tuning';
import { RELIC_N } from '../data/relics';
import { stanceOf } from '../data/stances';
import { SIMPLE, effectsFor, plainWords } from '../data/simplify';
import { EFFECTS } from '../data/effects';
import { FACES } from '../data/faces';
import { resolve, resolveInst, typeIn, worksIn } from './cards';
import { buildEnemy, fillQueue, moveOf, shownMove, whenApplies, type Hour } from './enemies';
import { nextInt, shuffle, type Rng } from './rng';
import type {
  CardDef, CardInst, CardType, Cond, Counter, Effect, Enemy, Event, Face, Fight, FightAction, FightKind, Flag, Ghost, Hero, Move,
  Outcome, Played, Step, Tag, Trigger,
} from './types';

// ---------- starting a fight ----------

export interface FightSetup {
  encounter: string;
  /** Dec 19: the once-a-run fight "in negative" (Kessler): hits give Calm and Calm hits. */
  negative?: boolean;
  /** Dec 22: The hearing (Pruitt) and The lost night (John), once a run each. */
  special?: 'hearing' | 'lostNight' | 'highTide' | 'lesson';
  /** Nora, High tide: the cards the bay had kept, back in her first hand. */
  tideCards?: string[];
  /** Nora, loop 1: the bay doesn't take cards yet. */
  noBay?: boolean;
  /** Ray, loop 1: badges don't clam anyone up or spread the word yet. */
  noWord?: boolean;
  deck: CardInst[];
  rng: Rng;
  /** Minutes on the clock before 6:00. */
  minutesLeft: number;
  late?: boolean;
  loop?: number;
  maxNerve?: number;
  drawPerTurn?: number;
  ambush?: boolean;
  cash?: number;
  keepsakes?: string[];
  /** Memory card ids that join this fight only. */
  memories?: string[];
  /** The suspect was warned earlier tonight: +25% Composure and a lie already told. */
  warned?: boolean;
  /** Another suspect was warned tonight: +10% Composure. */
  wordSpread?: boolean;
  /** Pub gossip: his first two moves are shown. */
  gossip?: boolean;
  firstTurnNerve?: number;
  memoryPlus?: number;
  /** Cards put straight into the first hand (the cigarette case's Smoke). */
  extraHand?: string[];
  /** The run's Guilt tier, 0 low to 3 worst (his old self's voice). */
  guiltTier?: number;
  /** The black cat comes to this fight (Kessler's game). */
  cat?: boolean;
  /** Edge you start with (the cargo hook, in street fights). */
  startEdge?: number;
  /** Changes to the first opponent: more Grit or Composure, and moves added to his cycle, one after every
   * `every` cycle moves (Shaw's remembered moves, his old self's Dirty cards). */
  extra?: { hp?: number; moves?: Move[]; every?: number };
  // ---- Ray Doyle ----
  hero?: Hero;
  /** Word tonight: +1 Composure per Word at the start of every interrogation. */
  word?: number;
  /** Trail marks found tonight. */
  trail?: number;
  /** Opponents (enemy def ids) Kessler already beat tonight. */
  kesslerHurt?: string[];
  /** Loyalty tier 0 low, 1 middle, 2 high. */
  loyaltyTier?: number;
  /** The St. Michael medal is still unused tonight. */
  medal?: boolean;
  // ---- Nora Malone ----
  /** Her Undertow (0 to 100). */
  undertow?: number;
  /** Dewey's trail marks found tonight. */
  sightings?: number;
  /** Old debts: suspects she broke in an earlier loop start owing her (enemy def id -> marks). */
  debts?: Record<string, number>;
  /** Opponents (enemy def ids) who have seen Dewey tonight (Asked after him). */
  sawDewey?: string[];
  // ---- John Doe ----
  /** His Drink (0 to 10), tonight's Heat, blackouts tonight (Haze). */
  drink?: number;
  heat?: number;
  /** John's loop 1: Drink 10 is only Drink 10, he doesn't go under after the fight. */
  noBlackout?: boolean;
  haze?: number;
  /** Notes left tonight before this fight, and notes from last loop that changed Kessler's route. */
  notesBefore?: number;
  notesLanded?: number;
  /** How many cards can be left here as notes this fight. */
  noteSlots?: number;
  /** Notes left at this stop earlier tonight (Dead letter can take one back). */
  stopNotes?: CardInst[];
  /** The hip flask is full (the bar fills it). */
  flaskFull?: boolean;
  // ---- Harold Pruitt ----
  /** Sealed facts on the record; the ones this suspect holds that aren't on it yet; whether one they hold already is. */
  facts?: number;
  holds?: number[];
  heldOnRecord?: boolean;
  /** The Fees columns tonight (0 to 100). */
  deacon?: number;
  friend?: number;
  /** A witness walks with him. */
  witness?: boolean;
  /** Abrams's visitor's pass is unused tonight. */
  pass?: boolean;
  // ---- Exhibits (Kessler; data/relics.ts) ----
  relics?: string[];
  relicN?: Record<string, number>;
  /** The wedding ring has already saved him tonight. */
  ringUsed?: boolean;
  /** Later nights: every opponent has this share more Grit or Composure. */
  tough?: number;
}

/** Does he carry this exhibit? */
export const hasRelic = (f: Fight, id: string): boolean => !!f.relics?.includes(id);
const ding = (id: string, events: Event[]): void => { events.push({ t: 'relic', id }); };
/** A once-a-fight exhibit that hasn't gone off yet. */
export const relicFresh = (f: Fight, id: string): boolean => hasRelic(f, id) && !f.relicDone?.includes(id);
function relicUse(f: Fight, id: string, events: Event[]): void { (f.relicDone ??= []).push(id); ding(id, events); }
/** What a hit on you is worth once the leather belt and the horseshoe have had their say. */
const relicHit = (f: Fight, n: number): number => Math.max(0, Math.min(n - (hasRelic(f, 'leather-belt') ? RELIC_N.belt : 0), hasRelic(f, 'horseshoe') ? RELIC_N.horseshoe : Infinity));
/** The rolled newspaper and the corkscrew: the Calm you will have when they act. */
const paperOn = (f: Fight): boolean => f.calm <= 0 && hasRelic(f, 'rolled-newspaper');
const corkOn = (f: Fight): boolean => f.nerve <= 0 && hasRelic(f, 'corkscrew');
const calmAtEnd = (f: Fight): number => (paperOn(f) ? RELIC_N.paperCalm : f.calm) + (corkOn(f) ? RELIC_N.cork : 0);
/** A counting exhibit goes up by one. True on every `every`th, when it starts again. */
function relicTick(f: Fight, id: string, every: number): boolean {
  const n = ((f.relicN ??= {})[id] ?? 0) + 1;
  f.relicN[id] = n >= every ? 0 : n;
  return n >= every;
}
/** The ashtray: every card burned since the last look hits everyone. */
function ashtray(f: Fight, events: Event[]): void {
  const n = f.burned.length - (f.ashSeen ?? 0);
  f.ashSeen = f.burned.length;
  if (n <= 0 || !hasRelic(f, 'ashtray') || !alive(f).length) return;
  ding('ashtray', events);
  for (let i = 0; i < n; i++) for (const e of alive(f)) hurt(f, e, RELIC_N.ashtray, events);
}
/** Calm, Nerve and Edge from an exhibit, with its jump and the slip that says so. */
function relicCalm(f: Fight, id: string, n: number, events: Event[]): void { f.calm += n; ding(id, events); events.push({ t: 'calm', n, total: f.calm }); }
function relicBuff(f: Fight, id: string, what: 'nerve' | 'edge', n: number, events: Event[]): void { f[what] += n; ding(id, events); events.push({ t: 'buff', what, n }); }
function relicAll(f: Fight, id: string, n: number, events: Event[]): void { ding(id, events); for (const e of alive(f)) hurt(f, e, n, events); }
const fromHand = (f: Fight): Played[] => f.played.filter((p) => p.fromHand);
const isHit = (t: CardType): boolean => t === 'strike' || t === 'pressure' || t === 'strike/pressure';

export function startFight(s: FightSetup): Step<Fight> {
  const enc = ENCOUNTERS[s.encounter];
  if (!enc) throw new Error(`Unknown encounter "${s.encounter}"`);
  const effects = effectsFor(s.hero);
  const hour: Hour = { late: !!s.late, loop: s.loop ?? 1, ...(effects ? { effects } : {}) };
  const events: Event[] = [];
  const baseUid = s.deck.reduce((m, c) => Math.max(m, c.uid), 0) + 1;
  let nextUid = baseUid;
  // An overprinted holy card (Nora's 'fog') doesn't Fade: it raises her Undertow when played instead.
  const cards: CardInst[] = s.deck.map((c) => ({ uid: c.uid, id: c.id, ...(c.up ? { up: true } : {}), ...(c.free ? { free: true } : {}), ...(c.finish ? { finish: c.finish } : {}), ...(c.grow ? { grow: c.grow } : {}), ...(c.finish === 'fog' && s.hero !== 'nora' ? { fades: true } : {}) }));
  for (const id of s.memories ?? []) cards.push({ uid: nextUid++, id, temp: true });
  if (s.relics?.includes('pill-bottle')) cards.push({ uid: nextUid++, id: 'wound', temp: true }); // the bottle of pills' catch
  const [mixed, rng] = shuffle(s.rng, cards);
  // Openers always start in the first hand: they go on top of the draw pile.
  const openers = mixed.filter((c) => resolveInst(c).kw.opener);
  const rest = mixed.filter((c) => !resolveInst(c).kw.opener);

  const f: Fight = {
    kind: enc.kind, encounter: enc.id, rng, turn: 0, phase: 'player', outcome: null,
    ambush: !!s.ambush || enc.type === 'ambush', late: hour.late, loop: hour.loop,
    maxNerve: s.maxNerve ?? FIGHT.nerve, drawPerTurn: s.drawPerTurn ?? FIGHT.draw, nerve: 0, calm: 0, edge: 0, cool: 0,
    hand: [], draw: [...openers, ...rest], discard: [], burned: [], habitsPlayed: [], nextUid, baseUid,
    enemies: [], nextKey: 0,
    minutesLost: 0, elapsed: 0, minutesLeft: s.minutesLeft,
    standing: [], played: [], strikesThisTurn: 0, marks: [], echoNextOfType: [], ghosts: [],
    firstStrikeBonus: 0, nextStrikeBonus: 0, debt: 0, lastMoveMinutes: 0, locksNext: 0, discardsNext: 0,
    evidenceTax: 0, evidenceTaxNext: 0, mouthOff: false, mouthOffNext: false, lawyerIn: null, table: !!enc.table, dug: false, paidOff: false,
    firstTurnNerve: s.firstTurnNerve ?? 0, memoryPlus: s.memoryPlus ?? 0, guiltTier: s.guiltTier ?? 0,
    keepsakes: [...(s.keepsakes ?? [])], usedKeepsakes: [], removed: [],
    caught: [], guilt: 0, heat: 0, cash: s.cash ?? 0, cashStart: s.cash ?? 0, rewardLost: false,
    reinforce: (enc.reinforce ?? []).filter(([, , w]) => !w || ((w.loop === undefined || hour.loop >= w.loop) && (w.late === undefined || w.late === hour.late))).map(([turn, id]) => [turn, id]),
    ...(enc.boss ? { boss: true } : {}), ...(enc.every ? { every: enc.every } : {}),
    ...(s.cat ? { cat: true } : {}), ...(s.negative ? { negative: true } : {}),
    ...(s.relics?.length ? { relics: [...s.relics], relicN: { ...(s.relicN ?? {}) }, ringUsed: !!s.ringUsed } : {}), ...(s.tough ? { tough: s.tough } : {}),
  };
  if (effects) { f.effects = true; f.me = { rattled: 0, off: 0 }; }
  for (const c of f.draw) if (c.grow) (f.grown ??= {})[`u${c.uid}`] = c.grow; // Notches: what it earned earlier tonight
  if (s.startEdge) f.edge = s.startEdge;
  if (hasRelic(f, 'wanted-poster')) f.edge += RELIC_N.posterEdge;
  if (hasRelic(f, 'boxing-gloves')) f.edge += RELIC_N.gloves;
  if (hasRelic(f, 'dead-mans-shoes')) f.drawPerTurn += RELIC_N.shoesDraw;
  if (hasRelic(f, 'voodoo-doll')) f.drawPerTurn += RELIC_N.dollDraw;
  if (hasRelic(f, 'briefcase')) f.drawPerTurn = Math.max(1, f.drawPerTurn - RELIC_N.caseDraw);
  if (hasRelic(f, 'gavel')) f.drawPerTurn += enc.kind === 'interrogation' ? RELIC_N.gavelDraw : -1;
  if (s.hero === 'ray') {
    f.hero = 'ray'; f.chain = f.keepsakes.includes('taped-knuckles') ? 1 : 0; f.chainWas = 0; f.word = 0; f.wordStart = s.word ?? 0;
    f.trail = s.trail ?? 0; f.kesslerHurt = [...(s.kesslerHurt ?? [])]; f.loyaltyTier = s.loyaltyTier ?? 1;
    f.badgeFight = 0; f.streetFight = 0; f.badgeTurn = 0; f.streetTurn = 0; f.turnBack = []; f.switchTurn = 0;
    if (s.noWord) f.noWord = true;
    if (s.medal && f.keepsakes.includes('st-michael')) f.medal = true;
    // His cards start the fight showing the side for this kind of fight: the street side on the street, the badge across a table.
    for (const c of f.draw) if (CARDS[c.id]?.twin) c.showing = enc.kind === 'street' ? 's' : 'b';
  }
  for (const [i, id] of enc.enemies.entries()) {
    const e = buildEnemy(id, f.nextKey++, hour, (enc.scale?.[i] ?? 1) - 1 + (s.warned ? FIGHT.warnedScale : 0) + (s.wordSpread ? FIGHT.wordSpreadScale : 0) + (s.tough ?? 0));
    if (e.traits.includes('asleep')) e.cover = FACES.sleepGuard;
    if (e.traits.includes('loud')) e.seen = 2;
    if (e.traits.includes('rich')) e.cover = FACES.richGuard;
    if (e.traits.includes('leaky')) { e.purse = FACES.purse; f.bagged = true; }
    if (e.traits.includes('framed') && s.guiltTier) { e.verse += s.guiltTier; events.push({ t: 'enraged', enemy: e.key, n: s.guiltTier, now: e.verse }); } // he knows what you are
    if (hasRelic(f, 'red-handkerchief')) e.statuses[e.pool === 'grit' ? 'dazed' : 'sweating'] = RELIC_N.statusTurns;
    if (hasRelic(f, 'broken-glasses')) e.statuses[e.pool === 'grit' ? 'winded' : 'flustered'] = RELIC_N.statusTurns;
    if (e.pool === 'composure' && hasRelic(f, 'love-letter')) { e.maxHp = Math.max(1, Math.ceil(e.maxHp * (1 - RELIC_N.letter))); e.hp = Math.min(e.hp, e.maxHp); }
    f.enemies.push(e);
  }
  if (s.hero === 'nora') {
    f.hero = 'nora'; f.undertow = s.undertow ?? 0; f.undertowStart = f.undertow; f.under = []; f.pressBack = [];
    f.bayAt = f.keepsakes.includes('tide-chart') ? FIGHT.bayAtChart : FIGHT.bayAt;
    if (hasRelic(f, 'poor-box')) { ding('poor-box', events); addUndertow(f, RELIC_N.boxUndertow, events); }
    f.sightings = s.sightings ?? 0; f.blackmailFight = 0; f.entryMore = 0;
    if (s.noBay) f.noBay = true;
    for (const e of f.enemies) {
      // Old debts: the books remember who she broke in an earlier loop.
      const owed = (s.debts?.[e.def] ?? 0) + (hasRelic(f, 'poor-box') ? RELIC_N.boxOwed : 0);
      if (owed) { e.owed = owed; events.push({ t: 'owed', enemy: e.key, n: owed }); }
      if (s.sawDewey?.includes(e.def)) e.sawDewey = true;
    }
    // Her red-ink pen: every fight starts with one line already written.
    const head = f.enemies[0];
    if (head && f.keepsakes.includes('red-pen')) { head.owed = (head.owed ?? 0) + 1; events.push({ t: 'owed', enemy: head.key, n: head.owed }); }
  }
  if (s.hero === 'john') {
    f.hero = 'john'; f.drink = Math.max(0, Math.min(FIGHT.drinkMax - 1, s.drink ?? 0)); f.heatBase = s.heat ?? 0; f.haze = s.haze ?? 0; if (s.noBlackout) f.noBlackout = true;
    f.notesBefore = s.notesBefore ?? 0; f.notesLanded = s.notesLanded ?? 0; f.notes = []; f.noteSlots = s.noteSlots ?? 1;
    f.stopNotes = [...(s.stopNotes ?? [])]; f.takenBack = []; f.soberFight = 0; f.soberTurn = 0; f.flaskFull = !!s.flaskFull;
    syncFaces(f);
  }
  if (s.hero === 'pruitt') {
    f.hero = 'pruitt'; f.line = { open: false, steps: 0 }; f.facts = s.facts ?? 0; f.holds = [...(s.holds ?? [])]; f.heldOnRecord = !!s.heldOnRecord; f.said = [];
    f.deaconBase = s.deacon ?? 0; f.friendBase = s.friend ?? 0; f.deacon = 0; f.friend = 0; f.billFight = 0; f.billTurn = 0; f.leadingTurn = 0; f.set = [];
    f.witness = !!s.witness; f.passReady = !!s.pass && f.keepsakes.includes('visitors-pass'); f.blackjack = f.keepsakes.includes('blackjack');
  }
  if (f.hero === 'ray' && enc.kind === 'interrogation' && f.wordStart) {
    // The word spreads: every badge flashed tonight makes the next suspect readier for him.
    for (const e of f.enemies) if (e.pool === 'composure') { const n = f.wordStart * FIGHT.wordComposure; e.hp += n; e.maxHp += n; }
  }
  const x = s.extra, head = f.enemies[0];
  if (x && head) {
    if (x.hp) { head.hp += x.hp; head.maxHp += x.hp; }
    if (x.moves?.length) {
      const base = head.cycle ?? head.moves.map((m) => m.id), every = x.every ?? base.length, out: string[] = [];
      head.moves.push(...x.moves);
      // One added move after every `every` moves of his own cycle, until each has had its turn.
      for (let i = 0; i < x.moves.length; i++) out.push(...base.slice(0, every), x.moves[i]!.id);
      head.cycle = out;
    }
  }
  if (enc.kind === 'interrogation') {
    const suspect = f.enemies[0]!;
    const def = ENEMIES[suspect.def]!;
    const first = moveOf(suspect, def.openingLie ?? MOREAU_OPENING_LIE);
    const opening = first.lie!;
    const tellOpening = () => suspect.told.push({ id: opening.id, name: first.name, tag: opening.tag, block: opening.block + (opening.perGuard ?? 0) * guards(f) });
    if (s.warned) tellOpening();
    if (suspect.traits.includes('toldBefore')) tellOpening(); // "I've told this before"
    const lawyer = (def.lawyerAfter ?? []).find(([, w]) => whenApplies(w, hour));
    if (lawyer) { f.lawyerIn = lawyer[0]; events.push({ t: 'note', text: `His lawyer is already on the way: he walks out after ${lawyer[0]} turns.` }); }
    if (s.gossip) suspect.seen = 2;
  }
  if (enc.type === 'timed') {
    f.lawyerIn = (enc.turns ?? FIGHT.timedTurns) + (f.hero === 'pruitt' && FIGHT.calmKept ? FIGHT.pruittTimed : 0); f.bolting = true; f.timed = true;
    events.push({ t: 'note', text: `Against the clock: beat ${f.enemies[0]!.name} within ${f.lawyerIn} turns or he gets away.` });
  }
  if (enc.type === 'witness' && enc.witness) {
    f.ward = { name: enc.witness[0], hp: enc.witness[1], max: enc.witness[1] };
    events.push({ t: 'note', text: `Keep ${f.ward.name} standing: some of their hits go at the witness. Your Calm covers them too.` });
  }
  if (s.special === 'hearing') {
    f.hearing = FIGHT.hearingTurns;
    events.push({ t: 'note', text: `The hearing: nothing you do hurts ${f.enemies[0]!.name}. Last ${FIGHT.hearingTurns} turns and you win.` });
  }
  if (s.special === 'lostNight') {
    f.lostNight = true;
    for (const e of f.enemies) { e.hp = Math.ceil(e.hp * FIGHT.lostNightHp); e.verse += FIGHT.lostNightEdge; }
    events.push({ t: 'note', text: `The lost night: ${f.enemies[0]!.name} is already hurt, and hits ${FIGHT.lostNightEdge} harder for it.` });
  }
  if (s.special === 'highTide') {
    f.highTide = true;
    for (const e of f.enemies) { e.maxHp = Math.ceil(e.maxHp * FIGHT.highTideHp); e.hp = e.maxHp; }
    f.maxNerve += FIGHT.highTideNerve; f.drawPerTurn = FIGHT.handLimit;
    for (const id of s.tideCards ?? []) if (f.hand.length < FIGHT.handLimit) f.hand.push({ uid: f.nextUid++, id, temp: true, free: true });
    events.push({ t: 'note', text: `High tide: ten cards every turn and ${FIGHT.highTideNerve} more Nerve. Whatever is still in your hand when the turn ends, the bay keeps for the fight.` });
  }
  if (s.special === 'lesson') {
    f.lesson = true;
    events.push({ t: 'note', text: `His father\u2019s lesson: Shaw only hits when you play the same side twice, or let a turn go by without changing sides. ${FIGHT.lessonHit} minutes each time.` });
  }
  if (f.negative) events.push({ t: 'note', text: 'In negative: everything is the other way round. Cards that hit give you Calm. Calm cards hit him.' });
  rollMoves(f, events);
  for (const id of s.extraHand ?? []) f.hand.push({ uid: f.nextUid++, id, temp: true });

  if (f.ambush) {
    // Caught cold: they act first and your first hand is half a hand.
    f.drawLess = (f.drawLess ?? 0) + Math.ceil(f.drawPerTurn / 2);
    events.push({ t: 'note', text: 'Ambush: they act first, and you start with half a hand.' });
    if (hasRelic(f, 'cigar-tin')) { f.calm = RELIC_N.tinCalm; ding('cigar-tin', events); } // it is already in his pocket when they jump him
    enemyPhase(f, events);
  }
  if (!settle(f, events)) beginTurn(f, events);
  return { state: f, events };
}

// ---------- reading a fight ----------

export const alive = (f: Fight): Enemy[] => f.enemies.filter((e) => !e.gone);
/** Bodyguards still standing at the Deacon's table. */
export const guards = (f: Fight): number => (f.table ? f.enemies.filter((e) => !e.gone && e.pool === 'grit').length : 0);
/** At the Deacon's table a card can only reach one side: street cards the bodyguards, interrogation cards him. */
export function tableTarget(f: Fight, c: { id: string }, wanted: Enemy | undefined): Enemy | undefined {
  if (!f.table) return wanted ?? alive(f)[0];
  const side = CARDS[c.id]?.side;
  const pool = side === 'street' ? 'grit' : side === 'interrogation' ? 'composure' : null;
  if (!pool) return wanted ?? alive(f)[0];
  return wanted && wanted.pool === pool ? wanted : alive(f).find((e) => e.pool === pool);
}
const enemyByKey = (f: Fight, key: number | undefined): Enemy | undefined => alive(f).find((e) => e.key === key);
const flagTotal = (f: Fight, flag: Flag): number => f.standing.reduce((s, h) => ('flag' in h && h.flag === flag ? s + h.n : s), 0);
const hasFlag = (f: Fight, flag: Flag): boolean => f.standing.some((h) => 'flag' in h && h.flag === flag);
const allCards = (f: Fight): CardInst[] => [...f.hand, ...f.draw, ...f.discard];
export const woundsInDeck = (f: Fight): number => allCards(f).filter((c) => c.id === 'wound').length;

/** Damage a card has gained: every copy of it this fight, plus this one copy. */
export const grownOf = (f: Fight, id: string, uid: number): number => (f.grown?.[id] ?? 0) + (f.grown?.[`u${uid}`] ?? 0);
function counter(f: Fight, c: Counter, ctx?: Ctx): number {
  switch (c) {
    case 'otherStrikes': return ctx ? ctx.strikesBefore : f.strikesThisTurn;
    case 'minutesLost': return f.minutesLost;
    case 'timesHurt': return f.timesHurt ?? 0;
    case 'liesCaught': return f.caught.length;
    case 'lastMoveMinutes': return f.lastMoveMinutes;
    case 'composureLost': { const e = ctx?.target ?? alive(f)[0]; return e ? e.maxHp - Math.max(0, e.hp) : 0; }
    case 'dazed': case 'sweating': case 'winded': case 'flustered':
      return ctx?.target ? ctx.target.statuses[c] : Math.max(0, ...alive(f).map((e) => e.statuses[c]));
    case 'calmNow': return calmReal(f);
    case 'cardsPlayed': return f.played.filter((p) => p.fromHand).length;
    case 'held': return ctx?.held ?? 0;
    case 'edgeNow': return f.edge + (f.edgeTurn ?? 0);
    case 'chain': return f.chain ?? 0;
    case 'trail': return (f.trail ?? 0) + flagTotal(f, 'trailPlus');
    case 'badgeFight': return f.badgeFight ?? 0;
    case 'streetFight': return f.streetFight ?? 0;
    case 'badgeTurn': return f.badgeTurn ?? 0;
    case 'streetTurn': return f.streetTurn ?? 0;
    case 'preventedTurn': return f.calm;
    case 'switchTurn': return f.switchTurn ?? 0;
    case 'enemies': return alive(f).length;
    case 'owed': { const e = ctx?.target && !ctx.target.gone ? ctx.target : alive(f)[0]; return e?.owed ?? 0; }
    case 'undertow': return f.undertow ?? 0;
    case 'under': return f.under?.length ?? 0;
    case 'sightings': return f.sightings ?? 0;
    case 'turnsPassed': return f.turn;
    case 'blackmailFight': return f.blackmailFight ?? 0;
    case 'drink': return f.drink ?? 0;
    case 'heatNow': return heatNow(f);
    case 'haze': return f.haze ?? 0;
    case 'notesTonight': return (f.notesBefore ?? 0) + (f.notes ?? []).reduce((a, x) => a + x.n, 0);
    case 'notesLanded': return f.notesLanded ?? 0;
    case 'soberTurn': return f.soberTurn ?? 0;
    case 'soberFight': return f.soberFight ?? 0;
    case 'facts': return (f.facts ?? 0) + (f.said?.length ?? 0);
    case 'factsHere': return f.heldOnRecord || (f.said?.length ?? 0) > 0 ? 1 : 0;
    case 'steps': return f.line?.open ? f.line.steps : 0;
    case 'billFight': return f.billFight ?? 0;
    case 'deacon': return feesNow(f, 'deacon');
    case 'friend': return feesNow(f, 'friend');
    case 'fees': return feesNow(f, 'deacon') + feesNow(f, 'friend');
    case 'witness': return f.witness ? 1 : 0;
    case 'strikesOwned': return allCards(f).filter((c) => typeIn(CARDS[c.id]!, 'street') === 'strike' && c.uid !== ctx?.card.uid).length;
    case 'pairs': return f.hand.filter((c) => f.hand.some((o) => o !== c && o.id === c.id)).length;
    case 'grown': return ctx ? grownOf(f, ctx.card.id, ctx.card.uid) : 0;
  }
}

// ---------- Ray's two-sided cards ----------

/** Which side of a two-sided card is up in the hand: a turned-over card only has its other side. */
export const faceOf = (c: CardInst): Face => c.turned ?? c.showing ?? 'b';
/** The copy as the side being played: same uid, the side's own card id. */
export function faceInst(c: CardInst, face?: Face): CardInst {
  const def = CARDS[c.id];
  const want = c.turned ?? face ?? c.showing ?? def?.face;
  if (!def?.twin || def.face === want) return c;
  return { ...c, id: def.twin };
}
const isTwo = (c: CardInst): boolean => !!CARDS[c.id]?.twin;

// ---------- John Doe: Drink, the hand's sober and drunk text, Heat ----------

/** Heat right now: the night's, plus what this fight has added. */
export const heatNow = (f: Fight): number => Math.max(0, Math.min(10, (f.heatBase ?? 0) + f.heat));
/** Does John's hand read drunk text right now? (Drink 5 or more; 3 with Pickled; never on a lucid turn.) */
export function johnDrunk(f: Fight): boolean {
  if (f.hero !== 'john' || f.lucidTurn === f.turn) return false;
  return (f.drink ?? 0) >= (hasFlag(f, 'pickled') ? FIGHT.pickledAt : FIGHT.drunkAt);
}
/** The Calm that is really his: without what only counts this turn (Play dead). */
const calmReal = (f: Fight): number => Math.max(0, f.calm - (f.calmLoose ?? 0));
/** What one hit or stall costs after everything the two builds do to it (Dec 22): Pruitt wears them down and gags them,
 *  John's glass jaw and his drink make it worse. The preview and the real thing both go through here. */
function taken(f: Fight, e: Enemy, n0: number): number {
  let n = Math.max(0, n0 - (e.worn ?? 0));
  if (n > 0) n += flagTotal(f, 'glassJaw');
  if (johnDrunk(f)) n = Math.max(0, scale(n, FIGHT.drunkTake) - (hasRelic(f, 'ice-bucket') ? RELIC_N.ice : 0));
  return f.gag ? Math.min(n, 1) : n;
}
/** The man you see twice: two of him while John is drunk. */
export const seenAs = (f: Fight, e: Enemy): number => (e.traits.includes('double') && johnDrunk(f) ? 2 : 1);
/** Turn every napkin to the text Drink says (a Neat card, Charlie's ink, always reads sober). */
function syncFaces(f: Fight): void {
  if (f.hero !== 'john') return;
  const face: Face = johnDrunk(f) ? 's' : 'b';
  for (const c of [...f.hand, ...f.draw, ...f.discard]) if (isTwo(c)) c.showing = c.finish === 'solar' ? 'b' : face;
}
function addDrink(f: Fight, n: number, events: Event[]): void {
  if (f.hero !== 'john' || !n) return;
  if (n > 0 && hasFlag(f, 'wagon')) { events.push({ t: 'note', text: 'On the wagon: Drink can\u2019t rise this fight.' }); return; }
  const was = f.drink ?? 0, drunk = johnDrunk(f);
  f.drink = Math.max(0, Math.min(FIGHT.drinkMax, was + n));
  if (n > 0 && f.drink >= FIGHT.drinkMax && relicFresh(f, 'pledge')) { relicUse(f, 'pledge', events); f.drink = RELIC_N.pledge; events.push({ t: 'note', text: `The temperance medal: Drink stops at ${RELIC_N.pledge}.` }); }
  if (f.drink === was) return;
  if (f.drink > was && hasFlag(f, 'bottomsUp')) f.strikeBoost = (f.strikeBoost ?? 0) + flagTotal(f, 'bottomsUp');
  if (f.drink > was) fire(f, 'drinkUp', events);
  if (f.drink > was && hasRelic(f, 'wine-cork')) relicCalm(f, 'wine-cork', RELIC_N.wineCork, events);
  const now = johnDrunk(f);
  events.push({ t: 'drink', n: f.drink - was, now: f.drink, ...(now !== drunk ? { flipped: now ? 'drunk' as const : 'sober' as const } : {}) });
  if (now !== drunk && hasRelic(f, 'cocktail-shaker') && f.shakerTurn !== f.turn) { f.shakerTurn = f.turn; ding('cocktail-shaker', events); drawCards(f, RELIC_N.shaker, events); }
  if (f.drink >= FIGHT.drinkMax && !f.blackoutAfter && !f.noBlackout) {
    f.blackoutAfter = true;
    events.push({ t: 'note', text: 'The room goes soft at the edges. He fights on, but when this is over, he\u2019s going under.' });
  }
  syncFaces(f);
}

/** The black glove is still on: the next Dirty card costs no Nerve and no minutes. */
export const gloveOn = (f: Fight): boolean => hasRelic(f, 'black-glove') && !f.gloveUsed;
/** What a copy costs to play right now (for Ray, on the side given, or the side that's up). */
export function cardCost(f: Fight, c0: CardInst, face?: Face): number | 'X' {
  return relicCost(f, c0, face)[0];
}
/** The price once the exhibits have cut it, and the once-a-fight one that paid (it is spent when the card is played). */
function relicCost(f: Fight, c0: CardInst, face?: Face): [number | 'X', string?] {
  let n = costNow(f, c0, face);
  if (!f.relics || n === 'X' || n <= 0) return [n];
  if (hasRelic(f, 'briar-pipe') && !fromHand(f).length) n -= RELIC_N.pipe;
  if (hasRelic(f, 'developing-tray') && f.turn === 1 && c0.up) n -= RELIC_N.tray;
  if (n <= 0) return [0];
  if (relicFresh(f, 'case-envelope') && resolveInst(faceInst(c0, face)).def.type === 'evidence') return [0, 'case-envelope'];
  if (n >= RELIC_N.ace && relicFresh(f, 'marked-ace')) return [0, 'marked-ace'];
  return [n];
}
function costNow(f: Fight, c0: CardInst, face?: Face): number | 'X' {
  const c = faceInst(c0, face);
  const r = resolveInst(c);
  if (c0.turned && r.def.turnedFree) return 0;
  if (r.def.face === 'b' && hasFlag(f, 'thirdBadgeFree') && ((f.badgeFight ?? 0) + 1) % 3 === 0) return 0;
  if (r.def.type === 'wound' || c.free) return 0;
  if (f.freeNow?.includes(c0.uid)) return 0; // came back to your hand under Sleight of hand (or Back to the witness)
  if (r.cost === 'X') return 'X';
  if (r.def.dirty && hasFlag(f, 'dirtyFree')) return 0;
  if (r.def.dirty && gloveOn(f)) return 0; // the black glove
  if (r.def.billable && hasFlag(f, 'handThatFeeds') && !f.billTurn) return 0;
  let n = r.cost;
  if (r.def.costLess) n -= Math.floor(counter(f, r.def.costLess.c) / r.def.costLess.every);
  if (typeIn(r.def, f.kind) === 'evidence') n += f.evidenceTax;
  if (r.def.dirty) n -= f.dirtyDiscount ?? 0;
  if (c.finish === 'fog') n -= 1; // a fogged print costs 1 less (and Fades)
  n -= f.discount ?? 0;
  n -= f.cheaperNow?.[c0.uid] ?? 0;
  return Math.max(0, n);
}

/** The lie a suspect is showing right now, real or made, if any. */
export function shownLie(f: Fight, e: Enemy): { id: string | null; tag: Tag; name: string } | null {
  if (e.cancelled || e.gone) return null;
  const m = shownMove(e);
  if (m.lie) return { id: m.lie.id, tag: m.lie.tag, name: m.name };
  const made = e.madeLie ?? (hasFlag(f, 'polygraph') ? e.usualTag : null);
  return made ? { id: null, tag: made, name: m.name } : null;
}

const tagMatches = (f: Fight, cardTag: Tag, lieTag: Tag): boolean => cardTag === 'any' || hasFlag(f, 'anyTag') || (cardTag !== 'none' && cardTag === lieTag);

/** What an Evidence card with this tag could do against this suspect right now. */
export function evidenceOptions(f: Fight, e: Enemy, tag: Tag): { cancel: boolean; tear: number } {
  const lie = shownLie(f, e);
  return { cancel: !!lie && tagMatches(f, tag, lie.tag), tear: e.told.findIndex((t) => tagMatches(f, tag, t.tag)) };
}

/** What each opponent's shown move will cost you if you end the turn now, in the order they act. */
/** Coyle's shown Rally, for the preview of what is coming. */
const rallyShown = (f: Fight): number => alive(f).reduce((s, e) => s + (e.cancelled ? 0 : shownMove(e).fx.reduce((t, x) => t + (x.k === 'rally' ? x.n : 0), 0)), 0);
/** What a Stall costs: his Edge on top (only enrage gives a suspect any), softer if he's Off balance, half again if you're Rattled. */
function stallOf(f: Fight, e: Enemy, base: number): number {
  let n = base + (f.effects ? e.verse : 0);
  if (e.statuses.flustered > 0) n = scale(n, FIGHT.windedMult);
  return taken(f, e, f.me?.rattled ? scale(n, FIGHT.dazedMult) : n);
}
export interface Incoming { enemy: number; minutes: number; lost: number; wound: boolean; noCalm: boolean; witness?: boolean }
/** Protect a witness: does this enemy's hit go at the witness? Hunters go for a witness with fewer minutes left than you; the rest on even turns. */
export function atWitness(f: Fight, e: Enemy): boolean {
  const w = f.ward;
  if (!w || w.down) return false;
  if (e.traits.includes('hunter')) return w.hp <= FIGHT.knockoutAt - f.minutesLost;
  return f.turn % 2 === 0;
}
export function incoming(f: Fight): Incoming[] {
  let calm = calmAtEnd(f), exposed = !!f.exposed;
  const out: Incoming[] = [];
  for (const e of alive(f)) {
    const m = shownMove(e);
    const row: Incoming = { enemy: e.key, minutes: 0, lost: 0, wound: false, noCalm: false };
    out.push(row);
    if (e.cancelled || e.skipNext || e.rewind || (e.cracking ?? 0) >= e.hp) continue; // Cracking finishes him before he moves
    if (atWitness(f, e)) row.witness = true;
    for (const x of m.fx) {
      if (x.k === 'hit') {
        let n = x.n + (x.perWound ?? 0) * woundsInDeck(f) + (x.perTab ? x.perTab * (e.sigN ?? 0) + (e.sigN ? e.verse : 0) : e.verse);
        let noCalm = !!x.noCalm;
        if (e.def === 'hired-muscle' && m.id === 'swing' && e.windup) { n *= 2; row.wound = true; }
        if (e.def === 'dockhand') n += rallyShown(f);
        if (e.traits.includes('vig')) n += FIGHT.vigPerTurn * Math.max(0, f.turn - 1);
        if (e.traits.includes('bounty')) n += heatNow(f);
        if (e.traits.includes('tide')) n += Math.floor((f.undertow ?? 0) / FACES.tideEvery);
        if (e.def === 'corner-boy' && m.id === 'jab' && f.mouthOff) n += FIGHT.mouthOffMinutes;
        if (m.id === 'cut' && e.feint) noCalm = true;
        if (e.statuses.winded > 0) n = scale(n, FIGHT.windedMult);
        if (f.kind === 'interrogation' && f.stance) n = Math.max(0, n + stanceOf(f.hero, f.stance).hurt); // how you sit: his words land harder or softer (data/stances.ts)
        if (f.hero === 'john' && hasFlag(f, 'punchDrunk')) n = Math.max(0, n - flagTotal(f, 'punchDrunk') * Math.floor((f.drink ?? 0) / 3));
        if (f.me?.rattled && !row.witness) n = scale(n, FIGHT.dazedMult);
        if (!row.witness) n = relicHit(f, taken(f, e, n)); // then the belt and the horseshoe
        if (x.wound) row.wound = true;
        if (noCalm) row.noCalm = true;
        for (let i = 0; i < (x.times ?? 1) * seenAs(f, e); i++) {
          const n1 = exposed && n > 0 && !row.witness ? n * 2 : n;
          if (n1 > n) exposed = false;
          const stop = noCalm ? 0 : Math.min(calm, x.halfCalm ? Math.floor(n1 / 2) : n1);
          calm -= stop; row.minutes += n1; row.lost += n1 - stop;
        }
      } else if (x.k === 'stall') {
        const n = stallOf(f, e, x.n);
        const stop = Math.min(calm, n);
        calm -= stop; row.minutes += n; row.lost += n - stop;
      } else if (x.k === 'wound') row.wound = true;
    }
    if (row.witness) { row.lost = 0; row.wound = false; } // it lands on the witness, not on you
  }
  return out;
}

/** Why this copy can't be played right now, or null if it can. */
const cardCostOk = (f: Fight, c: CardInst): boolean => { const k = cardCost(f, c); return k === 'X' || k <= f.nerve; };

export function whyNot(f: Fight, c0: CardInst, face?: Face): string | null {
  if (f.phase !== 'player') return 'The fight is over';
  const c = faceInst(c0, face);
  const r = resolveInst(c);
  if (r.def.blank) return 'This side is crossed out';
  if (r.def.needEmptyDraw && f.draw.length) return 'Your draw pile must be empty';
  if (f.hero === 'john' && r.def.type === 'memory' && johnDrunk(f)) return 'A ring and a smear: he can\u2019t read it drunk';
  if (r.def.needTrail && counter(f, 'trail') < r.def.needTrail) return `Needs Trail ${r.def.needTrail}`;
  if (r.def.needSightings && counter(f, 'sightings') < r.def.needSightings) return `Needs ${r.def.needSightings} Sightings`;
  const pays = r.fx.find((e) => e.k === 'cash' && e.n < 0);
  if (pays && pays.k === 'cash' && f.cash < -pays.n) return 'Not enough cash';
  if (c.locked) return "Held down: can't be played this turn";
  if (r.def.type === 'wound') return hasFlag(f, 'scarTissue') && f.kind === 'street' ? null : "A Wound can't be played";
  if (f.table && r.def.side === 'street' && r.def.type !== 'doubt') return guards(f) ? (cardCostOk(f, c) ? null : 'Not enough Nerve') : 'No bodyguard left to hit';
  if (!worksIn(r.def, f.kind) && !flashes(f, r.def)) return r.def.type === 'doubt' ? "A Doubt can't be played" : `Doesn't work in ${f.kind === 'street' ? 'a street fight' : 'an interrogation'}`;
  if (hasRelic(f, 'padlock') && fromHand(f).length >= RELIC_N.padlock) return `The padlock: ${RELIC_N.padlock} cards a turn`;
  const cost = cardCost(f, c);
  if (cost !== 'X' && cost > f.nerve) return 'Not enough Nerve';
  if (f.kind === 'interrogation' && f.stance === 'stand') {
    const st = stanceOf(f.hero, 'stand');
    if (f.hero === 'ray' ? r.def.face === 's' : f.hero !== 'nora' && f.hero !== 'pruitt' && r.def.type === 'calm') return `${st.name.charAt(0)}${st.name.slice(1).toLowerCase()}: ${f.hero === 'ray' ? 'no street sides' : 'no Calm cards'}`;
  }
  if (r.kw.sellOut && !sellable(f, c).length) return 'Sell out: you need a real card in your hand to burn';
  if (r.def.type === 'objection' && (f.set?.length ?? 0) >= objectionsMax(f)) return `${objectionsMax(f)} Objections set already`;
  if (r.fx.some((e) => e.k === 'withdraw') && !f.set?.length) return 'No Objection set to take back';
  if (r.fx.some((e) => e.k === 'reopen') && (f.rephrased || !f.lineWas || f.line?.open)) return f.rephrased ? 'Once a fight' : f.line?.open ? 'A line is open' : 'No broken line to reopen';
  if (r.fx.some((e) => e.k === 'slip' || e.k === 'uniformIn') && (f.boss || !!f.hearing || !!f.highTide || !!f.lesson || f.encounter === 'shaw' || f.encounter === 'choirboy')) return 'Not against him';
  const mem = r.fx.find((e) => e.k === 'memory');
  if (mem && mem.k === 'memory') {
    const ok = alive(f).some((e) => shownLie(f, e)?.id === mem.lie || e.told.some((t) => t.id === mem.lie));
    if (!ok) return 'Its lie is not on the table yet';
  }
  return null;
}

/** Cards a Sell out card could burn: any other real card in hand (not a Wound, Doubt or Regret). */
export function sellable(f: Fight, c: CardInst): CardInst[] {
  return f.hand.filter((h) => h !== c && !['wound', 'doubt'].includes(resolveInst(h).def.type));
}

export interface FightResult {
  /** Cards to sharpen for the night (the Fence gave them back), and whether the cash came out of the bagman's bag. */
  sharpened?: number[];
  bagged?: boolean;
  outcome: Outcome;
  /** Minutes the fight took off the clock (3 per turn plus every minute lost). */
  minutes: number;
  minutesLost: number;
  turns: number;
  guilt: number;
  heat: number;
  cashDelta: number;
  /** Cards that stay in the deck after the fight (Wounds). */
  newCards: CardInst[];
  /** Lies caught honestly: each can become a memory. */
  honestLies: string[];
  reward: boolean;
  /** Cards (by uid) that left the deck for good during the fight. */
  removed: number[];
  /** Extra damage a copy earned for the rest of the night, by uid (Notches). */
  notched?: Record<number, number>;
  /** Whitcomb's envelope ended it: no clue, no memory, no card. */
  paidOff: boolean;
  /** Ray: Word this fight added, and whether the St. Michael medal was spent. */
  word?: number;
  medalUsed?: boolean;
  /** Nora: the Undertow at the end, Blackmail played, whether a win was a clean break, cards the bay took. */
  undertow?: number;
  blackmail?: number;
  clean?: boolean;
  under?: number;
  /** John: Drink at the end, a blackout when the fight ends, notes left here, notes taken back, the flask used. */
  drink?: number;
  blackout?: boolean;
  notes?: NonNullable<Fight['notes']>;
  takenBack?: number[];
  flaskUsed?: boolean;
  /** Pruitt: sealed facts said this fight (they go on the record), what the Fees columns gained, the visitor's pass used. */
  said?: number[];
  deacon?: number;
  friend?: number;
  passUsed?: boolean;
}

export function fightResult(f: Fight): FightResult {
  if (!f.outcome) throw new Error('The fight is not over');
  const piles = [...f.hand, ...f.draw, ...f.discard, ...f.burned, ...f.habitsPlayed, ...(f.turnBack ?? []), ...(f.under ?? []), ...(f.pressBack ?? []), ...(f.set ?? [])];
  return {
    ...(f.hero === 'ray' ? { word: f.word ?? 0, medalUsed: !!f.medalUsed } : {}),
    ...(f.hero === 'john' ? { drink: f.drink ?? 0, blackout: !!f.blackoutAfter, notes: [...(f.notes ?? [])], takenBack: [...(f.takenBack ?? [])], flaskUsed: f.usedKeepsakes.includes('old-flask') } : {}),
    ...(f.hero === 'pruitt' ? { said: [...(f.said ?? [])], deacon: f.deacon ?? 0, friend: f.friend ?? 0, passUsed: !!f.passUsed } : {}),
    ...(f.hero === 'nora' ? { undertow: f.undertow ?? 0, blackmail: f.blackmailFight ?? 0, clean: !!f.cleanBreak || !f.blackmailFight, under: f.under?.length ?? 0 } : {}),
    outcome: f.outcome, minutes: f.elapsed, minutesLost: f.minutesLost, turns: f.turn,
    guilt: f.guilt, heat: f.heat, cashDelta: f.cash - f.cashStart,
    newCards: piles.filter((c) => c.uid >= f.baseUid && !c.temp).map((c) => ({ uid: c.uid, id: c.id })),
    honestLies: f.paidOff ? [] : [...new Set(f.caught.filter((c) => c.honest && c.lie).map((c) => c.lie!))],
    reward: f.outcome === 'won' && !f.rewardLost && !f.paidOff,
    removed: [...f.removed, ...f.enemies.flatMap((e) => (e.swiped ?? []).map((c) => c.uid))],
    ...(f.sharpened?.length ? { sharpened: [...f.sharpened] } : {}), ...(f.bagged ? { bagged: true } : {}),
    ...(f.notched ? { notched: { ...f.notched } } : {}),
    paidOff: f.paidOff,
  };
}

// ---------- the one way in: an action ----------

export function stepFight(fight: Fight, action: FightAction): Step<Fight> {
  const f = structuredClone(fight);
  const events: Event[] = [];
  const fail = (error: string): Step<Fight> => ({ state: fight, events: [], error });
  if (f.phase !== 'player') return fail('The fight is over');

  if (action.t === 'end') {
    endTurn(f, events);
    return { state: f, events };
  }

  if (action.t === 'stance') {
    // Stances (Gameplay.md): only across the interrogation table, once a turn, no Nerve.
    if (f.kind !== 'interrogation') return fail('Only across the table');
    if (f.stance === action.s) return fail('Already');
    if (f.stanceTurn === f.turn) return fail('Once a turn');
    f.stance = action.s; f.stanceTurn = f.turn;
    events.push({ t: 'stance', s: action.s });
    return { state: f, events };
  }

  // ---- Ray ----
  if (action.t === 'flip') {
    if (f.hero === 'john') return fail('He doesn\u2019t pick: the drink does');
    const c = f.hand.find((h) => h.uid === action.uid);
    if (!c || !isTwo(c)) return fail('That card has only one side');
    if (c.turned) return fail('It came back turned over: only this side now');
    c.showing = faceOf(c) === 'b' ? 's' : 'b';
    return { state: f, events };
  }
  if (action.t === 'keep') {
    if (!f.keepsakes.includes(action.id) || f.usedKeepsakes.includes(action.id)) return fail('Not now');
    if (action.id === 'whistle') {
      f.usedKeepsakes.push('whistle');
      events.push({ t: 'keepsake', id: 'whistle' });
      if ((f.loyaltyTier ?? 1) === 0) events.push({ t: 'say', who: 'ray', text: 'I blow it. The street stays empty. The whistle was his. So were the men.' });
      else { f.uniform = true; events.push({ t: 'say', who: 'uniform', text: 'Doyle! I got this one.' }); }
      return { state: f, events };
    }
    const c = f.hand.find((h) => h.uid === action.uid);
    if (!c || !isTwo(c)) return fail('Pick a two-sided card in your hand');
    f.usedKeepsakes.push('pencil');
    (f.swapped ??= []).push(c.uid);
    events.push({ t: 'keepsake', id: 'pencil' }, { t: 'note', text: `${CARDS[c.id]!.name}: the two sides swap numbers for this fight.` });
    return { state: f, events };
  }
  if (action.t === 'ray-item') {
    if (action.id === 'speed-loader') {
      f.nerve += FIGHT.speedLoader;
      events.push({ t: 'say', who: 'ray', text: 'Two more in the cylinder. Click, click.' }, { t: 'buff', what: 'nerve', n: FIGHT.speedLoader });
      return { state: f, events };
    }
    if (action.id === 'smelling-salts') {
      for (const pile of [f.hand, f.discard, f.draw]) {
        const k = pile.findIndex((c) => c.id === 'wound');
        if (k < 0) continue;
        const [c] = pile.splice(k, 1);
        f.removed.push(c!.uid);
        events.push({ t: 'say', who: 'ray', text: 'Ammonia straight up the nose. The room comes back with a bang.' });
        return { state: f, events };
      }
      return fail('You have no Wound to clear');
    }
    if (f.kind !== 'street' || f.boss || f.encounter === 'shaw' || f.encounter.startsWith('shaw')) return fail('Not here');
    for (const e of alive(f)) { e.gone = 'fled'; events.push({ t: 'fled', enemy: e.key }); }
    f.rewardLost = true; f.heat += FIGHT.handcuffsHeat;
    events.push({ t: 'say', who: 'ray', text: "I cuff him to the drainpipe. He'll be there till morning. So will his story." }, { t: 'heat', n: FIGHT.handcuffsHeat, why: 'Handcuffs' });
    settle(f, events);
    return { state: f, events };
  }

  // ---- Nora ----
  if (action.t === 'nora-keep') {
    if (f.hero !== 'nora' || !f.keepsakes.includes(action.id) || f.usedKeepsakes.includes(action.id)) return fail('Not now');
    f.usedKeepsakes.push(action.id);
    events.push({ t: 'keepsake', id: action.id });
    if (action.id === 'funeral-card') {
      // Dewey's funeral card: call in what's owed at half value, without his book (no Undertow).
      const t = enemyByKey(f, (action as { target?: number }).target) ?? alive(f).find((e) => (e.owed ?? 0) > 0) ?? alive(f)[0];
      if (t) callIn(f, t, FIGHT.funeralPerMark, 0, { card: { id: 'funeral-card', up: false, uid: -3 }, type: f.kind === 'street' ? 'strike' : 'pressure', dirty: false, ghost: false, x: 0, target: t, strikesBefore: f.strikesThisTurn, bonus: 0, picks: [], depth: 0 }, events);
      events.push({ t: 'say', who: 'nora', text: '"In loving memory." I call it in in his name. Not the Deacon\'s.' });
    } else {
      // The rosary: the water goes down a little, and what the bay took this turn comes back.
      addUndertow(f, -FIGHT.rosary, events);
      const back = f.under?.find((c) => c.uid === f.bayLast);
      if (back) { f.under = f.under!.filter((c) => c !== back); f.hand.push(back); events.push({ t: 'bay', uid: back.uid, back: true }); }
      events.push({ t: 'say', who: 'nora', text: 'The beads, worn flat. Somebody prayed it to the bone. I pray it a little further.' });
    }
    settle(f, events);
    return { state: f, events };
  }
  if (action.t === 'nora-item') {
    if (f.hero !== 'nora') return fail('Not now');
    if (action.id === 'candle-stub') {
      f.nerve += FIGHT.candleStub;
      events.push({ t: 'say', who: 'nora', text: 'Two more lit off the stub. The wax burns my fingers.' }, { t: 'buff', what: 'nerve', n: FIGHT.candleStub });
      return { state: f, events };
    }
    if (action.id === 'sealed-envelope') {
      const t = enemyByKey(f, action.target) ?? alive(f)[0];
      if (!t) return fail('Nobody to hand it to');
      oweMarks(f, t, FIGHT.envelopeOwed, events);
      events.push({ t: 'say', who: 'nora', text: "I hand it across. He doesn't open it. He knows what's in it." });
      return { state: f, events };
    }
    if (action.id === 'holy-water') {
      for (const pile of [f.hand, f.discard, f.draw]) {
        const k = pile.findIndex((c) => c.id === 'wound');
        if (k < 0) continue;
        const [c] = pile.splice(k, 1);
        f.removed.push(c!.uid);
        events.push({ t: 'say', who: 'nora', text: 'Cold on the cut. Father Keane would call it a waste of a blessing.' });
        return { state: f, events };
      }
      return fail('You have no Wound to clear');
    }
    if (f.kind !== 'street' || f.boss) return fail('Not here');
    for (const e of alive(f)) { e.gone = 'fled'; events.push({ t: 'fled', enemy: e.key }); }
    f.rewardLost = true;
    addUndertow(f, FIGHT.hushMoney, events);
    events.push({ t: 'say', who: 'nora', text: "I fold the Deacon's money into his hand. He goes. The water comes up to my waist." });
    settle(f, events);
    return { state: f, events };
  }

  // ---- John ----
  if (action.t === 'john-keep') {
    if (f.hero !== 'john' || !f.keepsakes.includes(action.id) || f.usedKeepsakes.includes(action.id)) return fail('Not now');
    if (action.id === 'old-flask' && !f.flaskFull) return fail('Empty. The bar fills it');
    f.usedKeepsakes.push(action.id);
    events.push({ t: 'keepsake', id: action.id });
    if (action.id === 'old-flask') {
      events.push({ t: 'say', who: 'john', text: 'A swig from the flask. Somebody\u2019s initials scratched off the bottom. Courage, and a card.' });
      addDrink(f, FIGHT.flaskDrink, events);
      drawCards(f, 1, events);
    } else if (action.id === 'peppermints') {
      f.lucidTurn = f.turn;
      events.push({ t: 'say', who: 'john', text: 'Two peppermints. The waitress says they hide it. For a minute, they do.' });
    } else {
      f.believeNext = true;
      events.push({ t: 'say', who: 'john', text: 'Her handkerchief, lace. I hold it like a man with a nice house. The next thing I say, they\u2019ll believe.' });
    }
    syncFaces(f);
    settle(f, events);
    return { state: f, events };
  }
  if (action.t === 'john-item') {
    if (f.hero !== 'john') return fail('Not now');
    if (action.id === 'aspirin') {
      for (const pile of [f.hand, f.discard, f.draw]) {
        const k = pile.findIndex((c) => c.id === 'wound');
        if (k < 0) continue;
        const [c] = pile.splice(k, 1);
        f.removed.push(c!.uid);
        events.push({ t: 'say', who: 'john', text: 'Two aspirin, dry. They taste like the inside of a church.' });
        return { state: f, events };
      }
      return fail('You have no Wound to clear');
    }
    const coffee = action.id === 'black-coffee';
    events.push({ t: 'say', who: 'john', text: coffee ? 'Black coffee, scalding. The room stops tilting.' : 'A pint of rye, quick. The room starts tilting again. Good.' });
    addDrink(f, coffee ? -FIGHT.coffeeDrink : FIGHT.ryeDrink, events);
    settle(f, events);
    return { state: f, events };
  }

  // ---- Pruitt ----
  if (action.t === 'pruitt-keep') {
    if (f.hero !== 'pruitt' || !f.keepsakes.includes(action.id) || f.usedKeepsakes.includes(action.id)) return fail('Not now');
    const e = enemyByKey(f, action.target) ?? alive(f)[0];
    if (!e) return fail('Nobody there');
    if (action.id === 'cigarette-case' && e.cancelled) return fail('That move is already off');
    f.usedKeepsakes.push(action.id);
    events.push({ t: 'keepsake', id: action.id });
    if (action.id === 'cigarette-case') {
      e.cancelled = true;
      events.push({ t: 'move', enemy: e.key, move: shownMove(e).id, name: shownMove(e).name, cancelled: true }, { t: 'say', who: 'pruitt', text: 'I offer him a smoke. Nobody talks while they\u2019re lighting up.' });
    } else {
      e.seen = Math.max(e.seen, 3);
      f.rng = fillQueue(e, e.seen, f.rng, alive(f).length === 1, events);
      events.push({ t: 'peek', enemy: e.key, seen: e.seen }, { t: 'say', who: 'pruitt', text: 'I look at him over the top of the half-moons. A judge\u2019s trick. It works on everybody.' });
    }
    return { state: f, events };
  }
  if (action.t === 'pruitt-item') {
    if (f.hero !== 'pruitt') return fail('Not now');
    if (action.id === 'aspirin-bottle') {
      f.nerve += FIGHT.aspirinBottle;
      events.push({ t: 'say', who: 'pruitt', text: 'Two more, dry. The tin rattles fuller.' }, { t: 'buff', what: 'nerve', n: FIGHT.aspirinBottle });
      return { state: f, events };
    }
    if (action.id === 'iodine') {
      for (const pile of [f.hand, f.discard, f.draw]) {
        const k = pile.findIndex((c) => c.id === 'wound');
        if (k < 0) continue;
        const [c] = pile.splice(k, 1);
        f.removed.push(c!.uid);
        events.push({ t: 'say', who: 'pruitt', text: 'Iodine. I make a noise a lawyer shouldn\u2019t make in public.' });
        return { state: f, events };
      }
      return fail('You have no Wound to clear');
    }
    if (f.kind !== 'street' || f.boss || f.encounter === 'shaw' || f.encounter === 'choirboy') return fail('Not here');
    for (const e of alive(f)) { e.gone = 'fled'; events.push({ t: 'fled', enemy: e.key }); }
    f.rewardLost = true;
    addFees(f, FIGHT.deaconsEnvelope, 0);
    events.push({ t: 'say', who: 'pruitt', text: 'I hand him the Deacon\u2019s envelope. He weighs it, nods, and leaves. I\u2019ve seen judges do the same thing.' });
    settle(f, events);
    return { state: f, events };
  }

  if (action.t === 'watch') {
    if (!f.keepsakes.includes('pocket-watch')) return fail("You don't have the pocket watch");
    if (f.usedKeepsakes.includes('pocket-watch')) return fail('The pocket watch has been used this fight');
    const e = enemyByKey(f, action.target) ?? alive(f)[0];
    if (!e) return fail('Nobody to rewind');
    const m = shownMove(e);
    if (e.cancelled || !m.fx.some((x) => x.k === 'hit' || x.k === 'stall')) return fail('That move costs you no minutes');
    f.usedKeepsakes.push('pocket-watch');
    e.rewind = true;
    events.push({ t: 'keepsake', id: 'pocket-watch' }, { t: 'note', text: `Rewind: ${e.name}'s ${m.name} misses.` });
    return { state: f, events };
  }
  if (action.t === 'notebook') {
    if (f.kind !== 'interrogation') return fail('The notebook only works in an interrogation');
    if (!f.keepsakes.includes('notebook')) return fail("You don't have the notebook");
    if (f.usedKeepsakes.includes('notebook')) return fail('The notebook has been used this fight');
    const picked = enemyByKey(f, action.target);
    const e = picked && picked.pool === 'composure' ? picked : alive(f).find((x) => x.pool === 'composure');
    const opts = e ? evidenceOptions(f, e, 'any') : { cancel: false, tear: -1 };
    if (!e || (!opts.cancel && opts.tear < 0)) return fail('There is no lie to catch');
    f.usedKeepsakes.push('notebook'); // no Guilt any more (Dec 18)
    events.push({ t: 'keepsake', id: 'notebook' });
    catchLie(f, e, 'any', 0, { card: { id: 'notebook', up: false, uid: -1 }, type: 'evidence', dirty: true, ghost: false, x: 0, target: e, strikesBefore: 0, bonus: 0, mode: action.mode, picks: [], depth: 0 }, events);
    settle(f, events);
    return { state: f, events };
  }
  if (action.t === 'hymnal') { // Dec 18: once a fight, the last card you played this turn plays again, free
    if (!f.keepsakes.includes('hymnal')) return fail("You don't have the hymnal");
    if (f.usedKeepsakes.includes('hymnal')) return fail('The hymnal has been used this fight');
    const p = [...f.played].reverse().find((x) => x.fromHand && x.type !== 'wound' && x.type !== 'objection');
    if (!p) return fail('Play a card first: the hymnal plays it again');
    f.usedKeepsakes.push('hymnal');
    events.push({ t: 'keepsake', id: 'hymnal' });
    replay(f, { id: p.id, up: p.up, x: p.x, target: p.target }, events);
    settle(f, events);
    return { state: f, events };
  }
  if (action.t === 'dig') {
    if (f.dug) return fail('You already drew an extra card this turn');
    if (f.nerve < FIGHT.digNerve) return fail('Not enough Nerve');
    if (f.hand.length >= FIGHT.handLimit) return fail('Your hand is full');
    if (!f.draw.length && !f.discard.length) return fail('No cards left to draw');
    f.nerve -= FIGHT.digNerve; f.dug = true;
    events.push({ t: 'note', text: `You dig for a card: ${FIGHT.digNerve} Nerve.` });
    drawCards(f, 1, events);
    settle(f, events);
    return { state: f, events };
  }
  if (action.t === 'item') {
    if (action.id === 'coffee') {
      // drunk on the spot: 1 Nerve right now, instead of the slow kind you drink on the map
      f.nerve += 1;
      events.push({ t: 'note', text: 'Coffee, drunk standing up.' }, { t: 'buff', what: 'nerve', n: 1 });
      return { state: f, events };
    }
    if (action.id === 'bandage') {
      for (const pile of [f.hand, f.discard, f.draw]) {
        const k = pile.findIndex((c) => c.id === 'wound');
        if (k < 0) continue;
        const [c] = pile.splice(k, 1);
        f.removed.push(c!.uid);
        events.push({ t: 'note', text: 'Bandage: a Wound is gone for good.' });
        return { state: f, events };
      }
      return fail('You have no Wound to bandage');
    }
    if (f.kind !== 'street') return fail('Not in an interrogation');
    for (const e of alive(f)) { e.gone = 'fled'; events.push({ t: 'fled', enemy: e.key }); }
    f.rewardLost = true;
    f.heat += 2; f.guilt += 1;
    events.push({ t: 'note', text: 'The snub nose comes out. They scatter.' }, { t: 'heat', n: 2, why: 'Snub nose 38' }, { t: 'guilt', n: 1, why: 'Snub nose 38' });
    settle(f, events);
    return { state: f, events };
  }

  const i = f.hand.findIndex((c) => c.uid === action.uid);
  if (i < 0) return fail('That card is not in your hand');
  const card = f.hand[i]!;

  if (action.t === 'lighter') {
    if (!f.keepsakes.includes('lighter')) return fail("You don't have the lighter");
    if (f.usedKeepsakes.includes('lighter')) return fail('The lighter has been used this fight');
    f.usedKeepsakes.push('lighter');
    f.hand.splice(i, 1);
    f.burned.push(card);
    events.push({ t: 'keepsake', id: 'lighter' }, { t: 'burn', uid: card.uid, id: card.id, why: 'lighter' });
    fireBurns(f, events, 0);
    ashtray(f, events);
    if (settle(f, events)) return { state: f, events };
    drawCards(f, 1, events); // burn one, draw one (the person, Dec 18: "simple and useful")
    return { state: f, events };
  }

  if (action.face === 'both') {
    if (!f.keepsakes.includes('pitch-pipe') || f.usedKeepsakes.includes('pitch-pipe')) return fail('Both sides takes the pitch pipe, once a fight');
    if (card.turned || !isTwo(card)) return fail('Only a card with both sides up');
    const okB = whyNot(f, card, 'b'), okS = whyNot(f, card, 's');
    if (okB && okS) return fail(okB);
  } else {
    const no = whyNot(f, card, action.face);
    if (no) return fail(no);
  }
  if (resolveInst(card).kw.sellOut && !sellable(f, card).some((c) => c.uid === action.picks?.[0])) return fail('Pick a real card from your hand to burn');
  const habits = [...f.standing]; // a habit doesn't answer its own card
  const blood = f.hand.filter((c) => c.id === 'bad-blood').length; // the curse: every card costs a minute while you hold it
  playFromHand(f, card, action, events);
  if (alive(f).length && !f.outcome) { fireBurns(f, events, 0); fire(f, 'play', events, undefined, habits); }
  if (blood && !f.outcome) lose(f, blood * FIGHT.badBlood, 0, 'Bad blood', events);
  if (f.relics && !f.outcome) {
    afterPlay(f, events);
    if (hasRelic(f, 'bent-nail') && relicTick(f, 'bent-nail', RELIC_N.nail)) { f.nerve++; ding('bent-nail', events); events.push({ t: 'buff', what: 'nerve', n: 1 }); }
    if (hasRelic(f, 'dice') && isHit(f.played.filter((p) => p.fromHand).at(-1)?.type ?? 'calm') && f.played.filter((p) => p.fromHand && isHit(p.type)).length === RELIC_N.dice) { f.edge++; ding('dice', events); events.push({ t: 'buff', what: 'edge', n: 1 }); }
    if (hasRelic(f, 'handcuffs') && f.played.filter((p) => p.fromHand).at(-1)?.type === 'evidence') { f.calm += RELIC_N.keyCalm; ding('handcuffs', events); events.push({ t: 'calm', n: RELIC_N.keyCalm, total: f.calm }); }
    ashtray(f, events);
  }
  if (f.cat && f.catPaw === card.uid && !f.outcome) { // the black cat pays for following its paw
    f.catPaw = undefined; f.nerve += CAT.pawNerve;
    events.push({ t: 'cat', text: CAT_PAID, paid: true }, { t: 'buff', what: 'nerve', n: CAT.pawNerve });
  }
  // Momentum: every 4th card played from the hand in a turn gives Nerve back.
  if (hasFlag(f, 'momentum') && !f.outcome) { const k = counter(f, 'cardsPlayed'); if (k > 0 && k % 4 === 0) { const n = flagTotal(f, 'momentum'); f.nerve += n; events.push({ t: 'buff', what: 'nerve', n }); } }
  settle(f, events);
  return { state: f, events };
}

/** The exhibits that watch what you play. */
function afterPlay(f: Fight, events: Event[]): void {
  const mine = fromHand(f), last = mine.at(-1);
  if (!last) return;
  if (last.cost === 0 && last.type !== 'wound' && hasRelic(f, 'mint-tin')) relicCalm(f, 'mint-tin', RELIC_N.mint, events);
  if (isHit(last.type) && hasRelic(f, 'revolver-cylinder') && relicTick(f, 'revolver-cylinder', RELIC_N.cylinder)) relicAll(f, 'revolver-cylinder', RELIC_N.cylinderHit, events);
  if (mine.length % RELIC_N.dominoCards === 0 && hasRelic(f, 'domino')) relicAll(f, 'domino', RELIC_N.domino, events);
  if (last.type === 'evidence' && hasRelic(f, 'black-ledger')) { f.ledger = true; ding('black-ledger', events); }
  if (mine.length === RELIC_N.typeCards && hasRelic(f, 'typewriter')) { ding('typewriter', events); drawCards(f, 1, events); }
  if (hasRelic(f, 'guitar') && !f.guitarDone && new Set(mine.map((p) => p.type)).size >= RELIC_N.kinds) { f.guitarDone = true; ding('guitar', events); drawCards(f, RELIC_N.kindsDraw, events); }
}

// ---------- playing cards ----------

interface Ctx {
  card: { id: string; up: boolean; uid: number };
  type: CardType;
  dirty: boolean;
  ghost: boolean;
  x: number;
  target: Enemy | undefined;
  strikesBefore: number;
  /** Bonus damage waiting for this card's next hit (a cancelled lie, the first Strike after Play possum). */
  bonus: number;
  mode?: 'cancel' | 'tear';
  picks: number[];
  depth: number;
  /** A solarized print once 30 minutes are lost this fight: +50% to its numbers. */
  solar?: boolean;
  /** Turns the played copy stayed in hand (0 for echoes). */
  held?: number;
  /** Ray: the side played, whether it came back by Turnover, and swapped numbers (the pencil stub). */
  face?: Face;
  turned?: boolean;
  fx?: Effect[];
  /** The matchbox: this play hits twice as hard. */
  matchbox?: boolean;
  /** John: this card ignores Nobody believes a drunk. */
  believed?: boolean;
}

function playFromHand(f: Fight, card: CardInst, action: Extract<FightAction, { t: 'play' }>, events: Event[]): void {
  // Ray's cards: play the side asked for (or the side that's up). The pitch pipe plays both, for one cost.
  const court = f.hero === 'ray' && !!f.bothNext && !!CARDS[card.id]?.twin && CARDS[card.id]!.type !== 'habit' && !CARDS[card.id]!.blank && !CARDS[CARDS[card.id]!.twin!]!.blank;
  if (court) f.bothNext = false;
  const both = (action.face === 'both' || court) && f.hero !== 'john';
  let face: Face | undefined = both ? 'b' : (action.face as Face | undefined);
  if (f.hero === 'john') {
    // John doesn't pick a side: Drink does. Lucid: once a turn, the first card reads sober.
    face = card.finish === 'solar' || !johnDrunk(f) ? 'b' : 's';
    if (face === 's' && hasFlag(f, 'lucid') && f.lucidUsed !== f.turn) { face = 'b'; f.lucidUsed = f.turn; }
    // Nobody believes a drunk: drunk-text Evidence cancels nothing. Believed (her handkerchief), in his face, or the first
    // time with the church key, it reads sober.
    if (face === 's' && CARDS[card.id]?.type === 'evidence') {
      if (f.believeNext || f.stance === 'lean') face = 'b';
      else if (f.keepsakes.includes('church-key') && !f.keyUsed) { face = 'b'; f.keyUsed = true; events.push({ t: 'keepsake', id: 'church-key' }); }
    }
  }
  const pc = faceInst(card, face);
  const r = resolveInst(pc);
  const [cost, freeBy] = relicCost(f, card, face);
  if (freeBy) relicUse(f, freeBy, events);
  const x = cost === 'X' ? Math.max(0, Math.min(action.x ?? f.nerve, f.nerve)) : 0;
  const paid = cost === 'X' ? x : cost;
  f.nerve -= paid;
  f.discount = 0; // Get mean's discount goes on the next card, whatever it is
  // Combo cards: a returned copy's 0 cost, discount and Quick hands bonus last for its next play only.
  const boost = f.returnBonus?.[card.uid] ?? 0;
  if (f.freeNow) f.freeNow = f.freeNow.filter((u) => u !== card.uid);
  if (f.cheaperNow) delete f.cheaperNow[card.uid];
  if (f.returnBonus) delete f.returnBonus[card.uid];
  // Double down was played before this card: this one plays twice.
  const dbl = (f.doubleNext ?? 0) > 0;
  const held = card.held ?? 0;
  delete card.held;
  f.hand.splice(f.hand.indexOf(card), 1);
  (f.playedAll ??= {})[card.id] = (f.playedAll[card.id] ?? 0) + 1;
  const target = tableTarget(f, pc, enemyByKey(f, action.target));
  events.push({ t: 'play', uid: card.uid, id: pc.id, up: r.up, cost: paid });
  if (f.me?.grief && f.played.filter((p) => p.fromHand).length >= EFFECTS.griefAfter) lose(f, EFFECTS.griefMinutes, 0, 'Grief', events);
  for (const e of alive(f)) if (e.sig === 'rhythm') { // the Choirboy answers every fourth card
    e.sigN = (e.sigN ?? 0) + 1;
    if (e.sigN < EFFECTS.rhythmEvery) continue;
    e.sigN = 0;
    const stop = Math.min(f.calm, EFFECTS.rhythmMinutes);
    f.calm -= stop;
    events.push({ t: 'sig', enemy: e.key, id: 'rhythm', n: EFFECTS.rhythmMinutes });
    lose(f, EFFECTS.rhythmMinutes - stop, stop, 'In time', events, e.key);
  }
  if (f.hero === 'nora') {
    // Standing order: the first card each turn puts 1 Owed.
    if (hasFlag(f, 'firstOwes') && f.played.filter((p) => p.fromHand).length === 0) { const t = target ?? alive(f)[0]; if (t) oweMarks(f, t, flagTotal(f, 'firstOwes'), events); }
    // Blackmail pulls her down; an overprinted card (the printer's secret) does too.
    if (r.def.blackmail !== undefined) { f.blackmailFight = (f.blackmailFight ?? 0) + 1; addUndertow(f, Math.max(0, r.def.blackmail + (f.kind === 'interrogation' ? (f.stance === 'sit' ? -FIGHT.stanceBonus : f.stance === 'stand' ? FIGHT.stanceBonus : 0) : 0)), events); }
    if (card.finish === 'fog') addUndertow(f, FIGHT.overprint, events);
  }

  if (f.hero === 'pruitt') {
    if (r.def.billable) { f.billFight = (f.billFight ?? 0) + 1; f.billTurn = (f.billTurn ?? 0) + 1; }
    // An Objection is Set: face-down until the opponent's shown move matches.
    if (r.def.type === 'objection') {
      f.played.push({ uid: card.uid, id: card.id, up: r.up, cost: paid, x: 0, target: -1, fromHand: true, type: 'objection' });
      (f.set ??= []).push(card);
      events.push({ t: 'set', uid: card.uid, id: card.id });
      return;
    }
  }

  // A Wound played through Scar tissue.
  if (r.def.type === 'wound') {
    f.played.push({ uid: card.uid, id: card.id, up: false, cost: 0, x: 0, target: target?.key ?? -1, fromHand: true, type: 'wound' });
    if (target) hurt(f, target, flagTotal(f, 'scarTissue') + f.edge, events);
    f.burned.push(card);
    events.push({ t: 'burn', uid: card.uid, id: card.id, why: 'played' });
    return;
  }

  const glove = !!r.def.dirty && gloveOn(f);
  if (glove) { f.gloveUsed = true; ding('black-glove', events); }
  if (r.def.timeCost && !glove) { lose(f, r.def.timeCost, 0, `${r.def.name}'s cost`, events); fire(f, 'selfHurt', events); }
  // Dirty prices (Dec 18): the shakes cost Nerve next turn; Heat goes on the night's meter (0-5 for Kessler, so it counts double here).
  if (r.def.shakes) { f.nerveNext = (f.nerveNext ?? 0) - r.def.shakes; events.push({ t: 'shakes', n: r.def.shakes, why: r.def.name }); }
  if (r.def.heatCost) { f.heat += r.def.heatCost * (!f.hero || f.hero === 'kessler' ? 2 : 1); events.push({ t: 'heat', n: r.def.heatCost, why: r.def.name }); }
  // Sell out: another real card from the hand burns to pay for it.
  if (r.kw.sellOut) {
    const sold = f.hand.find((h) => h.uid === action.picks?.[0]);
    if (sold) { f.hand.splice(f.hand.indexOf(sold), 1); f.burned.push(sold); events.push({ t: 'burn', uid: sold.uid, id: sold.id, why: 'sold out' }); }
  }
  const turned = !!card.turned;
  const sides = both ? [pc, faceInst(card, 's')].filter((c) => !whyNot({ ...f, nerve: 99 }, c)) : [pc];
  if (court) events.push({ t: 'note', text: `Night court: both sides of ${r.def.name}.` });
  else if (both) { f.usedKeepsakes.push('pitch-pipe'); events.push({ t: 'keepsake', id: 'pitch-pipe' }); }
  let type: CardType = 'calm';
  for (const side of sides) {
    const rs = resolveInst(side);
    const flash = flashes(f, rs.def);
    type = flash ? (f.kind === 'street' ? 'calm' : 'pressure') : typeIn(rs.def, f.table && rs.def.side === 'street' ? 'street' : f.kind);
    const firstFromHand = !f.played.some((p) => p.fromHand);
    const matchbox = isHit(type) && hasRelic(f, 'matchbox') && relicTick(f, 'matchbox', RELIC_N.matchbox);
    if (matchbox) ding('matchbox', events);
    const bullet = isHit(type) && relicFresh(f, 'spent-bullet') ? RELIC_N.bullet : 0;
    if (bullet) relicUse(f, 'spent-bullet', events);
    const ledger = isHit(type) && f.ledger ? RELIC_N.ledger : 0;
    if (ledger) { f.ledger = false; ding('black-ledger', events); }
    const spike = isHit(type) && hasRelic(f, 'paper-spike') && paid >= RELIC_N.spikeCost ? RELIC_N.spike : 0;
    if (spike) ding('paper-spike', events);
    const rec: Played = { uid: card.uid, id: side.id, up: rs.up, cost: paid, x, target: target?.key ?? -1, fromHand: true, type };
    f.played.push(rec);
    const ghost: Ghost = { id: side.id, up: rs.up, x, target: rec.target };

    if (firstFromHand && hasFlag(f, 'secondTake')) queueGhost(f, ghost, events);
    if (isHit(type) && relicFresh(f, 'hand-mirror')) { relicUse(f, 'hand-mirror', events); queueGhost(f, ghost, events); }
    const want = f.echoNextOfType.indexOf(type);
    if (want >= 0) { f.echoNextOfType.splice(want, 1); queueGhost(f, ghost, events); }

    if (f.hero === 'ray' && rs.def.face) { sideStep(f, rs.def.face, !!rs.def.anySide, events); raySide(f, rs.def.face, rs.def, target, events); }
    const solar = card.finish === 'solar' && f.minutesLost >= FIGHT.solarizedAfter;
    const swapFx = f.swapped?.includes(card.uid) ? swapNumbers(card, rs.def.face!) : undefined;
    const believed = !!rs.kw.believed || (f.hero === 'john' && !!f.believeNext);
    if (f.hero === 'john') f.believeNext = false;
    const ctx = (ghost: boolean, depth: number): Ctx => ({ ...(matchbox && !ghost ? { matchbox } : {}), card: { id: side.id, up: rs.up, uid: card.uid }, type, dirty: !ghost && !!rs.def.dirty, ghost, x, target: ghost ? tableTarget(f, side, enemyByKey(f, action.target)) : target, strikesBefore: f.strikesThisTurn, bonus: ghost ? 0 : boost + bullet + ledger + spike, mode: action.mode, picks: ghost ? [] : action.picks ?? [], depth, solar: solar && f.hero !== 'john', held, face: rs.def.face, turned, believed, ...(swapFx ? { fx: swapFx } : {}), ...(flash ? { fx: [f.kind === 'street' ? { k: 'calm', n: flashWorth(f) } : { k: 'dmg', n: flashWorth(f) }] as Effect[] } : {}) });
    if (flash) events.push({ t: 'flash', face: rs.def.face!, n: flashWorth(f) });
    runCard(f, ctx(false, 0), events);
    if (dbl && type !== 'habit' && f.doubleNext && !f.outcome) {
      f.doubleNext--;
      events.push({ t: 'note', text: `Double down: ${rs.def.name} plays again.` });
      runCard(f, ctx(true, 1), events);
    }
    if (f.hero === 'john' && rs.def.face === 'b') { f.soberTurn = (f.soberTurn ?? 0) + 1; f.soberFight = (f.soberFight ?? 0) + 1; }
    // A double-exposed print (or Ray's carbon copy): its effect repeats the first time it's played each fight.
    if (card.finish === 'double' && !f.outcome && !(f.doubled ?? []).includes(card.uid)) {
      (f.doubled ??= []).push(card.uid);
      events.push({ t: 'note', text: `${r.def.name} ${f.hero === 'ray' ? 'has a carbon copy' : 'is double-exposed'}: it plays again.` });
      runCard(f, ctx(true, 1), events);
    }
    // Coin toss: turned over, it plays twice.
    if (turned && rs.def.turnedTwice && !f.outcome) runCard(f, ctx(true, 1), events);
  }

  // Turnover: after one side is played, the card comes back next turn showing the other side, once.
  if (r.kw.turnover && !turned && !both) {
    card.turned = (r.def.face === 'b' ? 's' : 'b');
    delete card.showing;
    (f.turnBack ??= []).push(card);
    return;
  }
  delete card.turned; delete card.showing;
  // John's Notes: left at this stop for Kessler instead of discarded, while note slots remain.
  if (f.hero === 'john' && r.kw.note && !action.noNote && (f.notes ?? []).length < (f.noteSlots ?? 0)) {
    let n = 1 + (hasFlag(f, 'postscript') ? 1 : 0);
    const dbl = f.standing.findIndex((h) => 'flag' in h && h.flag === 'noteDouble');
    if (dbl >= 0) { f.standing.splice(dbl, 1); n++; }
    (f.notes ??= []).push({ uid: card.uid, id: card.id, ...(card.up ? { up: true } : {}), n, ...(r.kw.sure ? { sure: true } : {}), ...(r.kw.signed ? { signed: true } : {}) });
    f.burned.push(card);
    events.push({ t: 'noteLeft', uid: card.uid, id: card.id, n });
    fire(f, 'note', events);
    return;
  }
  if (type === 'habit') f.habitsPlayed.push(card);
  else if (r.kw.burn) { f.burned.push(card); events.push({ t: 'burn', uid: card.uid, id: card.id, why: 'played' }); }
  else {
    f.discard.push(card);
    // Old reliable comes back by itself; Back pocket brings back the first card costing 2 or more each turn.
    if (r.kw.comeback) returnToHand(f, card, events);
    else if (hasFlag(f, 'backPocket') && paid >= 2 && f.backPocketTurn !== f.turn && returnToHand(f, card, events)) f.backPocketTurn = f.turn;
  }
}

// ---------- combo cards: cards that come back to your hand (Dec 11, 2026) ----------

/** Most times one copy can come back to your hand in a turn: two returns can't go round forever. */
export const RETURNS_A_TURN = 2;
const returner = (id: string): boolean => !!CARDS[id]?.kw?.returns;

/** A copy in the discard pile goes back to your hand, if the hand has room and it hasn't come back twice this turn. */
function returnToHand(f: Fight, c: CardInst, events: Event[], o: { show?: Face; free?: boolean; cheaper?: number } = {}): boolean {
  const k = f.discard.indexOf(c);
  if (k < 0 || f.hand.length >= FIGHT.handLimit) return false;
  const times = (f.returned ??= {})[c.uid] ?? 0;
  if (times >= RETURNS_A_TURN) return false;
  f.discard.splice(k, 1);
  f.hand.push(c);
  f.returned[c.uid] = times + 1;
  if (o.show && isTwo(c) && f.hero !== 'john') { c.showing = o.show; delete c.turned; }
  if (o.free || hasFlag(f, 'sleight')) (f.freeNow ??= []).push(c.uid);
  if (o.cheaper) (f.cheaperNow ??= {})[c.uid] = (f.cheaperNow[c.uid] ?? 0) + o.cheaper;
  if (hasFlag(f, 'quickHands')) (f.returnBonus ??= {})[c.uid] = (f.returnBonus[c.uid] ?? 0) + flagTotal(f, 'quickHands');
  events.push({ t: 'add', id: c.id, to: 'hand' }, { t: 'note', text: `${resolveInst(faceInst(c)).def.name} comes back to your hand.` });
  if (hasFlag(f, 'quickDraw')) drawCards(f, flagTotal(f, 'quickDraw'), events);
  syncFaces(f);
  return true;
}

/** The cards you played from your hand this turn, newest first, that are in the discard pile now (not this one, not a returner). */
function lastPlayed(f: Fight, ctx: Ctx, only?: 'blackmail' | 'leading'): { c: CardInst; face?: Face }[] {
  const out: { c: CardInst; face?: Face }[] = [];
  for (let i = f.played.length - 1; i >= 0; i--) {
    const p = f.played[i]!;
    if (!p.fromHand || p.uid <= 0 || p.uid === ctx.card.uid || out.some((x) => x.c.uid === p.uid) || returner(p.id)) continue;
    const def = CARDS[p.id];
    if (only === 'blackmail' && def?.blackmail === undefined) continue;
    if (only === 'leading' && def?.line !== 'leading') continue;
    const c = f.discard.find((x) => x.uid === p.uid);
    if (c) out.push({ c, ...(def?.face ? { face: def.face } : {}) });
  }
  return out;
}

/** Ray's bookkeeping when a side is played: badge sides clam suspects up and spread the word; street sides don't. */
function raySide(f: Fight, face: Face, def: { noWord?: boolean; noClam?: boolean; name: string }, target: Enemy | undefined, events: Event[]): void {
  for (const e of alive(f)) { // Russo likes a badge; the Internal Affairs man counts the other thing
    if (face === 'b' && e.traits.includes('byTheBook')) giveCover(e, FACES.bookGuard, events);
    if (face === 's' && e.traits.includes('writesUp')) { e.sigN = (e.sigN ?? 0) + 1; events.push({ t: 'note', text: `He writes that down. ${e.sigN} of ${FACES.reportAt}.` }); }
  }
  if (face === 's') {
    f.streetFight = (f.streetFight ?? 0) + 1; f.streetTurn = (f.streetTurn ?? 0) + 1;
    fire(f, 'street', events);
    return;
  }
  f.badgeFight = (f.badgeFight ?? 0) + 1; f.badgeTurn = (f.badgeTurn ?? 0) + 1;
  if (hasFlag(f, 'chainOnBadge') && f.badgeTurn === 1) addChain(f, 1, events);
  if (f.kind !== 'interrogation' || def.noClam || f.noWord) return;
  // Flash it: the badge he shouldn't carry. Once a fight the tin works and nobody talks about it.
  if (f.keepsakes.includes('badge') && !f.usedKeepsakes.includes('badge')) {
    f.usedKeepsakes.push('badge');
    events.push({ t: 'keepsake', id: 'badge' }, { t: 'note', text: 'Flash it: the tin works, and nobody talks about it.' });
    return;
  }
  const e = target && target.pool === 'composure' ? target : alive(f).find((x) => x.pool === 'composure');
  if (e) {
    e.clam = (e.clam ?? 0) + FIGHT.clamBlock;
    e.clammed = true;
    events.push({ t: 'clam', enemy: e.key });
  }
  if (!def.noWord && !hasFlag(f, 'cleanRecord')) { f.word = (f.word ?? 0) + 1; events.push({ t: 'word', n: 1 }); }
}

/** The pencil stub: the two sides' first numbers trade places. */
function swapNumbers(card: CardInst, face: Face): Effect[] {
  const mine = resolveInst(faceInst(card, face)), other = resolveInst(faceInst(card, face === 'b' ? 's' : 'b'));
  const firstN = (fx: Effect[]): number | null => { for (const e of fx) if ((e.k === 'dmg' || e.k === 'calm') && typeof e.n === 'number' && e.n > 0) return e.n; return null; };
  const theirs = firstN(other.fx);
  if (theirs === null) return mine.fx;
  let done = false;
  return mine.fx.map((e) => {
    if (!done && (e.k === 'dmg' || e.k === 'calm') && typeof e.n === 'number' && e.n > 0) { done = true; return { ...e, n: theirs }; }
    return e;
  });
}

/** Dec 22, Ray's build: a side that doesn't work in this kind of fight can still be shown to keep the two-step going. On the
 *  street it prevents FIGHT.flash minutes, across a table it deals that much. */
export const flashes = (f: Fight, d: CardDef): boolean => FIGHT.chainSwitch && f.hero === 'ray' && !!d.twin && !d.blank && !worksIn(d, f.kind) && !(f.table && d.side === 'street');
/** What such a side is worth (more with Ray's police cap). */
export const flashWorth = (f: Fight): number => FIGHT.flash + (hasRelic(f, 'police-cap') ? RELIC_N.capFlash : 0);
/** The two-step: playing the other side from the card before adds 1 Chain and sets off whatever waits for a switch. */
function sideStep(f: Fight, face: Face, any: boolean, events: Event[]): void {
  if (!FIGHT.chainSwitch) return;
  const was = f.lastSide;
  f.switched = !!was && (any || was === 'any' || was !== face);
  f.lastSide = any ? 'any' : face;
  if (f.switched) {
    f.switchTurn = (f.switchTurn ?? 0) + 1;
    events.push({ t: 'switch', to: face });
    addChain(f, 1, events);
    if (hasRelic(f, 'metronome') && relicTick(f, 'metronome', RELIC_N.metronome)) relicBuff(f, 'metronome', 'nerve', 1, events);
    fire(f, 'switch', events);
    if (f.switchTurn === 1) fire(f, 'switch1', events);
    if (f.switchTurn === 3) fire(f, 'switch3', events);
    for (const c of [...f.discard]) if (CARDS[c.id]?.kw?.follows && !(f.returned?.[c.uid])) returnToHand(f, c, events);
  } else if (was) {
    if (hasRelic(f, 'two-headed-coin')) { ding('two-headed-coin', events); lose(f, RELIC_N.coinMinutes, 0, 'The two headed coin', events); }
    shawHits(f, 'The same side twice', events);
  }
}
/** His father's lesson: Shaw's stick, for a side played twice or a turn without a switch. Calm stops it. */
function shawHits(f: Fight, why: string, events: Event[]): void {
  const him = f.lesson ? alive(f)[0] : undefined;
  if (!him) return;
  const stop = Math.min(f.calm, FIGHT.lessonHit);
  f.calm -= stop;
  lose(f, FIGHT.lessonHit - stop, stop, why, events, him.key);
  if (stop < FIGHT.lessonHit) breakChain(f, why, events);
}

function addChain(f: Fight, n: number, events: Event[]): void {
  if (f.hero !== 'ray' || n <= 0) return;
  const was = f.chain ?? 0;
  f.chain = was + n;
  events.push({ t: 'chain', n: f.chain });
  if (was < 5 && f.chain >= 5) fire(f, 'chain5', events);
  if (f.chain >= RELIC_N.whistleAt && relicFresh(f, 'gym-whistle')) { (f.relicDone ??= []).push('gym-whistle'); relicAll(f, 'gym-whistle', RELIC_N.whistle, events); }
}
function breakChain(f: Fight, why: string, events: Event[]): void {
  if (f.hero !== 'ray' || !f.chain) return;
  if (relicFresh(f, 'jump-rope')) { relicUse(f, 'jump-rope', events); events.push({ t: 'note', text: `${why}: the jump rope holds, and Chain stays at ${f.chain}.` }); return; }
  f.chainWas = f.chain;
  // Dec 22: a hit halves it (Roadwork: only 1 comes off).
  f.chain = !FIGHT.chainSwitch ? 0 : hasFlag(f, 'idleKeep') ? f.chain - 1 : Math.floor(f.chain / 2);
  events.push({ t: 'chain', n: f.chain, broke: true }, { t: 'note', text: FIGHT.chainSwitch ? `${why}: Chain drops from ${f.chainWas} to ${f.chain}.` : `Chain broken: ${why}.` });
  fire(f, 'chainBreak', events);
}

// ---------- Harold Pruitt: lines of questioning, sealed facts, Objections, Fees ----------

/** A Fees column right now: the night's plus what this fight has added (0 to 100). */
function feesNow(f: Fight, col: 'deacon' | 'friend'): number {
  return Math.max(0, Math.min(100, (col === 'deacon' ? (f.deaconBase ?? 0) + (f.deacon ?? 0) : (f.friendBase ?? 0) + (f.friend ?? 0))));
}
function addFees(f: Fight, deacon: number, friend: number): void {
  if (f.hero !== 'pruitt') return;
  f.deacon = (f.deacon ?? 0) + deacon; f.friend = (f.friend ?? 0) + friend;
}
/** How many Objections can be set at once. */
export const objectionsMax = (f: Fight): number => (hasFlag(f, 'counselsTable') ? FIGHT.objectionsTable : FIGHT.objectionsSet);
function openLine(f: Fight, steps: number, events: Event[]): void {
  if (f.hero !== 'pruitt' || f.line?.open) return;
  f.line = { open: true, steps };
  events.push({ t: 'line', open: true, steps });
}
/** A hit got through his Calm, or the suspect told a lie: the open line breaks, and its cards are spent. */
function breakLine(f: Fight, why: string, events: Event[]): void {
  if (f.hero !== 'pruitt' || !f.line?.open) return;
  if (f.lineSafe === f.turn) { events.push({ t: 'note', text: `Sidebar: ${why}, and the line holds.` }); return; }
  f.lineWas = f.line.steps;
  f.line = { open: false, steps: 0 };
  events.push({ t: 'line', open: false, steps: 0, broke: true }, { t: 'note', text: `The line breaks: ${why}.` });
  // The stenographer's pencil: once a fight, a broken line picks up where it stopped, next turn.
  if (f.keepsakes.includes('steno-pencil') && !f.usedKeepsakes.includes('steno-pencil')) { f.usedKeepsakes.push('steno-pencil'); f.pencilBack = f.lineWas; events.push({ t: 'keepsake', id: 'steno-pencil' }); }
}
/** The suspect says sealed facts he holds: they go on the record. */
function sayFacts(f: Fight, e: Enemy, k: number, events: Event[]): void {
  for (let i = 0; i < k; i++) {
    const n = (f.holds ?? []).find((x) => !(f.said ?? []).includes(x));
    if (n === undefined) { if (i === 0) events.push({ t: 'note', text: `${e.name} has nothing more on the record to give.` }); return; }
    (f.said ??= []).push(n);
    events.push({ t: 'fact', n, enemy: e.key });
  }
}
/** Does an Objection set for this kind of move spring on this move? */
function objectionFits(on: 'attack' | 'lie' | 'any', m: Move, e: Enemy): boolean {
  if (on === 'any') return true;
  if (on === 'lie') return !!m.lie || !!e.madeLie;
  return m.kind === 'swing' || m.kind === 'grab' || m.kind === 'stall' || m.fx.some((x) => x.k === 'hit' || x.k === 'stall');
}
/** Before an opponent's move lands: the oldest set Objection that fits it springs. */
function springObjection(f: Fight, e: Enemy, m: Move, events: Event[]): void {
  if (f.hero !== 'pruitt' || !f.set?.length) return;
  const i = f.set.findIndex((c) => objectionFits(CARDS[c.id]!.objection ?? 'any', m, e));
  if (i < 0) return;
  const [c] = f.set.splice(i, 1);
  const r = resolveInst(c!);
  events.push({ t: 'sprung', uid: c!.uid, id: c!.id, enemy: e.key }, { t: 'say', who: 'pruitt', text: `${r.def.name === 'Objection!' ? 'Objection!' : `Objection: ${r.def.name.toLowerCase()}.`}` });
  run(f, r.fx, { card: { id: c!.id, up: r.up, uid: c!.uid }, type: 'objection', dirty: false, ghost: false, x: 0, target: e, strikesBefore: f.strikesThisTurn, bonus: 0, picks: [], depth: 0 }, events);
  fire(f, 'objection', events);
  if (hasRelic(f, 'law-book')) { ding('law-book', events); f.drawLess = (f.drawLess ?? 0) - RELIC_N.book2; }
  if (e.traits.includes('loud') && !e.gone) { e.skipNext = true; events.push({ t: 'note', text: `${e.name} has nothing to say to that. He loses his next turn too.` }); }
  if (r.kw.burn || r.kw.fades) { f.burned.push(c!); events.push({ t: 'burn', uid: c!.uid, id: c!.id, why: 'sprung' }); } else f.discard.push(c!);
}

// ---------- Nora Malone: Owed marks, calling in, the Undertow, the bay ----------

function oweMarks(f: Fight, e: Enemy, n: number, events: Event[], spread = false): void {
  if (n <= 0 || e.gone) return;
  if (relicFresh(f, 'inkwell')) { relicUse(f, 'inkwell', events); n += RELIC_N.ink; }
  if (hasRelic(f, 'abacus')) { let more = 0; for (let i = 0; i < n; i++) if (relicTick(f, 'abacus', RELIC_N.abacus)) more++; if (more) { n += more; ding('abacus', events); } }
  e.owed = (e.owed ?? 0) + n;
  events.push({ t: 'owed', enemy: e.key, n: e.owed });
  if (e.traits.includes('sameTable') && !spread) for (const g of alive(f)) if (g !== e && g.traits.includes('sameTable')) oweMarks(f, g, n, events, true); // one table, one tab
  if (hasFlag(f, 'veil') && !spread) { const v = flagTotal(f, 'veil'); f.calm += v; events.push({ t: 'calm', n: v, total: f.calm }); }
}
/** Dec 22, Nora's build: what one mark is worth against the health they have left (Judgement: 1 more). */
export const owedWorth = (f: Fight): number => (f.hero === 'nora' && FIGHT.owedWorth ? FIGHT.owedWorth + flagTotal(f, 'judgement') : 0);
/** Do his marks cover what he has left? */
export const covered = (f: Fight, e: Enemy): boolean => !e.gone && !!e.owed && owedWorth(f) > 0 && e.owed * owedWorth(f) >= e.hp;
/** Slow debt: when their turn is over, whoever owes more than he has left folds, past lies and Guard. A boss drops into his second phase the first time. */
function foldDebts(f: Fight, events: Event[]): void {
  if (f.minutesLost >= FIGHT.knockoutAt) return;
  for (const e of alive(f)) {
    if (!covered(f, e)) continue;
    const half = Math.floor(e.maxHp / 2);
    if (FIGHT.phases && ENEMIES[e.def]?.phase2 && !e.phased && e.hp > 0) {
      e.owed = 0; e.hp = Math.min(e.hp, half);
      events.push({ t: 'fold', enemy: e.key, half: true }, { t: 'owed', enemy: e.key, n: 0 }, { t: 'note', text: `${e.name} can’t cover what is owed. ${ENEMIES[e.def]?.she ? 'She' : 'He'} pays with half of everything and goes on.` });
      secondPhase(f, e, events);
      continue;
    }
    events.push({ t: 'fold', enemy: e.key }, { t: 'note', text: `${e.name} owes ${e.owed! * owedWorth(f)} and has ${e.hp} left. ${ENEMIES[e.def]?.she ? 'She' : 'He'} folds.` });
    beat(f, e, events);
    if (hasRelic(f, 'ships-bell') && alive(f).length) { ding('ships-bell', events); for (const g of alive(f)) oweMarks(f, g, RELIC_N.shipsBell, events, true); }
  }
}
/** Call in: n damage per Owed mark (+plus once), as a Strike on the street and Pressure across the table; then the marks go. */
function callIn(f: Fight, t: Enemy, perMark: number, plus: number, ctx: Ctx, events: Event[], keep?: number | 'all', cash?: number): void {
  const marks = t.owed ?? 0;
  const mult = hasFlag(f, 'owedDouble') ? 2 : 1;
  const ledger = f.hero === 'nora' && f.kind === 'interrogation' && f.stance === 'stand' ? 1 : 0; // Open the ledger
  const total = (perMark + flagTotal(f, 'squeeze') + ledger) * marks * mult + (marks ? plus : 0);
  if (total > 0) hurt(f, t, cardDamage(f, total, ctx, t), events);
  const paid = (cash ?? 0) * marks + (f.keepsakes.includes('cufflink') ? marks : 0);
  if (paid) { f.cash += paid; events.push({ t: 'cash', n: paid, why: 'Called in' }); }
  if (keep !== 'all') t.owed = Math.min(marks, keep ?? 0);
  if (hasFlag(f, 'collector') && !t.gone) t.owed = (t.owed ?? 0) + flagTotal(f, 'collector');
  events.push({ t: 'owed', enemy: t.key, n: t.owed ?? 0 });
  fire(f, 'callIn', events);
}
function addUndertow(f: Fight, n: number, events: Event[]): void {
  if (f.hero !== 'nora' || !n) return;
  const was = f.undertow ?? 0;
  f.undertow = Math.max(0, Math.min(100, was + n));
  if (f.undertow !== was) events.push({ t: 'undertow', n: f.undertow - was, now: f.undertow });
}
/** A hit that wounds her settles the account: that opponent's Owed marks are wiped. */
function settleAccount(f: Fight, e: Enemy | undefined, events: Event[]): void {
  if (f.hero !== 'nora' || !e || !e.owed) return;
  if ((f.frozen ?? 0) >= f.turn) { events.push({ t: 'note', text: 'The account is frozen: the marks stay.' }); return; }
  let left = 0;
  if (f.keepsakes.includes('hatpin') && !f.usedKeepsakes.includes('hatpin')) { f.usedKeepsakes.push('hatpin'); left = Math.ceil(e.owed / 2); events.push({ t: 'keepsake', id: 'hatpin' }); }
  if (hasFlag(f, 'owedFloor')) left = Math.max(left, Math.min(e.owed, 2));
  if (left >= e.owed) return;
  e.owed = left;
  events.push({ t: 'owed', enemy: e.key, n: left, wiped: true });
}
/** Past 30 Undertow (45 with Coyle's tide chart), at the start of each turn the bay takes one random card from her hand. */
function bayTakes(f: Fight, events: Event[]): void {
  if (f.hero !== 'nora') return;
  // The fake press card: the first thing the bay took comes back.
  for (const c of f.pressBack ?? []) { f.hand.push(c); events.push({ t: 'bay', uid: c.uid, back: true }); }
  if (f.pressBack) f.pressBack = [];
  if (f.noBay || f.highTide || (f.undertow ?? 0) < (f.bayAt ?? FIGHT.bayAt) || !f.hand.length) return;
  if (hasFlag(f, 'stillWater') && f.bayTurn === f.turn - 1) return;
  // Dewey across the table: the water is slower (it takes a card every second turn).
  if (f.bayTurn === f.turn - 1 && alive(f).some((e) => e.def === 'dewey')) return;
  const [i, rng] = nextInt(f.rng, 0, f.hand.length - 1);
  f.rng = rng;
  const [c] = f.hand.splice(i, 1);
  const press = f.keepsakes.includes('press-card') && !f.usedKeepsakes.includes('press-card');
  if (press) { f.usedKeepsakes.push('press-card'); (f.pressBack ??= []).push(c!); } else (f.under ??= []).push(c!);
  f.bayLast = press ? undefined : c!.uid;
  f.bayTurn = f.turn;
  events.push({ t: 'bay', uid: c!.uid });
  fire(f, 'bayTakes', events);
  if (hasRelic(f, 'life-ring')) relicCalm(f, 'life-ring', RELIC_N.ring, events);
  if (hasFlag(f, 'lowTide')) { const n = 3 * flagTotal(f, 'lowTide'); f.calm += n; events.push({ t: 'calm', n, total: f.calm }); }
  if (hasFlag(f, 'bottomFeeder')) { const t = alive(f)[0]; if (t) oweMarks(f, t, flagTotal(f, 'bottomFeeder'), events); }
  if (hasFlag(f, 'drownedLuck')) drawCards(f, flagTotal(f, 'drownedLuck'), events);
}

/** Replay a card as a ghost copy: free, and the real card stays wherever it went. */
function replay(f: Fight, g: Ghost, events: Event[], depth = 0): void {
  if (f.outcome || depth > 20) return;
  const r = resolve(g.id, g.up);
  if (!worksIn(r.def, f.kind) && !(f.table && r.def.side === 'street')) return;
  const type = typeIn(r.def, f.table && r.def.side === 'street' ? 'street' : f.kind);
  const target = tableTarget(f, g, enemyByKey(f, g.target));
  events.push({ t: 'echo', id: g.id, when: 'replayed' }, { t: 'play', uid: -1, id: g.id, up: g.up, cost: 0, ghost: true });
  f.played.push({ uid: -1, id: g.id, up: g.up, cost: 0, x: g.x, target: target?.key ?? -1, fromHand: false, type });
  fire(f, 'echo', events);
  if (hasRelic(f, 'film-can')) relicCalm(f, 'film-can', RELIC_N.can, events);
  runCard(f, { card: { id: g.id, up: g.up, uid: -1 }, type, dirty: !!r.def.dirty, ghost: true, x: g.x, target, strikesBefore: f.strikesThisTurn, bonus: 0, picks: [], depth }, events);
}

function queueGhost(f: Fight, g: Ghost, events: Event[]): void {
  f.ghosts.push(g);
  events.push({ t: 'echo', id: g.id, when: 'queued' });
}

function runCard(f: Fight, ctx: Ctx, events: Event[]): void {
  const r = resolve(ctx.card.id, ctx.card.up);
  if (ctx.dirty) {
    const n = (r.def.dirty ?? 0) * (ctx.target?.traits.includes('doubleGuilt') || alive(f).some((e) => e.traits.includes('doubleGuilt')) ? 2 : 1) - (hasRelic(f, 'chapel-cross') ? RELIC_N.cross : 0);
    if (hasRelic(f, 'chapel-cross')) ding('chapel-cross', events);
    f.guilt += n;
    events.push({ t: 'guilt', n, why: r.def.name });
    f.sinned = true;
    for (const e of alive(f)) if (e.traits.includes('preacher')) { e.verse += FACES.sermonEdge; events.push({ t: 'enraged', enemy: e.key, n: FACES.sermonEdge, now: e.verse }); }
    fire(f, 'dirty', events);
  }
  if (ctx.type === 'strike' && !ctx.dirty) {
    // The Choirboy's Counter: he hits back for every clean Strike, echoes too.
    for (const e of alive(f)) {
      const c = e.cancelled ? undefined : shownMove(e).fx.find((x) => x.k === 'counter');
      if (!c || c.k !== 'counter') continue;
      const n = taken(f, e, c.n + e.verse), stop = Math.min(f.calm, n);
      f.calm -= stop;
      lose(f, n - stop, stop, 'Counter', events, e.key);
    }
  }
  if (ctx.type === 'strike') {
    f.strikesThisTurn++;
    if (f.strikesThisTurn > 2) for (const e of alive(f)) if (e.traits.includes('counterpunch') && !e.cancelled) {
      const n = FIGHT.counterpunch, stop = Math.min(f.calm, n);
      f.calm -= stop;
      lose(f, n - stop, stop, 'Counterpunch', events, e.key);
    }
    if (!FIGHT.chainSwitch) addChain(f, 1, events);
    if (ctx.strikesBefore === 0 && f.firstStrikeBonus) { ctx.bonus += f.firstStrikeBonus; f.firstStrikeBonus = 0; }
    if (f.strikeBoost) { ctx.bonus += f.strikeBoost; f.strikeBoost = 0; } // Bottoms up
    fire(f, 'strike', events);
  }
  run(f, ctx.fx ?? r.fx, ctx, events);
  if (ctx.type === 'calm') fire(f, 'calm', events);
  if (ctx.type === 'calm' && f.hero === 'nora' && hasFlag(f, 'calmLowers')) addUndertow(f, -flagTotal(f, 'calmLowers'), events);
}

function test(f: Fight, cond: Cond, ctx: Ctx): boolean {
  const e = ctx.target;
  if ('shown' in cond) return !!e && !e.cancelled && cond.shown.includes(shownMove(e).kind);
  if ('shownLie' in cond) return !!e && !!shownLie(f, e);
  if ('targetHas' in cond) return !!e && e.statuses[cond.targetHas] > 0;
  if ('clammed' in cond) return !!e?.clammed;
  if ('turned' in cond) return !!ctx.turned;
  if ('switched' in cond) return !!f.switched;
  if ('kind' in cond) return f.kind === cond.kind;
  if ('kesslerHurt' in cond) return !!e && !!f.kesslerHurt?.includes(e.def);
  if ('below' in cond) return counter(f, cond.below[0], ctx) < cond.below[1];
  if ('seenDewey' in cond) return !!e?.sawDewey;
  if ('broke' in cond) return e?.gone === 'beaten';
  return counter(f, cond.atLeast[0], ctx) >= cond.atLeast[1];
}

const num = (n: unknown): number => n as number; // pairs were already replaced by resolve()

function run(f: Fight, fx: Effect[], ctx: Ctx, events: Event[]): void {
  for (const e of fx) {
    if (f.outcome) return;
    switch (e.k) {
      case 'envelope': {
        f.cash += FIGHT.envelopeCash; f.paidOff = true;
        events.push({ t: 'cash', n: FIGHT.envelopeCash, why: 'The envelope' }, { t: 'note', text: 'You take the envelope. He stops talking, and so do you.' });
        for (const x of alive(f)) { x.gone = 'fled'; events.push({ t: 'fled', enemy: x.key }); }
        break;
      }
      case 'dmg': {
        const base = num(e.n);
        // a per-count bonus that reads the target (a status) is worked out for each target
        const extra = (t: Enemy): number => {
          let n = e.per ? num(e.per.n) * Math.floor(counter(f, e.per.c, { ...ctx, target: t }) / (e.per.every ?? 1)) : 0;
          if (e.per?.cap !== undefined) n = Math.min(n, e.per.cap);
          if (e.per2) n += num(e.per2.n) * Math.floor(counter(f, e.per2.c, { ...ctx, target: t }) / (e.per2.every ?? 1));
          return n;
        };
        let times = e.times === 'X' ? ctx.x : e.times === undefined ? 1 : num(e.times);
        if (e.timesPer) times += counter(f, e.timesPer, ctx);
        for (let i = 0; i < times; i++) {
          let targets = e.all ? alive(f) : ctx.target && !ctx.target.gone ? [ctx.target] : alive(f).slice(0, 1);
          if (e.random && alive(f).length) { const [k, rng] = nextInt(f.rng, 0, alive(f).length - 1); f.rng = rng; targets = [alive(f)[k]!]; }
          if (e.upTo) targets = [...(ctx.target && !ctx.target.gone ? [ctx.target] : []), ...targets.filter((t) => t !== ctx.target)].slice(0, e.upTo);
          for (const t of targets) {
            const n = cardDamage(f, base + extra(t), ctx, t);
            // In negative (Dec 19): what would hit him steadies you instead, the same number as Calm.
            if (f.negative) { f.calm += n; events.push({ t: 'calm', n, total: f.calm }); } else for (let k = e.all ? seenAs(f, t) : 1; k > 0; k--) hurt(f, t, n, events, ctx.believed);
          }
          ctx.bonus = 0;
        }
        break;
      }
      case 'calm': {
        let n = solarize(num(e.n), ctx) + (e.per ? Math.min(e.per.cap ?? 999, num(e.per.n) * Math.floor(counter(f, e.per.c, ctx) / (e.per.every ?? 1))) : 0) + (ctx.type === 'calm' && ctx.card.uid !== -2 ? f.cool : 0);
        // The straight razor's catch: his Calm cards give less.
        if (ctx.type === 'calm' && hasRelic(f, 'straight-razor')) n = Math.max(0, n - RELIC_N.razorCalm);
        if (ctx.type === 'calm' && !ctx.ghost && relicFresh(f, 'shot-glass')) { relicUse(f, 'shot-glass', events); n += RELIC_N.shot; }
        if (ctx.face && alive(f).some((g) => g.traits.includes('bogus') && ctx.face === bogusHalves(g))) n = scale(n, FACES.bogusMult);
        // In negative (Dec 19): Calm hits instead, the same number, on the target (or the first one standing).
        if (f.negative) { const t = ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0]; if (t) hurt(f, t, n, events); break; }
        if (f.noCalmTurn === f.turn) { events.push({ t: 'note', text: 'Chin out: no Calm this turn.' }); break; }
        f.calm += n;
        if (e.loose) f.calmLoose = (f.calmLoose ?? 0) + n;
        events.push({ t: 'calm', n, total: f.calm });
        if (n > 0) fire(f, 'calmUp', events);
        for (const t of alive(f)) if (t.sig === 'mirror' && t.pool === 'composure') giveCover(t, Math.floor(n / 2), events); // his old self keeps his head when you do
        break;
      }
      case 'draw': drawCards(f, num(e.n) + (e.per ? Math.min(e.per.cap ?? 999, num(e.per.n) * Math.floor(counter(f, e.per.c, ctx) / (e.per.every ?? 1))) : 0), events); break;
      // ---- Pruitt ----
      case 'open': openLine(f, e.steps, events); break;
      case 'step': {
        if (!f.line?.open) break;
        f.leadingTurn = (f.leadingTurn ?? 0) + 1;
        f.line.steps += e.n * (hasFlag(f, 'leadingDouble') ? 2 : 1) + (hasFlag(f, 'longCross') ? 1 : 0); // Long cross: +1 step
        events.push({ t: 'line', open: true, steps: f.line.steps });
        if (f.leadingTurn === 1 && hasFlag(f, 'patientMan')) drawCards(f, flagTotal(f, 'patientMan'), events);
        break;
      }
      case 'close': {
        const steps = f.line?.open ? f.line.steps : 0, wasOpen = !!f.line?.open;
        const t = ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0];
        let n = num(e.n) + num(e.perStep) * steps;
        if (f.hero === 'pruitt' && f.kind === 'interrogation') n += f.stance === 'lean' ? steps : f.stance === 'sit' ? -FIGHT.stanceBonus : 0; // Approach / Take a seat
        n = Math.max(0, n);
        if (e.per) n += Math.min(e.per.cap ?? 999, num(e.per.n) * Math.floor(counter(f, e.per.c, ctx) / (e.per.every ?? 1)));
        if (t) hurt(f, t, cardDamage(f, n, ctx, t), events);
        ctx.bonus = 0;
        // Across the table, a closed line with a step in it makes the suspect say a sealed fact (on the record even if he isn't broken).
        if (f.kind === 'interrogation' && t && t.pool === 'composure' && wasOpen) {
          const pass = steps === 0 && f.passReady && !f.passUsed;
          if (steps > 0 || pass) {
            if (pass) { f.passUsed = true; events.push({ t: 'keepsake', id: 'visitors-pass' }); }
            sayFacts(f, t, e.two !== undefined && steps >= e.two ? 2 : 1, events);
          }
        }
        // Long cross: once a turn, a Question leaves the line open and its steps in place.
        const cross = !e.keep && wasOpen && steps > 0 && hasFlag(f, 'longCross') && f.longCrossTurn !== f.turn;
        if (cross) { f.longCrossTurn = f.turn; events.push({ t: 'note', text: 'Long cross: the line stays open.' }); }
        if (!e.keep && !cross && f.line) { f.line = { open: false, steps: 0 }; events.push({ t: 'line', open: false, steps: 0 }); }
        break;
      }
      case 'fees': addFees(f, e.deacon, e.friend); break;
      case 'reopen': if (f.lineWas && !f.line?.open) { f.rephrased = true; openLine(f, f.lineWas, events); } break;
      case 'oath': f.oath = true; break;
      case 'doubleCalm': { const n = calmReal(f); f.calm += n; events.push({ t: 'calm', n, total: f.calm }); if (n > 0) fire(f, 'calmUp', events); break; }
      case 'wear': {
        const t = ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0];
        if (t) { t.worn = (t.worn ?? 0) + num(e.n); events.push({ t: 'note', text: `${t.name} is worn down: his hits cost ${t.worn} fewer for the rest of the fight.` }); }
        break;
      }
      case 'gag': f.gag = (f.gag ?? 0) + e.n; events.push({ t: 'note', text: `Gag order: for ${f.gag} turns, no hit costs more than 1 minute.` }); break;
      case 'withdraw': {
        const c = f.set?.pop();
        if (c) { f.hand.push(c); events.push({ t: 'add', id: c.id, to: 'hand' }); }
        break;
      }
      case 'shield': f.moveShield = (f.moveShield ?? 0) + num(e.n); break;
      case 'halveMove': f.moveHalf = true; break;
      case 'reflect': f.moveReflect = true; break;
      case 'lineSafe': f.lineSafe = f.turn; events.push({ t: 'note', text: 'Sidebar: the line holds this turn.' }); break;
      case 'skipNext': if (ctx.target) ctx.target.skipNext = true; break;
      case 'lucky': {
        const [roll, rng] = nextInt(f.rng, 1, 3); f.rng = rng;
        const t = ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0];
        events.push({ t: 'roll', what: 'Lucky swing', odds: '1 in 3', roll, result: roll === 1 ? 'connects' : 'grazes' });
        if (t) hurt(f, t, cardDamage(f, roll === 1 ? num(e.big) : num(e.n), ctx, t), events);
        ctx.bonus = 0;
        break;
      }
      case 'uniformIn': if (f.kind === 'street' && !f.boss) { f.uniformIn = e.n; events.push({ t: 'note', text: `A uniform is on his way: ${e.n} turns.` }); } break;
      case 'drawLess': f.drawLess = (f.drawLess ?? 0) + e.n; break;
      case 'slip': {
        if (f.kind !== 'street' || f.boss) break;
        for (const x of alive(f)) { x.gone = 'fled'; events.push({ t: 'fled', enemy: x.key }); }
        f.rewardLost = true; f.heat += FIGHT.slipHeat;
        events.push({ t: 'heat', n: FIGHT.slipHeat, why: 'Slip out the back' });
        break;
      }
      // ---- John ----
      case 'drink': addDrink(f, e.n, events); break;
      case 'drinkTo': addDrink(f, e.n - (f.drink ?? 0), events); break;
      case 'heat': { const was = heatNow(f); f.heat += e.n; const d = heatNow(f) - was; if (d) events.push({ t: 'heat', n: d, why: e.n < 0 ? 'Lay low' : resolve(ctx.card.id).def.name }); break; }
      case 'heatTo': { const was = heatNow(f); f.heat = e.n - (f.heatBase ?? 0); if (heatNow(f) !== was) events.push({ t: 'heat', n: heatNow(f) - was, why: resolve(ctx.card.id).def.name }); break; }
      case 'blackoutAfter': if (f.hero === 'john' && !f.blackoutAfter) { f.blackoutAfter = true; events.push({ t: 'note', text: 'When this fight is over, he blacks out.' }); } break;
      case 'discardRandom': {
        for (let i = 0; i < e.n && f.hand.length; i++) {
          const [k, rng] = nextInt(f.rng, 0, f.hand.length - 1);
          f.rng = rng;
          const [c] = f.hand.splice(k, 1);
          f.discard.push(c!);
          events.push({ t: 'discard', uids: [c!.uid], why: resolve(ctx.card.id).def.name });
        }
        break;
      }
      case 'edgeTurn': f.edgeTurn = (f.edgeTurn ?? 0) + num(e.n); events.push({ t: 'buff', what: 'edge', n: num(e.n) }); break;
      case 'doubleEdge': {
        const n = f.edge + (f.edgeTurn ?? 0);
        f.edge *= 2; f.edgeTurn = (f.edgeTurn ?? 0) * 2;
        if (n) events.push({ t: 'buff', what: 'edge', n });
        break;
      }
      case 'noCalm': f.noCalmTurn = f.turn; if (f.calm) { f.calm = 0; events.push({ t: 'calm', n: 0, total: 0 }); } break;
      case 'exposed': f.exposed = true; events.push({ t: 'note', text: 'Wide open: the next hit he takes is doubled.' }); break;
      case 'soberTurn': f.lucidTurn = f.turn; syncFaces(f); events.push({ t: 'note', text: 'A lucid moment: this turn the hand reads sober.' }); break;
      case 'deadLetter': {
        const c = f.stopNotes?.pop();
        if (!c) { events.push({ t: 'note', text: 'No note left here earlier tonight.' }); break; }
        const back: CardInst = { uid: c.uid, id: c.id, ...(c.up ? { up: true } : {}), free: true };
        f.hand.push(back);
        (f.takenBack ??= []).push(c.uid);
        events.push({ t: 'add', id: c.id, to: 'hand' }, { t: 'note', text: `${CARDS[c.id]?.name ?? 'The note'} comes back off the bar: it costs 0 this fight.` });
        syncFaces(f);
        break;
      }
      case 'chain': addChain(f, num(e.n) + (e.per ? num(e.per.n) * Math.floor(counter(f, e.per.c, ctx) / (e.per.every ?? 1)) : 0), events); break;
      case 'chainKeep': f.chainKeep = true; break;
      case 'chainRestore': if (f.hero === 'ray' && (f.chainWas ?? 0) > (f.chain ?? 0)) { f.chain = f.chainWas!; events.push({ t: 'chain', n: f.chain }); } break;
      case 'word': f.word = (f.word ?? 0) + e.n; events.push({ t: 'word', n: e.n }); break;
      case 'wordZero': { const n = -((f.wordStart ?? 0) + (f.word ?? 0)); f.word = (f.word ?? 0) + n; events.push({ t: 'word', n }); break; }
      case 'nerveNext': f.nerveNext = (f.nerveNext ?? 0) + num(e.n); break;
      case 'nextLieLess': { const t = ctx.target && ctx.target.pool === 'composure' ? ctx.target : alive(f).find((x) => x.pool === 'composure'); if (t) t.clam = (t.clam ?? 0) - num(e.n); break; }
      case 'turnHand': {
        for (const c of f.hand) if (isTwo(c) && !c.turned) c.showing = faceOf(c) === 'b' ? 's' : 'b';
        events.push({ t: 'note', text: 'Every card in your hand turns over.' });
        break;
      }
      // ---- Nora ----
      case 'owe': {
        const n = num(e.n) * (e.times === 'X' ? ctx.x : 1) + (e.per ? Math.min(e.per.cap ?? 99, num(e.per.n) * Math.floor(counter(f, e.per.c, ctx) / (e.per.every ?? 1))) : 0);
        const entry = !!resolve(ctx.card.id).def.kw?.entry && !ctx.ghost;
        let more = entry && n > 0 ? f.entryMore ?? 0 : 0;
        if (more) f.entryMore = 0;
        if (entry && n > 0 && f.hero === 'nora' && f.kind === 'interrogation' && f.stance === 'lean') more += 1; // Lean close
        const targets = e.all ? alive(f) : [ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0]].filter((t): t is Enemy => !!t);
        for (const t of targets) {
          if (e.ifShown && (t.cancelled || !e.ifShown.includes(shownMove(t).kind))) continue;
          oweMarks(f, t, n + more, events);
        }
        break;
      }
      case 'owedDouble': { const t = ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0]; if (t) oweMarks(f, t, Math.min(e.cap, t.owed ?? 0), events); break; }
      case 'callIn': {
        const targets = e.all ? alive(f) : [ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0]].filter((t): t is Enemy => !!t);
        const plus = e.plus ? num(e.plus.n) * Math.floor(counter(f, e.plus.c, ctx) / (e.plus.every ?? 1)) : 0;
        for (const t of targets) callIn(f, t, num(e.n), plus, ctx, events, e.keep, e.cash);
        break;
      }
      case 'unowe': {
        const t = ctx.target && !ctx.target.gone ? ctx.target : alive(f)[0];
        if (!t || !t.owed) break;
        const k = e.n === 'all' ? t.owed : Math.min(e.n, t.owed);
        t.owed -= k;
        events.push({ t: 'owed', enemy: t.key, n: t.owed });
        if (e.undertowPer) addUndertow(f, -k * e.undertowPer, events);
        break;
      }
      case 'undertow': addUndertow(f, e.n, events); break;
      case 'goUnder': {
        const c = f.hand.find((h) => ctx.picks.includes(h.uid));
        if (!c) break;
        f.hand = f.hand.filter((h) => h !== c);
        (f.under ??= []).push(c);
        events.push({ t: 'bay', uid: c.uid });
        break;
      }
      case 'bringBack': {
        for (let i = 0; i < e.n && f.under?.length; i++) { const c = f.under.pop()!; f.hand.push(c); events.push({ t: 'bay', uid: c.uid, back: true }); }
        break;
      }
      case 'cleanBreak': if (ctx.target?.gone === 'beaten') { f.cleanBreak = true; addUndertow(f, -FIGHT.spareHim, events); events.push({ t: 'note', text: 'A clean break.' }); } break;
      case 'cash': f.cash += e.n; events.push({ t: 'cash', n: e.n, why: resolve(ctx.card.id).def.name }); break;
      case 'unwound': {
        const out = f.hand.filter((c) => c.id === 'wound');
        f.hand = f.hand.filter((c) => c.id !== 'wound');
        for (const c of out) f.removed.push(c.uid);
        if (out.length) events.push({ t: 'note', text: `${out.length} Wound${out.length === 1 ? '' : 's'} gone.` });
        break;
      }
      case 'drawEvidence': {
        const tag = e.shownTag && ctx.target ? shownLie(f, ctx.target)?.tag : undefined;
        if (e.shownTag && !tag) break;
        for (let i = 0; i < num(e.n); i++) {
          const at = f.draw.findIndex((c) => { const d = resolveInst(c).def; return d.type === 'evidence' && (!tag || d.tag === tag); });
          if (at < 0 || f.hand.length >= FIGHT.handLimit) break;
          const [c] = f.draw.splice(at, 1);
          f.hand.push(c!);
          events.push({ t: 'draw', cards: [c!.uid] });
        }
        break;
      }
      case 'status': {
        for (const t of e.all ? alive(f) : ctx.target && !ctx.target.gone ? [ctx.target] : []) {
          t.statuses[e.s] += num(e.n) + (hasRelic(f, 'ether') ? RELIC_N.ether : 0);
          if (hasRelic(f, 'ether')) ding('ether', events);
          events.push({ t: 'status', enemy: t.key, s: e.s, turns: t.statuses[e.s] });
          if (hasRelic(f, 'firecracker')) { ding('firecracker', events); hurt(f, t, RELIC_N.cracker, events); }
        }
        break;
      }
      case 'crack':
        for (const t of e.all ? alive(f) : ctx.target && !ctx.target.gone ? [ctx.target] : []) {
          t.cracking = (t.cracking ?? 0) + num(e.n);
          events.push({ t: 'crack', enemy: t.key, now: t.cracking });
        }
        break;
      // ---- Slay the Spire style cards (Dec 22) ----
      case 'copySelf': {
        const c: CardInst = { uid: f.nextUid++, id: ctx.card.id, temp: true, ...(ctx.card.up ? { up: true } : {}) };
        f.discard.push(c);
        events.push({ t: 'add', id: c.id, to: 'discard' });
        break;
      }
      case 'grow': case 'growAll': {
        const key = e.k === 'growAll' ? ctx.card.id : `u${ctx.card.uid}`;
        if (e.k === 'grow' && ctx.card.uid < 0) break; // an echo is no copy of its own
        (f.grown ??= {})[key] = (f.grown[key] ?? 0) + num(e.n);
        break;
      }
      case 'growNight': {
        if (ctx.card.uid < 0) break;
        (f.notched ??= {})[ctx.card.uid] = (f.notched[ctx.card.uid] ?? 0) + num(e.n);
        events.push({ t: 'note', text: `One more notch: ${resolve(ctx.card.id).def.name} deals +${num(e.n)} for the rest of the night.` });
        break;
      }
      case 'doubleCrack':
        if (ctx.target?.cracking && !ctx.target.gone) { ctx.target.cracking *= 2; events.push({ t: 'crack', enemy: ctx.target.key, now: ctx.target.cracking }); }
        break;
      case 'crackNow': if (ctx.target) crackTick(f, ctx.target, events, true); break;
      case 'burnHand': {
        const out = f.hand;
        f.hand = [];
        for (const c of out) { f.burned.push(c); events.push({ t: 'burn', uid: c.uid, id: c.id, why: resolve(ctx.card.id).def.name }); }
        run(f, out.map(() => ({ k: 'dmg' as const, n: num(e.n) })), ctx, events);
        break;
      }
      case 'freeRandom': {
        const can = f.hand.filter((c) => { const k = cardCost(f, c); return k !== 'X' && k > 0; });
        if (!can.length) break;
        const [i, rng] = nextInt(f.rng, 0, can.length - 1);
        f.rng = rng;
        can[i]!.free = true;
        events.push({ t: 'note', text: `${resolveInst(can[i]!).def.name} costs 0 for the rest of this fight.` });
        break;
      }
      case 'drip': for (const t of alive(f)) hurt(f, t, num(e.n), events); break;
      case 'edge': {
        const n = num(e.n) + (e.per ? num(e.per.n) * Math.floor(counter(f, e.per.c, ctx) / (e.per.every ?? 1)) : 0);
        if (n > 0) {
          f.edge += n; events.push({ t: 'buff', what: 'edge', n });
          for (const t of alive(f)) if (t.sig === 'mirror' && t.pool === 'grit') { t.verse += 1; events.push({ t: 'enraged', enemy: t.key, n: 1, now: t.verse }); }
        }
        break;
      }
      case 'discountNext': f.discount = (f.discount ?? 0) + num(e.n); events.push({ t: 'note', text: `Your next card this turn costs ${num(e.n)} less.` }); break;
      case 'extraStrike': f.strikesThisTurn += num(e.n); if (!FIGHT.chainSwitch) addChain(f, num(e.n), events); break;
      case 'cool': f.cool += num(e.n); events.push({ t: 'buff', what: 'cool', n: num(e.n) }); break;
      case 'nerve': f.nerve += num(e.n); events.push({ t: 'buff', what: 'nerve', n: num(e.n) }); break;
      case 'stance': if (f.kind === 'interrogation') { f.stance = e.s; f.stanceTurn = f.turn; events.push({ t: 'stance', s: e.s }); } break;
      case 'pay': lose(f, num(e.n), 0, `${resolve(ctx.card.id).def.name}`, events); fire(f, 'selfHurt', events); break;
      case 'debt': f.debt += num(e.n); break;
      case 'addCard': {
        for (let i = 0; i < num(e.n); i++) {
          const c: CardInst = { uid: f.nextUid++, id: e.card, temp: true, ...(e.fades ? { fades: true } : {}) };
          const toHand = f.hand.length < FIGHT.handLimit;
          (toHand ? f.hand : f.discard).push(c);
          events.push({ t: 'add', id: c.id, to: toHand ? 'hand' : 'discard' });
        }
        syncFaces(f);
        break;
      }
      case 'if': run(f, test(f, e.cond, ctx) ? e.then : e.else ?? [], ctx, events); break;
      case 'evidence': if (ctx.target) catchLie(f, ctx.target, e.tag, num(e.bonus), ctx, events); break;
      case 'memory': {
        const t = alive(f).find((x) => shownLie(f, x)?.id === e.lie || x.told.some((l) => l.id === e.lie));
        if (!t) break;
        const showing = shownLie(f, t)?.id === e.lie;
        const cancel = showing && ctx.mode !== 'tear' ? true : !t.told.some((l) => l.id === e.lie);
        if (cancel) { t.cancelled = true; events.push({ t: 'lie', enemy: t.key, what: 'cancelled', name: shownMove(t).name, honest: true }); rattleCaught(f, t, events); }
        else {
          const [gone] = t.told.splice(t.told.findIndex((l) => l.id === e.lie), 1);
          events.push({ t: 'lie', enemy: t.key, what: 'torn', name: gone!.name, honest: true });
        }
        f.caught.push({ lie: e.lie, honest: true, how: cancel ? 'cancel' : 'tear' });
        fire(f, 'lieCaught', events);
        if (!crack(f, t, events)) hurt(f, t, (cancel ? num(e.n) : Math.floor(num(e.n) / 2)) + f.memoryPlus + f.edge, events);
        break;
      }
      case 'denial': {
        // A clue memory against his old self: cancel his shown denial with this tag, or tear down a told one.
        const t = alive(f).find((x) => shownLie(f, x)?.tag === e.tag || x.told.some((l) => l.tag === e.tag)) ?? ctx.target ?? alive(f).find((x) => x.pool === 'composure');
        if (!t) break;
        let n = num(e.n);
        const sl = shownLie(f, t);
        if (sl?.tag === e.tag && ctx.mode !== 'tear') {
          t.cancelled = true;
          f.caught.push({ lie: sl.id, honest: true, how: 'cancel' });
          events.push({ t: 'lie', enemy: t.key, what: 'cancelled', name: shownMove(t).name, honest: true });
          rattleCaught(f, t, events);
        } else {
          const i = t.told.findIndex((l) => l.tag === e.tag);
          if (i >= 0) {
            const [gone] = t.told.splice(i, 1);
            f.caught.push({ lie: gone!.id, honest: true, how: 'tear' });
            events.push({ t: 'lie', enemy: t.key, what: 'torn', name: gone!.name, honest: true });
          }
          n = Math.floor(n / 2);
        }
        hurt(f, t, n + f.memoryPlus + f.edge, events);
        // Kessler's one Deduction: all three of his clues in one turn make the Accusation.
        f.cluesThisTurn = (f.cluesThisTurn ?? 0) + 1;
        if (f.cluesThisTurn === 3 && !t.gone) {
          events.push({ t: 'note', text: 'Why, how and when, all in one breath: the Accusation.' });
          hurt(f, t, FIGHT.accusation, events);
        }
        break;
      }
      case 'makeLie': {
        const t = ctx.target;
        if (t && t.usualTag && !t.cancelled && !shownLie(f, t)) {
          t.madeLie = t.usualTag;
          events.push({ t: 'lie', enemy: t.key, what: 'made', name: shownMove(t).name });
        }
        break;
      }
      case 'peek': {
        const t = ctx.target;
        if (!t) break;
        t.seen = Math.max(t.seen, 1 + num(e.n));
        f.rng = fillQueue(t, t.seen, f.rng, alive(f).length === 1, events);
        events.push({ t: 'peek', enemy: t.key, seen: t.seen });
        break;
      }
      case 'cancelMove': {
        const fits = (x: Enemy) => !x.cancelled && (!e.only || e.only.includes(shownMove(x).kind));
        const t = ctx.target && fits(ctx.target) ? ctx.target : e.only ? alive(f).find(fits) : undefined;
        if (t) { t.cancelled = true; events.push({ t: 'move', enemy: t.key, move: shownMove(t).id, name: shownMove(t).name, cancelled: true }); }
        break;
      }
      case 'loseHalf': {
        const t = ctx.target;
        if (!t || f.hearing) break;
        const n = Math.floor(t.hp / 2);
        t.hp -= n;
        events.push({ t: 'dmg', enemy: t.key, n, blocked: 0, hp: t.hp });
        break;
      }
      case 'stripLies': {
        for (const t of alive(f)) {
          for (const l of t.told) events.push({ t: 'lie', enemy: t.key, what: 'stripped', name: l.name });
          t.told = [];
        }
        break;
      }
      case 'echoSelf': if (!ctx.ghost) queueGhost(f, { id: ctx.card.id, up: ctx.card.up, x: ctx.x, target: ctx.target?.key ?? -1 }, events); break;
      case 'echoLast': f.marks.push({ k: 'last', times: e.times ?? 1, src: ctx.card.uid }); break;
      case 'echoMostExpensive': f.marks.push({ k: 'most', src: ctx.card.uid }); break;
      case 'echoCosts': f.marks.push({ k: 'costs', costs: e.costs, src: ctx.card.uid }); break;
      case 'echoAll': f.marks.push({ k: 'all', src: ctx.card.uid }); break;
      case 'echoNext': f.echoNextOfType.push(e.type); break;
      case 'replayLast': {
        // The card before this one (this one is already the last entry on the list).
        const prev = f.played[f.played.length - 2];
        if (prev && prev.type !== 'wound') replay(f, { id: prev.id, up: prev.up, x: prev.x, target: prev.target }, events, ctx.depth + 1);
        break;
      }
      case 'redraw': {
        const out = f.hand.filter((c) => ctx.picks.includes(c.uid));
        if (!out.length) break;
        f.hand = f.hand.filter((c) => !out.includes(c));
        f.discard.push(...out);
        events.push({ t: 'discard', uids: out.map((c) => c.uid), why: resolve(ctx.card.id).def.name });
        drawCards(f, out.length, events);
        break;
      }
      case 'burnDead': {
        const c = f.hand.find((h) => ctx.picks.includes(h.uid) && !worksIn(resolveInst(h).def, f.kind));
        if (!c) break;
        f.hand.splice(f.hand.indexOf(c), 1);
        f.burned.push(c);
        events.push({ t: 'burn', uid: c.uid, id: c.id, why: resolve(ctx.card.id).def.name });
        break;
      }
      case 'nextStrike': f.nextStrikeBonus += num(e.n); break;
      // ---- combo cards ----
      case 'returnLast': {
        let left = e.n === undefined ? 1 : num(e.n);
        for (const { c, face } of lastPlayed(f, ctx, e.only)) {
          if (left <= 0) break;
          const show: Face | undefined = e.flip && face ? (face === 'b' ? 's' : 'b') : undefined;
          if (returnToHand(f, c, events, { ...(show ? { show } : {}), ...(e.free ? { free: true } : {}), ...(e.cheaper ? { cheaper: num(e.cheaper) } : {}) })) left--;
        }
        break;
      }
      case 'copyLast': {
        const p = [...f.played].reverse().find((x) => x.fromHand && x.uid > 0 && x.uid !== ctx.card.uid && !returner(x.id) && x.type !== 'wound');
        if (!p || f.hand.length >= FIGHT.handLimit) break;
        const def = CARDS[p.id];
        const id = def?.face === 's' && def.twin ? def.twin : p.id;
        const c: CardInst = { uid: f.nextUid++, id, temp: true, fades: true, ...(p.up ? { up: true } : {}), ...(def?.face && f.hero !== 'john' ? { showing: def.face } : {}) };
        f.hand.push(c);
        events.push({ t: 'add', id, to: 'hand' }, { t: 'note', text: `A second print of ${def?.name ?? 'it'}: it Fades at the end of the turn.` });
        syncFaces(f);
        break;
      }
      case 'discardToHand': {
        let left = num(e.n);
        // Pick them first: a return can draw (Quick hands), and a draw can shuffle the discard pile away.
        const top = [...f.discard].reverse().filter((c) => !returner(c.id) && c.id !== 'wound' && CARDS[c.id]?.type !== 'doubt');
        for (const c of top) { if (left <= 0) break; if (returnToHand(f, c, events)) left--; }
        break;
      }
      case 'discardToTop': {
        for (let i = f.discard.length - 1; i >= 0; i--) {
          const c = f.discard[i]!;
          if (returner(c.id) || c.id === 'wound' || CARDS[c.id]?.type === 'doubt') continue;
          f.discard.splice(i, 1); f.draw.unshift(c);
          events.push({ t: 'note', text: `${resolveInst(faceInst(c)).def.name} goes on top of your draw pile.` });
          break;
        }
        break;
      }
      case 'bothNext': f.bothNext = true; events.push({ t: 'note', text: 'Night court is in session: the next card you play this turn plays both of its sides.' }); break;
      case 'freeze': f.frozen = Math.max(f.frozen ?? 0, f.turn + num(e.n) - 1); events.push({ t: 'note', text: `Frozen: nobody’s marks can be wiped for ${num(e.n)} turns.` }); break;
      case 'doubleNext': f.doubleNext = (f.doubleNext ?? 0) + 1; events.push({ t: 'note', text: 'Double down: the next card you play this turn plays twice.' }); break;
      case 'chainSpend': if (f.hero === 'ray' && f.chain) { f.chain = 0; events.push({ t: 'chain', n: 0 }); } break;
      case 'habit': f.standing.push({ on: e.on, fx: e.fx, from: ctx.card.id }); break;
      case 'flag': if (e.flag === 'doubleEntry') { f.entryMore = (f.entryMore ?? 0) + 1; break; } f.standing.push({ flag: e.flag, n: e.n === undefined ? 1 : num(e.n), from: ctx.card.id }); break;
    }
  }
}

/** Every card that Burned since `at` in the event list sets off the habits that wait for one (Dec 22). */
function fireBurns(f: Fight, events: Event[], at: number): void {
  const n = events.slice(at).filter((e) => e.t === 'burn').length;
  for (let i = 0; i < n; i++) fire(f, 'burn', events);
}
/** Habits that react to something happening. Their Calm gets no Cool: only Calm cards do. */
function fire(f: Fight, on: Trigger, events: Event[], at?: Enemy, from: Fight['standing'] = f.standing): void {
  for (const h of [...from]) {
    if (!('on' in h) || h.on !== on) continue;
    run(f, h.fx, { card: { id: h.from, up: false, uid: -2 }, type: 'habit', dirty: false, ghost: false, x: 0, target: at && !at.gone ? at : alive(f)[0], strikesBefore: f.strikesThisTurn, bonus: 0, picks: [], depth: 0 }, events);
  }
}

/** How much one hit of a card deals, before the target's own defences. */
/** A solarized print hits 50% harder once 30 minutes are lost this fight. */
const solarize = (n: number, ctx: Ctx): number => (ctx.solar ? Math.floor(n * FIGHT.solarizedMult) : n);

/** How you sit across the table, on one hit of a card (data/stances.ts). John's In his face and Nora's ledger work elsewhere. */
function stanceDamage(f: Fight, ctx: Ctx): number {
  const pressure = ctx.type === 'pressure' || ctx.type === 'strike/pressure', b = FIGHT.stanceBonus;
  switch (f.hero ?? 'kessler') {
    case 'ray': return f.stance === 'lean' ? (ctx.face === 's' ? 1 : 0) : f.stance === 'sit' ? (ctx.face === 's' ? -1 : 0) : ctx.face === 'b' ? b : 0;
    case 'nora': return f.stance === 'sit' && ctx.card.uid !== -2 && resolve(ctx.card.id).def.blackmail !== undefined ? -b : 0;
    case 'john': case 'pruitt': return 0;
    default: return f.stance === 'lean' ? (pressure ? b : 0) : f.stance === 'sit' ? (pressure ? -1 : 0) : ctx.type === 'evidence' ? b : 0;
  }
}
function cardDamage(f: Fight, base: number, ctx: Ctx, target: Enemy): number {
  let n = solarize(base, ctx) + f.edge + (f.edgeTurn ?? 0) + ctx.bonus;
  if (f.kind === 'interrogation' && f.stance) n += stanceDamage(f, ctx);
  if (f.hero === 'ray') {
    if (ctx.face === 's') n += flagTotal(f, 'streetPlus');
    // Ray's strength (playtest round 3): his street side hits harder in a street fight.
    if (ctx.face === 's' && f.kind === 'street' && ctx.type === 'strike') n += FIGHT.rayStreet;
    if (ctx.turned) n += flagTotal(f, ctx.face === 'b' ? 'turnedBadgePlus' : 'turnedStreetPlus');
    // Held chains: Strikes deal +1 for every 2 Chain (every 1 with Title fight).
    if (ctx.type === 'strike' || (FIGHT.chainSwitch && isHit(ctx.type))) n += hasFlag(f, 'chainPer1') ? f.chain ?? 0 : Math.floor((f.chain ?? 0) / FIGHT.chainPer);
  }
  if (ctx.type === 'strike') {
    n += flagTotal(f, 'strikePlus') + flagTotal(f, 'killerInstinct') * ctx.strikesBefore;
    if (hasFlag(f, 'rhythm') && ctx.strikesBefore === 2) n *= 2;
    if (target.traits.includes('knowsYourHook') && ctx.strikesBefore === 0) n = Math.floor(n / 2);
  }
  // Dec 22: Shaw walked a beat with you. The same card twice in a turn hits him for half.
  if (target.sig === 'partner' && f.played.filter((p) => p.id === ctx.card.id).length > 1) n = Math.floor(n / 2);
  if (f.hero === 'john') {
    const drunk = ctx.face === 's', d = f.drink ?? 0, h = heatNow(f);
    if (ctx.type === 'strike') {
      if (drunk) n += flagTotal(f, 'bender');
      n += flagTotal(f, 'dogHair') * Math.floor(d / 2) + flagTotal(f, 'pickledPlus') * Math.max(0, d - 5);
      n += flagTotal(f, 'heatStrike3') * Math.floor(h / 3) + flagTotal(f, 'heatStrike2') * Math.floor(h / 2);
    }
    if (ctx.type === 'pressure' && f.kind === 'interrogation' && ctx.card.uid !== -2) {
      // A sober man is believed: his Pressure lands 2 harder across the table (the other side of nobody believing a drunk).
      if (!drunk) n += FIGHT.soberPressure + flagTotal(f, 'plainSpeak');
    }
    // Dec 22, his build: all in. While he's drunk everything he deals is half again as much, and so is everything he takes (taken()).
    if (johnDrunk(f)) n = scale(n, FIGHT.drunkDeal);
  }
  if (f.hero === 'pruitt' && ctx.card.uid !== -2) {
    const line = CARDS[ctx.card.id]?.line;
    if (line === 'leading' && f.keepsakes.includes('loupe')) n += 2; // Moreau's loupe
    // In the street line cards deal FIGHT.streetLines of their damage (Coyle's blackjack: half again as much for the first 3 turns).
    if (line && f.kind === 'street') n = Math.floor(n * (f.blackjack && f.turn <= FIGHT.blackjackTurns ? FIGHT.blackjackLines : FIGHT.streetLines));
    // His strength, the other side of it (playtest round 3): across the table his lines land a quarter harder.
    if (line && f.kind === 'interrogation') n = Math.ceil(n * FIGHT.tableLines);
  }
  if (f.relics) {
    if (hasRelic(f, 'pipe-wrench') && Object.values(target.statuses).some((x) => x > 0)) n += RELIC_N.crowbar;
    if (hasRelic(f, 'straight-razor') && isHit(ctx.type)) n += RELIC_N.razorHit;
    if (hasRelic(f, 'safelight') && isHit(ctx.type) && ctx.card.up) n += RELIC_N.safelight;
    if (hasRelic(f, 'adding-machine') && isHit(ctx.type)) n += Math.min(RELIC_N.addMax, Math.floor(f.cash / RELIC_N.addPer));
    if (hasRelic(f, 'wall-clock') && f.turn >= RELIC_N.wallTurn) n += RELIC_N.wall;
    if (hasRelic(f, 'dagger') && target.hp >= target.maxHp && isHit(ctx.type)) n += RELIC_N.dagger;
  }
  if (ctx.matchbox) n *= 2;
  if (ctx.dirty && target.traits.includes('framed')) n = scale(n, FACES.framedMult);
  if (ctx.face && target.traits.includes('bogus') && ctx.face === bogusHalves(target)) n = scale(n, FACES.bogusMult);
  if (f.me?.off) n = scale(n, FIGHT.windedMult); // Off balance: he hits a quarter softer
  return Math.max(0, n);
}

/** Which of Ray's sides the bogus cop shrugs off right now: the badge while he shows his own, the street once he drops the act. */
export const bogusHalves = (e: Enemy): Face => (shownMove(e).id === 'flashes-tin' ? 'b' : 's');

/** Damage lands on a target: statuses, told lies in the way, then Grit or Composure. */
function hurt(f: Fight, e: Enemy, raw: number, events: Event[], pastLies = false): void {
  if (e.gone) return;
  if (f.hearing) { events.push({ t: 'dmg', enemy: e.key, n: 0, blocked: raw, hp: e.hp }); return; } // The hearing: hitting him is no use
  let n = raw;
  if (e.statuses.dazed > 0 || e.statuses.sweating > 0) n = scale(n, FIGHT.dazedMult);
  if (raw > 0 && e.traits.includes('covered')) { // the rookie steps in front of every second one
    const kid = alive(f).find((x) => x.traits.includes('watched'));
    e.sigN = (e.sigN ?? 0) + 1;
    if (kid && e.sigN % 2 === 0) { events.push({ t: 'note', text: 'The rookie gets in the way.' }); hurt(f, kid, raw, events, pastLies); return; }
  }
  if (e.traits.includes('shrugItOff') && !e.cancelled && shownMove(e).id === 'wind-up') n = Math.floor(n / 2);
  let blocked = 0;
  if (e.traits.includes('bigShoulders') && n > FACES.doorCap) { blocked = n - FACES.doorCap; n = FACES.doorCap; }
  // A shown Guard (Shaw's version of your Calm) blocks first.
  const guard = !e.cancelled && e.queue.length ? shownMove(e).fx.find((x) => x.k === 'guard') : undefined;
  if (guard && guard.k === 'guard') {
    const take = Math.min(Math.max(0, guard.n - (e.guarded ?? 0)), n);
    e.guarded = (e.guarded ?? 0) + take; n -= take; blocked += take;
  }
  // Dec 22: his own effect, then his Guard.
  if (n > 0 && e.sigTurn !== f.turn && (e.sig === 'retainer' || e.sig === 'slippery')) {
    const take = e.sig === 'retainer' ? Math.min(EFFECTS.retainer, n) : Math.ceil(n / 2);
    e.sigTurn = f.turn; n -= take; blocked += take;
    events.push({ t: 'sig', enemy: e.key, id: e.sig, n: take });
  }
  if (e.cover) { const take = Math.min(e.cover, n); e.cover -= take; n -= take; blocked += take; }
  // Told lies soak up damage, oldest first.
  while (n > 0 && e.told.length && !pastLies) { // Believed: they don't stand in the way
    const lie = e.told[0]!;
    const take = Math.min(lie.block, n);
    lie.block -= take; n -= take; blocked += take;
    if (lie.block <= 0) e.told.shift();
  }
  // A boss steadies after a big turn (Dec 17, combos): once a fight, everything past FIGHT.steadyAt in one turn
  // (the rest of the hit that crosses it, and every hit after it that turn) lands at half.
  if (e.steadied === f.turn) { const h = Math.floor(n / 2); blocked += n - h; n = h; }
  else if (e.steadied === undefined && n > 0 && (e.hurtTurn ?? 0) + n > FIGHT.steadyAt && ENEMIES[e.def]?.steady) {
    const over = (e.hurtTurn ?? 0) + n - FIGHT.steadyAt, h = Math.floor(over / 2);
    if (e.hp - (n - over + h) > 0) { // a hit that finishes him anyway doesn't need the note
      e.steadied = f.turn; blocked += over - h; n = n - over + h;
      events.push({ t: 'note', text: `${e.name} steadies ${ENEMIES[e.def]?.she ? 'herself' : 'himself'}: half damage for the rest of this turn.` });
    }
  }
  e.hp -= n;
  e.hurtTurn = (e.hurtTurn ?? 0) + n;
  if (e.frisked?.length && (e.hurtTurn >= FIGHT.friskBack || e.hp <= 0)) {
    f.hand.push(...e.frisked);
    events.push({ t: 'note', text: `You take back what ${e.name} pocketed.` });
    e.frisked = [];
  }
  events.push({ t: 'dmg', enemy: e.key, n, blocked, hp: Math.max(0, e.hp) });
  if (n > 0) shaken(f, e, n, events);
  if (e.hp <= 0) beat(f, e, events);
  else secondPhase(f, e, events);
}

/** Dec 18: a boss at half or less changes gear, once: his cycle becomes phase2's (the move he shows now still
 *  happens; what comes after is the new cycle). */
function secondPhase(f: Fight, e: Enemy, events: Event[]): void {
  const p2 = ENEMIES[e.def]?.phase2;
  if (!FIGHT.phases || !p2 || e.phased || e.hp * 2 > e.maxHp) return;
  const h = { late: f.late, loop: f.loop };
  const cycle = p2.cycle.filter(([, w]) => whenApplies(w, h)).map(([id]) => id).filter((id) => e.moves.some((m) => m.id === id));
  if (!cycle.length) return;
  e.phased = true; e.cycle = cycle; e.cyclePos = 0;
  e.queue = e.queue.slice(0, 1);
  events.push({ t: 'note', text: `${e.name}: ${p2.line}` });
  if (f.effects) { e.verse += EFFECTS.bossEdge; events.push({ t: 'enraged', enemy: e.key, n: EFFECTS.bossEdge, now: e.verse }); }
}

/** What damage that got through does to some of the Dec 22 faces: the watchman wakes, the bagman spills. */
function shaken(f: Fight, e: Enemy, n: number, events: Event[]): void {
  if (e.traits.includes('asleep')) {
    wake(e);
    if (e.hp > 0) { e.queue = ['comes-to']; e.cancelled = false; events.push({ t: 'note', text: `${e.name} wakes up. He needs a moment to find his feet.` }); } // he loses this move
  }
  if (e.purse) {
    e.spill = (e.spill ?? 0) + n;
    let got = 0;
    while (e.spill >= FACES.spillEvery && e.purse > 0) { e.spill -= FACES.spillEvery; const k = Math.min(FACES.spillCash, e.purse); e.purse -= k; got += k; }
    if (got) { f.cash += got; events.push({ t: 'cash', n: got, why: 'Out of his bag' }); }
  }
}
/** The watchman is up: his own moves from here, no more snoring. */
function wake(e: Enemy): void {
  e.traits = e.traits.filter((t) => t !== 'asleep');
  e.cycle = (e.cycle ?? []).filter((id) => id !== 'snore'); e.cyclePos = 0;
  e.queue = e.queue.slice(0, 1);
}

function beat(f: Fight, e: Enemy, events: Event[], cracked = false): void {
  e.hp = 0;
  e.gone = 'beaten';
  events.push({ t: 'beaten', enemy: e.key, ...(cracked ? { cracked } : {}) });
  if (f.table && e.pool === 'composure') {
    // The Deacon breaks: his bodyguards fold.
    for (const g of alive(f)) { g.gone = 'fled'; events.push({ t: 'fled', enemy: g.key }); }
  }
  if (f.boss && e.key === 0) {
    // Coyle falls: the rest scatter.
    for (const g of alive(f)) { g.gone = 'fled'; events.push({ t: 'fled', enemy: g.key }); }
  }
  if (f.table && e.pool === 'grit') {
    // Absolution: a bodyguard falls and the Deacon gets some of his calm back.
    const him = alive(f).find((x) => x.pool === 'composure' && x.traits.includes('absolution'));
    if (him) {
      const n = Math.min(FIGHT.absolution, him.maxHp - him.hp);
      him.hp += n;
      events.push({ t: 'note', text: `Absolution: ${him.name} gets back ${n} Composure (${him.hp} left).` });
    }
  }
  if (e.purse) { f.cash += e.purse; events.push({ t: 'cash', n: e.purse, why: 'What was left in his bag' }); e.purse = 0; }
  if (e.swiped?.length) {
    for (const c of e.swiped) {
      if (CARDS[c.id]?.canUpgrade !== false) { c.up = true; (f.sharpened ??= []).push(c.uid); }
      f.discard.push(c);
      events.push({ t: 'note', text: `You take back ${CARDS[c.id]?.name ?? 'your card'}, sharper than he found it. It stays sharp tonight.` });
    }
    e.swiped = [];
  }
  if (e.traits.includes('watched')) {
    if (f.hero === 'ray') { f.word = (f.word ?? 0) + FACES.rookieWord; events.push({ t: 'word', n: FACES.rookieWord }); }
    events.push({ t: 'note', text: `The kid goes down. The whole precinct will hear about it: Word +${FACES.rookieWord}.` });
  }
  if (e.traits.includes('covered')) for (const k of alive(f)) if (k.traits.includes('watched')) { k.gone = 'fled'; events.push({ t: 'fled', enemy: k.key }); }
  if (e.traits.includes('sameTable')) for (const g of alive(f)) if (g.traits.includes('sameTable')) { g.verse += FACES.tableEdge; events.push({ t: 'enraged', enemy: g.key, n: FACES.tableEdge, now: g.verse }); }
  if (e.traits.includes('tide')) addUndertow(f, -FACES.tideDrop, events);
  if (e.def === 'dog') for (const m of alive(f)) if (m.traits.includes('master')) { m.verse += FACES.dogEdge; events.push({ t: 'enraged', enemy: m.key, n: FACES.dogEdge, now: m.verse }); }
  if (e.traits.includes('master')) for (const d of alive(f)) if (d.def === 'dog') { d.gone = 'fled'; events.push({ t: 'fled', enemy: d.key }); }
  if (e.traits.includes('coat')) {
    events.push({ t: 'note', text: 'The coat falls open. There are two of them in there.' });
    for (let i = 0; i < 2; i++) {
      const b = buildEnemy('coat-half', f.nextKey++, { late: f.late, loop: f.loop, effects: f.effects }, f.tough ?? 0);
      b.name = i ? 'The bottom half' : 'The top half';
      f.enemies.push(b);
      events.push({ t: 'joined', enemy: b.key, name: b.name });
    }
    rollMoves(f, events);
  }
  if (e.traits.includes('bounty') && heatNow(f) > 0) { f.heat -= FACES.bountyHeat; events.push({ t: 'heat', n: -FACES.bountyHeat, why: 'One less man looking for you' }); }
  if (e.traits.includes('preacher') && !f.sinned) { f.guilt -= FACES.cleanGuilt; events.push({ t: 'note', text: `${e.name} puts his hand on your hat. You feel lighter than you have in years.` }); }
  // Next of kin: half of what he owed is somebody else's now.
  if (e.owed && hasFlag(f, 'nextOfKin')) { const heir = alive(f)[0]; if (heir) oweMarks(f, heir, Math.ceil(e.owed / 2), events); }
  if (hasRelic(f, 'toe-tag') && alive(f).length) relicCalm(f, 'toe-tag', RELIC_N.toeTag, events);
  if (hasRelic(f, 'empty-bottle') && alive(f).length) { ding('empty-bottle', events); f.nerve++; events.push({ t: 'buff', what: 'nerve', n: 1 }); drawCards(f, 1, events); }
  if (hasRelic(f, 'eight-ball') && alive(f).length) { ding('eight-ball', events); for (const g of alive(f)) hurt(f, g, RELIC_N.cueBall, events); }
  if (e.lifted) {
    f.cash += e.lifted;
    events.push({ t: 'cash', n: e.lifted, why: 'You got your cash back' });
    e.lifted = 0;
  }
}

/** Moreau breaks on the spot once enough of his lies have been caught. */
function crack(f: Fight, e: Enemy, events: Event[]): boolean {
  if (e.gone || e.crackAt === null || f.caught.length < e.crackAt) return false;
  beat(f, e, events, true);
  return true;
}

/** Dec 22: Guard on an enemy: it blocks until it's used up or he makes his next move. */
function giveCover(e: Enemy, n: number, events: Event[]): void {
  if (n <= 0) return;
  e.cover = (e.cover ?? 0) + n;
  events.push({ t: 'guard', enemy: e.key, n, now: e.cover });
}
function onMe(f: Fight, s: 'blind' | 'bleed' | 'grief', n: number, events: Event[]): void {
  if (!f.me) return;
  f.me[s] = (f.me[s] ?? 0) + n;
  events.push({ t: 'onMe', s, turns: f.me[s]! });
}
/** Dec 22: caught in a lie, he's Rattled (Kessler only). */
function rattleCaught(f: Fight, e: Enemy, events: Event[]): void {
  if (!f.effects || e.gone) return;
  e.statuses.sweating += EFFECTS.caughtRattles;
  events.push({ t: 'status', enemy: e.key, s: 'sweating', turns: e.statuses.sweating });
}
/** Dec 22: Cracking gives before he moves: straight off his Grit or Composure, past lies and Guard, then 1 less. */
function crackTick(f: Fight, e: Enemy, events: Event[], keep = false): void {
  if (!e.cracking || e.gone) return;
  const n = Math.min(e.cracking, e.hp);
  e.hp -= n; if (!keep) e.cracking -= 1; // Raw nerve sets it off early and leaves it as it was
  events.push({ t: 'dmg', enemy: e.key, n, blocked: 0, hp: e.hp }, { t: 'crack', enemy: e.key, now: e.cracking });
  shaken(f, e, n, events);
  if (e.hp <= 0) beat(f, e, events);
  else secondPhase(f, e, events);
}

/** An Evidence card (or anything like one) against a suspect's lies. */
function catchLie(f: Fight, e: Enemy, tag: Tag, bonus: number, ctx: Ctx, events: Event[]): void {
  const opts = evidenceOptions(f, e, tag);
  const mode = ctx.mode === 'tear' && opts.tear >= 0 ? 'tear' : opts.cancel ? 'cancel' : opts.tear >= 0 ? 'tear' : null;
  if (!mode) return;
  const honest = !ctx.dirty;
  if (mode === 'cancel') {
    const lie = shownLie(f, e)!;
    e.cancelled = true;
    f.caught.push({ lie: lie.id, honest, how: 'cancel' });
    ctx.bonus += bonus;
    events.push({ t: 'lie', enemy: e.key, what: 'cancelled', name: lie.name, honest });
    rattleCaught(f, e, events);
  } else {
    const [lie] = e.told.splice(opts.tear, 1);
    f.caught.push({ lie: lie!.id, honest, how: 'tear' });
    ctx.bonus += Math.floor(bonus / 2); // tearing down gives half the bonus
    events.push({ t: 'lie', enemy: e.key, what: 'torn', name: lie!.name, honest });
  }
  fire(f, 'lieCaught', events);
  if (hasRelic(f, 'guest-book')) relicBuff(f, 'guest-book', 'nerve', RELIC_N.book, events);
  if (hasRelic(f, 'evil-eye')) { ding('evil-eye', events); hurt(f, e, RELIC_N.eye, events); }
  if (hasRelic(f, 'magnifying-glass')) { ding('magnifying-glass', events); drawCards(f, 1, events); }
  crack(f, e, events);
}

// ---------- cards moving between piles ----------

function drawCards(f: Fight, n: number, events: Event[]): void {
  const got: number[] = [];
  let reshuffled = false;
  let skipped = 0;
  for (let i = 0; i < n; i++) {
    if (f.hand.length >= FIGHT.handLimit) { skipped = n - i; break; } // anything past 10 is skipped
    if (!f.draw.length) {
      if (!f.discard.length) break;
      const [mixed, rng] = shuffle(f.rng, f.discard);
      f.rng = rng; f.draw = mixed; f.discard = []; reshuffled = true;
      if (hasRelic(f, 'film-spool')) { f.nerve++; ding('film-spool', events); events.push({ t: 'buff', what: 'nerve', n: 1 }); }
    }
    const c = f.draw.shift()!;
    if (c.id === 'wound' && relicFresh(f, 'gauze')) { relicUse(f, 'gauze', events); f.burned.push(c); events.push({ t: 'burn', uid: c.uid, id: c.id, why: 'gauze' }); i--; continue; }
    // Ray: a two-sided card that was played comes back round showing the side for this kind of fight, as it did at the start
    // (round 3 playtest: after a shuffle his street sides were gone, every card came back badge side up on the street)
    if (f.hero === 'ray' && isTwo(c) && !c.turned && !c.showing) c.showing = f.kind === 'street' ? 's' : 'b';
    f.hand.push(c);
    got.push(c.uid);
  }
  if (got.length || skipped) events.push({ t: 'draw', cards: got, ...(reshuffled ? { reshuffled } : {}), ...(skipped ? { skipped } : {}) });
  for (const uid of got) if (['wound', 'doubt'].includes(CARDS[f.hand.find((c) => c.uid === uid)?.id ?? '']?.type ?? '')) fire(f, 'junk', events); // Used to it
  // A Regret costs minutes every time it is drawn.
  for (const uid of got) if (f.hand.find((c) => c.uid === uid)?.id === 'regret') lose(f, f.loop >= 5 ? FIGHT.regretMinutesLate : FIGHT.regretMinutes, 0, 'Regret', events);
}

function addWound(f: Fight, why: string, events: Event[], by?: Enemy): void {
  settleAccount(f, by, events);
  if (relicFresh(f, 'sewing-kit')) { relicUse(f, 'sewing-kit', events); events.push({ t: 'note', text: 'The sewing kit: that Wound is stitched up on the spot.' }); return; }
  if (f.medal && !f.medalUsed) {
    f.medalUsed = true;
    events.push({ t: 'keepsake', id: 'st-michael' }, { t: 'note', text: "St. Michael: the first thing that should put him down doesn't." });
    return;
  }
  f.discard.push({ uid: f.nextUid++, id: 'wound' });
  events.push({ t: 'wound', why });
}

/** Lose minutes. `prevented` is only for the log. This is the knockout count. */
function lose(f: Fight, n: number, prevented: number, why: string, events: Event[], enemy?: number): void {
  if (n > 0 && enemy !== undefined && hasRelic(f, 'wedding-ring') && !f.ringUsed && f.minutesLost + n >= FIGHT.knockoutAt) { // once a night
    f.ringUsed = true; ding('wedding-ring', events);
    events.push({ t: 'note', text: 'The wedding rings: that one should have put you down. It doesn’t.' });
    prevented += n; n = 0;
  }
  if (n > 1 && enemy !== undefined && relicFresh(f, 'teddy-bear')) { relicUse(f, 'teddy-bear', events); const k = Math.ceil(n * RELIC_N.teddy); prevented += n - k; n = k; }
  if (n > 0) { f.minutesLost += n; f.elapsed += n; f.timesHurt = (f.timesHurt ?? 0) + 1; }
  events.push({ t: 'lost', n, prevented, why, ...(enemy === undefined ? {} : { enemy }) });
  if (n > 0 && enemy !== undefined && hasRelic(f, 'dog-tag') && !f.dogTagUsed && f.minutesLost < FIGHT.knockoutAt) { f.dogTagUsed = true; ding('dog-tag', events); drawCards(f, RELIC_N.dogTagDraw, events); }
  if (f.minutesLost >= RELIC_N.photoAt && f.minutesLost < FIGHT.knockoutAt && relicFresh(f, 'class-photo')) { (f.relicDone ??= []).push('class-photo'); relicBuff(f, 'class-photo', 'edge', RELIC_N.photoEdge, events); }
  if (n > 0 && enemy !== undefined && hasRelic(f, 'mousetrap') && f.minutesLost < FIGHT.knockoutAt) { const by = enemyByKey(f, enemy); if (by && !by.gone) { ding('mousetrap', events); hurt(f, by, RELIC_N.trap, events); } }
}

// ---------- turns ----------

function rollMoves(f: Fight, events: Event[]): void {
  const alone = alive(f).length === 1;
  for (const e of alive(f)) {
    if (hasRelic(f, 'binoculars')) e.seen = Math.max(RELIC_N.seen, e.seen);
    f.rng = fillQueue(e, Math.max(1, e.seen), f.rng, alone, events);
  }
}

/** Nerve the exhibits add at the start of a turn. */
function relicNerve(f: Fight, events: Event[]): number {
  if (!f.relics) return 0;
  let n = 0;
  for (const id of ['blackthorn', 'dead-bulb', 'pill-bottle', 'gas-mask', 'padlock', 'skull', 'moonshine']) if (hasRelic(f, id)) n += RELIC_N.bossNerve;
  if (f.turn === 1 && hasRelic(f, 'cold-coffee')) { n += RELIC_N.coffee; ding('cold-coffee', events); }
  if (f.kind === 'interrogation' && hasRelic(f, 'gavel')) n += RELIC_N.gavelNerve;
  if (f.turn === 1 && hasRelic(f, 'scales')) n -= RELIC_N.scalesNerve;
  if (f.turn === RELIC_N.potTurn && hasRelic(f, 'coffee-pot')) { n += RELIC_N.potNerve; ding('coffee-pot', events); }
  if (hasRelic(f, 'hourglass') && relicTick(f, 'hourglass', RELIC_N.hourglass)) { n++; ding('hourglass', events); }
  if (hasRelic(f, 'water-pitcher') && (f.calmKept ?? 0) >= RELIC_N.pitcherAt) { n += RELIC_N.pitcher; ding('water-pitcher', events); }
  if (f.keptNerve) { n += f.keptNerve; ding('key-ring', events); }
  f.keptNerve = 0;
  return n;
}
/** Cards the exhibits add to the draw at the start of a turn. */
function relicDraw(f: Fight, events: Event[]): number {
  let n = 0;
  if (f.turn === 1 && hasRelic(f, 'bus-ticket')) { n += RELIC_N.ticketDraw; ding('bus-ticket', events); }
  if (f.emptyHand) { n += RELIC_N.candleDraw; ding('candle-end', events); }
  if (f.turn % 2 === 0 && hasRelic(f, 'radio')) { n += RELIC_N.radioDraw; ding('radio', events); }
  if (f.unhurt) { n += RELIC_N.smokes; ding('smokes', events); }
  if (f.relics) { f.emptyHand = false; f.unhurt = false; }
  return n;
}

function beginTurn(f: Fight, events: Event[]): void {
  f.turn++;
  const calmWas = f.calm;
  // Pruitt's build (Dec 22): half of the Calm he didn't use is still there (all of it with Continuance).
  f.calm = 0;
  if (f.hero === 'pruitt') {
    const real = Math.max(0, calmWas - (f.calmLoose ?? 0)), half = scale(real, FIGHT.calmKept);
    f.calm = hasFlag(f, 'keepCalm') || hasRelic(f, 'briefcase') ? real : Math.min(real, half + (hasRelic(f, 'rubber-stamp') ? RELIC_N.rubber : 0));
    if (f.calm > half) for (const id of hasRelic(f, 'briefcase') ? ['briefcase'] : hasFlag(f, 'keepCalm') ? [] : ['rubber-stamp']) ding(id, events);
  }
  f.calmLoose = 0;
  if (f.calm > 0 && alive(f).some((e) => e.traits.includes('heckler'))) {
    const was = f.calm; f.calm = Math.floor(f.calm * (1 - FACES.heckle));
    events.push({ t: 'calm', n: f.calm - was, total: f.calm }, { t: 'note', text: `He won’t shut up. ${was - f.calm} of the Calm you saved is gone.` });
  }
  if (f.hero === 'pruitt') f.calmKept = f.calm;
  if (f.hero === 'john') f.edgeTurn = 0;
  if (f.turn > 1 && hasRelic(f, 'umbrella') && Math.min(RELIC_N.umbrella, calmWas) > f.calm) { f.calm = Math.min(RELIC_N.umbrella, calmWas); ding('umbrella', events); }
  if (f.turn === 1 && hasRelic(f, 'cigar-tin')) { if (f.ambush) f.calm = calmWas; else { f.calm = RELIC_N.tinCalm; ding('cigar-tin', events); } } // in an ambush it was spent on their first hits
  if (hasRelic(f, 'scales')) { f.calm += RELIC_N.scalesCalm; ding('scales', events); }
  if (f.relics) { f.ledger = false; f.guitarDone = false; }
  f.played = [];
  f.strikesThisTurn = 0;
  f.discount = 0;
  f.marks = [];
  f.echoNextOfType = [];
  f.evidenceTax = f.evidenceTaxNext; f.evidenceTaxNext = 0;
  f.dirtyDiscount = f.dirtyDiscountNext ?? 0; f.dirtyDiscountNext = 0;
  for (const e of f.enemies) e.hurtTurn = 0;
  f.firstStrikeBonus = f.nextStrikeBonus; f.nextStrikeBonus = 0;
  f.dug = false;
  f.cluesThisTurn = 0;
  f.returned = {}; f.freeNow = []; f.cheaperNow = {}; f.returnBonus = {}; f.doubleNext = 0; f.strikeBoost = 0;
  f.nerve = Math.max(0, f.maxNerve + flagTotal(f, 'nerveUp') + (f.turn === 1 ? f.firstTurnNerve : 0) + (f.nerveNext ?? 0) + relicNerve(f, events));
  f.nerveNext = 0;
  if (f.hero === 'ray') { f.badgeTurn = 0; f.streetTurn = 0; f.chainKeep = false; f.switchTurn = 0; f.bothNext = false; }
  if (f.hero === 'john') f.soberTurn = 0;
  if (f.hero === 'pruitt') { f.billTurn = 0; f.leadingTurn = 0; }
  if (f.hero === 'nora') {
    f.entryMore = 0;
    f.bayLast = undefined; // the rosary only brings back this turn's card
  }
  for (const c of f.hand) delete c.locked;

  for (const [turn, id] of f.reinforce.filter(([t]) => t === f.turn)) {
    void turn;
    const e = buildEnemy(id, f.nextKey++, { late: f.late, loop: f.loop, effects: f.effects }, f.tough ?? 0);
    f.enemies.push(e);
    events.push({ t: 'joined', enemy: e.key, name: e.name });
  }
  // Coyle's dockhands: another every few turns while he stands, never more than the cap at once.
  if (f.every && f.turn > 1 && f.turn % f.every[0] === 1 && f.enemies[0] && !f.enemies[0].gone) {
    const [, id, cap] = f.every;
    if (alive(f).filter((x) => x.def === id).length < cap) {
      const e = buildEnemy(id, f.nextKey++, { late: f.late, loop: f.loop, effects: f.effects }, f.tough ?? 0);
      f.enemies.push(e);
      events.push({ t: 'joined', enemy: e.key, name: e.name });
    }
  }
  rollMoves(f, events);
  events.push({ t: 'turn', turn: f.turn, nerve: f.nerve });
  if (f.calm) events.push({ t: 'calm', n: f.calm, total: f.calm, kept: true });
  // Turnover: last turn's cards come back showing their other side.
  for (const c of f.turnBack ?? []) { f.hand.push(c); events.push({ t: 'turned', uid: c.uid }); fire(f, 'turnover', events); }
  if (f.turnBack) f.turnBack = [];
  drawCards(f, Math.max(0, f.drawPerTurn - (f.drawLess ?? 0) + relicDraw(f, events)), events);
  f.drawLess = 0;
  syncFaces(f);
  if (f.hero === 'pruitt') pruittTurn(f, events);
  if (hasRelic(f, 'moonshine') && f.turn % RELIC_N.shineTurns === 0) { ding('moonshine', events); addDrink(f, RELIC_N.shineDrink, events); }
  if (hasRelic(f, 'two-headed-coin')) { ding('two-headed-coin', events); addChain(f, RELIC_N.coinChain, events); }
  if (f.hero === 'nora') {
    bayTakes(f, events);
    if (hasFlag(f, 'compound')) for (const e of alive(f)) if ((e.owed ?? 0) >= 2) oweMarks(f, e, flagTotal(f, 'compound'), events);
    // Interest on interest: what they owe doubles (up to the cap).
    if (hasFlag(f, 'interest')) for (const e of alive(f)) oweMarks(f, e, Math.min(flagTotal(f, 'interest'), e.owed ?? 0), events);
    if (hasFlag(f, 'kneeler') && (f.undertow ?? 0) < 30) { const n = 2 * flagTotal(f, 'kneeler'); f.calm += n; events.push({ t: 'calm', n, total: f.calm }); }
  }

  // Moves that mess with "your next hand".
  for (; f.discardsNext > 0 && f.hand.length; f.discardsNext--) {
    const [i, rng] = nextInt(f.rng, 0, f.hand.length - 1);
    f.rng = rng;
    const [c] = f.hand.splice(i, 1);
    f.discard.push(c!);
    events.push({ t: 'discard', uids: [c!.uid], why: 'Shoved' });
  }
  f.discardsNext = 0;
  // Frisk: the vice sergeant pockets one card from this hand until you hurt him hard.
  if (f.friskNext !== undefined) {
    const cop = f.enemies.find((e) => e.key === f.friskNext && !e.gone), can = f.hand.filter((c) => !c.temp && !['wound', 'doubt'].includes(resolveInst(c).def.type));
    if (cop && can.length) {
      const [i, rng] = nextInt(f.rng, 0, can.length - 1);
      f.rng = rng;
      const c = can[i]!;
      f.hand.splice(f.hand.indexOf(c), 1);
      (cop.frisked ??= []).push(c);
      events.push({ t: 'discard', uids: [c.uid], why: 'Frisked' }, { t: 'note', text: `${cop.name} pockets ${CARDS[c.id]?.name ?? 'a card'}. Hurt him ${FIGHT.friskBack} in one turn to get it back.` });
    }
    f.friskNext = undefined;
  }
  const locked: number[] = [];
  for (; f.locksNext > 0; f.locksNext--) {
    const free = f.hand.filter((c) => !c.locked);
    if (!free.length) break;
    const [i, rng] = nextInt(f.rng, 0, free.length - 1);
    f.rng = rng;
    free[i]!.locked = true;
    locked.push(free[i]!.uid);
  }
  f.locksNext = 0;
  if (locked.length) events.push({ t: 'locked', uids: locked });

  if (f.debt) { lose(f, f.debt, 0, 'Borrowed time', events); f.debt = 0; }
  // A Dirty habit's price, every turn it stays in play (Brass knuckles).
  for (const h of f.habitsPlayed) { const d = resolveInst(h).def; if (d.tick) lose(f, d.tick, 0, `${d.name}'s cost`, events); }
  if (f.hero !== 'john') oldSelfVoice(f, events);
  fire(f, 'turnStart', events);
  syncFaces(f);
  // Echoes replay after the draw.
  const ghosts = f.ghosts;
  f.ghosts = [];
  for (const g of ghosts) replay(f, g, events);
  if (f.turn === 1 && f.relics) {
    if (hasRelic(f, 'dynamite')) { relicAll(f, 'dynamite', RELIC_N.dynamite, events); lose(f, RELIC_N.dynamiteMinutes, 0, 'The dynamite', events); }
    const top = [...alive(f)].sort((a, b) => b.hp - a.hp)[0];
    if (top && hasRelic(f, 'brick')) { ding('brick', events); hurt(f, top, RELIC_N.brick, events); }
  }
  if (f.turn === RELIC_N.recordTurn && hasRelic(f, 'gramophone')) {
    ding('gramophone', events);
    for (const e of alive(f)) { const k = e.pool === 'grit' ? 'winded' : 'flustered'; e.statuses[k] += RELIC_N.recordTurns; events.push({ t: 'status', enemy: e.key, s: k, turns: e.statuses[k] }); }
  }
  if (f.turn === RELIC_N.clockTurn && hasRelic(f, 'alarm-clock')) { f.edge += RELIC_N.clockEdge; ding('alarm-clock', events); events.push({ t: 'buff', what: 'edge', n: RELIC_N.clockEdge }); }
  if (hasRelic(f, 'phone-cord') && relicTurn(f)) { ding('phone-cord', events); for (const e of alive(f)) hurt(f, e, RELIC_N.cordHit, events); }
  settle(f, events);
}

/** The telephone cord's turn: 3, 6, 9... */
const relicTurn = (f: Fight): boolean => f.turn % RELIC_N.cordTurns === 0;

/** Pruitt at the start of a turn: the ring's Foundation, a line that comes back, a uniform turning up. */
function pruittTurn(f: Fight, events: Event[]): void {
  // The law school ring: every fight starts with a Foundation in hand.
  if (f.turn === 1 && f.keepsakes.includes('law-ring') && !f.hand.some((c) => CARDS[c.id]?.line === 'foundation')) {
    for (const pile of [f.draw, f.discard]) {
      const k = pile.findIndex((c) => CARDS[c.id]?.line === 'foundation');
      if (k < 0) continue;
      const [c] = pile.splice(k, 1);
      f.hand.push(c!);
      events.push({ t: 'keepsake', id: 'law-ring' }, { t: 'draw', cards: [c!.uid] });
      break;
    }
  }
  if (f.pencilBack && !f.line?.open) { openLine(f, f.pencilBack, events); events.push({ t: 'note', text: 'The steno pencil: the line picks up where it stopped.' }); }
  f.pencilBack = 0;
  if (hasFlag(f, 'autoLine') && !f.line?.open) openLine(f, 0, events);
  if (f.uniformIn !== undefined && f.uniformIn > 0) {
    f.uniformIn--;
    if (f.uniformIn === 0 && f.kind === 'street') {
      for (const e of alive(f)) { e.gone = 'fled'; events.push({ t: 'fled', enemy: e.key }); }
      f.rewardLost = true;
      events.push({ t: 'say', who: 'uniform', text: 'All right, break it up. Counsellor? Go home.' });
    }
  }
}

// ---------- his old self's voice (Gameplay.md) ----------

/** His old self cutting in, by Guilt tier (low, middle, high, worst): tempting at first, then crueler. */
const CUT_IN: Record<number, string[]> = {
  0: [
    'You’re asking nicely. Since when do we ask nicely?',
    'This would go quicker my way. You know it would.',
    'Just this once. Nobody keeps score in a back room.',
  ],
  1: [
    'He’ll talk. They always talk, once you stop being polite about it.',
    'He’s lying to you. Everybody in this city does. Make it cost him.',
    'Shut the door. Nobody needs to see this part.',
  ],
  2: [
    'Go on. You remember how this part goes.',
    'Use your hands. They still know the way.',
    'You used to get a confession before the coffee went cold.',
  ],
  3: [
    'Abrams didn’t get a choice either. Do it.',
    'This is who we are. The rest is a coat you put on.',
    'Watch him sweat. Tell me you don’t like it.',
  ],
};
/** Lean on him talking when drawn, by Guilt tier (silent at low). */
const LEAN_LINES: Record<number, string[]> = {
  1: [
    'Everybody in this town leans on somebody. Might as well be you.',
    'He’d do worse to you and sleep fine after. Go on.',
    'One push. Nobody in this city is counting.',
  ],
  2: [
    'There you are. I wondered where you’d got to.',
    'Remember how this feels? You used to like it.',
    'Put your weight on him. It’s what you’re for.',
  ],
  3: [
    'We built a career on this. Don’t get shy now.',
    'Don’t look at me like that. You picked me up.',
    'We leaned on Abrams once. Look how quiet he went.',
  ],
};

/** At the start of a turn: Lean on him talks when drawn (middle tier up), and in an interrogation his
 * old self may cut in, once a fight, offering a Dirty card at 0 Nerve that Fades. Odds rise with Guilt. */
function oldSelfVoice(f: Fight, events: Event[]): void {
  if (f.cat) { catVoice(f, events); return; } // Kessler: the cat says it now; Lean on him stays quiet
  const tier = f.guiltTier ?? 0;
  const lean = f.hand.find((c) => c.id === 'lean-on-him');
  if (lean && tier >= 1 && !f.leanSpoke) {
    const lines = LEAN_LINES[tier]!, [i, rng] = nextInt(f.rng, 0, lines.length - 1);
    f.rng = rng; f.leanSpoke = true;
    events.push({ t: 'oldSelf', text: lines[i]!, id: 'lean-on-him' });
  }
  if (f.kind !== 'interrogation' || f.oldSelfDone || f.turn < 2) return;
  const [roll, r1] = nextInt(f.rng, 1, 100);
  f.rng = r1;
  if (roll > FIGHT.oldSelfOdds[tier as 0 | 1 | 2 | 3]) return;
  const pool = REWARD_POOL.filter((d) => d.dirty && worksIn(d, f.kind));
  if (!pool.length) return;
  const [p, r2] = nextInt(f.rng, 0, pool.length - 1), lines = CUT_IN[tier] ?? CUT_IN[0]!, [l, r3] = nextInt(r2, 0, lines.length - 1);
  f.rng = r3; f.oldSelfDone = true;
  const c: CardInst = { uid: f.nextUid++, id: pool[p]!.id, temp: true, fades: true, free: true };
  f.hand.push(c); // drawn even past the hand limit
  events.push({ t: 'oldSelf', text: lines[l]!, id: c.id }, { t: 'add', id: c.id, to: 'hand' });
}

/** The black cat, at most once a fight and only while it's on the table (Kessler): in an interrogation it may slide
 * him a free Dirty card (the old self's old offer, same odds); otherwise it puts a paw on the card it likes best:
 * Lean on him, then any Dirty card, and only now and then (CAT.cleanOdds) the biggest clean hit he can pay for. Playing that card this turn gives Nerve back (CAT.pawNerve). */
function catVoice(f: Fight, events: Event[]): void {
  catWalk(f);
  if (!f.catHere || f.catDone || f.turn < (f.kind === 'interrogation' ? 2 : 1)) return;
  const tier = Math.min(3, Math.max(0, f.guiltTier ?? 0));
  if (f.kind === 'interrogation') {
    const [roll, r1] = nextInt(f.rng, 1, 100);
    f.rng = r1;
    const pool = REWARD_POOL.filter((d) => d.dirty && worksIn(d, f.kind));
    if (roll <= FIGHT.oldSelfOdds[tier as 0 | 1 | 2 | 3] && pool.length) {
      const lines = CAT_OFFER[tier]!, [p, r2] = nextInt(f.rng, 0, pool.length - 1), [l, r3] = nextInt(r2, 0, lines.length - 1);
      f.rng = r3; f.catDone = true;
      const c: CardInst = { uid: f.nextUid++, id: pool[p]!.id, temp: true, fades: true, free: true };
      f.hand.push(c); f.catPaw = c.uid;
      events.push({ t: 'cat', text: lines[l]!, uid: c.uid }, { t: 'add', id: c.id, to: 'hand' });
      return;
    }
  }
  const score = (c: CardInst): number => {
    if (c.locked || whyNot(f, c)) return -1;
    const r = resolveInst(c);
    if (r.def.type === 'wound' || r.def.type === 'doubt') return -1;
    const hit = r.fx.reduce((s, e) => s + (e.k === 'dmg' && typeof e.n === 'number' ? e.n : 0), 0);
    return (c.id === 'lean-on-him' ? 2000 : 0) + (r.def.dirty ? 1000 : 0) + hit;
  };
  let best: CardInst | null = null, top = 0;
  for (const c of f.hand) { const s = score(c); if (s > top) { top = s; best = c; } }
  if (!best) return; // nothing it likes: it waits for the next hand
  if (top < 1000) { // no Dirty card: it mostly keeps quiet and waits
    const [roll, r0] = nextInt(f.rng, 1, 100);
    f.rng = r0;
    if (roll > CAT.cleanOdds) return;
  }
  const lines = CAT_PAW[tier]!, [l, r] = nextInt(f.rng, 0, lines.length - 1);
  f.rng = r; f.catDone = true; f.catPaw = best.uid;
  events.push({ t: 'cat', text: lines[l]!, uid: best.uid });
}

/** At each turn start the cat may walk in or out. It turns up for its paw on its first turn (the second in an
 * interrogation), stays a turn or two, wanders off for a few, and comes back. It only suggests a card while it's
 * there, in some fights (CAT.suggestOdds), at most once. */
function catWalk(f: Fight): void {
  if (f.catWait === undefined) {
    f.catHere = false; f.catWait = f.kind === 'interrogation' ? 1 : 0;
    const [roll, r] = nextInt(f.rng, 1, 100);
    f.rng = r;
    if (roll > CAT.suggestOdds) f.catDone = true; // this fight it only watches
  }
  if (f.catWait > 0) { f.catWait--; return; }
  const [lo, hi] = f.catHere ? CAT.away : CAT.stay, [n, r] = nextInt(f.rng, lo, hi);
  f.rng = r; f.catHere = !f.catHere; f.catWait = n;
  if (!f.catHere) f.catPaw = undefined;
}

function endTurn(f: Fight, events: Event[]): void {
  f.catPaw = undefined; // the paw only counts the turn it was put down
  if (hasRelic(f, 'key-ring')) f.keptNerve = Math.min(RELIC_N.keys, Math.max(0, f.nerve));
  if (hasRelic(f, 'candle-end')) f.emptyHand = !f.hand.length;
  if (hasRelic(f, 'bucket') && f.hand.length) { relicAll(f, 'bucket', RELIC_N.bucket * f.hand.length, events); if (settle(f, events)) return; }
  const sweat = f.hand.filter((c) => c.id === 'cold-sweat').length;
  if (sweat) { lose(f, sweat * FIGHT.coldSweat, 0, 'Cold sweat', events); if (settle(f, events)) return; }
  syncFaces(f);
  if (f.hero === 'john' && f.kind === 'interrogation' && (f.stance === 'sit' || f.stance === 'stand')) addDrink(f, f.stance === 'sit' ? 1 : -1, events); // Slump / Straighten up
  fire(f, 'turnEnd', events);
  for (const c of f.hand.filter((h) => h.id === 'lit-stick')) { // still holding it
    const stop = Math.min(f.calm, FACES.stickMinutes);
    f.calm -= stop;
    lose(f, FACES.stickMinutes - stop, stop, 'Lit stick', events);
    f.hand.splice(f.hand.indexOf(c), 1); f.burned.push(c);
    events.push({ t: 'burn', uid: c.uid, id: c.id, why: 'it goes off' });
  }
  for (const c of f.hand.filter((h) => h.id === 'loose-bottle')) { // kept it: it doesn't stay full
    f.hand.splice(f.hand.indexOf(c), 1); f.burned.push(c);
    events.push({ t: 'burn', uid: c.uid, id: c.id, why: 'he drinks it' });
    addDrink(f, FACES.bottleDrink, events);
  }
  const papers = f.hand.filter((h) => h.id === 'papers').length * FACES.papersMinutes;
  if (papers) { const stop = Math.min(f.calm, papers); f.calm -= stop; lose(f, papers - stop, stop, 'Papers', events); }
  if (f.me?.bleed) { lose(f, f.me.bleed, 0, 'Bleeding', events); f.me.bleed--; }
  if (f.nerve > 0) for (const e of alive(f)) if (e.sig === 'tithe' && e.hp < e.maxHp) { // the Deacon collects what you didn't spend
    const n = Math.min(EFFECTS.tithe * f.nerve, e.maxHp - e.hp);
    e.hp += n;
    events.push({ t: 'sig', enemy: e.key, id: 'tithe', n, hp: e.hp });
  }
  if (f.lesson && !f.switchTurn) shawHits(f, 'A turn without changing sides', events);
  if (!FIGHT.chainSwitch && f.hero === 'ray' && f.strikesThisTurn === 0 && !f.chainKeep && !hasFlag(f, 'idleKeep') && f.kind === 'street') breakChain(f, 'a turn without a Strike', events);
  if (alive(f).some((e) => e.traits.includes('bleed'))) {
    const wounds = f.hand.filter((c) => c.id === 'wound').length;
    if (wounds) lose(f, wounds * FIGHT.bleedMinutes, 0, 'Bleed', events);
  }

  // Echo cards played this turn pick what they will replay.
  const fromHand = f.played.filter((p) => p.fromHand && p.type !== 'wound');
  const ghost = (p: Played): Ghost => ({ id: p.id, up: p.up, x: p.x, target: p.target });
  for (const m of f.marks) {
    const pool = fromHand.filter((p) => p.uid !== m.src); // an echo card skips itself
    if (m.k === 'last') { const p = pool[pool.length - 1]; if (p) for (let i = 0; i < m.times; i++) queueGhost(f, ghost(p), events); }
    else if (m.k === 'most') { const p = pool.reduce<Played | undefined>((best, x) => (!best || x.cost > best.cost ? x : best), undefined); if (p) queueGhost(f, ghost(p), events); }
    else if (m.k === 'costs') for (const p of pool) { const c = resolve(p.id, p.up).cost; if (c !== 'X' && m.costs.includes(c)) queueGhost(f, ghost(p), events); }
    else for (const p of pool) queueGhost(f, ghost(p), events);
  }
  f.marks = [];

  // The hand: Fades burns, Hold stays, the rest is discarded.
  const keep: CardInst[] = [];
  const gone: number[] = [];
  for (const c of f.hand) {
    const kw = resolveInst(faceInst(c)).kw;
    delete c.locked;
    if (kw.fades || c.fades) { f.burned.push(c); events.push({ t: 'burn', uid: c.uid, id: c.id, why: 'fades' }); }
    else if (hasRelic(f, 'binder-clip') && resolveInst(faceInst(c)).def.type === 'evidence') keep.push(c);
    else if (f.highTide && !c.temp) { (f.under ??= []).push(c); events.push({ t: 'bay', uid: c.uid }); }
    else if (kw.hold) { c.held = (c.held ?? 0) + 1; keep.push(c); }
    else { f.discard.push(c); gone.push(c.uid); }
  }
  f.hand = keep;
  if (gone.length) events.push({ t: 'discard', uids: gone, why: 'end of turn' });

  if (f.relics) {
    ashtray(f, events); // the cards that Faded
    if (hasRelic(f, 'chess-knight') && !fromHand.some((p) => isHit(p.type))) { f.nerveNext = (f.nerveNext ?? 0) + 1; ding('chess-knight', events); }
    if (alive(f).length && calmAtEnd(f) > f.calm) { if (paperOn(f)) ding('rolled-newspaper', events); if (corkOn(f)) ding('corkscrew', events); f.calm = calmAtEnd(f); events.push({ t: 'calm', n: f.calm, total: f.calm }); }
  }
  f.elapsed += FIGHT.turnMinutes; // the clock between turns: not part of the knockout count
  if (settle(f, events)) return;
  const lostBefore = f.minutesLost;
  enemyPhase(f, events);
  if (settle(f, events)) return;
  if (f.minutesLost === lostBefore) fire(f, 'heldFirm', events);
  if (f.hearing && --f.hearing === 0) { // The hearing: he outlasted them
    events.push({ t: 'note', text: 'Time. He is out of breath before I am out of words.' });
    for (const e of alive(f)) beat(f, e, events);
  }
  for (const e of alive(f)) {
    if (e.traits.includes('writesUp') && (e.sigN ?? 0) >= FACES.reportAt) { // the report goes in without you
      e.gone = 'fled'; f.rewardLost = true; f.heat += FACES.reportHeat;
      events.push({ t: 'say', who: e.def, text: 'That will do. You can read it with everybody else.' }, { t: 'fled', enemy: e.key }, { t: 'heat', n: FACES.reportHeat, why: 'His report' });
    }
    if (e.traits.includes('skips') && e.owed) { e.owed = Math.max(0, e.owed - FACES.skipsMarks); events.push({ t: 'owed', enemy: e.key, n: e.owed }, { t: 'note', text: `He never heard of it. ${e.owed ? `${e.owed} of his marks left` : 'His page is blank'}.` }); }
    if (e.traits.includes('rich') && (e.owed ?? 0) < FACES.richStop) giveCover(e, FACES.richGuard, events);
  }
  for (const e of alive(f)) if (e.traits.includes('patient') && f.turn >= FACES.clientTurns) { // you stood there and took it
    e.gone = 'fled';
    events.push({ t: 'sat', enemy: e.key }, { t: 'say', who: e.def, text: 'I don’t even want to hit you any more. Sit down. Nobody ever let me finish.' });
  }
  if (settle(f, events)) return;
  if (hasRelic(f, 'smokes')) f.unhurt = f.minutesLost === lostBefore;
  beginTurn(f, events);
}

function enemyPhase(f: Fight, events: Event[]): void {
  let cornerJabs = 0;
  f.lastMoveMinutes = 0;
  f.rally = 0;
  const lawyerWas = f.lawyerIn, meWas = { ...f.me };
  for (const e of alive(f)) e.cover = 0; // last turn's Guard is spent
  for (const e of [...alive(f)]) {
    if (f.minutesLost >= FIGHT.knockoutAt) break;
    crackTick(f, e, events);
    if (e.gone) continue;
    if (e.sig === 'union' && alive(f).some((g) => g.def === 'dockhand')) giveCover(e, EFFECTS.union, events);
    const m = shownMove(e);
    if (e.skipNext && !e.cancelled) { e.cancelled = true; e.skipNext = false; events.push({ t: 'note', text: e.traits.includes('loud') ? `${e.name} is lost for words. He does nothing this turn.` : `Mistrial: ${e.name} does nothing this turn.` }); }
    if (e.rewind) { events.push({ t: 'move', enemy: e.key, move: m.id, name: m.name, cancelled: true }); continue; }
    if (!e.cancelled) springObjection(f, e, m, events);
    if (e.cancelled) { f.moveShield = 0; f.moveHalf = false; f.moveReflect = false; events.push({ t: 'move', enemy: e.key, move: m.id, name: m.name, cancelled: true }); continue; }
    events.push({ t: 'move', enemy: e.key, move: m.id, name: m.name });
    if (m.lie) {
      const full = m.lie.block + (m.lie.perGuard ?? 0) * guards(f);
      let block = Math.max(0, (e.statuses.flustered > 0 ? scale(full, FIGHT.windedMult) : full) + (e.clam ?? 0));
      if (f.moveHalf) block = Math.floor(block / 2);
      e.clam = 0;
      e.told.push({ id: m.lie.id, name: m.name, tag: m.lie.tag, block });
      events.push({ t: 'lie', enemy: e.key, what: 'told', name: m.name, block });
      // You can't lead a witness who's just told you a lie (Under oath: the next one doesn't count).
      if (f.hero === 'pruitt' && f.line?.open) { if (f.kind === 'interrogation' && f.stance === 'stand') events.push({ t: 'note', text: 'For the record: the lie goes in the transcript, and the line holds.' }); else if (f.oath) { f.oath = false; events.push({ t: 'note', text: 'Under oath: the lie stands, and so does the line.' }); } else breakLine(f, `${e.name} lies`, events); }
    }
    if (e.def === 'corner-boy' && m.id === 'jab') cornerJabs++;
    doMove(f, e, m, events);
    if (m.id === 'snore') { e.sigN = (e.sigN ?? 0) + 1; if (e.sigN >= FACES.sleepTurns) { wake(e); events.push({ t: 'note', text: `${e.name} has had his sleep.` }); } }
    if (m.fx.some((x) => x.k === 'hit' && x.perTab)) e.sigN = 0; // the rival's page is clean again
    f.moveShield = 0; f.moveHalf = false; f.moveReflect = false;
    if (!m.fx.some((x) => x.k === 'repeat')) e.lastDone = m.id;
  }
  foldDebts(f, events);
  // A set Objection that Fades goes if it hasn't sprung by the end of their turn.
  if (f.set?.length) for (const c of [...f.set]) if (resolveInst(c).kw.fades) { f.set.splice(f.set.indexOf(c), 1); f.burned.push(c); events.push({ t: 'burn', uid: c.uid, id: c.id, why: 'fades' }); }
  if (cornerJabs >= 3 && alive(f).some((e) => e.traits.includes('gangUp'))) addWound(f, 'Gang up', events);

  f.mouthOff = f.mouthOffNext; f.mouthOffNext = false;
  for (const e of alive(f)) {
    for (const s of Object.keys(e.statuses) as (keyof Enemy['statuses'])[]) if (e.statuses[s] > 0) e.statuses[s]--;
    e.rewind = false; // the watch's hit just misses (Dec 18: no repeat any more)
    e.queue.shift();
    e.seen = Math.max(e.traits.includes('loud') ? 2 : 1, e.seen - 1);
    e.cancelled = false;
    e.madeLie = null;
    e.guarded = 0;
  }
  // What was already on you wears off by a turn; what landed just now lasts through your next turn and theirs.
  if (f.me) {
    if (meWas.rattled) f.me.rattled--;
    if (meWas.off) f.me.off--;
    if (meWas.blind) f.me.blind!--;
    if (meWas.grief) f.me.grief!--;
  }
  if (f.gag && --f.gag === 0) { f.nerveNext = (f.nerveNext ?? 0) - 1; events.push({ t: 'note', text: 'The gag order lifts: 1 less Nerve this turn.' }); }
  if (lawyerWas !== null && f.lawyerIn !== null) f.lawyerIn -= 1;
  rollMoves(f, events);
}

function hurtWard(f: Fight, n: number, stop: number, why: string, events: Event[]): void {
  const w = f.ward!;
  w.hp = Math.max(0, w.hp - n);
  events.push({ t: 'note', text: `${why} goes at ${w.name}: ${n} minutes${stop ? ` (${stop} stopped)` : ''}. ${w.hp} left.` });
  if (w.hp <= 0) { w.down = true; f.rewardLost = true; events.push({ t: 'note', text: `${w.name} goes down. Whatever they knew goes with them: no reward.` }); }
}

function doMove(f: Fight, e: Enemy, m: Move, events: Event[]): void {
  let tried = 0;
  const toWard = atWitness(f, e);
  for (const x of m.fx) {
    if (e.gone === 'beaten') break; // his own punch came back at him (Countersuit, Out of order)
    switch (x.k) {
      case 'hit': {
        let n = x.n + (x.perWound ?? 0) * woundsInDeck(f) + (x.perTab ? x.perTab * (e.sigN ?? 0) + (e.sigN ? e.verse : 0) : e.verse);
        let wound = !!x.wound;
        let noCalm = !!x.noCalm;
        if (e.def === 'hired-muscle' && m.id === 'swing' && e.windup) { n *= 2; wound = true; e.windup = false; }
        if (e.def === 'dockhand') n += f.rally ?? 0;
        if (e.traits.includes('vig')) n += FIGHT.vigPerTurn * Math.max(0, f.turn - 1);
        if (e.traits.includes('bounty')) n += heatNow(f);
        if (e.traits.includes('tide')) n += Math.floor((f.undertow ?? 0) / FACES.tideEvery);
        if (e.def === 'corner-boy' && m.id === 'jab' && f.mouthOff) n += FIGHT.mouthOffMinutes;
        if (m.id === 'cut' && e.feint) { noCalm = true; e.feint = false; }
        if (e.statuses.winded > 0) n = scale(n, FIGHT.windedMult);
        if (f.kind === 'interrogation' && f.stance) n = Math.max(0, n + stanceOf(f.hero, f.stance).hurt); // how you sit: his words land harder or softer (data/stances.ts)
        if (f.hero === 'john' && hasFlag(f, 'punchDrunk')) n = Math.max(0, n - flagTotal(f, 'punchDrunk') * Math.floor((f.drink ?? 0) / 3));
        if (f.me?.rattled && !toWard) n = scale(n, FIGHT.dazedMult);
        if (!toWard) n = relicHit(f, taken(f, e, n)); // then the belt and the horseshoe
        if (f.moveHalf) n = Math.floor(n / 2);
        if (f.moveReflect && n > 0) { const back = Math.floor(n / 2); n -= back; if (back) { events.push({ t: 'note', text: `Out of order: ${e.name} takes ${back} of it himself.` }); hurt(f, e, back, events); } }
        const swings = (x.times ?? 1) * seenAs(f, e);
        for (let i = 0; i < swings; i++) {
          if ((e.gone as string | null) === 'beaten') break;
          let n1 = n;
          if (f.exposed && n > 0 && !toWard) { n1 *= 2; f.exposed = false; }
          tried += n1;
          if (f.hero === 'pruitt' && hasFlag(f, 'lawyerShield') && f.lawyerTurn !== f.turn && n1 > 0) { f.lawyerTurn = f.turn; n1 = Math.max(0, n1 - flagTotal(f, 'lawyerShield')); events.push({ t: 'note', text: 'Nobody hits a lawyer. Not that hard.' }); }
          if (f.moveShield) { const sh = Math.min(f.moveShield, n1); f.moveShield -= sh; n1 -= sh; if (sh) events.push({ t: 'lost', n: 0, prevented: sh, why: 'Objection', enemy: e.key }); }
          if (f.hero === 'john' && hasFlag(f, 'fugitive') && heatNow(f) >= 7 && f.fugitiveTurn !== f.turn && n > 0) {
            f.fugitiveTurn = f.turn;
            events.push({ t: 'note', text: 'Fugitive\u2019s luck: he ducks it.' });
            continue;
          }
          if (f.uniform) {
            // The father's whistle: a uniform steps in and takes it.
            f.uniform = false;
            events.push({ t: 'say', who: 'uniform', text: 'Ow. *That\'s* the job?' });
            continue;
          }
          const stop = noCalm ? 0 : Math.min(f.calm, x.halfCalm ? Math.floor(n1 / 2) : n1);
          f.calm -= stop;
          const lost = n1 - stop;
          if (toWard) { hurtWard(f, lost, stop, m.name, events); continue; }
          lose(f, lost, stop, m.name, events, e.key);
          if (lost > 0 && !f.chainKeep && !f.keepsakes.includes('coyle-brass')) breakChain(f, `${m.name} landed`, events);
          if (lost > 0 && e.traits.includes('keepsBooks') && !x.perTab) { e.sigN = (e.sigN ?? 0) + 1; events.push({ t: 'note', text: `He writes you down. ${e.sigN} ${e.sigN === 1 ? 'mark' : 'marks'} on you.` }); }
          if (lost > 0) breakLine(f, `${m.name} lands`, events);
          if (lost >= 10) fire(f, 'bigHit', events);
          if (lost > 0) fire(f, 'hurt', events, e);
          if (n > 0 && lost <= 0) fire(f, 'stopped', events, e);
          if (stop > 0 && lost <= 0 && e.traits.includes('swinger') && !e.gone) hurt(f, e, FACES.swingCost, events); // he hits a wall
          if (wound || (x.woundIfHurt && lost > 0)) addWound(f, m.name, events, e);
        }
        break;
      }
      case 'stall': {
        let n = stallOf(f, e, x.n);
        if (f.moveHalf) n = Math.floor(n / 2);
        tried += n;
        if (f.moveShield) { const sh = Math.min(f.moveShield, n); f.moveShield -= sh; n -= sh; }
        const stop = Math.min(f.calm, n);
        f.calm -= stop;
        lose(f, n - stop, stop, m.name, events, e.key);
        if (n - stop >= 10) fire(f, 'bigHit', events);
        if (n - stop > 0) fire(f, 'hurt', events, e);
        if (tried > 0 && n - stop <= 0) fire(f, 'stopped', events, e);
        break;
      }
      case 'lock': f.locksNext += x.n; break;
      case 'discardNext': f.discardsNext += x.n; break;
      case 'windup': e.windup = true; break;
      case 'feint': e.feint = true; break;
      case 'lift': {
        const n = Math.min(x.n, f.cash);
        f.cash -= n; e.lifted += n;
        events.push({ t: 'cash', n: -n, why: m.name });
        break;
      }
      case 'run': e.gone = 'fled'; f.rewardLost = true; events.push({ t: 'fled', enemy: e.key }); break;
      case 'heat': f.heat += x.n; events.push({ t: 'heat', n: x.n, why: m.name }); break;
      case 'backup': {
        const b = buildEnemy(x.enemy, f.nextKey++, { late: f.late, loop: f.loop, effects: f.effects }, f.tough ?? 0);
        f.enemies.push(b);
        events.push({ t: 'joined', enemy: b.key, name: b.name });
        break;
      }
      case 'mouthOff': f.mouthOffNext = true; if (x.lock) f.locksNext += x.lock; break;
      case 'lawyer': f.lawyerIn = x.turns; break;
      case 'bolt': if (f.lawyerIn === null) { f.lawyerIn = x.turns; f.bolting = true; events.push({ t: 'note', text: `He makes for the door: he is gone in ${x.turns} ${x.turns === 1 ? 'turn' : 'turns'} unless you break him.` }); } break;
      case 'evidenceTax': f.evidenceTaxNext += x.n; break;
      case 'dirtyDiscount': f.dirtyDiscountNext = (f.dirtyDiscountNext ?? 0) + x.n; events.push({ t: 'note', text: `${m.name}: Dirty cards cost ${x.n} less next turn.` }); break;
      case 'lateEdition':
        if ((e.hurtTurn ?? 0) >= x.need) events.push({ t: 'note', text: `${m.name}: you kept him busy. It doesn't run.` });
        else { f.heat += x.heat; events.push({ t: 'heat', n: x.heat, why: m.name }); }
        break;
      case 'wound': addWound(f, m.name, events, e); break;
      case 'word': if (f.hero === 'ray') { f.word = (f.word ?? 0) + x.n; events.push({ t: 'word', n: x.n }); } break;
      case 'give': {
        const c: CardInst = { uid: f.nextUid++, id: SIMPLE.onlyWound && x.card === 'doubt' ? 'wound' : x.card, ...(x.fades ? { fades: true, temp: true } : x.temp ? { temp: true } : {}) };
        if (x.to === 'hand') f.hand.push(c); else f.discard.push(c);
        events.push({ t: 'note', text: plainWords(`${m.name}: ${x.to === 'hand' ? `${CARDS[c.id]!.name} is in your hand.` : `a ${CARDS[c.id]!.name} joins your deck.`}`) });
        break;
      }
      case 'heal': {
        const n = Math.min(x.n, e.maxHp - e.hp);
        e.hp += n;
        events.push({ t: 'note', text: `${e.name} gets back ${n} ${e.pool === 'grit' ? 'Grit' : 'Composure'} (${e.hp} left).` });
        break;
      }
      case 'hurry': if (f.lawyerIn !== null) { f.lawyerIn -= 1; events.push({ t: 'note', text: 'His lawyer is a turn closer.' }); } break;
      case 'nod': {
        for (const g of alive(f).filter((b) => b.pool === 'grit')) {
          const n = taken(f, g, FIGHT.nodMinutes), stop = Math.min(f.calm, n);
          f.calm -= stop; tried += n;
          lose(f, n - stop, stop, 'Nod to the boys', events, g.key);
        }
        break;
      }
      case 'counter': break; // it answers your Strikes while it is shown
      case 'verse': e.verse += x.n; events.push({ t: 'note', text: `${e.name} sings a verse: his punches cost ${e.verse} more.` }); break;
      case 'rattle': if (f.me) { f.me.rattled += x.n; events.push({ t: 'onMe', s: 'rattled', turns: f.me.rattled }); } break;
      case 'unsteady': if (f.me) { f.me.off += x.n; events.push({ t: 'onMe', s: 'off', turns: f.me.off }); } break;
      case 'cover': for (const g of x.all ? alive(f) : [e]) giveCover(g, x.n, events); break;
      case 'blind': onMe(f, 'blind', x.n, events); break;
      case 'cut': onMe(f, 'bleed', x.n, events); break;
      case 'grief': onMe(f, 'grief', x.n, events); break;
      case 'enrage': e.verse += x.n; events.push({ t: 'enraged', enemy: e.key, n: x.n, now: e.verse }); break;
      case 'rally': f.rally = (f.rally ?? 0) + x.n; events.push({ t: 'note', text: `${m.name}: every dockhand hits for ${x.n} more this turn.` }); break;
      case 'guard': break; // it blocks while it is shown
      case 'flash': f.drawLess = (f.drawLess ?? 0) + x.n; events.push({ t: 'note', text: `${m.name}: your next hand is ${x.n} card${x.n === 1 ? '' : 's'} short.` }); break;
      case 'burnDraw':
        for (let i = 0; i < x.n; i++) {
          if (!f.draw.length && f.discard.length) { const [mixed, rng] = shuffle(f.rng, f.discard); f.rng = rng; f.draw = mixed; f.discard = []; }
          const c = f.draw.shift();
          if (c) { f.burned.push(c); events.push({ t: 'burn', uid: c.uid, id: c.id, why: 'fire' }); }
        }
        break;
      case 'frisk': f.friskNext = e.key; break;
      case 'egg': for (const g of alive(f)) if (g !== e) { g.verse += x.n; events.push({ t: 'enraged', enemy: g.key, n: x.n, now: g.verse }); } break;
      case 'drink': addDrink(f, x.n, events); break;
      case 'swipe': swipe(f, e, events); break;
      case 'repeat': {
        const prev = e.lastDone ? e.moves.find((mv) => mv.id === e.lastDone) : undefined;
        if (prev && !prev.fx.some((y) => y.k === 'repeat')) { events.push({ t: 'note', text: `${m.name}: ${prev.name} again.` }); doMove(f, e, prev, events); }
        break;
      }
    }
  }
  if (tried) f.lastMoveMinutes = tried;
}

/** The Fence takes your best card: the dearest one, then the sharpened one, then the hardest hitter. */
function swipe(f: Fight, e: Enemy, events: Event[]): void {
  const worth = (c: CardInst): number => {
    const r = resolveInst(faceInst(c));
    return (r.cost === 'X' ? 3 : r.cost) * 100 + (c.up ? 50 : 0) + r.fx.reduce((a, y) => a + (y.k === 'dmg' && typeof y.n === 'number' ? y.n : 0), 0);
  };
  let best: CardInst | undefined, from: CardInst[] = [];
  for (const pile of [f.hand, f.draw, f.discard]) for (const c of pile) {
    if (c.temp || c.uid >= f.baseUid || ['wound', 'doubt', 'memory'].includes(resolveInst(c).def.type)) continue;
    if (!best || worth(c) > worth(best)) { best = c; from = pile; }
  }
  if (!best) return;
  from.splice(from.indexOf(best), 1);
  (e.swiped ??= []).push(best);
  events.push({ t: 'discard', uids: [best.uid], why: 'Fenced' }, { t: 'note', text: `${e.name} has your ${CARDS[best.id]?.name ?? 'best card'}. Beat him to get it back, sharper.` });
}

/** Is the fight over? Sets the outcome if so. */
function settle(f: Fight, events: Event[]): boolean {
  syncFaces(f);
  if (f.outcome) return true;
  let outcome: Outcome | null = null;
  if (!alive(f).length) outcome = f.paidOff ? 'won' : f.rewardLost && !f.enemies.some((e) => e.gone === 'beaten') ? 'escaped' : 'won';
  else if (f.elapsed >= f.minutesLeft) outcome = 'dawn';
  else if (f.minutesLost >= FIGHT.knockoutAt) outcome = 'knockedOut';
  else if (f.lawyerIn !== null && f.lawyerIn <= 0) outcome = f.bolting ? 'escaped' : 'walked';
  if (!outcome) return false;
  f.outcome = outcome;
  f.phase = 'over';
  events.push({ t: 'over', outcome });
  return true;
}

export type { FightKind };
