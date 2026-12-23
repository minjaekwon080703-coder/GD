import { describe, expect, it } from 'vitest';
import { ALL_CARDS, CARDS, RETIRED } from '../src/data/cards';
import { ENEMIES } from '../src/data/enemies';
import { addFound, FOUND_KINDS, foundCount, foundId, noFound, seenIn, shelves } from '../src/data/found';
import { RELICS, RELICS_WAITING } from '../src/data/relics';
import { newNight, newRun, type Night } from '../src/engine/night';
import type { Hero } from '../src/engine/types';

const night = (hero: Hero = 'kessler'): Night => newNight(newRun(hero), '7', { nerve: 3, draw: 5 });
const HEROES: Hero[] = ['kessler', 'ray', 'nora', 'john', 'pruitt'];

describe('the collection', () => {
  it('has a place for every card, exhibit and person, once each', () => {
    for (const k of FOUND_KINDS) for (const h of HEROES) { const ids = shelves(k, h, false).flatMap((s) => s.ids); expect(new Set(ids).size).toBe(ids.length); }
    const cards = new Set(HEROES.flatMap((h) => shelves('cards', h, false).flatMap((s) => s.ids)));
    for (const c of ALL_CARDS) if (!RETIRED.has(c.id)) expect(cards.has(foundId('cards', c.id)), c.id).toBe(true);
    expect(shelves('exhibits', 'kessler', false).flatMap((s) => s.ids)).toHaveLength(RELICS.length - RELICS_WAITING.size);
    expect(shelves('exhibits', 'kessler', true).flatMap((s) => s.ids)).toHaveLength(100);
    const people = new Set(shelves('people', 'kessler', false).flatMap((s) => s.ids));
    for (const id of Object.keys(ENEMIES)) expect(people.has(foundId('people', id)), id).toBe(true);
  });
  it('starts with what he starts with, for every hero', () => {
    for (const h of HEROES) {
      const n = night(h), f = noFound();
      expect(addFound(f, seenIn(n))).toBe(true);
      const page = new Set(shelves('cards', h, false).flatMap((s) => s.ids));
      for (const c of n.deck) expect(f.cards).toContain(foundId('cards', c.id));
      expect(f.cards.some((id) => page.has(id))).toBe(true);
      expect(addFound(f, seenIn(n))).toBe(false); // nothing new the second time
    }
  });
  it('counts what is offered, not only what is taken', () => {
    const n = night(), f = noFound();
    n.mode = { m: 'reward', cards: [{ id: 'uppercut' }, { id: 'haymaker' }], why: '' };
    n.relicPick = { boss: 'coyle', ids: [RELICS[0]!.id] } as Night['relicPick'];
    addFound(f, seenIn(n));
    expect(f.cards).toEqual(expect.arrayContaining(['uppercut', 'haymaker']));
    expect(f.exhibits).toEqual([RELICS[0]!.id]);
    expect(foundCount([{ title: '', ids: ['uppercut', 'hook'] }], ['uppercut'])).toEqual([1, 2]);
  });
  it('leaves the other heroes out of the Kessler-only game', () => {
    const ids = shelves('people', 'kessler', true).flatMap((s) => s.ids);
    expect(ids).not.toContain('kessler-f2f');
    expect(ids).not.toContain('russo');
    expect(ids).toContain('preacher');
    expect(shelves('cards', 'kessler', true).flatMap((s) => s.ids).every((id) => !CARDS[id]!.hero || CARDS[id]!.hero === 'kessler')).toBe(true);
  });
});
