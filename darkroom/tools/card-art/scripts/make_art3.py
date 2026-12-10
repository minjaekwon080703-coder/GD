# Loose ends, December 7, 2026: card art for Regret, Smoke and Envelope, and the paper
# pieces for the Flashback (pin and scene), the night map's cash, and the contact sheets' lens.
# No new photos: Adobe Stock's free daily limit was reached, so everything is cut from
# photos already licensed (stock/, parts/ and the canvas blobs in ../../art/blobs).
# Run from tools/card-art:  python scripts/make_art3.py   (output in out/)
import sys, math, random, os
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageChops
sys.path.insert(0, 'scripts')
from make_art import load, bg, place, scraps, negative, finish, W, H, O
from make_art2 import photo, tone, screen, crop_frac, put, dark, ghost, S

B = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))) + '/art/blobs/%s.webp'
BONE = (168, 158, 137); BINK = (22, 19, 15); GREY = (166, 166, 166)
os.makedirs(O, exist_ok=True)

def blob(i): return Image.open(B % i).convert('RGBA')

def bone(im):
    """Reprint a grey two-ink piece on bone paper: the past."""
    im = im.convert('RGBA'); a = im.split()[3]
    t = np.clip(np.asarray(im.convert('L'), float) / 168.0, 0, 1)[..., None]
    rgb = (np.array(BINK) + (np.array(BONE) - np.array(BINK)) * t).astype('uint8')
    out = Image.fromarray(rgb, 'RGB').convert('RGBA'); out.putalpha(a); return out

def noise(size, seed, blur=2.2):
    r = np.random.default_rng(seed)
    n = Image.fromarray((r.random((size[1], size[0])) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(ImageOps.autocontrast(n), float) / 255

def torn(im, seed=1, depth=9, rim=(150, 142, 124)):
    """Tear the outer edge of a rectangular print, with a thin rim of paper fibers."""
    im = im.convert('RGBA'); w, h = im.size
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum(np.minimum(xx, w - 1 - xx), np.minimum(yy, h - 1 - yy)).astype(float)
    cut = 2 + noise((w, h), seed) * depth
    a = np.asarray(im.split()[3], float) * (d > cut)
    px = np.asarray(im.convert('RGB')).copy()
    fib = (d > cut) & (d <= cut + 2.2)
    px[fib] = rim
    out = Image.fromarray(px, 'RGB').convert('RGBA'); out.putalpha(Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(0.5)))
    return out

def hole(im, cx, cy, rx, ry, seed=3, rim=(150, 142, 124)):
    """A ragged torn-out gap: what the picture still hides."""
    im = im.convert('RGBA'); w, h = im.size
    yy, xx = np.mgrid[0:h, 0:w]
    ang = np.arctan2(yy - cy, xx - cx)
    wob = 1 + 0.07 * np.sin(ang * 3 + seed) + 0.04 * np.sin(ang * 7 + 2 * seed) + (noise((w, h), seed, 3.0) - 0.5) * 0.5
    r = np.hypot((xx - cx) / rx, (yy - cy) / ry) / wob
    px = np.asarray(im.convert('RGB')).copy(); a = np.asarray(im.split()[3]).copy()
    px[(r >= 1) & (r < 1.07)] = rim
    a[r < 1] = 0
    out = Image.fromarray(px, 'RGB').convert('RGBA'); out.putalpha(Image.fromarray(a)); return out

def save(im, name, q=88):
    im.save(O + name + '.webp', quality=q, method=6); im.save(O + name + '.png'); print(name, im.size)

def cap(im):  # nothing lighter than light grey
    r, g, b, a = im.convert('RGBA').split()
    return Image.merge('RGBA', (*Image.merge('RGB', (r, g, b)).point(lambda v: min(v, 188)).split(), a))

# ---------------- card art ----------------
def feather(im, m=26):
    im = im.convert('RGBA'); w, h = im.size
    k = Image.new('L', (w, h), 0); ImageDraw.Draw(k).rectangle((m, m, w - m, h - m), fill=255)
    im.putalpha(ImageChops.multiply(im.split()[3], k.filter(ImageFilter.GaussianBlur(m * 0.6)))); return im

def regret():
    # Vivian's candles at the chapel, guttering, double-exposed with their own negative: Doubt's sibling.
    src = blob('7c2459aeaab184b82c5f7f98c3b01fb7').convert('RGB')          # the chapel print (#338830552)
    def pr(box, size, neg=False, pitch=5.0):
        im = ImageOps.fit(src.crop(box), size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))
        t = tone(im, 1.5, 1.0, 0.06)
        if neg: t = 1 - t
        return Image.fromarray(screen(t, pitch, 45)).filter(ImageFilter.GaussianBlur(0.7)).convert('RGBA')
    c = dark(pr((60, 40, 168, 116), (W, H)), 0.8)
    ghost(c, feather(pr((60, 40, 168, 116), (W, H), neg=True)), 176 + 34, 124 + 12, 0.26)
    ghost(c, feather(pr((80, 56, 160, 112), (W, H), pitch=6.5)), 176 - 26, 124 - 10, 0.42)
    return c.filter(ImageFilter.GaussianBlur(0.9))

def wisp(c, x, y, rx, ry, rot, seed, a=235):
    # one torn scrap of grey tissue paper with a thin dark cut edge
    rnd = random.Random(seed); n = 14
    pts = []
    for k in range(n):
        t = k * 2 * math.pi / n; j = rnd.uniform(0.72, 1.18)
        px, py = rx * math.cos(t) * j, ry * math.sin(t) * j
        pts.append((x + px * math.cos(rot) - py * math.sin(rot), y + px * math.sin(rot) + py * math.cos(rot)))
    lay = Image.new('RGBA', c.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.polygon(pts, fill=(140, 140, 140, a)); d.line(pts + [pts[0]], fill=(30, 30, 30, a), width=2)
    sh = Image.new('RGBA', c.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).polygon([(px + 3, py + 4) for px, py in pts], fill=(0, 0, 0, 110))
    c.alpha_composite(sh.filter(ImageFilter.GaussianBlur(3))); c.alpha_composite(lay); return c

def smoke():
    # A lit cigarette in the ashtray, torn grey tissue rising from it like the smoke on Kessler's puppet.
    c = dark(photo(1177333667, crop=(0.20, 0.10, 0.74, 0.80), pitch=4.5, contrast=1.5, dark=0.22), 0.8)
    for x, y, rx, ry, rot, s, a in [(206, 150, 13, 22, 0.5, 4, 245), (232, 104, 20, 31, -0.3, 7, 225), (212, 48, 27, 40, 0.4, 9, 190)]:
        wisp(c, x, y, rx, ry, rot, s, a)
    return c

def envelope():
    # Whitcomb's bribe: a plain letter envelope (from the bundle of old letters), flap open, bills showing.
    c = photo(128177207, crop=(0.50, 0.52, 1.0, 1.0), pitch=4.5, contrast=1.35)
    bills = photo(123804334, crop=(0.05, 0.0, 0.75, 0.62), pitch=3.6, contrast=1.45, size=(210, 118))
    bills = torn(bills, 5, 5, GREY).rotate(-9, expand=True, resample=Image.BICUBIC)
    under = c.copy()
    put(c, bills, 150, 86)
    # the envelope's own front edge goes back over the bills, so they sit inside it
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(0, 150), (150, 118), (W, 96), (W, H), (0, H)], fill=255)
    c.paste(under, (0, 0), m.filter(ImageFilter.GaussianBlur(1.2)))
    return dark(c, 0.86)

# ---------------- Flashback ----------------
def fb_pin():
    # The Flashback's pin: the hill street under a lamp, on bone paper (2x of the map's 84x62 print).
    st = ImageOps.fit(blob('16ad7f8c5fb5a625eb8d2b6657bb1859').convert('RGB'), (168, 124), Image.LANCZOS).convert('RGBA')
    lamp = load('streetlamp').convert('RGBA')
    lamp = ImageOps.fit(lamp.crop((150, 0, 345, 300)), (64, 124), Image.LANCZOS)
    lamp.putalpha(Image.linear_gradient('L').rotate(90).resize((64, 124)).point(lambda v: int(60 + v * 0.75)))
    st = dark(st, 0.8); st.alpha_composite(lamp, (96, 0))
    return bone(st)

def fb_scene():
    back = blob('70f46feec91da74f8148441d30f9a7a8')                      # the darkroom's back wall (#176135831)
    back = back.resize((1050, 427), Image.LANCZOS).point(lambda v: min(255, int(v * 1.7)))
    back.putalpha(255)
    back = hole(torn(bone(back), 11, 12), 800, 150, 92, 120, 4)
    save(back, 'fb-back')
    tray = torn(bone(blob('d45d9f4b1fa5b052e2b7a275ba136e67').point(lambda v: min(255, int(v * 1.5)))), 12, 9)
    save(tray, 'fb-tray')
    pocket = blob('8044cd4e5d321bf77b2e4e0317443492'); pocket.putalpha(255)
    save(torn(bone(pocket), 13, 8), 'fb-pocket')
    save(bone(blob('0f336f818abdaf575ccda9fec6859549')), 'fb-matchbook')  # the matchbook (#669201577)
    save(bone(blob('febf042ad3c1f2552367e84b01a2f5cb')), 'fb-hand')       # Kessler's fist, from his puppet
    save(bone(blob('f1f7c9a4c04a4854950b3f7fd0234cc2')), 'fb-hat')        # his hat, for the bench
    save(fb_pin(), 'fb-pin')

# ---------------- night map and contact sheets ----------------
def cash():
    bills = photo(123804334, crop=(0.02, 0.0, 0.72, 0.6), pitch=3.4, contrast=1.45, size=(208, 124))
    save(cap(torn(bills, 21, 6, GREY)), 'map-cash')

def lens():
    # Stand-in loupe: the wall clock's bezel (#175955641) cut as a ring, seen from above.
    c = blob('cdd0ccc8a4830a15941ea2795dab60a7'); w, h = c.size
    yy, xx = np.mgrid[0:h, 0:w]; r = np.hypot(xx - (w - 1) / 2, yy - (h - 1) / 2) / (w / 2)
    px = np.asarray(c).copy()
    ring = (r > 0.80)
    px[..., :3][ring & (r < 0.955)] = (px[..., :3][ring & (r < 0.955)] * 0.45).astype('uint8')   # a dark metal ring
    glass = r <= 0.80
    px[..., :3][glass] = (150, 150, 150)
    px[..., 3][glass] = (26 + 34 * np.clip((0.80 - r[glass]) * 0 + (xx[glass] + yy[glass]) / (w + h) - 0.25, 0, 1)).astype('uint8')
    out = Image.fromarray(px, 'RGBA').resize((240, 240), Image.LANCZOS)
    save(cap(out), 'sheet-lens')

if __name__ == '__main__':
    for n, f in [('regret', regret), ('smoke', smoke), ('envelope', envelope)]: finish(f(), n)
    fb_scene(); cash(); lens()
    # Proof sheet's art is make_art2.py's proof_sheet() (it was contact_sheet): card-proof-sheet.webp
