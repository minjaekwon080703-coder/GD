// Harold Pruitt's attorney room: the two envelopes before the first step, and four riddles (Script - Harold Pruitt,
// section 5). The guard's sign-in book (the three Thursdays he missed), the frosted glass (Abrams's number, backwards),
// the transcript box (that page), then the cigarette case's lining. Each opens as a sheet: overlay "priddle-<which>".
import { FACT_COUNT, PRUITT, PRUITT_RIDDLES, SEALED_FACTS, SEALED_LINE, SIGN_IN_MISSED, type PruittRiddle } from '../../data/pruitt-night';
import { ATTORNEY_ROOM, PRUITT_RIDDLE_ROWS, SAY_IT } from '../../data/pruitt-lines';
import type { Night } from '../../engine/night';
import { opened } from '../../data/simplify';
import type { RiddleUi } from './office';
import { esc } from '../util';

const stamp = (t: string, x: number, y: number, r = -2, size = 15): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;rotate:${r}deg;padding:5px 9px 3px;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:${size}px;color:#151515;filter:drop-shadow(0 4px 5px rgba(0,0,0,.65))">${t}</div>`;
const key = (data: string, t: string, x: number, y: number, w = 52, off = false): string =>
  `<button data-act="priddle-key" ${data} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;border:0;cursor:${off ? 'default' : 'pointer'};background:${off ? '#5e5e5e' : '#9a9a9a'};font-family:'Top Secret','Courier New',monospace;font-size:18px;color:#151515;padding:0;text-align:center;clip-path:polygon(2% 4%,98% 1%,99% 96%,1% 99%)">${t}</button>`;
const line = (t: string, y = 120, x = 200, w = 880): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;font-family:'Courier Prime',monospace;font-size:17px;line-height:25px;color:#c9c1b0">${esc(t)}</div>`;
const boxes = (u: RiddleUi, k: number, x: number, y: number): string =>
  Array.from({ length: k }, (_x, i) => `<div style="position:absolute;left:${x + i * 62}px;top:${y}px;width:54px;height:54px;background:#cfc8b8;box-shadow:inset 0 0 0 2px #2a2a2a;font-family:'Top Secret','Courier New',monospace;font-size:34px;line-height:58px;text-align:center;color:#151515">${esc(u.input[i] ?? '')}</div>`).join('');
const digits = (x: number, y: number): string => '1234567890'.split('').map((d, i) => key(`data-k="${d}"`, d, x + (i % 5) * 62, y + Math.floor(i / 5) * 56)).join('') + key('data-k="<"', 'RUB OUT', x + 320, y + 28, 130);
const shut = (t = '[LEAVE IT]'): string => `<button data-act="close" style="white-space:nowrap;position:absolute;right:70px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">${t}</button>`;
/** How many marks each riddle takes before it's tried (the book takes three blank lines, picked in the book). */
export const PRUITT_RIDDLE_LEN: Partial<Record<PruittRiddle, number>> = { glass: 3, transcript: 3 };
const ROW: Record<PruittRiddle, string[]> = Object.fromEntries(PRUITT_RIDDLES.map((w, i) => [w, PRUITT_RIDDLE_ROWS[i]!])) as Record<PruittRiddle, string[]>;
const NAME: Record<PruittRiddle, string> = { book: 'THE SIGN-IN BOOK', glass: 'THE FROSTED GLASS', transcript: 'THE TRANSCRIPT BOX', lining: 'THE CIGARETTE CASE' };

export function pruittRiddleHtml(n: Night, which: PruittRiddle, u: RiddleUi): string {
  const pr = n.run.pruitt!, open = pr.rooms.includes(which);
  let h = '<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">';
  const [, look, done] = ROW[which];
  if (open) return h + stamp(NAME[which], 200, 40) + line(done!, 100) + shut() + '</div>';
  h += stamp(NAME[which], 200, 40, -1, 17) + line(look!, 90);
  if (which === 'book') {
    // A page of the guard's book: his name on every Thursday line but three. Pick the three blank lines.
    const picked = u.input.split(',').filter(Boolean);
    let page = '';
    for (let i = 1; i <= 24; i++) {
      const blank = (SIGN_IN_MISSED as readonly number[]).includes(i), on = picked.includes(String(i));
      const name = blank ? '' : '<span style="font-family:\'Covered By Your Grace\',cursive;font-size:19px">H. Pruitt, Esq., attorney, A-14</span>';
      page += `<button data-act="priddle-key" data-k="L${i}" style="display:block;width:100%;height:20px;border:0;border-bottom:1px solid rgba(0,0,0,.2);background:${on ? 'rgba(160,40,30,.25)' : 'none'};text-align:left;padding:0 6px;cursor:pointer;font:12px/20px 'Special Elite','Courier New',monospace;color:#1b1a18">${String(i).padStart(2, ' ')}.  Thursday  ${name}</button>`;
    }
    h += `<div style="position:absolute;left:200px;top:140px;width:520px;padding:12px 14px;background:#e3dccb;rotate:-1deg;box-shadow:0 8px 14px rgba(0,0,0,.6)">${page}</div>`;
    h += line('Three lines with nobody on them. Point at the three.', 160, 780, 300) + line(picked.length ? `Picked: ${picked.join(', ')}` : '', 240, 780, 300) + key('data-k="<"', 'START OVER', 780, 300, 160);
    return h + shut() + '</div>';
  }
  if (which === 'glass') {
    // His number, drawn backwards on the fogged pane. The cigarette case shows it the right way round.
    const shine = u.said === 'shine';
    h += `<div style="position:absolute;left:200px;top:150px;width:420px;height:300px;background:radial-gradient(circle at 40% 40%,#d9dad8,#9fa3a5);filter:blur(.3px);box-shadow:0 8px 14px rgba(0,0,0,.6)">` +
      `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:150px 'Covered By Your Grace',cursive;color:rgba(40,44,48,.45);transform:scaleX(-1)">212</div></div>`;
    if (shine) h += `<div style="position:absolute;left:660px;top:160px;width:200px;height:110px;border-radius:10px;background:linear-gradient(135deg,#d8d8d8,#8a8a8a 60%,#c9c9c9);box-shadow:0 6px 10px rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;font:64px 'Covered By Your Grace',cursive;color:rgba(30,30,30,.7)">212</div>`;
    else if (n.keepsakes.includes('cigarette-case')) h += key('data-k="shine"', 'HOLD THE CASE TO IT', 660, 190, 240);
    h += line('The number:', 330, 660, 300) + boxes(u, 3, 660, 370) + digits(660, 450);
    return h + shut() + '</div>';
  }
  if (which === 'transcript') {
    if (!pr.rooms.includes('glass')) return h + line('Twelve hundred pages. I could read them all again. I don’t know which one I’m looking for.', 170) + shut() + '</div>';
    h += line('The page:', 200, 200, 300) + boxes(u, 3, 200, 240) + digits(200, 320);
    return h + shut() + '</div>';
  }
  const ready = (['book', 'glass', 'transcript'] as const).every((x) => pr.rooms.includes(x));
  h += ready ? key('data-k="pull"', 'SLIT THE LINING', 540, 260, 260) : line('A silver case. E.P. & Sons inside the lid. It’s only a lining. Not yet.', 220);
  return h + shut() + '</div>';
}

/** The attorney room at 10:00: the two envelopes, and the four things in the room. */
export function attorneyHtml(n: Night): string {
  const pr = n.run.pruitt!, pn = n.pruitt!;
  let h = '<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">' + stamp('THE ATTORNEY ROOM', 200, 40, -1, 18) +
    line(ATTORNEY_ROOM[Math.min(n.run.loop, ATTORNEY_ROOM.length) - 1]!, 84, 200, 880);
  const env = (k: 'deacon' | 'friend', t: string, what: string, x: number, taken: boolean): string =>
    `<button data-act="p-envelope" data-k="${k}" style="position:absolute;left:${x}px;top:530px;width:400px;padding:12px 16px;border:0;text-align:left;cursor:${taken ? 'default' : 'pointer'};background:${taken ? '#6b675f' : '#cbbf9f'};color:#17140f;rotate:${k === 'deacon' ? -1.2 : 1}deg;box-shadow:0 8px 14px rgba(0,0,0,.6);font-family:'Courier Prime',monospace;font-size:14px;line-height:19px">` +
    `<b style="font-family:'Top Secret','Courier New',monospace;font-size:17px">${t}${taken ? ' [IN MY COAT]' : ''}</b><br>${esc(what)}</button>`;
  PRUITT_RIDDLES.forEach((w, i) => {
    const row = ROW[w], open = pr.rooms.includes(w);
    h += `<button data-act="open" data-what="priddle-${w}" style="position:absolute;left:${200 + (i % 2) * 450}px;top:${214 + Math.floor(i / 2) * 150}px;width:400px;min-height:120px;padding:14px 18px;border:0;text-align:left;cursor:pointer;background:#a39d92;color:#17140f;rotate:${[-1.5, 1, 0.8, -1][i]}deg;box-shadow:0 8px 14px rgba(0,0,0,.6);font-family:'Courier Prime',monospace;font-size:14px;line-height:20px">` +
      `<b style="font-family:'Top Secret','Courier New',monospace;font-size:18px">${NAME[w]}${open ? ' [OPEN]' : ''}</b><br>${esc(open ? row[2]! : row[1]!)}</button>`;
  });
  if (!opened(n.run, 'second')) return h + shut('[OUT TO THE STREET]') + '</div>'; // the two columns come on loop 2
  h += env('deacon', 'THE DEACON’S ENVELOPE', `From the pier, thicker than usual. $${PRUITT.deaconEnvelope.cash}. It goes on his books.`, 200, !!pn.deaconEnv);
  h += env('friend', 'THE FRIEND’S ENVELOPE', `Under the door, typed. $${PRUITT.friendEnvelope.cash}. The friend pays for the filings.`, 650, !!pn.friendEnv);
  return h + shut('[OUT TO THE STREET]') + '</div>';
}

/** Pruitt's case board: the seven sealed facts as index cards. Sealed, his narration stops short of the fact
 *  (SEALED_LINE); once a suspect has said it in their own words, Crane's line is typed in and stamped ON THE RECORD.
 *  Beside them the SAY IT note: breaking privilege, which only happens at the judge's house at five. */
export function pruittCaseHtml(n: Night): string {
  const rec = n.run.pruitt?.record ?? [];
  const cards = SEALED_FACTS.map((f, i) => {
    const on = rec.includes(f.n), x = 150 + (i % 4) * 250, y = 120 + Math.floor(i / 4) * 250, r = [-2, 1.5, -1, 2.5, 1, -2.5, 1.5][i];
    return `<div class="pcase-c${on ? ' on' : ''}" style="left:${x}px;top:${y}px;rotate:${r}deg"><i>FACT ${f.n}</i>` +
      `<p>${esc(on ? `“${f.crane}”` : SEALED_LINE[f.n] ?? '')}</p>${on ? '<b>ON THE RECORD</b>' : '<b class="sealed">SEALED</b>'}</div>`;
  }).join('');
  const say = `<div class="pcase-say" title="${esc(SAY_IT['Hover note'] ?? '')}"><b>SAY IT</b><span>${esc(SAY_IT['First press, a confirm'] ?? '')}</span><em>At the judge’s house, at five. Not before.</em></div>`;
  return `<div class="ov pcase"><div class="pcase-head">PEOPLE v. ABRAMS · ${rec.length} OF ${FACT_COUNT} ON THE RECORD</div>${cards}${say}` +
    '<button class="pbtn pcase-back" data-act="close">BACK</button></div>';
}
