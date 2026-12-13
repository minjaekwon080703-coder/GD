// Replay changes (Dec 13, 2026): stop twists (loop 3), keepers who remember you (loop 5), the killer's walk
// after the pier (3:45 to 5:00), the evidence shuffle, and side cases as clippings on the desk.
import { describe, expect, it } from 'vitest';
import { CLUE_SETUPS, REPLAY } from '../src/data/replay';
import { clueOf, holders, newNight, newRun, sideOffer, twistHere, type Night } from '../src/engine/night';
import { bad, go, night, visit, win } from './night-helpers';

const atLoop = (loop: number, seed = 'rp'): Night => { const n = night(seed); n.run.loop = loop; return n; };
const stopOf = (n: Night) => (n.mode.m === 'stop' ? n.mode.s : null);

describe('stop twists', () => {
  it('nothing new before loop 3; from loop 3 each counter has one new offer, once a night', () => {
    expect(twistHere(atLoop(2), stopOf(visit(atLoop(2), 'chapel'))!)).toBeNull();
    let n = visit(atLoop(3), 'chapel');
    expect(twistHere(n, stopOf(n)!)?.do).toBe('poorbox');
    const g = n.run.guilt;
    n = go(n, { t: 'stop', do: 'twist' });
    expect(n.cash).toBe(10); expect(n.run.guilt).toBe(g + 3);
    expect(bad(n, { t: 'stop', do: 'twist' })).toBe('Nothing new here tonight');
    n = go(n, { t: 'leave' });
    expect(twistHere(visit(n, 'chapel'), stopOf(visit(n, 'chapel'))!)).toBeNull(); // once a night
  });
  it('hot goods: a photo card for $6 and 2 Heat', () => {
    let n = visit(atLoop(3), 'pawn', 'docks', (x) => { x.cash = 10; });
    const deck = n.deck.length;
    n = go(n, { t: 'stop', do: 'twist' });
    expect(n.cash).toBe(4); expect(n.heat).toBe(2); expect(n.deck.length).toBe(deck + 1);
  });
  it('the regular names who holds the clue you are missing', () => {
    const n = go(visit(atLoop(3), 'booth', 'docks', (x) => { x.cash = 4; x.run.memories = ['why-i-did-it']; }), { t: 'stop', do: 'twist' });
    expect(stopOf(n)!.note).toContain('Moreau knows the means');
  });
});

describe('keepers remember you (loop 5)', () => {
  it('only once you did something there, and only from loop 5', () => {
    const k = (loop: number, memo?: string) => { const n = atLoop(loop); if (memo) n.run.stopMemo = { pub: memo }; return n; };
    expect(stopOf(visit(k(5), 'pub'))!.remember).toBeUndefined();
    expect(stopOf(visit(k(4, 'gossip'), 'pub'))!.remember).toBeUndefined();
    const n = visit(k(5, 'gossip'), 'pub');
    expect(stopOf(n)!.remember).toContain('On the house'); expect(n.cash).toBe(5);
    expect(visit(k(5, 'barfight'), 'pub').cash).toBe(0); // he remembers the fight
  });
  it('doing something at a counter is remembered', () => {
    const n = go(visit(night(), 'booth'), { t: 'leave' });
    expect(n.run.stopMemo?.booth).toBe('sit');
  });
});

describe("the killer's walk after the pier", () => {
  const late = (n: Night, clock: number) => { n.crane = true; n.clock = clock; };
  it('passes his first stop from 3:45, and only then', () => {
    const n = night('tail'), [a] = n.tail!.route;
    expect(stopOf(visit(n, a, 'docks', (x) => late(x, 300)))!.tail).toBeUndefined();
    expect(stopOf(visit(n, a, 'docks', (x) => late(x, 350)))!.tail).toBe('seen');
    expect(stopOf(visit(n, a, 'docks', (x) => { late(x, 350); x.craneSaved = true; }))!.tail).toBeUndefined();
  });
  it('on his heels: a lead first, the Opportunity clue on a later loop (or an ambush)', () => {
    let lead = 0, clue = 0, ambush = 0;
    for (let i = 0; i < 40; i++) {
      const n = night(`tail${i}`), [a] = n.tail!.route;
      const after = go(visit(n, a, 'docks', (x) => { late(x, 350); x.run.leads = { whitcomb: -5 }; }), { t: 'stop', do: 'tail', id: 'close' });
      if (after.mode.m === 'fight') ambush++;
      else if (after.run.memories.includes('when-i-did-it')) clue++;
      const fresh = go(visit(n, a, 'docks', (x) => late(x, 350)), { t: 'stop', do: 'tail', id: 'close' });
      if (fresh.mode.m !== 'fight') { expect(fresh.run.memories).not.toContain('when-i-did-it'); expect(fresh.run.leads?.whitcomb).toBe(1); lead++; }
    }
    expect(ambush).toBeGreaterThan(5); expect(clue).toBeGreaterThan(15); expect(lead).toBeGreaterThan(15);
  });
  it('hanging back: pick him up at his second stop', () => {
    const n = night('tailfar'), [a, b] = n.tail!.route;
    let m = go(visit(n, a, 'docks', (x) => late(x, 350)), { t: 'stop', do: 'tail', id: 'far' });
    expect(m.tail!.state).toBe('far');
    m = go(m, { t: 'leave' });
    expect(stopOf(visit(m, b, 'docks', (x) => { x.clock = 400; }))!.tail).toBe('near');
  });
  it('seeing him on the pier, or the waitress, tells you his way home at 3:45', () => {
    const n = night('told'); n.tail!.known = true; n.crane = true; n.clock = 344;
    const m = go(visit(n, 'booth'), { t: 'leave' });
    expect(m.log.some((l) => l.text.startsWith('3:45.'))).toBe(true);
  });
});

describe('the evidence shuffle', () => {
  it('each game picks a set-up; each suspect holds exactly one clue', () => {
    REPLAY.clueShuffle = true;
    const seen = new Set<number>();
    for (let i = 0; i < 20; i++) seen.add(newNight(newRun(), `shuf${i}`, { nerve: 3, draw: 5 }).run.clues!.set);
    REPLAY.clueShuffle = false;
    expect([...seen].sort()).toEqual([0, 1]);
    for (const s of CLUE_SETUPS) expect(new Set(Object.values(s)).size).toBe(3);
  });
  it('in the second set-up Whitcomb holds the Means: his first break is a lead, his clue words come from that set-up', () => {
    const n = night('shuf'); n.run.clues = { set: 1, text: { motive: 1, means: 1, opp: 0 } };
    expect(holders(n.run).means).toBe('whitcomb'); expect(clueOf(n.run, 'moreau')).toBe('opp');
    const v = visit(n, 'courier', 'downtown', (x) => { x.clock = 10; });
    const after = win(go(v, { t: 'stop', do: 'question', id: 'whitcomb' }));
    expect(after.run.memories).not.toContain('how-i-did-it');
    expect(after.run.leads?.whitcomb).toBe(1);
    const again = structuredClone(n); again.run.leads = { whitcomb: -5 };
    const got = win(go(visit(again, 'courier', 'downtown', (x) => { x.clock = 10; }), { t: 'stop', do: 'question', id: 'whitcomb' }));
    expect(got.run.memories).toContain('how-i-did-it');
    expect(got.log.some((l) => l.text.includes('photograph that put it on Abrams'))).toBe(true);
  });
});

describe('side cases: clippings on the desk', () => {
  it('pin one at dawn; its clue can turn up the same night; one pin a night', () => {
    let n = night('clip');
    const offer = sideOffer(n.run);
    n = go(n, { t: 'sideNote', id: offer[1] });
    expect(n.run.side!.stage).toBe('open'); expect(n.run.side!.ids[n.run.side!.at]).toBe(offer[1]);
    expect(sideOffer(n.run)).toEqual([]);
  });
});
