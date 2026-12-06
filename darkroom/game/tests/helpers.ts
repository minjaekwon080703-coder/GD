// Small helpers for setting up exact fight situations in tests.
import { STARTING_DECK } from '../src/data/cards';
import { startFight, stepFight, type FightSetup } from '../src/engine/fight';
import { seedRng } from '../src/engine/rng';
import type { CardInst, Event, Fight, FightAction } from '../src/engine/types';

export const deckOf = (ids: readonly string[], firstUid = 1): CardInst[] => ids.map((id, i) => ({ uid: firstUid + i, id }));

export function begin(o: Partial<FightSetup> & { cards?: string[]; seed?: number | string } = {}): Fight {
  const { cards, seed, ...rest } = o;
  return startFight({ encounter: 'dock-thug', deck: deckOf(cards ?? STARTING_DECK), rng: seedRng(seed ?? 1), minutesLeft: 480, ...rest }).state;
}

/** Replace the hand with exactly these cards (ids, or "id+" for an upgraded copy). */
export function hand(f: Fight, ...ids: string[]): Fight {
  const g = structuredClone(f);
  g.discard.push(...g.hand);
  g.hand = ids.map((raw) => ({ uid: g.nextUid++, id: raw.replace('+', ''), ...(raw.endsWith('+') ? { up: true } : {}) }));
  g.baseUid = g.nextUid; // cards put in by a test count as part of the deck
  return g;
}

/** Make an opponent show this move next. */
export function shows(f: Fight, move: string, enemy = 0): Fight {
  const g = structuredClone(f);
  g.enemies[enemy]!.queue = [move];
  return g;
}

export function tweak(f: Fight, fn: (g: Fight) => void): Fight {
  const g = structuredClone(f);
  fn(g);
  return g;
}

export let lastEvents: Event[] = [];

export function act(f: Fight, a: FightAction): Fight {
  const r = stepFight(f, a);
  if (r.error) throw new Error(r.error);
  lastEvents = r.events;
  return r.state;
}

/** Play the first copy of this card in the hand. */
export function play(f: Fight, id: string, extra: Partial<Extract<FightAction, { t: 'play' }>> = {}): Fight {
  const c = f.hand.find((h) => h.id === id);
  if (!c) throw new Error(`No ${id} in hand: ${f.hand.map((h) => h.id).join(', ')}`);
  return act(f, { t: 'play', uid: c.uid, ...extra });
}

export const end = (f: Fight): Fight => act(f, { t: 'end' });
export const hp = (f: Fight, enemy = 0): number => f.enemies[enemy]!.hp;
export const inPile = (pile: CardInst[], id: string): number => pile.filter((c) => c.id === id).length;
