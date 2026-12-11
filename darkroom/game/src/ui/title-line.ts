// The title screen's drying line (refresh picked Dec 11, draft A): one print per playable hero, cut from their own
// puppet (coat + head), around the Abrams clipping that ties the five stories together. It replaces the canvas board's
// own line (the third layer of SET.title), and a soft bone-yellow lamp pool lights it from the left.
import { HERO_PZ } from './hero-pz';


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
#ttl .dr-print { position:absolute; padding:8px 8px 20px; background:#d8cdb2; box-shadow:0 14px 14px rgba(0,0,0,.7); transform-origin:50% 0; }
#ttl .dr-print .ph { width:104px; height:110px; background:radial-gradient(ellipse 80% 70% at 50% 35%, #6d665a, #26231f); overflow:hidden; display:flex; justify-content:center; align-items:flex-end; filter:grayscale(1) contrast(1.15) sepia(.25); }
#ttl .dr-print .nm { position:absolute; left:0; right:0; bottom:4px; text-align:center; font:13px 'Courier Prime','Courier New',monospace; letter-spacing:2px; color:#2a241d; }
#ttl .dr-peg { position:absolute; width:12px; height:30px; background:#5c5245; top:-14px; left:50%; margin-left:-6px; }
#ttl.lined > div:nth-child(3) { display:none; }
#ttl.lined .dr-cone { position:absolute; inset:0; pointer-events:none; mix-blend-mode:soft-light;
  background: radial-gradient(ellipse 48% 60% at 40% 30%, rgba(246,232,190,.95), rgba(233,220,184,.35) 55%, rgba(0,0,0,0) 80%); }
#ttl.lined .dr-clip { position:absolute; width:150px; padding:9px 10px; background:#cfc6b0; color:#1c1c1c; box-shadow:0 14px 14px rgba(0,0,0,.7); transform-origin:50% 0; }
#ttl.lined .dr-clip b { display:block; font:400 11px 'Top Secret','Courier New',monospace; letter-spacing:1px; text-align:center; border-bottom:1px solid #1c1c1c; padding-bottom:3px; }
#ttl.lined .dr-clip strong { display:block; font:400 15px/1.05 'Top Secret','Courier New',monospace; text-align:center; margin-top:6px; }
#ttl.lined .dr-clip i { display:block; height:3px; background:#666; margin-top:5px; }
`;

function lineHtml(): string {
  // the drying line: five prints, one per playable (no names: the person asked), with the clipping in the middle
  const xs = [36, 206, 556, 726, 880], rot = [7, 3, -2, -4, -7], ys = [84, 108, 124, 112, 92];
  let h = '<svg width="1280" height="200" style="position:absolute;left:0;top:0;overflow:visible"><path d="M-20 66 Q 500 170 1010 84" stroke="#5c5c5c" stroke-width="2.2" fill="none"/></svg>';
  HEROES.forEach(([id], i) => {
    h += `<div class="dr-print ${i % 2 ? 'swing' : 'sway'}" style="left:${xs[i]}px;top:${ys[i]}px;rotate:${rot[i]}deg"><div class="dr-peg"></div>` +
      `<div class="ph">${bust(id, 110)}</div></div>`;
  });
  h += '<div class="dr-clip sway" style="left:380px;top:128px;rotate:2deg"><b>THE BAY COURIER</b><strong>PHOTOGRAPHER TO DIE AT DAWN</strong><i></i><i></i><i style="width:70%"></i><i></i><i></i></div>';
  return `<div class="dr-cone"></div><div class="plx" style="position:absolute;inset:0;pointer-events:none;transform:translate(calc(var(--mx) * -12px), calc(var(--my) * -8px))">${h}</div>`;
}



// DRAFTS of a new menu (Dec 11, round 2): ?menu=a index card, ?menu=b film strip, ?menu=c grease pencil on the wall.
const MENU = (/[?&]menu=([abc])\b/.exec(window.location.search) ?? [])[1] ?? '';
const MENU_CSS = `
#ttl.m-a nav, #ttl.m-b nav, #ttl.m-c nav { position:absolute; margin:0 !important; }
#ttl[class*=" m-"] .menu-btn .strip { rotate:0deg !important; filter:none !important; translate:none !important; }
#ttl[class*=" m-"] .menu-btn .ink { background:none !important; clip-path:none !important; padding:0 !important; box-shadow:none !important; }
#ttl[class*=" m-"] .menu-btn { min-height:0 !important; white-space:nowrap; }

#ttl.m-a nav { left:830px; top:-64px; width:300px; flex-direction:column !important; align-items:stretch !important; gap:0 !important; padding:40px 26px 22px;
  background: linear-gradient(#b5463f,#b5463f) 0 32px / 100% 2px no-repeat, repeating-linear-gradient(transparent 0 33px, rgba(90,110,140,.45) 33px 34px) 0 34px / 100% 100% no-repeat, #ddd3bb;
  rotate:3deg; box-shadow:0 16px 18px rgba(0,0,0,.75); }
#ttl.m-a nav::before { content:'CASE No. 48-117'; position:absolute; left:26px; top:10px; font:13px 'Special Elite','Courier New',monospace; color:#3a332a; letter-spacing:2px; }
#ttl.m-a nav::after { content:''; position:absolute; left:50%; top:-8px; width:16px; height:16px; margin-left:-8px; border-radius:50%; background:radial-gradient(circle at 35% 35%, #c9524b, #6d2421); box-shadow:0 3px 4px rgba(0,0,0,.6); }
#ttl.m-a .menu-btn { height:34px; justify-content:flex-start; }
#ttl.m-a .menu-btn .ink { font:20px 'Special Elite','Courier New',monospace !important; color:#2a241d !important; letter-spacing:1px; }
#ttl.m-a .menu-btn:hover .ink, #ttl.m-a .menu-btn.is-current .ink { color:#8f2a25 !important; text-decoration:line-through 2px; text-decoration-color:rgba(143,42,37,.0); }
#ttl.m-a .menu-btn:hover .ink::before, #ttl.m-a .menu-btn.is-current .ink::before { content:'\\2192  '; color:#8f2a25; }

#ttl.m-b nav { left:-120px; top:150px; width:1400px; height:96px; gap:0 !important; justify-content:center; padding:0 40px; rotate:-1.2deg;
  background: radial-gradient(circle, #0b0a09 0 3px, transparent 3.5px) 0 7px / 22px 96px repeat-x, radial-gradient(circle, #0b0a09 0 3px, transparent 3.5px) 0 81px / 22px 96px repeat-x, #2a2621;
  box-shadow:0 14px 16px rgba(0,0,0,.8); }
#ttl.m-b .menu-btn { width:158px; height:58px; margin:0 6px; justify-content:center; background:#13110f !important; border:1px solid #3c362e !important; }
#ttl.m-b .menu-btn .ink { font:22px 'Covered By Your Grace','Reenie Beanie',cursive !important; color:#e4d9bf !important; letter-spacing:1px; }
#ttl.m-b .menu-btn:hover, #ttl.m-b .menu-btn.is-current { background:#d9cba6 !important; }
#ttl.m-b .menu-btn:hover .ink, #ttl.m-b .menu-btn.is-current .ink { color:#7d2c29 !important; }

#ttl.m-c nav { left:700px; top:-6px; flex-direction:column !important; align-items:flex-start !important; gap:2px !important; }
#ttl.m-c .menu-btn .ink { white-space:nowrap; line-height:1.15; font:28px 'Covered By Your Grace','Reenie Beanie',cursive !important; color:#e8dfca !important; letter-spacing:1px; text-shadow:0 0 1px rgba(232,223,202,.6), 0 2px 3px rgba(0,0,0,.8); position:relative; }
#ttl.m-c .menu-btn .ink::after { content:''; position:absolute; left:-6px; right:-10px; bottom:4px; height:5px; background:#b23a33; border-radius:3px 6px 4px 5px; rotate:-1.5deg; transform:scaleX(0); transform-origin:0 50%; transition:transform .18s; opacity:.9; }
#ttl.m-c .menu-btn:hover .ink::after, #ttl.m-c .menu-btn.is-current .ink::after { transform:scaleX(1); }
#ttl.m-c .menu-btn:hover .ink, #ttl.m-c .menu-btn.is-current .ink { color:#fff6e2 !important; }
`;

/** Class and extra markup for the title screen. */
export function titleLine(): { cls: string; html: string } {
  return { cls: ` lined${MENU ? ` m-${MENU}` : ''}`, html: `<style>${CSS}${MENU ? MENU_CSS : ''}</style>${lineHtml()}` };
}
