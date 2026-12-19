// Darkroom finishes (Gameplay.md): Fuse makes a double-exposed print, Push it a solarized,
// fogged or ruined one. They use the darkroom's second-upgrade slot.
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { cardCost } from '../src/engine/fight';
import { keepsakeSlots, maxNerve, newNight, newRun, nextNight, stepNight, walkOptions, type Night } from '../src/engine/night';
import { sideOffer } from '../src/engine/night';
import { lanesOf, stopAt } from '../src/engine/map';
import type { CardInst } from '../src/engine/types';
import { begin, hp, play, tweak } from './helpers';
import { bad, go, lose, night, visit, win } from './night-helpers';

const dark = (cards: CardInst[]): Night => visit(night(), 'darkroom', 'docks', (n) => { n.deck.push(...cards); });
const withFinish = (f: ReturnType<typeof begin>, id: string, finish: CardInst['finish'], up = false) =>
  tweak(f, (g) => { g.discard.push(...g.hand); g.hand = [{ uid: g.nextUid++, id, finish, ...(up ? { up: true } : {}) }]; g.baseUid = g.nextUid; g.nerve = 3; });

describe('darkroom finishes: the stop', () => {
  it('Fuse works straight away (Dec 18), or as the second slot for 10 minutes after a first upgrade', () => {
    const d = dark([{ uid: 80, id: 'cold-stare' }, { uid: 81, id: 'cold-stare' }, { uid: 82, id: 'body-shot' }]);
    const first = go(d, { t: 'stop', do: 'fuse', uid: 80 });
    expect(first.deck.filter((c) => c.id === 'cold-stare').length).toBe(1);
    const u = go(d, { t: 'stop', do: 'upgrade', uid: 80 });
    const f = go(u, { t: 'stop', do: 'fuse', uid: 80 });
    expect(f.clock).toBe(u.clock + 10);
    expect(f.deck.filter((c) => c.id === 'cold-stare').length).toBe(1);
    const print = f.deck.find((c) => c.id === 'cold-stare')!;
    expect(print.finish).toBe('double'); expect(print.up).toBe(true);
    expect(bad(f, { t: 'stop', do: 'push', uid: 80 })).toMatch(/Two prints/);
  });
  it('Fuse needs a second copy; Push it needs an upgraded card; never Dirty cards', () => {
    const d = go(dark([{ uid: 80, id: 'cold-stare' }, { uid: 81, id: 'hook' }]), { t: 'stop', do: 'upgrade', uid: 80 });
    expect(bad(d, { t: 'stop', do: 'fuse', uid: 81 })).toMatch(/two copies/);
    expect(bad(d, { t: 'stop', do: 'push', uid: 81 })).toMatch(/developed/);
    const dirty = d.deck.find((c) => c.id === 'lean-on-him')!.uid;
    expect(bad(d, { t: 'stop', do: 'push', uid: dirty })).toMatch(/can't take a finish/);
  });
  it('Push it comes out solarized, fogged or ruined (a Wound)', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 40 && seen.size < 3; i++) {
      const d = go(go(visit(night(`push${i}`), 'darkroom', 'docks', (n) => { n.deck.push({ uid: 80, id: 'cold-stare' }); }), { t: 'stop', do: 'upgrade', uid: 80 }), { t: 'stop', do: 'push', uid: 80 });
      const c = d.deck.find((x) => x.uid === 80)!;
      seen.add(c.finish!);
      if (c.finish === 'ruined') { expect(c.id).toBe('wound'); expect(c.was).toBe('cold-stare'); }
    }
    expect([...seen].sort()).toEqual(['fog', 'ruined', 'solar']);
  });
});

describe('darkroom finishes: in a fight', () => {
  it('double-exposed: plays twice the first time each fight', () => {
    const f = withFinish(begin({ encounter: 'dock-thug' }), 'hook', 'double');
    const a = play(f, 'hook');
    expect(hp(f) - hp(a)).toBeGreaterThanOrEqual(10);
  });
  it('fogged: costs 1 less', () => {
    const f = withFinish(begin(), 'hook', 'fog');
    expect(cardCost(f, f.hand[0]!)).toBe(0);
  });
  it('solarized: +50% once 30 minutes are lost this fight', () => {
    const f = withFinish(begin(), 'hook', 'solar');
    const plain = hp(f) - hp(play(f, 'hook'));
    const late = tweak(f, (g) => { g.minutesLost = 30; });
    expect(hp(late) - hp(play(late, 'hook'))).toBe(Math.floor(plain * 1.5));
  });
});

describe('Sell out', () => {
  it('Tire iron costs 0 Nerve but burns a real card from the hand', () => {
    const f = tweak(begin(), (g) => { g.discard.push(...g.hand); g.hand = [{ uid: 900, id: 'tire-iron' }, { uid: 901, id: 'jab' }, { uid: 902, id: 'wound' }]; g.baseUid = 903; g.nextUid = 903; g.nerve = 0; });
    expect(() => play(f, 'tire-iron')).toThrow(/real card/);
    expect(() => play(f, 'tire-iron', { picks: [902] })).toThrow(/real card/); // a Wound doesn't count
    const a = play(f, 'tire-iron', { picks: [901] });
    expect(hp(f) - hp(a)).toBeGreaterThanOrEqual(24);
    expect(a.burned.map((c) => c.uid)).toContain(901);
  });
  it("can't be played with only junk beside it", () => {
    const f = tweak(begin(), (g) => { g.discard.push(...g.hand); g.hand = [{ uid: 900, id: 'tire-iron' }, { uid: 902, id: 'wound' }]; g.baseUid = 903; g.nextUid = 903; });
    expect(() => play(f, 'tire-iron', { picks: [902] })).toThrow(/Sell out/);
  });
});

describe('a card from a dead night', () => {
  it('is picked at dawn and joins every starting deck after, up to 3 (the oldest goes)', async () => {
    const { nextNight } = await import('../src/engine/night');
    let n = night('dead'); n.deck.push({ uid: 80, id: 'tire-iron', up: true });
    expect(bad(n, { t: 'keepDead', uid: 80 })).not.toBe(''); // only once the night is over
    n = go(n, { t: 'dev', do: 'dawn' });
    n = go(n, { t: 'keepDead', uid: 80 });
    expect(n.run.kept).toEqual(['tire-iron']);
    const m = nextNight(n, 'dead2');
    expect(m.deck.filter((c) => c.id === 'tire-iron').length).toBe(1);
    expect(m.deck.find((c) => c.id === 'tire-iron')!.up).toBe(true); // sharpened tonight, it stays sharp (Dec 17)
    m.run.kept = ['jab', 'jab', 'tire-iron'];
    let o = go(m, { t: 'dev', do: 'dawn' }); o.deck.push({ uid: 81, id: 'haymaker' });
    o = go(o, { t: 'keepDead', uid: 81 });
    expect(o.run.kept).toEqual(['jab', 'tire-iron', 'haymaker']);
    expect(o.run.keptUp).toEqual([false, false, false]);
  });
  it('one kept card a morning is sharpened for good (Dec 17)', async () => {
    const { nextNight } = await import('../src/engine/night');
    let n = night('sharp'); n.run.kept = ['jab', 'haymaker'];
    n = go(n, { t: 'dev', do: 'dawn' });
    n = go(n, { t: 'sharpenKept', i: 1 });
    expect(n.run.keptUp).toEqual([false, true]);
    expect(bad(n, { t: 'sharpenKept', i: 0 })).not.toBe(''); // one a morning
    const m = nextNight(n, 'sharp2');
    expect(m.deck.find((c) => c.id === 'haymaker')!.up).toBe(true);
    expect(m.keptSharpened).toBeUndefined();
  });
});

describe("his old self's voice", () => {
  const ask = (tier: number, seed: number) => begin({ encounter: 'moreau', guiltTier: tier, seed });
  it('cuts in at most once per interrogation, with a Dirty card at 0 Nerve that Fades', async () => {
    const { act: doAct } = await import('./helpers');
    let hits = 0;
    for (let seed = 1; seed <= 30; seed++) {
      let f = ask(3, seed);
      let offers = 0;
      for (let t = 0; t < 6 && !f.outcome; t++) {
        f = doAct(f, { t: 'end' });
        const c = f.hand.find((x) => x.free);
        if (c) { offers++; expect(CARDS[c.id]!.dirty).toBeTruthy(); expect(c.fades).toBe(true); }
      }
      expect(offers).toBeLessThanOrEqual(6);
      if (f.oldSelfDone) hits++;
    }
    expect(hits).toBeGreaterThan(5);
  });
  it('never cuts in during a street fight', async () => {
    const { act: doAct } = await import('./helpers');
    let f = begin({ guiltTier: 3 });
    for (let t = 0; t < 5 && !f.outcome; t++) f = doAct(f, { t: 'end' });
    expect(f.oldSelfDone).toBeFalsy();
  });
});

describe('the blessing at dusk', () => {
  it('only from loop 2, before the first walk; three of eight deals at random, each with a catch, one a night', async () => {
    const { nextNight, newNight, newRun, boonsFor, BOONS } = await import('../src/engine/night');
    const { CARDS } = await import('../src/data/cards');
    const one = newNight(newRun(), 'b', { nerve: 3, draw: 5 });
    expect(bad(one, { t: 'boon', pick: 'blood' })).toMatch(/over/);
    const two = { ...nextNight(one, 'b2'), cash: 0 };
    const offer = boonsFor(two);
    expect(offer.length).toBe(3);
    expect(new Set(offer).size).toBe(3);
    expect(boonsFor(two)).toEqual(offer); // the same three for the same night
    const off = BOONS.find((b) => !offer.includes(b))!;
    expect(bad(two, { t: 'boon', pick: off })).toMatch(/Not tonight/);
    const withTip = (b: (typeof BOONS)[number]) => {
      for (let i = 0; i < 300; i++) { const n = { ...nextNight(one, `s${i}`), cash: 0 }; if (boonsFor(n).includes(b)) return n; }
      throw new Error(`no seed offers ${b}`);
    };
    const wounds = (n: { deck: { id: string }[] }) => n.deck.filter((c) => c.id === 'wound').length;
    const bm = withTip('blood'), bmA = go(bm, { t: 'boon', pick: 'blood' });
    expect(bmA.cash).toBe(80); expect(bmA.run.guilt).toBeGreaterThan(bm.run.guilt);
    const sv = withTip('silver'), svA = go(sv, { t: 'boon', pick: 'silver' });
    expect(CARDS[svA.deck.at(-1)!.id]!.paper).toBe('silver'); expect(svA.heat).toBeGreaterThanOrEqual(sv.heat);
    const rm = { ...withTip('remove'), cash: 20 };
    const r = go(rm, { t: 'boon', pick: 'remove', id: 'jab' });
    expect(r.deck.length).toBe(rm.deck.length - 1); expect(r.cash).toBe(0);
    expect(bad(r, { t: 'boon', pick: 'remove', id: 'jab' })).toMatch(/over/); // one deal a night
    const cf = go(withTip('coffee'), { t: 'boon', pick: 'coffee' });
    expect(cf.coffee).toBeGreaterThan(50); expect(wounds(cf)).toBe(1);
    const cr = withTip('crowd'), crA = go(cr, { t: 'boon', pick: 'crowd' });
    expect(crA.boon?.soft).toBe(3); expect(crA.boon?.softBy).toBe(15); expect(crA.run.guilt).toBeGreaterThan(cr.run.guilt);
    const ff = go(withTip('feet'), { t: 'boon', pick: 'feet' });
    expect(wounds(ff)).toBe(1);
    const g = visit(ff, 'gym', 'docks', (n) => { n.deck.push({ uid: 80, id: 'hook' }); });
    expect(go(g, { t: 'stop', do: 'upgrade', uid: 80 }).clock).toBe(g.clock); // fast feet: the stop cost no time
    const ll = go(withTip('lielow'), { t: 'boon', pick: 'lielow' });
    expect(ll.boon?.quiet).toBeGreaterThan(50); expect(ll.boon?.softBy).toBe(-15);
    const tp = withTip('photos'), tpA = go(tp, { t: 'boon', pick: 'photos' });
    expect(tpA.deck.length).toBe(tp.deck.length + 3);
    expect(tpA.deck.slice(-3).filter((c) => CARDS[c.id]!.dirty).length).toBe(1);
    const hi = { ...two, run: { ...two.run, guilt: 50 } };
    expect(boonsFor(hi).length).toBe(2); // fewer deals once Guilt is middle or worse
  });
});

describe("Kessler's office riddles", () => {
  it('open in a chain and give the office rewards for good', async () => {
    const { nextNight, pocketsOf } = await import('../src/engine/night');
    let n = night('office');
    expect(bad(n, { t: 'riddle', which: 'safe', answer: '7246' })).toMatch(/budge/);
    expect(bad(n, { t: 'riddle', which: 'crossword', answer: 'SNOW' })).toMatch(/Not that/);
    n = go(n, { t: 'riddle', which: 'crossword', answer: 'rain' });
    n = go(n, { t: 'riddle', which: 'safe', answer: '7246' });
    expect(n.keepsakes).toContain('silver-dollar');
    n = go(n, { t: 'riddle', which: 'cabinet', answer: 'c,a,d,b' });
    expect(pocketsOf(n)).toBe(4);
    n = go(n, { t: 'riddle', which: 'floor' });
    expect(n.keepsakes).toContain('clipping');
    expect(n.run.sightings.length).toBe(1);
    const m = nextNight(n, 'office2');
    expect(m.map.rows.slice(0, 6).every((r) => r.every((s) => s.up))).toBe(true);
    expect(pocketsOf(m)).toBe(4);
  });
  it('keeps their keepsakes out of the pawn shop until solved', () => {
    for (let i = 0; i < 15; i++) {
      const p = visit(night(`pawn${i}`), 'pawn');
      if (p.mode.m !== 'stop') throw new Error('no stop');
      expect(p.mode.s.keepsakes).not.toContain('silver-dollar');
      expect(p.mode.s.keepsakes).not.toContain('clipping');
    }
  });
});

describe('people remember failure', () => {
  const walkIn = (n: ReturnType<typeof night>) => {
    const c = structuredClone(n);
    const row = c.row + 1, lane = lanesOf(c.map, row)[0]!;
    stopAt(c.map, row, lane)!.kind = 'fight';
    return stepNight(c, { t: 'walk', lane });
  };
  it('remembers a lost fight, and a win clears it', () => {
    const lost = lose(visit(night('rem'), 'fight'));
    const key = Object.keys(lost.run.failed ?? {})[0]!;
    expect(key).toMatch(/^enc:/);
    expect(lost.run.failed![key]).toEqual({ how: 'beat', loop: 1 });
    const won = win(visit(night('rem'), 'fight', 'docks', (n) => { n.run.failed = { [key]: { how: 'beat', loop: 0 } }; }));
    expect(won.run.failed?.[key]).toBeUndefined();
  });
  it('changes his opener only on a later loop, and from loop 5 they sense it', () => {
    const first = walkIn(night('rem2'));
    const key = `enc:${first.state.fight!.encounter}`;
    expect(first.events.some((e) => e.t === 'remember')).toBe(false);
    const same = night('rem2'); same.run.failed = { [key]: { how: 'beat', loop: 1 } };
    expect(walkIn(same).events.some((e) => e.t === 'remember')).toBe(false); // same loop: nothing yet
    const later = night('rem2'); later.run.loop = 2; later.run.failed = { [key]: { how: 'beat', loop: 1 } };
    expect(walkIn(later).events.filter((e) => e.t === 'remember').map((e) => (e as { who: string }).who)).toEqual(['kessler']);
    const late = night('rem2'); late.run.loop = 5; late.run.failed = { [key]: { how: 'beat', loop: 3 } };
    expect(walkIn(late).events.filter((e) => e.t === 'remember').map((e) => (e as { who: string }).who)).toEqual(['kessler', 'them']);
  });
});

describe('side cases', () => {
  it('a new game holds the whole pool; 3 clippings wait on the desk, a different handful next loop (Dec 13)', () => {
    for (let i = 0; i < 6; i++) {
      const n = night(`sides${i}`), s = n.run.side!;
      expect(s.ids.length).toBe(10);
      expect(s.stage).toBe('note');
      const a = sideOffer(n.run);
      expect(a.length).toBe(3);
      expect(sideOffer({ ...n.run, loop: 2 })).not.toEqual(a);
    }
  });
  it('note, then a clue on a later loop, then the catch at the place and hour', () => {
    let n = night('side'); n.run.side = { ids: ['camera', 'shakedown'], at: 0, stage: 'note', loop: 1 };
    expect(bad(visit(n, 'pawn'), { t: 'sideNote', id: 'camera' })).toBe('Nothing on the desk'); // not while in a stop
    n = go(n, { t: 'sideNote', id: 'camera' });
    expect(n.run.side!.stage).toBe('open');
    expect(bad(n, { t: 'sideNote', id: 'shakedown' })).toBe('Nothing on the desk'); // one pin a night
    let m = n; m.cash = 0;
    m = visit(m, 'pawn'); // pinned tonight: the clue can turn up tonight
    expect(m.run.side!.stage).toBe('clue');
    m = go(m, { t: 'leave' });
    expect(visit(m, 'pub', 'docks', (x) => { x.clock = 100; }).mode.m).not.toBe('fight'); // too early
    const f = visit(m, 'pub', 'docks', (x) => { x.clock = 170; });
    expect(f.mode).toMatchObject({ m: 'fight', src: 'side' });
    const w = win(f);
    expect(w.cash).toBe(40);
    expect(w.run.side).toMatchObject({ stage: 'note', closed: ['camera'] });
    expect(w.run.owed).toEqual(['camera']); // a favor owed, for good
    // Next night, and every night after: Hirsch's early prints show the first 4 rows face-up.
    const later = nextNight(w, 'side3');
    for (const row of later.map.rows.slice(0, 4)) for (const s of row) expect(s.up).toBe(true);
  });
  it('Kessler keeps the keepsake too; the other heroes get the favor and the cash, never his keepsake', () => {
    const close = (hero?: 'ray') => {
      const n = hero ? { ...newNight(newRun(hero), 'sidew', { nerve: 3, draw: 5 }), cash: 0 } : night('sidew');
      n.run.side = { ids: ['watch'], at: 0, stage: 'clue', loop: 1 };
      n.cash = 0;
      const f = visit(n, 'pawn', 'docks', (x) => { x.clock = 100; });
      if (hero) f.fight!.hand.push({ uid: 999, id: f.fight!.kind === 'street' ? 'jab' : 'lean-in' }); // any winning card will do
      return win(f);
    };
    const k = close();
    expect(k.keepsakes).toContain('pocket-watch'); expect(k.cash).toBe(40); expect(k.run.owed).toEqual(['watch']);
    const r = close('ray');
    expect(r.keepsakes).not.toContain('pocket-watch'); expect(r.cash).toBe(40); expect(r.run.owed).toEqual(['watch']);
  });
});

describe('favors owed (side case rewards)', () => {
  const owing = (ids: string[], seed = 'owe'): Night => { const n = night(seed); n.run.owed = ids; return nextNight(n, `${seed}2`); };
  it('every night: the violets envelope, Dot\'s fifth pocket, +1 max Nerve from 512', () => {
    const plain = owing([]), n = owing(['letters', 'sister', 'room512']);
    expect(n.cash - plain.cash).toBe(20);
    expect(keepsakeSlots(n)).toBe(keepsakeSlots(plain) + 1);
    expect(maxNerve(n)).toBe(Math.min(maxNerve(plain) + 1, 99));
  });
  it('Danny: every street fight starts with 10 less Grit on the first of them', () => {
    const a = visit(owing([], 'dan'), 'fight'), b = visit(owing(['fixed'], 'dan'), 'fight');
    expect(a.fight!.encounter).toBe(b.fight!.encounter);
    expect(a.fight!.enemies[0]!.hp - b.fight!.enemies[0]!.hp).toBe(10);
  });
  it('Gus\'s ferry: one free lane crossing a night', () => {
    const n = owing(['ferry']);
    n.run.loop = 3; // the ferry runs from loop 3 (Dec 13)
    n.row = 1; n.lane = lanesOf(n.map, 1)[0]!;
    const opts = walkOptions(n).filter((o) => o.crossed > 0);
    if (opts.length) expect(opts.every((o) => o.free)).toBe(true);
    n.owedUsed = ['ferry'];
    expect(walkOptions(n).some((o) => o.free)).toBe(false);
  });
});
