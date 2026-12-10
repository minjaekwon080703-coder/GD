// Pause, settings and the Endings gallery (board: Screen-pause-settings-endings).
// Pause is his pocket notebook; settings are a typed police form with stamp boxes; the endings
// hang on a drying string, blank until they are found.
import { BOARD } from '../boards.gen';
import { fill, raw, type Vals } from '../tpl';
import { esc } from '../util';

export type PauseView = 'pause' | 'settings' | 'endings';
/** The form's rows. A level is 0 to 4 (five boxes); a choice is the index of its word. */
export interface FormSet { music: number; sound: number; text: number; motion: number; shake: number; glow: number; shapes: number; full: number; lens: number }
export const FORM_DEFAULT: FormSet = { music: 4, sound: 4, text: 1, motion: 0, shake: 0, glow: 2, shapes: 1, full: 1, lens: 0 };
const ROWS: [keyof FormSet, 'lv' | string[]][] = [
  ['music', 'lv'], ['sound', 'lv'], ['text', ['SLOW', 'NORMAL', 'FAST', 'AT ONCE']], ['motion', ['FULL', 'LESS', 'NONE']],
  ['shake', ['ON', 'OFF']], ['glow', 'lv'], ['shapes', ['ON', 'OFF']], ['full', ['ON', 'OFF']], ['lens', ['ON', 'OFF']],
];
const ENDINGS: [string, string][] = [
  ['CONFESSION', 'eda24950da0517cdd2bfe0bcabee86b9'], ['TOO LATE', '84783f097830b403218272ba5017caf2'], ['BURNED', '67c7a3e66d39f719e073000199926b28'],
  ['THE NEW FIXER', '52fcf965fbe1fdd7a9ef45f7df06a33a'], ['SILENT DAWN', '83f11ec595a05693989e890e4a089f24'], ['SILENCED', '99498d1433db5ce61e2a02f86b2896db'],
  ['HALF TRUTH', '2ea94a90b8ca096abdbb044c0682835b'], ['TOO MANY LOOPS', 'de28550cf96bce341fe9a4b265fd1b1c'], ['ERASED', '0ae69f67f01cc51806a0e0af124deab3'],
];

export interface PauseShow {
  view: PauseView;
  /** The night so far, for the notebook's left page (null outside a night). */
  night: { loop: number; time: string; heat: number; lines: string[]; hint: string } | null;
  set: FormSet;
  /** Which endings have been found (0 to 8). */
  found: number[];
  /** The ending lifted off the string, if any. */
  lift: number | null;
}
export interface PauseDo {
  resume: () => void; deck: () => void; caseBoard: () => void; settings: () => void; quit: () => void; back: () => void;
  set: (key: keyof FormSet, value: number) => void; lift: (i: number | null) => void;
}

export function pauseHtml(p: PauseShow, on: PauseDo): string {
  const n = p.night;
  const v: Vals = {
    isPause: p.view === 'pause', isSettings: p.view === 'settings', isEndings: p.view === 'endings',
    h1: p.view === 'pause' ? 'Paused' : p.view === 'settings' ? 'Settings' : 'Endings',
    resume: on.resume, toDeck: on.deck, toCase: on.caseBoard, toSettings: on.settings, quit: on.quit, toPause: on.back, back: on.back,
    loop: n?.loop ?? 1, time: n?.time ?? '', heat: n?.heat ?? 0, logLines: raw((n?.lines ?? []).map(esc).join('<br>')), hasHint: !!n?.hint, hint: n?.hint ?? '',
  };
  for (const [k, kind] of ROWS) {
    const opts = kind === 'lv' ? ['1', '2', '3', '4', '5'] : kind, at = p.set[k];
    v['s_' + k] = opts.map((t, i) => ({
      box: (kind === 'lv' ? i <= at : i === at) ? '[X]' : '[ ]', t: kind === 'lv' ? '' : t, on: i === at,
      aria: kind === 'lv' ? `level ${i + 1} of 5` : t.toLowerCase(), go: () => on.set(k, i),
    }));
  }
  const got = (i: number): boolean => p.found.includes(i);
  v.found = ENDINGS.filter((_, i) => got(i)).length;
  v.prints = ENDINGS.map(([name, blob], i) => {
    const top = i < 5, j = top ? i : i - 5, x = top ? 90 + j * 228 : 200 + j * 228;
    const y = top ? 92 + Math.round(Math.sin((j + 0.5) / 5 * Math.PI) * 26) : 384 + Math.round(Math.sin((j + 0.5) / 4 * Math.PI) * 26);
    return {
      x, y, px: x + 69, py: y - 18, d: (i * 0.37).toFixed(2), src: got(i) ? `blobs/${blob}.webp` : '', got: got(i), no: !got(i), n: i + 1,
      aria: got(i) ? `${name.toLowerCase()}, open it` : `Ending ${i + 1}, not found yet`, go: () => { if (got(i)) on.lift(i); },
    };
  });
  const L = p.lift != null && got(p.lift) ? p.lift : null;
  Object.assign(v, { lifted: L != null, liftSrc: L != null ? `blobs/${ENDINGS[L]![1]}.webp` : '', liftName: L != null ? ENDINGS[L]![0] : '', liftAlt: L != null ? `The ${ENDINGS[L]![0].toLowerCase()} ending photo` : '', drop: () => on.lift(null) });
  return fill('pause', BOARD.pause!, v, false);
}
