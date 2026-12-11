// Choosing who to play (picked Dec 10, 2026): NEW GAME opens the case files on the desk. Ray Doyle's, Nora
// Malone's, John Doe's and Harold Pruitt's folders are stamped SEALED until Kessler's case has been closed once (any of his endings).
import { pzPic } from '../hero-pic';
import { esc } from '../util';

export interface Hero { id: 'kessler' | 'ray' | 'nora' | 'john' | 'pruitt'; tab: string; title: string; line: string; photo: string }
const HEROES: Hero[] = [
  { id: 'kessler', tab: 'KESSLER, W.', title: 'THE LARK CASE', line: 'Inspector Walter Kessler. Ten o’clock, his office. The phone is ringing.', photo: 'game/kessler/head.webp' },
  { id: 'ray', tab: 'DOYLE, R.', title: 'SUSPENDED', line: 'Inspector Ray Doyle, badge 45. Nine fifty-two, his father’s kitchen.', photo: 'game/map/print-precinct.webp' },
  { id: 'nora', tab: 'MALONE, N.', title: 'THE BOOKS', line: 'Nora Malone, the Deacon’s bookkeeper. Nine fifty, the counting room. The take is out by three dollars.', photo: 'game/map/print-chapel.webp' },
  { id: 'john', tab: 'DOE, J.', title: 'PICKUP ORDER', line: 'John Doe, no fixed address. Ten o’clock, the precinct drunk tank. One flask, one pencil, eleven cents.', photo: 'game/map/print-pub.webp' },
  { id: 'pruitt', tab: 'PRUITT, H.', title: 'PEOPLE v. ABRAMS', line: 'Harold Pruitt, attorney at law. Ten o’clock, Coyle’s pier. A dying man asks if you’re his lawyer.', photo: 'game/map/print-waterfront.webp' },
];

/** The case files on the desk (Dec 11 rebuild): each one is a photo of a real manila folder (art/game/select/folder.webp),
 * the hero's picture slid under its paper clip, a typed label on the tab and the opening line typed on a slip inside.
 * Drafts: ?files=a five folders spread on the desk, ?files=b one pile, the one you point at slides out. */
export const FILES_LOOK = (new URLSearchParams(location.search).get('files') ?? 'a').toLowerCase();
export function selectHtml(rayOpen: boolean): string {
  const folder = (h: Hero, i: number): string => {
    const sealed = h.id !== 'kessler' && !rayOpen;
    const pic = h.id === 'kessler' ? `<img src="${h.photo}" alt="">` : pzPic(h.id, 'head', 92, 112);
    return `<button class="cf${sealed ? ' sealed' : ''}" data-act="${sealed ? 'sel-sealed' : 'sel-hero'}" data-hero="${h.id}" style="--i:${i};--r:${[-3, 2, -1.5, 1.5, -2][i] ?? 0}deg">` +
      '<img class="cf-folder" src="game/select/folder.webp" alt="">' +
      `<span class="cf-tab">${esc(h.tab)}</span>` +
      `<span class="cf-pic">${pic}</span>` +
      `<span class="cf-slip"><b>${esc(h.title)}</b><span>${esc(h.line)}</span></span>` +
      `${sealed ? '<i class="cf-seal">SEALED</i>' : ''}</button>`;
  };
  return `<div class="ov sel files-${FILES_LOOK}"><div class="cf-desk">${HEROES.map(folder).join('')}</div>` +
    '<div class="sel-foot"><button class="pbtn" data-act="close">BACK</button></div></div>';
}
