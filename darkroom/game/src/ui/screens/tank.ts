// John Doe's drunk tank: four riddles (Script - John Doe, section 6). The tally wall (which brick moves), the loose
// brick (his 1945 crossword), the property envelope (the year on his booking card), then the drain grate (the
// matchbook: what he saw). Each opens as a sheet: overlay "jriddle-<which>". What's written on things is the only guide.
import { BRICK_CROSSWORD, JOHN_RIDDLES, TALLY_SCRATCHES, type JohnRiddle } from '../../data/john-night';
import { JOHN_RIDDLE_ROWS, TANK_ROOM } from '../../data/john-lines';
import type { Night } from '../../engine/night';
import type { RiddleUi } from './office';
import { esc } from '../util';

const stamp = (t: string, x: number, y: number, r = -2, size = 15): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;rotate:${r}deg;padding:5px 9px 3px;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:${size}px;color:#151515;filter:drop-shadow(0 4px 5px rgba(0,0,0,.65))">${t}</div>`;
const key = (data: string, t: string, x: number, y: number, w = 52): string =>
  `<button data-act="jriddle-key" ${data} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;border:0;cursor:pointer;background:#9a9a9a;font-family:'Top Secret','Courier New',monospace;font-size:18px;color:#151515;padding:0;text-align:center;clip-path:polygon(2% 4%,98% 1%,99% 96%,1% 99%)">${t}</button>`;
const line = (t: string, y = 120, x = 200, w = 880): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;font-family:'Courier Prime',monospace;font-size:17px;line-height:25px;color:#c9c1b0">${esc(t)}</div>`;
const scrap = (body: string, x: number, y: number, w: number, r: number): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;rotate:${r}deg;padding:14px 16px;background:#e3dccb;color:#1d1b18;font-family:'Reenie Beanie',cursive;font-size:24px;line-height:26px;box-shadow:0 8px 14px rgba(0,0,0,.6)">${body}</div>`;
const boxes = (u: RiddleUi, k: number, x: number, y: number): string =>
  Array.from({ length: k }, (_x, i) => `<div style="position:absolute;left:${x + i * 62}px;top:${y}px;width:54px;height:54px;background:#cfc8b8;box-shadow:inset 0 0 0 2px #2a2a2a;font-family:'Top Secret','Courier New',monospace;font-size:34px;line-height:58px;text-align:center;color:#151515">${esc(u.input[i] ?? '')}</div>`).join('');
const digits = (x: number, y: number): string => '1234567890'.split('').map((d, i) => key(`data-k="${d}"`, d, x + (i % 5) * 62, y + Math.floor(i / 5) * 56)).join('') + key('data-k="<"', 'RUB OUT', x + 320, y + 28, 130);
const letters = (x: number, y: number): string => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((l, i) => key(`data-k="${l}"`, l, x + (i % 13) * 62, y + Math.floor(i / 13) * 56)).join('') + key('data-k="<"', 'RUB OUT', x + 13 * 62 + 8, y + 56, 130);
/** How many marks each riddle takes before it's tried. */
export const JOHN_RIDDLE_LEN: Partial<Record<JohnRiddle, number>> = { tally: 1, brick: 5, envelope: 4 };
const ROW: Record<JohnRiddle, string[]> = Object.fromEntries(JOHN_RIDDLES.map((w, i) => [w, JOHN_RIDDLE_ROWS[i]!])) as Record<JohnRiddle, string[]>;
const shut = (t = '[LEAVE IT]'): string => `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">${t}</button>`;

export function johnRiddleHtml(n: Night, which: JohnRiddle, u: RiddleUi): string {
  const jr = n.run.john!, open = jr.rooms.includes(which);
  let h = '<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">';
  const [title, look, done] = ROW[which];
  if (open) return h + stamp(esc(title!.toUpperCase()), 200, 40) + line(done!, 100) + shut() + '</div>';
  h += stamp(esc(title!.toUpperCase()), 200, 40, -1, 17) + line(look!, 90);
  if (which === 'tally') {
    // the scratches on the wall, his own marks among them; the bricks counted out from the drain
    const marks = '|'.repeat(Math.min(n.run.loop, 7));
    h += scrap([...TALLY_SCRATCHES.map((t) => esc(t)), `<b>${marks}</b>  (mine)`].join('<br>'), 200, 160, 460, -1.5);
    h += line('A row of bricks above the drain. Which one moves?', 200, 720, 360) + boxes(u, 1, 720, 260) + digits(720, 340);
    return h + shut() + '</div>';
  }
  if (which === 'brick') {
    if (!jr.rooms.includes('tally')) return h + line('It won’t move with fingers. I need something flat. Something like a spoon.', 170) + shut() + '</div>';
    h += scrap(`<b>The Courier, Oct. 1945. Crossword, half done in pencil.</b><br>${BRICK_CROSSWORD.map((c, i) => `${i + 1} down. ${esc(c.clue)} ${'_ '.repeat(c.answer.length)}`).join('<br>')}`, 200, 150, 620, 1);
    h += line('The first letters, down the side:', 470, 200, 400) + boxes(u, 5, 200, 500) + letters(200, 570);
    return h + shut() + '</div>';
  }
  if (which === 'envelope') {
    h += scrap('A box of old property behind the desk. Envelopes by year, a strip of tape on each. Mine’s in there somewhere. Whatever year it was.', 200, 160, 500, -1);
    h += line('The year on the tape:', 330, 760, 300) + boxes(u, 4, 760, 370) + digits(760, 450);
    return h + shut() + '</div>';
  }
  // the drain: no lock, only the order of things (and the spoon)
  const ready = jr.rooms.includes('tally') && jr.rooms.includes('brick') && jr.rooms.includes('envelope');
  h += ready ? key('data-k="pull"', 'UNSCREW THE GRATE', 540, 260, 260) : line('Four bolts. The spoon fits one. I don’t know what I’m looking for yet.', 220);
  return h + shut() + '</div>';
}

/** The tank, as a flat list of the things in it. */
export function tankHtml(n: Night): string {
  const jr = n.run.john!;
  const NAME: Record<JohnRiddle, string> = { tally: 'THE TALLY WALL', brick: 'THE LOOSE BRICK', envelope: 'THE PROPERTY BOX', drain: 'THE DRAIN GRATE' };
  let h = '<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">' + stamp('THE DRUNK TANK', 200, 40, -1, 18) +
    line(TANK_ROOM[Math.min(n.run.loop - 1, 2)]!, 76, 420, 680);
  JOHN_RIDDLES.forEach((w, i) => {
    const row = ROW[w], open = jr.rooms.includes(w);
    h += `<button data-act="open" data-what="jriddle-${w}" style="position:absolute;left:${200 + (i % 2) * 450}px;top:${130 + Math.floor(i / 2) * 190}px;width:400px;min-height:140px;padding:14px 18px;border:0;text-align:left;cursor:pointer;background:#a39d92;color:#17140f;rotate:${[-1.5, 1, 0.8, -1][i]}deg;box-shadow:0 8px 14px rgba(0,0,0,.6);font-family:'Courier Prime',monospace;font-size:14px;line-height:20px">` +
      `<b style="font-family:'Top Secret','Courier New',monospace;font-size:18px">${NAME[w]}${open ? ' [OPEN]' : ''}</b><br>${esc(open ? row[2]! : row[1]!)}</button>`;
  });
  return h + shut('[OUT THROUGH THE BARS]') + '</div>';
}
