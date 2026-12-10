// The rule tests check exact numbers from Gameplay.md, so they run with the difficulty scales at 1.
// The scales themselves are tested in difficulty.test.ts, and the balance bot (tools/sim) uses the real values.
import { FIGHT } from '../src/data/tuning';

export const REAL_SCALES = { gritScale: FIGHT.gritScale, composureScale: FIGHT.composureScale, hitScale: FIGHT.hitScale };
Object.assign(FIGHT as Record<string, unknown>, { gritScale: 1, composureScale: 1, hitScale: 1 });
