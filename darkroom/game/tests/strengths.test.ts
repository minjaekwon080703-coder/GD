// Each hero's strength, the other side of their weakness (playtest round 3, Dec 2026; numbers in data/tuning.ts).
import { afterEach, describe, expect, it } from 'vitest';
import { RAY_STARTING_DECK, rayId } from '../src/data/ray';
import { PRUITT_STARTING_DECK, pruittId } from '../src/data/pruitt';
import { factsHeld } from '../src/data/pruitt-night';
import { FIGHT } from '../src/data/tuning';
import { newNight, newRun, price } from '../src/engine/night';
import { act, begin, end, hand, hp, play, tweak } from './helpers';
import { REAL_STRENGTHS } from './setup';
import { SET } from './night-helpers';

const tough = (f: ReturnType<typeof begin>) => tweak(f, (g) => { for (const e of g.enemies) { e.hp = 500; e.maxHp = 500; } });
const OFF = { rayStreet: 0, drunkDeal: 1, drunkTake: 1, calmKept: 0, tableLines: 1, noraPrice: 1, owedWorth: 0, chainSwitch: false, chainPer: 2 };
const on = () => Object.assign(FIGHT as Record<string, unknown>, REAL_STRENGTHS);
afterEach(() => { Object.assign(FIGHT as Record<string, unknown>, OFF); });

describe('hero strengths', () => {
  it('Ray: a street side hits harder in a street fight, not across the table', () => {
    const R = rayId;
    const dealt = (enc: string): number => {
      const f = tough(hand(begin({ hero: 'ray', encounter: enc, cards: [...RAY_STARTING_DECK], keepsakes: [] }), R('Nightstick')));
      return 500 - hp(act(f, { t: 'play', uid: f.hand[0]!.uid, face: 's' }));
    };
    const street = dealt('corner-boys');
    on();
    expect(dealt('corner-boys') - street).toBe(REAL_STRENGTHS.rayStreet);
  });
  it('Pruitt: his lines land a quarter harder across the table', () => {
    const P = pruittId;
    const run = (): number => {
      let f = hand(tough(begin({ hero: 'pruitt', encounter: 'moreau', cards: [...PRUITT_STARTING_DECK], holds: factsHeld('moreau') })), P('Where were you?'), P("Isn't it true"), P('Yes or no?'));
      f = play(play(play(f, P('Where were you?')), P("Isn't it true")), P('Yes or no?'));
      return 500 - hp(f);
    };
    const plain = run();
    on();
    expect(run()).toBe(Math.ceil(plain * REAL_STRENGTHS.tableLines));
  });
  it('Nora: stop prices are a quarter off, never under $1', () => {
    const nora = { ...newNight(newRun('nora'), 'test', SET), cash: 0 };
    expect(price(nora, 8)).toBe(8);
    on();
    expect(price(nora, 8)).toBe(6);
    expect(price(nora, 1)).toBe(1);
    expect(price({ ...newNight(newRun(), 'test', SET), cash: 0 }, 8)).toBe(8);
  });
});
