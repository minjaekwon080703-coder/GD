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
}

/** Loads the language file (its own small download, only when Korean is on). */
export function loadLang(): Promise<void> {
  if (lang === 'en') return Promise.resolve();
  if (!loading) {
    loading = Promise.all([import('./ko'), import('./ko-fonts.css')]).then(async ([m]) => {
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
if (import.meta.env.DEV) (window as unknown as { __i18nMiss: Set<string> }).__i18nMiss = miss;

/** One piece of text in the current language (unchanged in English, or when there is no Korean for it yet). */
export function tr(s: string): string {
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
  if (ko !== undefined) return lead + putNums(ko, nums) + tail;
  const flat = s.replace(/\s+/g, ' ').trim();
  for (const fw of [firstWord(flat), '*']) {
    for (const p of pats!.get(fw) ?? []) {
      const m = p.re.exec(flat.replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"'));
      if (!m) continue;
      const got = m.slice(1);
      return lead + p.ko.replace(/\{(\d)\}|\*|#/g, (t, n: string | undefined) => {
        if (n) return tr(got[Number(n) - 1] ?? '');
        const v = got.shift() ?? '';
        return t === '#' ? v : tr(v);
      }) + tail;
    }
  }
  if (import.meta.env.DEV && key.length < 400) miss.add(key);
  return s;
}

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
    if (!/[A-Za-z]/.test(v) || ours.get(n) === v) continue;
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
