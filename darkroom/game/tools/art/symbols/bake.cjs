// Bakes the fight symbols (Dec 22, 2026) into one worn-ink stamp sheet: ../art/game/symbols/sheet.webp, 8 across,
// 96 px each, ink in the alpha channel so CSS can print it in any color (src/ui/symbols.css uses it as a mask).
// Pictures: game-icons.net (CC BY 3.0), from the npm package @iconify-json/game-icons. Credits: art/game/symbols/SOURCES.md.
// Run: node tools/art/symbols/bake.cjs <unpacked package folder>   (needs Playwright's Chromium)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const icons = JSON.parse(fs.readFileSync(path.join(process.argv[2], 'icons.json'), 'utf8')).icons;
const LIST = require('./list.json'); // [our name, the picture's name] in sheet order
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  const url = await p.evaluate(async ({ cells }) => {
    const S = 96, W = 8, cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = S * W; cv.height = S * Math.ceil(cells.length / W);
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < cells.length; i++) {
      const im = new Image();
      im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-20 -20 552 552">${cells[i].replace(/currentColor/g, '#000')}</svg>`);
      await im.decode(); g.drawImage(im, (i % W) * S, Math.floor(i / W) * S);
    }
    // the stamp's wear: tiny bare specks where the rubber missed the paper, more of them toward one corner
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < cells.length; i++) for (let k = 0; k < 150; k++) {
      const x = rnd() * S, y = rnd() * S, r = .35 + rnd() * rnd() * 1.9;
      if (rnd() > .25 + .75 * ((x + y) / (2 * S))) continue;
      g.globalAlpha = .35 + rnd() * .5; g.beginPath(); g.ellipse((i % W) * S + x, Math.floor(i / W) * S + y, r * 1.5, r, rnd() * 3, 0, 7); g.fill();
    }
    return cv.toDataURL('image/webp', .8);
  }, { cells: LIST.map(([, n]) => { if (!icons[n]) throw new Error(`no picture ${n}`); return icons[n].body; }) });
  fs.writeFileSync(path.join(__dirname, '../../../../art/game/symbols/sheet.webp'), Buffer.from(url.split(',')[1], 'base64'));
  await b.close();
})();
