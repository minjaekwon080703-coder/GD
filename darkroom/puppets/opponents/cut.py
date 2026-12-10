"""Cuts and prints a puppet's pieces in the handled-paper finish.
Usage: python3 cut.py <rig module> [piece names]   (e.g. python3 cut.py rig_thug head torso)

Same cut and print as Kessler's (two-point fit, round caps, stretch/mirror, posterized greys with halftone dots
only in the light patches), plus the handled-paper rules from Concept v1 (December 6, 2026):
  - paper texture: a fine fibre grain and the odd faint crease, low contrast, never lighter than light grey
  - torn outer edges with a thin rim of light-grey fibres; inner edges (joint caps and `clean` zones) stay
    clean scissor cuts
  - (thickness and lifting shadows are CSS on the board; fasteners are placed by the board builder)
Writes out_<rig>/<piece>.webp and out_<rig>/pieces.json next to this script."""
import importlib
import json
import math
import os
import random
import sys

import cv2
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
R = importlib.import_module(sys.argv[1])
ONLY = set(sys.argv[2:])
SRC = os.path.join(HERE, "src") + "/"
OUT = os.path.join(HERE, "out_" + R.NAME) + "/"
os.makedirs(OUT, exist_ok=True)

SS = 2
PAD = 16
LEVELS = (9.0, 42.0, 104.0, 172.0)   # black, dark grey, mid grey, light grey (no white)
DOT_INK, BORDER, FIBRE = 30.0, 188, 176
CELL = 7.0


def flare_fn(f):
    ky, ks = [k[0] for k in f["knots"]], [k[1] for k in f["knots"]]
    return lambda y: float(np.interp(y, ky, ks))


def load(spec):
    im = Image.open(SRC + spec["src"]).convert("RGBA")
    if spec.get("inpaint"):  # paint out something in the photo (Moreau's own rectangular glasses) before the cut
        rgb = np.asarray(im.convert("RGB")).copy(); mk = Image.new("L", im.size, 0)
        for poly in spec["inpaint"]:
            ImageDraw.Draw(mk).polygon(poly, fill=255)
        rgb = cv2.inpaint(rgb, np.asarray(mk), 9, cv2.INPAINT_TELEA)
        im = Image.merge("RGBA", (*Image.fromarray(rgb).split(), im.split()[3]))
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
    if spec.get("droop"):  # the shoulders sag away from the neck: content moves down by k*|x - c|, fading out lower down
        dr = spec["droop"]; a = np.asarray(im); h, w = a.shape[:2]
        wy = np.interp(np.arange(h), [k[0] for k in dr["knots"]], [k[1] for k in dr["knots"]]).astype(np.float32)[:, None]
        my = (np.arange(h, dtype=np.float32)[:, None] - dr["k"] * np.abs(np.arange(w, dtype=np.float32)[None, :] - dr["c"]) * wy)
        mx = np.repeat(np.arange(w, dtype=np.float32)[None, :], h, axis=0)
        im = Image.fromarray(cv2.remap(a, mx, my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT,
                                       borderValue=(0, 0, 0, 0)), "RGBA")
    return im


def droop_pt(spec, p):
    dr = spec.get("droop")
    if not dr:
        return p
    wy = float(np.interp(p[1], [k[0] for k in dr["knots"]], [k[1] for k in dr["knots"]]))
    return (p[0], p[1] + dr["k"] * abs(p[0] - dr["c"]) * wy)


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
    return fwd, inv, s


def noise(shape, rng):
    return rng.standard_normal(shape).astype(np.float32)


def streaks(shape, rng, angle, length, sigma=0.0):
    """noise smeared along one direction: paper fibres"""
    n = noise(shape, rng)
    if sigma:
        n = cv2.GaussianBlur(n, (0, 0), sigma)
    k = np.zeros((length, length), np.float32)
    c = length // 2
    dx, dy = math.cos(angle), math.sin(angle)
    for t in np.linspace(-c, c, length * 2):
        k[int(round(c + t * dy)), int(round(c + t * dx))] = 1
    k /= k.sum()
    n = cv2.filter2D(n, -1, k)
    return n / (n.std() + 1e-6)


def torn_grow(mask, px, rng):
    """grow a mask by about px with a torn edge (the old hand-cut edge, rougher and finer-grained)"""
    k = px * 2 + 1
    grown = mask.point(lambda q: 255 if q > 90 else 0).filter(ImageFilter.MaxFilter(k))
    nz = noise((mask.size[1], mask.size[0]), rng)
    nz = cv2.GaussianBlur(nz, (0, 0), 3.0) * 1.4 + cv2.GaussianBlur(nz, (0, 0), 1.0) * 0.5
    nz = Image.fromarray(np.clip(128 + nz * 46, 0, 255).astype(np.uint8))
    rough = ImageChops.add(grown.filter(ImageFilter.GaussianBlur(2.5)), nz, scale=2.0, offset=-64)
    return rough.point(lambda q: 255 if q > 128 else 0).filter(ImageFilter.GaussianBlur(0.6))


def clean_grow(mask, px):
    k = px * 2 + 1
    return mask.point(lambda q: 255 if q > 90 else 0).filter(ImageFilter.MaxFilter(k)).filter(ImageFilter.GaussianBlur(0.7))


old = json.load(open(OUT + "pieces.json")) if ONLY and os.path.exists(OUT + "pieces.json") else {}
meta = {}
for i, name in enumerate(R.ORDER):
    spec = R.PIECES[name]
    if ONLY and name not in ONLY:
        meta[name] = old[name]
        continue
    rng = np.random.default_rng(1000 + 37 * i + R.SEED)
    rnd = random.Random(2000 + i + R.SEED)
    src = load(spec)
    W0 = src.size[0]
    fx = (lambda x: W0 - x) if spec.get("flip") else (lambda x: x)
    if spec.get("flare"):
        fs = flare_fn(spec["flare"]); c0 = spec["flare"]["c"]
        pt0 = lambda p: (c0 + (fx(p[0]) - c0) * fs(p[1]), p[1])
    else:
        pt0 = lambda p: (fx(p[0]), p[1])
    pt = lambda p, _s=spec: droop_pt(_s, pt0(p))
    m = Image.new("L", src.size, 0); d = ImageDraw.Draw(m)
    d.polygon([pt(p) for p in spec["poly"]], fill=255)
    for (c, r) in spec.get("caps", []):
        cx, cy = pt(c); d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    if spec.get("hole"):
        d.polygon([pt(p) for p in spec["hole"]], fill=0)
    m = ImageChops.multiply(m, src.split()[3])
    (sa, ra), (sb, rb) = spec["a"], spec["b"]
    fwd, inv, scale = solve(pt(sa), ra, pt(sb), rb, spec.get("ws", 1.0))
    bb = m.getbbox()
    cs = [fwd((bb[0], bb[1])), fwd((bb[2], bb[1])), fwd((bb[2], bb[3])), fwd((bb[0], bb[3]))]
    x0 = math.floor(min(p[0] for p in cs)) - PAD; y0 = math.floor(min(p[1] for p in cs)) - PAD
    x1 = math.ceil(max(p[0] for p in cs)) + PAD; y1 = math.ceil(max(p[1] for p in cs)) + PAD
    size = ((x1 - x0) * SS, (y1 - y0) * SS)
    co = inv(x0, y0)
    rgb = src.convert("RGB").transform(size, Image.AFFINE, co, resample=Image.BICUBIC)
    alpha = m.transform(size, Image.AFFINE, co, resample=Image.BICUBIC)

    def to_px(p):  # photo point (before flip/flare) -> this piece's pixels
        b = fwd(pt(p)); return ((b[0] - x0) * SS, (b[1] - y0) * SS)

    # ---- print: posterized greys, halftone only in the light patches
    sm = spec.get("smooth", (7, 2.2))
    gray = ImageOps.grayscale(rgb)
    if spec.get("clahe"):  # local contrast first, so a flat old photo keeps its features once posterized
        gray = Image.fromarray(cv2.createCLAHE(clipLimit=spec["clahe"], tileGridSize=(4, 4)).apply(np.asarray(gray)))
    a = np.asarray(gray.filter(ImageFilter.MedianFilter(sm[0])).filter(ImageFilter.GaussianBlur(sm[1])),
                   dtype=np.float32)
    h, w = a.shape
    yy = np.linspace(0, 1, h)[:, None]; xx = np.linspace(0, 1, w)[None, :]
    lx = R.LIGHT_X  # where the key light comes from: 1 = the right, 0 = the left
    if spec.get("shade"):
        t0, span = spec["shade"]
        t = np.clip((yy - t0) / span, 0, 1)
        a = a * (0.34 + 0.6 * t * t * (3 - 2 * t)) * (0.72 + 0.28 * (xx if lx else 1 - xx))
    if spec.get("light", True):
        a = a * (0.72 + 0.56 * (0.55 * (xx if lx else 1 - xx) + 0.45 * (1 - yy)))
    inside = np.asarray(alpha) > 100
    fb, fd, fm = spec.get("ink", (0.6, 0.18, 0.12))
    vals = a[inside]
    if spec.get("ink_poly"):  # pieces cut from one photo that must print alike (the apron halves): thresholds from the whole region
        mk = Image.new("L", src.size, 0); ImageDraw.Draw(mk).polygon([pt(p) for p in spec["ink_poly"]], fill=255)
        mk = ImageChops.multiply(mk, src.split()[3])
        gs = ImageOps.grayscale(src.convert("RGB")).filter(ImageFilter.MedianFilter(sm[0]))
        vals = np.asarray(gs, np.float32)[np.asarray(mk) > 100]
    t1, t2, t3 = (np.percentile(vals, 100 * q) for q in (fb, fb + fd, fb + fd + fm))
    tmax = max(t3 + 4.0, np.percentile(vals, 99.5))

    def step(v, t, wdt=3.0):
        return np.clip((v - t) / wdt + 0.5, 0, 1)
    Lv = LEVELS
    w3 = step(a, t3)
    flat = Lv[0] + (Lv[1] - Lv[0]) * step(a, t1) + (Lv[2] - Lv[1]) * step(a, t2)
    u = np.clip((a - t3) / (tmax - t3), 0, 1)
    gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    p = (gx + gy) / 1.4142; q = (gx - gy) / 1.4142
    dp = (p % CELL) - CELL / 2; dq = (q % CELL) - CELL / 2
    rad = CELL * 0.5 * np.sqrt(0.12 + 0.7 * (1 - u))
    dot = np.clip(rad - np.sqrt(dp * dp + dq * dq) + 0.5, 0, 1)
    if spec.get("dots") is False:
        dot = dot * 0
    light = Lv[3] - (Lv[3] - DOT_INK) * dot
    v = flat * (1 - w3) + light * w3

    # glasses catching the light: the lenses print as flat light grey with a band of fine dots, no eyes
    if spec.get("glare"):
        gm = Image.new("L", size, 0); gd = ImageDraw.Draw(gm)
        for (c, r) in spec["glare"]:
            cx, cy = to_px(c); rr = r * scale * SS
            gd.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=255)
        gm = np.asarray(gm.filter(ImageFilter.GaussianBlur(1.0)), np.float32) / 255
        band = np.clip(1 - np.abs(((gx - gy) / 1.4142) % 46 - 23) / 9, 0, 1)
        lens = Lv[3] - (Lv[3] - 120) * np.clip(dot * 1.3, 0, 1) * band * 0.7
        v = v * (1 - gm) + lens * gm

    # ---- handled paper: fibre grain and the odd faint crease (low contrast, never above light grey)
    ang = rnd.uniform(0, math.pi)
    grain = streaks((h, w), rng, ang, 9) * 2.6 + noise((h, w), rng) * 1.4
    crease = np.zeros((h, w), np.float32)
    if rnd.random() < R.CREASE_CHANCE:
        ca = rnd.uniform(0, math.pi); nx, ny = -math.sin(ca), math.cos(ca)
        cx, cy = rnd.uniform(0.3, 0.7) * w, rnd.uniform(0.3, 0.7) * h
        dist = (gx - cx) * nx + (gy - cy) * ny
        crease = 7.0 * np.exp(-(dist / 1.4) ** 2) - 6.0 * np.exp(-((dist - 3.0) / 1.8) ** 2)

    def paper(vv):
        k = 0.25 + 0.75 * np.clip(vv / 172.0, 0, 1)   # texture shows most on the light paper, little on solid ink
        return np.clip(vv + (grain + crease) * k, 0, 192)
    v = paper(v)
    g = Image.fromarray(np.clip(v, 0, 255).astype(np.uint8))
    fig = Image.merge("RGBA", (g, g, g, alpha))

    # ---- edges: torn outside, clean scissor cuts at the joints and wherever a piece tucks under another
    zone = Image.new("L", size, 0); zd = ImageDraw.Draw(zone)
    for (c, r) in list(spec.get("caps", [])) + list(spec.get("clean", [])):
        cx, cy = to_px(c); rr = r * scale * SS + 10
        zd.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=255)
    Z = np.asarray(zone.filter(ImageFilter.GaussianBlur(4)), np.float32) / 255
    border = spec.get("border")
    gpx = 7 if border else 2
    torn = np.asarray(torn_grow(alpha, gpx, rng), np.float32)
    cut = np.asarray(clean_grow(alpha, gpx), np.float32)
    edge = torn * (1 - Z) + cut * Z
    if spec.get("seam"):
        sz = Image.new("L", size, 0); sd = ImageDraw.Draw(sz)
        for (c, r) in spec["seam"]:
            cx, cy = to_px(c); rr = r * scale * SS
            sd.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=255)
        S = np.asarray(sz.filter(ImageFilter.GaussianBlur(3)), np.float32) / 255
        edge = edge * (1 - S) + np.asarray(alpha, np.float32) * S
        Z = np.maximum(Z, S)
    col = (BORDER - rnd.randint(0, 14)) if border else 70.0
    base = np.full((h, w), col, np.float32)
    if border:
        base = paper(base)
    # a thin rim of light-grey fibres along the torn edge only
    e8 = Image.fromarray(np.clip(edge, 0, 255).astype(np.uint8))
    ring = np.asarray(e8.filter(ImageFilter.MaxFilter(5 if border else 3)), np.float32) - edge
    fib = streaks((h, w), rng, rnd.uniform(0, math.pi), 7, 0.6)
    fa = np.clip(ring / 255 * np.clip((fib - 0.35) * 1.6, 0, 1) * (1 - Z) * (0.62 if border else 0.5), 0, 1)
    out = np.zeros((h, w, 4), np.float32)
    ea = edge / 255
    tot = ea + fa * (1 - ea)
    colv = (base * ea + FIBRE * fa * (1 - ea)) / np.maximum(tot, 1e-4)
    out[..., 0] = out[..., 1] = out[..., 2] = colv
    out[..., 3] = tot * 255
    outim = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")
    outim.alpha_composite(fig)
    b2 = outim.getbbox()
    bx0, by0 = (b2[0] // SS) * SS, (b2[1] // SS) * SS
    bx1, by1 = -(-b2[2] // SS) * SS, -(-b2[3] // SS) * SS
    outim = outim.crop((bx0, by0, bx1, by1))
    outim.save(OUT + name + ".webp", "WEBP", quality=86, method=6)
    meta[name] = {"x": x0 + bx0 // SS, "y": y0 + by0 // SS, "w": outim.size[0] // SS, "h": outim.size[1] // SS}
json.dump(meta, open(OUT + "pieces.json", "w"), indent=1)
print("ok", R.NAME, len(meta))
