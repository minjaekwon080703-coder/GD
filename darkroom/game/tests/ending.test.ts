// The ending path: Coyle and Crane, Shaw, the accusation, the precinct, his old self, the nine endings.
import { describe, expect, it } from 'vitest';
import { NIGHT } from '../src/data/night';
import { begin, end, hand, hp, play, shows } from './helpers';
import { GUARDS, dirtyMoves, mostPlayed, nextNight, shawMove, type Night } from '../src/engine/night';
import { bad, go, night, visit, win, lose } from './night-helpers';

const clues = ['why-i-did-it', 'how-i-did-it', 'when-i-did-it'];
const at = (n: Night, clock: number): Night => ({ ...structuredClone(n), clock });
/** Walk onto the waterfront before 3:15 and beat Coyle. */
const beatCoyle = (n: Night): Night => win(go(visit(at(n, 200), 'waterfront'), { t: 'stop', do: 'coyle' }));
const accused = (n: Night): Night => { const c = structuredClone(n); c.run.memories.push(...clues); c.run.accused = 'him'; return c; };

describe('Iron Mike Coyle', () => {
  it('Coyle and a dockhand; another every 3 turns, never more than 2 (Dec 18); beating Coyle ends it', () => {
    let f = begin({ encounter: 'coyle', cards: Array(30).fill('keep-cool') });
    expect(f.enemies.map((e) => e.def)).toEqual(['coyle', 'dockhand']);
    expect(hp(f)).toBe(96);
    for (let t = 0; t < 8 && !f.outcome; t++) { f.minutesLost = 0; f = end(f); }
    expect(f.enemies.filter((e) => e.def === 'dockhand' && !e.gone).length).toBe(2);
    f.enemies[0]!.hp = 1;
    f = play(hand(f, 'jab'), 'jab', { target: 0 });
    expect(f.outcome).toBe('won');
    expect(f.enemies.slice(1).every((e) => e.gone === 'fled')).toBe(true);
  });

  it('Rally: every dockhand hits 2 harder that turn', () => {
    const f = end(hand(shows(begin({ encounter: 'coyle', cards: Array(20).fill('jab') }), 'rally'), 'jab'));
    const lost = f.minutesLost;
    expect(lost).toBe(1 * (4 + 2));
  });
});

describe('saving Crane', () => {
  it('beating Coyle before 3:15 puts Crane in front of you: carry it in, and 3:15 passes with him alive', () => {
    let n = beatCoyle(night());
    expect(n.mode).toEqual({ m: 'scene', k: 'crane' });
    expect(n.keepsakes).toContain('cargo-hook');
    n = go(n, { t: 'scene', pick: 'carry' });
    expect(n.craneSaved).toBe(true);
    expect(n.mode.m).toBe('reward');
    n = go(n, { t: 'take', i: 0 });
    n = go(n, { t: 'dev', do: 'clock', n: NIGHT.crane - n.clock });
    expect(n.crane).toBe(true);
    expect(n.log.some((l) => /still breathing/.test(l.text))).toBe(true);
    // no murder, so nobody on the pier
    const w = visit(n, 'waterfront');
    expect(w.mode.m === 'stop' && w.mode.s.gone).toBe('[CRANE IS SAFE]');
  });

  it('sit on it is Half truth; shut him up is Silenced (and Guilt)', () => {
    const n = beatCoyle(night());
    expect(go(n, { t: 'scene', pick: 'sit' }).ending).toBe('half-truth');
    const s = go(n, { t: 'scene', pick: 'shut' });
    expect(s.ending).toBe('silenced');
    expect(s.run.guilt).toBe(n.run.guilt + NIGHT.craneScene);
    expect(s.mode.m).toBe('over');
  });

  it('after 3:15 there is no Coyle to fight', () => {
    const n = visit(at(night(), 330), 'waterfront'); // the nobody is on the pier now
    expect(bad(n, { t: 'stop', do: 'coyle' })).toMatch(/late/);
  });
});

describe('Mickey Shaw', () => {
  it('stage 1: catching the nobody opens stage 2; Shaw walks up to take him in, no fight (round 3)', () => {
    let n = go(visit(at(night(), 300), 'waterfront'), { t: 'stop', do: 'wait' });
    n = win(go(n, { t: 'stop', do: 'question', id: 'nobody' }));
    expect(n.mode.m).toBe('reward');
    expect(n.run.stage2).toBe(true);
    n = go(n, { t: 'take', i: 0 });
    expect(n.mode).toEqual({ m: 'scene', k: 'shaw', at: 'scene' });
    expect(bad(n, { t: 'scene', pick: 'fight' })).toBeTruthy();
    n = go(n, { t: 'scene', pick: 'go' });
    expect(n.mode.m).toBe('map');
    expect(n.fight).toBeNull();
    // his fight is on the precinct steps, at full Grit the first time
    const steps = go(visit(at(accused(night()), 330), 'precinct'), { t: 'scene', pick: 'fight' });
    expect(steps.fight!.enemies[0]!.def).toBe('shaw');
    expect(steps.fight!.enemies[0]!.hp).toBe(115);
  });

  it('comes back +15 Grit each time, with your most-played cards as his moves', () => {
    const n = night();
    n.run.shawFights = 2;
    n.run.shawMoves = ['jab', 'keep-cool'];
    let s = go(visit(at(accused(n), 330), 'precinct'), { t: 'scene', pick: 'fight' });
    const shaw = s.fight!.enemies[0]!;
    expect(shaw.hp).toBe(115 + 30);
    expect(shaw.cycle).toEqual(['stick', 'grapple', 'charge', 'mem-0', 'stick', 'grapple', 'charge', 'mem-1']);
    expect(shaw.moves.find((m) => m.id === 'mem-0')!.fx[0]).toMatchObject({ k: 'hit' });
    expect(shaw.moves.find((m) => m.id === 'mem-1')!.fx[0]).toMatchObject({ k: 'guard' });
    s = lose(s);
    expect(s.shawHeld).toBe(true);
    expect(visit(s, 'precinct').mode.m).toBe('map'); // he holds the door till dawn
  });

  it('a remembered Calm blocks while shown; a Dirty card comes back with a Wound', () => {
    let f = begin({ encounter: 'shaw', cards: Array(20).fill('jab'), extra: { moves: [shawMove('keep-cool', 0)], every: 0 } });
    f = shows(f, 'mem-0');
    const before = hp(f);
    f = play(hand(f, 'jab', 'jab'), 'jab');
    expect(hp(f)).toBe(before); // the first jab is blocked
    expect(shawMove('lean-on-him', 1).fx.some((x) => x.k === 'wound' || (x.k === 'hit' && x.wound))).toBe(true);
  });

  it('at dawn he remembers your most-played card', () => {
    const n = night();
    n.played = { jab: 5, 'keep-cool': 2, wound: 9 };
    expect(mostPlayed(n)).toBe('jab');
    n.mode = { m: 'over' };
    expect(nextNight(n, 'x').run.shawMoves).toEqual(['jab']);
  });
});

describe('the accusation and the precinct', () => {
  it('needs all three clues; the wrong photo is a warning: the killer changes', () => {
    const n = night();
    expect(bad(n, { t: 'accuse', who: 'him' })).toMatch(/three clues/);
    n.run.memories.push(...clues, 'nobody-home');
    const w = go(n, { t: 'accuse', who: 'shaw' });
    expect(w.run.accused).toBeUndefined();
    expect(w.run.nobody).not.toBe(n.run.nobody);
    expect(w.run.memories).not.toContain('nobody-home');
    expect(go(n, { t: 'accuse', who: 'him' }).run.accused).toBe('him');
  });

  it('after a warning a new random tough stands over the nobody; beat him and the questioning starts', () => {
    const n = night();
    n.run.memories.push(...clues);
    const w = go(n, { t: 'accuse', who: 'vivian' });
    expect(GUARDS).toContain(w.run.guard);
    let s = visit(at(w, 320), 'waterfront');
    s = go(s, { t: 'stop', do: 'question', id: 'nobody' });
    expect(s.fight!.encounter).toBe(w.run.guard);
    s = win(s);
    expect(s.guardDown).toBe(true);
    expect(s.fight!.encounter).toBe(`nobody-${w.run.nobody}`);
  });

  it('the precinct opens only after 3:15 and after the accusation', () => {
    expect(visit(at(night(), 330), 'precinct').mode.m).toBe('map');
    expect(visit(at(accused(night()), 200), 'precinct').mode.m).toBe('map');
    expect(visit(at(accused(night()), 330), 'precinct').mode).toEqual({ m: 'scene', k: 'shaw', at: 'steps' });
  });

  it('past Shaw, inside, and his old self: Denial, then Anger, then the Confess card', () => {
    let n = go(visit(at(accused(night()), 330), 'precinct'), { t: 'scene', pick: 'fight' });
    n = win(n);
    n = go(n, { t: 'take', i: 0 });
    expect(n.mode.m === 'stop' && n.mode.s.kind).toBe('precinct');
    n.played = { 'lean-on-him': 2 };
    n = go(n, { t: 'stop', do: 'turnin' });
    expect(n.fight!.enemies[0]!.def).toBe('old-self-denial');
    expect([...n.fight!.draw, ...n.fight!.hand].filter((c) => clues.includes(c.id)).length).toBe(3);
    n = win(n);
    expect(n.fight!.enemies[0]!.def).toBe('old-self-anger');
    expect(n.fight!.enemies[0]!.moves.filter((m) => m.id.startsWith('dirty-')).length).toBe(2);
    n = win(n);
    expect(n.mode).toEqual({ m: 'scene', k: 'confess' });
    expect(go(n, { t: 'scene', pick: 'confess' }).ending).toBe('too-late');
    expect(go(n, { t: 'scene', pick: 'walk' }).ending).toBe('silent-dawn');
    const saved = { ...structuredClone(n), craneSaved: true };
    expect(go(saved, { t: 'scene', pick: 'confess' }).ending).toBe('confession');
    expect(go(saved, { t: 'scene', pick: 'walk' }).ending).toBe('half-truth');
  });

  it('losing to his old self is Erased', () => {
    const n = { ...accused(at(night(), 330)), shawDown: true };
    const s = lose(go(visit(n, 'precinct'), { t: 'stop', do: 'turnin' }));
    expect(s.ending).toBe('erased');
  });
});

describe('the clue memories in the final fight', () => {
  it('each one cancels a denial with its tag; all three in one turn is the Accusation', () => {
    let f = begin({ encounter: 'old-self-denial', cards: Array(20).fill('lean-in'), memories: clues });
    f = shows(f, 'deny-1'); // a Motive denial
    f = hand(f, 'why-i-did-it', 'how-i-did-it', 'when-i-did-it');
    const start = hp(f);
    f = play(f, 'why-i-did-it');
    expect(f.enemies[0]!.cancelled).toBe(true);
    f = play(play(f, 'how-i-did-it'), 'when-i-did-it');
    expect(start - hp(f)).toBeGreaterThanOrEqual(15 + 7 + 7 + 40 - 10); // the told opening denial soaks up to 10
  });
});

describe('the other endings', () => {
  it('the final call at 5:00 once Crane is dead and the accusation made: hanging up is Silent dawn', () => {
    let n = accused(night());
    n = go(n, { t: 'dev', do: 'clock', n: NIGHT.finalCallAt });
    expect(n.mode).toEqual({ m: 'scene', k: 'call' });
    const hung = go(n, { t: 'scene', pick: 'hang' });
    expect(hung.ending).toBe('silent-dawn');
    expect(hung.endHow).toBe('hang'); // the ending's first panel says how it came
    const stay = go(n, { t: 'scene', pick: 'stay' });
    expect(stay.mode.m).toBe('map');
    expect(go(stay, { t: 'dev', do: 'clock', n: 10 }).mode.m).toBe('map'); // once a night
  });

  it('breaking the Deacon after 3:15 with Crane dead: keep it, burn it, or at the worst Guilt take the chair', () => {
    const n = at(night(), 395); // 4:35, at the chapel
    n.crane = true;
    let s = visit(n, 'chapel', 'hills');
    s = win(go(s, { t: 'stop', do: 'question', id: 'deacon' }));
    expect(s.mode).toEqual({ m: 'scene', k: 'negative' });
    expect(go(s, { t: 'scene', pick: 'burn' }).ending).toBe('burned');
    expect(bad(s, { t: 'scene', pick: 'chair' })).toBeTruthy();
    const worst = structuredClone(s); worst.run.guilt = NIGHT.worstGuilt;
    expect(go(worst, { t: 'scene', pick: 'chair' }).ending).toBe('new-fixer');
    expect(go(s, { t: 'scene', pick: 'keep' }).run.memories).toContain('the-negative');
  });

  it('the seventh night ending with nothing settled: Too many loops, or Erased at the worst Guilt', () => {
    const n = night();
    n.run.loop = NIGHT.loopLimit;
    expect(go(n, { t: 'dev', do: 'dawn' }).ending).toBe('too-many-loops');
    n.run.guilt = NIGHT.worstGuilt;
    expect(go(n, { t: 'dev', do: 'dawn' }).ending).toBe('erased');
    n.run.loop = NIGHT.loopLimit - 1;
    expect(go(n, { t: 'dev', do: 'dawn' }).ending).toBeUndefined();
  });

  it('his old self takes every Dirty card played tonight', () => {
    const n = night();
    n.played = { 'lean-on-him': 3, jab: 4 };
    expect(dirtyMoves(n).length).toBe(3);
  });
});

describe('the test panel', () => {
  it('jumps the case ahead: three clues, the accusation, Shaw beaten, Guilt', () => {
    let n = go(night(), { t: 'dev', do: 'accused' });
    expect(n.run.accused).toBe('him');
    expect(clues.every((c) => n.run.memories.includes(c))).toBe(true);
    n = go(go(n, { t: 'dev', do: 'stage2' }), { t: 'dev', do: 'guilt', n: 75 });
    expect(n.run.stage2).toBe(true);
    expect(n.run.guilt).toBe(75);
  });
});
