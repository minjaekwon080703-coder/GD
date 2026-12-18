// The loop: what dawn takes and what it leaves, how each loop is harder, and the test panel.
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { FIGHT } from '../src/data/tuning';
import { NIGHT } from '../src/data/night';
import { maxNerve, newNight, newRun, nextNight, stepNight, walkOptions, type Night } from '../src/engine/night';
import { bad, go, night, SET, visit, win } from './night-helpers';

describe('dawn and the next loop', () => {
  it('Kessler keeps his keepsakes night to night (a traded-away lighter stays gone); the other heroes still start fresh', () => {
    const n = night('coat');
    n.keepsakes = ['old-badge', 'clipping', 'silver-dollar'];
    const next = nextNight(go(n, { t: 'dev', do: 'dawn' }), n.seed);
    expect(next.keepsakes).toEqual(['old-badge', 'clipping', 'silver-dollar']);
    expect(nextNight(go(next, { t: 'dev', do: 'dawn' }), n.seed).keepsakes).toEqual(['old-badge', 'clipping', 'silver-dollar']);
    const ray = newNight(newRun('ray'), 'coat-ray', SET);
    ray.keepsakes.push('whistle');
    expect(nextNight(go(ray, { t: 'dev', do: 'dawn' }), 'coat-ray').keepsakes).toEqual(['badge']);
  });

  it('takes cash, cards, items, Wounds, Heat and coffee; leaves memories, Nerve, sightings, Guilt and Kessler\'s keepsakes', () => {
    const n = night('loop');
    n.cash = 44; n.heat = 8; n.coffee = 2; n.items = ['bandage', 'coffee']; n.keepsakes = ['lighter', 'old-badge', 'pocket-watch'];
    n.deck.push({ uid: 90, id: 'wound' }, { uid: 91, id: 'hook', up: true });
    n.run.memories = ['not-so-small']; n.run.nerveBonus = 2; n.run.guilt = 5; n.run.seen = { studio: true, pub: false }; n.run.sightings = ['vivian@hotel'];
    const over = go(n, { t: 'dev', do: 'dawn' });
    expect(over.mode.m).toBe('over');
    const next = nextNight(over, over.seed);
    expect(next.run).toEqual({ loop: 2, nerveBonus: 2, memories: ['not-so-small'], seen: { studio: true, pub: false }, sightings: ['vivian@hotel'], guilt: 5, nobody: over.run.nobody, side: over.run.side, craneDied: true, clues: over.run.clues, coat: ['lighter', 'old-badge', 'pocket-watch'] });
    expect(over.run.nobody).toBeGreaterThanOrEqual(1); // tonight's killer stays the same from loop to loop
    expect(next.cash).toBe(NIGHT.startCash); expect(next.heat).toBe(1); /* loop 2: PATROLS OUT */ expect(next.coffee).toBe(0); expect(next.clock).toBe(0);
    expect(next.items).toEqual([]); expect(next.keepsakes).toEqual(['lighter', 'old-badge', 'pocket-watch']); // Dec 18: his keepsakes stay with him
    expect(next.deck.map((c) => c.id)).not.toContain('wound'); expect(next.deck.some((c) => c.up)).toBe(false); expect(next.deck.length).toBe(12);
    expect(next.row).toBe(0); expect(next.flashbackTaken).toBe(false);
    expect(maxNerve(next)).toBe(SET.nerve + 2);
  });

  it('opponents have 10% more Grit each loop', () => {
    const hp = (loop: number): number => {
      const n = night('same'); n.run.loop = loop;
      return visit(n, 'fight', 'docks', (c) => { c.clock = 0; }).fight!.enemies[0]!.maxHp;
    };
    const base = hp(1);
    for (const loop of [2, 3, 5]) expect(hp(loop)).toBeGreaterThanOrEqual(Math.floor(base * (1 + FIGHT.loopScale * (loop - 1))));
    expect(hp(5)).toBeGreaterThan(hp(3)); expect(hp(3)).toBeGreaterThan(base);
  });

  it('the Flashback Nerve is kept loop after loop and stops at 6', () => {
    let n = night('nerve');
    for (let loop = 1; loop <= 5; loop++) {
      n = visit(n, 'flashback');
      if (loop <= NIGHT.nerveBonusCap) n = go(n, { t: 'stop', do: 'relive' });
      else expect(bad(n, { t: 'stop', do: 'relive' })).toMatch(/nothing more/);
      n = nextNight(go(go(n, { t: 'leave' }), { t: 'dev', do: 'dawn' }), 'nerve');
    }
    expect(n.run.nerveBonus).toBe(NIGHT.nerveBonusCap); expect(maxNerve(n)).toBe(FIGHT.maxNerveCap);
    expect(n.run.guilt).toBe(NIGHT.nerveBonusCap);
  });

  it('memory cards are in the deck only when you question Moreau', () => {
    const n = night('mem'); n.run.memories = ['not-so-small'];
    const street = visit(n, 'fight').fight!;
    expect([...street.hand, ...street.draw].some((c) => CARDS[c.id]?.type === 'memory')).toBe(false);
    const m = go(visit(n, 'studio'), { t: 'stop', do: 'interrogate' }).fight!;
    expect([...m.hand, ...m.draw].some((c) => c.id === 'not-so-small')).toBe(true);
  });
});

describe('the test panel', () => {
  it('the same seed and the same run give the same night, move for move', () => {
    const play = (): Night => {
      let n = newNight(newRun(), '4242', SET);
      for (let i = 0; i < 4 && n.mode.m === 'map'; i++) {
        n = go(n, { t: 'walk', lane: walkOptions(n)[0]!.lane });
        if (n.mode.m === 'fight') n = win(n);
        if (n.mode.m === 'reward') n = go(n, { t: 'take', i: 0 });
        if (n.mode.m === 'stop') n = go(n, { t: 'leave' });
      }
      return n;
    };
    expect(play()).toEqual(play());
    expect(newNight(newRun(), '4243', SET).map).not.toEqual(newNight(newRun(), '4242', SET).map);
  });

  it('sets Nerve and cards drawn from the next fight on', () => {
    let n = go(night(), { t: 'dev', do: 'nerve', n: 4 });
    n = go(n, { t: 'dev', do: 'draw', n: 6 });
    const f = visit(n, 'fight').fight!;
    expect(f.maxNerve).toBe(4); expect(f.hand.length).toBe(6);
  });

  it('jumps the clock, adds cash, sets Heat, skips to dawn', () => {
    let n = go(night(), { t: 'dev', do: 'clock', n: 30 });
    expect(n.clock).toBe(30);
    n = go(n, { t: 'dev', do: 'cash', n: 10 }); expect(n.cash).toBe(10);
    n = go(n, { t: 'dev', do: 'heat', n: 7 }); expect(n.heat).toBe(7);
    n = go(n, { t: 'dev', do: 'dawn' }); expect(n.mode.m).toBe('over'); expect(n.clock).toBe(NIGHT.minutes);
    expect(bad(n, { t: 'dev', do: 'cash', n: 10 })).toMatch(/over/);
  });
});

// coffee was cut (Dec 13): no test for it in a fight any more

describe('one whole night, played by a script', () => {
  // A plain player: walks its own lane when it can, does the first useful thing at each stop,
  // plays the first card it can afford and ends the turn when nothing is left. Checked against a saved record.
  it('comes out the same as the saved record', () => {
    let n = newNight(newRun(), '1947', SET);
    const tryDo = (a: Parameters<typeof stepNight>[1]): boolean => { const s = stepNight(n, a); if (s.error) return false; n = s.state; return true; };
    for (let guard = 0; guard < 4000 && n.mode.m !== 'over'; guard++) {
      const m = n.mode;
      if (m.m === 'map') {
        const o = walkOptions(n);
        if (!o.length) { tryDo({ t: 'wait' }); continue; }
        tryDo({ t: 'walk', lane: (o.find((x) => !x.crossed) ?? o[0]!).lane });
      } else if (m.m === 'reward') tryDo({ t: 'take', i: 0 });
      else if (m.m === 'stop') {
        const first: Record<string, string> = { fight: 'fight', studio: 'interrogate', flashback: 'relive', booth: 'cool', doctor: 'heal', evidence: 'take' };
        const what = first[m.s.kind];
        // it questions whoever is in, and takes on the Choirboy if he is in the way
        if (m.s.who.some((id) => tryDo({ t: 'stop', do: 'question', id }))) continue;
        if (m.s.kind === 'jazz' && !n.choirboyDown && tryDo({ t: 'stop', do: 'choirboy' })) continue;
        if (!what || !tryDo({ t: 'stop', do: what, i: 0 })) tryDo({ t: 'leave' });
        else if (n.mode.m === 'stop') tryDo({ t: 'leave' });
      } else if (m.m === 'fight') {
        const f = n.fight!;
        if (f.outcome) { tryDo({ t: 'endFight' }); continue; }
        const target = f.enemies.find((e) => !e.gone)?.key;
        const played = f.hand.some((c) => tryDo({ t: 'fight', a: { t: 'play', uid: c.uid, ...(target === undefined ? {} : { target }) } }));
        if (!played) tryDo({ t: 'fight', a: { t: 'end' } });
      }
    }
    expect(n.mode.m).toBe('over');
    expect({
      clock: n.clock, row: n.row, heat: n.heat, cash: n.cash, run: n.run, stats: n.stats,
      deck: n.deck.map((c) => c.id + (c.up ? '+' : '')).sort(), keepsakes: n.keepsakes, items: n.items,
      path: n.path.map(([r, l]) => `${r} ${l}`), log: n.log.map((l) => `${l.clock} ${l.text}`),
    }).toMatchSnapshot();
  });
});

describe('Guilt tiers over the whole case', () => {
  it('low 0-14, middle 15-44, high 45-74, worst from 75', async () => {
    const { guiltTier } = await import('../src/engine/night');
    expect([0, 14, 15, 44, 45, 74, 75, 120].map(guiltTier)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
});
