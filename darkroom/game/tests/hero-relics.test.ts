// Exhibits and random events for Ray, Nora, John and Pruitt (Dec 23, 2026): what each of their own exhibits does, which
// shared ones stay away, and every event choice on every hero's own meters. Real numbers and switches on.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { DIRTY_COST, EVENTS, EVENTS_WAITING, OWN_EVENTS, dirtyTag, eventsOf } from '../src/data/events';
import { CARDS } from '../src/data/cards';
import { ITEM } from '../src/data/night';
import { JOHN_STARTING_DECK } from '../src/data/john';
import { NORA_STARTING_DECK, noraId } from '../src/data/nora';
import { PRUITT_STARTING_DECK } from '../src/data/pruitt';
import { RAY_STARTING_DECK } from '../src/data/ray';
import { RELIC, RELIC_N as N, RELICS, RELICS_ON, RELICS_WAITING, relicPool } from '../src/data/relics';
import { SIMPLE } from '../src/data/simplify';
import { FIGHT } from '../src/data/tuning';
import { eventBlocked, eventCards, eventChoices, giveRelic, newNight, newRun, nextNight, walkOptions, wounds, type Mode, type Night } from '../src/engine/night';
import type { Fight, Hero } from '../src/engine/types';
import { begin, end, hand, hp, lastEvents, play, tweak } from './helpers';
import { SET, go } from './night-helpers';
import { EXHIBIT_ART } from '../src/ui/exhibits';
import { REAL_SIMPLE, REAL_STRENGTHS } from './setup';

// The rules are tested for all of them, also the ones still waiting for their photograph.
const waitR = [...RELICS_WAITING], waitE = [...EVENTS_WAITING];
RELICS_WAITING.clear(); EVENTS_WAITING.clear();
const was = { ...FIGHT };
beforeAll(() => { Object.assign(FIGHT as Record<string, unknown>, REAL_STRENGTHS); Object.assign(SIMPLE, REAL_SIMPLE); RELICS_ON.on = true; EVENTS.on = true; });
afterAll(() => { Object.assign(FIGHT as Record<string, unknown>, was); for (const k of Object.keys(SIMPLE) as (keyof typeof SIMPLE)[]) (SIMPLE as Record<string, boolean>)[k] = false; RELICS_ON.on = false; EVENTS.on = false; });

const FOUR = ['ray', 'nora', 'john', 'pruitt'] as const;
const DECK: Record<(typeof FOUR)[number], readonly string[]> = { ray: RAY_STARTING_DECK, nora: NORA_STARTING_DECK, john: JOHN_STARTING_DECK, pruitt: PRUITT_STARTING_DECK };
const fight = (hero: (typeof FOUR)[number], relics: string[], cards: string[] = [], o: Parameters<typeof begin>[0] = {}): Fight =>
  hand(tweak(begin({ hero, cards: [...DECK[hero]], keepsakes: [], relics, ...o }), (g) => { for (const e of g.enemies) { e.hp = e.maxHp = 500; } g.nerve = 9; }), ...cards);
const quiet = (f: Fight): Fight => tweak(f, (g) => { for (const e of g.enemies) { e.queue = [e.queue[0]!]; e.cancelled = true; } });
const rang = (id: string): boolean => lastEvents.some((e) => e.t === 'relic' && e.id === id);

describe('the lists', () => {
  it('each has five of their own, one of them from a boss, and nobody else can find them', () => {
    for (const h of FOUR) {
      const own = relicPool(h).filter((r) => r.only);
      expect([own.length, own.filter((r) => r.kind === 'boss').length], h).toEqual([5, 1]);
      for (const o of ['kessler', ...FOUR] as Hero[]) if (o !== h) for (const r of own) expect(relicPool(o)).not.toContain(r);
    }
  });
  it('they are really handed out, never one that is left out for that hero', () => {
    for (const h of FOUR) {
      const n = newNight({ ...newRun(h), loop: 3 }, 'all', SET); let id: string | null;
      while ((id = giveRelic(n))) expect(RELIC[id]!.not ?? []).not.toContain(h);
      expect(n.relics!.length).toBe(relicPool(h).filter((r) => r.kind === 'plain').length);
      const next = nextNight({ ...n, mode: { m: 'over' } as Mode }, 'next');
      expect(next.relics).toEqual(n.relics);
    }
  });
  it('a fight with every exhibit at once runs for each of them', () => {
    for (const h of FOUR) { let f = fight(h, relicPool(h).map((r) => r.id)); for (let i = 0; i < 8 && !f.outcome; i++) f = end(tweak(f, (g) => { g.minutesLost = 0; })); expect(f.turn).toBeGreaterThan(3); }
  });
});

const OPEN = RAY_STARTING_DECK[0]!;
describe('Ray', () => {
  const both = (f: Fight, n: number): Fight => { let g = f; for (let i = 0; i < n; i++) g = play(hand(g, OPEN), OPEN, { face: i % 2 ? 'b' : 's' }); return g; };
  it('ringside bell: the 4th change of side gives 1 Nerve', () => {
    const f = both(fight('ray', ['ring-bell']), 5); expect(rang('ring-bell')).toBe(true);
    expect(f.nerve - both(fight('ray', []), 5).nerve).toBe(1);
  });
  it('gym whistle: Chain 5, damage to everyone, once a fight', () => {
    const f = tweak(fight('ray', ['gym-whistle'], [], { encounter: 'corner-boys' }), (g) => { g.chain = 4; }), g = both(f, 2);
    expect(g.chain).toBeGreaterThanOrEqual(N.whistleAt);
    expect(500 - hp(g, 2)).toBeGreaterThanOrEqual(N.whistle);
    const before = hp(g, 2), h = both(tweak(g, (x) => { x.chain = 4; }), 2);
    expect(rang('gym-whistle')).toBe(false); expect(hp(h, 2)).toBe(before);
  });
  it('jump rope: the first hit does not cut the Chain, the second does', () => {
    const go2 = (relics: string[]): (number | undefined)[] => { let f = tweak(fight('ray', relics), (g) => { g.chain = 8; }); const out = []; for (let i = 0; i < 2; i++) { f = end(tweak(f, (g) => { g.minutesLost = 0; g.calm = 0; for (const e of g.enemies) e.queue = [e.moves.find((m) => m.fx.some((x) => x.k === 'hit'))!.id]; })); out.push(f.chain); } return out; };
    expect(go2(['jump-rope'])).toEqual([8, 4]); expect(go2([])).toEqual([4, 2]);
  });
  it('two headed coin: +2 Chain a turn, and the same side twice costs a minute', () => {
    const f = fight('ray', ['two-headed-coin']); expect(f.chain).toBe(N.coinChain);
    const one = play(hand(f, OPEN), OPEN, { face: 's' }), two = play(hand(one, OPEN), OPEN, { face: 's' });
    expect(two.minutesLost - one.minutesLost).toBe(N.coinMinutes);
  });
});

describe('Nora', () => {
  const note = noraId('Make a note'), owed = (relics: string[], times = 1, o = {}): number => { let f = fight('nora', relics, [], o); for (let i = 0; i < times; i++) f = play(hand(tweak(f, (g) => { g.nerve = 9; }), note), note); return f.enemies[0]!.owed ?? 0; };
  it('inkwell: two more on the first mark only; abacus: the 6th counts twice', () => {
    const one = owed([]), two = owed([], 2);
    expect(owed(['inkwell'])).toBe(one + N.ink); expect(owed(['inkwell'], 2)).toBe(two + N.ink);
    expect(owed(['abacus'], 6)).toBe(owed([], 6) + Math.floor(owed([], 6) / N.abacus));
  });
  it('poor box: everyone owes from the start, and the water comes up', () => {
    const f = fight('nora', ['poor-box'], [], { encounter: 'corner-boys' });
    expect(f.enemies.map((e) => e.owed)).toEqual([N.boxOwed, N.boxOwed, N.boxOwed]);
    expect(f.undertow! - fight('nora', []).undertow!).toBe(N.boxUndertow);
  });
  it('ship’s bell: when one folds the others owe more', () => {
    const f = quiet(tweak(fight('nora', ['ships-bell'], [], { encounter: 'corner-boys' }), (g) => { g.enemies[0]!.hp = 3; g.enemies[0]!.owed = 1; }));
    const g = end(f); expect(g.enemies[0]!.gone).toBeTruthy(); expect(g.enemies[1]!.owed).toBe(N.shipsBell);
  });
  it('life ring: Calm when the bay takes a card', () => {
    let f = tweak(fight('nora', ['life-ring']), (g) => { g.undertow = 99; }), seen = false;
    for (let i = 0; i < 6 && !seen; i++) { f = end(quiet(tweak(f, (g) => { g.minutesLost = 0; }))); if (lastEvents.some((e) => e.t === 'bay')) { seen = true; expect(rang('life-ring')).toBe(true); expect(f.calm).toBeGreaterThanOrEqual(N.ring); } }
    expect(seen).toBe(true);
  });
});

describe('John', () => {
  const drinks = Object.values(CARDS).filter((c) => c.id.startsWith('john') || JOHN_STARTING_DECK.includes(c.id)).map((c) => c.id);
  const sip = (f: Fight): Fight | null => { for (const id of drinks) { try { const g = play(hand(tweak(f, (x) => { x.nerve = 9; }), id), id); if ((g.drink ?? 0) > (f.drink ?? 0) || lastEvents.some((e) => e.t === 'relic' && e.id === 'pledge')) return g; } catch { /* that card needs something else */ } } return null; };
  it('champagne cork and cocktail shaker: a drink gives Calm, turning drunk draws', () => {
    const f = tweak(fight('john', ['wine-cork', 'cocktail-shaker']), (g) => { g.drink = FIGHT.drunkAt - 1; });
    expect(sip(f)).toBeTruthy(); expect(rang('wine-cork')).toBe(true); expect(rang('cocktail-shaker')).toBe(true);
  });
  it('temperance medal: stops at 9, once', () => {
    const f = tweak(fight('john', ['pledge']), (g) => { g.drink = 9; }), g = sip(f)!;
    expect([g.drink, g.outcome ?? null]).toEqual([N.pledge, null]); expect(g.relicDone).toContain('pledge');
  });
  it('ice bucket: hits cost less, only when drunk', () => {
    const lost = (relics: string[], drink: number): number => { const f = tweak(fight('john', relics), (g) => { g.drink = drink; g.calm = 0; g.enemies[0]!.queue = [g.enemies[0]!.moves.find((m) => m.fx.some((x) => x.k === 'hit'))!.id]; }); return end(f).minutesLost; };
    expect(lost([], 7) - lost(['ice-bucket'], 7)).toBeGreaterThanOrEqual(N.ice); expect(lost(['ice-bucket'], 0)).toBe(lost([], 0));
  });
  it('moonshine: a Nerve more, and a drink every second turn', () => {
    const f = begin({ hero: 'john', cards: [...JOHN_STARTING_DECK], relics: ['moonshine'], keepsakes: [] }), b = begin({ hero: 'john', cards: [...JOHN_STARTING_DECK], keepsakes: [] });
    expect(f.nerve - b.nerve).toBe(N.bossNerve); expect(f.drink).toBe(b.drink); expect(end(quiet(f)).drink).toBe(end(quiet(b)).drink! + N.shineDrink);
  });
});

describe('Pruitt', () => {
  const kept = (relics: string[], calm = 12): Fight => end(quiet(tweak(fight('pruitt', relics), (g) => { g.calm = calm; })));
  it('rubber stamp, briefcase and water pitcher: Calm that stays', () => {
    const half = kept([]).calm;
    expect(kept(['rubber-stamp']).calm).toBe(half + N.rubber); expect(kept(['briefcase']).calm).toBe(12); expect(kept(['rubber-stamp'], 2).calm).toBe(2);
    expect(kept(['water-pitcher'], 20).nerve - kept([], 20).nerve).toBe(N.pitcher); expect(kept(['water-pitcher'], 6).nerve).toBe(kept([], 6).nerve);
    expect(fight('pruitt', ['briefcase']).drawPerTurn).toBe(fight('pruitt', []).drawPerTurn - N.caseDraw);
  });
  it('wall clock: more damage from turn 6', () => {
    const hits = PRUITT_STARTING_DECK.find((id) => { try { return hp(play(fight('pruitt', [], [id]), id)) < 500; } catch { return false; } })!;
    const dmg = (relics: string[], turn: number): number => 500 - hp(play(tweak(fight('pruitt', relics, [hits]), (g) => { g.turn = turn; }), hits));
    expect(dmg(['wall-clock'], N.wallTurn) - dmg([], N.wallTurn)).toBeGreaterThanOrEqual(N.wall); expect(dmg(['wall-clock'], N.wallTurn - 1)).toBe(dmg([], N.wallTurn - 1));
  });
  it('law book: a sprung Objection draws one more', () => {
    const run = (relics: string[]): number | null => { for (const id of Object.keys(CARDS).filter((k) => CARDS[k]!.type === 'objection')) { try { const f = play(fight('pruitt', relics, [id]), id), g = end(tweak(f, (x) => { x.minutesLost = 0; })); if (lastEvents.some((e) => e.t === 'sprung')) return g.hand.length; } catch { /* not on the street */ } } return null; };
    const a = run([])!; expect(a).toBeTruthy(); expect(run(['law-book'])).toBe(a + N.book2);
  });
});

type EventMode = Extract<Mode, { m: 'event' }>;
const at = (hero: Hero, id: string, edit?: (n: Night) => void, back = false): Night => {
  const n = { ...newNight({ ...newRun(hero), loop: 3 }, 'ev', SET), cash: 20 };
  n.row = 5; n.lane = n.map.rows[4]![0]!.lane; n.mode = { m: 'event', id, ...(back ? { back } : {}) }; edit?.(n); return n;
};
const meters = (n: Night) => ({ loyalty: n.run.ray?.loyalty ?? 0, undertow: n.run.nora?.undertow ?? 0, drink: n.john?.drink ?? 0, deacon: n.run.pruitt?.deacon ?? 0, friend: n.run.pruitt?.friend ?? 0, guilt: n.run.guilt });

describe('pictures', () => {
  it('whoever is not waiting has a photograph, and whoever has one is not waiting', () => {
    for (const r of RELICS) expect(existsSync(`${__dirname}/../../art/${EXHIBIT_ART[r.id]}`), r.id).toBe(!waitR.includes(r.id));
    for (const e of OWN_EVENTS) expect(existsSync(`${__dirname}/../../art/game/events/${e.id}.webp`), e.id).toBe(!waitE.includes(e.id));
  });
});

describe('events', () => {
  it('two personal ones each; the ones about Kessler stay with him', () => {
    for (const h of FOUR) { const ids = eventsOf(h).map((e) => e.id); expect(OWN_EVENTS.filter((e) => e.only === h).every((e) => ids.includes(e.id))).toBe(true); expect(ids.filter((id) => OWN_EVENTS.some((e) => e.id === id)).length).toBe(2); expect(ids).not.toContain('same-man'); expect(ids).not.toContain('put-away'); }
    expect(eventsOf('kessler').some((e) => e.only)).toBe(false);
  });
  it('each hero has pins on the map, and nothing on the page names another man’s paper', () => {
    for (const h of FOUR) {
      expect(newNight({ ...newRun(h), loop: 3 }, 'p1', SET).map.rows.flat().some((s) => s.kind === 'event')).toBe(true);
      for (const e of eventsOf(h)) for (const c of e.choices) { expect(c.text).not.toMatch(/newsprint|photo card|Guilt/); expect(c.label).not.toMatch(/[:,'’()]/); for (const i of c.items ?? []) expect(ITEM[i], i).toBeTruthy(); }
    }
  });
  for (const h of FOUR) for (const e of eventsOf(h)) for (const c of e.choices) it(`${h}, ${e.name}: ${c.label.toLowerCase()}`, () => {
    const n = at(h, e.id, (x) => { for (let i = 0; i < 2; i++) x.deck.push({ uid: x.nextUid++, id: 'wound' }); x.items = []; x.heat = 4; if (x.john) x.john.drink = 4; if (x.run.nora) x.run.nora.undertow = 20; if (x.run.ray) x.run.ray.loyalty = 50; }, !c.first);
    const i = eventChoices(n, n.mode as EventMode).indexOf(c), uids = c.pick ? eventCards(n, c.pick.what).slice(0, c.pick.count).map((x) => x.uid) : [];
    if (c.pick && uids.length < c.pick.count) { expect(eventBlocked(n, c)).toBeTruthy(); return; }
    const d = go(n, { t: 'event', i, uids }), a = meters(n), b = meters(d), dirty = c.dirty ?? 0;
    expect(b.guilt).toBe(a.guilt);
    if (h === 'ray') expect(Math.sign(b.loyalty - a.loyalty)).toBe(Math.sign((c.loyalty ?? 0) - dirty * DIRTY_COST.ray));
    if (h === 'nora') expect(b.undertow - a.undertow).toBe((c.undertow ?? 0) + dirty * DIRTY_COST.nora);
    if (h === 'john') expect(b.drink - a.drink).toBe((c.drink ?? 0) + (dirty ? DIRTY_COST.john : 0));
    if (h === 'pruitt') { expect(b.deacon - a.deacon).toBe((c.deacon ?? 0) + dirty * DIRTY_COST.pruitt); expect(b.friend - a.friend).toBe(c.friend ?? 0); }
    if (!c.bet) expect(d.cash - n.cash).toBe((c.cash ?? 0) - (c.cost ?? 0));
    if (c.relic) expect(d.relics!.every((id) => relicPool(h).includes(RELIC[id]!))).toBe(true);
    if (c.items) expect(d.items).toEqual(c.items);
    if (c.heal) expect(wounds(d).length).toBe(Math.max(0, 2 - c.heal));
    if (c.gain) { const got = d.deck[d.deck.length - 1]!.id; expect(CARDS[got]).toBeTruthy(); }
    expect(d.mode.m).toBe(c.fight ? 'fight' : c.offer ? 'reward' : 'event');
    if (d.mode.m === 'reward') expect(d.mode.cards.length).toBe(3);
  });
  it('an event never puts John under, and the runner’s two men find him too', () => {
    const n = at('john', 'bar-tab', (x) => { x.john!.drink = 9; }), i = eventChoices(n, n.mode as EventMode).findIndex((c) => c.drink === 2);
    expect(go(n, { t: 'event', i, uids: [eventCards(n, 'upgrade')[0]!.uid] }).john!.drink).toBe(9);
    const r = at('john', 'runner', (x) => { x.heat = 0; }), k = eventChoices(r, r.mode as EventMode).findIndex((c) => c.jumped);
    const m = go(go(r, { t: 'event', i: k }), { t: 'leave' }), w = go(m, { t: 'walk', lane: walkOptions(m)[0]!.lane });
    expect(w.mode.m).toBe('fight'); expect(w.jumped).toBeUndefined();
  });
  it('the red stamp says what a Dirty choice costs each of them', () => {
    expect((['kessler', ...FOUR] as Hero[]).map((h) => dirtyTag(h, 2))).toEqual(['Dirty', 'Loyalty down', '+4 Undertow', '+1 Drink', '+4 Deacon']);
  });
});
