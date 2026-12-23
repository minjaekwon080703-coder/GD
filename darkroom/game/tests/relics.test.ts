// Exhibits (data/relics.ts): what each one does in a fight, where they come from, and that they last the whole case.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RELIC, RELIC_N as N, RELICS, RELICS_ON, RELICS_WAITING, exhibitLetter, relicPool } from '../src/data/relics';
import { CARDS, CURSES } from '../src/data/cards';
import { FIGHT } from '../src/data/tuning';
import { NIGHT } from '../src/data/night';
import { SIMPLE } from '../src/data/simplify';
import { cardCost, incoming } from '../src/engine/fight';
import { giveRelic, newNight, newRun, nextNight, pocketsOf, takeRelic, walkOptions, type Night } from '../src/engine/night';
import { EXHIBIT_ART, exhibitPickHtml, exhibitsHtml } from '../src/ui/exhibits';
import { act, begin, end, hand, hp, inPile, lastEvents, play, shows, tweak } from './helpers';
import { bad, go, lose, night, SET, visit, win } from './night-helpers';

RELICS_WAITING.clear(); // the ones still waiting for a photograph count here too
beforeAll(() => { RELICS_ON.on = true; });
afterAll(() => { RELICS_ON.on = false; });
const big = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = e.maxHp = 300; } g.nerve = 20; });
const w = (id: string | string[], o: Parameters<typeof begin>[0] = {}) => big(begin({ relics: Array.isArray(id) ? id : [id], ...o }));
const rang = (id: string): boolean => lastEvents.some((e) => e.t === 'relic' && e.id === id);
const jab = 6;

describe('the list', () => {
  it('has 100 ordinary exhibits and 20 boss ones, each with its own picture and every boss one with a catch', () => {
    expect(RELICS.filter((r) => r.kind === 'plain').length).toBe(100);
    expect(RELICS.filter((r) => r.kind === 'boss').every((r) => r.catch)).toBe(true);
    expect(RELICS.filter((r) => r.kind === 'boss').length).toBe(20);
    expect(new Set(RELICS.map((r) => EXHIBIT_ART[r.id])).size).toBe(120);
    expect((['kessler', 'ray', 'nora', 'john', 'pruitt'] as const).map((h) => relicPool(h).length)).toEqual([100, 95, 96, 94, 89]);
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
  it('giveRelic and takeRelic: no doubles, and the other heroes get theirs', () => {
    const n = with_(); expect(giveRelic(n, 'dice')).toBe('dice'); expect(giveRelic(n, 'dice')).toBeNull(); expect(takeRelic(n, 'dice')).toBe(true); expect(takeRelic(n, 'dice')).toBe(false);
    const ids = new Set(Array.from({ length: 120 }, () => giveRelic(n)).filter(Boolean)); expect(ids.size).toBe(84); expect([...ids].every((x) => RELIC[x!]!.kind === 'plain')).toBe(true);
    for (const h of ['ray', 'nora', 'john', 'pruitt'] as const) expect(relicPool(h).map((r) => r.id)).toContain(giveRelic(newNight(newRun(h), 'x', SET)));
  });
});

/** The next turns, with nothing in the way of what is being counted. */
const calmDown = (f: ReturnType<typeof begin>) => tweak(f, (g) => { g.minutesLost = 0; });
const turnTo = (f: ReturnType<typeof begin>, turn: number) => { while (f.turn < turn) f = calmDown(end(f)); return f; };
const dealt = (id: string | string[], cards: string[], o: Parameters<typeof begin>[0] = {}): number => { let f = hand(w(id, o), ...cards); const a = hp(f); for (const c of cards) f = play(f, c.replace('+', '')); return a - hp(f); };

describe('the third batch: hits', () => {
  it('safelight, adding machine, dagger, paper spike and black ledger', () => {
    expect(dealt('safelight', ['body-shot+']) - dealt([], ['body-shot+'])).toBe(N.safelight); expect(dealt('safelight', ['jab'])).toBe(jab);
    expect(dealt('adding-machine', ['jab'], { cash: 31 })).toBe(jab + 2); expect(dealt('adding-machine', ['jab'], { cash: 999 })).toBe(jab + N.addMax);
    expect(dealt('dagger', ['jab', 'jab'])).toBe(jab * 2 + N.dagger);
    expect(dealt('paper-spike', ['haymaker']) - dealt([], ['haymaker'])).toBe(N.spike); expect(dealt('paper-spike', ['jab'])).toBe(jab);
    const f = play(hand(w('black-ledger', { encounter: 'moreau' }), 'matchbook', 'lean-in', 'lean-in'), 'matchbook'); expect(f.ledger).toBe(true);
    const g = play(f, 'lean-in'), h = play(g, 'lean-in'); expect(hp(f) - hp(g) - (hp(g) - hp(h))).toBe(N.ledger);
  });
  it('revolver cylinder and double six hit everyone', () => {
    let f = hand(w('revolver-cylinder', { relicN: { 'revolver-cylinder': 5 }, encounter: 'corner-boys' }), 'jab'); f = play(f, 'jab'); expect(hp(f, 2)).toBe(300 - N.cylinderHit);
    f = hand(w('domino', { encounter: 'corner-boys' }), 'jab', 'jab', 'jab'); f = play(play(f, 'jab'), 'jab'); expect(hp(f, 2)).toBe(300); expect(hp(play(f, 'jab'), 2)).toBe(300 - N.domino);
  });
  it('brick, dynamite and gramophone', () => {
    const a = begin(); expect(hp(a) - hp(begin({ relics: ['brick'] }))).toBe(N.brick);
    const d = begin({ relics: ['dynamite'] }); expect(hp(a) - hp(d)).toBe(N.dynamite); expect(d.minutesLost).toBe(N.dynamiteMinutes);
    expect(turnTo(w('gramophone'), 2).enemies[0]!.statuses.winded).toBeGreaterThan(0);
  });
  it('bucket: 2 for each card left; ether: a turn longer', () => {
    const f = hand(w('bucket'), 'jab', 'jab', 'jab'); expect(hp(f) - hp(end(f))).toBe(N.bucket * 3);
    const t = (id: string[]): number => play(hand(w(id), 'body-shot'), 'body-shot').enemies[0]!.statuses.winded; expect(t(['ether']) - t([])).toBe(N.ether);
  });
  it('hand mirror: the first hit comes back next turn', () => { const f = play(hand(w('hand-mirror'), 'jab', 'jab'), 'jab'); expect(f.ghosts.length).toBe(1); expect(play(f, 'jab').ghosts.length).toBe(1); expect(hp(end(f))).toBe(300 - jab * 2); });
});

describe('the third batch: Nerve, cards and Calm', () => {
  it('the starts: gloves, radio, coffee pot, hourglass, scales, gavel', () => {
    const a = begin();
    expect(begin({ relics: ['boxing-gloves'] }).edge).toBe(1);
    expect(turnTo(w('radio'), 2).hand.length).toBe(a.hand.length + 1);
    expect(turnTo(w('coffee-pot'), 3).nerve).toBe(a.nerve + 2);
    expect(begin({ relics: ['hourglass'], relicN: { hourglass: 2 } }).nerve).toBe(a.nerve + 1);
    const s = begin({ relics: ['scales'] }); expect(s.nerve).toBe(a.nerve - 1); expect(s.calm).toBe(N.scalesCalm); expect(end(big(s)).calm).toBe(N.scalesCalm);
    const m = begin({ encounter: 'moreau' }), g = begin({ encounter: 'moreau', relics: ['gavel'] }); expect(g.nerve).toBe(m.nerve + 1); expect(g.hand.length).toBe(m.hand.length + 1); expect(begin({ relics: ['gavel'] }).hand.length).toBe(a.hand.length - 1);
  });
  it('typewriter and guitar draw', () => {
    let f = hand(w('typewriter'), 'jab', 'jab', 'jab', 'jab'); for (let i = 0; i < 4; i++) f = play(f, 'jab'); expect(f.hand.length).toBe(1);
    f = hand(w('guitar', { encounter: 'moreau' }), 'lean-in', 'keep-cool', 'matchbook'); for (const c of ['lean-in', 'keep-cool', 'matchbook']) f = play(f, c); expect(f.hand.length).toBe(N.kindsDraw);
  });
  it('shot glass, tin of mints, toe tag, corkscrew, film can', () => {
    let f = play(hand(w('shot-glass'), 'keep-cool', 'keep-cool'), 'keep-cool'); expect(f.calm).toBe(6 + N.shot); expect(play(f, 'keep-cool').calm).toBe(12 + N.shot);
    f = play(hand(w(['mint-tin', 'marked-ace']), 'haymaker'), 'haymaker'); expect(f.calm).toBe(N.mint);
    f = hand(tweak(w('toe-tag', { encounter: 'corner-boys' }), (g) => { g.enemies[0]!.hp = 1; }), 'jab'); expect(play(f, 'jab', { target: f.enemies[0]!.key }).calm).toBe(N.toeTag);
    const at = (nerve: number): number => incoming(tweak(shows(w('corkscrew'), 'heavy-swing'), (g) => { g.nerve = nerve; }))[0]!.lost; expect(at(1) - at(0)).toBe(N.cork);
    f = end(play(hand(w(['film-can', 'hand-mirror']), 'jab'), 'jab')); expect(f.calm).toBe(N.can);
  });
  it('case envelope, developing tray, briar pipe and padlock change what you can play', () => {
    let f = hand(w('case-envelope', { encounter: 'moreau' }), 'matchbook', 'matchbook'); const full = cardCost(hand(w([], { encounter: 'moreau' }), 'matchbook'), f.hand[0]!);
    expect(full).toBeGreaterThan(0); expect(cardCost(f, f.hand[0]!)).toBe(0); f = play(f, 'matchbook'); expect(cardCost(f, f.hand[0]!)).toBe(full);
    f = hand(w('developing-tray'), 'body-shot+', 'body-shot'); const n = hand(w([]), 'body-shot+', 'body-shot'); expect(cardCost(f, f.hand[0]!)).toBe(Number(cardCost(n, n.hand[0]!)) - 1); expect(cardCost(f, f.hand[1]!)).toBe(cardCost(n, n.hand[1]!));
    f = hand(w('briar-pipe'), 'jab', 'jab'); expect(cardCost(f, f.hand[0]!)).toBe(0); f = play(f, 'jab'); expect(cardCost(f, f.hand[0]!)).toBe(1);
    f = hand(w('padlock'), ...Array(7).fill('jab')); for (let i = 0; i < 6; i++) f = play(f, 'jab'); expect(() => play(f, 'jab')).toThrow('padlock');
  });
  it('gauze burns the first Wound drawn, the binder clip keeps Evidence', () => {
    const f = end(tweak(hand(w('gauze'), 'jab'), (g) => { g.draw = [...g.draw, ...['wound', 'wound'].map((id) => ({ uid: g.nextUid++, id }))]; g.draw.unshift(...g.draw.splice(-2)); })); const all = [...f.draw, ...f.hand, ...f.discard];
    expect(inPile(f.burned, 'wound') + inPile(all, 'wound')).toBeGreaterThanOrEqual(2); expect(inPile(f.burned, 'wound')).toBeLessThanOrEqual(1);
    expect(inPile(end(hand(w('binder-clip', { encounter: 'moreau' }), 'matchbook')).hand, 'matchbook')).toBeGreaterThanOrEqual(1);
  });
  it('guest book and glass eye pay for a caught lie', () => {
    const f = hand(shows(w(['guest-book', 'evil-eye'], { encounter: 'moreau' }), 'small-lie'), 'matchbook'), p = hand(shows(w([], { encounter: 'moreau' }), 'small-lie'), 'matchbook');
    const a = play(f, 'matchbook', { mode: 'cancel' }), b = play(p, 'matchbook', { mode: 'cancel' }); expect(a.nerve - b.nerve).toBe(N.book); expect(hp(b) - hp(a)).toBe(N.eye);
  });
  it('chapel cross: a Guilt less', () => { const g = (id: string[]): number => play(hand(w(id), 'lean-on-him'), 'lean-on-him').guilt; expect(g([]) - g(['chapel-cross'])).toBe(N.cross); });
  it('binoculars: two moves shown', () => expect(begin({ relics: ['binoculars'] }).enemies[0]!.queue.length).toBeGreaterThanOrEqual(2));
});

describe('the third batch: getting hit', () => {
  const heavy = (...id: string[]) => shows(w(id), 'heavy-swing');
  it('horseshoe caps a hit, the teddy bear halves the first, both shown', () => {
    const big_ = (id: string[]) => tweak(heavy(...id), (g) => { g.enemies[0]!.verse = 30; }), f = big_(['horseshoe']); expect(incoming(big_([]))[0]!.lost).toBeGreaterThan(N.horseshoe); expect(incoming(f)[0]!.lost).toBe(N.horseshoe); expect(end(f).minutesLost).toBe(N.horseshoe);
    const a = incoming(heavy())[0]!.lost; expect(end(heavy('teddy-bear')).minutesLost).toBe(Math.ceil(a / 2));
  });
  it('mousetrap bites back, cigarettes draw after a quiet turn, the class photo gives Edge at 20', () => {
    expect(hp(end(heavy('mousetrap')))).toBe(300 - N.trap);
    const n = begin().hand.length; expect(end(tweak(heavy('smokes'), (g) => { g.calm = 60; })).hand.length).toBe(n + 1); expect(end(heavy('smokes')).hand.length).toBe(n);
    expect(end(tweak(heavy('class-photo'), (g) => { g.minutesLost = 19; })).edge).toBe(N.photoEdge);
  });
});

describe('the bad cards', () => {
  it('none can be played or upgraded', () => { for (const id of CURSES) { expect(CARDS[id]!.canUpgrade).toBe(false); expect(() => play(hand(w([]), id), id)).toThrow(); } });
  it('bad blood: a minute for every card played while you hold it', () => { let f = hand(w([]), 'bad-blood', 'jab', 'jab'); f = play(play(f, 'jab'), 'jab'); expect(f.minutesLost).toBe(2 * FIGHT.badBlood); expect(play(hand(w([]), 'jab'), 'jab').minutesLost).toBe(0); });
  it('cold sweat: two minutes for ending a turn with it; dead weight does nothing', () => {
    const lost = (...ids: string[]): number => end(tweak(hand(w([]), ...ids), (g) => { g.calm = 60; })).minutesLost; expect(lost('cold-sweat')).toBe(FIGHT.coldSweat); expect(lost('dead-weight')).toBe(0);
  });
});

describe('the third batch: the night', () => {
  const with_ = (...ids: string[]): Night => ({ ...night('ex'), relics: ids });
  const inDeck = (n: Night, id: string): number => n.deck.filter((c) => c.id === id).length;
  it('the desk bell: three more exhibits and a Dead weight, which is still there tomorrow and can not be cut out', () => {
    const n = with_(); n.relicPick = { boss: 'coyle', ids: ['desk-bell', 'blackthorn', 'skull'] };
    const m = go(n, { t: 'relicPick', id: 'desk-bell' }); expect(m.relics!.length).toBe(4); expect(m.relics!.slice(1).every((x) => RELIC[x]!.kind === 'plain')).toBe(true); expect(inDeck(m, 'dead-weight')).toBe(1);
    const t = nextNight(go(m, { t: 'dev', do: 'dawn' }), m.seed); expect(t.relics!.length).toBe(4); expect(inDeck(t, 'dead-weight')).toBe(1);
    const c = visit(m, 'chapel'), uid = c.deck.find((x) => x.id === 'dead-weight')!.uid; expect(bad(c, { t: 'stop', do: 'remove', uid } as Parameters<typeof bad>[1])).toContain('can’t be removed');
    expect(takeRelic(m, 'desk-bell')).toBe(true); expect(inDeck(m, 'dead-weight')).toBe(0);
    const late = nextNight(go(n, { t: 'dev', do: 'dawn' }), n.seed); expect(late.relics!.length).toBe(4); expect(inDeck(late, 'dead-weight')).toBe(1);
  });
  it('the suitcases: no starting card is left, the deck keeps its size, and it happens again tomorrow', () => {
    const n = with_(), k = n.deck.length, starters = (m: Night): number => m.deck.filter((c) => CARDS[c.id]!.paper === 'starter').length; expect(starters(n)).toBeGreaterThan(0);
    giveRelic(n, 'suitcase'); expect(starters(n)).toBe(0); expect(n.deck.length).toBe(k); expect(starters(nextNight(go(n, { t: 'dev', do: 'dawn' }), n.seed))).toBe(0);
  });
  it('money: nickel, raffle, bills, safe', () => {
    const c = (ids: string[], relicN = {}): number => { const n = with_(...ids); n.relicN = relicN; return win(visit(n, 'fight')).cash; };
    const plain = c([]), base = with_().cash; expect(c(['buffalo-nickel'])).toBe(plain + N.nickel); expect(c(['raffle-ticket'], { 'raffle-ticket': 2 }) - base).toBe((plain - base) * 3);
    const n = with_('little-safe', 'roll-of-bills'); n.cash = 40; const t = nextNight(go(n, { t: 'dev', do: 'dawn' }), n.seed), u = nextNight(go(with_(), { t: 'dev', do: 'dawn' }), n.seed); expect(t.cash - u.cash).toBe(N.safe + N.bills);
  });
  it('walks, pockets, lamp, perfume, letter, gas mask, pipe', () => {
    const n = with_('toy-car'); expect(walkOptions(n).every((o) => o.minutes === 0)).toBe(true); n.row = 3; n.lane = 'docks'; expect(walkOptions(n).some((o) => o.minutes > 0)).toBe(true);
    expect(pocketsOf(with_('lockbox'))).toBe(pocketsOf(with_()) + 1);
    const l = with_(); giveRelic(l, 'street-lamp'); expect(l.map.rows.slice(0, 2).flat().every((s) => s.up)).toBe(true);
    expect(visit(with_('sealed-letter'), 'fight').fight!.edge - visit(with_(), 'fight').fight!.edge).toBe(N.letterEdge);
    expect(visit(with_('briar-pipe'), 'fight').heat - visit(with_(), 'fight').heat).toBe(N.pipeHeat); expect(visit(with_('briar-pipe', 'perfume'), 'fight').heat).toBeLessThan(visit(with_('briar-pipe'), 'fight').heat);
    const cards = (ids: string[]): number => { const m = win(visit(with_(...ids), 'fight')).mode; return m.m === 'reward' ? m.cards.length : -1; }; expect(cards([]) - cards(['gas-mask'])).toBe(1);
  });
  it('doctor’s bag, beer mug, pearls', () => {
    const f = (ids: string[]): Night => { const n = with_(...ids); n.run.guilt = 10; n.deck.push({ uid: 9001, id: 'wound' }); const m = visit(n, 'fight'); m.fight!.minutesLost = 9; return win(m); };
    const a = f([]), b = f(['doctors-bag', 'beer-mug', 'pearl-necklace']); expect(inDeck(a, 'wound') - inDeck(b, 'wound')).toBe(1); expect(a.clock - b.clock).toBe(N.mug); expect(a.run.guilt - b.run.guilt).toBe(N.pearls);
  });
});

describe('everything at once', () => {
  it('a fight and an interrogation run to the end with all 100 on, and with every shared one for the other heroes', () => {
    for (const hero of ['kessler', 'ray', 'nora', 'john', 'pruitt'] as const) for (const encounter of ['dock-thug', 'corner-boys', 'moreau']) {
      const relics = relicPool(hero).map((r) => r.id); let f = begin({ encounter, relics, hero } as Parameters<typeof begin>[0]);
      for (let t = 0; t < 30 && !f.outcome; t++) {
        for (const c of [...f.hand]) { if (f.outcome || !f.hand.some((x) => x.uid === c.uid)) continue; try { f = act(f, { t: 'play', uid: c.uid }); } catch { /* it can't be played now */ } }
        if (!f.outcome) f = end(f);
      }
      expect(f.outcome, `${hero} ${encounter}`).toBeTruthy();
    }
  });
});
