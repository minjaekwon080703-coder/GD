"""First-person interrogation hands (Dec 12): real photos cut out as paper along hand-drawn polygons,
grey halftone print and a pale scissor rim, like the 10:00 call hands. Each look gives a left hand
(holds the fan's leftmost card) and a right hand (its mirror, or the photo's other hand).
Sources in SOURCES.md. usage: build.py SRC_DIR OUT_DIR  (SRC_DIR holds the photos by key)"""
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

# polygons in source-photo pixels (photos at Openverse full_size: ~1000 px wide)
LOOKS = {
  # A: Stocksnap G4IXBJ1V34 (two hands holding a fan, white ground): the upper hand, thumb over the cards
  'a': dict(src='b3cbf236.jpg', white=True, poly=[(0,262),(60,240),(130,212),(190,178),(235,152),(262,148),(276,190),(282,262),
        (330,266),(400,270),(450,274),(478,284),(484,304),(474,326),(440,333),(380,337),(330,342),(300,346),(288,362),(278,398),
        (250,420),(200,440),(140,450),(80,447),(0,442)]),
  # B: Stocksnap TPHNM3KWZJ (a fist in a dark sleeve pinching a card's edge)
  'b': dict(src='695fcc5e.jpg', white=False, cutbox=(0, 0, 513, 387), gamma=0.6, right=True, poly=[(497,388),(498,372),(510,364),(532,364),(560,367),(588,378),(612,392),(624,410),
        (640,428),(680,452),(708,486),(722,530),(726,640),(566,640),(562,566),(556,543),(540,533),(526,518),(518,498),(512,470),
        (506,440),(502,418)]),
  # C: rawpixel 6027860 (public domain, a man's hand round a deck: thumb across the top, fingers under it)
  'c': dict(src='c38b2966.jpg', white=False, poly=[(0,375),(100,350),(200,344),(300,344),(370,350),(430,360),(500,369),(560,371),
        (600,374),(640,384),(660,400),(663,425),(651,450),(622,462),(560,468),(500,470),(470,478),(442,492),(444,522),(440,560),
        (452,590),(492,606),(540,622),(620,628),(700,625),(760,612),(792,598),(812,606),(814,640),(792,681),(0,681)]),
}

def halftone(g: np.ndarray, cell: float = 5.6, ang: float = 0.6) -> np.ndarray:
    """g: 0..1 lightness -> 0..1 ink-free amount (1 paper, 0 ink), round dots on a turned grid."""
    yy, xx = np.mgrid[0:g.shape[0], 0:g.shape[1]].astype(np.float32)
    u = (xx * math.cos(ang) + yy * math.sin(ang)) / cell; v = (-xx * math.sin(ang) + yy * math.cos(ang)) / cell
    du = u - np.round(u); dv = v - np.round(v); d = np.sqrt(du * du + dv * dv)   # 0 at dot centre .. ~0.7
    r = np.sqrt(np.clip(1 - g, 0, 1)) * 0.62                                  # darker -> bigger dot
    ink = np.clip((r - d) * cell * 1.2 + 0.5, 0, 1)
    return 1 - ink

def build(key: str, L: dict, src_dir: str, out_dir: str, H: int) -> dict:
    im = Image.open(f'{src_dir}/{L["src"]}').convert('RGB')
    mask = Image.new('L', im.size, 0); ImageDraw.Draw(mask).polygon(L['poly'], fill=255)
    if 'cutbox' in L:
        ImageDraw.Draw(mask).rectangle(L['cutbox'], fill=0)
    if L['white']:   # drop the white ground and the white card stock inside the outline
        a = np.asarray(im).astype(np.int16)
        near = (a.min(axis=2) > 222) & (a.max(axis=2) - a.min(axis=2) < 26)
        m = np.asarray(mask) > 0
        mask = Image.fromarray(((m & ~near) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    mask = mask.filter(ImageFilter.GaussianBlur(0.8)).point(lambda v: 255 if v > 128 else 0)
    box = mask.getbbox(); im = im.crop(box); mask = mask.crop(box)
    s = H / im.height
    im = im.resize((round(im.width * s), H), Image.LANCZOS); mask = mask.resize(im.size, Image.LANCZOS).point(lambda v: 255 if v > 128 else 0)
    ga = np.asarray(ImageOps.grayscale(im)).astype(np.float32) / 255
    inside = ga[np.asarray(mask) > 0]                                    # stretch the hand's own tones, not the photo's
    lo, hi = np.percentile(inside, 2), np.percentile(inside, 99)
    ga = np.clip((ga - lo) / max(1e-3, hi - lo), 0, 1) ** L.get('gamma', 1.0)
    ga = np.clip((ga - 0.1) / 0.85, 0, 1) ** 1.4
    ht = halftone(ga)
    mix = ht * 0.8 + ga * 0.2                                                    # print dot over a soft grey
    tone = np.stack([mix * 214 + 22, mix * 208 + 21, mix * 192 + 20], axis=2).astype(np.uint8)
    pic = Image.fromarray(tone).convert('RGBA'); pic.putalpha(mask)
    pad = 12
    sheet = Image.new('RGBA', (pic.width + 2 * pad, pic.height + 2 * pad), (0, 0, 0, 0))
    ra = Image.new('L', sheet.size, 0); ra.paste(mask, (pad, pad))
    # scissors: a pale rim a few px wide, its edge nicked a little
    ra = ra.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.2))
    nz = np.random.default_rng(7).random(ra.size[::-1]) * 70
    ra = Image.fromarray(np.where(np.asarray(ra).astype(np.float32) + nz - 35 > 110, 255, 0).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
    rim = Image.new('RGBA', sheet.size, (222, 214, 192, 255)); rim.putalpha(ra)
    sheet.alpha_composite(rim); sheet.alpha_composite(pic, (pad, pad))
    left, right = (ImageOps.mirror(sheet), sheet) if L.get('right') else (sheet, ImageOps.mirror(sheet))
    left.save(f'{out_dir}/fp-{key}-l.webp', quality=86, method=6)
    right.save(f'{out_dir}/fp-{key}-r.webp', quality=86, method=6)
    return {'w': sheet.width, 'h': sheet.height}

if __name__ == '__main__':
    src_dir, out_dir = sys.argv[1], sys.argv[2]
    sizes = {k: build(k, L, src_dir, out_dir, 260 if k != 'b' else 300) for k, L in LOOKS.items()}
    print(json.dumps(sizes))
