// Nora Malone's counting room behind the chapel: four riddles (Gameplay.md, Nora's room riddles; Script - Nora
// Malone, section 6). The hymn board (the cash box word), the adding machine (the locked drawer), the chapel window
// (a page in the drawer's ledger, read off the votives), then the Deacon's private ledger (proof Dewey is alive).
// Each opens as a sheet: overlay "nriddle-<which>". No prompts: what is written on the objects is the only guide.
import { HYMN_BOARD, HYMN_INDEX, NORA_RIDDLES, UNDERTOW, VOTIVES, type NoraRiddle } from '../../data/nora-night';
import { NORA_RIDDLE_ROWS } from '../../data/nora-lines';
import type { Night } from '../../engine/night';
import type { RiddleUi } from './office';
import { esc } from '../util';

const stamp = (t: string, x: number, y: number, r = -2, size = 15): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;rotate:${r}deg;padding:5px 9px 3px;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:${size}px;color:#151515;filter:drop-shadow(0 4px 5px rgba(0,0,0,.65))">${t}</div>`;
const key = (data: string, t: string, x: number, y: number, w = 52): string =>
  `<button data-act="nriddle-key" ${data} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;border:0;cursor:pointer;background:#9a9a9a;font-family:'Top Secret','Courier New',monospace;font-size:18px;color:#151515;padding:0;text-align:center;clip-path:polygon(2% 4%,98% 1%,99% 96%,1% 99%)">${t}</button>`;
const line = (t: string, y = 120, x = 200, w = 880): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;font-family:'Courier Prime',monospace;font-size:17px;line-height:25px;color:#c9c1b0">${esc(t)}</div>`;
const card = (body: string, x: number, y: number, w: number, r: number, font = "'IM Fell', Georgia, serif"): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;rotate:${r}deg;padding:14px 16px;background:#e3dccb;color:#1d1b18;font-family:${font};font-size:15px;line-height:22px;box-shadow:0 8px 14px rgba(0,0,0,.6)">${body}</div>`;
const boxes = (u: RiddleUi, k: number, x: number, y: number): string =>
  Array.from({ length: k }, (_x, i) => `<div style="position:absolute;left:${x + i * 62}px;top:${y}px;width:54px;height:54px;background:#cfc8b8;box-shadow:inset 0 0 0 2px #2a2a2a;font-family:'Top Secret','Courier New',monospace;font-size:34px;line-height:58px;text-align:center;color:#151515">${esc(u.input[i] ?? '')}</div>`).join('');
const digits = (x: number, y: number): string => '1234567890'.split('').map((d, i) => key(`data-k="${d}"`, d, x + (i % 5) * 62, y + Math.floor(i / 5) * 56)).join('') + key('data-k="<"', 'RUB OUT', x + 320, y + 28, 130);
const letters = (x: number, y: number): string => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l, i) => key(`data-k="${l}"`, l, x + (i % 13) * 62, y + Math.floor(i / 13) * 56)).join('') + key('data-k="<"', 'RUB OUT', x + 13 * 62 + 8, y + 56, 130);
/** How many marks each riddle takes before it's tried. */
export const NORA_RIDDLE_LEN: Partial<Record<NoraRiddle, number>> = { hymns: 4, adder: 4, window: 3 };
const ROW: Record<NoraRiddle, string[]> = Object.fromEntries(NORA_RIDDLES.map((w, i) => [w, NORA_RIDDLE_ROWS[i]!])) as Record<NoraRiddle, string[]>;
const shut = (t = '[LEAVE IT]'): string => `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">${t}</button>`;

export function noraRiddleHtml(n: Night, which: NoraRiddle, u: RiddleUi): string {
  const nr = n.run.nora!, open = nr.rooms.includes(which);
  let h = '<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">';
  const [title, look, done] = ROW[which];
  if (open) return h + stamp(esc(title!.toUpperCase()), 200, 40) + line(done!, 100) + shut() + '</div>';
  h += stamp(esc(title!.toUpperCase()), 200, 40, -1, 17) + line(look!, 90);
  if (which === 'hymns') {
    // the board by the window, and the hymnal's index of first lines (more numbers than the board)
    h += `<div style="position:absolute;left:200px;top:170px;width:170px;padding:16px 0;background:#1c1712;box-shadow:inset 0 0 0 6px #4a3522,0 8px 14px rgba(0,0,0,.7);text-align:center;font-family:'IM Fell', Georgia, serif;font-size:34px;line-height:46px;color:#e8dcc0">${HYMN_BOARD.map((x) => x.n).join('<br>')}</div>`;
    h += card(`<b>Index of First Lines</b><br>${HYMN_INDEX.map((x) => `${x.n} . . . ${esc(x.line)}`).join('<br>')}`, 410, 160, 440, 1.5);
    h += line('The cash box has four brass letters.', 250, 880, 360) + boxes(u, 4, 880, 300) + letters(200, 560);
    return h + shut() + '</div>';
  }
  if (which === 'adder') {
    h += `<div style="position:absolute;left:300px;top:170px;width:150px;height:260px;background:#efe9da;box-shadow:0 8px 14px rgba(0,0,0,.7);font-family:'Courier Prime',monospace;font-size:22px;line-height:34px;color:#222;text-align:right;padding:10px 16px;box-sizing:border-box">412<br>1 096<br>2 250<br>1 750<br>———<br><b>5508</b> T</div>`;
    h += card('A brass plate on the drawer: four letters, stamped. No numbers on it at all.', 520, 190, 320, -2, "'Courier Prime', monospace");
    h += boxes(u, 4, 520, 330) + letters(200, 430);
    return h + shut() + '</div>';
  }
  if (which === 'window') {
    if (!nr.rooms.includes('adder')) return h + line('The page is in his locked drawer.', 170) + shut() + '</div>';
    const lit = new Set(VOTIVES.lit.map(([r, c]) => `${r}-${c}`));
    for (let r = 1; r <= VOTIVES.rows; r++) for (let c = 1; c <= VOTIVES.cols; c++) {
      const on = lit.has(`${r}-${c}`);
      h += `<img src="${on ? 'game/nora/candle-lit.webp' : 'game/nora/candle-out.webp'}" alt="" style="position:absolute;left:${220 + (c - 1) * 70}px;top:${170 + (r - 1) * 70}px;width:62px;mix-blend-mode:screen">`;
    }
    h += `<div style="position:absolute;left:204px;top:236px;width:300px;height:5px;background:#1b1815;box-shadow:0 70px 0 #1b1815,0 140px 0 #1b1815"></div>`;
    h += card('The drawer’s ledger. The pages are numbered in his hand, one to four hundred.', 580, 190, 320, 2, "'Courier Prime', monospace");
    h += boxes(u, 3, 580, 320) + digits(580, 400);
    return h + shut() + '</div>';
  }
  // the private ledger: no lock, only the order of things
  h += nr.rooms.includes('window') ? key('data-k="pull"', 'TURN THE PAGE', 540, 260, 220) : line('The ledger in the drawer runs out at page four hundred. Somewhere in it is a page I haven’t found.', 220);
  return h + shut() + '</div>';
}

/** The counting room, as a flat list of the things in it (until the 3D room is dressed for her). */
export function countingHtml(n: Night): string {
  const nr = n.run.nora!, no = n.nora!;
  const NAME: Record<NoraRiddle, string> = { hymns: 'THE HYMN BOARD', adder: 'THE ADDING MACHINE', window: 'THE CHAPEL WINDOW', ledger: 'THE LOCKED DRAWER' };
  let h = '<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">' + stamp('THE COUNTING ROOM', 200, 40, -1, 18);
  NORA_RIDDLES.forEach((w, i) => {
    const row = ROW[w], open = nr.rooms.includes(w);
    h += `<button data-act="open" data-what="nriddle-${w}" style="position:absolute;left:${200 + (i % 2) * 450}px;top:${120 + Math.floor(i / 2) * 190}px;width:400px;min-height:140px;padding:14px 18px;border:0;text-align:left;cursor:pointer;background:#b8a98e;color:#17140f;rotate:${[-1.5, 1, 0.8, -1][i]}deg;box-shadow:0 8px 14px rgba(0,0,0,.6);font-family:'Courier Prime',monospace;font-size:14px;line-height:20px">` +
      `<b style="font-family:'Top Secret','Courier New',monospace;font-size:18px">${NAME[w]}${open ? ' [OPEN]' : ''}</b><br>${esc(open ? row[2]! : row[1]!)}</button>`;
  });
  // the envelope on the blotter: the Deacon's bills on the first night, his petty cash once the drawer's open
  const env = !no.blotter && (n.run.loop === 1 || nr.rooms.includes('adder'));
  if (env) h += `<button data-act="n-blotter" style="position:absolute;left:200px;top:520px;width:400px;padding:12px 18px;border:0;text-align:left;cursor:pointer;background:#d8cfb8;color:#17140f;rotate:1deg;box-shadow:0 8px 14px rgba(0,0,0,.6);font-family:'Courier Prime',monospace;font-size:14px;line-height:20px">` +
    `<b style="font-family:'Top Secret','Courier New',monospace;font-size:18px">THE ENVELOPE ON THE BLOTTER</b><br>${n.run.loop === 1 ? `From the club. “Enter it under the usual.” $${UNDERTOW.billsDollars} in it, and nobody would count.` : `Petty cash, $${UNDERTOW.pettyCashDollars}. I don’t have to take it.`}</button>`;
  return h + shut('[BACK TO THE DESK]') + '</div>';
}
