// The people across from you talk in their own voices (playtest round 3): each enemy says the line written for the move
// he makes (docs/Writing.md sections 3 and 4, lifted into data/barks.gen.ts), a line when a card hurts him, and mutters
// while you take your time (data/enemy-murmurs.ts). Lines were written to Kessler; the other heroes hear them re-addressed.
import { BARKS } from '../data/barks.gen';
import { ENEMY_MURMURS } from '../data/enemy-murmurs';
import { mumble } from './audio';

type Hero = 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt';
/** How the cast says "you" to each hero, in place of how they say it to Kessler. */
const ADDRESS: Record<Exclude<Hero, 'kessler'>, [RegExp, string][]> = {
  ray: [[/Brother Kessler/g, 'Brother Doyle'], [/Mr\. Kessler/g, 'officer'], [/\bshamus\b/g, 'flatfoot']],
  nora: [[/Brother Kessler/g, 'Sister'], [/Mr\. Kessler/g, 'Miss Malone'], [/\bInspector\b/g, 'Miss Malone'], [/\b(mac|pal|bub|chump|copper|shamus)\b/g, 'lady'], [/\bhim\b/g, 'her'], [/\bhis\b/g, 'her'], [/\bmister\b/g, 'lady']],
  john: [[/Brother Kessler/g, 'brother'], [/Mr\. Kessler/g, 'friend'], [/\bInspector\b/g, 'mister'], [/\b(copper|shamus)\b/g, 'bum']],
  pruitt: [[/Brother Kessler/g, 'Brother Pruitt'], [/Mr\. Kessler/g, 'Mr. Pruitt'], [/\bInspector\b/g, 'Counselor'], [/\b(copper|shamus)\b/g, 'counselor']],
};
/** Lines that only make sense said to Kessler (his name, his lighter and matchbook, his script, Shaw's "Walt"). */
const KESSLER_ONLY = /Kessler|Walt\b|matchbook|lighter|your (words|lines|story)|You wrote it|held the lamp/i;

export function readdress(line: string, hero: Hero): string | null {
  if (line.startsWith('K:')) { if (hero !== 'kessler') return null; line = line.slice(2); }
  if (hero === 'kessler') return line;
  let l = line;
  for (const [re, to] of ADDRESS[hero]) l = l.replace(re, to);
  l = l.replace(/(^|[.!?]\s+)([a-z])/g, (_m, a: string, c: string) => a + c.toUpperCase());
  return KESSLER_ONLY.test(l) ? null : l;
}

const norm = (s: string): string => s.toLowerCase().replace(/’/g, "'").replace(/\(.*?\)/g, '').trim();
const turnOf = new Map<string, number>();   // each move's lines are said in turn
/** The line for an enemy's move, or null if none is written (or none fits this hero). */
export function barkFor(def: string, move: { name: string; kind?: string; lie?: { tag: string } }, hero: Hero, late: boolean): string | null {
  const b = BARKS[def];
  if (!b) return null;
  const k = norm(move.name);
  const keys = [late ? `${k}@late` : '', k, move.kind === 'lie' ? 'lie' : '', move.lie ? `sermon-${move.lie.tag}` : '', move.lie && def.startsWith('nobody-') ? 'i was home all night' : ''].filter(Boolean);
  const key = keys.find((x) => b[x]?.length);
  return key ? nextOf(`${def}|${key}`, b[key]!, hero) : null;
}
/** A line when one of his lies is caught or torn down, or null. */
export function caughtLine(def: string, hero: Hero): string | null {
  const b = BARKS[def];
  const key = b && Object.keys(b).find((k) => /caught/.test(k));
  return key ? nextOf(`${def}|caught`, b[key]!, hero) : null;
}
/** A line when a card hurts him (Dirty cards get their own), or null. */
export function hurtLine(def: string, dirty: boolean, hero: Hero): string | null {
  const b = BARKS[def];
  const lines = (dirty && b?.['pressure-dirty']) || b?.pressure;
  return lines?.length ? nextOf(`${def}|hurt${dirty ? 'd' : ''}`, lines, hero) : null;
}
/** Something he mutters while you take your time. */
export function murmurFor(def: string, hero: Hero): string | null {
  const m = ENEMY_MURMURS[def];
  return m?.length ? nextOf(`${def}|murmur`, m, hero) : null;
}
function nextOf(id: string, lines: string[], hero: Hero): string | null {
  for (let i = 0; i < lines.length; i++) {
    const n = turnOf.get(id) ?? 0;
    turnOf.set(id, n + 1);
    const l = readdress(lines[n % lines.length]!, hero);
    if (l) return l;
  }
  return null;
}

/** Show a line by the enemy who says it (x, y in stage pixels: the top of his puppet). Stage lines (*...*) are typed directions. */
export function showBark(host: HTMLElement, x: number, y: number, line: string, ms = 0): void {
  const el = document.createElement('div');
  const stageDir = /^\*.*\*$/.test(line);
  el.className = `bark${stageDir ? ' dir' : ''}`;
  el.setAttribute('aria-live', 'polite');
  el.style.left = `${Math.round(Math.max(200, Math.min(1080, x)))}px`; el.style.top = `${Math.round(Math.max(250, y))}px`; // kept on screen, clear of the top bar
  el.textContent = stageDir ? line.slice(1, -1) : line;
  host.querySelectorAll('.bark').forEach((b) => b.remove());
  host.appendChild(el);
  void el.offsetWidth; el.classList.add('on');
  if (!stageDir) mumble(line.length, 'deep');
  window.setTimeout(() => { el.classList.remove('on'); window.setTimeout(() => el.remove(), 700); }, ms || Math.max(2600, line.length * 60));
}
