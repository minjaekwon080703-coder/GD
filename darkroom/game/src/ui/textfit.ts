// Readable text everywhere (TEXT SIZE in Settings).
// After every redraw, any text smaller than the floor is raised to it, and see-through ink is
// made solid. Faint spots on pictures are fixed by hand in readable.css.
// Sizes are measured as they look on the 1280 x 720 stage, so a label inside a scaled-down
// paper still reaches the floor. Cards are left alone (they have their own sizes).

/** The smallest text allowed, in stage pixels, for NORMAL, LARGE and LARGER. */
export const TEXT_FLOOR = [15, 17, 19] as const;
/** Handwriting fonts read small for their size, so they get a few pixels more. */
const HAND: [RegExp, number][] = [[/Reenie Beanie/i, 9], [/Covered By Your Grace/i, 5], [/Rock Salt/i, 2]];
const extra = (fam: string): number => HAND.find(([re]) => re.test(fam))?.[1] ?? 0;
/** Never touched: cards, the 3D canvas, svg text, anything that opts out. */
const SKIP = '.cd, svg, canvas, [data-nofit], .ty-rest, #lens, .ledge';
/** Never re-inked (their colour is the point). */
const SKIP_INK = '.ty-rest, .neg, .red, .hot, [data-noink]';

let level = 0;
let queued = false;
let retries = 0;
const baseSize = new WeakMap<HTMLElement, number>();
const baseInline = new WeakMap<HTMLElement, string>();
const baseColor = new WeakMap<HTMLElement, string>();
/** What this pass last left on each element; a redraw that rewrote its style makes it look again. */
const doneAt = new WeakMap<HTMLElement, { level: number; fs: string; color: string }>();

export function textLevel(): number { return level; }
export function setTextLevel(l: number): void {
  level = Math.max(0, Math.min(TEXT_FLOOR.length - 1, l | 0));
  document.documentElement.dataset.ts = String(level);
  schedule();
}

export function startTextFit(): void {
  new MutationObserver(() => { retries = 0; schedule(); }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'class'] });
  window.addEventListener('resize', schedule);
  schedule();
}

function schedule(): void {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; pass(); });
}

const rgba = (c: string): [number, number, number, number] | null => {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1]!.split(/[ ,/]+/).filter(Boolean).map(Number);
  return [p[0]!, p[1]!, p[2]!, p[3] ?? 1];
};

function pass(): void {
  const stage = document.getElementById('stage');
  const sw = stage?.getBoundingClientRect().width ?? 0;
  const stageScale = sw > 0 ? sw / 1280 : 1;
  const floor = TEXT_FLOOR[level]!;
  // read everything first, then write, so the page is laid out once
  let hidden = false;
  const jobs: { el: HTMLElement; size: number | null; lh: boolean; ink: string | null }[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set<HTMLElement>();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.textContent || !n.textContent.trim()) continue;
    // a line still typing out: size it by its own element from the first letter, or it grows when the typing starts
    const el = n.parentElement?.closest<HTMLElement>('.ty-rest')?.parentElement ?? n.parentElement;
    if (!el || seen.has(el)) continue;
    seen.add(el);
    const was = doneAt.get(el);
    if (was && was.level === level && was.fs === el.style.fontSize && was.color === el.style.color) continue;
    if (el.closest(SKIP) || el.closest('script,style,title,head')) continue;
    if (!el.checkVisibility?.({ visibilityProperty: true })) continue;
    if (!el.checkVisibility?.({ opacityProperty: true })) { hidden = true; continue; } // fading in: look again soon
    const cs = getComputedStyle(el);
    if (was && was.fs !== el.style.fontSize) { baseSize.delete(el); if (was.color !== el.style.color) baseColor.delete(el); } // the redraw put its own size back
    if (!baseSize.has(el)) { baseSize.set(el, parseFloat(cs.fontSize)); baseInline.set(el, el.style.fontSize); }
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) continue;
    // how much this element is scaled on screen, relative to the stage (1 = not scaled)
    const local = el.offsetWidth > 0 && el.offsetHeight > 0 ? Math.min(r.width / el.offsetWidth, r.height / el.offsetHeight) / stageScale : 1;
    const want = floor + extra(cs.fontFamily);
    const base = baseSize.get(el)!;
    let size: number | null = null;
    if (base * local < want - 0.25) size = want / Math.max(0.2, local);
    else if (el.style.fontSize !== baseInline.get(el)) size = -1; // back to its own size
    const lhPx = parseFloat(cs.lineHeight), lh = size != null && size > 0 && cs.lineHeight.endsWith('px') && lhPx < size * 1.12;
    let ink: string | null = null;
    if (!el.closest(SKIP_INK)) {
      // see-through ink reads as grey smudge: make it solid (same colour)
      const c = rgba(cs.color);
      if (c && c[3] > 0.05 && c[3] < 0.85) { if (!baseColor.has(el)) baseColor.set(el, el.style.color); ink = `rgb(${c[0]}, ${c[1]}, ${c[2]})`; }
    }
    if (local > 1.05) { hidden = true; continue; } // still zooming in: measure again once it settles
    jobs.push({ el, size, lh, ink });
  }
  for (const j of jobs) {
    if (j.size === -1) j.el.style.fontSize = baseInline.get(j.el) ?? '';
    else if (j.size != null) { j.el.style.fontSize = `${j.size.toFixed(1)}px`; j.el.dataset.fit = ''; if (j.lh) j.el.style.lineHeight = '1.15'; }
    if (j.ink) j.el.style.color = j.ink;
    doneAt.set(j.el, { level, fs: j.el.style.fontSize, color: j.el.style.color });
  }
  // something was still fading in: look again a little later (a few times, then wait for the next redraw)
  if (hidden && retries < 12) { retries++; window.setTimeout(schedule, 250); }
}
if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__drFit = pass;
