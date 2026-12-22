// Small helpers shared by the screen code.

export const esc = (s: unknown): string =>
  String(s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch] ?? ch);

/** The headline font only has letters and digits; the label font has no accents. */
export const plain = (s: string): string =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/’/g, "'").replace(/[^A-Za-z0-9' ]/g, ' ').replace(/ +/g, ' ').trim();

export const label = (s: string): string => esc(plain(s).toUpperCase());

/** A repeatable "random" number maker, so each card keeps its own torn edge. */
export function dice(seed: number): () => number {
  let s = ((seed + 1) * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export const rnd = (a: number, b: number): number => a + Math.random() * (b - a);

/** A scrap of paper with text on it. */
export const sc = (cls: string, x: number, y: number, turn: number, inner: string, more = ''): string =>
  `<div class="sc ${cls}" style="left:${x}px;top:${y}px;transform:rotate(${turn}deg)"${more}><i>${inner}</i></div>`;

export const pin = (x: number, y: number): string => `<div class="pin" style="left:${x}px;top:${y}px"></div>`;

/** Minutes since midnight as "[11:03 P.M.]". */
export function stampTime(clock: number): string {
  const h24 = Math.floor(clock / 60) % 24, m = clock % 60, h = h24 % 12;
  return `[${h === 0 ? 12 : h}:${m < 10 ? '0' : ''}${m}${h24 < 12 ? ' A.M.]' : ' P.M.]'}`;
}
export const clockText = (clock: number): string => stampTime(clock).replace(/[[\]]/g, '').replace('A.M.', 'am').replace('P.M.', 'pm');

/** The text an element shows (empty for none). */
export const textOf = (el: Element | null | undefined): string => el?.textContent ?? '';
