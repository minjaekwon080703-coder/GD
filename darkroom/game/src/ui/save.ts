// CONTINUE on the title screen: the night in progress is kept in the browser.
// It is saved each time you stand on the night map, so CONTINUE puts you back on the last pin
// you reached (a fight or a stop you walked away from mid-way starts again from the pin before it).
import type { Night, Run } from '../engine/night';
import type { CaseUi } from './screens/case';

const KEY = 'darkroom-game-save';
/** Bump when the night's shape changes, so an old save is dropped instead of breaking the game. */
const VERSION = 1;

export interface Saved { night: Night; start: { run: Run; seed: string } | null; hint: string; caseUi: CaseUi }

export function saveNight(s: Saved): void {
  if (s.night.mode.m !== 'map') return;
  try { window.localStorage.setItem(KEY, JSON.stringify({ v: VERSION, at: Date.now(), ...s })); } catch { /* no storage: CONTINUE stays off */ }
}

export function loadNight(): Saved | null {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (!raw || raw.v !== VERSION) return null;
    const n = raw.night as Night;
    if (!n || !n.run || !n.map?.rows?.length || n.mode?.m !== 'map' || !Array.isArray(n.deck)) return null;
    // saves from before the nobody was built: he is not met yet tonight, and a face is picked now
    n.suspects.nobody ??= { minStage: 0, warned: false, broken: false };
    n.stats.suspects.nobody ??= 'not met';
    n.run.nobody ??= 1 + Math.floor(Math.random() * 5);
    if (raw.start?.run) raw.start.run.nobody ??= n.run.nobody;
    return { night: n, start: raw.start ?? null, hint: typeof raw.hint === 'string' ? raw.hint : '', caseUi: raw.caseUi ?? { who: null, tied: {}, done: false } };
  } catch { return null; }
}

export const hasSave = (): boolean => loadNight() !== null;

/** The case is over (an ending): there is no night to go back to. */
export function clearSave(): void {
  try { window.localStorage.removeItem(KEY); } catch { /* nothing kept */ }
}
