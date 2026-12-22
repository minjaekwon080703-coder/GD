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
 * Spread on the desk, three across the top and two below (picked Dec 11). */
/** How each hero plays differently (playtest round 3): three typed lines on a page inside the folder. Kessler's is the
 * baseline the others are told against. */
export const DOSSIER: Record<Hero['id'], { good: string; bad: string; plays: string }> = {
  kessler: {
    good: 'Even at both: fists on the street, his photographs across the table.',
    bad: 'Guilt. What he did years ago builds up all case long, and something follows him.',
    plays: 'Photograph cards. Matches pay for them. Develop prints in his own darkroom.',
  },
  ray: {
    good: 'Never stopping. Badge, street, badge: every change of sides makes the next hit harder.',
    bad: 'Being hit. It cuts his Chain in half. And suspects clam up when they see the badge.',
    plays: 'Every card has two sides, badge and street. Play the other side from the last one to build Chain, and never the same side twice.',
  },
  nora: {
    good: 'Waiting. Once somebody owes more than he has left, he folds, whatever he is hiding behind.',
    bad: 'One Wound landing wipes every Owed mark she has written.',
    plays: 'Slow debt. Mark what people owe and stay on your feet, or call it in early. Stops charge her a quarter less.',
  },
  john: {
    good: 'Ending it fast. Drunk, everything he does lands half again as hard.',
    bad: 'Everything. Drunk, every hit on him costs half again as much, and his Evidence stops working. Wanted from the start.',
    plays: 'All in. Pay minutes for damage, drink past 5, and drop them before they drop him. Notes at stops for Kessler.',
  },
  pruitt: {
    good: 'Outlasting them. Half of the Calm he does not use stays with him, and some cards hit as hard as his Calm.',
    bad: 'Speed. His fights run long, and the men who bolt often get away.',
    plays: 'Soften their hits, stack Calm, then rest the case. Lines and the record still win the table.',
  },
};

/** The page inside a hero's folder: who they are and how they play, then START. */
export function dossierHtml(id: Hero['id'], back: boolean): string {
  const h = HEROES.find((x) => x.id === id) ?? HEROES[0]!, d = DOSSIER[h.id];
  const pic = h.id === 'kessler' ? `<img src="${h.photo}" alt="">` : pzPic(h.id, 'head', 92, 112);
  const row = (k: string, t: string): string => `<p class="ds-row"><b>${k}</b><span>${esc(t)}</span></p>`;
  return `<div class="ov sel ds-ov"><div class="ds-page" data-hero="${h.id}">` +
    `<span class="ds-tab">${esc(h.tab)}</span><span class="ds-pic">${pic}</span>` +
    `<h2 class="ds-title">${esc(h.title)}</h2><p class="ds-line">${esc(h.line)}</p>` +
    row('GOOD AT', d.good) + row('HURTS', d.bad) + row('PLAYS', d.plays) +
    `<button class="ds-go" data-act="sel-go" data-hero="${h.id}">START</button></div>` +
    `<div class="sel-foot"><button class="pbtn" data-act="${back ? 'sel-files' : 'close'}">${back ? 'THE OTHER FILES' : 'BACK'}</button></div></div>`;
}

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
  return `<div class="ov sel files-a"><div class="cf-desk">${HEROES.map(folder).join('')}</div>` +
    '<div class="sel-foot"><button class="pbtn" data-act="close">BACK</button></div></div>';
}
