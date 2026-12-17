import { describe, expect, it } from 'vitest';
import { NIGHT } from '../src/data/night';
import { heroItems, johnRoute, newNight, newRun, nextNight, stepNight, type Night } from '../src/engine/night';
import { JOHN_STARTING_DECK } from '../src/data/john';
import { JOHN, JOHN_ITEMS } from '../src/data/john-night';
import { SET, go, bad, visit } from './night-helpers';

const john = (seed = 'john', edit?: (n: Night) => void): Night => { const n = { ...newNight(newRun('john'), seed, SET), cash: 0 }; edit?.(n); return n; };
const at = (n: Night, clock: number): Night => ({ ...structuredClone(n), clock });
const finish = (n: Night, outcome: 'won' | 'knockedOut' | 'escaped', edit?: (n: Night) => void): Night => {
  const c = structuredClone(n); c.fight!.outcome = outcome; edit?.(c); return go(c, { t: 'endFight' });
};

describe("John Doe's night", () => {
  it('starts in the tank: his deck, the flask, Drink 2, Heat 4, no blessing call', () => {
    const n = john();
    expect(n.deck.map((c) => c.id).sort()).toEqual([...JOHN_STARTING_DECK].sort());
    expect(n.keepsakes).toEqual(['old-flask']);
    expect(n.john!.drink).toBe(JOHN.drinkStart);
    expect(n.heat).toBe(JOHN.heatStart);
    expect(n.boon).toBeUndefined();
    expect(n.log.some((l) => l.text.startsWith('The blotter:'))).toBe(true);
    expect(heroItems(n)).toBe(JOHN_ITEMS);
  });

  it('dries out by 1 Drink an hour on the map', () => {
    let n = john('dry', (x) => { x.john!.drink = 6; x.heat = 0; });
    n = visit(n, 'diner');
    n = go(n, { t: 'leave' });
    n = visit(at(n, n.clock + 125), 'diner');
    expect(n.john!.drink).toBe(4);
  });

  it('blacks out at Drink 10: half an hour gone, Haze 1, Drink 4, a stop or two on', () => {
    let n = john('out', (x) => { x.john!.drink = 8; x.heat = 0; x.items = ['pint-of-rye']; });
    n = visit(n, 'diner');
    n = go(n, { t: 'leave' });
    const clock = n.clock, row = n.row;
    n = go(n, { t: 'item', id: 'pint-of-rye' });
    expect(n.john!.haze).toBe(1);
    expect(n.john!.drink).toBe(JOHN.blackoutDrink);
    expect(n.clock).toBe(clock + JOHN.blackoutMinutes);
    expect(n.row).toBeGreaterThan(row);
  });

  it('a patrol catch fight costs an hour, unless the net needle cuts him loose', () => {
    // Heat 20: the patrol always finds him on the second walk.
    let n = visit(john('catch'), 'diner');
    n = go(n, { t: 'leave' });
    n.heat = 20;
    n = visit(n, 'chapel');
    expect(n.mode).toMatchObject({ m: 'fight', src: 'ambush' });
    expect(n.fight!.encounter).toBe('catch');
    const t = n.clock;
    const lost = finish(n, 'won');
    expect(lost.clock).toBeGreaterThanOrEqual(t + JOHN.catchMinutes);
    const needle = finish(n, 'won', (c) => c.keepsakes.push('net-needle'));
    expect(needle.clock).toBeLessThan(t + JOHN.catchMinutes);
    expect(needle.john!.needleUsed).toBe(true);
  });

  it('a note left on Kessler\'s route before he leaves lands, and a landed note adds to trust at dawn', () => {
    // Leave the starter napkin as a note at a street fight: not on his route, so it doesn't land.
    const pub = at(john('note2', (x) => { x.heat = 0; }), 100);
    let p = visit(pub, 'fight');
    p = finish(p, 'won', (c) => { c.map.rows[0]!.forEach((s) => (s.kind = 'pub')); c.fight!.notes = [{ uid: 12, id: 'j-napkin-note', n: 1 }]; });
    expect(p.john!.notes).toHaveLength(1);
    expect(p.john!.notes[0]!.landed).toBe(true);
    expect(p.deck.some((c) => c.uid === 12)).toBe(false);
    p.clock = 480; p.mode = { m: 'over' };
    const next = nextNight(p, 'n2');
    expect(next.run.john!.trust).toBe(1);
    expect(next.run.john!.landedLast).toBe(1);
  });

  it('Signed John Doe brings Kessler to that stop first next loop', () => {
    const r = newRun('john'); r.john!.signed = 'diner';
    const route = johnRoute({ run: r });
    expect(route[0]).toMatchObject({ kind: 'diner', from: 20 });
  });

  it('the tank riddles go in order, only before the first step', () => {
    let n = john('tank');
    expect(bad(n, { t: 'johnRiddle', which: 'brick', answer: 'BENCH' })).toMatch(/brick/);
    expect(bad(n, { t: 'johnRiddle', which: 'tally', answer: '4' })).toMatch(/brick/);
    n = go(n, { t: 'johnRiddle', which: 'tally', answer: '3' });
    expect(n.heat).toBe(JOHN.heatStart - 1);
    n = go(n, { t: 'johnRiddle', which: 'brick', answer: 'bench' });
    expect(n.keepsakes).toContain('stopped-watch');
    n = go(n, { t: 'johnRiddle', which: 'envelope', answer: '1945' });
    expect(n.run.john!.trust).toBe(1);
    n = go(n, { t: 'johnRiddle', which: 'drain' });
    expect(n.run.john!.rooms).toEqual(['tally', 'brick', 'envelope', 'drain']);
    const moved = visit(n, 'diner');
    expect(bad(go(moved, { t: 'leave' }), { t: 'johnRiddle', which: 'drain' })).toBe('Only in the tank');
  });

  it('beating Coyle puts him on the pier with the 3:15 killer; stopping it saves Crane', () => {
    let n = at(john('pier', (x) => { x.heat = 0; }), 200);
    n = visit(n, 'waterfront');
    expect(n.mode.m).toBe('stop');
    n = go(n, { t: 'stop', do: 'coyle' });
    expect(n.mode).toMatchObject({ m: 'fight', src: 'coyle' });
    n = finish(n, 'won');
    expect(n.mode).toMatchObject({ m: 'fight', src: 'killer' });
    n = finish(n, 'won');
    expect(n.craneSaved).toBe(true);
    expect(n.john!.stopped).toBe(true);
    expect(n.mode).toMatchObject({ m: 'scene', k: 'john-crane' });
    expect(bad(n, { t: 'scene', pick: 'write' })).toMatch(/believe/);
    const trusted = structuredClone(n); trusted.run.john!.trust = JOHN.trustCleared;
    expect(go(trusted, { t: 'scene', pick: 'write' }).ending).toBe('cleared');
    const gone = go(n, { t: 'scene', pick: 'go' });
    expect(gone.mode.m).toBe('reward');
  });

  it('the precinct: Stopped with the drain open after 3:15, the fall from loop 3', () => {
    const r = newRun('john'); r.loop = 3; r.john!.rooms = ['tally', 'brick', 'envelope', 'drain'];
    let n = at({ ...newNight(r, 'prec', SET), cash: 0, heat: 0 }, 330);
    n = visit(n, 'precinct');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'john-precinct' });
    expect(go(n, { t: 'scene', pick: 'stop' }).ending).toBe('stopped');
    expect(go(n, { t: 'scene', pick: 'fall' }).ending).toBe('took-the-fall');
    const early = visit(john('prec1', (x) => { x.heat = 0; }), 'precinct');
    expect(early.mode.m).toBe('map');
  });

  it('the phone booth: the stranger trades a dime; the dime sends a note that always lands', () => {
    let n = visit(john('phone', (x) => { x.cash = 10; }), 'phone');
    expect(n.mode).toMatchObject({ m: 'scene', k: 'john-phone' });
    n = go(n, { t: 'scene', pick: 'cash' });
    expect(n.keepsakes).toContain('dime');
    expect(n.cash).toBe(5);
    const c = structuredClone(n); c.mode = { m: 'scene', k: 'john-phone' };
    const note = c.deck.find((x) => x.id === 'j-napkin-note')!;
    const s = go(c, { t: 'scene', pick: 'dime', uid: note.uid });
    expect(s.john!.notes[0]).toMatchObject({ landed: true, sure: true });
    expect(stepNight(s, { t: 'scene', pick: 'dime', uid: note.uid }).error).toBeTruthy();
  });

  it('ends at the last loop as Too many loops', () => {
    const r = newRun('john'); r.loop = NIGHT.loopLimit;
    const n = { ...newNight(r, 'last', SET), cash: 0 };
    const s = go(n, { t: 'wait' });
    expect(s.ending).toBe('john-too-many-loops');
  });
});
