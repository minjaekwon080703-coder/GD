// The other suspects (Vivian, Whitcomb, the Deacon), the Choirboy, 3:15, and the extra draw.
import { describe, expect, it } from 'vitest';
import { FIGHT } from '../src/data/tuning';
import { NIGHT } from '../src/data/night';
import { CARDS } from '../src/data/cards';
import { tableTarget, whyNot } from '../src/engine/fight';
import { suspectAt, whoIsAt, type Night } from '../src/engine/night';
import type { CardInst, Fight } from '../src/engine/types';
import { bad, go, night, visit, win } from './night-helpers';

/** Put a card in the hand, ready to play. */
function hold(n: Night, id: string): CardInst {
  const f = n.fight!;
  const c: CardInst = { uid: f.nextUid++, id };
  f.hand.push(c);
  f.nerve = 3;
  return c;
}
const endTurn = (n: Night): Night => go(n, { t: 'fight', a: { t: 'end' } });
const shown = (f: Fight, i = 0): string => f.enemies[i]!.queue[0]!;
const question = (n: Night, id: string): Night => go(n, { t: 'stop', do: 'question', id });

describe('where the suspects are', () => {
  it('keeps the schedules from Gameplay.md', () => {
    const n = night();
    const at = (id: 'vivian' | 'whitcomb' | 'deacon', place: 'hotel' | 'courier' | 'jazz' | 'chapel', clock: number): boolean => suspectAt(n, id, place, clock) >= 0;
    expect(at('vivian', 'hotel', 0)).toBe(true); expect(at('vivian', 'hotel', 179)).toBe(true); expect(at('vivian', 'hotel', 180)).toBe(false);
    expect(at('vivian', 'chapel', 209)).toBe(false); expect(at('vivian', 'chapel', 210)).toBe(true); expect(at('vivian', 'chapel', 330)).toBe(false);
    expect(at('whitcomb', 'courier', 239)).toBe(true); expect(at('whitcomb', 'courier', 240)).toBe(false);
    expect(at('whitcomb', 'hotel', 270)).toBe(true); expect(at('whitcomb', 'hotel', 420)).toBe(false); // Dec 18: the hotel bar, not the crowded jazz club
    expect(at('deacon', 'jazz', 359)).toBe(true); expect(at('deacon', 'jazz', 360)).toBe(false);
    expect(at('deacon', 'chapel', 390)).toBe(true); expect(at('deacon', 'chapel', 479)).toBe(true);
    expect(whoIsAt(n, 'chapel', 300)).toEqual(['vivian']);
  });

  it('an empty hotel bar or Courier gets its own page that says who left; seeing someone is remembered', () => {
    const late = visit(night(), 'hotel', 'downtown', (c) => { c.clock = 200; });
    // its own page now: VIVIAN LEFT, and where she went (playtest Dec 13)
    expect(late.mode).toMatchObject({ m: 'stop', s: { gone: '[VIVIAN LEFT]', who: [] } }); expect(late.run.sightings).toEqual([]);
    expect(late.mode.m === 'stop' && late.mode.s.note).toMatch(/chapel from 1:30/i);
    const early = visit(night(), 'hotel', 'downtown');
    expect(early.mode.m).toBe('stop'); expect(early.run.sightings).toEqual(['vivian@hotel']);
    expect(visit(night(), 'courier', 'downtown', (c) => { c.clock = 250; }).mode).toMatchObject({ m: 'stop', s: { gone: '[WHITCOMB LEFT]' } });
  });
});

describe('Vivian Lark', () => {
  const start = (): Night => question(visit(night(), 'hotel', 'downtown'), 'vivian');

  it('Composure 60 (Dec 18), and her cycle: Silence, Hard look, He was a good man, Composes herself', () => {
    let n = start();
    const v = (): Fight['enemies'][number] => n.fight!.enemies[0]!;
    expect(v().hp).toBe(60); expect(n.fight!.kind).toBe('interrogation');
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) { seen.push(shown(n.fight!)); n.fight!.minutesLost = 0; n = endTurn(n); }
    expect(seen).toEqual(['silence', 'hard-look', 'good-man', 'composes']);
    expect([...n.fight!.hand, ...n.fight!.draw, ...n.fight!.discard].filter((c) => c.id === 'regret').length).toBe(1);
    expect(v().told.map((l) => l.block)).toEqual([12]);
  });

  it('Composes herself gives back 6 Composure, never past her full 50', () => {
    let n = start();
    n.fight!.enemies[0]!.hp = 30; n.fight!.enemies[0]!.queue = ['composes'];
    n = endTurn(n);
    expect(n.fight!.enemies[0]!.hp).toBe(36);
  });

  it('Dirty cards add double Guilt against her', () => {
    const n = start();
    const c = hold(n, 'lean-on-him');
    expect(go(n, { t: 'fight', a: { t: 'play', uid: c.uid } }).fight!.guilt).toBe(2);
  });

  it('a Regret costs 2 minutes each time you draw it, 3 from loop 5', () => {
    for (const [loop, cost] of [[1, FIGHT.regretMinutes], [5, FIGHT.regretMinutesLate]] as const) {
      const base = night(); base.run.loop = loop;
      const n = question(visit(base, 'hotel', 'downtown'), 'vivian');
      const f = n.fight!;
      f.enemies[0]!.queue = ['composes', 'composes']; f.minutesLost = 0;
      f.draw.unshift({ uid: f.nextUid++, id: 'regret' });
      expect(endTurn(n).fight!.minutesLost).toBe(cost);
    }
  });

  it('breaking her gives the Motive clue and a card; it is kept', () => {
    const n = win(start());
    expect(n.mode.m).toBe('reward'); expect(n.run.memories).toContain('why-i-did-it');
    expect(n.stats.suspects.vivian).toBe('broken'); expect(suspectAt(n, 'vivian', 'chapel', 250)).toBe(-1);
  });
});

describe('Lyle Whitcomb', () => {
  const start = (): Night => question(visit(night(), 'courier', 'downtown'), 'whitcomb');

  it('his lawyer is on the way from the start: he walks after 7 turns, 6 from loop 5', () => {
    expect(start().fight!.lawyerIn).toBe(7);
    const late = night(); late.run.loop = 5;
    expect(question(visit(late, 'courier', 'downtown'), 'whitcomb').fight!.lawyerIn).toBe(6);
    let n = start();
    for (let i = 0; i < 7 && !n.fight!.outcome; i++) { n.fight!.minutesLost = 0; n.fight!.enemies[0]!.queue = ['make-a-call', 'make-a-call']; n = endTurn(n); }
    expect(n.fight!.outcome).toBe('walked');
  });

  it('Hurry the lawyer brings him a turn sooner', () => {
    let n = start();
    n.fight!.enemies[0]!.queue = ['hurry-lawyer', 'make-a-call'];
    n = endTurn(n);
    expect(n.fight!.lawyerIn).toBe(5);
  });

  it('the envelope: a win with $20 and +2 Guilt, but no clue, no memory and no card', () => {
    let n = start();
    n.fight!.enemies[0]!.queue = ['the-envelope', 'make-a-call'];
    n = endTurn(n);
    const env = n.fight!.hand.find((c) => c.id === 'envelope')!;
    expect(env).toBeTruthy(); expect(env.fades).toBe(true);
    const cash = n.fight!.cash;
    n = go(n, { t: 'fight', a: { t: 'play', uid: env.uid } });
    expect(n.fight!.outcome).toBe('won'); expect(n.fight!.cash).toBe(cash + 20); expect(n.fight!.guilt).toBe(2);
    n = go(n, { t: 'endFight' });
    expect(n.mode.m).toBe('map'); expect(n.stats.suspects.whitcomb).toBe('paid off');
    expect(n.run.memories).toEqual([]); expect(n.run.guilt).toBe(2);
    expect(n.deck.some((c) => c.id === 'envelope')).toBe(false);
  });

  it('a failed interrogation: +3 Heat, he is warned and moves on, and word spreads to the others', () => {
    let n = start();
    for (let i = 0; i < 8 && !n.fight!.outcome; i++) { n.fight!.minutesLost = 0; n.fight!.enemies[0]!.queue = ['make-a-call', 'make-a-call']; n = endTurn(n); }
    n = go(n, { t: 'endFight' });
    expect(n.heat).toBe(NIGHT.heatFailedInterrogation); expect(n.suspects.whitcomb.warned).toBe(true);
    expect(suspectAt(n, 'whitcomb', 'courier', 100)).toBe(-1); expect(suspectAt(n, 'whitcomb', 'hotel', 300)).toBe(1);
    // Vivian has heard: +10% Composure
    const v = question(visit(n, 'hotel', 'downtown', (c) => { c.clock = 60; c.heat = 0; c.slots = {}; }), 'vivian'); // Heat 0: no ambush on the way
    expect(v.fight!.enemies[0]!.hp).toBe(66); // 60 x 1.1
    // and he himself is +25% with a lie already told
    const w = question(visit(n, 'hotel', 'downtown', (c) => { c.clock = 300; c.heat = 0; c.slots = {}; }), 'whitcomb');
    expect(w.fight!.enemies[0]!.hp).toBe(75); // 60 x 1.25 expect(w.fight!.enemies[0]!.told.length).toBe(1);
  });
});

describe('the Deacon', () => {
  const atChapel = (): Night => question(visit(night(), 'chapel', 'hills', (c) => { c.clock = 400; }), 'deacon');

  it('sits with two bodyguards: street cards hit the guards, interrogation cards hit him', () => {
    const n = atChapel(), f = n.fight!;
    expect(f.enemies.map((e) => [e.def, e.hp])).toEqual([['deacon', 88], ['bodyguard', 30], ['bodyguard', 30]]);
    expect(f.table).toBe(true);
    const jab = hold(n, 'jab'), lean = hold(n, 'lean-in');
    expect(whyNot(f, jab)).toBeNull();
    expect(tableTarget(f, jab, f.enemies[0])!.def).toBe('bodyguard');
    expect(tableTarget(f, lean, f.enemies[1])!.def).toBe('deacon');
    const after = go(n, { t: 'fight', a: { t: 'play', uid: jab.uid, target: f.enemies[0]!.key } }).fight!;
    expect(after.enemies[0]!.hp).toBe(88); expect(after.enemies[1]!.hp).toBe(24);
    const after2 = go(n, { t: 'fight', a: { t: 'play', uid: lean.uid } }).fight!;
    expect(after2.enemies[0]!.hp).toBeLessThan(88); expect(after2.enemies[1]!.hp).toBe(30);
  });

  it('a Sermon blocks 10, plus 5 for each bodyguard standing; its clue goes Motive, Means, Opportunity', () => {
    let n = atChapel();
    expect(shown(n.fight!)).toBe('sermon-motive');
    n.fight!.enemies[1]!.queue = ['grab', 'grab']; n.fight!.enemies[2]!.queue = ['grab', 'grab'];
    n = endTurn(n);
    expect(n.fight!.enemies[0]!.told.map((l) => [l.tag, l.block])).toEqual([['motive', 20]]);
    const one = atChapel();
    one.fight!.enemies[2]!.gone = 'beaten'; one.fight!.enemies[1]!.queue = ['grab', 'grab'];
    expect(endTurn(one).fight!.enemies[0]!.told[0]!.block).toBe(15);
    const d = atChapel().fight!.enemies[0]!;
    expect(d.cycle!.filter((id) => id.startsWith('sermon'))).toEqual(['sermon-motive', 'sermon-means', 'sermon-opportunity']);
  });

  it('Nod to the boys: every bodyguard standing hits for 6', () => {
    const n = atChapel(), f = n.fight!;
    f.enemies[0]!.queue = ['nod', 'pour']; f.enemies[1]!.queue = ['grab', 'grab']; f.enemies[2]!.queue = ['grab', 'grab'];
    expect(endTurn(n).fight!.minutesLost).toBe(12);
  });

  it('when he breaks his bodyguards fold, and you keep the Negative', () => {
    const n = atChapel(), f = n.fight!;
    f.enemies[0]!.hp = 1;
    const lean = hold(n, 'lean-in');
    let after = go(n, { t: 'fight', a: { t: 'play', uid: lean.uid } });
    expect(after.fight!.outcome).toBe('won');
    after = go(after, { t: 'endFight' });
    if (after.mode.m === 'scene') after = go(after, { t: 'scene', pick: 'keep' }); // after 3:15 with Crane dead: keep it or burn it
    expect(after.run.memories).toContain('the-negative'); expect(after.stats.suspects.deacon).toBe('broken'); expect(after.mode.m).toBe('reward');
  });

  it('the Choirboy pays a silver print the first time each run, a photo card after (Dec 18)', () => {
    const paper = (n: Night): string | undefined => (n.mode.m === 'reward' ? CARDS[n.mode.cards[0]!.id]!.paper : undefined);
    const first = win(go(visit(night(), 'jazz', 'downtown'), { t: 'stop', do: 'choirboy' }));
    expect(paper(first)).toBe('silver'); expect(first.run.silverPaid).toEqual(['choirboy']);
    const club = visit(night(), 'jazz', 'downtown');
    club.run.silverPaid = ['choirboy'];
    const again = win(go(club, { t: 'stop', do: 'choirboy' }));
    expect(paper(again)).toBe('photo'); expect(again.mode.m === 'reward' && again.mode.why).toMatch(/photo card/);
  });

  it('at the jazz club he is behind the Choirboy', () => {
    const club = visit(night(), 'jazz', 'downtown');
    expect(club.mode.m).toBe('stop');
    expect(bad(club, { t: 'stop', do: 'question', id: 'deacon' })).toMatch(/Choirboy/);
    let n = go(club, { t: 'stop', do: 'choirboy' });
    expect(n.fight!.enemies[0]!.hp).toBe(100); expect(n.fight!.kind).toBe('street');
    const cash = n.cash;
    n = win(n);
    expect(n.choirboyDown).toBe(true); expect(n.cash).toBe(cash + NIGHT.miniBossCash); expect(n.keepsakes).toContain('hymnal');
    expect(n.mode.m === 'reward' && n.mode.cards.length).toBe(1);
    n = go(n, { t: 'take', i: 0 });
    // still standing in the club: the back room is open now (Dec 13, 2026)
    expect(n.mode.m === 'stop' && n.mode.s.kind).toBe('jazz');
    expect(question(n, 'deacon').fight!.table).toBe(true);
    // back at the club later the same night, the door is open
    const back = visit(go(n, { t: 'leave' }), 'jazz', 'downtown');
    expect(question(back, 'deacon').fight!.table).toBe(true);
    expect(bad(back, { t: 'stop', do: 'choirboy' })).toMatch(/already/);
  });
});

describe('the Choirboy', () => {
  const start = (): Night => go(visit(night(), 'jazz', 'downtown'), { t: 'stop', do: 'choirboy' });

  it('cycles Jab, Counter, Hook, Verse; each verse adds 2 minutes to his punches', () => {
    let n = start();
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) { seen.push(shown(n.fight!)); n.fight!.minutesLost = 0; n = endTurn(n); }
    expect(seen).toEqual(['jab', 'counter', 'hook', 'verse', 'jab']);
    expect(n.fight!.enemies[0]!.verse).toBe(2);
    expect(n.fight!.minutesLost).toBe(16); // the Jab after one verse: (6 + 2) twice
  });

  it('Counter costs 5 minutes for every clean Strike, and lets Dirty cards past', () => {
    const n = start(), f = n.fight!;
    f.enemies[0]!.queue = ['counter', 'hook'];
    const jab = hold(n, 'jab'), dirty = hold(n, 'cheap-shot'), calm = hold(n, 'keep-cool');
    expect(go(n, { t: 'fight', a: { t: 'play', uid: jab.uid } }).fight!.minutesLost).toBe(5);
    expect(go(n, { t: 'fight', a: { t: 'play', uid: dirty.uid } }).fight!.minutesLost).toBe(0);
    expect(go(n, { t: 'fight', a: { t: 'play', uid: calm.uid } }).fight!.minutesLost).toBe(0);
  });
});

describe('3:15 and the extra draw', () => {
  it('3:15 passes once, wherever you are, and is written down', () => {
    let n = go(night(), { t: 'dev', do: 'clock', n: 300 });
    expect(n.crane).toBe(false);
    n = go(n, { t: 'dev', do: 'clock', n: 30 });
    expect(n.crane).toBe(true);
    expect(n.log.filter((l) => l.text.startsWith('3:15')).length).toBe(1);
    n = go(n, { t: 'dev', do: 'clock', n: 30 });
    expect(n.log.filter((l) => l.text.startsWith('3:15')).length).toBe(1);
  });

  it('once a turn you can pay 1 Nerve to draw one more card', () => {
    const n = visit(night(), 'fight'), f = n.fight!;
    const hand = f.hand.length, nerve = f.nerve;
    const after = go(n, { t: 'fight', a: { t: 'dig' } });
    expect(after.fight!.hand.length).toBe(hand + 1); expect(after.fight!.nerve).toBe(nerve - FIGHT.digNerve);
    expect(bad(after, { t: 'fight', a: { t: 'dig' } })).toMatch(/already/);
    const next = endTurn(after);
    if (!next.fight!.outcome) expect(bad(next, { t: 'fight', a: { t: 'dig' } })).toBe('');
  });
});
