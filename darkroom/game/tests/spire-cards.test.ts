// The Slay the Spire style cards (Dec 22, 2026).
import { describe, expect, it } from 'vitest';
import { CARDS, RETIRED, REWARD_POOL } from '../src/data/cards';
import { whyNot } from '../src/engine/fight';
import { cardView } from '../src/ui/card';
import { begin, end, hand, hp, inPile, play, shows, tweak } from './helpers';

const start = (...ids: string[]) => shows(hand(begin({ maxNerve: 6 }), ...ids), 'grab');
const dealt = (f: ReturnType<typeof begin>, id: string) => { const g = play(f, id); return [hp(f) - hp(g), g] as const; };

describe('Slay the Spire style cards', () => {
  it('Bad temper copies itself into the discard pile, for this fight only', () => {
    let f = start('bad-temper'), n = 0;
    f = tweak(f, (x) => { x.discard = []; x.enemies[0]!.hp = x.enemies[0]!.maxHp = 999; });
    [n, f] = dealt(f, 'bad-temper');
    expect(n).toBe(5);
    expect(inPile(f.discard, 'bad-temper')).toBe(2);
    expect(f.discard.filter((c) => c.id === 'bad-temper' && c.temp).length).toBe(1);
  });

  it('Sore spot grows one copy; Needle him grows every copy, and the card says so', () => {
    let f = tweak(start('sore-spot', 'sore-spot'), (x) => { x.enemies[0]!.hp = x.enemies[0]!.maxHp = 999; }), n = 0;
    const c = f.hand[0]!;
    [n, f] = dealt(f, 'sore-spot'); expect(n).toBe(6);
    [n, f] = dealt(f, 'sore-spot'); expect(n).toBe(6); // the other copy
    f = tweak(f, (x) => { x.hand.push(x.discard.splice(x.discard.findIndex((d) => d.uid === c.uid), 1)[0]!); });
    expect(cardView(f.hand.find((d) => d.uid === c.uid)!, f).textHtml).toContain('Now +4');
    [n, f] = dealt(f, 'sore-spot'); expect(n).toBe(10);

    let t = shows(hand(begin({ encounter: 'moreau' }), 'needle-him', 'needle-him', 'needle-him'), 'fuss');
    t = tweak(t, (x) => { x.enemies[0]!.told = []; });
    [n, t] = dealt(t, 'needle-him'); expect(n).toBe(3);
    [n, t] = dealt(t, 'needle-him'); expect(n).toBe(5);
    [n, t] = dealt(t, 'needle-him'); expect(n).toBe(7);
  });

  it('Every punch I know counts the Strikes in all three piles; Full house counts pairs in hand', () => {
    let f = tweak(start('every-punch-i-know', 'jab', 'jab', 'keep-cool'), (x) => { x.draw = [{ uid: 901, id: 'hook' }]; x.discard = [{ uid: 902, id: 'jab' }, { uid: 903, id: 'brace' }]; });
    expect(dealt(f, 'every-punch-i-know')[0]).toBe(5 + 4);
    f = start('full-house', 'jab', 'jab', 'keep-cool');
    expect(dealt(f, 'full-house')[0]).toBe(3 + 8);
  });

  it('Shards Burn, and Ashtray and Burn after reading answer each one', () => {
    let f = start('ashtray', 'burn-after-reading', 'smash-the-glass');
    f = play(play(play(f, 'ashtray'), 'burn-after-reading'), 'smash-the-glass');
    expect(inPile(f.hand, 'shard')).toBe(2);
    const size = f.hand.length;
    f = play(f, 'shard');
    expect(f.calm).toBe(3);
    expect(f.hand.length).toBe(size); // one out, one drawn
    expect(inPile(f.burned, 'shard')).toBe(1);
  });

  it('Burn the file burns the rest of the hand and hits once for each', () => {
    const f = tweak(start('burn-the-file', 'jab', 'wound', 'brace'), (x) => { x.enemies[0]!.hp = x.enemies[0]!.maxHp = 999; });
    const [n, g] = dealt(f, 'burn-the-file');
    expect(n).toBe(18);
    expect(g.hand.length).toBe(0);
    expect(g.burned.length).toBe(4);
  });

  it('Cracking: Slow leak puts it on, Twist the knife doubles it, Raw nerve sets it off and keeps it', () => {
    let f = play(play(start('slow-leak', 'twist-the-knife'), 'slow-leak'), 'twist-the-knife');
    expect(f.enemies[0]!.cracking).toBe(8);
    let t = tweak(shows(hand(begin({ encounter: 'moreau' }), 'raw-nerve'), 'fuss'), (x) => { x.enemies[0]!.told = [{ id: 'small-lie', name: 'Small lie', tag: 'means', block: 20 }]; });
    const [n, g] = dealt(t, 'raw-nerve');
    expect(n).toBe(3); // straight past the lie
    expect(g.enemies[0]!.cracking).toBe(3);
  });

  it('Keep moving and Dripping tap answer every card but their own, and Edge does not raise the drip', () => {
    let f = tweak(start('keep-moving', 'dripping-tap', 'keep-cool'), (x) => { x.edge = 5; });
    f = play(f, 'keep-moving'); expect(f.calm).toBe(0);
    f = play(f, 'dripping-tap'); expect(f.calm).toBe(1);
    const before = hp(f);
    f = play(f, 'keep-cool');
    expect(before - hp(f)).toBe(1);
    expect(f.calm).toBe(8);
  });

  it('Last page waits for an empty draw pile', () => {
    const f = start('last-page'), c = f.hand.find((x) => x.id === 'last-page')!;
    expect(whyNot(tweak(f, (x) => { x.draw = [{ uid: 900, id: 'jab' }]; }), c)).toMatch(/draw pile/);
    expect(whyNot(tweak(f, (x) => { x.draw = []; }), c)).toBe(null);
  });

  it('Used to it draws past Wounds; Take it on the chin brings two that leave with the fight', () => {
    let f = tweak(start('used-to-it', 'take-a-breath'), (x) => { x.draw = [{ uid: 900, id: 'wound' }, { uid: 901, id: 'jab' }, { uid: 902, id: 'jab' }]; });
    f = play(play(f, 'used-to-it'), 'take-a-breath');
    expect(f.hand.map((c) => c.id)).toEqual(['wound', 'jab']);
    f = play(start('take-it-on-the-chin'), 'take-it-on-the-chin');
    expect(f.calm).toBe(15);
    expect(f.hand.filter((c) => c.id === 'wound' && c.temp).length).toBe(2);
  });

  it('Small favor frees a card for the fight, Midnight oil gives Nerve for minutes, Short fuse adds Edge each turn', () => {
    let f = play(start('small-favor', 'haymaker'), 'small-favor');
    expect(f.hand[0]!.free).toBe(true);
    f = start('midnight-oil');
    const nerve = f.nerve;
    f = play(f, 'midnight-oil');
    expect([f.nerve - nerve, f.minutesLost]).toEqual([2, 6]);
    f = end(play(start('short-fuse'), 'short-fuse'));
    expect(f.edge).toBe(1);
  });

  it('Empty his pockets pays and Notches grows for the night when they beat him', () => {
    const near = (id: string) => tweak(start(id), (x) => { x.enemies[0]!.hp = 1; x.cash = 0; });
    expect(play(near('empty-his-pockets'), 'empty-his-pockets').cash).toBe(10);
    const f = near('notches'), uid = f.hand[0]!.uid;
    expect(play(f, 'notches').notched).toEqual({ [uid]: 4 });
  });

  it('the seven retired cards are out of the rewards but still real cards', () => {
    for (const id of RETIRED) { expect(CARDS[id]).toBeDefined(); expect(REWARD_POOL.some((c) => c.id === id)).toBe(false); }
  });
});
