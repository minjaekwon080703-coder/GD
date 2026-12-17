// Story and dialogue type out a letter at a time, with a typewriter key under each letter (Sound.md:
// nobody speaks aloud; each speaker gets a typing sound). Mark a line with typed() in a screen's values;
// typeNew() after each draw starts any line that is new. A click anywhere finishes every line at once.
//
// The letters still to come are on the page but see-through, so the paragraph is laid out once
// and words never jump to the next line as they are typed.
import { typeKey } from './audio';
import { raw } from './tpl';
import { esc } from './util';
import { tr } from '../i18n/lang';

/** Who is talking. His own narration, the other people in the night, or the voice on the phone. */
export type Voice = 'him' | 'them' | 'voice';
/** The key's pitch for each speaker, so voices still differ without being heard. */
const PITCH: Record<Voice, number> = { him: 1, them: 0.82, voice: 1.18 };

/** A line of story, for a board value or a screen's markup. */
export const typed = (text: string, voice: Voice = 'him'): { html: string } => raw(typedHtml(text, voice));
export const typedHtml = (text: string, voice: Voice = 'him'): string => `<span class="ty" data-voice="${voice}">${esc(text)}</span>`;

interface Line { text: string; n: number; voice: Voice; timer: number }
const lines = new Map<HTMLElement, Line>();
/** The text each element last typed, so a redraw of the same line does not type it again. */
const done = new WeakMap<HTMLElement, string>();
let lastKey = 0;

/** Start every marked line that is new. pace: 1 normal, higher slower; 0 shows it all at once. */
export function typeNew(root: HTMLElement, pace: number): void {
  for (const [el, l] of lines) if (!el.isConnected) { window.clearTimeout(l.timer); lines.delete(el); }
  for (const el of root.querySelectorAll<HTMLElement>('.ty')) {
    const line = lines.get(el);
    const text = line ? line.text : tr(el.textContent ?? '');
    if (line) { if (el.textContent !== text || el.childElementCount === 0) show(el, line); continue; } // a redraw put the whole line back: keep typing
    if (done.get(el) === text) continue;
    done.set(el, text);
    if (!pace || !text) continue;
    const l: Line = { text, n: 0, voice: (el.dataset.voice as Voice) || 'him', timer: 0 };
    lines.set(el, l);
    show(el, l);
    l.timer = window.setTimeout(() => step(el, l, pace), 220);
  }
}
function step(el: HTMLElement, l: Line, pace: number): void {
  if (!el.isConnected || lines.get(el) !== l) return;
  const ch = l.text[l.n]!;
  l.n++;
  if (ch.trim() && performance.now() - lastKey > 45) { lastKey = performance.now(); typeKey(PITCH[l.voice]); }
  if (l.n >= l.text.length) { finish(el); return; }
  show(el, l);
  l.timer = window.setTimeout(() => step(el, l, pace), beat(ch, l.text[l.n]) * pace);
}
/** How long to wait after a letter: a short beat after each sentence, so the line reads at a speaking pace. */
export function beat(ch: string, next: string | undefined): number {
  const ends = next === undefined || next === ' ' || next === '\n' || next === '”' || next === '"';
  if ((ch === '.' || ch === '?' || ch === '!') && ends) return SENTENCE_MS;
  if (ch === '\n') return SENTENCE_MS;
  if (ch === ',' || ch === '—' || ch === ';' || ch === ':') return 170;
  return 30;
}
/** The pause after a typed sentence (was 220). */
export const SENTENCE_MS = 650;
function show(el: HTMLElement, l: Line): void {
  el.innerHTML = `${esc(l.text.slice(0, l.n))}<span class="ty-rest">${esc(l.text.slice(l.n))}</span>`;
}
function finish(el: HTMLElement): void {
  const l = lines.get(el);
  if (!l) return;
  window.clearTimeout(l.timer);
  lines.delete(el);
  el.textContent = l.text;
}
/** Is anything still typing? */
export const typing = (): boolean => lines.size > 0;
/** Show every line whole (a click). */
export function finishAll(): void { for (const el of [...lines.keys()]) finish(el); }
