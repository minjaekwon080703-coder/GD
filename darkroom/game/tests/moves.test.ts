// Dec 22, distinct moves: every enemy Kessler meets on the street or across a table has a move to show for each thing he does,
// and every key card's move, gesture and pose is one that exists.
import { describe, expect, it } from 'vitest';
import { CARDS } from '../src/data/cards';
import { ENCOUNTERS, ENEMIES } from '../src/data/enemies';
import { cardHurt, cardMove, habitsOf, oppAnim, SIGNATURE } from '../src/ui/art';
import { isMove, MOVES } from '../src/ui/moves';
import { cardGesture, gestureHands, gestureHurt, gestureLand } from '../src/ui/show';
import type { Enemy } from '../src/engine/types';

const foe = (id: string): Enemy => ({ def: id, puppet: ENEMIES[id]!.puppet, key: 1, n: 0 }) as unknown as Enemy;

describe('distinct moves', () => {
  it('poses run in order, inside the move, and land before it ends', () => {
    for (const [name, m] of Object.entries(MOVES)) {
      const times = m.f.flatMap(([at]) => at);
      expect(times.every((t) => t > 0 && t < 1), name).toBe(true);
      for (const list of [m.go ?? [], m.fade ?? []]) expect(list.every(([t], i) => t > 0 && t < 1 && (i === 0 || t >= list[i - 1]![0])), name).toBe(true);
      expect(m.land, name).toBeLessThan(m.ms);
    }
  });
  it('the enemies with moves of their own never stand still for a blow', () => {
    for (const id of ['doorman', 'watchman', 'tall-man', 'coat-half', 'dog-man', 'dog', 'bookie', 'bagman', 'powder-man', 'fence', 'preacher', 'list-man', 'temperance', 'big-spender', 'bounty-man', 'bottle-man', 'seen-twice', 'heckler', 'windmill', 'loudmouth', 'process-server', 'old-client', 'russo', 'bogus-cop', 'ia-man', 'sergeant', 'rookie', 'palooka', 'deadbeat', 'old-money', 'card-dealer', 'card-banker', 'card-lookout', 'rival-books', 'wet-coat', 'washed-up-boxer', 'dock-thug', 'shutterbug', 'card-sharp', 'the-tail', 'vice-sergeant', 'cleaner', 'torch', 'collector', 'shaw', 'shaw-beat', 'coyle', 'hired-muscle', 'moreau', 'vivian', 'whitcomb', 'deacon', 'nobody-1', 'nobody-5']) {
      for (const mv of ENEMIES[id]!.moves) {
        const a = oppAnim(foe(id), mv);
        expect(a.move, `${id} ${mv.id}`).not.toBe('');
        if (a.move.includes(':')) expect(isMove(a.move), a.move).toBe(true);
      }
    }
  });
  it('waiting habits exist for everyone in a fight', () => {
    for (const enc of Object.values(ENCOUNTERS)) for (const id of enc.enemies) for (const h of habitsOf(foe(id), enc.kind)) expect(isMove(h), `${id} ${h}`).toBe(true);
  });
  it('a share of the cards, not all of them, have a move or a gesture of their own', () => {
    const ids = Object.keys(CARDS), own = ids.filter((id) => cardMove(id) || cardGesture(id));
    expect(own.length).toBeGreaterThan(35);
    expect(own.length).toBeLessThan(ids.length / 2);
    for (const id of own) {
      for (const a of [cardMove(id), cardHurt(id), gestureHurt(id)]) if (a) expect(isMove(a.move), `${id} ${a.move}`).toBe(true);
      const g = cardGesture(id);
      if (g) expect(gestureLand(g), id).toBeGreaterThan(400);
    }
  });
  it('the other four each have five or six signature cards, with a street move no other card shares', () => {
    for (const id of SIGNATURE) expect(CARDS[id], id).toBeDefined();
    for (const [h, pre] of [['ray', 'r'], ['nora', 'n'], ['john', 'j'], ['pruitt', 'p']] as const) {
      const cards = new Set(SIGNATURE.filter((id) => CARDS[id]!.hero === h).map((id) => id.replace(/\.s$/, '')));
      expect([5, 6], h).toContain(cards.size);
      const moves = [...cards].map((id) => cardMove(h === 'ray' ? `${id}.s` : id)!.move); // Ray: the side that hits
      expect(new Set(moves).size, h).toBe(moves.length);
      expect(moves.every((m) => m.startsWith(`${pre}:`)), h).toBe(true);
      // and a gesture for each that can be played across a table
      for (const id of cards) if (CARDS[id]!.type !== 'strike') expect(cardGesture(id), id).not.toBeNull();
    }
    expect(cardMove('j-swig.d')).toEqual(cardMove('j-swig'));
  });
  it('a gesture made with a hand borrows it from the cards, so he never shows three', () => {
    for (const g of ['point', 'slam', 'grab', 'hold', 'slide', 'show', 'lamp', 'tap', 'smoke', 'grill', 'envelope', 'bills', 'clear'] as const) expect(gestureHands(g), g).toHaveLength(1);
    for (const g of ['fists', 'caught'] as const) expect(gestureHands(g), g).toEqual(['l', 'r']);
  });
});
