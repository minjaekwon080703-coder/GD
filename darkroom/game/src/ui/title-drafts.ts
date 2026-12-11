// DRAFTS of a refreshed title screen, shown with ?ttl=a / ?ttl=b / ?ttl=c. Not the final build: one of these is picked,
// then built properly and this file goes away.
import { HERO_PZ } from './hero-pz';

const PICK = (/[?&]ttl=([abc])\b/.exec(window.location.search) ?? [])[1] ?? '';

/** A hero's coat + head as they sit on the rig, cropped to the chest up, `h` px tall. */
function bust(hero: string, h: number): string {
  const f = (v: number): string => (+v.toFixed(2)).toString();
  let parts: { url: string; bg: string; r: [number, number, number, number] }[] = [];
  if (hero === 'kessler') {
    parts = [
      { url: 'game/kessler/coat.webp', bg: '', r: [150, 191, 296, 260] },
      { url: 'game/kessler/head.webp', bg: '', r: [244, 121, 115, 136] },
      { url: 'game/kessler/hat.webp', bg: '', r: [224, 52, 164, 121] },
    ];
  } else {
    const a = HERO_PZ[hero];
    if (!a) return '';
    for (const n of ['coat', 'head']) {
      const r = a.r[n], p = a.p[n];
      if (!r || !p) continue;
      parts.push({ url: a.url, bg: `${p[0]},${p[1]},${p[2]},${p[3]},${a.w},${a.h}`, r });
    }
  }
  const x0 = Math.min(...parts.map((q) => q.r[0])), x1 = Math.max(...parts.map((q) => q.r[0] + q.r[2]));
  const y0 = Math.min(...parts.map((q) => q.r[1])), y1 = y0 + (x1 - x0) * 1.05;   // a square-ish crop: head and shoulders
  const s = h / (y1 - y0);
  const kids = parts.map((q) => {
    const [rx, ry, rw, rh] = q.r;
    let bg = `background:url(${q.url}) 0 0 / 100% 100% no-repeat`;
    if (q.bg) {
      const [px, py, pw, ph, aw, ah] = q.bg.split(',').map(Number) as [number, number, number, number, number, number];
      bg = `background:url(${q.url}) ${f(-px * rw / pw * s)}px ${f(-py * rh / ph * s)}px / ${f(aw * rw / pw * s)}px ${f(ah * rh / ph * s)}px no-repeat`;
    }
    return `<i style="position:absolute;left:${f((rx - x0) * s)}px;top:${f((ry - y0) * s)}px;width:${f(rw * s)}px;height:${f(rh * s)}px;${bg}"></i>`;
  }).join('');
  return `<i class="bust" style="position:relative;display:block;overflow:hidden;width:${f((x1 - x0) * s)}px;height:${f(h)}px">${kids}</i>`;
}

const HEROES: [string, string, string][] = [
  ['kessler', 'KESSLER', 'THE LARK CASE'], ['ray', 'DOYLE', 'SUSPENDED'], ['nora', 'MALONE', 'THE BOOKS'],
  ['john', 'DOE', 'PICKUP ORDER'], ['pruitt', 'PRUITT', 'PEOPLE v. ABRAMS'],
];

const CSS = `
#ttl.d-a, #ttl.d-b, #ttl.d-c { isolation:isolate; }
#ttl.d-b > div:nth-child(-n+5), #ttl.d-c > div:nth-child(-n+5) { z-index:3; }
#ttl.d-b > div:nth-child(5), #ttl.d-c > div:nth-child(5) { z-index:4; }
.dr-room, .dr-desk, .dr-lamp, .dr-dust, .dr-pool, .dr-file { z-index:1; }
.dr-pool { z-index:2; }
#ttl .dr-print { position:absolute; padding:8px 8px 22px; background:#d8cdb2; box-shadow:0 14px 14px rgba(0,0,0,.7); transform-origin:50% 0; }
#ttl .dr-print .ph { width:104px; height:110px; background:radial-gradient(ellipse 80% 70% at 50% 35%, #6d665a, #26231f); overflow:hidden; display:flex; justify-content:center; align-items:flex-end; filter:grayscale(1) contrast(1.15) sepia(.25); }
#ttl .dr-print .nm { position:absolute; left:0; right:0; bottom:4px; text-align:center; font:13px 'Courier Prime','Courier New',monospace; letter-spacing:2px; color:#2a241d; }
#ttl .dr-peg { position:absolute; width:12px; height:30px; background:#5c5245; top:-14px; left:50%; margin-left:-6px; }
#ttl.d-a > div:nth-child(3) { display:none; }
#ttl.d-a .dr-cone { position:absolute; inset:0; pointer-events:none; mix-blend-mode:soft-light;
  background: radial-gradient(ellipse 48% 60% at 40% 30%, rgba(246,232,190,.95), rgba(233,220,184,.35) 55%, rgba(0,0,0,0) 80%); }
#ttl.d-a .dr-clip { position:absolute; width:150px; padding:9px 10px; background:#cfc6b0; color:#1c1c1c; box-shadow:0 14px 14px rgba(0,0,0,.7); transform-origin:50% 0; }
#ttl.d-a .dr-clip b { display:block; font:400 11px 'Top Secret','Courier New',monospace; letter-spacing:1px; text-align:center; border-bottom:1px solid #1c1c1c; padding-bottom:3px; }
#ttl.d-a .dr-clip strong { display:block; font:400 18px/1 'Top Secret','Courier New',monospace; text-align:center; margin-top:6px; }
#ttl.d-a .dr-clip i { display:block; height:3px; background:#666; margin-top:5px; }

#ttl.d-b > div:nth-child(1), #ttl.d-b > div:nth-child(2), #ttl.d-b > div:nth-child(3) { display:none; }
#ttl.d-b .dr-room { position:absolute; inset:-20px; background:url(game/title/draft/room.png) 50% 50% / cover; filter:brightness(.9) contrast(1.05); }
#ttl.d-b .dr-dust { position:absolute; inset:0; pointer-events:none; background:linear-gradient(180deg, rgba(0,0,0,.0) 55%, rgba(8,6,4,.92) 92%); }
#ttl.d-b > div:nth-child(4) > div { left:auto !important; right:0; top:auto !important; bottom:54px; width:100%; align-items:center !important; }
#ttl.d-b > div:nth-child(4) > div > div:first-child { transform:rotate(-1.5deg) scale(.8) !important; margin-bottom:-6px; }
#ttl.d-b .dr-lamp { position:absolute; left:930px; top:-10px; width:520px; height:740px; pointer-events:none; mix-blend-mode:screen; opacity:.5;
  background: conic-gradient(from 196deg at 72px 0, rgba(0,0,0,0) 0deg, rgba(240,224,180,.38) 10deg, rgba(240,224,180,.38) 26deg, rgba(0,0,0,0) 36deg); }

#ttl.d-c > div:nth-child(1), #ttl.d-c > div:nth-child(2), #ttl.d-c > div:nth-child(3) { display:none; }
#ttl.d-c .dr-desk { position:absolute; inset:-30px; background:url(game/back/planks.webp) 0 0 / 520px auto; filter:brightness(.42) sepia(.35); }
#ttl.d-c .dr-pool { position:absolute; inset:0; pointer-events:none;
  background: radial-gradient(ellipse 46% 58% at 52% 40%, rgba(246,232,190,.42), rgba(233,220,184,.12) 50%, rgba(0,0,0,.6) 100%); }
#ttl.d-c .dr-file { position:absolute; width:208px; height:258px; background:#c8b98f; box-shadow:0 16px 18px rgba(0,0,0,.75); padding:16px 14px; box-sizing:border-box; }
#ttl.d-c .dr-file .tab { position:absolute; left:16px; top:-20px; padding:3px 12px; background:#c8b98f; font:11px 'Courier Prime','Courier New',monospace; letter-spacing:2px; color:#2a241d; }
#ttl.d-c .dr-file .t { font:400 15px 'Top Secret','Courier New',monospace; letter-spacing:1px; color:#2a241d; }
#ttl.d-c .dr-file .dr-print { position:absolute; right:12px; bottom:14px; transform:rotate(4deg); padding:6px 6px 8px; }
#ttl.d-c .dr-file .dr-print .ph { width:104px; height:110px; }
#ttl.d-c .dr-file .ln { height:3px; background:rgba(42,36,29,.45); margin-top:8px; width:70%; }
#ttl.d-c > div:nth-child(4) > div { left:0 !important; top:auto !important; bottom:36px; width:100%; align-items:center !important; }
#ttl.d-c > div:nth-child(4) > div > div:first-child { position:absolute !important; left:330px; top:-430px; transform:rotate(-7deg) scale(1.02) !important; filter:drop-shadow(0 10px 12px rgba(0,0,0,.85)) !important; }
#ttl.d-c > div:nth-child(4) > div > div:first-child > div:first-child { background:rgba(178,178,178,0) !important; }
#ttl.d-c > div:nth-child(4) > div > div:first-child h1 { color:#9c2f2a !important; opacity:.9; font-size:96px !important; border:6px solid #9c2f2a; padding:0 16px; mix-blend-mode:multiply; }
#ttl.d-c > div:nth-child(4) > div > div:first-child > div:not(:first-child) { display:none; }
`;

function draftA(): string {
  // the drying line: five prints, one per playable, with the Abrams clipping in the middle
  const xs = [36, 206, 556, 726, 880], rot = [7, 3, -2, -4, -7], ys = [84, 108, 124, 112, 92];
  let h = '<svg width="1280" height="200" style="position:absolute;left:0;top:0;overflow:visible"><path d="M-20 66 Q 500 170 1010 84" stroke="#5c5c5c" stroke-width="2.2" fill="none"/></svg>';
  HEROES.forEach(([id, name], i) => {
    h += `<div class="dr-print ${i % 2 ? 'swing' : 'sway'}" style="left:${xs[i]}px;top:${ys[i]}px;rotate:${rot[i]}deg"><div class="dr-peg"></div>` +
      `<div class="ph">${bust(id, 110)}</div><div class="nm">${name}</div></div>`;
  });
  h += '<div class="dr-clip sway" style="left:380px;top:128px;rotate:2deg"><b>THE BAY COURIER</b><strong>ABRAMS TO DIE AT DAWN</strong><i></i><i></i><i style="width:70%"></i><i></i><i></i></div>';
  return `<div class="dr-cone"></div><div class="plx" style="position:absolute;inset:0;pointer-events:none;transform:translate(calc(var(--mx) * -12px), calc(var(--my) * -8px))">${h}</div>`;
}

function draftB(): string {
  return '<div class="dr-room"></div><div class="dr-dust"></div>';
}

function draftC(): string {
  const xs = [96, 316, 536, 756, 976], rot = [-6, 3, -2, 4, -5], ys = [150, 186, 160, 190, 152];
  let h = '';
  HEROES.forEach(([id, name, title], i) => {
    h += `<div class="dr-file" style="left:${xs[i]}px;top:${ys[i]}px;rotate:${rot[i]}deg"><div class="tab">${name}</div><div class="t">${title}</div>` +
      '<div class="ln"></div><div class="ln" style="width:55%"></div><div class="ln" style="width:62%"></div>' +
      `<div class="dr-print"><div class="ph">${bust(id, 110)}</div></div></div>`;
  });
  return `<div class="dr-desk"></div>${h}<div class="dr-pool"></div>`;
}

/** Class and extra markup for the picked draft ('' when no draft is asked for). */
export function titleDraft(): { cls: string; html: string } {
  if (!PICK) return { cls: '', html: '' };
  const body = PICK === 'a' ? draftA() : PICK === 'b' ? draftB() : draftC();
  return { cls: ` d-${PICK}`, html: `<style>${CSS}</style>${body}` };
}
