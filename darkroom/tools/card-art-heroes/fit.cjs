// Measures every Ray/John/Pruitt card side on the dev card sheet (npx vite, then node fit.cjs) and writes the
// picture scale that keeps the picture's ink clear of the card text: game/src/data/card-fit.gen.ts.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const GAME = path.join(__dirname, '..', '..', 'game');
const art = JSON.parse(fs.readFileSync(path.join(GAME, 'src/data/card-art.gen.ts'), 'utf8').match(/= (\{.*\});/)[1]);
const KIND = { john: (id) => (id.endsWith('.d') ? 'drunk' : 'doodle'), ray: (id) => (id.endsWith('.s') ? 'pencil' : null), pruitt: () => 'exhibit' };
const SEL = { john: '.jn-doodle', ray: '.rc-sketch', pruitt: '.pt-ex' };
const TXT = { john: '.jn-sober, .jn-scrawl', ray: '.rc-b', pruitt: '.pt-body' }; // the card's main words (not footers)
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1720, height: 1000 } }); const fit = {};
  for (const hero of Object.keys(KIND)) {
    await p.goto(`http://localhost:5173/sheet.html?hero=${hero}&art=1&alt=1`); await p.waitForTimeout(2500);
    const rows = await p.evaluate(([sel, txt]) => [...document.querySelectorAll('.cell')].map((cell) => {
      const el = cell.querySelector(sel); if (!el) return null; const a = el.getBoundingClientRect(); let tb = 0;
      const w = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; const e = n.parentElement; if (el.contains(e) || !e.closest(txt)) continue;
        const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .2) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        for (const t of rg.getClientRects()) if (t.right > a.left && t.left < a.right && t.top < a.bottom) tb = Math.max(tb, t.bottom); }
      return { id: cell.dataset.id, top: a.top, bottom: a.bottom, h: a.height, tb };
    }).filter(Boolean), [SEL[hero], TXT[hero]]);
    for (const r of rows) {
      const kind = KIND[hero](r.id); if (!kind) continue;
      const t = art[hero].tiles[r.id.replace(/\.(s|d)$/, '')]?.[kind]; if (!t) continue;
      const ink = hero === 'pruitt' ? 0 : t[4] * (r.h / t[3]);           // ink top, in screen px from the picture's top
      const room = r.bottom - r.tb - 4, need = r.bottom - (r.top + ink); // the picture scales about its bottom edge
      if (r.tb && need > room) fit[r.id] = Math.max(.5, Math.floor((room / need) * 100) / 100);
    }
  }
  await b.close();
  fs.writeFileSync(path.join(GAME, 'src/data/card-fit.gen.ts'), '// Written by darkroom/tools/card-art-heroes/fit.cjs; do not edit by hand.\n// Card id (with side) -> picture scale, so the picture clears the card text.\nexport const HERO_FIT: Record<string, number> = ' + JSON.stringify(fit) + ';\n');
  console.log(Object.keys(fit).length, 'cards scaled', Object.entries(fit).filter(([, v]) => v <= .5).map(([k]) => k).join(' '));
})();
