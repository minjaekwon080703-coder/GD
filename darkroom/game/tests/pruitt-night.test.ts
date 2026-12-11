import { describe, expect, it } from 'vitest';
import { heroItems, newNight, newRun, nextNight, pruittRoom, pocketsOf, stepNight, suspectAt, type Night } from '../src/engine/night';
import { PRUITT_STARTING_DECK } from '../src/data/pruitt';
import { PRUITT, PRUITT_ITEMS } from '../src/data/pruitt-night';
import { NIGHT } from '../src/data/night';
import { SET, go, bad, visit } from './night-helpers';

const pruitt = (seed = 'pruitt', edit?: (n: Night) => void): Night => { const n = { ...newNight(newRun('pruitt'), seed, SET), cash: 0, heat: 0 }; edit?.(n); return n; };
const finish = (n: Night, outcome: 'won' | 'knockedOut' | 'escaped', edit?: (n: Night) => void): Night => {
  const c = structuredClone(n); c.fight!.outcome = outcome; edit?.(c); return go(c, { t: 'endFight' });
};
const judge = (n: Night): Night => { const c = structuredClone(n); c.clock = PRUITT.hearing - 5; c.mode = { m: 'map' }; return visit(c, 'diner'); };

describe("Harold Pruitt's night", () => {
  it('starts on Coyle’s pier: his deck, the cigarette case, Crane’s confession on loop 1, his items', () => {
    const n = pruitt();
    expect(n.deck.map((c) => c.id).sort()).toEqual([...PRUITT_STARTING_DECK].sort());
    expect(n.keepsakes).toEqual(['cigarette-case']);
    expect(n.boon).toBeUndefined();
    expect(n.pruitt).toMatchObject({ witness: null, walked: false });
    expect(n.log.some((l) => l.text.includes('You my lawyer?'))).toBe(true);
    expect(heroItems(n)).toBe(PRUITT_ITEMS);
  });

  it('takes the two envelopes before the first step: cash and Fees, once each', () => {
    let n = go(pruitt(), { t: 'envelope', which: 'deacon' });
    expect(n.cash).toBe(PRUITT.deaconEnvelope.cash);
    expect(n.run.pruitt!.deacon).toBe(PRUITT.deaconEnvelope.deacon);
    expect(bad(n, { t: 'envelope', which: 'deacon' })).toBeTruthy();
    n = go(n, { t: 'envelope', which: 'friend' });
    expect(n.run.pruitt!.friend).toBe(PRUITT.friendEnvelope.friend);
    n = visit(n, 'diner');
    expect(bad(n, { t: 'envelope', which: 'friend' })).toMatch(/first step/);
  });

  it('solves the attorney room in order: the book gives the pass, the glass a pocket, the transcript Edith, the lining the proof', () => {
    let n = pruitt();
    expect(bad(n, { t: 'pruittRiddle', which: 'book', answer: '4 11 21' })).toBeTruthy();
    n = go(n, { t: 'pruittRiddle', which: 'book', answer: '4, 11, 22' });
    expect(n.keepsakes).toContain('visitors-pass');
    expect(bad(n, { t: 'pruittRiddle', which: 'transcript', answer: '212' })).toBeTruthy();
    expect(bad(n, { t: 'pruittRiddle', which: 'lining' })).toBeTruthy();
    n = go(n, { t: 'pruittRiddle', which: 'glass', answer: '212' });
    expect(pocketsOf(n)).toBe(NIGHT.pockets + 1);
    n = go(n, { t: 'pruittRiddle', which: 'transcript', answer: '212' });
    expect(n.map.rows.flat().filter((s) => s.kind === 'darkroom').every((s) => s.up)).toBe(true);
    n = go(n, { t: 'pruittRiddle', which: 'lining' });
    expect(n.run.pruitt!.rooms).toEqual(['book', 'glass', 'transcript', 'lining']);
  });

  it('walks a witness to Crane: Edith says yes, the walk is slower, Coyle falls, three facts go on the record', () => {
    let n = visit(pruitt(), 'darkroom');
    n = go(n, { t: 'stop', do: 'witness' });
    expect(n.pruitt!.witness).toBe('edith');
    const t = n.clock;
    n = visit(n, 'diner');
    expect(n.clock - t).toBe(NIGHT.walkLane + PRUITT.walkMinutes);
    n = go(n, { t: 'leave' });
    n = visit(n, 'waterfront');
    expect(n.mode).toMatchObject({ m: 'stop' });
    n = go(n, { t: 'stop', do: 'coyle' });
    n = finish(n, 'won');
    expect(n.run.pruitt!.record).toEqual([1, 2, 3]);
    expect(n.pruitt!.walked).toBe(true);
    expect(n.run.pruitt!.walked).toBe(true);
    expect(n.keepsakes).toContain('blackjack');
  });

  it('from Deacon 30 his men break up the walk: lose to them and the witness goes home', () => {
    let n = pruitt('men', (x) => { x.run.pruitt!.deacon = 35; });
    n = visit(n, 'chapel');
    n = go(n, { t: 'stop', do: 'witness' });
    expect(n.pruitt!.witness).toBe('keane');
    n = visit(n, 'waterfront');
    expect(n.mode).toMatchObject({ m: 'fight' });
    expect(n.fight!.encounter).toBe('deacons-men');
    const lost = finish(n, 'escaped');
    expect(lost.pruitt!.witness).toBeNull();
    expect(lost.mode.m).toBe('map');
    const won = finish(n, 'won');
    expect(won.pruitt!.witness).toBe('keane');
  });

  it('interrogations pass the record and what the suspect holds; a fact said goes on the record for good', () => {
    let n = pruitt('q', (x) => { x.run.pruitt!.record = [2]; });
    n = visit(n, 'studio', 'docks', (c) => { c.clock = 30; });
    expect(n.mode).toMatchObject({ m: 'stop', s: { moreau: true } });
    n = go(n, { t: 'stop', do: 'interrogate' });
    expect(n.fight!.facts).toBe(1);
    expect(n.fight!.holds).toEqual([4, 6]);
    n = finish(n, 'won', (c) => { c.fight!.said = [4]; });
    expect(n.run.pruitt!.record).toEqual([2, 4]);
    expect(n.keepsakes).toContain('loupe');
    const next = nextNight({ ...n, mode: { m: 'map' } }, 'q2');
    expect(next.run.pruitt!.record).toEqual([2, 4]);
  });

  it('5:00: the night judge. Too few facts and he sends Pruitt home; five is a stay', () => {
    const n = judge(pruitt('j', (x) => { x.run.pruitt!.record = [1, 2]; }));
    expect(n.mode).toMatchObject({ m: 'scene', k: 'pruitt-judge' });
    const thin = go(n, { t: 'scene', pick: 'file' });
    expect(thin.ending).toBeUndefined();
    expect(thin.pruitt!.heard).toBe(true);
    const full = judge(pruitt('j', (x) => { x.run.pruitt!.record = [1, 2, 3, 4, 5]; }));
    expect(go(full, { t: 'scene', pick: 'file' }).ending).toBe('stay-granted');
    expect(go(full, { t: 'scene', pick: 'say' }).ending).toBe('out-of-turn');
    const owned = judge(pruitt('j', (x) => { x.run.pruitt!.deacon = 65; x.run.pruitt!.record = [1, 2, 3, 4, 5]; }));
    expect(go(owned, { t: 'scene', pick: 'file' }).ending).toBe('on-retainer');
  });

  it('the friend shows at Friend 70 on his route; with the lining he walks to the judge: The friend’s name', () => {
    const base = pruitt('f', (x) => { x.run.pruitt!.friend = 72; });
    const meet = visit(base, 'hotel', 'docks', (c) => { c.clock = 40; });
    expect(meet.mode).toMatchObject({ m: 'scene', k: 'pruitt-friend' });
    expect(bad(meet, { t: 'scene', pick: 'walk' })).toMatch(/prove/);
    const proof = visit(pruitt('f', (x) => { x.run.pruitt!.friend = 25; x.run.pruitt!.rooms = ['book', 'glass', 'transcript', 'lining']; }), 'hotel', 'docks', (c) => { c.clock = 40; });
    expect(proof.mode).toMatchObject({ m: 'scene', k: 'pruitt-friend' });
    let n = go(proof, { t: 'scene', pick: 'walk' });
    expect(n.pruitt!.withFriend).toBe(true);
    n = judge(n);
    expect(go(n, { t: 'scene', pick: 'file' }).ending).toBe('the-friends-name');
  });

  it('a subpoena keeps a suspect where he is an hour longer', () => {
    let n = pruitt('sub', (x) => { x.items = ['subpoena']; });
    n = visit(n, 'hotel', 'docks', (c) => { c.clock = 170; });
    expect(n.mode).toMatchObject({ m: 'stop' });
    expect(suspectAt(n, 'vivian', 'hotel', 200)).toBe(-1);
    n = go(n, { t: 'item', id: 'subpoena' });
    expect(suspectAt(n, 'vivian', 'hotel', 200)).toBeGreaterThanOrEqual(0);
    expect(suspectAt(n, 'vivian', 'hotel', 180 + PRUITT.subpoenaMinutes)).toBe(-1);
  });

  it('the phone booth: the stranger trades the steno pencil for $5', () => {
    let n = pruitt('ph', (x) => { x.cash = 10; });
    n = visit(n, 'phone');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'pruitt-phone' });
    n = go(n, { t: 'scene', pick: 'cash' });
    expect(n.cash).toBe(10 - PRUITT.strangerCash);
    expect(n.keepsakes).toContain('steno-pencil');
  });

  it('dawn in the attorney room: Abrams by loop, and the friend’s note points at what is missing', () => {
    const run = newRun('pruitt');
    expect(pruittRoom(run, 1).note).toBeNull();
    expect(pruittRoom(run, 2).note!.text).toMatch(/picture man/);
    run.pruitt!.record = [3, 4];
    expect(pruittRoom(run, 2).note!.text).toMatch(/Mrs. Lark/);
    run.pruitt!.walked = true;
    expect(pruittRoom(run, 3).note!.text).toMatch(/Courier/);
    run.pruitt!.record = [1, 3, 4]; run.pruitt!.friend = 31;
    const r = pruittRoom(run, 3);
    expect(r.note!.text).toMatch(/Thursdays/);
    expect(r.note!.hand).toBe(true);
    expect(pruittRoom(run, 9).abrams[0]).toMatch(/Last time/);
  });

  it('runs out at the loop limit: Too many loops', () => {
    const n = pruitt('end', (x) => { x.run.loop = NIGHT.loopLimit; });
    const s = stepNight(n, { t: 'dev', do: 'dawn' });
    expect(s.state.ending).toBe('pruitt-too-many-loops');
  });
});
