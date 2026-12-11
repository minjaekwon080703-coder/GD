const { chromium } = require('playwright'); const fs=require('fs');
// show.js out.png rig:htmlfile[:label] ...  (htmlfile '-' = original who 0)
(async () => {
  const items = process.argv.slice(3).map(s => { const [rig, file, label] = s.split(':'); return { rig, html: file && file !== '-' && !file.startsWith('@') ? fs.readFileSync(file, 'utf8') : null, who: file && file.startsWith('@') ? +file.slice(1) : 0, label: label || rig }; });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 280 * items.length, height: 520 } });
  await p.goto('http://localhost:5179/'); await p.waitForTimeout(2500);
  await p.evaluate(async (items) => {
    const { RIGS } = await import('/src/ui/rigs.ts');
    const w = document.createElement('div'); w.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#3a3a3a;display:flex';
    for (const it of items) { const r = RIGS[it.rig]; const h = it.html || r.who[it.who]; const c = document.createElement('div'); c.style.cssText = 'position:relative;width:280px;height:520px;overflow:hidden;flex:none';
      const lx = parseFloat((h.match(/left: ([\d.]+)px/) || [0, 0])[1]);
      c.innerHTML = `<div class="${r.rig}" style="position:absolute;left:${-lx + 10}px;top:-50px">${h}</div><b style="position:absolute;left:6px;top:6px;color:#eee;font:15px monospace">${it.label}</b>`; w.appendChild(c); }
    document.body.appendChild(w);
  }, items);
  await p.waitForTimeout(1800); await p.screenshot({ path: process.argv[2] }); await b.close();
})();
