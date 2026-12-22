import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { MAP, NIGHT, RESERVED, type Lane , PLACES } from '../src/data/night';
import { lanesCrossed, lanesOf, rollMap, stopAt } from '../src/engine/map';
import { maxNerve, moreauAt, nextNight, price, walkOptions, type Night } from '../src/engine/night';
import { seedRng } from '../src/engine/rng';
import { bad, go, lose, night, visit, win } from './night-helpers';

describe('the map is rolled from the seed', () => {
  it('follows the shape rules on 300 seeds', () => {
    for (let i = 0; i < 300; i++) {
      const [m] = rollMap(seedRng(`shape${i}`));
      expect(m.rows.length).toBe(40);
      expect(m.split[0]).toBeGreaterThanOrEqual(4); expect(m.split[0]).toBeLessThanOrEqual(8); expect(m.split[1] - m.split[0]).toBe(4);
      expect(m.bridge[0]).toBeGreaterThanOrEqual(9); expect(m.bridge[0]).toBeLessThanOrEqual(14); expect(m.bridge[0]).toBeGreaterThan(m.split[1]);
      expect(m.bridge[1] - m.bridge[0]).toBe(1);
      m.chokes.forEach((r, k) => {
        expect(r).toBeGreaterThanOrEqual(MAP.chokeBands[k]![0]); expect(r).toBeLessThanOrEqual(MAP.chokeBands[k]![1]);
        expect(r < m.split[0] || r > m.split[1]).toBe(true); expect(r < m.bridge[0] || r > m.bridge[1]).toBe(true);
        expect(m.rows[r - 1]!.length).toBe(1); expect(m.rows[r - 1]![0]!.up).toBe(true);
      });
      expect(m.chokes).toContain(m.flashback);
      expect(m.rows.flat().filter((s) => s.kind === 'flashback').length).toBe(1);
      for (const list of [m.studio, m.pub]) {
        expect(list[0]).toBeLessThanOrEqual(6);
        for (let k = 1; k < list.length; k++) { const gap = list[k]! - list[k - 1]!; expect(gap).toBeGreaterThanOrEqual(3); expect(gap).toBeLessThanOrEqual(9); }
        for (const r of list) expect(m.chokes).not.toContain(r);
      }
      for (const r of m.studio) expect(stopAt(m, r, 'hills')!.kind).toBe('studio');
      for (const r of m.pub) expect(stopAt(m, r, 'docks')!.kind).toBe('pub');
      expect(m.rows[m.split[0] - 1]!.map((s) => s.lane)).toEqual(['docks', 'downtown', 'market', 'hills']);
      expect(m.rows[m.bridge[0] - 1]!.map((s) => s.lane)).toEqual(['docks', 'hills']);
      // random pins are face-down; the studio, the pub and chokepoints are face-up
      const PLACE = ['hotel', 'courier', 'jazz', 'waterfront', 'precinct'];
      for (const s of m.rows.flat()) expect(s.up).toBe(s.lane === 'street' || s.kind === 'studio' || s.kind === 'pub' || PLACE.includes(s.kind) || (s.kind === 'chapel' && s.lane === 'hills' && m.places.chapel.includes(s.row)));
      // the suspects' places: a pin every 6 rows, each lane shifted by 0 to 5, never sharing a row
      for (const x of PLACES) {
        const sh = m.shift[x.lane as 'docks' | 'downtown' | 'hills'];
        expect(sh).toBeGreaterThanOrEqual(0); expect(sh).toBeLessThanOrEqual(5);
        expect(m.places[x.kind]).toEqual(x.rows.map((r) => r + sh).filter((r) => r <= 40));
        for (const r of m.places[x.kind]) { const st = stopAt(m, r, x.lane); if (st) expect(st.kind).toBe(x.kind); }
      }
      for (const r of m.studio) expect(m.places.chapel).not.toContain(r);
    }
  });
  it('the same seed gives the same map, another seed another', () => {
    expect(rollMap(seedRng('a'))[0]).toEqual(rollMap(seedRng('a'))[0]);
    expect(rollMap(seedRng('a'))[0]).not.toEqual(rollMap(seedRng('b'))[0]);
  });
  it('puts the precinct on its own Downtown rows (the last reserved place, now built)', () => {
    const [m] = rollMap(seedRng('r'));
    expect(RESERVED).toEqual([]);
    const row = m.places.precinct.find((r) => lanesOf(m, r).includes('downtown'))!;
    expect(stopAt(m, row, 'downtown')!.kind).toBe('precinct');
    expect(stopAt(m, row, 'downtown')!.up).toBe(true);
  });
  it('random stops come out near their weights', () => {
    const count: Record<string, number> = {};
    let total = 0;
    for (let i = 0; i < 200; i++) for (const s of rollMap(seedRng(`w${i}`))[0].rows.flat()) if (!s.up) { count[s.kind] = (count[s.kind] ?? 0) + 1; total++; }
    expect(count.fight! / total).toBeGreaterThan(0.42); expect(count.fight! / total).toBeLessThan(0.48);
    expect(count.chapel! / total).toBeGreaterThan(0.11); expect(count.chapel! / total).toBeLessThan(0.15); expect(count.doctor).toBeUndefined(); expect(count.gym).toBeUndefined(); // merged Dec 13
    expect(count.flashback).toBeUndefined();
  });
});

describe('walking', () => {
  const [m] = rollMap(seedRng('walk'));
  const plain = Array.from({ length: 30 }, (_x, i) => i + 1).find((r) => lanesOf(m, r).length === 3 && lanesOf(m, r + 1).length === 3)!;
  it('own lane is free of crossings; each lane crossed counts', () => {
    expect(lanesCrossed(m, plain, 'docks', 'docks')).toBe(0);
    expect(lanesCrossed(m, plain, 'docks', 'downtown')).toBe(1);
    expect(lanesCrossed(m, plain, 'docks', 'hills')).toBe(2);
  });
  it('following the split, the bridge or a chokepoint is your own lane', () => {
    expect(lanesCrossed(m, m.split[0] - 1, 'downtown', 'market')).toBe(lanesOf(m, m.split[0] - 1).includes('downtown') ? 0 : 0);
    expect(lanesCrossed(m, m.split[1], 'market', lanesOf(m, m.split[1] + 1).includes('downtown') ? 'downtown' : 'street')).toBe(0);
    if (lanesOf(m, m.bridge[0] - 1).includes('downtown')) expect(lanesCrossed(m, m.bridge[0] - 1, 'downtown', 'docks')).toBe(0);
    if (lanesOf(m, m.bridge[1] + 1).includes('downtown')) expect(lanesCrossed(m, m.bridge[1], 'docks', 'downtown')).toBe(0);
    expect(lanesCrossed(m, m.bridge[0], 'docks', 'hills')).toBe(1);
    const c = m.chokes[0]!;
    for (const l of lanesOf(m, c - 1)) expect(lanesCrossed(m, c - 1, l, 'street')).toBe(0);
    for (const l of lanesOf(m, c + 1)) expect(lanesCrossed(m, c, 'street', l)).toBe(0);
  });
  it('5 minutes down a lane, 20 per lane crossed, forward only', () => {
    let n = visit(night(), 'chapel', 'docks');
    n = go(n, { t: 'leave' });
    expect(n.clock).toBe(15); // 5 to walk there, and the chapel's 10 even unused
    const opts = walkOptions(n);
    expect(opts.find((o) => o.lane === 'docks')!.minutes).toBe(5);
    if (opts.length === 3) { expect(opts.find((o) => o.lane === 'downtown')!.minutes).toBe(20); expect(opts.find((o) => o.lane === 'hills')!.minutes).toBe(40); }
    expect(opts.every((o) => o.stop.row === n.row + 1)).toBe(true);
    expect(n.map.rows[n.row]!.every((s) => s.up)).toBe(true); // the next row turns face-up
  });
  it('cab fare crosses for no time and no ambush roll', () => {
    let n = go(visit(night(), 'chapel', 'docks'), { t: 'leave' });
    n.items = ['cab-fare']; n.heat = 10;
    stopAt(n.map, n.row + 1, 'downtown')!.kind = 'chapel';
    const cab = go(n, { t: 'walk', lane: 'downtown', cab: true });
    expect(cab.clock).toBe(n.clock); expect(cab.items).toEqual([]); expect(cab.mode.m).toBe('stop');
    expect(cab.log.some((l) => l.text.startsWith('Ambush roll'))).toBe(false);
    expect(bad(n, { t: 'walk', lane: 'docks', cab: true })).toMatch(/cab/);
  });
});

describe('Heat and ambushes', () => {
  it('rolls 2% per Heat on a walk and twice on a crossing; none at Heat 0', () => {
    const base = go(visit(night(), 'chapel', 'docks'), { t: 'leave' });
    for (const s of base.map.rows[base.row]!) s.kind = 'chapel';
    const rolls = (n: Night, lane: Lane) => go(n, { t: 'walk', lane }).log.filter((l) => l.text.startsWith('Ambush roll')).length - n.log.filter((l) => l.text.startsWith('Ambush roll')).length;
    expect(rolls(base, 'docks')).toBe(0);
    let own = 0, cross = 0, hits = 0;
    for (let i = 0; i < 400; i++) {
      const n = structuredClone(base); n.heat = 5; n.rng = seedRng(`amb${i}`);
      const a = go(n, { t: 'walk', lane: 'docks' });
      if (a.mode.m === 'fight') { hits++; expect(a.fight!.ambush).toBe(true); expect(a.pending).toEqual({ row: n.row + 1, lane: 'docks' }); expect(a.heat).toBe(5); }
      else own += rolls(n, 'docks');
      const c = go(n, { t: 'walk', lane: lanesOf(n.map, n.row + 1).find((l) => l !== 'docks')! });
      if (c.mode.m !== 'fight') cross += 2;
    }
    expect(hits / 400).toBeGreaterThan(0.05); expect(hits / 400).toBeLessThan(0.16); // 10% at Heat 5
    expect(own).toBe(400 - hits); expect(cross).toBeGreaterThan(0);
  });
  it('who ambushes depends on Heat, and after the fight you reach the stop you were walking to', () => {
    const base = go(visit(night(), 'chapel', 'docks'), { t: 'leave' });
    stopAt(base.map, base.row + 1, 'docks')!.kind = 'chapel';
    const who = (heat: number): Set<string> => {
      const out = new Set<string>();
      for (let i = 0; i < 300; i++) { const n = structuredClone(base); n.heat = heat; n.rng = seedRng(`who${i}`); const a = go(n, { t: 'walk', lane: 'docks' }); if (a.fight) out.add(a.fight.encounter); }
      return out;
    };
    expect([...who(2)].sort()).toEqual(['corner-boys', 'knife-man', 'pickpocket']);
    expect([...who(5)].sort()).toEqual(['cop-and-thug', 'crooked-cop']);
    expect([...who(9)]).toEqual(['deacons-men']);
    for (let i = 0; i < 300; i++) {
      const n = structuredClone(base); n.heat = 10; n.rng = seedRng(`after${i}`);
      const a = go(n, { t: 'walk', lane: 'docks' });
      if (a.mode.m !== 'fight') continue;
      const w = win(a);
      expect(w.mode.m).toBe('reward');
      const t = go(w, { t: 'take', i: 0 });
      expect(t.row).toBe(base.row + 1); expect(t.mode.m).toBe('stop'); expect(t.deck.filter((c) => c.id !== 'wound').length).toBe(13); // they hit first, so a Wound may have come along
      return;
    }
    throw new Error('no ambush in 300 tries at Heat 10');
  });
  it('a street fight you choose is +1 Heat; the old badge stops that below Heat 4', () => {
    expect(visit(night(), 'fight').heat).toBe(1);
    expect(visit(night(), 'fight', 'docks', (n) => { n.keepsakes.push('old-badge'); n.heat = 3; }).heat).toBe(3);
    expect(visit(night(), 'fight', 'docks', (n) => { n.keepsakes.push('old-badge'); n.heat = 4; }).heat).toBe(5);
    expect(visit(night(), 'fight', 'docks', (n) => { n.heat = 10; }).heat).toBe(10);
  });
  it('shops charge $2 more at Heat 7, but not for the payoff', () => {
    const n = night();
    expect(price(n, 6)).toBe(6);
    n.heat = 7;
    expect(price(n, 6)).toBe(8);
    const p = visit(n, 'pawn', 'docks', (x) => { x.cash = 6; });
    expect(go(p, { t: 'stop', do: 'payoff' }).cash).toBe(0);
    expect(go(p, { t: 'stop', do: 'payoff' }).heat).toBe(5);
  });
});

describe('street fights in a night', () => {
  it('a win pays $2 to $5 and offers 3 cards, 2 of them street; you must take one', () => {
    const f = visit(night(), 'fight');
    expect(f.mode.m).toBe('fight'); expect(f.fight!.minutesLeft).toBe(480 - 5);
    const w = win(f);
    expect(w.cash).toBeGreaterThanOrEqual(2); expect(w.cash).toBeLessThanOrEqual(5);
    if (w.mode.m !== 'reward') throw new Error('no reward');
    expect(w.mode.cards.length).toBe(3);
    expect(bad(w, { t: 'walk', lane: 'docks' })).toMatch(/Take one/);
    const t = go(w, { t: 'take', i: 1 });
    expect(t.mode.m).toBe('map'); expect(t.deck.length).toBe(13); expect(t.clock).toBeGreaterThanOrEqual(5);
  });
  it('reward sides and paper odds hold over many rolls; the silver dollar offers 4', () => {
    const base = visit(night(), 'fight');
    let street = 0, silver = 0, total = 0;
    for (let i = 0; i < 300; i++) {
      const n = structuredClone(base); n.rng = seedRng(`rw${i}`);
      const w = win(n);
      if (w.mode.m !== 'reward') throw new Error('no reward');
      const ids = w.mode.cards.map((c) => c.id);
      expect(new Set(ids).size).toBe(3);
      for (const id of ids.slice(0, 2)) expect(['street', 'both']).toContain(CARDS_SIDE(id));
      for (const id of ids) { total++; if (CARDS_SIDE(id) === 'street') street++; if (PAPER(id) === 'silver') silver++; }
    }
    expect(street / total).toBeGreaterThan(0.35); // the Dec 22 cards are mostly for both sides
    expect(silver / total).toBeLessThan(0.04);
    const four = win(visit(night(), 'fight', 'docks', (n) => n.keepsakes.push('silver-dollar')));
    expect(four.mode.m === 'reward' && four.mode.cards.length).toBe(4);
  });
  it('knocked out: no reward, and you wake 30 minutes later', () => {
    const f = visit(night(), 'fight');
    const l = lose(f);
    expect(l.mode.m).toBe('map'); expect(l.cash).toBe(0); expect(l.stats.fightsLost).toBe(1);
    expect(l.clock).toBeGreaterThanOrEqual(5 + 30); expect(l.log.some((x) => x.text.startsWith('Knocked out'))).toBe(true);
  });
  it('after 1:00 the tougher versions fight, and 6:00 ends a fight', () => {
    expect(visit(night(), 'fight', 'docks', (n) => { n.clock = 200; }).fight!.late).toBe(true);
    expect(visit(night(), 'fight').fight!.late).toBe(false);
    const f = visit(night(), 'fight', 'docks', (n) => { n.clock = 470; });
    let s = f;
    for (let i = 0; i < 5 && !s.fight!.outcome; i++) s = go(s, { t: 'fight', a: { t: 'end' } });
    expect(s.fight!.outcome).toBe('dawn');
    const o = go(s, { t: 'endFight' });
    expect(o.mode.m).toBe('over'); expect(o.clock).toBe(480);
  });
  it('wounds from a fight stay in the deck; coffee gives Nerve on the first turn', () => {
    const f = visit(night(), 'fight');
    f.fight!.discard.push({ uid: f.fight!.nextUid++, id: 'wound' });
    expect(go(win(f), { t: 'take', i: 0 }).deck.filter((c) => c.id === 'wound').length).toBe(1);
    let n = night(); n.items = ['coffee'];
    n = go(n, { t: 'item', id: 'coffee' });
    expect(n.coffee).toBe(2); expect(n.items).toEqual([]);
    const c = visit(n, 'fight');
    expect(c.fight!.nerve).toBe(4); expect(c.coffee).toBe(1);
  });
});

const CARDS_SIDE = (id: string): string => CARDS[id]!.side;
const PAPER = (id: string): string => CARDS[id]!.paper;

describe("Moreau's night", () => {
  it('keeps his schedule: studio, pub, studio', () => {
    const n = night();
    const at = (clock: number) => [moreauAt(n, 'studio', clock) >= 0, moreauAt(n, 'pub', clock) >= 0];
    expect(at(0)).toEqual([true, false]); expect(at(179)).toEqual([true, false]);
    expect(at(180)).toEqual([false, false]); expect(at(209)).toEqual([false, false]);
    expect(at(210)).toEqual([false, true]); expect(at(299)).toEqual([false, true]);
    expect(at(300)).toEqual([false, false]); expect(at(345)).toEqual([true, false]); expect(at(479)).toEqual([true, false]);
  });
  it('outside his hours the studio is an empty page with LEAVE (playtest Dec 18)', () => {
    const n = visit(night(), 'studio', 'hills', (x) => { x.clock = 190; });
    expect(n.mode.m).toBe('stop'); expect(n.mode.m === 'stop' && n.mode.s.gone).toBe('[NOBODY IN]'); expect(n.clock).toBe(195); expect(n.run.seen.studio).toBe(false);
  });
  it('breaking him: a card at interrogation odds, the Means clue, memories for honest catches; he is done for the night', () => {
    const s = visit(night(), 'studio', 'hills');
    expect(s.mode.m).toBe('stop'); expect(s.run.seen.studio).toBe(true);
    let f = go(s, { t: 'stop', do: 'interrogate' });
    expect(f.fight!.kind).toBe('interrogation'); expect(f.clock).toBe(5);
    f.fight!.caught.push({ lie: 'small-lie', honest: true, how: 'cancel' }, { lie: 'fake-alibi', honest: false, how: 'tear' });
    f = win(f);
    expect(f.mode.m).toBe('reward'); expect(f.moreau.broken).toBe(true);
    expect(f.run.memories.sort()).toEqual(['not-so-small']); // the first break is only a lead (Dec 13, 2026)
    expect(f.run.leads).toEqual({ moreau: 1 });
    expect(f.cash).toBe(0); // interrogations pay no cash
    const after = go(f, { t: 'take', i: 0 });
    expect(moreauAt(after, 'studio')).toBe(-1); expect(moreauAt(after, 'pub', 250)).toBe(-1);
  });
  it('the Means clue comes on a second break, on a later night (Dec 13, 2026)', () => {
    let f = go(visit(night(), 'studio', 'hills'), { t: 'stop', do: 'interrogate' });
    f = win(f);
    expect(f.run.memories).not.toContain('how-i-did-it');
    // too soon: a break before NIGHT.leadGap loops have passed is still only the lead
    const soon = win(go(visit({ ...night(), run: { ...f.run, loop: NIGHT.leadGap } }, 'studio', 'hills'), { t: 'stop', do: 'interrogate' }));
    expect(soon.run.memories).not.toContain('how-i-did-it');
    const run = { ...f.run, loop: 1 + NIGHT.leadGap };
    let g = go(visit({ ...night(), run }, 'studio', 'hills'), { t: 'stop', do: 'interrogate' });
    g = win(g);
    expect(g.run.memories).toContain('how-i-did-it');
  });
  it('failing: +3 Heat, he is warned and moves on to his next place, tougher', () => {
    let f = go(visit(night(), 'studio', 'hills'), { t: 'stop', do: 'interrogate' });
    const hp = f.fight!.enemies[0]!.maxHp;
    f = lose(f);
    expect(f.heat).toBe(3); expect(f.moreau.warned).toBe(true); expect(f.stats.moreau).toBe('walked'); expect(f.mode.m).toBe('map');
    expect(moreauAt(f, 'studio', 100)).toBe(-1); expect(moreauAt(f, 'pub', 250)).toBe(1); expect(moreauAt(f, 'studio', 400)).toBe(2);
    const pub = visit(f, 'pub', 'docks', (x) => { x.clock = 250; x.heat = 0; x.slots = {}; }); // the per-loop cap reset, to test his moves
    expect(pub.mode.m === 'stop' && pub.mode.s.moreau).toBe(true);
    const again = go(pub, { t: 'stop', do: 'interrogate' });
    expect(again.clock).toBe(265); // the walk and the pub's 10 minutes
    expect(again.fight!.enemies[0]!.maxHp).toBe(Math.round(hp * 1.25));
    expect(again.fight!.enemies[0]!.told.length).toBe(1);
    const gone = lose(again);
    expect(moreauAt(gone, 'studio', 400)).toBe(2);
    const last = lose(go(visit(gone, 'studio', 'hills', (x) => { x.clock = 400; x.heat = 0; x.slots = {}; }), { t: 'stop', do: 'interrogate' }));
    expect(moreauAt(last, 'studio', 470)).toBe(-1); // he went home
  });
  it('memory cards join only his interrogations; gossip shows two moves once', () => {
    const n = night(); n.run.memories = ['not-so-small', 'how-i-did-it']; n.moreau.gossip = true;
    const f = go(visit(n, 'studio', 'hills'), { t: 'stop', do: 'interrogate' });
    const all = [...f.fight!.hand, ...f.fight!.draw];
    expect(all.filter((c) => c.id === 'not-so-small').length).toBe(1); expect(all.some((c) => c.id === 'how-i-did-it')).toBe(false);
    expect(f.fight!.enemies[0]!.seen).toBe(2); expect(f.moreau.gossip).toBe(false);
    expect(f.deck.length).toBe(12);
    const street = visit(n, 'fight');
    expect([...street.fight!.hand, ...street.fight!.draw].some((c) => c.id === 'not-so-small')).toBe(false);
  });
});

describe('dawn', () => {
  it('the clock ends the night wherever you are', () => {
    let n = go(night(), { t: 'dev', do: 'clock', n: 476 });
    expect(n.mode.m).toBe('map');
    n = go(n, { t: 'walk', lane: 'docks' });
    expect(n.mode.m).toBe('over'); expect(n.clock).toBe(480);
    expect(bad(n, { t: 'walk', lane: 'docks' })).toMatch(/over/);
  });
  it('the next night keeps the run and rolls a new map', () => {
    const n = night('dawn');
    n.run.memories = ['not-so-small']; n.run.nerveBonus = 1; n.run.guilt = 4; n.run.seen.studio = true; n.cash = 30; n.heat = 6;
    const next = nextNight(n, 'dawn');
    expect(next.run.loop).toBe(2); expect(next.run.memories).toEqual(['not-so-small']); expect(maxNerve(next)).toBe(4); expect(next.run.guilt).toBe(4);
    expect(next.cash).toBe(20); expect(next.heat).toBe(1); // loop 2: PATROLS OUT expect(next.deck.length).toBe(12); expect(next.keepsakes).toEqual(['lighter']);
    expect(next.map).not.toEqual(n.map);
    expect(visit(next, 'fight').fight!.loop).toBe(2);
  });
});
