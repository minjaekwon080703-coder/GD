// The COLLECTION (title menu, Dec 22, 2026): what you have come across in any game, kept in the browser for good.
// "Found" means it has been in front of you once: a card offered or in your deck, an exhibit on the shelf, a man you fought.
// This file is the bookkeeping (no screen, no browser); ui/screens/collection.ts draws it.
import type { Hero } from '../engine/types';
import type { Night } from '../engine/night';
import { ALL_CARDS, CARDS, RETIRED } from './cards';
import { ENCOUNTERS, ENEMIES, NEW_FACES } from './enemies';
import { EVENTS_WAITING, EVENT_LIST, OWN_EVENTS } from './events';
import { JOHN_ITEMS, JOHN_KEEPSAKES } from './john-night';
import { CARGO_HOOK, HYMNAL, ITEMS, KEEPSAKE, KEEPSAKES } from './night';
import { NORA_ITEMS, NORA_KEEPSAKES } from './nora-night';
import { PRUITT_ITEMS, PRUITT_KEEPSAKES } from './pruitt-night';
import { RAY_ITEMS, RAY_KEEPSAKES } from './ray-night';
import { RELICS, RELICS_WAITING } from './relics';

export type FoundKind = 'cards' | 'exhibits' | 'keepsakes' | 'people' | 'events';
export const FOUND_KINDS: FoundKind[] = ['cards', 'exhibits', 'keepsakes', 'people', 'events'];
export type Found = Record<FoundKind, string[]>;
export const noFound = (): Found => ({ cards: [], exhibits: [], keepsakes: [], people: [], events: [] });

/** The same man under two ids (Shaw on his beat, the old self at the table, half of the tall man) is one entry. */
const SAME: Record<string, string> = { 'shaw-beat': 'shaw', 'shaw-lesson': 'shaw', 'old-self-denial': 'old-self-anger', 'coat-half': 'tall-man' };
/** A card's other face (Ray's street side, John's drunk side) counts as the card. */
const face = (id: string): string => id.replace(/\.(s|d)$/, '');
export const foundId = (kind: FoundKind, id: string): string => (kind === 'people' ? SAME[id] ?? id : kind === 'cards' ? face(id) : id);

/** Everything in front of the player in this night, as ids per kind. */
export function seenIn(n: Night): Found {
  const out = noFound(), add = (k: FoundKind, ids: readonly (string | null | undefined)[]): void => { for (const id of ids) if (id) out[k].push(foundId(k, id)); };
  const f = n.fight, m = n.mode;
  add('cards', n.deck.map((c) => c.id));
  add('cards', n.run.memories ?? []);
  add('exhibits', n.relics ?? []);
  add('exhibits', n.relicPick?.ids ?? []);
  add('keepsakes', [...n.keepsakes, ...n.items]);
  if (f) {
    add('cards', [...f.hand, ...f.draw, ...f.discard, ...f.burned].map((c) => c.id));
    add('people', f.enemies.map((e) => e.def));
  }
  if (m.m === 'reward') add('cards', m.cards.map((c) => c.id));
  if (m.m === 'stop') { add('cards', m.s.cards.map((c) => c.id)); add('keepsakes', m.s.keepsakes); add('exhibits', [m.s.relic]); }
  if (m.m === 'event') add('events', [m.id]);
  return out;
}
/** Adds what is new to `have`; true if anything was. */
export function addFound(have: Found, more: Found): boolean {
  let any = false;
  for (const k of FOUND_KINDS) { const s = new Set(have[k]); for (const id of more[k]) if (!s.has(id)) { s.add(id); have[k].push(id); any = true; } }
  return any;
}

export interface Shelf { title: string; ids: string[] }
const HERO_KEEP: Record<Hero, string[]> = {
  kessler: [...KEEPSAKES.map((k) => k.id), HYMNAL, CARGO_HOOK], ray: RAY_KEEPSAKES.map((k) => k.id), nora: NORA_KEEPSAKES.map((k) => k.id),
  john: JOHN_KEEPSAKES.map((k) => k.id), pruitt: PRUITT_KEEPSAKES.map((k) => k.id),
};
const HERO_ITEMS: Record<Hero, string[]> = {
  kessler: ITEMS.map((i) => i.id), ray: RAY_ITEMS.map((i) => i.id), nora: NORA_ITEMS.map((i) => i.id), john: JOHN_ITEMS.map((i) => i.id), pruitt: PRUITT_ITEMS.map((i) => i.id),
};
/** Only met in another hero's case (Kessler himself across Ray's table, Nora's brother). */
const OTHERS_ONLY = new Set(['kessler-f2f', 'dewey']);
/** Whose case a street face belongs to (NEW_FACES); the ones everybody can meet are not in it. */
const FACE_OF: Record<string, Hero> = Object.fromEntries(NEW_FACES.flatMap((f) => (f.hero ? (ENCOUNTERS[f.id]?.enemies ?? []).map((e) => [foundId('people', e), f.hero!]) : [])));
const CASE_OF: [Hero, string][] = [['ray', 'THE DOYLE CASE'], ['nora', 'THE MALONE CASE'], ['john', 'THE DOE CASE'], ['pruitt', 'THE PRUITT CASE']];

/** One shelf for each of the other four, for what only they can come across (left out of the Kessler-only game). */
const caseShelves = (kesslerOnly: boolean, ids: (h: Hero) => string[]): Shelf[] => (kesslerOnly ? [] : CASE_OF.map(([h, title]) => ({ title, ids: ids(h) })));
/** The shelves of one kind, in order. Cards and keepsakes are the hero's own; people, exhibits and events are shared. */
export function shelves(kind: FoundKind, hero: Hero, kesslerOnly: boolean): Shelf[] {
  let out: Shelf[];
  if (kind === 'cards') {
    const own = ALL_CARDS.filter((c) => (c.hero ?? 'kessler') === hero && !RETIRED.has(c.id) && face(c.id) === c.id);
    const bad = (t: string): boolean => t === 'wound' || t === 'doubt';
    const from = (test: (c: (typeof own)[number]) => boolean): string[] => own.filter(test).map((c) => c.id);
    const plain = (c: (typeof own)[number]): boolean => !bad(c.type) && c.type !== 'memory' && c.paper !== 'starter';
    out = [
      { title: 'STARTING CARDS', ids: from((c) => c.paper === 'starter' && !bad(c.type)) },
      { title: 'STREET CARDS', ids: from((c) => plain(c) && c.side === 'street') },
      { title: 'INTERROGATION CARDS', ids: from((c) => plain(c) && c.side === 'interrogation') },
      { title: 'CARDS FOR BOTH', ids: from((c) => plain(c) && c.side === 'both') },
      { title: 'MEMORIES', ids: from((c) => c.type === 'memory') },
      { title: 'BAD CARDS', ids: from((c) => bad(c.type)) },
    ];
  } else if (kind === 'exhibits') {
    const shared = RELICS.filter((r) => (r.only ?? 'kessler') === 'kessler');
    out = [{ title: 'EXHIBITS', ids: shared.filter((r) => r.kind === 'plain').map((r) => r.id) }, { title: 'TAKEN OFF A BOSS', ids: shared.filter((r) => r.kind === 'boss').map((r) => r.id) },
      ...caseShelves(kesslerOnly, (h) => RELICS.filter((r) => r.only === h && !RELICS_WAITING.has(r.id)).map((r) => r.id))];
  } else if (kind === 'keepsakes') {
    out = [{ title: 'KEEPSAKES', ids: HERO_KEEP[hero].filter((id) => KEEPSAKE[id]) }, { title: 'POCKET ITEMS', ids: HERO_ITEMS[hero] }];
  } else if (kind === 'people') {
    const all = Object.values(ENEMIES).filter((e) => foundId('people', e.id) === e.id && !(kesslerOnly && OTHERS_ONLY.has(e.id)));
    const other = (id: string): boolean => (FACE_OF[id] ?? 'kessler') !== 'kessler';
    const boss = new Set(['coyle', 'choirboy', 'shaw', 'old-self-anger']);
    out = [
      { title: 'ON THE STREET', ids: all.filter((e) => e.pool === 'grit' && !boss.has(e.id) && !other(e.id)).map((e) => e.id) },
      { title: 'ACROSS THE TABLE', ids: all.filter((e) => e.pool === 'composure').map((e) => e.id) },
      { title: 'BOSSES', ids: all.filter((e) => boss.has(e.id)).map((e) => e.id) },
      ...caseShelves(kesslerOnly, (h) => all.filter((e) => FACE_OF[e.id] === h).map((e) => e.id)),
    ];
  } else out = [{ title: 'THINGS THAT HAPPEN ON THE WAY', ids: EVENT_LIST.map((e) => e.id) }, ...caseShelves(kesslerOnly, (h) => OWN_EVENTS.filter((e) => e.only === h && !EVENTS_WAITING.has(e.id)).map((e) => e.id))];
  return out.filter((s) => s.ids.length);
}
export const foundCount = (list: Shelf[], have: readonly string[]): [number, number] => {
  const s = new Set(have), ids = list.flatMap((x) => x.ids);
  return [ids.filter((id) => s.has(id)).length, ids.length];
};
export const cardTwin = (id: string): string | undefined => CARDS[id]?.twin;
