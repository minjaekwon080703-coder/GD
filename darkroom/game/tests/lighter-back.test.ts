// Dec 18 (the person): the lighter's card is out for that fight only, never gone from the deck.
import { describe, expect, it } from 'vitest';
import { go, night, visit, win } from './night-helpers';

describe('the lighter', () => {
  it('burns a card for the rest of the fight only: it is back in the deck after', () => {
    let n = visit(night('lit'), 'fight');
    expect(n.mode.m).toBe('fight');
    n.fight!.keepsakes = ['lighter'];
    const card = n.fight!.hand.find((c) => c.id !== 'jab')!;
    n = go(n, { t: 'fight', a: { t: 'lighter', uid: card.uid } });
    expect(n.fight!.burned.map((c) => c.uid)).toContain(card.uid);
    n = win(n);
    expect(n.deck.map((c) => c.uid)).toContain(card.uid);
  });
});
