// Choosing who to play (picked Dec 10, 2026): NEW GAME opens two case files on the desk. Ray Doyle's folder is
// stamped SEALED until Kessler's case has been closed once (any of his endings).
import { esc } from '../util';

export interface Hero { id: 'kessler' | 'ray'; tab: string; title: string; line: string; photo: string }
const HEROES: Hero[] = [
  { id: 'kessler', tab: 'KESSLER, W.', title: 'THE LARK CASE', line: 'Inspector Walter Kessler. Ten o’clock, his office. The phone is ringing.', photo: 'game/kessler/head.webp' },
  { id: 'ray', tab: 'DOYLE, R.', title: 'SUSPENDED', line: 'Inspector Ray Doyle, badge 45. Nine fifty-two, his father’s kitchen.', photo: 'game/map/print-precinct.webp' },
];

export function selectHtml(rayOpen: boolean): string {
  const folder = (h: Hero, i: number): string => {
    const sealed = h.id === 'ray' && !rayOpen;
    return `<button class="sel-f${sealed ? ' sealed' : ''}" data-act="${sealed ? 'sel-sealed' : 'sel-hero'}" data-hero="${h.id}" style="rotate:${i ? 2 : -3}deg">` +
      `<span class="sel-tab">${esc(h.tab)}</span><span class="sel-body"><b>${esc(h.title)}</b><span class="sel-line">${esc(h.line)}</span>` +
      `<img src="${h.photo}" alt="">${sealed ? '<i class="sel-seal">SEALED</i>' : ''}</span></button>`;
  };
  return `<div class="ov sel"><div class="sel-desk">${HEROES.map(folder).join('')}</div>` +
    '<div class="sel-foot"><button class="pbtn" data-act="close">BACK</button></div></div>';
}
