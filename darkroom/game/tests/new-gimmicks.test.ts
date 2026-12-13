// Weather at the window, matchbook sets and interrogation stances (Gameplay.md, December 10, 2026).
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { stepFight } from '../src/engine/fight';
import { matchSetDone, newNight, newRun, stepNight, walkOptions } from '../src/engine/night';
import { act, begin, hand, hp, play } from './helpers';
import { bad, go, night, SET, visit } from './night-helpers';

describe('weather', () => {
  it('loop 1 is always clear; later loops roll clear, rain or fog', () => {
    expect(night('w').weather).toBe('clear');
    const seen = new Set<string>();
    for (let i = 0; i < 30; i++) seen.add(newNight({ ...newRun(), loop: 2 }, `w${i}`, SET).weather);
    expect([...seen].sort()).toEqual(['clear', 'fog', 'rain']);
  });
  it('rain makes crossings longer; fog hides the places; clear shows one row further', () => {
    let n = night('wx'); n = go(n, { t: 'walk', lane: walkOptions(n)[0]!.lane });
    if (n.mode.m !== 'map') n = { ...n, mode: { m: 'map' } };
    const dry = walkOptions(n).find((o) => o.crossed === 1);
    const wet = walkOptions({ ...n, weather: 'rain' }).find((o) => o.crossed === 1);
    if (dry && wet) expect(wet.minutes - dry.minutes).toBe(5);
    const fog = newNight({ ...newRun(), loop: 2 }, 'fogtest', SET);
    const fogged = { ...fog, weather: 'fog' as const };
    expect(fogged.map.rows.slice(1).flat().length).toBeGreaterThan(0);
    for (let i = 0; i < 40; i++) {
      const f = newNight({ ...newRun(), loop: 3 }, `f${i}`, SET);
      if (f.weather === 'fog') { expect(f.map.rows.slice(1).flat().every((s) => !s.up)).toBe(true); break; }
    }
    const c = visit(night('clear'), 'diner');
    expect(c.map.rows[c.row + 1]!.every((s) => s.up)).toBe(true);
  });
});

describe('matchbooks', () => {
  it('one from each place, kept; a full set pays for good', () => {
    let n = visit(night('mb'), 'pub');
    expect(n.run.matchbooks).toEqual(['pub']);
    n = go(n, { t: 'leave' });
    n.run.matchbooks = ['pub', 'hotel', 'jazz'];
    expect(matchSetDone(n.run, 'bars')).toBe(true);
    const next = newNight({ ...n.run, loop: 2 }, 'mb2', SET);
    const plain = newNight({ ...n.run, matchbooks: [], loop: 2 }, 'mb2', SET);
    expect(next.cash - plain.cash).toBe(5);
  });
});

describe('stances', () => {
  const pressure = { id: Object.keys(CARDS).find((k) => CARDS[k]!.type === 'pressure' && !CARDS[k]!.dirty && !CARDS[k]!.kw?.sellOut && (CARDS[k]!.cost as number) <= 2)! };
  it('only in interrogations, once a turn; lean in hits harder with Pressure', () => {
    expect(stepFight(begin(), { t: 'stance', s: 'lean' }).error).toBe('Only across the table');
    const base = hand(begin({ encounter: 'moreau' }), pressure.id);
    const plain = play(base, pressure.id);
    const leaned = play(act(base, { t: 'stance', s: 'lean' }), pressure.id);
    expect(hp(plain) - hp(leaned)).toBe(2);
    const once = act(base, { t: 'stance', s: 'lean' });
    expect(stepFight(once, { t: 'stance', s: 'sit' }).error).toBe('Once a turn');
  });
  it('standing up: no Calm cards', () => {
    const calm = { id: Object.keys(CARDS).find((k) => CARDS[k]!.type === 'calm' && CARDS[k]!.side !== 'street')! };
    const f = act(hand(begin({ encounter: 'moreau' }), calm.id), { t: 'stance', s: 'stand' });
    expect(stepFight(f, { t: 'play', uid: f.hand[0]!.uid }).error).toBe('Stand up: no Calm cards');
  });
});

describe('the stray cat', () => {
  it('sits on one stop a night; followed once a loop, the third time it leads to the stash', () => {
    const n = night('cat');
    expect(n.map.rows.flat().filter((s) => s.cat).length).toBe(1);
    const onCat = (m: ReturnType<typeof night>) => visit(m, 'diner', 'docks', (x) => { for (const s of x.map.rows.flat()) s.cat = false; const row = x.map.rows[x.row]!; for (const s of row) s.cat = true; });
    let a = onCat(night('cat'));
    expect(a.run.cat).toEqual({ steps: 1, loop: 1 });
    a = go(a, { t: 'leave' });
    expect(onCat(a).run.cat!.steps).toBe(1); // once a loop
    const loop3 = { ...night('cat3'), run: { ...a.run, loop: 3, cat: { steps: 2, loop: 2 } } };
    const cash = loop3.cash;
    const got = onCat(loop3);
    expect(got.run.cat!.steps).toBe(3);
    expect(got.cash).toBe(cash + 30);
  });
});

describe('matchbook phone numbers', () => {
  it('a number from a collected matchbook opens a hidden side case; others ring out', () => {
    const n = night('ph');
    expect(n.run.side!.ids.some((id) => ['switchboard', 'room512'].includes(id))).toBe(false); // never picked at random
    expect(bad(n, { t: 'dial', number: '4417' })).toBe('Nobody picks up'); // no jazz club matchbook yet
    n.run.matchbooks = ['jazz'];
    expect(bad(n, { t: 'dial', number: '1234' })).toBe('Nobody picks up');
    const m = go(n, { t: 'dial', number: '4417' });
    const sr = m.run.side!;
    expect(sr.ids[sr.at]).toBe('switchboard'); // pinned at once (Dec 13)
    expect(sr.stage).toBe('open');
    expect(bad(m, { t: 'dial', number: '4417' })).toBe('The line is dead now');
    const done = night('ph2'); done.run.matchbooks = ['hotel']; done.run.side = { ids: ['camera'], at: 1, stage: 'done', loop: 1 };
    expect(go(done, { t: 'dial', number: '0512' }).run.side).toMatchObject({ at: 1, stage: 'open', ids: ['camera', 'room512'] });
  });
});

describe('the four planned pieces', () => {
  it('carries one unlocked keepsake from the office shelf, every night until put back', () => {
    const n = night('carry');
    expect(bad(n, { t: 'carry', id: 'old-badge' })).toBe('Not unlocked');
    n.run.unlocked = ['old-badge'];
    const m = go(n, { t: 'carry', id: 'old-badge' });
    expect(m.keepsakes).toEqual(['lighter', 'old-badge']);
    expect(newNight({ ...m.run, loop: 2 }, 'carry2', SET).keepsakes).toEqual(['lighter', 'old-badge']);
    expect(go(m, { t: 'carry', id: null }).keepsakes).toEqual(['lighter']);
    expect(bad(visit(m, 'diner'), { t: 'carry', id: 'old-badge' })).toBe('Only before you leave the office');
  });
  it('the phone booth rings: a hint, or with Heat a favor for hidden Guilt', () => {
    const a = visit(night('pb'), 'phone');
    expect(a.mode.m).toBe('map'); expect(a.call?.text).toBeTruthy();
    let favor = null;
    for (let i = 0; i < 30 && !favor; i++) { const v = visit(night(`pb${i}`), 'phone', 'docks', (x) => { x.heat = 5; }); if (v.call?.favor) favor = v; }
    expect(favor).not.toBeNull();
    const yes = go(favor!, { t: 'callAnswer', yes: true });
    expect(yes.heat).toBe(favor!.heat - 3); expect(yes.run.guilt).toBe(favor!.run.guilt + 2); expect(yes.call).toBeUndefined();
  });
  it('the first suspect asks about the lighter and the matchbook, once a game', () => {
    const n = visit(night('lt'), 'studio');
    const r = stepNight(n, { t: 'stop', do: 'interrogate' });
    expect(r.error).toBeUndefined();
    expect(r.events.some((e) => e.t === 'remember' && e.who === 'them' && e.text.includes('matches'))).toBe(true);
    expect(r.state.run.once?.askedLighter).toBe(true);
  });
  it('Lean on him left at the chapel: a line the first time, then his old self answers', () => {
    let n = visit(night('ch'), 'chapel');
    const lean = n.deck.find((c) => c.id === 'lean-on-him')!;
    n = go(n, { t: 'stop', do: 'remove', uid: lean.uid });
    expect(n.run.once?.leanLeft).toBe(true);
    expect(n.log.some((l) => l.text.includes('chapel rail'))).toBe(true);
  });
});

describe('the phone booth on a chokepoint', () => {
  it('every night has exactly one, on a one-street row, so no route skips it', () => {
    for (let i = 0; i < 10; i++) {
      const n = night(`pbc${i}`);
      const booths = n.map.rows.flat().filter((s) => s.kind === 'phone');
      expect(booths.length).toBe(1);
      expect(booths[0]!.lane).toBe('street');
      expect(n.map.chokes).toContain(booths[0]!.row);
    }
  });
});
