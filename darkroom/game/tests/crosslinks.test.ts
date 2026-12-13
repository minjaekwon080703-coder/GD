import { describe, expect, it } from 'vitest';
import { GLIMPSE, PAPER, POCKET, glimpseWho, nextPocket } from '../src/data/crosslinks';
import type { StopKind } from '../src/data/night';
import { newNight, newRun, type Night } from '../src/engine/night';
import type { Hero } from '../src/engine/types';
import { callFor } from '../src/ui/screens/dawn';
import { SET, visit, win } from './night-helpers';

const HEROES: Hero[] = ['kessler', 'ray', 'nora', 'john', 'pruitt'];
const at = (hero: Hero, loop: number, seed = 'x'): Night => ({ ...newNight({ ...newRun(hero), loop }, seed, SET), cash: 0 });
const said = (n: Night): string => n.log.map((l) => l.text).join('\n');

describe('one world: passing figures', () => {
  for (const hero of HEROES) {
    it(`${hero}: one other hero passes through on loop 2, once, and never on loop 1`, () => {
      const who = glimpseWho(hero, 2)!;
      expect(who).not.toBe(hero);
      const [kind, line] = Object.entries(GLIMPSE[hero][who]!)[0] as [StopKind, string];
      const want = line.replace('{t}', '').slice(4, 40);
      const n = visit(at(hero, 2), kind, 'market');
      expect(said(n)).toContain(want);
      expect(said(n)).not.toContain('{t}');
      expect(said(visit(at(hero, 1), kind, 'market'))).not.toContain(want);
      if (n.mode.m === 'map') expect(said(visit(n, kind, 'market')).split(want).length).toBe(2);
    });
  }
  it('rotates who passes by loop and never shows Kessler to Kessler', () => {
    expect(glimpseWho('kessler', 2)).not.toBe(glimpseWho('kessler', 3));
    for (let l = 2; l < 9; l++) expect(glimpseWho('kessler', l)).not.toBe('kessler');
  });
  it('never names anyone', () => {
    const all = Object.values(GLIMPSE).flatMap((o) => Object.values(o).flatMap((k) => Object.values(k!))).join(' ');
    for (const name of ['Kessler', 'Doyle', 'Ray', 'Nora', 'Malone', 'John', 'Doe', 'Pruitt']) expect(all).not.toMatch(new RegExp(`\\b${name}\\b`));
  });
});

describe('one world: things in pockets', () => {
  it('never your own card; each shows once', () => {
    for (const hero of HEROES) {
      const seen: Hero[] = [];
      for (let w = nextPocket(hero, seen); w; w = nextPocket(hero, seen)) { expect(w).not.toBe(hero); seen.push(w); }
      expect(seen.length).toBe(hero === 'kessler' ? 4 : 4);
    }
  });
  it('turns up after some won street fights from loop 3 (a loop 3 unlock since Dec 13)', () => {
    let found = 0;
    for (let i = 0; i < 40; i++) {
      const n = visit(at('kessler', 3, `p${i}`), 'fight', 'docks');
      if (!n.fight) continue;
      const w = win(n);
      if (Object.values(POCKET).some((p) => said(w).includes(p))) { found++; expect(w.run.pockets?.length).toBe(1); expect(said(w)).not.toContain(POCKET.kessler); }
    }
    expect(found).toBeGreaterThan(0);
  });
});

describe('one world: names on paper', () => {
  for (const hero of HEROES) {
    it(`${hero}: the room line shows at the dawn that starts loop 3 only`, () => {
      const n = at(hero, 2);
      expect(callFor(n, 3).text).toContain(PAPER[hero]);
      expect(callFor(n, 2).text).not.toContain(PAPER[hero]);
    });
  }
});

describe('one world: ending glimpses', () => {
  it('each true ending has its glimpse frame before the governor’s call', async () => {
    const { ENDING_GLIMPSE } = await import('../src/data/crosslinks');
    const { endingHtml, endingLength } = await import('../src/ui/screens/ending');
    for (const [id, g] of Object.entries(ENDING_GLIMPSE)) {
      const len = endingLength(id as never);
      const html = endingHtml(id as never, undefined, len - 4);
      expect(html).toContain(g.line.slice(0, 30).replace(/’/g, '’'));
    }
  });
});
