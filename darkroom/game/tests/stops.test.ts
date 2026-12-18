import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { stepFight, startFight } from '../src/engine/fight';
import { maxNerve, type Night } from '../src/engine/night';
import { seedRng } from '../src/engine/rng';
import { bad, go, night, visit, win } from './night-helpers';

const stopOf = (n: Night) => { if (n.mode.m !== 'stop') throw new Error(`not in a stop: ${n.mode.m}`); return n.mode.s; };
const uidOf = (n: Night, id: string): number => n.deck.find((c) => c.id === id)!.uid;

describe('service stops', () => {
  it('take 10 minutes once: the first time you do something, or when you leave without doing anything', () => {
    const c = visit(night(), 'chapel');
    expect(c.clock).toBe(5);
    expect(go(c, { t: 'leave' }).clock).toBe(15);
    const r = go(c, { t: 'stop', do: 'remove', uid: uidOf(c, 'lean-on-him') });
    expect(r.clock).toBe(15); expect(r.deck.length).toBe(11); expect(r.deck.some((x) => x.id === 'lean-on-him')).toBe(false);
    expect(bad(r, { t: 'stop', do: 'remove', uid: uidOf(r, 'jab') })).toMatch(/One card/);
    expect(go(r, { t: 'leave' }).clock).toBe(15);
  });
  it('doctor: removes every Wound', () => {
    const d = visit(night(), 'doctor', 'docks', (n) => { n.deck.push({ uid: 90, id: 'wound' }, { uid: 91, id: 'wound' }); });
    const h = go(d, { t: 'stop', do: 'heal' });
    expect(h.deck.length).toBe(12); expect(h.clock).toBe(15);
    expect(bad(visit(night(), 'doctor'), { t: 'stop', do: 'heal' })).toMatch(/no Wounds/);
  });
  it('gym and darkroom: one upgrade, a second for 10 more minutes; the right side only; never Dirty cards', () => {
    const add = (n: Night) => { n.deck.push({ uid: 80, id: 'hook' }, { uid: 81, id: 'body-shot' }, { uid: 82, id: 'uppercut' }, { uid: 83, id: 'cold-stare' }, { uid: 84, id: 'cheap-shot' }); };
    const g = visit(night(), 'gym', 'docks', add);
    expect(bad(g, { t: 'stop', do: 'upgrade', uid: 83 })).toMatch(/can't be upgraded here/);
    expect(bad(g, { t: 'stop', do: 'upgrade', uid: 84 })).toMatch(/can't be upgraded here/);
    expect(bad(g, { t: 'stop', do: 'upgrade', uid: uidOf(g, 'jab') })).toMatch(/can't be upgraded here/); // starting cards never upgrade
    let u = go(g, { t: 'stop', do: 'upgrade', uid: 80 });
    expect(u.clock).toBe(15); expect(u.deck.filter((c) => c.up).length).toBe(1);
    u = go(u, { t: 'stop', do: 'upgrade', uid: 81 });
    expect(u.clock).toBe(25); expect(u.deck.filter((c) => c.up).length).toBe(2);
    expect(bad(u, { t: 'stop', do: 'upgrade', uid: 82 })).toMatch(/Two upgrades/);
    const d = visit(night(), 'darkroom', 'docks', add);
    expect(go(d, { t: 'stop', do: 'upgrade', uid: 80 }).deck.find((c) => c.uid === 80)!.up).toBe(true); // the darkroom trains too (gym merged in, Dec 13)
    expect(go(d, { t: 'stop', do: 'upgrade', uid: 83 }).deck.find((c) => c.id === 'cold-stare')!.up).toBe(true);
    // an upgraded card fights upgraded
    const f = visit(go(u, { t: 'leave' }), 'fight');
    expect([...f.fight!.hand, ...f.fight!.draw].filter((c) => c.up).length).toBe(2);
  });
  it('evidence room: 3 cards, at least 2 for interrogations and at least 1 Evidence', () => {
    for (let i = 0; i < 60; i++) {
      const e = visit(night(`ev${i}`), 'evidence');
      const cards = stopOf(e).cards.map((o) => CARDS[o.id]!);
      expect(cards.length).toBe(3); expect(new Set(cards.map((c) => c.id)).size).toBe(3);
      expect(cards.filter((c) => c.type === 'evidence').length).toBeGreaterThanOrEqual(1);
      expect(cards.filter((c) => c.side !== 'street').length).toBeGreaterThanOrEqual(2);
    }
    const e = visit(night(), 'evidence');
    expect(bad(e, { t: 'leave' })).toMatch(/Sign one out/); // you must take one
    const t = go(e, { t: 'stop', do: 'take', i: 0 });
    expect(t.deck.length).toBe(13); expect(t.clock).toBe(15);
    expect(bad(t, { t: 'stop', do: 'take', i: 1 })).toMatch(/One card/);
    expect(go(t, { t: 'leave' }).mode.m).toBe('map');
  });
  it('quiet booth: it happens as you sit down. -3 Heat, or the case goal at Heat 0', () => {
    const hotBooth = visit(night(), 'booth', 'docks', (n) => { n.heat = 5; });
    expect(hotBooth.heat).toBe(2); expect(hotBooth.clock).toBe(15);
    expect(bad(hotBooth, { t: 'stop', do: 'sit' })).toMatch(/quiet minute/);
    expect(go(hotBooth, { t: 'leave' }).clock).toBe(15);
    expect(visit(night(), 'booth', 'docks', (n) => { n.heat = 2; }).heat).toBe(0);
    const tip = visit(night(), 'booth');
    expect(tip.mode.m === 'stop' && tip.mode.s.note).toMatch(/MEANS is thin/);
  });
  it('flashback: +1 max Nerve for 20 minutes and 1 Guilt, once a loop, kept, capped at 6; walking past is free', () => {
    const f = visit(night(), 'flashback');
    expect(go(f, { t: 'leave' }).clock).toBe(5);
    const r = go(f, { t: 'stop', do: 'relive' });
    expect(r.clock).toBe(25); expect(maxNerve(r)).toBe(4); expect(r.run.guilt).toBe(1); expect(r.run.nerveBonus).toBe(1);
    expect(bad(r, { t: 'stop', do: 'relive' })).toMatch(/once tonight/);
    expect(visit(go(r, { t: 'leave' }), 'fight').fight!.maxNerve).toBe(4);
    const capped = visit(night(), 'flashback', 'docks', (n) => { n.run.nerveBonus = 3; });
    expect(bad(capped, { t: 'stop', do: 'relive' })).toMatch(/nothing more/);
  });
});

describe('the pub', () => {
  it('one thing a visit: gossip, the card game, a bar fight', () => {
    const p = visit(night(), 'pub');
    const g = go(p, { t: 'stop', do: 'gossip' });
    expect(g.moreau.gossip).toBe(true); expect(g.clock).toBe(15);
    expect(bad(g, { t: 'stop', do: 'barfight' })).toMatch(/one thing/);
    expect(bad(p, { t: 'stop', do: 'cardgame' })).toMatch(/\$9/);
    expect(bad(p, { t: 'stop', do: 'interrogate' })).toMatch(/not here/);
  });
  it('the bar fight is a dock thug, $5 and +1 Heat', () => {
    const b = go(visit(night(), 'pub'), { t: 'stop', do: 'barfight' });
    expect(b.fight!.encounter).toBe('dock-thug'); expect(b.heat).toBe(1); expect(b.clock).toBe(15);
    expect(win(b).cash).toBe(5);
  });
  it('the card game: $9, about half the time 3 photo cards, a silver print about 1 time in 33', () => {
    const p = visit(night(), 'pub', 'docks', (n) => { n.cash = 9; });
    let wins = 0, silver = 0;
    for (let i = 0; i < 400; i++) {
      const n = structuredClone(p); n.rng = seedRng(`cg${i}`);
      const r = go(n, { t: 'stop', do: 'cardgame' });
      expect(r.cash).toBe(0);
      if (r.mode.m !== 'reward') continue;
      wins++;
      const papers = r.mode.cards.map((o) => CARDS[o.id]!.paper);
      expect(papers.length).toBe(3);
      expect(papers.every((x) => x === 'photo' || x === 'silver')).toBe(true);
      if (papers.includes('silver')) { silver++; expect(papers.filter((x) => x === 'silver').length).toBe(1); }
    }
    expect(wins / 400).toBeGreaterThan(0.42); expect(wins / 400).toBeLessThan(0.58);
    expect(silver / wins).toBeGreaterThan(0.005); expect(silver / wins).toBeLessThan(0.07);
  });
  it('Moreau can be interrogated there while he is in', () => {
    const p = visit(night(), 'pub', 'docks', (n) => { n.clock = 220; });
    expect(stopOf(p).moreau).toBe(true); expect(p.run.seen.pub).toBe(true);
    expect(go(p, { t: 'stop', do: 'interrogate' }).fight!.encounter).toBe('moreau');
  });
});

describe('the pawn shop and the diner', () => {
  const shop = (edit?: (n: Night) => void) => visit(night('shop'), 'pawn', 'docks', (n) => { n.cash = 100; edit?.(n); });
  it('sells 3 cards by paper (never silver), 2 keepsakes, the items, a tip and the payoff', () => {
    const p = shop(), s = stopOf(p);
    expect(s.cards.length).toBe(3); expect(s.keepsakes.length).toBe(2);
    expect(s.cards.map((o) => CARDS[o.id]!.paper)).toEqual(['newsprint', 'casefile', 'photo']); // one of each paper
    for (const o of s.cards) { const paper = CARDS[o.id]!.paper; expect(paper).not.toBe('silver'); expect(o.price).toBe({ newsprint: 6, casefile: 9, photo: 18 }[paper as 'newsprint']); }
    let b = go(p, { t: 'stop', do: 'card', i: 0 });
    expect(b.cash).toBe(100 - s.cards[0]!.price!); expect(b.deck.length).toBe(13); expect(b.clock).toBe(15);
    expect(bad(b, { t: 'stop', do: 'card', i: 0 })).toMatch(/Sold/);
    b = go(b, { t: 'stop', do: 'item', id: 'bandage' });
    b = go(b, { t: 'stop', do: 'item', id: 'cab-fare' });
    b = go(b, { t: 'stop', do: 'item', id: 'snub-nose' });
    expect(b.items).toEqual(['bandage', 'cab-fare', 'snub-nose']); expect(b.clock).toBe(15);
    expect(bad(b, { t: 'stop', do: 'item', id: 'late-edition' })).toMatch(/Not sold here/); // the diner has it now (Dec 13)
    expect(bad(b, { t: 'stop', do: 'item', id: 'coffee' })).toMatch(/Not sold here/);
    const tip = go(b, { t: 'stop', do: 'tip' });
    expect(tip.cash).toBe(b.cash - 4);
    expect(tip.map.rows[tip.row + 2]!.every((x) => x.up)).toBe(true);
  });
  it('keepsakes cost $30, or $15 with a trade-in; four at most', () => {
    const p = shop(), s = stopOf(p);
    const b = go(p, { t: 'stop', do: 'keepsake', i: 0 });
    expect(b.cash).toBe(70); expect(b.keepsakes).toEqual(['lighter', s.keepsakes[0]]);
    const t = go(b, { t: 'stop', do: 'keepsake', i: 1, trade: 'lighter' });
    expect(t.cash).toBe(55); expect(t.keepsakes).toEqual([s.keepsakes[1], s.keepsakes[0]]);
    const full = shop((n) => { n.keepsakes = ['lighter', 'notebook', 'clipping', 'old-badge']; });
    expect(bad(full, { t: 'stop', do: 'keepsake', i: 0 })).toMatch(/trade one in/);
    expect(go(full, { t: 'stop', do: 'keepsake', i: 0, trade: 'notebook' }).keepsakes.length).toBe(4);
    expect(stopOf(full).keepsakes.every((k) => !['lighter', 'notebook', 'clipping', 'old-badge'].includes(k!))).toBe(true);
    const hot = shop((n) => { n.heat = 8; });
    expect(go(hot, { t: 'stop', do: 'keepsake', i: 0 }).cash).toBe(68);
  });
  it('upgrades a Dirty card for hidden Guilt, and nothing else', () => {
    const p = shop((n) => { n.deck.push({ uid: 80, id: 'hook' }, { uid: 84, id: 'cheap-shot' }); });
    expect(bad(p, { t: 'stop', do: 'dirty', uid: 80 })).toMatch(/Dirty/);
    const d = go(p, { t: 'stop', do: 'dirty', uid: 84 });
    expect(d.deck.find((c) => c.id === 'cheap-shot')!.up).toBe(true); expect(d.run.guilt).toBe(1); expect(d.cash).toBe(100);
  });
  it('the diner sells the late edition (coffee cut Dec 13)', () => {
    const d = visit(night(), 'diner', 'docks', (n) => { n.cash = 5; });
    expect(bad(d, { t: 'stop', do: 'item', id: 'coffee' })).toMatch(/Not sold here/);
    const c = go(d, { t: 'stop', do: 'item', id: 'late-edition' });
    expect(c.items).toEqual(['late-edition']); expect(c.cash).toBe(2); expect(c.clock).toBe(15);
  });
});

describe('items', () => {
  it('the late edition flips 5 rows; the bandage removes a Wound, on the map or in a fight', () => {
    let n = night(); n.items = ['late-edition', 'bandage', 'bandage']; n.deck.push({ uid: 90, id: 'wound' }, { uid: 91, id: 'wound' });
    n = go(n, { t: 'item', id: 'late-edition' });
    for (let r = 1; r <= 5; r++) expect(n.map.rows[r - 1]!.every((s) => s.up)).toBe(true);
    n = go(n, { t: 'item', id: 'bandage' });
    expect(n.deck.length).toBe(13); expect(n.items).toEqual(['bandage']);
    let f = visit(n, 'fight');
    f = go(f, { t: 'fightItem', id: 'bandage' });
    expect(f.items).toEqual([]);
    expect(go(win(f), { t: 'take', i: 0 }).deck.filter((c) => c.id === 'wound').length).toBe(0);
    expect(bad(visit(night(), 'fight'), { t: 'fightItem', id: 'bandage' })).toMatch(/don't have/);
  });
  it('the snub nose ends a street fight: no card, no cash, +2 Heat, +1 Guilt; not in an interrogation', () => {
    let f = visit(night(), 'fight', 'docks', (n) => { n.items = ['snub-nose']; });
    f = go(f, { t: 'fightItem', id: 'snub-nose' });
    expect(f.fight!.outcome).toBe('escaped');
    const o = go(f, { t: 'endFight' });
    expect(o.mode.m).toBe('map'); expect(o.cash).toBe(0); expect(o.heat).toBe(3); expect(o.run.guilt).toBe(1); expect(o.deck.length).toBe(12);
    const m = go(visit(night(), 'studio', 'hills', (n) => { n.items = ['snub-nose']; }), { t: 'stop', do: 'interrogate' });
    expect(bad(m, { t: 'fightItem', id: 'snub-nose' })).toMatch(/interrogation/);
  });
});

describe('keepsakes in a fight', () => {
  const deck = Array.from({ length: 12 }, (_x, i) => ({ uid: i + 1, id: i < 6 ? 'jab' : 'keep-cool' }));
  it('the pocket watch makes a hit miss once, and it does not come again', () => {
    let f = startFight({ encounter: 'dock-thug', deck, rng: seedRng('w'), minutesLeft: 400, keepsakes: ['pocket-watch'] }).state;
    f.enemies[0]!.queue = ['heavy-swing', 'grab'];
    f = stepFight(f, { t: 'watch' }).state;
    expect(stepFight(f, { t: 'watch' }).error).toMatch(/used/);
    f = stepFight(f, { t: 'end' }).state;
    expect(f.minutesLost).toBe(0); expect([...f.hand, ...f.draw, ...f.discard].some((c) => c.id === 'wound')).toBe(false);
    expect(f.enemies[0]!.queue[0]).not.toBe('heavy-swing');
    const g = startFight({ encounter: 'dock-thug', deck, rng: seedRng('w'), minutesLeft: 400, keepsakes: ['pocket-watch'] }).state;
    g.enemies[0]!.queue = ['grab'];
    expect(stepFight(g, { t: 'watch' }).error).toMatch(/no minutes/);
  });
  it('the notebook catches any lie once: no Guilt and no memory', () => {
    let f = startFight({ encounter: 'moreau', deck, rng: seedRng('n'), minutesLeft: 400, keepsakes: ['notebook'] }).state;
    f.enemies[0]!.queue = ['small-lie'];
    f = stepFight(f, { t: 'notebook' }).state;
    expect(f.enemies[0]!.cancelled).toBe(true); expect(f.guilt).toBe(0);
    expect(f.caught).toEqual([{ lie: 'small-lie', honest: false, how: 'cancel' }]);
    expect(stepFight(f, { t: 'notebook' }).error).toMatch(/used/);
    const s = startFight({ encounter: 'dock-thug', deck, rng: seedRng('n'), minutesLeft: 400, keepsakes: ['notebook'] }).state;
    expect(stepFight(s, { t: 'notebook' }).error).toMatch(/interrogation/);
  });
  it('the hymnal plays the last card again, free, once a fight', () => {
    let f = startFight({ encounter: 'dock-thug', deck, rng: seedRng('h'), minutesLeft: 400, keepsakes: ['hymnal'] }).state;
    expect(stepFight(f, { t: 'hymnal' }).error).toMatch(/first/);
    const jab = f.hand.find((c) => c.id === 'jab')!;
    f = stepFight(f, { t: 'play', uid: jab.uid, target: f.enemies[0]!.key }).state;
    const hp = f.enemies[0]!.hp, nerve = f.nerve;
    const r = stepFight(f, { t: 'hymnal' });
    expect(r.error).toBeUndefined();
    expect(r.state.enemies[0]!.hp).toBeLessThan(hp); expect(r.state.nerve).toBe(nerve);
    expect(stepFight(r.state, { t: 'hymnal' }).error).toMatch(/used/);
  });
});
