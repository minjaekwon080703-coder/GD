// Exhibits (data/relics.ts): what each one does in a fight, where they come from, and that they last the whole case.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RELIC, RELIC_N as N, RELICS, RELICS_ON, exhibitLetter } from '../src/data/relics';
import { NIGHT } from '../src/data/night';
import { SIMPLE } from '../src/data/simplify';
import { cardCost, incoming } from '../src/engine/fight';
import { giveRelic, newNight, newRun, nextNight, takeRelic, walkOptions, type Night } from '../src/engine/night';
import { EXHIBIT_ART, exhibitPickHtml, exhibitsHtml } from '../src/ui/exhibits';
import { act, begin, end, hand, hp, inPile, lastEvents, play, shows, tweak } from './helpers';
import { bad, go, lose, night, SET, visit, win } from './night-helpers';

beforeAll(() => { RELICS_ON.on = true; });
afterAll(() => { RELICS_ON.on = false; });
const big = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = e.maxHp = 300; } g.nerve = 20; });
const w = (id: string | string[], o: Parameters<typeof begin>[0] = {}) => big(begin({ relics: Array.isArray(id) ? id : [id], ...o }));
const rang = (id: string): boolean => lastEvents.some((e) => e.t === 'relic' && e.id === id);
const jab = 6;

describe('the list', () => {
  it('has 35 ordinary exhibits and 6 boss ones, each with its own picture and every boss one with a catch', () => {
    expect(RELICS.filter((r) => r.kind === 'plain').length).toBe(35);
    expect(RELICS.filter((r) => r.kind === 'boss').every((r) => r.catch)).toBe(true);
    expect(RELICS.filter((r) => r.kind === 'boss').length).toBe(6);
    expect(new Set(RELICS.map((r) => EXHIBIT_ART[r.id])).size).toBe(41);
    expect([0, 25, 26].map(exhibitLetter)).toEqual(['A', 'Z', 'AA']);
  });
  it('the row shows letters, counters and what each does', () => {
    const h = exhibitsHtml(['umbrella', 'matchbox'], { matchbox: 5 }, 'fight');
    expect(h).toContain('EXHIBIT B: MATCHBOX'); expect(h).toContain('<i>5</i>'); expect(h.match(/<i>/g)!.length).toBe(1);
  });
});

describe('hits', () => {
  it('matchbox: the 8th Strike hits twice as hard, and the count carries on', () => {
    let f = w('matchbox', { relicN: { matchbox: 7 } });
    const a = hp(f); f = play(hand(f, 'jab'), 'jab');
    expect(a - hp(f)).toBe(jab * 2); expect(f.relicN!.matchbox).toBe(0);
    const b = hp(f); f = play(hand(f, 'jab'), 'jab'); expect(b - hp(f)).toBe(jab); expect(f.relicN!.matchbox).toBe(1);
  });
  it('spare bullets: only the first hit of the fight', () => {
    let f = hand(w('spent-bullet'), 'jab', 'jab'); const a = hp(f);
    f = play(f, 'jab'); expect(a - hp(f)).toBe(jab + N.bullet); f = play(f, 'jab'); expect(a - hp(f)).toBe(jab * 2 + N.bullet);
  });
  it('pipe wrench and straight razor add damage', () => {
    let f = hand(w('straight-razor'), 'jab', 'keep-cool'); const a = hp(f);
    f = play(f, 'jab'); expect(a - hp(f)).toBe(jab + N.razorHit); f = play(f, 'keep-cool'); expect(f.calm).toBe(6 - N.razorCalm);
    f = hand(tweak(w('pipe-wrench'), (g) => { g.enemies[0]!.statuses.winded = 2; }), 'jab'); const b = hp(f); expect(b - hp(play(f, 'jab'))).toBe(jab + N.crowbar);
    f = hand(w('pipe-wrench'), 'jab'); expect(hp(f) - hp(play(f, 'jab'))).toBe(jab);
  });
  it('loaded die: three Strikes in a turn, +1 Edge, once a turn', () => {
    let f = hand(w('dice'), 'jab', 'jab', 'jab', 'jab');
    f = play(play(f, 'jab'), 'jab'); expect(f.edge).toBe(0); f = play(f, 'jab'); expect(f.edge).toBe(1); f = play(f, 'jab'); expect(f.edge).toBe(1);
  });
  it('red handkerchief and broken glasses: everyone starts marked', () => {
    const f = begin({ encounter: 'corner-boys', relics: ['red-handkerchief', 'broken-glasses'] });
    for (const e of f.enemies) { expect(e.statuses.dazed).toBe(2); expect(e.statuses.winded).toBe(2); }
  });
  it('love letters: suspects start with less Composure, thugs do not', () => {
    const a = begin({ encounter: 'moreau' }).enemies[0]!.maxHp;
    expect(begin({ encounter: 'moreau', relics: ['love-letter'] }).enemies[0]!.maxHp).toBe(Math.ceil(a * 0.9));
    expect(begin({ relics: ['love-letter'] }).enemies[0]!.maxHp).toBe(begin().enemies[0]!.maxHp);
  });
  it('eight ball and empty bottle: when one goes down', () => {
    let f = tweak(w(['eight-ball', 'empty-bottle'], { encounter: 'corner-boys' }), (g) => { g.enemies[0]!.hp = 1; });
    f = hand(f, 'jab'); const n = f.nerve; f = play(f, 'jab', { target: f.enemies[0]!.key });
    expect(hp(f, 1)).toBe(300 - N.cueBall); expect(hp(f, 2)).toBe(300 - N.cueBall);
    expect(f.nerve).toBe(n - 1 + 1); expect(f.hand.length).toBe(1);
  });
  it('telephone receiver: turn 3', () => {
    let f = w('phone-cord'); f = end(tweak(end(f), (g) => { g.minutesLost = 0; })); expect(f.turn).toBe(3); expect(rang('phone-cord')).toBe(true); expect(hp(f)).toBe(300 - N.cordHit);
  });
});

describe('Nerve and cards', () => {
  it('bent nail: every 10th card', () => { const f = hand(w('bent-nail', { relicN: { 'bent-nail': 9 } }), 'jab'); expect(play(f, 'jab').nerve).toBe(f.nerve); });
  it('cold coffee, bus ticket, cigar tin: the first turn', () => {
    const a = begin(), f = begin({ relics: ['cold-coffee', 'bus-ticket', 'cigar-tin'] });
    expect(f.nerve).toBe(a.nerve + 1); expect(f.hand.length).toBe(a.hand.length + 2); expect(f.calm).toBe(8);
  });
  it('the boss ones: +1 Nerve, +1 card, +2 Edge, and the pills put a Wound in the pile', () => {
    const a = begin();
    for (const id of ['blackthorn', 'dead-bulb', 'pill-bottle']) expect(begin({ relics: [id] }).nerve).toBe(a.nerve + 1);
    expect(begin({ relics: ['dead-mans-shoes'] }).hand.length).toBe(a.hand.length + 1);
    expect(begin({ relics: ['wanted-poster'] }).edge).toBe(2);
    const p = begin({ relics: ['pill-bottle'] }); expect(inPile([...p.draw, ...p.hand], 'wound')).toBe(1);
  });
  it('ring of keys and candle', () => {
    const a = begin();
    expect(end(tweak(begin({ relics: ['key-ring'] }), (g) => { g.nerve = 3; })).nerve).toBe(a.nerve + 1);
    expect(end(tweak(begin({ relics: ['candle-end'] }), (g) => { g.discard.push(...g.hand); g.hand = []; })).hand.length).toBe(a.hand.length + 2);
  });
  it('chess knight: a turn without a hit', () => {
    const a = begin(); expect(end(begin({ relics: ['chess-knight'] })).nerve).toBe(a.nerve + 1);
    expect(end(play(hand(w('chess-knight'), 'jab'), 'jab')).nerve).toBe(a.nerve);
  });
  it('film spool: a reshuffle gives Nerve', () => {
    const a = begin(); expect(end(tweak(begin({ relics: ['film-spool'] }), (g) => { g.discard.push(...g.draw); g.draw = []; })).nerve).toBe(a.nerve + 1);
  });
  it('alarm clock: turn 4', () => {
    let f = w('alarm-clock'); for (let i = 0; i < 3; i++) f = tweak(end(f), (g) => { g.minutesLost = 0; });
    expect(f.turn).toBe(4); expect(f.edge).toBe(2);
  });
  it('marked aces: the first card costing 2 or more is free, once', () => {
    const f = hand(w('marked-ace'), 'haymaker', 'haymaker', 'jab');
    expect(cardCost(f, f.hand[0]!)).toBe(0); expect(cardCost(f, f.hand[2]!)).toBe(1);
    const g = play(f, 'haymaker'); expect(g.nerve).toBe(f.nerve); expect(cardCost(g, g.hand[0]!)).toBeGreaterThanOrEqual(2);
  });
  it('black gloves: the first Dirty card is free of Nerve and minutes, its Guilt still counts', () => {
    const f = hand(w('black-glove'), 'lean-on-him'); const was = f.guilt, g = play(f, 'lean-on-him');
    expect(g.nerve).toBe(f.nerve); expect(g.minutesLost).toBe(0); expect(g.guilt).toBeGreaterThan(was); expect(g.gloveUsed).toBe(true);
  });
  it('ashtray: the lighter burning a card hits everyone', () => {
    const f = hand(w('ashtray', { keepsakes: ['lighter'] }), 'jab'); expect(hp(act(f, { t: 'lighter', uid: f.hand[0]!.uid }))).toBe(300 - N.ashtray);
  });
  it('handcuffs give Calm with Evidence, firecrackers hurt with a status, the magnifying glass draws on a caught lie', () => {
    let f = hand(shows(w(['handcuffs', 'magnifying-glass'], { encounter: 'moreau' }), 'small-lie'), 'matchbook');
    f = play(f, 'matchbook', { mode: 'cancel' }); expect(f.calm).toBe(N.keyCalm); expect(f.hand.length).toBe(1);
    f = hand(w('firecracker'), 'body-shot'); const plain = hand(big(begin()), 'body-shot');
    expect(hp(play(plain, 'body-shot')) - hp(play(f, 'body-shot'))).toBe(N.cracker);
  });
});

describe('getting hit', () => {
  const heavy = (id?: string) => shows(w(id ?? 'marked-ace'), 'heavy-swing');
  it('umbrella keeps Calm; the newspaper gives it, and the shown minutes know about it', () => {
    const calm = tweak(w('umbrella'), (g) => { g.calm = 40; }); expect(end(calm).calm).toBe(N.umbrella);
    const a = incoming(heavy())[0]!.lost, f = heavy('rolled-newspaper'); expect(incoming(f)[0]!.lost).toBe(a - N.paperCalm); expect(end(f).minutesLost).toBe(a - N.paperCalm);
  });
  it('leather belt: a minute off every hit, shown and real', () => {
    const a = incoming(heavy())[0]!.lost, f = heavy('leather-belt'); expect(incoming(f)[0]!.lost).toBe(a - 1); expect(end(f).minutesLost).toBe(a - 1);
  });
  it('sewing kit: the first Wound is stitched, the second is not', () => {
    const all = (f: ReturnType<typeof begin>): number => inPile([...f.draw, ...f.hand, ...f.discard], 'wound');
    let f = end(heavy('sewing-kit')); expect(all(f)).toBe(0); f = end(shows(f, 'heavy-swing')); expect(all(f)).toBe(1);
  });
  it('dog tag: the first hit draws 2', () => { const a = begin(); expect(end(heavy('dog-tag')).hand.length).toBeGreaterThanOrEqual(a.hand.length); expect(rang('dog-tag')).toBe(true); });
  it('wedding rings: the knockout blow does nothing, once', () => {
    const f = tweak(heavy('wedding-ring'), (g) => { g.minutesLost = 59; }); let g = end(f); expect(g.outcome).toBeNull(); expect(g.ringUsed).toBe(true);
    g = end(shows(g, 'heavy-swing')); expect(g.outcome).toBe('knockedOut');
  });
});

describe('the night', () => {
  const with_ = (...ids: string[]): Night => ({ ...night('ex'), relics: ids });
  it('every third street fight won drops one, counted over the case', () => {
    let n = night('drop');
    for (let i = 1; i <= 3; i++) { n = win(visit(n, 'fight')); if (n.mode.m === 'reward') n = go(n, { t: 'take', i: 0 }); expect(n.relics?.length ?? 0).toBe(i === 3 ? 1 : 0); }
    expect(RELIC[n.relics![0]!]!.kind).toBe('plain');
  });
  it('they all stay at dawn, the poster keeps the Heat up, and the count goes on', () => {
    const n = with_('umbrella', 'wanted-poster', 'dice'); n.run.relicWins = 2;
    const next = nextNight(go(n, { t: 'dev', do: 'dawn' }), n.seed);
    expect(next.relics).toEqual(['umbrella', 'wanted-poster', 'dice']); expect(next.heat).toBeGreaterThanOrEqual(2); expect(next.run.relicWins).toBe(2);
  });
  it('a boss leaves three; you take one, and six o’clock gives you the first', () => {
    const n = with_(); n.relicPick = { boss: 'coyle', ids: ['dead-bulb', 'blackthorn', 'pill-bottle'] };
    expect(exhibitPickHtml(n).match(/data-act="exhibit"/g)!.length).toBe(3);
    expect(bad(n, { t: 'relicPick', id: 'umbrella' })).toBeTruthy();
    const m = go(n, { t: 'relicPick', id: 'blackthorn' }); expect(m.relics).toEqual(['blackthorn']); expect(m.relicPick).toBeUndefined();
    expect(nextNight(go(n, { t: 'dev', do: 'dawn' }), n.seed).relics).toEqual(['dead-bulb']);
  });
  it('the pawn shop sells one from loop 2, and the ticket takes $3 off', () => {
    const shop = (ids: string[], loop = 2): Night => visit({ ...with_(...ids), cash: 100, run: { ...newRun(), loop } }, 'pawn');
    const s = shop([]); if (s.mode.m !== 'stop') throw new Error('no stop');
    const id = s.mode.s.relic!; expect(RELIC[id]!.kind).toBe('plain');
    const a = go(s, { t: 'stop', do: 'relic' }); expect(a.relics).toContain(id); expect(bad(a, { t: 'stop', do: 'relic' })).toBeTruthy();
    const b = go(shop(['pawn-ticket']), { t: 'stop', do: 'relic' }); expect(b.cash - a.cash).toBe(N.pawnOff);
    const was = SIMPLE.ladder; (SIMPLE as { ladder: boolean }).ladder = true;
    const one = shop([], 1), two = shop([], 2); (SIMPLE as { ladder: boolean }).ladder = was;
    if (one.mode.m === 'stop' && two.mode.m === 'stop') { expect(one.mode.s.relic).toBeUndefined(); expect(two.mode.s.relic).toBeTruthy(); } else throw new Error('no stop');
  });
  it('empty wallet pays for a clean win; the blackthorn stick means no cash', () => {
    const c = (ids: string[]): number => win(visit(with_(...ids), 'fight')).cash;
    const plain = c([]); expect(c(['wallet-photo'])).toBe(plain + N.wallet); expect(c(['blackthorn'])).toBe(0);
  });
  it('compass and dead man’s shoes change the walks', () => {
    const m = (ids: string[]): number[] => { const n = with_(...ids); n.lane = 'docks'; n.row = 1; return walkOptions(n).map((o) => o.minutes); };
    const a = m([]), b = m(['compass']), c = m(['dead-mans-shoes']);
    expect(c).toEqual(a.map((x) => x + 5)); expect(b.some((x, i) => x === a[i]! - 5)).toBe(true); expect(b.some((x, i) => x === a[i]!)).toBe(true);
  });
  it('hotel key: half an hour less on the pavement', () => {
    const c = (ids: string[]): number => lose(visit(with_(...ids), 'fight')).clock;
    expect(c([]) - c(['hotel-key'])).toBe(N.hotelMinutes);
  });
  it('later nights are tougher to match, and only for him', () => {
    const at = (loop: number): number => { const n = with_(); n.run.loop = loop; return visit(n, 'fight').fight!.tough ?? 0; };
    expect(at(1)).toBe(0); expect(at(6)).toBeCloseTo(NIGHT.relicTough * 5);
  });
  it('giveRelic and takeRelic: no doubles, nothing for the other heroes', () => {
    const n = with_(); expect(giveRelic(n, 'dice')).toBe('dice'); expect(giveRelic(n, 'dice')).toBeNull(); expect(takeRelic(n, 'dice')).toBe(true); expect(takeRelic(n, 'dice')).toBe(false);
    const ids = new Set(Array.from({ length: 40 }, () => giveRelic(n)).filter(Boolean)); expect(ids.size).toBe(35); expect([...ids].every((x) => RELIC[x!]!.kind === 'plain')).toBe(true);
    for (const h of ['ray', 'nora', 'john', 'pruitt'] as const) expect(giveRelic(newNight(newRun(h), 'x', SET))).toBeNull();
  });
});
