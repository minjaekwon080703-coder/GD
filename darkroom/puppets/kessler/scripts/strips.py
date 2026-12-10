"""Prints the backdrop strips (the foggy city and the streetlamp) as torn halftone / line-screen paper."""
import os as _os
KIT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # the kit folder

import numpy as np, random
from PIL import Image, ImageFilter, ImageOps, ImageDraw
OUT = _os.path.join(KIT, "out") + "/"
INK, PAPER, BORDER = 9.0, 158.0, 176

def torn_mask(w, h, seed, amp=10, step=6):
    r = random.Random(seed); pts = []
    x = 0
    while x < w: pts.append((x, r.uniform(0, amp))); x += step * r.uniform(0.5, 1.5)
    y = 0
    while y < h: pts.append((w - r.uniform(0, amp * 0.6), y)); y += step * r.uniform(0.5, 1.5)
    x = w
    while x > 0: pts.append((x, h - r.uniform(0, amp))); x -= step * r.uniform(0.5, 1.5)
    y = h
    while y > 0: pts.append((r.uniform(0, amp * 0.6), y)); y -= step * r.uniform(0.5, 1.5)
    m = Image.new("L", (w, h), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return m

def printed(img, fb, top, screen, c=6.0):
    a = np.asarray(ImageOps.grayscale(img).filter(ImageFilter.GaussianBlur(0.8)), dtype=np.float32)
    t0 = np.percentile(a, 100 * fb); t1 = np.percentile(a, 100 * top)
    dark = 1 - np.clip((a - t0) / max(1, t1 - t0), 0, 1)
    h, w = a.shape; gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    if screen == "lines":
        ink = np.clip(c / 2 * np.sqrt(dark) * 1.05 - np.abs((gx % c) - c / 2) + 0.5, 0, 1)
    else:
        u = (gx + gy) / 1.4142; v = (gx - gy) / 1.4142
        du = (u % c) - c / 2; dv = (v % c) - c / 2
        ink = np.clip(c * 0.74 * np.sqrt(dark) - np.sqrt(du * du + dv * dv) + 0.5, 0, 1)
    ink = np.maximum(ink, np.clip((t0 - a) / 3 + 0.5, 0, 1))
    return Image.fromarray(np.clip(PAPER - (PAPER - INK) * ink, 0, 255).astype(np.uint8))

def strip(src, crop, size, seed, fb, top, screen, name):
    im = Image.open(src).convert("RGB").crop(crop).resize(size, Image.LANCZOS)
    g = printed(im, fb, top, screen); w, h = size
    m = Image.new("L", size, 0); m.paste(torn_mask(w - 24, h - 24, seed, amp=14, step=7), (12, 12))
    out = Image.new("RGBA", size, (BORDER, BORDER, BORDER, 0)); out.putalpha(torn_mask(w, h, seed + 1, amp=12, step=5))
    out.alpha_composite(Image.merge("RGBA", (g, g, g, m)))
    out.save(OUT + name + ".webp", "WEBP", quality=82)
    out.convert("RGB").resize((w // 3, h // 3)).save(_os.path.join(KIT, "previews", "chk_" + name + ".jpg"))

# skyline: the left half (fog and towers, no famous spire)
strip(_os.path.join(KIT, "sources", "raw", "AdobeStock_265803726_city-fog.jpg"), (0, 520, 520, 806), (1140, 630), 51, 0.3, 0.97, "dots", "bg_skyline")
strip(_os.path.join(KIT, "sources", "raw", "AdobeStock_485109177_streetlamp.jpg"), (300, 40, 900, 1067), (345, 660), 61, 0.34, 0.985, "lines", "bg_lamp")
