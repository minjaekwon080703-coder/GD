// The rule tests check exact numbers from Gameplay.md, so they run with the difficulty scales at 1.
// The scales themselves are tested in difficulty.test.ts, and the balance bot (tools/sim) uses the real values.
import { FIGHT } from '../src/data/tuning';
import { NIGHT } from '../src/data/night';

export const REAL_SCALES = { gritScale: FIGHT.gritScale, composureScale: FIGHT.composureScale, hitScale: FIGHT.hitScale };
Object.assign(FIGHT as Record<string, unknown>, { gritScale: 1, composureScale: 1, hitScale: 1, knockoutWound: false, drunkTable: 1, drunkStreet: 0 }); // the knockout Wound (round 3) is tested in round3.test.ts
// The guided first night (row 1 fights, row 2 Moreau's studio) is tested on its own in first-night.test.ts.
Object.assign(NIGHT as Record<string, unknown>, { guidedFirstNight: false });
// The evidence shuffle (Dec 13) is tested in replay.test.ts; the older tests expect the first set-up.
import { REPLAY } from '../src/data/replay';
REPLAY.clueShuffle = false;
