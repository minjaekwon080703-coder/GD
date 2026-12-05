// Draft pixel art for the demo, drawn in code and written as separate PNGs into assets/sprites/.
// These are placeholders meant to be repainted by hand: open any PNG in your editor, keep the
// size the same (or update manifest.json), and the game picks it up on reload.
//   npm run sprites        (overwrites every file listed here!)
import { writeFileSync, mkdirSync } from 'node:fs';
import { Pix, seeded } from './png.mjs';

const OUT = new URL('../assets/sprites/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// palette (DRAFT, night + lantern warm)
const C = {
  ink: '#1a1423', ink2: '#2a2238',
  sky0: '#0d1129', sky1: '#141a38', sky2: '#1c2448', sky3: '#26305a',
  bld0: '#1b1f38', bld1: '#232845', bld2: '#2c3254', bldEdge: '#363d63',
  win: '#f6c66b', win2: '#e89b4a', winDim: '#3a4268', winBlue: '#7fa8d9',
  walk: '#3a3a52', walk2: '#44445e', curb: '#5a5a74', road: '#22223a', road2: '#2a2a44', dash: '#8a8aa0',
  tarp: '#e8612c', tarp2: '#b8441f', tarp3: '#ff8f52', tarpDark: '#7e2c16',
  vinyl: '#cfe3ff3c', vinylEdge: '#e8f2ff80',
  wood: '#8a5a3b', wood2: '#6b4229', wood3: '#a8744d', woodDark: '#4a2c1c',
  steel: '#8c93a8', steel2: '#5e6478', steel3: '#c3c8d6',
  lamp: '#ffcf6b', lamp2: '#ff9e3d', lamp3: '#fff1c1',
  skin1: '#f2c9a0', skin1s: '#d9a27a', skin2: '#d9a27a', skin2s: '#b67a55',
  hair1: '#2b1d1a', hair2: '#4a3022', hair3: '#1f1f2e',
  white: '#f4f1ea', white2: '#cfcac0',
  red: '#c8322a', red2: '#8e1f1b', green: '#5aa14a', green2: '#3b7334', green3: '#8fd06a',
};

const manifest = {};
function save(name, pix) {
  writeFileSync(new URL(`${name}.png`, OUT), pix.png());
  manifest[name] = { w: pix.w, h: pix.h };
}

// ---------------------------------------------------------------- street background 480×136
{
  const W = 480, H = 136, p = new Pix(W, H), rnd = seeded(12);
  // sky, banded and dithered toward the horizon
  const bands = [C.sky0, C.sky1, C.sky2, C.sky3];
  for (let y = 0; y < 104; y++) {
    const t = (y / 104) * (bands.length - 1);
    const i = Math.floor(t), f = t - i;
    for (let x = 0; x < W; x++) {
      const dither = ((x + y) % 2 === 0 ? 0.25 : 0.75) < f;
      p.set(x, y, bands[Math.min(bands.length - 1, i + (dither ? 1 : 0))]);
    }
  }
  for (let i = 0; i < 70; i++) p.set(Math.floor(rnd() * W), Math.floor(rnd() * 60), rnd() < 0.3 ? C.lamp3 : '#8f9ac8');
  p.ellipse(420, 20, 7, 7, '#f2ecd0'); p.ellipse(423, 18, 6, 6, C.sky0); // crescent moon
  // far buildings
  let x = 0;
  while (x < W) {
    const w = 18 + Math.floor(rnd() * 26), h = 30 + Math.floor(rnd() * 40);
    p.rect(x, 104 - h, w, h, C.bld0);
    for (let wy = 104 - h + 4; wy < 100; wy += 6) for (let wx = x + 3; wx < x + w - 3; wx += 5) {
      if (rnd() < 0.18) p.rect(wx, wy, 2, 3, rnd() < 0.5 ? C.winDim : '#5a5f86');
    }
    x += w;
  }
  // near buildings with lit windows
  x = -6;
  while (x < W) {
    const w = 40 + Math.floor(rnd() * 40), h = 46 + Math.floor(rnd() * 44);
    const col = rnd() < 0.5 ? C.bld1 : C.bld2;
    p.rect(x, 104 - h, w, h, col);
    p.vline(x, 104 - h, 103, C.bldEdge);
    p.hline(x, x + w - 1, 104 - h, C.bldEdge);
    for (let wy = 104 - h + 6; wy < 92; wy += 9) for (let wx = x + 5; wx < x + w - 6; wx += 8) {
      const r = rnd();
      const c = r < 0.28 ? C.win : r < 0.4 ? C.win2 : r < 0.48 ? C.winBlue : C.winDim;
      p.rect(wx, wy, 4, 5, c);
      if (c === C.win) p.hline(wx, wx + 3, wy, C.lamp3);
    }
    // a shop at street level now and then, shutters down
    if (rnd() < 0.6) {
      p.rect(x + 4, 90, w - 8, 14, '#3d4262');
      for (let sy = 92; sy < 104; sy += 2) p.hline(x + 5, x + w - 6, sy, '#33385a');
      p.rect(x + 6, 84, Math.min(26, w - 12), 5, rnd() < 0.5 ? '#c84a5a' : '#3f8a9a');
    }
    x += w + 2;
  }
  // sidewalk and road
  p.rect(0, 104, W, 20, C.walk);
  for (let tx = 0; tx < W; tx += 16) p.vline(tx, 104, 123, C.walk2);
  p.hline(0, W, 112, C.walk2);
  p.rect(0, 124, W, 2, C.curb);
  p.rect(0, 126, W, 10, C.road);
  for (let dx = 8; dx < W; dx += 28) p.hline(dx, dx + 12, 131, C.dash);
  // street lamp (right side)
  p.vline(462, 40, 123, C.steel2); p.vline(463, 40, 123, C.steel);
  p.hline(452, 463, 40, C.steel); p.rect(450, 41, 6, 3, C.lamp);
  save('bg_street', p);
}

// ---------------------------------------------------------------- the pojangmacha cart 170×110
{
  const p = new Pix(170, 110);
  // poles
  for (const px of [6, 162]) { p.vline(px, 14, 92, C.steel2); p.vline(px + 1, 14, 92, C.steel); }
  // back wall inside (warm, lit)
  p.rect(8, 22, 154, 44, '#5a2e22');
  for (let y = 24; y < 64; y += 2) p.hline(9, 160, y, '#64352a');
  // shelf with bottles and a pot of steam
  p.rect(14, 40, 60, 3, C.wood2);
  const bottles = ['#3f8a4a', '#3f8a4a', '#d8d2c4', '#3f8a4a', '#d8d2c4', '#8e2f2a'];
  bottles.forEach((c, i) => { p.rect(16 + i * 9, 30, 5, 10, c); p.rect(17 + i * 9, 27, 3, 3, c); p.set(17 + i * 9, 32, '#ffffff80'); });
  p.rect(116, 30, 34, 3, C.wood2);
  for (let i = 0; i < 4; i++) p.rect(118 + i * 8, 24, 6, 6, i % 2 ? C.white : C.white2); // stacked bowls
  // roof tarp: sloped, scalloped edge
  for (let y = 0; y < 22; y++) {
    const inset = Math.max(0, 10 - Math.floor(y / 2));
    p.hline(inset, 169 - inset, y, y < 3 ? C.tarp3 : y % 7 === 0 ? C.tarp2 : C.tarp);
  }
  for (let sx = 0; sx < 170; sx += 10) { p.ellipse(sx + 5, 22, 5, 3, C.tarp); p.hline(sx + 2, sx + 8, 25, C.tarp2); }
  p.hline(0, 169, 21, C.tarp2);
  // translucent vinyl side walls
  p.rect(0, 26, 8, 66, C.vinyl); p.rect(162, 26, 8, 66, C.vinyl);
  p.vline(0, 26, 91, C.vinylEdge); p.vline(169, 26, 91, C.vinylEdge);
  for (let y = 30; y < 90; y += 12) { p.line(1, y, 6, y + 5, '#ffffff30'); p.line(163, y, 168, y + 5, '#ffffff30'); }
  // counter top + front panel
  p.rect(4, 64, 162, 5, C.wood3);
  p.hline(4, 165, 64, '#c08a5e');
  p.rect(6, 69, 158, 22, C.wood);
  for (let px = 6; px < 164; px += 14) p.vline(px, 69, 90, C.wood2);
  p.hline(6, 163, 90, C.woodDark);
  // menu sign on the front panel (blank: drawn over in game)
  p.rect(52, 72, 66, 15, '#2a1f1a'); p.rect(53, 73, 64, 13, '#efe3c8');
  // base frame and wheels
  p.rect(4, 91, 162, 6, C.steel2);
  p.hline(4, 165, 91, C.steel);
  for (const wx of [24, 146]) { p.ellipse(wx, 100, 8, 8, C.ink2); p.ellipse(wx, 100, 4, 4, C.steel2); p.set(wx, 100, C.steel3); }
  p.outline(C.ink);
  save('cart', p);
}

// ---------------------------------------------------------------- lantern 10×14, stool 14×12
{
  const p = new Pix(10, 14);
  p.vline(4, 0, 2, C.ink2); p.vline(5, 0, 2, C.ink2);
  p.ellipse(4, 8, 4, 5, C.lamp2); p.ellipse(4, 8, 3, 4, C.lamp); p.rect(3, 6, 2, 3, C.lamp3);
  p.hline(1, 8, 3, C.red2); p.hline(1, 8, 13, C.red2);
  for (let y = 5; y < 13; y += 2) p.hline(1, 8, y, '#e0802e');
  p.rect(3, 6, 2, 3, C.lamp3);
  save('lantern', p);

  const s = new Pix(14, 12);
  s.ellipse(6, 2, 6, 2, '#3b6fb0'); s.hline(1, 11, 2, '#2f5a91');
  s.vline(2, 4, 11, '#2f5a91'); s.vline(10, 4, 11, '#2f5a91'); s.hline(3, 9, 8, '#2f5a91');
  s.outline(C.ink);
  save('stool', s);
}

// ---------------------------------------------------------------- people 16×32, front view
function person({ skin, skinS, hair, hairStyle = 'short', top, top2, bottom, shoes = C.ink2, extra }) {
  const p = new Pix(16, 32);
  // legs
  p.rect(5, 22, 3, 8, bottom); p.rect(9, 22, 3, 8, bottom);
  p.rect(4, 29, 4, 2, shoes); p.rect(9, 29, 4, 2, shoes);
  // body + arms
  p.rect(4, 13, 9, 10, top);
  p.rect(3, 14, 1, 8, top); p.rect(13, 14, 1, 8, top);
  p.vline(4, 14, 22, top2); p.vline(12, 14, 22, top2);
  p.set(3, 22, skin); p.set(13, 22, skin);
  // head
  p.rect(5, 3, 7, 9, skin);
  p.vline(11, 4, 11, skinS);
  p.set(6, 7, C.ink); p.set(9, 7, C.ink);
  p.set(5, 9, '#e89a8a'); p.set(10, 9, '#e89a8a');
  p.rect(7, 12, 3, 1, skinS);
  // hair
  if (hairStyle === 'short') { p.rect(5, 2, 7, 3, hair); p.vline(5, 3, 6, hair); p.vline(11, 3, 5, hair); }
  if (hairStyle === 'long') { p.rect(5, 2, 7, 3, hair); p.rect(4, 3, 2, 9, hair); p.rect(11, 3, 2, 9, hair); }
  if (hairStyle === 'bun') { p.rect(5, 2, 7, 3, hair); p.rect(7, 0, 3, 2, hair); p.vline(5, 3, 7, hair); p.vline(11, 3, 7, hair); }
  if (hairStyle === 'cap') { p.rect(5, 1, 7, 3, hair); p.rect(3, 3, 9, 1, hair); }
  if (hairStyle === 'band') { p.rect(5, 2, 7, 2, C.hair2); p.hline(5, 11, 4, hair); }
  extra?.(p);
  p.outline(C.ink);
  return p;
}

const PEOPLE = {
  // dinner crowd: office workers
  cust_dinner_0: { skin: C.skin1, skinS: C.skin1s, hair: C.hair1, top: '#e8e8ee', top2: '#c9c9d4', bottom: '#2c3250',
    extra: (p) => { p.vline(8, 13, 19, '#3a4a8a'); p.set(8, 20, '#3a4a8a'); } },
  cust_dinner_1: { skin: C.skin2, skinS: C.skin2s, hair: C.hair2, hairStyle: 'long', top: '#d8c3a5', top2: '#bfa888', bottom: '#4a3a5a' },
  // concert crowd: hoodies and a lightstick
  cust_concert_0: { skin: C.skin1, skinS: C.skin1s, hair: C.hair3, top: '#7a5ac8', top2: '#5e44a0', bottom: '#2a2a3a',
    extra: (p) => { p.vline(14, 8, 15, C.steel3); p.rect(13, 5, 3, 3, '#9ef0ff'); } },
  cust_concert_1: { skin: C.skin2, skinS: C.skin2s, hair: '#c86a8a', hairStyle: 'long', top: '#222230', top2: '#1a1a26', bottom: '#5a6a9a',
    extra: (p) => { p.rect(6, 15, 5, 3, '#f2d36b'); } },
  // night-shift workers
  cust_shift_0: { skin: C.skin2, skinS: C.skin2s, hair: '#d8b23a', hairStyle: 'cap', top: '#e8792e', top2: '#c4601f', bottom: '#33405a',
    extra: (p) => { p.hline(4, 12, 17, '#e8f05a'); p.hline(4, 12, 20, '#e8f05a'); } },
  cust_shift_1: { skin: C.skin1, skinS: C.skin1s, hair: C.hair1, top: '#3f5f8f', top2: '#2f4a72', bottom: '#3f5f8f' },
  // dawn joggers
  cust_jogger_0: { skin: C.skin1, skinS: C.skin1s, hair: '#e04a5a', hairStyle: 'band', top: '#2f9a8a', top2: '#237a6c', bottom: '#222230', shoes: '#f4f1ea' },
  cust_jogger_1: { skin: C.skin2, skinS: C.skin2s, hair: C.hair2, hairStyle: 'bun', top: '#f0f0f0', top2: '#cfcfd8', bottom: '#4a4a8a', shoes: '#ff8a5a' },
  // the night nurse: mint scrubs, grey cardigan, hair tied back
  nurse: { skin: C.skin1, skinS: C.skin1s, hair: C.hair2, hairStyle: 'bun', top: '#8fcfc0', top2: '#9a98a8', bottom: '#7fbfb0', shoes: '#f4f1ea',
    extra: (p) => { p.vline(4, 13, 22, '#a8a6b6'); p.vline(12, 13, 22, '#a8a6b6'); p.rect(3, 14, 1, 8, '#a8a6b6'); p.rect(13, 14, 1, 8, '#a8a6b6'); p.set(10, 15, '#e8f2ff'); } },
  // you, behind the counter: headscarf and apron
  owner: { skin: C.skin1, skinS: C.skin1s, hair: '#c8322a', hairStyle: 'cap', top: '#4a5a7a', top2: '#3a4a66', bottom: '#2a2a3a',
    extra: (p) => { p.rect(5, 15, 7, 8, '#efe3c8'); p.hline(5, 11, 15, '#d8cbb0'); } },
};
for (const [name, spec] of Object.entries(PEOPLE)) save(name, person(spec));

// ---------------------------------------------------------------- ingredient icons 16×16
const ICONS = {
  tteok(p) {
    for (const [x, y] of [[2, 8], [6, 4], [8, 9]]) {
      p.rect(x, y, 7, 4, '#f3ead7'); p.hline(x, x + 6, y + 3, '#d8cbb0'); p.set(x, y, '#d8cbb0'); p.set(x + 6, y, '#fffaf0');
    }
  },
  eomuk(p) {
    p.line(3, 14, 13, 1, '#c8a878');
    for (let i = 0; i < 4; i++) { p.rect(4 + i * 2, 9 - i * 2, 5, 3, '#d9a55c'); p.hline(4 + i * 2, 8 + i * 2, 11 - i * 2, '#b9823d'); }
  },
  myeon(p) {
    for (let r = 0; r < 4; r++) for (let x = 2; x < 14; x++) {
      const y = 5 + r * 2 + Math.round(Math.sin((x + r * 2) * 1.2));
      p.set(x, y, r % 2 ? '#f0d27a' : '#e0bc5c');
    }
  },
  banjuk(p) {
    p.ellipse(7, 9, 5, 4, '#efe3c8'); p.ellipse(6, 8, 3, 2, '#fbf4e2');
    p.ellipse(12, 5, 2, 2, '#efe3c8'); p.ellipse(3, 4, 2, 1, '#efe3c8');
    p.set(8, 11, '#d8cbb0'); p.set(10, 9, '#d8cbb0'); p.set(4, 10, '#ffffff');
  },
  gochujang(p) {
    p.ellipse(8, 10, 6, 3, C.white2); p.ellipse(8, 9, 5, 2, C.red); p.ellipse(7, 8, 3, 1, '#e04a3a');
    p.set(5, 8, '#ff8a7a');
  },
  myeolchi(p) {
    p.ellipse(8, 10, 6, 3, C.white2); p.ellipse(8, 9, 5, 2, '#e8c890');
    // a little dried anchovy
    p.hline(4, 11, 4, '#b9c3cf'); p.hline(5, 10, 5, '#8c96a8'); p.set(3, 3, '#b9c3cf'); p.set(3, 5, '#b9c3cf'); p.set(10, 4, C.ink);
  },
  ramyeon(p) {
    p.rect(3, 3, 10, 10, '#e2582e'); p.rect(3, 3, 10, 2, '#f4a03a');
    for (let x = 4; x < 12; x++) p.set(x, 8 + (x % 2), '#fff1c1');
    p.hline(3, 12, 12, '#a8401f');
  },
  ganjang(p) {
    p.rect(5, 5, 6, 9, '#3a2318'); p.rect(6, 2, 4, 3, '#3a2318'); p.rect(6, 1, 4, 2, C.red);
    p.rect(6, 8, 4, 3, '#efe3c8'); p.vline(6, 6, 12, '#5a3a28');
  },
  egg(p) {
    p.ellipse(8, 8, 5, 6, C.white); p.vline(12, 5, 11, C.white2);
    p.ellipse(8, 9, 2, 2, '#f4b42a'); p.set(7, 8, '#ffd86a');
  },
  pa(p) {
    p.line(2, 14, 13, 3, C.green2); p.line(3, 14, 14, 3, C.green); p.line(2, 13, 13, 2, C.green3);
    p.line(2, 14, 6, 10, C.white); p.line(3, 14, 7, 10, C.white2);
  },
  hobak(p) {
    p.line(3, 12, 12, 3, C.green); p.line(4, 12, 13, 3, C.green2); p.line(3, 11, 12, 2, '#9ad07a');
    p.line(4, 13, 13, 4, C.green2);
    p.ellipse(4, 12, 2, 2, '#e8e2a0'); p.set(4, 12, '#c8c070');
  },
  oi(p) {
    p.line(3, 12, 12, 3, '#3b7334'); p.line(4, 12, 13, 3, '#2f5f2a'); p.line(3, 11, 12, 2, '#5aa14a');
    p.line(4, 13, 13, 4, '#2f5f2a');
    for (const [x, y] of [[6, 8], [9, 5], [11, 4], [5, 10]]) p.set(x, y, '#8fd06a');
  },
  kkae(p) {
    p.ellipse(8, 11, 6, 2, C.white2); p.ellipse(8, 10, 5, 1, '#5a3a28');
    for (const [x, y] of [[5, 8], [7, 7], [9, 8], [11, 9], [6, 9], [8, 9], [10, 7]]) p.set(x, y, '#f3e2b8');
  },
};
for (const [id, draw] of Object.entries(ICONS)) {
  const p = new Pix(16, 16);
  draw(p);
  p.outline(C.ink);
  save(`ing_${id}`, p);
}

// ---------------------------------------------------------------- bowl 22×12, burner 30×10, pot 24×20
{
  const b = new Pix(22, 12);
  b.ellipse(10, 3, 10, 2, C.steel3);
  for (let y = 3; y < 11; y++) { const inset = Math.floor((y - 3) * 0.6); b.hline(inset, 20 - inset, y, y < 5 ? C.steel3 : C.steel); }
  b.hline(6, 14, 11, C.steel2);
  b.ellipse(10, 3, 8, 1, C.steel2);
  b.outline(C.ink);
  save('bowl', b);

  const g = new Pix(30, 10);
  g.rect(0, 4, 30, 6, C.steel2); g.hline(0, 29, 4, C.steel);
  g.rect(5, 1, 20, 3, '#3a3a4a');
  for (let x = 6; x < 24; x += 3) g.set(x, 1, '#5aa0ff');
  g.rect(2, 6, 3, 2, C.red);
  g.outline(C.ink);
  save('burner', g);

  const pot = new Pix(24, 20);
  pot.rect(2, 5, 20, 14, C.steel); pot.rect(2, 5, 20, 2, C.steel3); pot.vline(20, 7, 18, C.steel2); pot.vline(3, 7, 18, C.steel3);
  pot.rect(0, 7, 2, 2, C.steel2); pot.rect(22, 7, 2, 2, C.steel2);
  pot.hline(2, 21, 18, C.steel2);
  pot.outline(C.ink);
  save('pot', pot);
}

writeFileSync(new URL('manifest.json', OUT), JSON.stringify(manifest, null, 2) + '\n');
console.log(`wrote ${Object.keys(manifest).length} sprites`);
