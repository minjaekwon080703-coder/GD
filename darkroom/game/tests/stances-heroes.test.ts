// Each hero's own interrogation stances (the person picked "own names and own effects", Dec 12, 2026; data/stances.ts).
import { describe, expect, it } from 'vitest';
import { RAY_STARTING_DECK, rayId } from '../src/data/ray';
import { NORA_STARTING_DECK, noraId } from '../src/data/nora';
import { JOHN_STARTING_DECK } from '../src/data/john';
import { PRUITT_STARTING_DECK, pruittId } from '../src/data/pruitt';
import { factsHeld } from '../src/data/pruitt-night';
import { STANCES } from '../src/data/stances';
import { whyNot } from '../src/engine/fight';
import { act, begin, end, hand, hp, play, tweak } from './helpers';

const tough = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = 500; e.maxHp = 500; } });

describe('own stances per hero', () => {
  it('every hero has three named stances with two short lines each', () => {
    for (const h of Object.values(STANCES)) for (const s of Object.values(h)) { expect(s.name.length).toBeGreaterThan(2); expect(s.does.length).toBe(2); }
  });
  it('Ray: Badge out stops street sides; Press him adds 1 to a street side', () => {
    const R = rayId;
    const base = tough(hand(begin({ hero: 'ray', encounter: 'moreau', cards: [...RAY_STARTING_DECK], keepsakes: [] }), R('Notebook and pencil')));
    const out = act(base, { t: 'stance', s: 'stand' });
    expect(whyNot(out, out.hand[0]!, 's')).toBe('Badge out: no street sides');
    const plain = act(base, { t: 'play', uid: base.hand[0]!.uid, face: 's' });
    const pressed = act(act(base, { t: 'stance', s: 'lean' }), { t: 'play', uid: base.hand[0]!.uid, face: 's' });
    expect(hp(plain) - hp(pressed)).toBe(1);
  });
  it('Nora: Lean close puts 1 more Owed mark with an Entry', () => {
    const N = noraId;
    const base = tough(hand(begin({ hero: 'nora', encounter: 'moreau', cards: [...NORA_STARTING_DECK] }), N('Make a note')));
    const plain = play(base, N('Make a note'));
    const close = play(act(base, { t: 'stance', s: 'lean' }), N('Make a note'));
    expect((close.enemies[0]!.owed ?? 0) - (plain.enemies[0]!.owed ?? 0)).toBe(1);
  });
  it('John: Slump raises Drink 1 at the end of the turn, Straighten up lowers it', () => {
    const base = tough(begin({ hero: 'john', encounter: 'moreau', cards: [...JOHN_STARTING_DECK], drink: 3 }));
    expect(end(act(base, { t: 'stance', s: 'sit' })).drink).toBe((end(base).drink ?? 0) + 1);
    expect(end(act(base, { t: 'stance', s: 'stand' })).drink).toBe((end(base).drink ?? 0) - 1);
  });
  it('Pruitt: Approach adds 1 a step to a Question; Take a seat takes 2 off', () => {
    const P = pruittId;
    const run = (s?: 'lean' | 'sit'): number => {
      let f = hand(tough(begin({ hero: 'pruitt', encounter: 'moreau', cards: [...PRUITT_STARTING_DECK], holds: factsHeld('moreau') })), P('Where were you?'), P("Isn't it true"), P('Yes or no?'));
      if (s) f = act(f, { t: 'stance', s });
      f = play(play(play(f, P('Where were you?')), P("Isn't it true")), P('Yes or no?'));
      return 500 - hp(f);
    };
    expect(run('lean') - run()).toBe(1);
    expect(run() - run('sit')).toBe(2);
  });
});
