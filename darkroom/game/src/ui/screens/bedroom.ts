// Ray Doyle's old bedroom in Shaw's house: four riddles (Gameplay.md, Ray's room riddles; Script - Ray Doyle, section 6).
// The class photo (footlocker padlock), Mother's radio (the police band), the portable typewriter (read the ribbon),
// and the ceiling hatch in the closet (the carbon copy). Each opens as a sheet: overlay "rriddle-<which>".
// No prompts: what's written on the objects is the only guide.
import { CLASS_PHOTO, RAY_RIDDLE_LINES, RAY_RIDDLES, type RayRiddle } from '../../data/ray-night';
import type { Night } from '../../engine/night';
import type { RiddleUi } from './office';
import { esc } from '../util';

const stamp = (t: string, x: number, y: number, r = -2, size = 15): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;rotate:${r}deg;padding:5px 9px 3px;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:${size}px;color:#151515;filter:drop-shadow(0 4px 5px rgba(0,0,0,.65))">${t}</div>`;
const key = (data: string, t: string, x: number, y: number, w = 52): string =>
  `<button data-act="rriddle-key" ${data} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;border:0;cursor:pointer;background:#9a9a9a;font-family:'Top Secret','Courier New',monospace;font-size:18px;color:#151515;padding:0;text-align:center;clip-path:polygon(2% 4%,98% 1%,99% 96%,1% 99%)">${t}</button>`;
const line = (t: string, y = 120, x = 200, w = 880): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;font-family:'Courier Prime',monospace;font-size:17px;line-height:25px;color:#c9c1b0">${esc(t)}</div>`;
const card = (body: string, x: number, y: number, w: number, r: number): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;rotate:${r}deg;padding:14px 16px;background:#e3dccb;color:#1d1b18;font-family:'Courier Prime',monospace;font-size:14px;line-height:21px;box-shadow:0 8px 14px rgba(0,0,0,.6)">${body}</div>`;
const boxes = (u: RiddleUi, k: number, x: number, y: number): string =>
  Array.from({ length: k }, (_x, i) => `<div style="position:absolute;left:${x + i * 62}px;top:${y}px;width:54px;height:54px;background:#cfc8b8;box-shadow:inset 0 0 0 2px #2a2a2a;font-family:'Top Secret','Courier New',monospace;font-size:34px;line-height:58px;text-align:center;color:#151515">${esc(u.input[i] ?? '')}</div>`).join('');
const digits = (x: number, y: number): string => '1234567890'.split('').map((d, i) => key(`data-k="${d}"`, d, x + (i % 5) * 62, y + Math.floor(i / 5) * 56)).join('') + key('data-k="<"', 'RUB OUT', x + 320, y + 28, 130);
/** How many marks each riddle takes before it's tried. */
export const RAY_RIDDLE_LEN: Partial<Record<RayRiddle, number>> = { photo: 4, radio: 4, typewriter: 5 };

/** The roster on the cork board: when each man still on the force made his rank (scrambled). */
const ROSTER = [['Russo', 'Patrolman 1st grade', 'Jan. 1950'], ['Malloy', 'Lieutenant', 'Mar. 1947'], ['Ostrowski', 'Detective', 'Oct. 1949'], ['Brennan', 'Sergeant', 'June 1948']];

export function rayRiddleHtml(n: Night, which: RayRiddle, u: RiddleUi): string {
  const rr = n.run.ray!, open = rr.rooms.includes(which);
  const ready = which !== 'hatch' || RAY_RIDDLES.slice(0, 3).every((x) => rr.rooms.includes(x));
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">`;
  const shut = `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[LEAVE IT]</button>`;
  const L = RAY_RIDDLE_LINES[which];
  if (open) return h + line(L.done) + shut + '</div>';
  if (which === 'photo') {
    h += stamp('ACADEMY CLASS OF \'45', 200, 40, -1, 17) + line(L.look, 90);
    h += card(CLASS_PHOTO.map((c) => c.cap === 0 ? '<s>Doyle</s> . . . cap ~' : `${esc(c.name)} . . . cap ${c.cap}`).join('<br>'), 200, 200, 270, -2);
    h += card(`<b>DUTY ROSTER, PRECINCT 9</b><br>${ROSTER.map(([who, rank, when]) => `${who}, ${rank}, since ${when}`).join('<br>')}`, 500, 200, 430, 1.5);
    h += line('A brass padlock on the footlocker. Four numbers.', 410, 200, 600) + boxes(u, 4, 200, 450) + digits(480, 450);
  }
  if (which === 'radio') {
    h += stamp('THE PHILCO', 200, 40) + line(L.look, 90);
    h += card('<b>POUND CAKE</b> (Mother)<br>1 lb. butter<br>6 eggs<br>3 cups flour<br>no baking powder. None!<br><i>(the radio, not the oven)</i>', 200, 220, 300, -3);
    h += line('The dial runs from 550 to 1700.', 470, 200, 600) + boxes(u, 4, 560, 240) + digits(560, 320);
  }
  if (which === 'typewriter') {
    h += stamp('THE PORTABLE', 200, 40) + line(L.look, 90);
    h += `<div style="position:absolute;left:320px;top:210px;width:640px;height:70px;background:#121212;box-shadow:inset 0 0 0 2px #333;overflow:hidden"><div style="position:absolute;left:180px;top:16px;font-family:'Courier Prime',monospace;font-size:34px;letter-spacing:8px;color:#5a5a5a;transform:scaleX(-1)">HATCH</div><div style="position:absolute;left:24px;top:22px;font-family:'Courier Prime',monospace;font-size:22px;color:#333;transform:scaleX(-1)">3:15 A.M.</div></div>`;
    h += boxes(u, 5, 480, 320);
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((l, i) => { h += key(`data-k="${l}"`, l, 236 + (i % 13) * 62, 410 + Math.floor(i / 13) * 56); });
    h += key('data-k="<"', 'RUB OUT', 560, 530, 150);
  }
  if (which === 'hatch') {
    h += stamp('THE CLOSET', 200, 40) + line(L.look, 90);
    h += ready ? key('data-k="pull"', 'PULL IT DOWN', 540, 260, 200) : line('The hook won’t catch on anything. Not yet. I don’t know what I’m reaching for.', 260);
  }
  return h + shut + '</div>';
}

/** The four things in the room, for the flat room list (until the 3D bedroom is built). */
export function bedroomHtml(n: Night): string {
  const rr = n.run.ray!;
  const NAME: Record<RayRiddle, string> = { photo: 'THE CLASS PHOTO', radio: 'MOTHER’S RADIO', typewriter: 'THE TYPEWRITER', hatch: 'THE CLOSET' };
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">` + stamp('MY OLD ROOM', 200, 40, -1, 18);
  RAY_RIDDLES.forEach((w, i) => {
    h += `<button data-act="open" data-what="rriddle-${w}" style="position:absolute;left:${200 + (i % 2) * 450}px;top:${130 + Math.floor(i / 2) * 200}px;width:400px;min-height:150px;padding:14px 18px;border:0;text-align:left;cursor:pointer;background:#b8a98e;color:#17140f;rotate:${[-1.5, 1, 0.8, -1][i]}deg;box-shadow:0 8px 14px rgba(0,0,0,.6);font-family:'Courier Prime',monospace;font-size:14px;line-height:20px">` +
      `<b style="font-family:'Top Secret','Courier New',monospace;font-size:18px">${NAME[w]}${rr.rooms.includes(w) ? ' [OPEN]' : ''}</b><br>${esc(rr.rooms.includes(w) ? RAY_RIDDLE_LINES[w].done : RAY_RIDDLE_LINES[w].look)}</button>`;
  });
  return h + `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[DOWNSTAIRS]</button></div>`;
}
