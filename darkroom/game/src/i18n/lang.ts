// The language switch (Dec 17, 2026: "Add a Korean language option").
//
// The game's own data stays in English: card ids are made from card names, and the night's code compares
// words. So the text is swapped where it is shown, not where it is written:
//  - every text on the stage (and every hover note in a title attribute) is looked up in the language
//    file and replaced, right after each redraw and whenever something else writes text (barks, murmurs);
//  - code that draws text itself (the 3D room's paper slips) calls tr() on each line;
//  - code that reads words back off the page (the corner BACK tag, the 3D room) calls en() to get the English.
//
// The language file (ko.ts) is keyed by the English text as it shows on screen, with every run of digits
// written as #. A Korean value puts the numbers back in the same order with #, or in any order with {1}, {2}.
// A key with * matches any text there (a name, a place); the matched text is itself looked up.
// A key can be a little piece of markup (an element holding only text and <b>/<i>/<em>/<span>/<br>), so a
// sentence with a bold number in it can still be turned around for Korean word order.

export type Lang = 'en' | 'ko';
const KEY = 'darkroom-lang';

let lang: Lang = 'en';
try { lang = window.localStorage.getItem(KEY) === 'ko' ? 'ko' : 'en'; } catch { /* no storage: English */ }
export const getLang = (): Lang => lang;

type Dict = Record<string, string>;
let dict: Map<string, string> | null = null;
/** The same keys in capitals, for text a screen shows upper-cased. */
let caps: Map<string, string> | null = null;
/** Keys with * in them, as patterns, grouped by their first word so a lookup tries only a few. */
let pats: Map<string, { re: RegExp; ko: string }[]> | null = null;
let loading: Promise<void> | null = null;

/** Quotes and spaces made the same, digits made #; returns the key and the numbers taken out. */
export function keyOf(s: string): { key: string; nums: string[] } {
  const nums: string[] = [];
  const key = s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\d+(?:[.,]\d+)*/g, (m) => { nums.push(m); return '#'; });
  return { key, nums };
}
const putNums = (ko: string, nums: string[]): string => {
  let i = 0;
  return ko.replace(/\{(\d)\}|#/g, (m, n: string | undefined) => (n ? nums[Number(n) - 1] ?? '' : nums[i++] ?? m));
};
const firstWord = (k: string): string => (/^[^\s*]+/.exec(k)?.[0] ?? '*').toLowerCase();

function build(d: Dict): void {
  dict = new Map(); caps = new Map(); pats = new Map();
  for (const [en, ko] of Object.entries(d)) {
    if (!ko) continue;
    const { key } = keyOf(en);
    if (key.includes('*')) {
      const src = key.split('*').map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/#/g, '(\\d+(?:[.,]\\d+)*)')).join('(.+?)');
      const fw = key.startsWith('*') ? '*' : firstWord(key);
      const list = pats.get(fw) ?? [];
      list.push({ re: new RegExp(`^${src}$`, 'i'), ko });
      pats.set(fw, list);
      continue;
    }
    dict.set(key, ko);
    const up = key.toUpperCase();
    if (!caps.has(up)) caps.set(up, ko);
  }
  // the most specific pattern first, so a short one ("*, then *") never swallows a sentence a longer one fits
  const lit = (re: RegExp): number => re.source.replace(/\(\.\+\?\)|\(\\d\+\(\?:\[\.,\]\\d\+\)\*\)|\\/g, '').length;
  for (const list of pats.values()) list.sort((x, y) => lit(y.re) - lit(x.re));
}

/** Loads the language file (its own small download, only when Korean is on). */
export function loadLang(): Promise<void> {
  if (lang === 'en') return Promise.resolve();
  if (!loading) {
    loading = import('./ko').then(async (m) => {
      const st = document.createElement('style'); st.textContent = m.KO_CSS; document.head.appendChild(st);
      build(m.KO);
      // the 3D room draws its paper slips once and keeps them: the Korean letters must be in before the first one
      const fams = ["'Courier Prime'", "'Reenie Beanie'", "'Top Secret'", "'Boston Traffic'", "'28 Days Later'"];
      await Promise.race([Promise.all(fams.map((f) => document.fonts.load(`20px ${f}`, '가'))), new Promise((r) => setTimeout(r, 4000))]).catch(() => undefined);
    });
  }
  return loading;
}

const miss = new Set<string>();
/** Text with no Korean yet (dev builds, for filling the language file). */
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { __i18nMiss: Set<string> }).__i18nMiss = miss;

/** One piece of text in the current language (unchanged in English, or when there is no Korean for it yet). */
export function tr(s: string, quiet = false): string {
  if (lang === 'en' || !dict || !s || !/[A-Za-z]/.test(s)) return s;
  const lead = /^\s*/.exec(s)![0], tail = /\s*$/.exec(s)![0];
  const { key, nums } = keyOf(s);
  let ko = dict.get(key) ?? caps!.get(key.toUpperCase());
  if (ko === undefined) {
    // [BRACKETED] and "quoted" words: look up what is inside
    const wrap = /^([[("“'‘-]+)(.+?)([\])"”'’.:!?,-]+)$/.exec(key);
    if (wrap) {
      const inner = dict.get(wrap[2]!) ?? caps!.get(wrap[2]!.toUpperCase());
      if (inner !== undefined) ko = wrap[1] + inner + wrap[3];
    }
  }
  if (ko === undefined && /[.!?]$/.test(key)) {
    // a name or label with a full stop after it ("Waterfront.")
    const bare = dict.get(key.slice(0, -1)) ?? caps!.get(key.slice(0, -1).toUpperCase());
    if (bare !== undefined) ko = bare + key.slice(-1);
  }
  if (ko !== undefined) return lead + putNums(ko, nums) + tail;
  if (HANGUL.test(s)) return s;   // already (partly) Korean: never run the patterns over our own words again
  const flat = s.replace(/\s+/g, ' ').trim();
  for (const fw of [firstWord(flat), '*']) {
    for (const p of pats!.get(fw) ?? []) {
      const m = p.re.exec(flat.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"'));
      if (!m) continue;
      const got = m.slice(1);
      return lead + josa(p.ko.replace(/\{(\d)\}|\*|#/g, (t, n: string | undefined) => {
        if (n) return MARK + tr(got[Number(n) - 1] ?? '') + MARK;
        const v = got.shift() ?? '';
        return MARK + (t === '#' ? v : tr(v)) + MARK;
      })) + tail;
    }
  }
  // several sentences run together (a note that joins lines): each sentence on its own
  const parts = flat.split(/(?<=[.!?\u201D"])\s+(?=[A-Z\u201C"[(])/);
  if (parts.length > 1) {
    // the longest run of sentences that is one line in the language file, then the next run
    const out: string[] = [];
    let hit = false;
    for (let i = 0; i < parts.length;) {
      let j = i === 0 ? parts.length - 1 : parts.length, t = '';   // the whole text was already tried
      for (; j > i + 1; j--) { const run = parts.slice(i, j).join(' '); t = tr(run, true); if (t !== run) break; }
      if (j === i + 1) t = tr(parts[i]!, quiet);
      if (t !== parts.slice(i, j).join(' ')) hit = true;
      out.push(t); i = j;
    }
    if (hit) return lead + out.join(' ') + tail;
  }
  // a hover note built as "Name: what it does" (moves, buttons): each half on its own
  const c = flat.indexOf(': ');
  if (c > 0 && c < 40 && !flat.slice(0, c).includes('.')) {
    const a = flat.slice(0, c), z = flat.slice(c + 2);
    const ta = tr(a, true), tz = tr(z, true);
    if (ta !== a && tz !== z) return lead + ta + ': ' + tz + tail;
  }
  if (import.meta.env.DEV && !quiet && key.length < 400) miss.add(key);
  return s;
}
/** Korean particles change with the last sound of the word before them (가/이, 를/을 ...). Text put into a
 *  pattern is fenced with MARK; the particle right after it is set to fit that word, then the fences go. */
const MARK = '\u0001';
const PAIRS: [string, string][] = [['가', '이'], ['를', '을'], ['는', '은'], ['와', '과'], ['로', '으로'], ['랑', '이랑'], ['야', '이야'], ['여', '이여']];
const DIGIT_END = '1101001110';   // 영 일 이 삼 사 오 육 칠 팔 구: 1 = ends in a consonant
function josa(s: string): string {
  return s.replace(new RegExp(`${MARK}([^${MARK}]*)${MARK}(으로|이랑|이야|이여|[가이를을는은와과로])(?=[\\s.,:;!?)\\]"\u201D]|$)`, 'g'), (_m, w: string, j: string) => {
    const c = w.replace(/[\s"'\u201D\])]+$/, '').slice(-1);
    let coda: boolean | null = null, rieul = false;
    const code = c.charCodeAt(0) - 0xAC00;
    if (code >= 0 && code < 11172) { const f = code % 28; coda = f !== 0; rieul = f === 8; }
    else if (/\d/.test(c)) { coda = DIGIT_END[Number(c)] === '1'; rieul = c === '1' || c === '7' || c === '8'; }
    if (coda === null) return w + j;
    const pair = PAIRS.find((p) => p.includes(j))!;
    if (pair[0] === '로') return w + (coda && !rieul ? '으로' : '로');
    return w + (coda ? pair[1] : pair[0]);
  }).split(MARK).join('');
}
const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/;

// ---- the page ----
/** What each text node said in English before it was swapped. */
const was = new WeakMap<Text, string>();
/** What each swapped element held in English (when a whole little element was swapped at once). */
const wasHtml = new WeakMap<Element, string>();
/** What each element's hover note said in English. */
const wasTitle = new WeakMap<Element, string>();
/** Korean we wrote, so the next pass does not look it up again. */
const ours = new WeakMap<Node, string>();

const INLINE = new Set(['B', 'I', 'EM', 'STRONG', 'SPAN', 'BR', 'U', 'SMALL', 'SUP', 'SUB', 'S']);
/** Never swapped: typed lines (typer.ts swaps them whole), scripts and styles, anything that opts out. */
const SKIP = 'script, style, .ty, .scr-dawn .voice, [data-notr]';

function inlineOnly(el: Element): boolean {
  for (const c of el.children) if (!INLINE.has(c.tagName) || c.children.length > 0 && !inlineOnly(c)) return false;
  return true;
}

/** Swap every text under root into the current language. */
export function trTree(root: Node): void {
  if (lang === 'en' || !dict) return;
  const els: Element[] = [];
  if (root instanceof Element) els.push(root);
  if (root instanceof Element || root instanceof Document || root instanceof DocumentFragment) {
    (root as ParentNode).querySelectorAll('*').forEach((e) => els.push(e));
  }
  // little elements first: a sentence with markup in it, looked up whole
  for (const el of els) {
    if (el.children.length === 0 || !inlineOnly(el) || el.closest(SKIP)) continue;
    if (ours.get(el) === el.innerHTML) continue;
    const html = el.innerHTML;
    if (!/[A-Za-z]/.test(html.replace(/<[^>]*>/g, ''))) continue;
    const { key, nums } = keyOf(html);
    const ko = dict.get(key);
    if (ko === undefined) continue;
    if (!wasHtml.has(el)) wasHtml.set(el, html);
    el.innerHTML = putNums(ko, nums);
    ours.set(el, el.innerHTML);
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    const v = n.nodeValue ?? '';
    if (!/[A-Za-z]/.test(v) || ours.get(n) === v || HANGUL.test(v)) continue;
    const p = n.parentElement;
    if (p && p.closest(SKIP)) continue;
    const t = tr(v);
    if (t === v) continue;
    was.set(n, v);
    n.nodeValue = t;
    ours.set(n, t);
  }
  for (const el of els) {
    for (const a of ['title', 'aria-label', 'data-tip', 'placeholder'] as const) {
      const v = el.getAttribute(a);
      if (!v || !/[A-Za-z]/.test(v) || ours.get(el) === a + v) continue;
      const t = tr(v);
      if (t === v) continue;
      if (a === 'title' || a === 'data-tip') wasTitle.set(el, v);
      el.setAttribute(a, t);
      if (a === 'title' || a === 'data-tip') ours.set(el, a + t);
    }
  }
}

/** The English an element showed before it was swapped (for code that reads words off the page). */
export function en(el: Element | null | undefined): string {
  if (!el) return '';
  if (lang === 'en') return el.textContent ?? '';
  const h = wasHtml.get(el);
  if (h !== undefined) { const d = document.createElement('div'); d.innerHTML = h; return d.textContent ?? ''; }
  let out = '';
  const walk = (node: Node): void => {
    for (const c of node.childNodes) {
      if (c.nodeType === 3) out += was.get(c as Text) ?? c.nodeValue ?? '';
      else if (c.nodeType === 1) {
        const hh = wasHtml.get(c as Element);
        if (hh !== undefined) { const d = document.createElement('div'); d.innerHTML = hh; out += d.textContent ?? ''; } else walk(c);
      }
    }
  };
  walk(el);
  return out;
}
/** An element's hover note in English. */
export const enTitle = (el: Element): string => wasTitle.get(el) ?? el.getAttribute('title') ?? '';

/** Keep the page swapped: after every change anything else makes. */
export function watchLang(root: HTMLElement): void {
  document.documentElement.lang = lang;
  document.documentElement.classList.toggle('lang-ko', lang === 'ko');
  if (lang === 'en') return;
  let queued = false;
  const run = (): void => { queued = false; trTree(root); };
  new MutationObserver(() => { if (!queued) { queued = true; queueMicrotask(run); } })
    .observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'aria-label'] });
  void loadLang().then(run);
}

/** Change the language: kept for next time, and the page reloads into it (the save is kept). */
export function setLang(l: Lang): void {
  if (l === lang) return;
  try { window.localStorage.setItem(KEY, l); } catch { /* fine */ }
  window.location.reload();
}
