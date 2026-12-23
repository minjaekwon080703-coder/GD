// Random events (Dec 22): where they turn up, every choice, coming back, and what they leave behind for the next walk or fight.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CARDS, CURSES } from '../src/data/cards';
import { ENCOUNTERS } from '../src/data/enemies';
import { EVENT, EVENTS, EVENT_LIST } from '../src/data/events';
import { ITEM, NIGHT } from '../src/data/night';
import { eventBlocked, eventCards, eventChoices, newNight, newRun, walkOptions, wounds, type Mode, type Night } from '../src/engine/night';
import { RELICS, RELICS_ON } from '../src/data/relics';
import { REAL_NIGHT } from './setup';
import { bad, go, SET, win } from './night-helpers';

type EventMode = Extract<Mode, { m: 'event' }>;
beforeAll(() => { EVENTS.on = true; });
afterAll(() => { EVENTS.on = false; });

/** Standing at this event on row 5, with cash and Wounds as asked. */
function at(id: string, edit?: (n: Night) => void, back = false): Night {
  const r = newRun(); r.loop = 3;
  const n = { ...newNight(r, 'ev', SET), cash: 20 };
  n.row = 5; n.lane = n.map.rows[4]![0]!.lane;
  n.mode = { m: 'event', id, ...(back ? { back } : {}) };
  edit?.(n);
  return n;
}
const mode = (n: Night): EventMode => { if (n.mode.m !== 'event') throw new Error(n.mode.m); return n.mode; };
const pickOf = (n: Night, word: string): number => { const i = eventChoices(n, mode(n)).findIndex((c) => c.label.startsWith(word)); if (i < 0) throw new Error(word); return i; };
const take = (n: Night, word: string, uids?: number[]): Night => go(n, { t: 'event', i: pickOf(n, word), uids });
const wound = (n: Night, k = 1): void => { for (let i = 0; i < k; i++) n.deck.push({ uid: n.nextUid++, id: 'wound' }); };

describe('the pins', () => {
  it('about two a night for Kessler, face-up, never before row 3; the others have them too', () => {
    let count = 0; const N = 60;
    for (let i = 0; i < N; i++) {
      const r = newRun(); r.loop = 2 + (i % 7);
      const n = newNight(r, `p${i}`, SET);
      for (const s of n.map.rows.flat()) if (s.kind === 'event') { count++; if (n.weather !== 'fog') expect(s.up).toBe(true); expect(s.reserved).toBeFalsy(); expect(s.row).toBeGreaterThanOrEqual(EVENTS.fromRow); }
    }
    expect(count / N).toBeGreaterThan(3); // on the whole map; he walks past about half of them
    const ray = newRun(); (ray as { hero?: string }).hero = 'ray';
    expect(newNight(ray, 'p1', SET).map.rows.flat().some((s) => s.kind === 'event')).toBe(true);
  });
  it('the same seed gives the same night', () => {
    expect(newNight(newRun(), 'same', SET).map).toEqual(newNight(newRun(), 'same', SET).map);
  });
});

describe('meeting one', () => {
  const walkOn = (n: Night): Night => {
    const c = structuredClone(n), row = c.row + 1, s = c.map.rows[row - 1]![0]!;
    s.kind = 'event'; s.up = true; c.lane = c.row ? s.lane : null; c.heat = 0; delete c.jumped;
    return go(c, { t: 'walk', lane: s.lane });
  };
  it('never the same one twice until all are met, and never the guilty one early', () => {
    let n = { ...newNight(newRun(), 'meet', SET), cash: 0 }; const met: string[] = [];
    for (let i = 0; i < 15; i++) { n = walkOn({ ...n, row: 3, mode: { m: 'map' }, clock: 30 }); met.push(mode(n).id); }
    expect(new Set(met).size).toBe(15);
    expect(met).not.toContain('same-man');
    n = walkOn({ ...n, row: 3, mode: { m: 'map' }, clock: 30 });
    expect(EVENT[mode(n).id]).toBeTruthy(); // all met tonight: still something there
  });
  it('one he remembers comes back on a later loop, once', () => {
    const r = newRun(); r.loop = 4;
    r.events = Object.fromEntries(EVENT_LIST.map((e) => [e.id, 2]));
    let n = walkOn({ ...newNight(r, 'back', SET), row: 3 });
    expect(mode(n).back).toBe(true);
    expect(eventChoices(n, mode(n)).some((c) => c.again)).toBe(true);
    const seen = [mode(n).id];
    for (let i = 0; i < 2; i++) { n = walkOn({ ...n, row: 3, mode: { m: 'map' }, clock: 30 }); expect(mode(n).back).toBe(true); seen.push(mode(n).id); }
    expect(seen.sort()).toEqual(['burning-car', 'newsman', 'shells']);
    n = walkOn({ ...n, row: 3, mode: { m: 'map' }, clock: 30 });
    expect(mode(n).back).toBeFalsy();
  });
  it('you have to choose before you walk on', () => {
    const n = at('wallet');
    expect(bad(n, { t: 'leave' })).toBeTruthy();
    const d = take(n, 'KEEP');
    expect(bad(d, { t: 'event', i: 0 })).toBeTruthy();
    expect(go(d, { t: 'leave' }).mode.m).toBe('map');
  });
});

describe('every choice', () => {
  for (const e of EVENT_LIST) for (const c of e.choices) {
    it(`${e.name}: ${c.label.toLowerCase()}`, () => {
      const n = at(e.id, (x) => { wound(x, 2); x.items = []; x.heat = 1; for (const id of ['jab', 'left-hook', 'evidence-bag']) if (CARDS[id]) x.deck.push({ uid: x.nextUid++, id }); }, !c.first);
      const i = eventChoices(n, mode(n)).indexOf(c), uids = c.pick ? eventCards(n, c.pick.what).slice(0, c.pick.count).map((x) => x.uid) : [];
      if (c.pick && !uids.length) { expect(eventBlocked(n, c)).toBeTruthy(); n.deck.push({ uid: n.nextUid++, id: Object.values(CARDS).find((d) => d.type === 'strike' && d.paper === 'newsprint')!.id }); uids.push(eventCards(n, c.pick.what)[0]!.uid); }
      const d = go(n, { t: 'event', i, uids });
      expect(d.clock - n.clock).toBe(c.minutes ?? EVENTS.minutes);
      expect(d.run.guilt - n.run.guilt).toBe(c.dirty ?? 0);
      if (!c.bet) expect(d.cash - n.cash).toBe((c.cash ?? 0) + (c.relic ? EVENTS.relicCash : 0) - (c.cost ?? 0));
      expect(d.mode.m).toBe(c.fight ? 'fight' : c.offer ? 'reward' : 'event');
      if (c.wound) expect(wounds(d).length).toBe(3);
      if (c.heal) expect(wounds(d).length).toBe(Math.max(0, 2 - c.heal));
      if (c.pick?.what === 'remove') expect(d.deck.length).toBe(n.deck.length - c.pick.count + (c.wound ? 1 : 0));
      if (c.pick?.what === 'copy' || c.gain) expect(d.deck.length).toBe(n.deck.length + 1);
      if (c.pick?.what === 'upgrade') expect(d.deck.find((x) => x.uid === uids[0])!.up).toBe(true);
      if (c.items) expect(d.items).toEqual(c.items);
      if (c.cool) expect(d.heat).toBe(0);
      if (c.offer && d.mode.m === 'reward') { expect(d.mode.cards.length).toBe(3); expect(go(d, { t: 'take', i: 0 }).mode.m).toBe('map'); }
      if (d.mode.m === 'event') expect(d.mode.done).toBeTruthy();
    });
  }
  it('an exhibit choice gives an exhibit, and cash once he has them all', () => {
    RELICS_ON.on = true;
    try {
      const plain = RELICS.filter((r) => r.kind === 'plain').map((r) => r.id);
      for (const e of EVENT_LIST) for (const c of e.choices.filter((x) => x.relic)) {
        const n = at(e.id, undefined, !c.first), i = eventChoices(n, mode(n)).indexOf(c);
        const d = go(n, { t: 'event', i });
        expect(d.relics?.length).toBe(1); expect(plain).toContain(d.relics![0]);
        expect(d.cash - n.cash).toBe((c.cash ?? 0) - (c.cost ?? 0));
        expect(mode(d).got!.some((g) => g.startsWith('EXHIBIT: '))).toBe(true);
        const all = go({ ...n, relics: [...plain] }, { t: 'event', i });
        expect(all.relics!.length).toBe(plain.length);
        expect(all.cash - n.cash).toBe((c.cash ?? 0) + EVENTS.relicCash - (c.cost ?? 0));
      }
    } finally { RELICS_ON.on = false; }
  });
  it('no event can take out, copy, trade or change a bad card from an exhibit', () => {
    for (const id of CURSES) {
      const n = at('wallet', (x) => { x.deck = [{ uid: x.nextUid++, id }]; });
      for (const what of ['remove', 'upgrade', 'copy', 'trade'] as const) expect(eventCards(n, what), `${id} ${what}`).toEqual([]);
    }
    const shells = EVENT_LIST.flatMap((e) => e.choices.filter((c) => c.ruin).map((c) => ({ e, c })));
    for (const { e, c } of shells) {
      const n = at(e.id, (x) => { x.deck = CURSES.map((id) => ({ uid: x.nextUid++, id })); }, !c.first);
      const d = go(n, { t: 'event', i: eventChoices(n, mode(n)).indexOf(c) });
      expect(d.deck.filter((x) => CURSES.includes(x.id)).length).toBe(CURSES.length);
    }
  });
  it('each has two or three choices, one of them always open to a man with nothing', () => {
    for (const e of EVENT_LIST) {
      const n = at(e.id, (x) => { x.cash = 0; x.items = ['bandage', 'bandage', 'bandage', 'bandage']; });
      const open = eventChoices(n, mode(n));
      expect(open.length).toBeGreaterThanOrEqual(2); expect(eventChoices(n, { ...mode(n), back: true }).length).toBeLessThanOrEqual(3);
      expect(open.some((c) => !eventBlocked(n, c)), e.id).toBe(true);
    }
  });
  it('the data points at real things, and each has its photograph', () => {
    for (const e of EVENT_LIST) {
      expect(existsSync(`${__dirname}/../../art/game/events/${e.id}.webp`), e.id).toBe(true);
      for (const c of e.choices) {
        for (const id of c.items ?? []) expect(ITEM[id], id).toBeTruthy();
        if (typeof c.gain === 'object') expect(CARDS[c.gain.id], c.gain.id).toBeTruthy();
        if (c.fight) expect(ENCOUNTERS[c.fight.encounter], c.fight.encounter).toBeTruthy();
        expect(c.label).not.toMatch(/[:,'’()]/);
      }
    }
  });
});

describe('what it costs you', () => {
  it('no cash, no Wound, no pocket, a thin deck: the choice is shut, with the reason', () => {
    const no = (n: Night, word: string): string => bad(n, { t: 'event', i: pickOf(n, word) });
    expect(no(at('barber', (n) => { n.cash = 0; }), 'JUST')).toMatch(/cash/);
    expect(no(at('doctors-bag'), 'USE')).toMatch(/Wound/);
    expect(no(at('runner', (n) => { n.items = ['bandage', 'bandage', 'bandage', 'bandage']; }), 'SEND')).toMatch(/pockets/);
    expect(no(at('hearse', (n) => { n.deck = n.deck.slice(0, 8); }), 'HELP')).toMatch(/thin/);
    expect(no(at('hearse'), 'HELP')).toMatch(/Pick a card/);
  });
  it('a pick has to be the right number of cards he owns', () => {
    const n = at('put-away'), i = pickOf(n, 'LET'), [a] = eventCards(n, 'remove');
    expect(bad(n, { t: 'event', i, uids: [a!.uid] })).toBeTruthy();
    expect(bad(n, { t: 'event', i, uids: [a!.uid, a!.uid] })).toBeTruthy();
    expect(bad(n, { t: 'event', i, uids: [a!.uid, 9999] })).toBeTruthy();
  });
  it('running past six at an event ends the night', () => {
    expect(take(at('flood', (n) => { n.clock = NIGHT.minutes - 5; }), 'GO AROUND').mode.m).toBe('over');
  });
});

describe('what it leaves for later', () => {
  const next = (n: Night): Night => go(go(n, { t: 'leave' }), { t: 'walk', lane: walkOptions(go(n, { t: 'leave' }))[0]!.lane });
  it('the police car: three walks that take no time', () => {
    const n = go(take(at('police-car'), 'TAKE'), { t: 'leave' });
    expect(n.rides).toBe(3);
    expect(walkOptions(n).every((o) => o.minutes === 0)).toBe(true);
  });
  it('the runner\'s bag: ambushed on the next walk, once', () => {
    const n = next(take(at('runner', (x) => { x.heat = 0; }), 'KEEP'));
    expect(n.mode.m).toBe('fight');
    expect(n.fight!.ambush).toBeTruthy();
    expect(n.jumped).toBeUndefined();
  });
  it('the shell game fight pays $15 on top; the laundry pays in photo cards', () => {
    const f = take(at('shells'), 'TURN'), w = win(f);
    expect(w.cash - f.cash).toBeGreaterThanOrEqual(15 + NIGHT.streetCash[0]);
    expect(w.evWin).toBeUndefined();
    const l = win(take(at('laundry'), 'RAID'));
    expect(l.mode.m === 'reward' && l.mode.cards.every((c) => CARDS[c.id]!.paper === 'photo')).toBe(true);
  });
  it('the wedding: +1 Nerve for three fights', () => {
    expect(take(at('wedding'), 'DANCE').coffee).toBe(3);
  });
});

describe('the shorter night (Dec 22)', () => {
  it('stops, second upgrades, the phone and a same-lane walk are 5 minutes', () => {
    expect([REAL_NIGHT.stopMinutes, REAL_NIGHT.secondUpgradeMinutes, REAL_NIGHT.phoneMinutes, REAL_NIGHT.walkLane]).toEqual([5, 5, 5, 5]);
  });
});
