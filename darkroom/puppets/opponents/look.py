"""Renders a built board locally (pieces from out_<name>/) at rest and part-way through each move.
Usage: python3 look.py thug|moreau [move@seconds ...]   e.g.  python3 look.py thug swing@0.6 hit@0.17
Needs Playwright with Chromium. Writes look_<name>.jpg (a contact sheet) and look_<name>_rest.jpg next to this script."""
import json, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
TMP = tempfile.mkdtemp(prefix="look-")
from playwright.sync_api import sync_playwright
from PIL import Image
CH = sys.argv[1]; shots = [s.split("@") for s in sys.argv[2:]]
html = open(os.path.join(HERE, f"{CH}.dc.html")).read()   # build it first: python3 build_opp.py <name>
A = json.load(open(os.path.join(HERE, f"assets_{CH}.json")))
for n, v in A.items():
    path = os.path.join(HERE, "out_bg" if n.startswith("bg_") else f"out_{CH}", f"{n}.webp")
    html = html.replace(f'/_blob/{v}"', f'file://{path}"')
html = re.sub(r'<script src="./support.js"></script>', "", html)
page = os.path.join(TMP, f"look_{CH}.html")
open(page, "w").write(html)
imgs = []
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 800, "height": 960})
    pg.goto("file://" + page); pg.wait_for_timeout(600)
    for act, t in [("", "0")] + shots:
        pg.evaluate("""([act, t]) => { const z = document.querySelector('.pz'); z.className = 'pz';
            void z.offsetWidth; if (act) z.classList.add(act);
            document.getAnimations().forEach(a => { a.pause(); a.currentTime = (a.effect.getComputedTiming().iterations === Infinity ? 0 : t * 1000); }); }""", [act, float(t)])
        pg.wait_for_timeout(120)
        f = os.path.join(TMP, f"look_{CH}_{act or 'rest'}.png"); pg.screenshot(path=f); imgs.append(Image.open(f).convert("RGB"))
    b.close()
sheet = Image.new("RGB", (400 * len(imgs), 480))
for k, im in enumerate(imgs): sheet.paste(im.resize((400, 480)), (400 * k, 0))
sheet.save(os.path.join(HERE, f"look_{CH}.jpg"), quality=86); imgs[0].save(os.path.join(HERE, f"look_{CH}_rest.jpg"), quality=88)
print("ok")
