// Loop pacing (Dec 13, 2026): the per-loop cap, the goal line, the rule ladder and tonight cards, merged stops, trims.
import { describe, expect, it } from 'vitest';
import { newNight, newRun, walkOptions, type Night } from '../src/engine/night';
import { goalOf } from '../src/engine/pacing';
import { activeRules, LADDER, newRule, RULE_ENEMIES, TONIGHT } from '../src/data/rules';
import { lanesOf } from '../src/engine/map';
import { bad, go, lose, night, SET, visit, win } from './night-helpers';

const at = (loop: number, seed = 'pace'): Night => ({ ...newNight({ ...newRun(), loop }, seed, SET), cash: 0 });

describe('one interrogation a night', () => {
  it('a failed interrogation still uses the slot; another suspect is refused', () => {
    const f = lose(go(visit(night(), 'studio', 'hills'), { t: 'stop', do: 'interrogate' }));
    expect(f.slots?.talk).toBe('moreau');
    const h = visit(f, 'hotel', 'downtown', (c) => { c.clock = 60; c.heat = 0; });
    expect(bad(h, { t: 'stop', do: 'question', id: 'vivian' })).toMatch(/One interrogation a night/);
    expect(h.mode.m === 'stop' && h.mode.s.note).toMatch(/one sit-down tonight, with Moreau/); // the page says so (playtest Dec 18)
  });
  it('walking into the studio after a sit-down elsewhere shows the page with the reason', () => {
    const w = win(go(visit(night(), 'hotel', 'downtown', (c) => { c.clock = 60; }), { t: 'stop', do: 'question', id: 'vivian' }));
    const back = w.mode.m === 'reward' ? go(w, { t: 'take', i: 0 }) : w;
    const st = visit(back, 'studio', 'hills', (c) => { c.clock = 30; });
    expect(st.mode.m).toBe('stop'); expect(st.mode.m === 'stop' && st.mode.s.note).toMatch(/with Vivian Lark/);
  });
  it('a won one uses it too; street fights and mini bosses are free', () => {
    const w = win(go(visit(night(), 'hotel', 'downtown', (c) => { c.clock = 60; }), { t: 'stop', do: 'question', id: 'vivian' }));
    expect(w.slots?.talk).toBe('vivian');
    expect(visit(w.mode.m === 'reward' ? go(w, { t: 'take', i: 0 }) : w, 'fight').fight).toBeTruthy();
  });
  it('the next night the slot is free again', () => {
    const n = at(2); expect(n.slots).toBeUndefined();
  });
});

describe('the goal line', () => {
  it('names the weakest piece and where to get it', () => {
    const r = { ...newRun(), loop: 1 };
    expect(goalOf(r, 0).text).toMatch(/^MEANS is thin\. Moreau holds it: the photo studio 10:00 to 1:00/); // ties: the slow pieces first
    expect(goalOf({ ...r, memories: ['how-i-did-it', 'when-i-did-it'] }, 0).text).toMatch(/^MOTIVE is thin\. Vivian holds it: the hotel bar 10:00 to 1:00/);
    expect(goalOf({ ...r, loop: 2, memories: ['why-i-did-it'], leads: { moreau: 1 } }, 0).text).toMatch(/^OPPORTUNITY/); // his lead isn't ripe till loop 5
    expect(goalOf({ ...r, loop: 5, memories: ['why-i-did-it', 'when-i-did-it'], leads: { moreau: 1 } }, 0).text).toMatch(/break him again on loop 6/);
    expect(goalOf({ ...r, loop: 6, memories: ['why-i-did-it', 'when-i-did-it'], leads: { moreau: 1 } }, 0).text).toMatch(/Moreau is ready to give up the rest/);
    expect(goalOf({ ...r, memories: ['why-i-did-it', 'how-i-did-it', 'when-i-did-it'] }, 0).text).toMatch(/Pin him/);
    expect(goalOf({ ...r, hero: 'ray' }, 0).text).toBe('');
  });
});

describe('the rule ladder and tonight cards', () => {
  it('loops 2 to 4 each add one rule that stays; loop 5 on draws a tonight card', () => {
    expect(activeRules({ loop: 1 })).toEqual([]);
    expect(activeRules({ loop: 3 }).map((r) => r.id)).toEqual(['patrols', 'late-crews']);
    expect(newRule({ loop: 4 })?.id).toBe('wary');
    const n5 = at(5), n6 = newNight({ ...n5.run, loop: 6 }, 'pace', SET);
    expect(TONIGHT.map((r) => r.id)).toContain(n5.run.tonight);
    expect(n6.run.tonight).not.toBe(n5.run.tonight);
    expect(activeRules(n5.run).length).toBe(LADDER.filter((l) => l.loop <= 5).length + 1);
    // Dec 17: loop 6 SHAKEDOWN; loop 8 two tonight cards, never the same one twice
    expect(newRule({ loop: 6 })?.id).toBe('shakedown');
    const n8 = newNight({ ...n5.run, loop: 8 }, 'pace8', SET);
    expect(n8.run.tonight2).toBeDefined(); expect(n8.run.tonight2).not.toBe(n8.run.tonight);
    expect(activeRules(n8.run).length).toBe(LADDER.length + 2);
    expect(at(4).run.tonight).toBeUndefined();
  });
  it('patrols: loop 2 starts at Heat 1; late crews: +6 Grit after 1:00', () => {
    expect(at(2).heat).toBe(1); expect(night().heat).toBe(0);
    const a = visit(at(2, 'g'), 'fight', 'docks', (c) => { c.clock = 200; }), b = visit(at(3, 'g'), 'fight', 'docks', (c) => { c.clock = 200; });
    if (a.fight!.encounter === b.fight!.encounter) expect(b.fight!.enemies[0]!.hp - a.fight!.enemies[0]!.hp).toBeGreaterThanOrEqual(6);
  });
  it('hook: a rule\'s own enemies join the street fights while it is on', () => {
    RULE_ENEMIES.patrols = ['pickpocket'];
    let seen = 0;
    for (let i = 0; i < 30; i++) seen += visit(at(2, `h${i}`), 'fight', 'docks').log.some((l) => l.text.includes('pickpocket')) ? 1 : 0;
    delete RULE_ENEMIES.patrols;
    expect(seen).toBeGreaterThan(0);
  });
});

describe('trims and merges', () => {
  it('the ferry runs from loop 3', () => {
    const n = at(2); n.run.owed = ['ferry']; n.row = 1; n.lane = lanesOf(n.map, 1)[0]!;
    expect(walkOptions(n).some((o) => o.free)).toBe(false);
  });
  it('the chapel patches Wounds for $5 (the doctor folded in)', () => {
    const c = visit(night(), 'chapel', 'hills', (x) => { x.cash = 10; x.deck.push({ uid: 99, id: 'wound' }); });
    const h = go(c, { t: 'stop', do: 'heal' });
    expect(h.deck.some((x) => x.id === 'wound')).toBe(false); expect(h.cash).toBe(5);
    expect(bad(h, { t: 'stop', do: 'heal' })).toMatch(/done what he can/);
  });
  it('stray clues are pinned to the case board as loose ends', () => {
    let got = false;
    for (let i = 0; i < 60 && !got; i++) { const w = win(visit(at(1, `s${i}`), 'fight')); got = !!w.run.loose?.length; }
    expect(got).toBe(true);
  });
});
