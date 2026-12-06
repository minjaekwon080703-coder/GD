"""Cuts the v5 (mix) puppet pieces: two-point fit onto the rig, round joint caps, optional stretch before the
cut, then the mixed finish: the noir puppet's flat posterized greys, with halftone dots only in the light
patches, and a light-grey cut-paper border on the outer pieces."""
import os as _os
KIT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # the kit folder

import json
import math
import os
import random
import sys
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageOps

sys.path.insert(0, _os.path.join(KIT, "scripts"))
import rig as R

SRC = _os.path.join(KIT, "sources", "cutouts") + "/"
OUT = _os.path.join(KIT, "out") + "/"
os.makedirs(OUT, exist_ok=True)
ONLY = set(sys.argv[1:])
SS = 2
PAD = 14
LEVELS = (9.0, 42.0, 104.0, 172.0)   # black, dark grey, mid grey, light grey (no white)
DOT_INK, BORDER = 30.0, 188


def flare_fn(f):
    if "knots" in f:
        ky, ks = [k[0] for k in f["knots"]], [k[1] for k in f["knots"]]
        return lambda y: float(np.interp(y, ky, ks))

    def s(y):
        if y <= f["y0"]:
            return f["s0"]
        if y >= f["y1"]:
            return f["s1"]
        return f["s0"] + (f["s1"] - f["s0"]) * (y - f["y0"]) / (f["y1"] - f["y0"])
    return s


def load(spec):
    im = Image.open(SRC + spec["src"])
    if spec.get("whitebg"):
        rgb = np.asarray(im.convert("RGB")).astype(np.float32)
        a = np.clip((246 - rgb.min(axis=2)) * 12, 0, 255).astype(np.uint8)
        im = im.convert("RGBA"); im.putalpha(Image.fromarray(a).filter(ImageFilter.MedianFilter(5)))
    im = im.convert("RGBA")
    if spec.get("flip"):
        im = ImageOps.mirror(im)
    if spec.get("flare"):
        f = spec["flare"]; s = flare_fn(f)
        a = np.asarray(im); h, w = a.shape[:2]
        sy = np.array([s(y) for y in range(h)], dtype=np.float32)[:, None]
        mx = (f["c"] + (np.arange(w, dtype=np.float32)[None, :] - f["c"]) / sy).astype(np.float32)
        my = np.repeat(np.arange(h, dtype=np.float32)[:, None], w, axis=1)
        im = Image.fromarray(cv2.remap(a, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT,
                                       borderValue=(0, 0, 0, 0)), "RGBA")
    return im


def solve(sa, ra, sb, rb, ws):
    ex, ey = sb[0] - sa[0], sb[1] - sa[1]; sl = math.hypot(ex, ey); ex, ey = ex / sl, ey / sl
    ux, uy = rb[0] - ra[0], rb[1] - ra[1]; rl = math.hypot(ux, uy); ux, uy = ux / rl, uy / rl
    s = rl / sl
    fxv, fyv = -ey, ex; vx, vy = -uy, ux

    def fwd(p):
        dx, dy = p[0] - sa[0], p[1] - sa[1]
        a = dx * ex + dy * ey; b = dx * fxv + dy * fyv
        return (ra[0] + s * a * ux + s * ws * b * vx, ra[1] + s * a * uy + s * ws * b * vy)

    def inv(ox, oy):
        cu = 1 / (SS * s); cv = 1 / (SS * s * ws)
        qx0, qy0 = ox - ra[0], oy - ra[1]
        a0 = (qx0 * ux + qy0 * uy) / s; b0 = (qx0 * vx + qy0 * vy) / (s * ws)
        aX, aY = ux * cu, uy * cu; bX, bY = vx * cv, vy * cv
        return (aX * ex + bX * fxv, aY * ex + bY * fxv, sa[0] + a0 * ex + b0 * fxv,
                aX * ey + bX * fyv, aY * ey + bY * fyv, sa[1] + a0 * ey + b0 * fyv)
    return fwd, inv


def rough_grow(mask, px, seed):
    """grow a mask by about px, with a hand-cut, slightly torn edge"""
    random.seed(seed)
    k = px * 2 + 1
    grown = mask.point(lambda q: 255 if q > 90 else 0).filter(ImageFilter.MaxFilter(k))
    noise = Image.effect_noise(grown.size, 70).filter(ImageFilter.GaussianBlur(3))
    rough = ImageChops.add(grown.filter(ImageFilter.GaussianBlur(2.5)), noise, scale=2.0, offset=-64)
    return rough.point(lambda q: 255 if q > 128 else 0).filter(ImageFilter.GaussianBlur(0.7))


old = json.load(open(OUT + "pieces.json")) if ONLY and os.path.exists(OUT + "pieces.json") else {}
meta = {}
for i, name in enumerate(R.ORDER):
    spec = R.PIECES[name]
    if ONLY and name not in ONLY:
        meta[name] = old[name]
        continue
    src = load(spec)
    W0 = src.size[0]
    fx = (lambda x: W0 - x) if spec.get("flip") else (lambda x: x)
    if spec.get("flare"):
        fs = flare_fn(spec["flare"]); c0 = spec["flare"]["c"]
        pt = lambda p: (c0 + (fx(p[0]) - c0) * fs(p[1]), p[1])
    else:
        pt = lambda p: (fx(p[0]), p[1])
    m = Image.new("L", src.size, 0); d = ImageDraw.Draw(m)
    d.polygon([pt(p) for p in spec["poly"]], fill=255)
    for (c, r) in spec.get("caps", []):
        cx, cy = pt(c); d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    if spec.get("hole"):
        d.polygon([pt(p) for p in spec["hole"]], fill=0)
    m = ImageChops.multiply(m, src.split()[3])
    (sa, ra), (sb, rb) = spec["a"], spec["b"]
    fwd, inv = solve(pt(sa), ra, pt(sb), rb, spec.get("ws", 1.0))
    bb = m.getbbox()
    cs = [fwd((bb[0], bb[1])), fwd((bb[2], bb[1])), fwd((bb[2], bb[3])), fwd((bb[0], bb[3]))]
    x0 = math.floor(min(p[0] for p in cs)) - PAD; y0 = math.floor(min(p[1] for p in cs)) - PAD
    x1 = math.ceil(max(p[0] for p in cs)) + PAD; y1 = math.ceil(max(p[1] for p in cs)) + PAD
    size = ((x1 - x0) * SS, (y1 - y0) * SS)
    co = inv(x0, y0)
    rgb = src.convert("RGB").transform(size, Image.AFFINE, co, resample=Image.BICUBIC)
    alpha = m.transform(size, Image.AFFINE, co, resample=Image.BICUBIC)

    a = np.asarray(ImageOps.grayscale(rgb).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(2.2)),
                   dtype=np.float32)
    h, w = a.shape
    yy = np.linspace(0, 1, h)[:, None]; xx = np.linspace(0, 1, w)[None, :]
    if spec.get("shade"):
        # the hat brim's shadow: dark across the eyes, lifting toward the chin, lit from his right
        t = np.clip((yy - 0.3) / 0.55, 0, 1)
        a = a * (0.36 + 0.58 * t * t * (3 - 2 * t)) * (0.72 + 0.28 * xx)
    a = a * (0.72 + 0.56 * (0.55 * xx + 0.45 * (1 - yy)))  # light from the upper right
    inside = np.asarray(alpha) > 100
    fb, fd, fm = spec.get("ink", (0.6, 0.18, 0.12))
    vals = a[inside]
    t1, t2, t3 = (np.percentile(vals, 100 * q) for q in (fb, fb + fd, fb + fd + fm))
    tmax = max(t3 + 4.0, np.percentile(vals, 99.5))

    def step(v, t, wdt=3.0):
        return np.clip((v - t) / wdt + 0.5, 0, 1)
    Lv = LEVELS
    w3 = step(a, t3)
    flat = Lv[0] + (Lv[1] - Lv[0]) * step(a, t1) + (Lv[2] - Lv[1]) * step(a, t2)
    # light patches: halftone dots on light-grey paper, bigger dots where the patch is darker
    u = np.clip((a - t3) / (tmax - t3), 0, 1)
    gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    cell = 7.0
    p = (gx + gy) / 1.4142; q = (gx - gy) / 1.4142
    dp = (p % cell) - cell / 2; dq = (q % cell) - cell / 2
    rad = cell * 0.5 * np.sqrt(0.12 + 0.7 * (1 - u))
    dot = np.clip(rad - np.sqrt(dp * dp + dq * dq) + 0.5, 0, 1)
    if spec.get("dots") is False:
        dot = dot * 0  # the face keeps its flat light, so the cigarette and lip read cleanly
    light = Lv[3] - (Lv[3] - DOT_INK) * dot
    v = flat * (1 - w3) + light * w3
    g = Image.fromarray(np.clip(v, 0, 255).astype(np.uint8))
    fig = Image.merge("RGBA", (g, g, g, alpha))

    random.seed(300 + i)
    if spec.get("border"):
        edge = rough_grow(alpha, 7, 400 + i)
        col = BORDER - random.randint(0, 14)
    else:
        edge = rough_grow(alpha, 2, 400 + i)
        col = 70
    out = Image.new("RGBA", size, (col, col, col, 0)); out.putalpha(edge)
    out.alpha_composite(fig)
    b2 = out.getbbox()
    bx0, by0 = (b2[0] // SS) * SS, (b2[1] // SS) * SS
    bx1, by1 = -(-b2[2] // SS) * SS, -(-b2[3] // SS) * SS
    out = out.crop((bx0, by0, bx1, by1))
    out.save(OUT + name + ".webp", "WEBP", quality=86, method=6)
    meta[name] = {"x": x0 + bx0 // SS, "y": y0 + by0 // SS, "w": out.size[0] // SS, "h": out.size[1] // SS}
json.dump(meta, open(OUT + "pieces.json", "w"), indent=1)
print("ok", len(meta))
