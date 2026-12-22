// Kessler's office: four riddles in a chain (Gameplay.md, Kessler's office). Each opens as a sheet over
// the room, from its spot: the shelf crossword, the wall safe, the corner cabinet, the loose floorboard.
// The room opens one by setting the overlay to "riddle-<which>" (data-act="open" data-what="riddle-safe").
// No prompts: what's written on the objects is the only guide.
import { CABINET_FRAMES, MATCH_SETS, matchSetDone, RIDDLES, sideNow, sideOffer, solved, type Night, type Riddle } from '../../engine/night';
import { esc } from '../util';
import { OWED, SIDE_CASE, SIDE_CASES } from '../../data/sides';
import { KEEPSAKE, NIGHT, STOP_NAME } from '../../data/night';
import { printOf } from '../night';

export interface RiddleUi { input: string; /** What the phone said on the last call. */ said?: string }
export const newRiddleUi = (): RiddleUi => ({ input: '' });

const DIAL: [string, string][] = [['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PRS'], ['8', 'TUV'], ['9', 'WXY'], ['0', 'OPER']];
// Where each cabinet frame was taken: places Kessler walks through on the night.
const FRAME_PRINT = ['jazz', 'pub', 'hotel', 'waterfront'] as const;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const stamp = (t: string, x: number, y: number, r = -2, size = 15): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;rotate:${r}deg;padding:5px 9px 3px;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:${size}px;color:#151515;filter:drop-shadow(0 4px 5px rgba(0,0,0,.65))">${t}</div>`;
const key = (act: string, data: string, t: string, x: number, y: number, w = 52, extra = ''): string =>
  `<button data-act="${act}" ${data} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:46px;border:0;cursor:pointer;background:#9a9a9a;font-family:'Top Secret','Courier New',monospace;font-size:18px;color:#151515;padding:0;text-align:center;clip-path:polygon(2% 4%,98% 1%,99% 96%,1% 99%);${extra}">${t}</button>`;
const line = (t: string, y = 120): string =>
  `<div style="position:absolute;left:200px;top:${y}px;width:880px;font-family:'Courier Prime',monospace;font-size:17px;line-height:25px;color:#c9c1b0">${esc(t)}</div>`;

/** The sheet for one riddle. */
export function riddleHtml(n: Night, which: Riddle, u: RiddleUi): string {
  const at = RIDDLES.indexOf(which), open = solved(n.run, which), ready = at === 0 || solved(n.run, RIDDLES[at - 1]!);
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">`;
  const shut = `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[LEAVE IT]</button>`;
  if (open) return h + line(DONE[which]) + shut + '</div>';
  if (!ready) return h + line(STUCK[which]) + shut + '</div>';

  if (which === 'crossword') {
    h += stamp('THE BAY COURIER  ·  CROSSWORD', 200, 60, -1, 17) +
      line('One clue is circled in pencil, in a hand I almost know: 14 Across. Falls on this city every night and never runs dry. (4)', 130) +
      line('Under it, smaller: “Dial it.”', 190);
    for (let i = 0; i < 4; i++) h += `<div style="position:absolute;left:${520 + i * 62}px;top:250px;width:54px;height:54px;background:#cfc8b8;box-shadow:inset 0 0 0 2px #2a2a2a;font-family:'Top Secret','Courier New',monospace;font-size:34px;line-height:58px;text-align:center;color:#151515">${esc(u.input[i] ?? '')}</div>`;
    LETTERS.forEach((l, i) => { h += key('riddle-key', `data-k="${l}"`, l, 236 + (i % 13) * 62, 340 + Math.floor(i / 13) * 56); });
    h += key('riddle-key', 'data-k="<"', 'RUB OUT', 470, 470, 150) + key('riddle-try', `data-which="crossword"`, 'PENCIL IT IN', 640, 470, 170);
  }
  if (which === 'safe') {
    h += stamp('WALL SAFE', 200, 60) + line('A wall safe behind the coat hook. Someone glued an old telephone dial over the lock, letters and all.', 130);
    DIAL.forEach(([d, ls], i) => {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2, x = Math.round(640 + Math.cos(a) * 150 - 32), y = Math.round(390 + Math.sin(a) * 150 - 32);
      h += `<button data-act="riddle-key" data-k="${d}" aria-label="dial ${d} ${ls}" style="position:absolute;left:${x}px;top:${y}px;width:64px;height:64px;border-radius:50%;border:0;padding:0;text-align:center;cursor:pointer;background:#b9b2a2;box-shadow:inset 0 0 0 3px #2a2a2a;font-family:'Top Secret','Courier New',monospace;color:#151515"><b style="font-size:22px;display:block;line-height:26px">${d}</b><span style="font-size:10px">${ls}</span></button>`;
    });
    h += `<div style="position:absolute;left:575px;top:360px;width:130px;font-family:'Top Secret','Courier New',monospace;font-size:30px;text-align:center;color:#c9c1b0">${esc(u.input.padEnd(4, '_'))}</div>` +
      key('riddle-key', 'data-k="<"', 'START OVER', 545, 600, 190);
  }
  if (which === 'cabinet') {
    h += stamp('CORNER CABINET', 200, 60) + line('The brass key turns. Inside, a strip of four frames cut apart, each with a clock somewhere in the picture. The strip only goes back in the sleeve one way.', 130);
    CABINET_FRAMES.forEach((f, i) => {
      const pos = u.input.split(',').filter(Boolean).indexOf(f.id);
      h += `<button data-act="riddle-key" data-k="${f.id}" aria-label="frame with a clock at ${f.label}" style="position:absolute;left:${300 + i * 175}px;top:260px;width:150px;height:130px;border:0;cursor:pointer;background:#222;padding:8px;rotate:${[-2, 1, -1, 2][i]}deg;${pos >= 0 ? 'outline:3px solid #c9c1b0;' : ''}">` +
        `<img src="${printOf(FRAME_PRINT[i]!)}" alt="" style="width:134px;height:84px;object-fit:cover;filter:grayscale(1) brightness(.8)">` +
        `<span style="display:block;margin-top:6px;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#c9c1b0">[${f.label}]${pos >= 0 ? `  ${pos + 1}` : ''}</span></button>`;
    });
    h += key('riddle-key', 'data-k="<"', 'TAKE THEM BACK OUT', 520, 470, 240);
  }
  if (which === 'floor') {
    h += stamp('UNDER THE TABLE', 200, 60) + line('One board under the table sits a hair higher than the rest. The screwdriver from the cabinet fits the gap.', 130) +
      key('riddle-try', 'data-which="floor"', 'PRY IT UP', 560, 300, 170);
  }
  return h + shut + '</div>';
}

const DONE: Record<Riddle, string> = {
  crossword: 'The crossword is filled in. The street map it was folded around is pinned on the wall now.',
  safe: 'The safe hangs open. Nothing left in it but the smell of old money.',
  cabinet: 'The cabinet is open. The strip is back in its sleeve, in order.',
  floor: 'The board is up. Whatever was under it is in my pocket now.',
};
const STUCK: Record<Riddle, string> = {
  crossword: '',
  safe: 'A wall safe behind the coat hook. Four numbers, and I don’t have them.',
  cabinet: 'The corner cabinet is locked. A small brass keyhole.',
  floor: 'One board sits a hair higher than the rest. My fingers won’t get under it.',
};

/** What a tap on the sheet adds to the answer, and when it is ready to try. */
export function riddleKey(which: Riddle, u: RiddleUi, k: string): 'try' | null {
  if (k === '<') { u.input = ''; return null; }
  if (which === 'crossword') { if (u.input.length < 4) u.input += k; return null; }
  if (which === 'safe') { u.input += k; return u.input.length >= 4 ? 'try' : null; }
  if (which === 'cabinet') {
    const got = u.input.split(',').filter(Boolean);
    if (!got.includes(k)) got.push(k);
    u.input = got.join(',');
    return got.length >= 4 ? 'try' : null;
  }
  return null;
}

// ---------- side cases: the note under the office door (Gameplay.md, Side cases) ----------

/** The note under the door, and once read, the case so far. Opened as the overlay "side-note". */
export function sideNoteHtml(n: Night): string {
  // Dec 13: at dawn, the clippings on the desk. Pin one to chase tonight.
  const offer = n.mode.m === 'map' ? sideOffer(n.run) : [];
  if (offer.length) {
    const now = sideNow(n.run), xs = offer.length === 3 ? [70, 456, 842] : offer.length === 2 ? [263, 649] : [456];
    return `<div class="office rp-clips"><h2>THE MORNING PAPERS</h2><div class="sub">Clipped and left on the desk. PIN IT to chase one: its lead turns up at a stop on a later night, then you catch the person at a set stop and hour.</div>` +
      offer.map((cid, i) => {
        const c = SIDE_CASE[cid]!, mine = cid === now && n.run.side?.stage !== 'note';
        return `<div class="rp-clip" style="left:${xs[i]}px;rotate:${[-1.5, 1, -0.6][i]}deg"><span class="pin"></span>${mine ? '<span class="now">[STILL OPEN]</span>' : ''}` +
          `<div class="hd">${esc(c.title)}</div><div class="bd">${esc(c.note)}</div>` +
          `<button data-act="side-pin" data-id="${cid}" aria-label="pin ${esc(c.title.toLowerCase())} and chase it tonight">PIN IT</button></div>`;
      }).join('') + `<button class="shut" data-act="close">[NOT TONIGHT]</button></div>`;
  }
  const id = sideNow(n.run), sr = n.run.side, c = id ? SIDE_CASE[id] : undefined;
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">`;
  const shut = `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[LEAVE IT]</button>`;
  if (!c || !sr) return h + line('Nothing under the door tonight. Just the draft.') + shut + '</div>';
  h += `<div style="position:absolute;left:330px;top:90px;width:620px;min-height:300px;padding:34px 40px;rotate:-1.5deg;background:#d9d2c2;box-shadow:0 12px 30px rgba(0,0,0,.7);font-family:'Courier Prime',monospace;font-size:18px;line-height:27px;color:#1b1b1b;white-space:pre-line">` +
    `<div style="font-family:'Top Secret','Courier New',monospace;font-size:20px;margin-bottom:18px">${esc(c.title)}</div>${esc(c.note)}` +
    (sr.stage === 'clue' ? `<div style="margin-top:22px;font-family:'Reenie Beanie','Courier Prime',cursive;font-size:27px;line-height:29px;color:#2a2a6a">${esc(c.clue)}</div>` : '') + '</div>';
  if (sr.stage === 'note') h += key('side-read', '', 'TAKE IT', 565, 470, 150);
  return h + shut + '</div>';
}

/** The small index card in a corner of the case board, for the side case that's open. */
export function sideCardHtml(n: Night | null): string {
  const id = n && sideNow(n.run), sr = n?.run.side, c = id ? SIDE_CASE[id] : undefined;
  if (!c || !sr || sr.stage === 'note') return '';
  const clock = (m: number) => { const t = 22 * 60 + m, h = Math.floor(t / 60) % 24; return `${((h + 11) % 12) + 1}:${String(t % 60).padStart(2, '0')}`; };
  return `<div class="side-card" style="position:absolute;right:34px;top:236px;width:220px;padding:12px 14px;rotate:2deg;background:#d9d2c2;box-shadow:0 8px 18px rgba(0,0,0,.7);font-family:'Courier Prime',monospace;font-size:13px;line-height:17px;color:#1b1b1b;z-index:5">` +
    `<div style="font-family:'Top Secret','Courier New',monospace;font-size:14px;margin-bottom:6px">[SIDE] ${esc(c.title)}</div>` +
    (sr.stage === 'clue' ? `<div style="font-family:'Reenie Beanie','Courier Prime',cursive;font-size:21px;line-height:21px;color:#2a2a6a">${esc(STOP_NAME[c.catchAt])}, ${clock(c.from)} to ${clock(c.to)}</div>` : '<div>No lead yet.</div>') + '</div>';
}

/** Favors owed by closed side cases: a second index card under the side card, one name each; point at one for what it does. */
export function owedCardHtml(n: Night | null): string {
  const ids = (n?.run.owed ?? []).filter((id) => OWED[id]);
  if (!ids.length) return '';
  const top = n && sideNow(n.run) && n.run.side?.stage !== 'note' ? 330 : 236;
  return `<div class="owed-card" style="position:absolute;right:30px;top:${top}px;width:220px;padding:10px 14px;rotate:-1.5deg;background:#e2dccb;box-shadow:0 8px 18px rgba(0,0,0,.7);font-family:'Courier Prime',monospace;font-size:13px;line-height:16px;color:#1b1b1b;z-index:5">` +
    `<div style="font-family:'Top Secret','Courier New',monospace;font-size:14px;margin-bottom:6px">[OWED]</div>` +
    ids.map((id) => `<div title="${esc(OWED[id]!.text)}" style="margin-bottom:3px;cursor:help">${esc(OWED[id]!.name)}</div>`).join('') + '</div>';
}

// ---------- matchbooks: the bowl on his desk (Gameplay.md, Matchbooks). Opened as the overlay "matchbooks". ----------
export function matchbookHtml(n: Night): string {
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">` +
    line('A glass bowl on the desk, full of matchbooks. One from every place I’ve walked into.', 80);
  MATCH_SETS.forEach((set, r) => {
    const done = matchSetDone(n.run, set.id);
    h += `<div style="position:absolute;left:200px;top:${170 + r * 150}px;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#c9c1b0">${esc(set.name.toUpperCase())}${done ? '  [COMPLETE]' : ''}</div>`;
    set.kinds.forEach((k, i) => {
      const have = !!n.run.matchbooks?.includes(k);
      const num = have ? SIDE_CASES.find((c) => c.hidden?.matchbook === k)?.hidden?.number : undefined;
      h += `<div style="position:absolute;left:${200 + i * 170}px;top:${200 + r * 150}px;width:150px;height:84px;rotate:${[-3, 2, -1][i]}deg;${have ? 'background:#b8a98e;box-shadow:0 6px 12px rgba(0,0,0,.6)' : 'border:2px dashed #555'};font-family:'Top Secret','Courier New',monospace;font-size:14px;line-height:84px;text-align:center;color:${have ? '#1b1b1b' : '#555'}">${have ? esc(STOP_NAME[k].toUpperCase()) : '?'}${num ? `<span style="position:absolute;right:8px;bottom:-22px;line-height:20px;font-family:'Reenie Beanie',cursive;font-size:22px;color:#c9c1b0">${num}</span>` : ''}</div>`;
    });
    if (done) h += `<div style="position:absolute;left:730px;top:${210 + r * 150}px;width:420px;font-family:'Reenie Beanie','Courier Prime',cursive;font-size:24px;line-height:26px;color:#c9c1b0">${esc(set.gives)}</div>`;
  });
  return h + `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[PUT IT DOWN]</button></div>`;
}

// ---------- the office phone (Gameplay.md, Matchbook phone numbers). Opened as the overlay "phone". ----------
export function phoneHtml(u: RiddleUi): string {
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">` +
    stamp('THE OFFICE PHONE', 200, 60) + line('Black bakelite, heavy as a brick. Four numbers gets you anywhere in this town.', 130);
  DIAL.forEach(([d, ls], i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2, x = Math.round(640 + Math.cos(a) * 150 - 32), y = Math.round(390 + Math.sin(a) * 150 - 32);
    h += `<button data-act="phone-key" data-k="${d}" aria-label="dial ${d}" style="position:absolute;left:${x}px;top:${y}px;width:64px;height:64px;border-radius:50%;border:0;padding:0;text-align:center;cursor:pointer;background:#b9b2a2;box-shadow:inset 0 0 0 3px #2a2a2a;font-family:'Top Secret','Courier New',monospace;color:#151515"><b style="font-size:22px;display:block;line-height:26px">${d}</b><span style="font-size:10px">${ls}</span></button>`;
  });
  h += `<div style="position:absolute;left:575px;top:360px;width:130px;font-family:'Top Secret','Courier New',monospace;font-size:30px;text-align:center;color:#c9c1b0">${esc(u.input.padEnd(4, '_'))}</div>` +
    key('phone-key', 'data-k="<"', 'HANG UP', 545, 600, 190) +
    (u.said ? `<div style="position:absolute;left:860px;top:250px;width:360px;font-family:'Reenie Beanie','Courier Prime',cursive;font-size:25px;line-height:28px;color:#e2d9c6">${esc(u.said)}</div>` : '');
  return h + `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[PUT IT DOWN]</button></div>`;
}

// ---------- the phone booth's call (opens by itself when the booth rings). Overlay "call". ----------
export function callHtml(n: Night): string {
  const c = n.call;
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">` + stamp('THE PHONE BOOTH', 200, 60);
  if (!c) return h + line('The line is dead.') + `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[LEAVE IT]</button></div>`;
  h += `<div style="position:absolute;left:260px;top:170px;width:760px;font-family:'Reenie Beanie','Courier Prime',cursive;font-size:30px;line-height:34px;color:#e2d9c6">${esc(c.text)}</div>`;
  if (c.lay) h += key('call-answer', 'data-yes="1"', `LAY LOW HERE · ${NIGHT.phoneMinutes} MIN · HEAT −2`, 330, 470, 400) + key('call-answer', 'data-yes="0"', 'HANG UP', 760, 470, 170);
  else if (c.favor) h += key('call-answer', 'data-yes="1"', 'SAY YES', 430, 470, 170) + key('call-answer', 'data-yes="0"', 'HANG UP', 660, 470, 170);
  else h += key('call-answer', 'data-yes="0"', 'HANG UP', 555, 470, 170);
  return h + '</div>';
}

// ---------- the office shelf: one unlocked keepsake goes out with him from 10:00. Overlay "shelf". ----------
export function shelfHtml(n: Night): string {
  const got = n.run.unlocked ?? [];
  let h = `<div class="office" style="position:absolute;inset:0;background:rgba(10,10,10,.94);z-index:30">` + stamp('THE SHELF BY THE DOOR', 200, 60) +
    line(got.length ? 'Things I’ve won back. One can come with me tonight, if I leave room in my pockets.' : 'An empty shelf. Nothing on it worth carrying yet.', 130);
  got.forEach((id, i) => {
    const on = n.run.carry === id;
    h += `<div style="position:absolute;left:${220 + (i % 4) * 230}px;top:${230 + Math.floor(i / 4) * 170}px;width:200px;font-family:'Courier Prime',monospace;font-size:14px;line-height:19px;color:#c9c1b0">` +
      `<div style="font-family:'Top Secret','Courier New',monospace;font-size:16px;margin-bottom:6px">${esc((KEEPSAKE[id]?.name ?? id).toUpperCase())}</div>${esc(KEEPSAKE[id]?.text ?? '')}</div>` +
      key('carry', `data-id="${on ? '' : id}"`, on ? 'PUT IT BACK' : 'TAKE IT', 220 + (i % 4) * 230, 330 + Math.floor(i / 4) * 170, 170, on ? 'background:#d8d0bd;' : '');
  });
  return h + `<button data-act="close" style="position:absolute;left:1110px;top:640px;padding:6px 12px 4px;border:0;cursor:pointer;background:#a4a4a4;font-family:'Top Secret','Courier New',monospace;font-size:16px;color:#151515">[LEAVE IT]</button></div>`;
}
