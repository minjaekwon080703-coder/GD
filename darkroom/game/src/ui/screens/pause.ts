// Pause, settings and the Endings gallery (board: Screen-pause-settings-endings).
// Pause is his pocket notebook; settings are a typed police form with stamp boxes; the endings
// hang on a drying string, blank until they are found.
import { BOARD } from '../boards.gen';
import { KESSLER_ONLY } from '../../edition';
import { fill, raw, type Vals } from '../tpl';
import { esc } from '../util';
import { ENDINGS as K_ENDINGS } from '../../engine/night';
import { RAY_ENDINGS } from '../../data/ray-night';
import { NORA_ENDINGS } from '../../data/nora-night';
import { JOHN_ENDINGS } from '../../data/john-night';
import { PRUITT_ENDINGS } from '../../data/pruitt-night';
import { endingPhoto, endingName } from './ending';
import type { EndingId } from '../../engine/night';
import { ENDING_HINT } from '../../data/replay';

/** The ENDINGS gallery has a tab per playable (Dec 11). Indexes in the saved endings list run Kessler 0-8, then Ray, Nora, John, Pruitt. */
export type EndTab = 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt';
const TABS: [EndTab, string, readonly string[]][] = [
  ['kessler', 'KESSLER', K_ENDINGS], ['ray', 'DOYLE', RAY_ENDINGS], ['nora', 'MALONE', NORA_ENDINGS], ['john', 'DOE', JOHN_ENDINGS], ['pruitt', 'PRUITT', PRUITT_ENDINGS],
];
const tabBase = (t: EndTab): number => { let b = 0; for (const [id, , list] of TABS) { if (id === t) return b; b += list.length; } return 0; };

export type PauseView = 'pause' | 'settings' | 'endings';
/** The form's rows. A level is 0 to 4 (five boxes); a choice is the index of its word. */
export interface FormSet { music: number; sound: number; text: number; motion: number; shake: number; glow: number; shapes: number; full: number; lens: number; tsize: number; tick: number }
export const FORM_DEFAULT: FormSet = { music: 4, sound: 4, text: 1, motion: 0, shake: 0, glow: 2, shapes: 1, full: 1, lens: 0, tsize: 0, tick: 0 };
const ROWS: [keyof FormSet, 'lv' | string[]][] = [
  ['music', 'lv'], ['sound', 'lv'], ['text', ['SLOW', 'NORMAL', 'FAST', 'AT ONCE']], ['motion', ['FULL', 'LESS', 'NONE']],
  ['shake', ['ON', 'OFF']], ['glow', 'lv'], ['shapes', ['ON', 'OFF']], ['full', ['ON', 'OFF']],
];
/** Rows added after the board was drawn (Dec 18): typed on the same form, under its last row. */
const EXTRA_ROWS: [keyof FormSet, string, string[]][] = [['tick', 'Clock tick', ['ON', 'OFF']]];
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
  /** The ending lifted off the string, if any (its place in the tab's list). */
  lift: number | null;
  /** Which hero's endings are on the string, and whether the other four are open yet (a Kessler ending found). */
  tab: EndTab; open: boolean;
  /** Achievement stamps earned (Dec 13). */
  stamps?: string[];
}
export interface PauseDo {
  resume: () => void; deck: () => void; caseBoard: () => void; settings: () => void; quit: () => void; back: () => void;
  set: (key: keyof FormSet, value: number) => void; lift: (i: number | null) => void;
}

/** The settings form without its old Magnifier row (Dec 18: the glass is always there, hold Z; taught on the first night). */
const NO_LENS = (b: string): string => b.replace(/<div class="row" style="top: 488px"><span class="lab">Magnifier \(hold Z\)<\/span>[\s\S]*?<\/sc-for><\/span><\/div>/, '');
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
  const tab = p.open ? p.tab : 'kessler', base = tabBase(tab), list = TABS.find(([id]) => id === tab)![2];
  const got = (i: number): boolean => p.found.includes(base + i);
  // a found print's picture: Kessler's are their own files; the others' are cells of one sheet, put in after the board is filled
  const src = (i: number): string => (tab === 'kessler' ? `blobs/${ENDINGS[i]![1]}.webp` : `sheet:${list[i]}`);
  const nameOf = (i: number): string => (tab === 'kessler' ? ENDINGS[i]![0] : endingName(list[i] as EndingId));
  v.found = list.filter((_, i) => got(i)).length;
  v.prints = list.map((_, i) => {
    const top = i < 5, j = top ? i : i - 5, x = top ? 90 + j * 228 : 200 + j * 228;
    const y = top ? 92 + Math.round(Math.sin((j + 0.5) / 5 * Math.PI) * 26) : 384 + Math.round(Math.sin((j + 0.5) / 4 * Math.PI) * 26);
    return {
      x, y, px: x + 69, py: y - 18, d: (i * 0.37).toFixed(2), src: got(i) ? src(i) : '', got: got(i), no: !got(i), n: i + 1,
      aria: got(i) ? `${nameOf(i).toLowerCase()}, open it` : `Ending ${i + 1}, not found yet`, go: () => { if (got(i)) on.lift(i); },
    };
  });
  const L = p.lift != null && p.lift < list.length && got(p.lift) ? p.lift : null;
  Object.assign(v, { lifted: L != null, liftSrc: L != null ? src(L) : '', liftName: L != null ? nameOf(L) : '', liftAlt: L != null ? `The ${nameOf(L).toLowerCase()} ending photo` : '', drop: () => on.lift(null) });
  let html = fill('pause', NO_LENS(BOARD.pause!), v, false); // Dec 18: magnifier always on, its row is gone
  if (p.view === 'settings') {
    // the extra rows go on the form under its last row (the magnifier's row was here), typed the same way
    const extra = EXTRA_ROWS.map(([k, label, opts], i) => `<div class="row extra-row" style="top:${488 + i * 50}px"><span class="lab">${esc(label)}</span><span style="display:flex;gap:10px">` +
      opts.map((t, j) => `<span class="opt"><button class="box" data-act="form-set" data-k="${k}" data-v="${j}" aria-label="${esc(label)}: ${t.toLowerCase()}" aria-pressed="${p.set[k] === j}">${p.set[k] === j ? '[X]' : '[ ]'}</button>${t}</span>`).join('') + '</span></div>').join('');
    html = html.replace(/(<div[^>]*>FILE NO)/, (m) => extra + m);
  }
  // round 3 (Dec 14): CASE BOARD in the notebook is SAVE RUN now (the board itself is on the map and the office wall)
  if (p.view === 'pause') html = html.replace('>CASE BOARD<', '>SAVE RUN<');
  if (p.view !== 'endings') return html;
  html = html.replace(/<img src="sheet:([a-z-]+)"[^>]*>/g, (m, id: string) =>
    m.includes('width: 404px') ? `<span style="display:block;position:relative;width:404px;height:510px">${endingPhoto(id as EndingId)}</span>` : endingPhoto(id as EndingId));
  html = html.replace('OF 9]', `OF ${list.length}]`);
  // the tabs: index-card tabs along the top; until a Kessler ending is found the other four are blank and sealed (no names)
  // the Kessler-only game shows his tab alone
  const tabs = TABS.filter(([id]) => !KESSLER_ONLY || id === 'kessler').map(([id, label], k) => {
    const locked = !p.open && id !== 'kessler';
    return `<button class="end-tab${id === tab ? ' on' : ''}${locked ? ' locked' : ''}" data-act="end-tab" data-hero="${id}" style="--k:${k}" aria-label="${locked ? 'Sealed' : esc(label)}">` +
      `${locked ? '<i>SEALED</i>' : esc(label)}</button>`;
  }).join('');
  // Dec 13: a hint pinned under each print not found yet.
  const hints = L != null ? '' : list.map((id, i) => { // a lifted print hides them: they used to lie over it (round 3)
    if (got(i)) return '';
    const top = i < 5, j = top ? i : i - 5, x = top ? 90 + j * 228 : 200 + j * 228;
    const y = top ? 92 + Math.round(Math.sin((j + 0.5) / 5 * Math.PI) * 26) : 384 + Math.round(Math.sin((j + 0.5) / 4 * Math.PI) * 26);
    return `<div class="end-hint" style="left:${x + 4}px;top:${y + 34}px;rotate:${[-1.5, 1, -0.8, 1.5][i % 4]}deg"><b>[HINT]</b>${esc(ENDING_HINT[id] ?? '')}</div>`;
  }).join('');
  // the stamps moved to their own STAMPS page on the title menu (round 3), where each says what it is for
  return html.replace(/<\/div>\s*$/, `<div class="end-tabs">${tabs}</div>${hints}</div>`);
}
