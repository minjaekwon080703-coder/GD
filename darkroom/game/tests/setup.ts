// The rule tests check exact numbers from Gameplay.md, so they run with the difficulty scales at 1.
// The scales themselves are tested in difficulty.test.ts, and the balance bot (tools/sim) uses the real values.
import { FIGHT } from '../src/data/tuning';
import { NIGHT } from '../src/data/night';

export const REAL_SCALES = { gritScale: FIGHT.gritScale, composureScale: FIGHT.composureScale, hitScale: FIGHT.hitScale };
export const REAL_STRENGTHS = { rayStreet: FIGHT.rayStreet, drunkDeal: FIGHT.drunkDeal, drunkTake: FIGHT.drunkTake, calmKept: FIGHT.calmKept, tableLines: FIGHT.tableLines, noraPrice: FIGHT.noraPrice, owedWorth: FIGHT.owedWorth, chainSwitch: FIGHT.chainSwitch, chainPer: FIGHT.chainPer };
Object.assign(FIGHT as Record<string, unknown>, { gritScale: 1, composureScale: 1, hitScale: 1, knockoutWound: false }); // the knockout Wound (round 3) is tested in round3.test.ts
// Each hero's strength (playtest round 3) is tested in strengths.test.ts; the older tests expect the numbers without it.
Object.assign(FIGHT as Record<string, unknown>, { rayStreet: 0, drunkDeal: 1, drunkTake: 1, calmKept: 0, tableLines: 1, noraPrice: 1, owedWorth: 0, chainSwitch: false, chainPer: 2 });
// The guided first night (row 1 fights, row 2 Moreau's studio) is tested on its own in first-night.test.ts.
Object.assign(NIGHT as Record<string, unknown>, { guidedFirstNight: false });
// The evidence shuffle (Dec 13) is tested in replay.test.ts; the older tests expect the first set-up.
import { REPLAY } from '../src/data/replay';
REPLAY.clueShuffle = false;
// The simplify pass (Dec 17) is tested in simplify.test.ts with its switches on; the older tests expect the game before it.
import { SIMPLE } from '../src/data/simplify';
export const REAL_SIMPLE = { ...SIMPLE };
for (const k of Object.keys(SIMPLE) as (keyof typeof SIMPLE)[]) (SIMPLE as Record<string, boolean>)[k] = false;
// The black cat (Dec 17) is tested in cat.test.ts; the older tests expect the game without it.
import { CAT } from '../src/data/cat';
(CAT as { on: boolean }).on = false;
import { FACES } from '../src/data/faces';
FACES.on = false; // the Dec 22 street enemies are tested in faces.test.ts
import { LIFE } from '../src/data/life';
(LIFE as { on: boolean }).on = false; // the office's new things (Dec 19) are tested in tests/life.test.ts
// The Dec 18 boss/map rework (second phases, longer walks and stops, thinner talk stops; Dec 19: bosses on their own places) is tested in bosses.test.ts.
export const REAL_NIGHT = { walkLane: NIGHT.walkLane, stopMinutes: NIGHT.stopMinutes, flashbackMinutes: NIGHT.flashbackMinutes, phoneMinutes: NIGHT.phoneMinutes, secondUpgradeMinutes: NIGHT.secondUpgradeMinutes, thinKeep: NIGHT.thinKeep };
Object.assign(NIGHT as Record<string, unknown>, { walkLane: 5, stopMinutes: 10, flashbackMinutes: 20, phoneMinutes: 5, secondUpgradeMinutes: 10, thinKeep: 1 });
(FIGHT as { phases: boolean }).phases = false;
// The once-a-run fight in negative (Dec 19) is tested in mirror-negative.test.ts; the older tests expect plain fights.
export const REAL_NEGATIVE_FROM = NIGHT.negativeFrom;
Object.assign(NIGHT as Record<string, unknown>, { negativeFrom: 99 });
// Random events (Dec 22) are tested in events.test.ts; the older tests expect a map without them.
import { EVENTS } from '../src/data/events';
EVENTS.on = false;
// Exhibits (Dec 22) are tested in relics.test.ts; the older tests expect nights without them.
import { RELICS_ON } from '../src/data/relics';
RELICS_ON.on = false;
