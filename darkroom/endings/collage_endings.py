"""Builds Kessler's nine ending photos as patchwork collages (December 6, 2026).
Usage: python3 collage_endings.py [names...]
Needs src/ (the Figma photos), cut/ (the same photos with the background removed, from rembg) and fonts/.

Each ending is cut-outs on black card: torn backdrop strips (line screen), the figure cut out and printed in flat
posterized greys like the puppets, props as their own pieces, and a torn eye strip, cut from the photo a little larger,
printed in a fine full-detail halftone and pasted on top with its own light-grey border and shadow. The eyes are
framed bigger and closer than in a plain portrait.
"""
import math
import os
import random
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from print_endings import FIBRE, INK, RED, halftone, handled, noise, streaks  # noqa: E402

SRC, CUT, OUT, FONTS = (os.path.join(HERE, d) for d in ("src", "cut", "out", "fonts"))
os.makedirs(OUT, exist_ok=True)
LEV = (9.0, 42.0, 104.0, 172.0)
CW, CH = 760, 960

# eye centres in the source photos (pixels of the original 1024-wide images)
EYES = {"booking": [(432, 358), (585, 355)], "burned": [(405, 370), (640, 305)], "fixer": [(450, 462), (612, 432)],
        "dawn": [(395, 580), (488, 565)], "loops": [(455, 405), (580, 398)], "halftruth": [(325, 410), (398, 408)],
        "silenced": [(497, 808), (580, 846)]}


def rgb_load(name, folder=SRC):
    im = Image.open(os.path.join(folder, name + ".png"))
    return im.convert("RGBA") if folder == CUT else im.convert("RGB")


def gray(im):
    return np.asarray(im.convert("L"), np.float32)


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


# ---------- prints
def flat_print(g, mask, ink=(0.55, 0.2, 0.13), cell=6.0, levels=LEV, smooth=(5, 1.6)):
    """puppet finish: flat posterized greys, halftone dots only in the light patches"""
    gi = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
    a = np.asarray(gi.filter(ImageFilter.MedianFilter(smooth[0])).filter(ImageFilter.GaussianBlur(smooth[1])), np.float32)
    vals = a[mask > 100] if (mask > 100).any() else a.ravel()
    fb, fd, fm = ink
    t1, t2, t3 = (np.percentile(vals, 100 * q) for q in (fb, fb + fd, fb + fd + fm))
    tmax = max(t3 + 4, np.percentile(vals, 99.5))
    st = lambda v, t: np.clip((v - t) / 3.0 + 0.5, 0, 1)
    L = levels
    flat = L[0] + (L[1] - L[0]) * st(a, t1) + (L[2] - L[1]) * st(a, t2)
    w3 = st(a, t3)
    u = np.clip((a - t3) / (tmax - t3), 0, 1)
    h, w = a.shape
    gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    p, q = (gx + gy) / 1.4142, (gx - gy) / 1.4142
    dp, dq = (p % cell) - cell / 2, (q % cell) - cell / 2
    rad = cell * 0.5 * np.sqrt(0.12 + 0.7 * (1 - u))
    dot = np.clip(rad - np.sqrt(dp * dp + dq * dq) + 0.5, 0, 1)
    light = L[3] - (L[3] - 30) * dot
    return flat * (1 - w3) + light * w3


def fine_print(g, cell=2.9, paper=182.0, gamma=0.85, lohi=None):
    lo, hi = lohi or (np.percentile(g, 0.5), np.percentile(g, 99.7))
    t = np.clip((g - lo) / (hi - lo + 1e-6), 0, 1) ** gamma
    return halftone(t, cell, 45, INK, paper)


def line_print(g, period=5.0, angle=12, paper=150.0, ink=12.0, gamma=1.0, dim=1.0):
    lo, hi = np.percentile(g, 1), np.percentile(g, 99.5)
    t = (np.clip((g - lo) / (hi - lo + 1e-6), 0, 1) ** gamma) * dim
    h, w = g.shape
    gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    a = math.radians(angle)
    d = ((-gx * math.sin(a) + gy * math.cos(a)) % period) - period / 2
    width = period * (1 - t) * 0.95
    m = np.clip(width / 2 - np.abs(d) + 0.5, 0, 1)
    return paper - (paper - ink) * m


# ---------- pieces
def torn_edge(mask, grow, rng, amp=40, s1=3.0):
    k = int(grow) * 2 + 1
    m = Image.fromarray(np.clip(mask, 0, 255).astype(np.uint8)).point(lambda q: 255 if q > 90 else 0)
    if grow > 0:
        m = m.filter(ImageFilter.MaxFilter(k))
    nz = noise(mask.shape, rng)
    nz = cv2.GaussianBlur(nz, (0, 0), s1) * 1.4 + cv2.GaussianBlur(nz, (0, 0), 1.0) * 0.5
    nz = nz / (nz.std() + 1e-6)
    a = np.asarray(m.filter(ImageFilter.GaussianBlur(2.5)), np.float32)
    r = (a + 128 + nz * amp) / 2
    out = np.where(r > 128, 255, 0).astype(np.uint8)
    return np.asarray(Image.fromarray(out).filter(ImageFilter.GaussianBlur(0.6)), np.float32)


def piece(v, mask, seed, border=7, bcol=186.0, cap=192.0, rim=True, torn=True):
    """v: HxWx3 (or HxW) print; mask 0..255. Returns an RGBA float piece with a torn light-grey border
    (border=0: a thin dark cut edge) and a rim of fibres."""
    rng = np.random.default_rng(seed)
    rnd = random.Random(seed)
    if v.ndim == 2:
        v = np.repeat(v[..., None], 3, 2)
    pad = border + 12
    v = np.pad(v, ((pad, pad), (pad, pad), (0, 0)), mode="edge")
    mask = np.pad(mask, pad)
    h, w = mask.shape
    grain = streaks((h, w), rng, rnd.uniform(0, math.pi), 9) * 2.6 + noise((h, w), rng) * 1.4
    k = 0.25 + 0.75 * np.clip(v.mean(2) / 172.0, 0, 1)
    v = np.clip(v + (grain * k)[..., None], 0, max(cap, 192))
    edge = torn_edge(mask, border if border else 1.5, rng) if torn else \
        np.asarray(Image.fromarray(mask.astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * max(border, 1) + 1)), np.float32)
    col = (bcol - rnd.randint(0, 10)) if border else 40.0
    base = np.clip(col + grain * 0.8, 0, cap)
    ma = np.clip(mask / 255, 0, 1)
    rgb = v * ma[..., None] + base[..., None] * (1 - ma[..., None])
    ea = edge / 255
    fa = np.zeros_like(ea)
    if rim:
        ring = np.asarray(Image.fromarray(edge.astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), np.float32) - edge
        fib = streaks((h, w), rng, rnd.uniform(0, math.pi), 7, 0.6)
        fa = np.clip(ring / 255 * np.clip((fib - 0.35) * 1.6, 0, 1) * (0.6 if border else 0.4), 0, 1)
    tot = ea + fa * (1 - ea)
    out = np.zeros((h, w, 4), np.float32)
    out[..., :3] = (rgb * ea[..., None] + FIBRE * fa[..., None] * (1 - ea[..., None])) / np.maximum(tot, 1e-4)[..., None]
    out[..., 3] = tot * 255
    return out, pad


def paste(dst, pc, x, y, rot=0.0, shadow=0.75, lift=10, blur=7):
    """alpha-composite piece pc (RGBA float) onto dst (RGB float) with its top-left at x, y, rotated about its centre"""
    im = Image.fromarray(np.clip(pc, 0, 255).astype(np.uint8), "RGBA")
    if rot:
        w0, h0 = im.size
        im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
        x -= (im.size[0] - w0) / 2
        y -= (im.size[1] - h0) / 2
    p = np.asarray(im, np.float32)
    a = p[..., 3] / 255
    x, y = int(round(x)), int(round(y))
    H, W = dst.shape[:2]

    def blend(arr, alpha, ox, oy, fn):
        h, w = alpha.shape
        x0, y0 = max(ox, 0), max(oy, 0)
        x1, y1 = min(ox + w, W), min(oy + h, H)
        if x1 <= x0 or y1 <= y0:
            return
        sl = (slice(y0, y1), slice(x0, x1))
        ps = (slice(y0 - oy, y1 - oy), slice(x0 - ox, x1 - ox))
        fn(sl, ps)

    if shadow:
        sa = cv2.GaussianBlur(a, (0, 0), blur) * shadow
        # thickness: a hard dark edge just under the piece
        th = np.clip(np.roll(np.roll(a, 1, 0), 1, 1) - a, 0, 1) * 0.9

        def fs(sl, ps):
            dst[sl] *= (1 - np.maximum(sa[ps], 0))[..., None]
        blend(dst, sa, x + lift // 3, y + lift, fs)

        def ft(sl, ps):
            dst[sl] *= (1 - th[ps])[..., None]
        blend(dst, th, x, y, ft)

    def fp(sl, ps):
        dst[sl] = dst[sl] * (1 - a[ps][..., None]) + p[..., :3][ps] * a[ps][..., None]
    blend(dst, a, x, y, fp)


def card(w=CW, h=CH, seed=0, tone=11.0):
    rng = np.random.default_rng(seed)
    v = tone + streaks((h, w), rng, 0.3, 11) * 1.6 + noise((h, w), rng) * 1.2
    return np.repeat(np.clip(v, 0, 40)[..., None], 3, 2)


def strip_mask(w, h, rnd, ragged=0.06):
    """a torn strip: a rough quadrilateral, 255 inside"""
    m = Image.new("L", (w, h), 0)
    j = lambda: rnd.uniform(0, ragged)
    ImageDraw.Draw(m).polygon([(w * j(), h * j()), (w * (1 - j()), h * j()), (w * (1 - j()), h * (1 - j())),
                               (w * j(), h * (1 - j()))], fill=255)
    return np.asarray(m, np.float32)


def backdrop_strip(src_rgb, box, out_w, seed, period=5.0, angle=12, paper=140.0, dim=0.9, gamma=1.0, ragged=0.05):
    """a torn line-screen strip cut from a photo region"""
    rnd = random.Random(seed)
    crop = src_rgb.crop(box)
    oh = round(out_w * crop.size[1] / crop.size[0])
    g = gray(crop.resize((out_w, oh), Image.LANCZOS))
    v = line_print(g, period, angle, paper, 12.0, gamma, dim)
    return piece(v, strip_mask(out_w, oh, rnd, ragged), seed, border=0)[0]


def scale_cut(name, s):
    im = rgb_load(name, CUT)
    im = im.resize((round(im.size[0] * s), round(im.size[1] * s)), Image.LANCZOS)
    a = np.asarray(im.split()[3], np.float32)
    return gray(im.convert("RGB")), a


def figure(name, s, seed, border=7, ink=(0.55, 0.2, 0.13), clip_poly=None, levels=LEV, cap=192.0):
    g, a = scale_cut(name, s)
    if clip_poly is not None:
        m = Image.new("L", (a.shape[1], a.shape[0]), 0)
        ImageDraw.Draw(m).polygon([(x * s, y * s) for x, y in clip_poly], fill=255)
        a = a * (np.asarray(m, np.float32) / 255)
    a = np.where(a > 110, 255.0, 0.0)
    a = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7)), np.float32)
    v = flat_print(g, a, ink, levels=levels)
    pc, pad = piece(v, a, seed, border=border, cap=cap)
    return pc, pad


def eye_strip(name, s, seed, grow=1.1, wmul=2.3, hmul=0.62, cell=2.9, paper=182.0, gamma=0.85, cap=192.0,
              src=None, mod=None, border=6, bcol=186.0):
    """a torn strip across the eyes, cut from the photo, enlarged by `grow`, printed fine.
    Returns (piece, the strip's eye centre within the piece)."""
    (x1, y1), (x2, y2) = EYES[name]
    cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
    d = math.hypot(x2 - x1, y2 - y1)
    ang = math.degrees(math.atan2(y2 - y1, x2 - x1))
    im = src if src is not None else rgb_load(name)
    im = im.rotate(ang, center=(cx, cy), resample=Image.BICUBIC)       # level the eyes inside the strip
    bw, bh = d * wmul, d * hmul
    crop = im.crop((round(cx - bw / 2), round(cy - bh / 2), round(cx + bw / 2), round(cy + bh / 2)))
    k = s * grow
    crop = crop.resize((round(crop.size[0] * k), round(crop.size[1] * k)), Image.LANCZOS)
    g = gray(crop)
    if mod:
        g = mod(g)
    v = fine_print(g, cell, paper, gamma)
    rnd = random.Random(seed)
    m = strip_mask(g.shape[1], g.shape[0], rnd, 0.03)
    pc, pad = piece(v, m, seed, border=border, bcol=bcol, cap=cap)
    return pc, (pad + g.shape[1] / 2, pad + g.shape[0] / 2), -ang


def place_eyes(dst, name, s, fig_xy, seed, dx=4, dy=-3, rot=-1.4, **kw):
    """paste the eye strip so its eyes sit (nearly) over the figure's eyes"""
    (x1, y1), (x2, y2) = EYES[name]
    ex, ey = (x1 + x2) / 2 * s + fig_xy[0], (y1 + y2) / 2 * s + fig_xy[1]
    pc, (px, py), r0 = eye_strip(name, s, seed, **kw)
    paste(dst, pc, ex - px + dx, ey - py + dy, rot + r0, shadow=0.85, lift=9, blur=5)


def tape(dst, x, y, w, rot, seed, h=20):
    rnd = random.Random(seed)
    m = strip_mask(w, h, rnd, 0.04)
    v = np.full((h, w), 170.0)
    pc, _ = piece(v, m, seed, border=0, rim=False)
    pc[..., 3] *= 0.55
    paste(dst, pc, x, y, rot, shadow=0.15, lift=2, blur=2)


def tissue(dst, cx, cy, r, seed, col=RED, alpha=0.32):
    rnd = random.Random(seed)
    H, W = dst.shape[:2]
    m = Image.new("L", (W, H), 0)
    pts = [(cx + r * rnd.uniform(0.6, 1.1) * math.cos(t), cy + r * rnd.uniform(0.6, 1.1) * math.sin(t))
           for t in np.linspace(0, 2 * math.pi, 22, endpoint=False)]
    ImageDraw.Draw(m).polygon(pts, fill=255)
    a = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255 * alpha
    dst[:] = dst * (1 - a[..., None]) + col * a[..., None]


def save(dst, name, edge_seed=None):
    rng = np.random.default_rng(edge_seed or 5)
    H, W = dst.shape[:2]
    # the card itself: torn edge of black card with a thin grey fibre rim
    m = np.full((H, W), 0.0, np.float32)
    m[10:H - 10, 10:W - 10] = 255
    e = torn_edge(m, 0, rng, amp=46)
    out = np.dstack([np.clip(dst, 0, 255), e])
    Image.fromarray(out.astype(np.uint8), "RGBA").save(os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6)


# ---------- the endings
def fig_at(name, s, eye_target):
    (x1, y1), (x2, y2) = EYES[name]
    return eye_target[0] - (x1 + x2) / 2 * s, eye_target[1] - (y1 + y2) / 2 * s


def placard(d, seed, x, y, rot, k=0.78, paper=None):
    """the police placard (with his hands) cut out of the booking photo as its own prop"""
    src = rgb_load("booking")
    crop = src.crop((160, 925, 870, 1240))
    crop = crop.resize((round(crop.size[0] * k), round(crop.size[1] * k)), Image.LANCZOS)
    g = gray(crop)
    v = fine_print(g, 3.0, paper or 182.0, 0.9)
    m = strip_mask(g.shape[1], g.shape[0], random.Random(seed), 0.03)
    pc, pad = piece(v, m, seed, border=7, bcol=(paper or 186.0), cap=max(paper or 192.0, 192.0))
    paste(d, pc, x - pad, y - pad, rot)


def confession():
    d = card(seed=1, tone=14)
    src = rgb_load("booking")
    # white light: a torn scrap of white paper behind him, the only white in the game
    rnd = random.Random(1)
    m = strip_mask(640, 820, rnd, 0.05)
    v = np.full((820, 640), 246.0) - 18 * np.linspace(0, 1, 820)[:, None]
    pc, _ = piece(v, m, 2, border=0, cap=255)
    paste(d, pc, 50, 40, -1.5, shadow=0.7)
    hs = backdrop_strip(src, (760, 0, 1024, 760), 200, 3, paper=236, dim=0.55, gamma=0.8)  # the height chart
    paste(d, hs, 548, 70, 2.5)
    s = 0.98
    fx, fy = fig_at("booking", s, (380, 235))
    pc, pad = figure("booking", s, 4, levels=(12.0, 70.0, 150.0, 236.0), ink=(0.35, 0.2, 0.2), cap=250)
    paste(d, pc, fx - pad, fy - pad, 0.8)
    placard(d, 7, 150, 700, -2.5, paper=244.0)
    place_eyes(d, "booking", s, (fx, fy), 5, paper=250.0, bcol=244.0, cap=255.0, gamma=0.7)
    tape(d, 300, 28, 150, -3, 6)
    save(d, "confession")


def too_late():
    d = card(seed=11)
    src = rgb_load("booking")
    dawn = rgb_load("dawn")
    paste(d, backdrop_strip(dawn, (0, 0, 1024, 330), 720, 12, paper=120, dim=0.85), 20, 30, 1.2)       # grey dawn sky
    paste(d, backdrop_strip(src, (760, 0, 1024, 760), 180, 13, paper=110, dim=0.6), 560, 210, -2.0)    # the height chart
    s = 0.98
    fx, fy = fig_at("booking", s, (370, 240))
    pc, pad = figure("booking", s, 14, ink=(0.42, 0.24, 0.16))
    paste(d, pc, fx - pad, fy - pad, -1.0)
    placard(d, 17, 120, 690, 3.0)
    place_eyes(d, "booking", s, (fx, fy), 15, paper=160.0, gamma=1.05, bcol=172.0, rot=1.2)
    tape(d, 60, 18, 120, 4, 16)
    save(d, "too_late")


def burned():
    d = card(seed=21, tone=9)
    s = 0.95
    fx, fy = fig_at("burned", s, (370, 330))
    pc, pad = figure("burned", s, 24, ink=(0.6, 0.18, 0.12))
    paste(d, pc, fx - pad, fy - pad, 1.2)
    place_eyes(d, "burned", s, (fx, fy), 25, gamma=0.62, wmul=1.75, hmul=0.42)
    # the print itself scorched: a burnt bite out of the lower right corner of the whole card
    H, W = d.shape[:2]
    rng = np.random.default_rng(26)
    gy, gx = np.mgrid[0:H, 0:W].astype(np.float32)
    nz = cv2.GaussianBlur(noise((H, W), rng), (0, 0), 6)
    nz = nz / nz.std() * 22 + cv2.GaussianBlur(noise((H, W), rng), (0, 0), 1.5) * 10
    dist = np.sqrt((gx - W) ** 2 + (gy - H) ** 2) + nz
    R0 = 0.24 * W
    char = np.clip(1 - (dist - R0) / 30, 0, 1)
    d[:] = d * (1 - char[..., None] * 0.92)
    d[dist < R0] = 0
    save(d, "burned")
    im = Image.open(os.path.join(OUT, "burned.webp"))
    a = np.asarray(im, np.float32).copy()
    a[..., 3] = np.where(dist < R0, 0, a[..., 3])
    Image.fromarray(a.astype(np.uint8), "RGBA").save(os.path.join(OUT, "burned.webp"), "WEBP", quality=88, method=6)


def fixer():
    d = card(seed=31, tone=10)
    src = rgb_load("fixer")
    paste(d, backdrop_strip(src, (0, 260, 420, 700), 330, 32, paper=110, dim=0.8), 20, 120, -2)    # hanging prints
    paste(d, backdrop_strip(src, (0, 900, 520, 1280), 420, 33, paper=100, dim=0.8, angle=-8), 0, 690, 1.5)  # trays
    tissue(d, 120, 90, 150, 34, alpha=0.30)          # the safelight, red tissue
    tissue(d, 150, 110, 80, 35, alpha=0.35)
    s = 1.05
    fx, fy = fig_at("fixer", s, (420, 320))
    pc, pad = figure("fixer", s, 36, ink=(0.6, 0.2, 0.1))
    paste(d, pc, fx - pad, fy - pad, -0.8)
    tissue(d, 120, 160, 260, 37, alpha=0.12)         # its red cast over the scene
    pc, (px, py), r0 = eye_strip("fixer", s, 38, gamma=0.8)
    # red in his eyes: the strip printed through a red gel
    t = np.clip((pc[..., :3].mean(2) - INK) / (182 - INK), 0, 1)
    pc[..., :3] = pc[..., :3] * 0.45 + (INK + t[..., None] * (RED - INK)) * 0.55
    (x1, y1), (x2, y2) = EYES["fixer"]
    paste(d, pc, (x1 + x2) / 2 * s + fx - px + 4, (y1 + y2) / 2 * s + fy - py - 3, r0 - 1.0, shadow=0.85, lift=9, blur=5)
    save(d, "fixer")


def dawn():
    d = card(seed=41, tone=12)
    src = rgb_load("dawn")
    paste(d, backdrop_strip(src, (150, 0, 1024, 420), 700, 42, paper=150, dim=0.85, gamma=0.9), 30, 24, -1.2)   # fog, bridge
    paste(d, backdrop_strip(src, (500, 500, 1024, 1280), 330, 43, paper=120, dim=0.8, angle=80), 420, 380, 2)   # wet street
    s = 1.45
    fx, fy = fig_at("dawn", s, (330, 420))
    pc, pad = figure("dawn", s, 44, ink=(0.45, 0.22, 0.17))
    paste(d, pc, fx - pad, fy - pad, 1.0)
    place_eyes(d, "dawn", s, (fx, fy), 45, gamma=0.75, wmul=2.6, hmul=0.85, rot=-2.0)
    tape(d, 330, 14, 130, -2, 46)
    save(d, "dawn")


def silenced():
    d = card(seed=51, tone=8)
    src = rgb_load("silenced")
    paste(d, backdrop_strip(src, (0, 0, 760, 400), 560, 52, paper=110, dim=0.9, angle=-15), 0, 10, -2)   # the pier
    paste(d, backdrop_strip(src, (600, 300, 1024, 1280), 260, 53, paper=90, dim=0.9, angle=75), 500, 200, 1.5)
    # the reflection: a torn oval of black water with his face in it, rippled
    s = 1.55
    (x1, y1), (x2, y2) = EYES["silenced"]
    cx, cy = (x1 + x2) / 2, (y1 + y2) / 2 + 40
    box = (round(cx - 210), round(cy - 260), round(cx + 210), round(cy + 200))
    crop = src.crop(box)
    crop = crop.resize((round(crop.size[0] * s), round(crop.size[1] * s)), Image.LANCZOS)
    g = gray(crop)
    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = 9 * np.sin(yy / 26.0 + 0.6 * np.sin(xx / 70.0)) + 3 * np.sin(yy / 10.0 + xx / 45.0)
    g = cv2.remap(g, xx + dx, yy + 2 * np.sin(xx / 40.0), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    v = fine_print(g, 3.4, 170.0, 0.55)
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).ellipse([w * 0.06, h * 0.05, w * 0.94, h * 0.95], fill=255)
    pc, pad = piece(v, np.asarray(m, np.float32), 54, border=7)
    ox, oy = 380 - (cx - box[0]) * s, 470 - (cy - 40 - box[1]) * s
    paste(d, pc, ox - pad, oy - pad, 2.0)
    # the eye strip, rippled less, so the eyes hold still in the water
    def ripple(gg):
        hh, ww = gg.shape
        Y, X = np.mgrid[0:hh, 0:ww].astype(np.float32)
        return cv2.remap(gg, X + 3 * np.sin(Y / 9.0), Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    pc, (px, py), r0 = eye_strip("silenced", s, 55, src=src, mod=ripple, gamma=0.5, wmul=1.9, hmul=0.62)
    paste(d, pc, 380 - px + 3, 470 - py, r0 + 1.0, shadow=0.85, lift=9, blur=5)
    # his hat floating: cut from the corner of the water photo
    hat = src.crop((800, 880, 1024, 1240))
    hm = Image.new("L", hat.size, 0)
    ImageDraw.Draw(hm).ellipse([12, 20, 300, 350], fill=255)
    hg = gray(hat)
    pc, pad = piece(flat_print(hg, np.asarray(hm, np.float32)), np.asarray(hm, np.float32), 56, border=5)
    paste(d, pc, 470, 680, -8)
    save(d, "silenced")


def half_truth():
    d = card(seed=61, tone=12)
    src = rgb_load("halftruth")
    news = 150.0
    # the clipping: headline and the crowd photo on newsprint, coarse screen
    pw, ph = 690, 820
    page = Image.new("L", (pw, ph), int(news))
    dr = ImageDraw.Draw(page)
    dr.text((26, 14), "BAY COURIER  LATE EDITION", font=font("Top Secret.ttf", 22), fill=40)
    dr.line([26, 46, pw - 26, 46], fill=40, width=2)
    fh = font("28 Days Later.ttf", 96)
    tw = dr.textlength("ABRAMS FREED", font=fh)
    dr.text(((pw - tw) / 2, 48), "ABRAMS FREED", font=fh, fill=18)
    rnd = random.Random(62)
    y = 690
    while y < ph - 14:
        for c in range(3):
            x = 26 + c * 218
            dr.line([x, y, x + 200 * rnd.uniform(0.8, 1.0), y], fill=rnd.randint(70, 95), width=4)
        y += 11
    page = np.asarray(page, np.float32).copy()
    crowd = src.resize((640, 512), Image.LANCZOS)
    cg = gray(crowd)
    page[160:672, 25:665] = fine_print(cg, 5.6, news, 1.0) * 1.0
    m = strip_mask(pw, ph, random.Random(63), 0.02)
    pc, pad = piece(page, m, 64, border=0, cap=160)
    paste(d, pc, 35, 70, -1.0)
    # his head cut out and pasted into the crowd at a different screen angle (the half truth: a paste-up)
    s_crowd = 640 / 1280
    s = s_crowd * 1.35
    head = [(200, 300), (330, 225), (450, 290), (470, 420), (430, 520), (330, 560), (230, 520), (190, 420)]
    g = gray(src.resize((round(1280 * s), round(1024 * s)), Image.LANCZOS))
    hm = Image.new("L", (g.shape[1], g.shape[0]), 0)
    ImageDraw.Draw(hm).polygon([(x * s, y * s) for x, y in head], fill=255)
    hm = np.asarray(hm, np.float32)
    v = halftone(np.clip((g - 20) / 200, 0, 1), 4.2, 15, 22.0, news)
    pc, pad = piece(v, hm, 65, border=5, bcol=168)
    (x1, y1), (x2, y2) = EYES["halftruth"]
    ex_page = 35 + 25 + (x1 + x2) / 2 * s_crowd
    ey_page = 70 + 160 + (y1 + y2) / 2 * s_crowd
    fx, fy = ex_page - (x1 + x2) / 2 * s, ey_page - (y1 + y2) / 2 * s
    paste(d, pc, fx - pad, fy - pad, 2.5)
    place_eyes(d, "halftruth", s, (fx, fy), 66, grow=1.5, wmul=2.4, hmul=0.7, cell=2.6, paper=168.0, gamma=0.9,
               bcol=176.0, rot=-2.5)
    save(d, "half_truth")


def loops():
    src = rgb_load("loops")
    s = 0.5                                          # head and shoulders, close
    fw, fh = 300, 360
    gap, sp, cols, rows = 22, 30, 3, 2
    strip_h = fh + 2 * sp
    W2 = cols * fw + (cols + 1) * gap + 40
    H2 = rows * strip_h + (rows + 1) * 26 + 60
    d = card(W2, H2, seed=71, tone=11)
    rnd = random.Random(72)
    (x1, y1), (x2, y2) = EYES["loops"]
    ecx, ecy = (x1 + x2) / 2, (y1 + y2) / 2
    full = gray(src)
    lohi = (np.percentile(full, 0.5), np.percentile(full, 99.7))
    cheek = float(np.median(full[470:500, 470:560]))
    for r in range(rows):
        y = 26 + r * (strip_h + 26) + 20
        film = np.full((strip_h, W2 - 40), 12.0)
        fi = Image.fromarray(film.astype(np.uint8)); fd = ImageDraw.Draw(fi)
        for x in range(10, W2 - 50, 28):
            fd.rounded_rectangle([x, 8, x + 13, 19], 3, fill=140)
            fd.rounded_rectangle([x, strip_h - 19, x + 13, strip_h - 8], 3, fill=140)
        for c in range(cols):
            fd.text((gap + c * (fw + gap) + 6, strip_h - 27), f"{12 + r * cols + c}A", font=font("Top Secret.ttf", 14), fill=120)
        pc, _ = piece(np.asarray(fi, np.float32), strip_mask(W2 - 40, strip_h, rnd, 0.01), 73 + r, border=0)
        paste(d, pc, 20, y, rnd.uniform(-0.6, 0.6), shadow=0.6)
        for c in range(cols):
            n = r * cols + c
            f = (n / 5) ** 0.8
            x = 20 + gap + c * (fw + gap)
            box = (ecx - fw / 2 / s, ecy - 150 / s, ecx + fw / 2 / s, ecy + (fh - 150) / s)
            fr = gray(src.crop(tuple(round(b) for b in box)).resize((fw, fh), Image.LANCZOS))
            fr = fr * (1 + 0.1 * f) + 10 * f
            v = line_print(fr, 4.0, 12, 150.0, 12.0, 0.9, 0.95)
            fm = np.full((fh, fw), 255.0)
            pc, pad = piece(v, fm, 80 + n, border=0, torn=False, rim=False)
            paste(d, pc, x - pad, y + sp - pad, 0, shadow=0)

            def empty(gg, f=f):
                hh, ww = gg.shape
                Y, X = np.mgrid[0:hh, 0:ww].astype(np.float32)
                em = np.zeros_like(gg)
                k = s * 1.4
                for (exx, eyy) in ((ww / 2 - (x2 - x1) / 2 * k, hh / 2), (ww / 2 + (x2 - x1) / 2 * k, hh / 2)):
                    em = np.maximum(em, np.clip(1.6 * np.exp(-(((X - exx) / (17 * k)) ** 2 + ((Y - eyy) / (9 * k)) ** 2)), 0, 1))
                gg = gg * (1 - em * f) + cheek * 1.08 * em * f
                return gg * (1 + 0.1 * f) + 10 * f
            pc, (px, py), r0 = eye_strip("loops", s, 90 + n, grow=1.4, wmul=2.2, hmul=0.6, cell=2.3, mod=empty,
                                         gamma=0.8, border=4)
            paste(d, pc, x + fw / 2 - px + rnd.uniform(-3, 3), y + sp + 150 - py + rnd.uniform(-3, 2),
                  r0 + rnd.uniform(-2, 2), shadow=0.8, lift=6, blur=4)
            if n == 5:
                lastxy = (x, y + sp)
    dr = Image.new("L", (W2, H2), 0); md = ImageDraw.Draw(dr)
    x, y = lastxy
    for (a0, b0) in (((x + 20, y + 30), (x + fw - 18, y + fh - 24)), ((x + fw - 26, y + 26), (x + 18, y + fh - 30))):
        pts = [(a0[0] + (b0[0] - a0[0]) * t + rnd.uniform(-2, 2) + 8 * math.sin(t * 3),
                a0[1] + (b0[1] - a0[1]) * t + rnd.uniform(-2, 2)) for t in np.linspace(0, 1, 24)]
        md.line(pts, fill=255, width=12, joint="curve")
    rng = np.random.default_rng(99)
    mm = cv2.GaussianBlur(np.asarray(dr, np.float32) / 255, (0, 0), 0.8) * np.clip(noise((H2, W2), rng) * 0.35 + 0.8, 0, 1)
    d[:] = d * (1 - mm[..., None]) + RED * mm[..., None]
    im = Image.new("L", (W2, H2), 0)
    ImageDraw.Draw(im).text((30, H2 - 36), "KESSLER J   FILE 3 15   SHEET 1", font=font("Top Secret.ttf", 16), fill=255)
    tm = np.asarray(im, np.float32) / 255
    d[:] = d * (1 - tm[..., None]) + 150 * tm[..., None]
    save(d, "loops")


def erased():
    d = card(seed=81, tone=9)
    src = rgb_load("erased")
    paste(d, backdrop_strip(src, (380, 0, 860, 470), 420, 82, paper=130, dim=1.0, gamma=0.8), 190, 20, -1.5)   # the lamp
    paste(d, backdrop_strip(src, (0, 150, 330, 1000), 220, 83, paper=110, dim=0.9, angle=80), 10, 160, 1.8)     # buildings
    paste(d, backdrop_strip(src, (700, 200, 1024, 1050), 230, 84, paper=110, dim=0.9, angle=80), 530, 170, -1.2)
    paste(d, backdrop_strip(src, (0, 850, 1024, 1280), 740, 85, paper=120, dim=1.0, gamma=0.8, angle=5), 10, 690, 0.8)  # wet street
    # the strip he stood on, with a torn hole where he was: the black card shows through
    s = 0.95
    box = (330, 400, 690, 1100)
    crop = src.crop(box).resize((round(360 * s), round(700 * s)), Image.LANCZOS)
    g = gray(crop)
    v = line_print(g, 5.0, 12, 140.0, 12.0, 0.8, 1.0)
    h, w = g.shape
    rnd = random.Random(86)
    m = strip_mask(w, h, rnd, 0.05)
    hole = Image.new("L", (w, h), 0)
    ImageDraw.Draw(hole).polygon([((x - box[0]) * s, (y - box[1]) * s) for x, y in
                                  [(470, 450), (540, 448), (585, 545), (612, 600), (600, 760), (590, 920), (585, 1045),
                                   (420, 1048), (418, 900), (404, 690), (410, 580), (450, 540)]], fill=255)
    hole = hole.filter(ImageFilter.MaxFilter(15))
    rng = np.random.default_rng(87)
    hm = torn_edge(np.asarray(hole, np.float32), 0, rng, amp=60, s1=5.0)
    pc, pad = piece(v, np.clip(m - hm, 0, 255), 88, border=0)
    # a torn lip of paper fibres round the hole
    lip = np.pad(np.clip(np.asarray(Image.fromarray(hm.astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), np.float32) - hm, 0, 255), pad)
    pc[..., :3] = pc[..., :3] * (1 - lip[..., None] / 255 * 0.85) + 172 * lip[..., None] / 255 * 0.85
    pc[..., 3] = np.maximum(pc[..., 3], lip * 0.8)
    paste(d, pc, 380 - w / 2 - pad, 260 - pad, 0.6)
    save(d, "erased")


JOBS = dict(confession=confession, too_late=too_late, burned=burned, fixer=fixer, dawn=dawn, silenced=silenced,
            half_truth=half_truth, loops=loops, erased=erased)

if __name__ == "__main__":
    for k, fn in JOBS.items():
        if len(sys.argv) < 2 or k in sys.argv[1:]:
            fn()
            print("built", k, flush=True)
