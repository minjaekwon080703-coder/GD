// CONTINUE on the title screen: the night in progress is kept in the browser.
// It is saved each time you stand on the night map, so CONTINUE puts you back on the last pin
// you reached (a fight or a stop you walked away from mid-way starts again from the pin before it).
import type { Night, Run } from '../engine/night';
import type { CaseUi } from './screens/case';

import { KESSLER_ONLY } from '../edition';

/** The Kessler-only game keeps its saves apart from the full game's, in case both links share a browser store. */
const KEY = KESSLER_ONLY ? 'darkroom-kessler-save' : 'darkroom-game-save';
/** Bump when the night's shape changes, so an old save is dropped instead of breaking the game. */
const VERSION = 1;

export interface Saved { night: Night; start: { run: Run; seed: string } | null; hint: string; caseUi: CaseUi }

export function saveNight(s: Saved): void {
  if (s.night.mode.m !== 'map') return;
  try { window.localStorage.setItem(KEY, JSON.stringify({ v: VERSION, at: Date.now(), ...s })); } catch { /* no storage: CONTINUE stays off */ }
}

/** Where a save lives: the running autosave, or one of the SAVE RUN slots (round 3, Dec 14). */
export type SaveSlot = 'auto' | 1 | 2 | 3;
export const SLOTS: SaveSlot[] = ['auto', 1, 2, 3];
const keyOf = (slot: SaveSlot): string => (slot === 'auto' ? KEY : `${KEY}-${slot}`);

export function loadNight(slot: SaveSlot = 'auto'): Saved | null {
  try {
    const raw = JSON.parse(window.localStorage.getItem(keyOf(slot)) || 'null');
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

/** What CONTINUE shows for a save, so you know which game it is: the hero, the night, the clock, when it was kept. */
export interface SaveInfo { slot: SaveSlot; hero: string; loop: number; clock: number; at: number }
export function saveInfo(slot: SaveSlot): SaveInfo | null {
  const s = loadNight(slot);
  if (!s) return null;
  let at = 0;
  try { at = Number(JSON.parse(window.localStorage.getItem(keyOf(slot)) || '{}').at) || 0; } catch { /* no date */ }
  return { slot, hero: s.night.run.hero ?? 'kessler', loop: s.night.run.loop, clock: s.night.clock, at };
}
export const allSaves = (): SaveInfo[] => SLOTS.map(saveInfo).filter((x): x is SaveInfo => !!x);

/** SAVE RUN: the night as it stood the last time you were on the map goes into a slot of its own (kept through endings). */
export function saveToSlot(slot: Exclude<SaveSlot, 'auto'>): boolean {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return false;
    const o = JSON.parse(raw); o.at = Date.now();
    window.localStorage.setItem(keyOf(slot), JSON.stringify(o));
    return true;
  } catch { return false; }
}

export const hasSave = (): boolean => allSaves().length > 0;

/** The case is over (an ending): the running night is gone (the SAVE RUN slots stay). */
export function clearSave(): void {
  try { window.localStorage.removeItem(KEY); } catch { /* nothing kept */ }
}
