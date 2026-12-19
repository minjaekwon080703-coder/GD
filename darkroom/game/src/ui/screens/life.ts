// Kessler's office comes alive (Dec 19, data/life.ts): the sheets the room opens (the desk drawer, the bench, the
// cat's door, the Pressure nails) and what the room is told on the night screen (data-life).
import { CARDS } from '../../data/cards';
import { BENCH_TEXT, CAT_DEALS, CAT_DOOR_TEXT, DRAWER_TEXT, LIFE, MARK_LINE, PRESSURE, PRESSURE_TEXT } from '../../data/life';
import { benchReady, drawerShown, lifeOn, type Night } from '../../engine/night';
import { looseCardHtml } from '../card';
import { catHtml } from '../cat';
import { esc } from '../util';

/** What the sheets keep between redraws. */
export interface LifeUi { wheels: number[]; pick: number | null; t0: number; said: string }
export const newLifeUi = (): LifeUi => ({ wheels: [0, 0, 0], pick: null, t0: 0, said: '' });

const sheet = (bg = 'rgba(10,10,10,.95)'): string => `<div class="office life-sheet" style="position:absolute;inset:0;background:${bg};z-index:30">`;
const stamp = (t: string, x: number, y: number, r = -2): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;rotate:${r}deg;padding:6px 12px 4px;background:#d8d0bd;font-family:'Top Secret','Courier New',monospace;font-size:20px;color:#151515;filter:drop-shadow(0 4px 5px rgba(0,0,0,.65))">${t}</div>`;
const line = (t: string, y: number, x = 200, w = 880, size = 21): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;font-family:'Courier Prime',monospace;font-size:${size}px;line-height:${Math.round(size * 1.4)}px;color:#efe8d8">${esc(t)}</div>`;
const btn = (act: string, data: string, t: string, x: number, y: number, w = 200, extra = ''): string =>
  `<button data-act="${act}" ${data} style="position:absolute;left:${x}px;top:${y}px;width:${w}px;min-height:50px;border:0;cursor:pointer;background:#d8d0bd;font-family:'Top Secret','Courier New',monospace;font-size:20px;color:#151515;padding:4px 8px 2px;text-align:center;clip-path:polygon(2% 4%,98% 1%,99% 96%,1% 99%);${extra}">${t}</button>`;
const leave = (t = '[LEAVE IT]'): string => `<button data-act="close" style="position:absolute;left:1090px;top:636px;padding:8px 14px 5px;border:0;cursor:pointer;background:#d8d0bd;font-family:'Top Secret','Courier New',monospace;font-size:20px;color:#151515">${t}</button>`;
const card = (id: string, x: number, y: number, seed: number, up = false, s = 0.8, extra = ''): string =>
  `<div style="position:absolute;left:${x}px;top:${y}px;width:${Math.round(200 * s)}px;height:${Math.round(300 * s)}px;${extra}"><div style="transform:scale(${s});transform-origin:0 0;width:200px;height:300px;pointer-events:none">${looseCardHtml(id, seed, up)}</div></div>`;

// ---- the desk drawer: three brass wheels, the scraps found so far pinned beside it
export function drawerHtml(n: Night, u: LifeUi): string {
  let h = sheet() + stamp(DRAWER_TEXT.name.toUpperCase(), 200, 60);
  const d = n.run.drawer;
  if (d?.card) return h + line(DRAWER_TEXT.done(CARDS[d.card]?.name ?? d.card), 140) + card(d.card, 540, 230, 31) + leave() + '</div>';
  if (d) {
    h += line(DRAWER_TEXT.open, 130);
    d.offer.forEach((id, i) => { h += card(id, 250 + i * 270, 210, 40 + i) + btn('drawer-take', `data-i="${i}"`, 'TAKE THIS ONE', 250 + i * 270, 470, 160); });
    return h + leave() + '</div>';
  }
  h += line(DRAWER_TEXT.sheet, 130);
  u.wheels.forEach((v, i) => {
    const x = 460 + i * 130;
    h += btn('drawer-wheel', `data-i="${i}" data-d="1" aria-label="turn wheel ${i + 1} up"`, '▲', x, 240, 100) +
      `<div style="position:absolute;left:${x}px;top:300px;width:100px;height:96px;background:linear-gradient(#5a4a2a,#b89a5a 40%,#e2cc8a 50%,#b89a5a 60%,#5a4a2a);box-shadow:inset 0 0 0 3px #2a2216;font-family:'Top Secret','Courier New',monospace;font-size:60px;line-height:100px;text-align:center;color:#151515">${v}</div>` +
      btn('drawer-wheel', `data-i="${i}" data-d="-1" aria-label="turn wheel ${i + 1} down"`, '▼', x, 406, 100);
  });
  h += btn('drawer-try', '', 'PULL THE DRAWER', 520, 490, 240);
  const k = n.run.scraps ?? 0;
  if (k) h += `<div style="position:absolute;left:880px;top:270px;width:240px;padding:16px 14px 12px;rotate:3deg;background:#e4dcc6;clip-path:polygon(0 6%,96% 0,100% 88%,4% 100%);font-family:'Reenie Beanie','Courier New',cursive;font-size:44px;line-height:46px;color:#1b1b1b;text-align:center;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))">${esc(drawerShown(n))}<div style="font-family:'Courier Prime',monospace;font-size:16px;line-height:20px">${k} of 3 scraps</div></div>`;
  if (u.said) h += line(u.said, 580, 200, 880, 20);
  return h + leave() + '</div>';
}

// ---- the bench: pick a kept card, then pull the print out of the developer when it looks right
export function benchHtml(n: Night, u: LifeUi, now: number): string {
  let h = sheet('rgba(14,4,3,.95)') + stamp('THE ENLARGER', 200, 60);
  const kept = n.run.kept ?? [];
  if (u.said) return h + line(u.said, 160) + leave() + '</div>';
  if (!benchReady(n)) return h + line(kept.length ? BENCH_TEXT.used : BENCH_TEXT.none, 160) + leave() + '</div>';
  if (u.pick === null) {
    h += line(BENCH_TEXT.pick, 130);
    kept.forEach((id, i) => {
      const can = !n.run.keptUp?.[i] && CARDS[id]?.canUpgrade !== false;
      h += card(id, 280 + i * 260, 210, 50 + i, !!n.run.keptUp?.[i], 0.8, can ? '' : 'opacity:.45');
      if (can) h += btn('bench-pick', `data-i="${i}"`, 'PRINT THIS ONE', 280 + i * 260, 470, 160);
    });
    return h + leave() + '</div>';
  }
  const id = kept[u.pick]!, at = Math.max(0, now - u.t0);
  // the tray under the safelight; the print comes up from white, sharpens, then goes on darkening to black
  h += line(`${CARDS[id]?.name ?? id}. Watch it come up.`, 130) +
    `<div style="position:absolute;left:390px;top:190px;width:500px;height:360px;border-radius:10px;background:radial-gradient(ellipse at 50% 40%,#3a0c08,#120302 75%);box-shadow:inset 0 0 0 6px #6a645a,inset 0 0 40px rgba(0,0,0,.9)"></div>` +
    `<div class="life-print" style="position:absolute;left:560px;top:225px;width:160px;height:240px;animation:life-develop ${LIFE.developMs}ms linear forwards;animation-delay:-${at}ms">` +
    `<div style="transform:scale(.8);transform-origin:0 0;width:200px;height:300px;pointer-events:none">${looseCardHtml(id, 60, true)}</div></div>` +
    btn('bench-pull', '', BENCH_TEXT.pull, 530, 576, 220);
  return h + leave('[LET IT GO]') + '</div>';
}
/** Was the print pulled in time? -1 too soon, 0 right, 1 too late. */
export const benchVerdict = (u: LifeUi, now: number): -1 | 0 | 1 => {
  const k = (now - u.t0) / LIFE.developMs;
  return k < LIFE.sweet[0] ? -1 : k > LIFE.sweet[1] ? 1 : 0;
};

// ---- the cat's door: a small dark room, the cat, two deals
export function catDoorHtml(n: Night): string {
  let h = sheet('rgba(4,3,3,.97)') + stamp('BEHIND THE WALL', 200, 60, 2);
  if (n.catDoor !== 'open') return h + line(CAT_DOOR_TEXT.left, 160) + leave() + '</div>';
  h += `<div style="position:absolute;left:150px;top:170px;width:260px;height:300px">${catHtml('', ['front', 'sit', 'beckon'])}</div>` +
    line(CAT_DOOR_TEXT.hello, 140, 440, 700, 23);
  (n.catDeals ?? []).forEach((id, i) => {
    const d = CAT_DEALS.find((x) => x.id === id)!;
    const y = 260 + i * 150;
    h += `<div style="position:absolute;left:440px;top:${y}px;width:470px;font-family:'Courier Prime',monospace;font-size:20px;line-height:27px;color:#efe8d8"><b style="font-family:'Top Secret','Courier New',monospace;font-size:22px;color:#fff">${esc(d.give)}</b><br><i style="color:#c9bfa9">${esc(d.line)}</i></div>` +
      btn('cat-deal', `data-id="${id}"`, 'SHAKE ON IT', 930, y + 6, 180);
  });
  return h + btn('cat-deal', 'data-id=""', CAT_DOOR_TEXT.walk, 440, 590, 220) + '</div>';
}

// ---- Pressure: the nails on the wall by the door; a level is picked before the first step of a new case
export function pressureHtml(n: Night, max: number): string {
  let h = sheet() + stamp(PRESSURE_TEXT.board.toUpperCase(), 200, 60);
  const lvl = n.run.pressure ?? 0, canPick = n.run.loop === 1 && n.row === 0 && n.clock === 0 && n.mode.m === 'map';
  h += line(max ? (canPick ? PRESSURE_TEXT.pick : PRESSURE_TEXT.only) : PRESSURE_TEXT.locked, 120);
  if (max && canPick) for (let l = 0; l <= max; l++) h += btn('pressure-pick', `data-l="${l}"`, l === 0 ? 'NONE' : String(l), 200 + l * 82, 200, 70, l === lvl ? 'background:#fff;outline:3px solid #b04a44;' : '');
  PRESSURE.slice(0, Math.max(lvl, 0)).forEach((p, i) => {
    h += `<div style="position:absolute;left:${200 + (i % 5) * 180}px;top:${290 + Math.floor(i / 5) * 160}px;width:166px;min-height:130px;padding:10px 10px 8px;rotate:${[-2, 1.5, -1, 2, -1.5][i % 5]}deg;background:#e4dcc6;font-family:'Courier Prime',monospace;font-size:16px;line-height:20px;color:#151515;filter:drop-shadow(0 5px 6px rgba(0,0,0,.6))"><b style="font-family:'Top Secret','Courier New',monospace;font-size:17px">${i + 1}. ${esc(p.name)}</b><br>${esc(p.text)}</div>`;
  });
  if (!lvl) h += line(PRESSURE_TEXT.none, 300);
  return h + leave() + '</div>';
}

/** What the 3D office is told (the night screen's data-life): Kessler's only. */
export function lifeData(n: Night): string {
  if (!LIFE.on || (n.run.hero ?? 'kessler') !== 'kessler') return '';
  const marks = lifeOn(n.run, 'remembers') ? (n.run.marks ?? []).map((m) => ({
    k: m.k, line: m.k === 'pin' ? MARK_LINE.pin(m.what ?? 'Somebody', m.loop) : m.k === 'ash' ? MARK_LINE.ash(CARDS[m.what ?? '']?.name ?? 'A card', m.loop) : MARK_LINE.bottle(m.loop), card: m.k === 'ash' ? m.what : undefined,
  })) : [];
  return JSON.stringify({
    loop: n.run.loop, tally: lifeOn(n.run, 'remembers') ? n.run.loop - 1 : 0, tallyLine: MARK_LINE.tally(n.run.loop - 1), marks,
    drawer: lifeOn(n.run, 'drawer') ? (n.run.drawer?.card ? 'done' : n.run.drawer ? 'open' : 'locked') : '',
    bench: benchReady(n) ? 1 : 0,
    door: n.catDoor === 'open' && n.row === 0 && n.mode.m === 'map' ? 1 : 0,
    pressure: n.run.pressure ?? 0,
  });
}
