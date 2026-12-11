// Choosing who to play (picked Dec 10, 2026): NEW GAME opens the case files on the desk. Ray Doyle's and Nora
// Malone's folders are stamped SEALED until Kessler's case has been closed once (any of his endings).
import { esc } from '../util';

export interface Hero { id: 'kessler' | 'ray' | 'nora'; tab: string; title: string; line: string; photo: string }
const HEROES: Hero[] = [
  { id: 'kessler', tab: 'KESSLER, W.', title: 'THE LARK CASE', line: 'Inspector Walter Kessler. Ten o’clock, his office. The phone is ringing.', photo: 'game/kessler/head.webp' },
  { id: 'ray', tab: 'DOYLE, R.', title: 'SUSPENDED', line: 'Inspector Ray Doyle, badge 45. Nine fifty-two, his father’s kitchen.', photo: 'game/map/print-precinct.webp' },
  { id: 'nora', tab: 'MALONE, N.', title: 'THE BOOKS', line: 'Nora Malone, the Deacon’s bookkeeper. Nine fifty, the counting room. The take is out by three dollars.', photo: 'game/map/print-chapel.webp' },
];

export function selectHtml(rayOpen: boolean): string {
  const folder = (h: Hero, i: number): string => {
    const sealed = h.id !== 'kessler' && !rayOpen;
    return `<button class="sel-f${sealed ? ' sealed' : ''}" data-act="${sealed ? 'sel-sealed' : 'sel-hero'}" data-hero="${h.id}" style="rotate:${[-3, 2, -1][i] ?? 0}deg">` +
      `<span class="sel-tab">${esc(h.tab)}</span><span class="sel-body"><b>${esc(h.title)}</b><span class="sel-line">${esc(h.line)}</span>` +
      `<img src="${h.photo}" alt="">${sealed ? '<i class="sel-seal">SEALED</i>' : ''}</span></button>`;
  };
  return `<div class="ov sel"><div class="sel-desk">${HEROES.map(folder).join('')}</div>` +
    '<div class="sel-foot"><button class="pbtn" data-act="close">BACK</button></div></div>';
}
