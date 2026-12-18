import { describe, expect, it } from 'vitest';
import { evidenceOptions, fightResult, whyNot } from '../src/engine/fight';
import { begin, end, hand, hp, inPile, play, shows, tweak } from './helpers';

const moreau = (o: Parameters<typeof begin>[0] = {}) => begin({ encounter: 'moreau', ...o });
const tell = (f: ReturnType<typeof begin>, lie: string) => end(shows(f, lie));

describe('lies', () => {
  it('a lie you don\'t cancel is told, and blocks the next damage however long that takes', () => {
    let f = tell(moreau(), 'small-lie');
    expect(f.enemies[0]!.told.map((l) => l.block)).toEqual([4]);
    f = shows(hand(f, 'lean-in'), 'fuss');
    f = play(f, 'lean-in');
    expect(hp(f)).toBe(52 - 2);
    expect(f.enemies[0]!.told.length).toBe(0);
  });

  it('told lies are used up oldest first', () => {
    let f = tell(tell(moreau(), 'fake-alibi'), 'small-lie');
    f = play(hand(f, 'lean-in'), 'lean-in');
    expect(f.enemies[0]!.told.map((l) => [l.id, l.block])).toEqual([['fake-alibi', 2], ['small-lie', 4]]);
    expect(hp(f)).toBe(52);
  });

  it('matching Evidence cancels the shown lie for the full bonus', () => {
    let f = shows(hand(moreau(), 'matchbook'), 'small-lie');
    f = play(f, 'matchbook');
    expect(hp(f)).toBe(52 - 12); // 4, +8
    f = end(f);
    expect(f.enemies[0]!.told.length).toBe(0);
    expect(f.caught).toEqual([{ lie: 'small-lie', honest: true, how: 'cancel' }]);
  });

  it('tearing down a told lie gives half the bonus', () => {
    let f = tell(moreau(), 'small-lie');
    f = shows(hand(f, 'old-photo'), 'fuss');
    expect(evidenceOptions(f, f.enemies[0]!, 'means')).toEqual({ cancel: false, tear: 0 });
    f = play(f, 'old-photo');
    expect(hp(f)).toBe(52 - (6 + 5)); // +10 halved, and the lie no longer blocks
    expect(f.caught[0]!.how).toBe('tear');
  });

  it('with a lie shown and one told, you choose: cancel or tear down', () => {
    let f = shows(hand(tell(moreau(), 'fake-alibi'), 'matchbook', 'matchbook'), 'small-lie');
    const torn = play(f, 'matchbook', { mode: 'tear' });
    expect(torn.enemies[0]!.told.length).toBe(0);
    expect(torn.enemies[0]!.cancelled).toBe(false);
    expect(hp(torn)).toBe(52 - 8);
    const cancelled = play(f, 'matchbook');
    expect(cancelled.enemies[0]!.cancelled).toBe(true);
    expect(cancelled.enemies[0]!.told.map((l) => l.block)).toEqual([0 + 8 - 8].filter((b) => b > 0)); // 12 damage used the alibi up
    f = cancelled;
    expect(hp(f)).toBe(52 - 4);
  });

  it('the wrong tag does nothing extra', () => {
    let f = shows(hand(moreau(), 'love-letter'), 'small-lie');
    f = play(f, 'love-letter');
    expect(hp(f)).toBe(46);
    expect(f.caught.length).toBe(0);
  });

  it('Moreau cracks after 3 caught lies, whatever his Composure', () => {
    let f = tell(tell(moreau({ maxNerve: 6 }), 'small-lie'), 'small-lie');
    f = shows(hand(f, 'proof-sheet', 'matchbook', 'matchbook'), 'fake-alibi');
    f = tweak(f, (g) => { for (const l of g.enemies[0]!.told) l.block = 99; });
    f = play(f, 'matchbook', { mode: 'tear' }); // tears down a told lie
    f = play(f, 'matchbook', { mode: 'tear' }); // and the other
    expect(f.outcome).toBeNull();
    f = play(f, 'proof-sheet'); // cancels the shown alibi: the third
    expect(f.outcome).toBe('won');
    expect(f.enemies[0]!.gone).toBe('beaten');
    expect(fightResult(f).honestLies.sort()).toEqual(['fake-alibi', 'small-lie']);
  });

  it('a dirty catch cancels the lie but makes no memory', () => {
    let f = shows(hand(moreau(), 'plant-evidence'), 'fake-alibi');
    f = play(f, 'plant-evidence');
    expect(f.caught).toEqual([{ lie: 'fake-alibi', honest: false, how: 'cancel' }]);
    expect(f.guilt).toBe(1);
    f = tweak(f, (g) => { g.outcome = 'walked'; });
    expect(fightResult(f).honestLies).toEqual([]);
  });

  it('Let him talk turns a move into a lie that Evidence can cancel, but it makes no memory', () => {
    let f = shows(hand(moreau(), 'let-him-talk', 'matchbook'), 'fuss');
    f = play(play(f, 'let-him-talk'), 'matchbook');
    expect(hp(f)).toBe(52 - 12);
    expect(f.caught).toEqual([{ lie: null, honest: true, how: 'cancel' }]);
    f = end(f);
    expect(f.minutesLost).toBe(0); // the Stall never happened
  });

  it('Polygraph and Airtight case widen what Evidence can catch', () => {
    let f = shows(hand(moreau({ maxNerve: 6 }), 'polygraph', 'airtight-case', 'love-letter'), 'lawyer');
    f = tweak(f, (g) => { g.nerve = 9; });
    f = play(f, 'polygraph');
    expect(evidenceOptions(f, f.enemies[0]!, 'means').cancel).toBe(true);
    expect(evidenceOptions(f, f.enemies[0]!, 'motive').cancel).toBe(false);
    f = play(f, 'airtight-case');
    expect(evidenceOptions(f, f.enemies[0]!, 'motive').cancel).toBe(true);
    f = end(play(f, 'love-letter'));
    expect(f.lawyerIn).toBeNull();
  });

  it('The whole story strips every told lie; Frame him halves what is left', () => {
    let f = tell(tell(moreau(), 'fake-alibi'), 'small-lie');
    f = tweak(hand(f, 'the-whole-story', 'frame-him', 'lean-in'), (g) => { g.nerve = 7; });
    f = play(f, 'the-whole-story');
    expect(f.enemies[0]!.told.length).toBe(0);
    expect(hp(f)).toBe(27);
    expect(f.caught.length).toBe(0);
    f = play(f, 'frame-him', { picks: [f.hand.find((c) => c.id === 'lean-in')!.uid] }); // Sell out: Lean in burns
    expect(hp(f)).toBe(14);
    expect(f.burned.some((c) => c.id === 'lean-in')).toBe(true);
    expect(f.guilt).toBe(2);
  });

  it('Read him shows the move after the shown one', () => {
    let f = hand(moreau(), 'read-him');
    f = play(f, 'read-him');
    expect(f.enemies[0]!.seen).toBe(2);
    expect(f.enemies[0]!.queue.length).toBe(2);
    const next = f.enemies[0]!.queue[1];
    f = end(f);
    expect(f.enemies[0]!.queue[0]).toBe(next);
    expect(moreau({ gossip: true }).enemies[0]!.queue.length).toBe(2);
  });
});

describe('Moreau', () => {
  it('Ask for a lawyer: he walks out in 5 turns unless you break him first', () => {
    let f = end(shows(moreau({ cards: Array(20).fill('jab') }), 'lawyer'));
    expect(f.lawyerIn).toBe(5);
    for (let i = 0; i < 4; i++) { f = end(shows(f, 'small-lie')); expect(f.outcome).toBeNull(); }
    f = end(shows(f, 'small-lie'));
    expect(f.outcome).toBe('walked');
    expect(fightResult(f).reward).toBe(false);
  });

  it('a knockout in an interrogation ends it without a win', () => {
    let f = shows(tweak(moreau(), (g) => { g.minutesLost = 56; }), 'fuss');
    f = end(f);
    expect(f.outcome).toBe('knockedOut');
  });

  it('warned: +25% Composure and a lie already told', () => {
    const f = moreau({ warned: true });
    expect(hp(f)).toBe(65);
    expect(f.enemies[0]!.told.map((l) => l.id)).toEqual(['small-lie']);
  });

  it('loop 5: he opens with his first lie already told', () => {
    expect(moreau({ loop: 5 }).enemies[0]!.told.map((l) => l.id)).toEqual(['small-lie']);
    expect(hp(moreau({ loop: 5 }))).toBe(73); // 52 x 1.4 = 72.8
  });

  it('loop 3: Burn the negatives makes Evidence cost 1 more next turn', () => {
    let f = end(shows(moreau({ loop: 3 }), 'burn-the-negatives'));
    expect(f.minutesLost).toBe(8);
    f = hand(f, 'matchbook', 'lean-in', 'proof-sheet');
    expect(f.hand.map((c) => whyNot(f, c))).toEqual([null, null, null]);
    f = play(f, 'matchbook');
    expect(f.nerve).toBe(1);
    expect(whyNot(f, f.hand[1]!)).toBe('Not enough Nerve'); // Proof sheet now costs 3
  });
});

describe('memory cards', () => {
  it('join only this fight, start in your hand, and are gone after', () => {
    const f = moreau({ memories: ['not-so-small', 'alibi-in-pieces'] });
    expect(inPile(f.hand, 'not-so-small') + inPile(f.hand, 'alibi-in-pieces')).toBe(2);
    expect(f.hand.length).toBe(5);
    const won = tweak(f, (g) => { g.outcome = 'won'; });
    expect(fightResult(won).newCards).toEqual([]);
  });

  it('wait in your hand until their lie shows up, then cancel it for 12 and Burn', () => {
    let f = shows(moreau({ memories: ['not-so-small'] }), 'fuss');
    const card = f.hand.find((c) => c.id === 'not-so-small')!;
    expect(whyNot(f, card)).toMatch(/not on the table/);
    f = shows(end(f), 'small-lie');
    expect(inPile(f.hand, 'not-so-small')).toBe(1); // Hold
    const before = hp(f);
    f = play(f, 'not-so-small');
    expect(before - hp(f)).toBe(12);
    expect(inPile(f.burned, 'not-so-small')).toBe(1);
    expect(f.caught[0]).toEqual({ lie: 'small-lie', honest: true, how: 'cancel' });
  });

  it('tear down their lie once told for half, and the clipping adds 4', () => {
    let f = tell(moreau({ memories: ['alibi-in-pieces'], memoryPlus: 4 }), 'fake-alibi');
    f = shows(f, 'fuss');
    f = play(f, 'alibi-in-pieces');
    expect(hp(f)).toBe(52 - (6 + 4));
    expect(f.enemies[0]!.told.length).toBe(0);
  });
});
