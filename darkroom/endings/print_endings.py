"""Prints Kessler's nine ending photos in the Darkroom handled-paper finish.
Usage: python3 print_endings.py [src dir] [out dir] [fonts dir]

Each photo is printed as a halftone dot screen in near-black ink on light-grey paper (prints use a dot screen),
with a light-grey paper border torn round the outside, a fine fibre grain and the odd faint crease.
Per ending:
  confession  booking photo; the one print where the paper and the light go white
  too_late    the same booking photo, underexposed in a grey dawn (the placard reads 6 15 A M)
  burned      lit from below by the burning negative; one corner of the print is scorched
  fixer       printed through the safelight: the light patches in dusty red, red caught in his eyes
  dawn        looking up into a grey dawn, a fine soft screen
  silenced    his reflection in black water, the print rippled and water-stained
  half_truth  a Bay Courier clipping on newsprint: ABRAMS FREED, coarse screen
  loops       a contact sheet of one photo, his eyes emptier frame by frame, the last one crossed in red
  erased      the street under the lamp with a torn hole where he stood
"""
import math
import os
import random
import sys

import cv2
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "src")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "out")
FONTS = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, "fonts")
os.makedirs(OUT, exist_ok=True)

INK, PAPER, BORDER, FIBRE = 14.0, 182.0, 186.0, 176.0
RED = np.array([150, 38, 34], np.float32)      # muted, dusty safelight red


def font(name, size):
    return ImageFont.truetype(os.path.join(FONTS, name), size)


def noise(shape, rng):
    return rng.standard_normal(shape).astype(np.float32)


def streaks(shape, rng, angle, length, sigma=0.0):
    n = noise(shape, rng)
    if sigma:
        n = cv2.GaussianBlur(n, (0, 0), sigma)
    k = np.zeros((length, length), np.float32)
    c = length // 2
    for t in np.linspace(-c, c, length * 2):
        k[int(round(c + t * math.sin(angle))), int(round(c + t * math.cos(angle)))] = 1
    n = cv2.filter2D(n, -1, k / k.sum())
    return n / (n.std() + 1e-6)


def load(name, w):
    im = Image.open(os.path.join(SRC, name)).convert("L")
    h = round(im.size[1] * w / im.size[0])
    return np.asarray(im.resize((w, h), Image.LANCZOS), np.float32)


def tone(a, lo=8, hi=245, gamma=1.0):
    a = np.clip((a - np.percentile(a, 0.5)) / (np.percentile(a, 99.6) - np.percentile(a, 0.5)), 0, 1)
    return a ** gamma


def halftone(t, cell, angle=45, ink=INK, paper=PAPER):
    """t: 0 = ink, 1 = paper. Round dots of ink on the paper, a rotated screen."""
    h, w = t.shape
    gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    ca, sa = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    p = gx * ca + gy * sa
    q = -gx * sa + gy * ca
    dp = (p % cell) - cell / 2
    dq = (q % cell) - cell / 2
    d = np.sqrt(dp * dp + dq * dq)
    cover = np.clip(1 - t, 0, 1)                     # how much of the cell is ink
    rad = cell * 0.5 * np.sqrt(cover) * 1.42
    m = np.clip(rad - d + 0.5, 0, 1)                 # 1 = ink
    return paper - (paper - ink) * m


def handled(v, rng, rnd, cap=192.0, crease_chance=0.6):
    h, w = v.shape
    gy, gx = np.mgrid[0:h, 0:w].astype(np.float32)
    grain = streaks((h, w), rng, rnd.uniform(0, math.pi), 9) * 2.8 + noise((h, w), rng) * 1.5
    crease = np.zeros((h, w), np.float32)
    if rnd.random() < crease_chance:
        ca = rnd.uniform(0, math.pi)
        nx, ny = -math.sin(ca), math.cos(ca)
        cx, cy = rnd.uniform(0.3, 0.7) * w, rnd.uniform(0.3, 0.7) * h
        dist = (gx - cx) * nx + (gy - cy) * ny
        crease = 8.0 * np.exp(-(dist / 1.5) ** 2) - 7.0 * np.exp(-((dist - 3.2) / 2.0) ** 2)
    k = 0.25 + 0.75 * np.clip(v / 172.0, 0, 1)
    return np.clip(v + (grain + crease) * k, 0, cap)


def torn_mask(w, h, inset, rng, amp=46):
    """a rectangle with torn edges: 255 inside"""
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).rectangle([inset, inset, w - 1 - inset, h - 1 - inset], fill=255)
    nz = noise((h, w), rng)
    nz = cv2.GaussianBlur(nz, (0, 0), 3.0) * 1.4 + cv2.GaussianBlur(nz, (0, 0), 1.0) * 0.5
    nz = Image.fromarray(np.clip(128 + nz * amp, 0, 255).astype(np.uint8))
    rough = ImageChops.add(m.filter(ImageFilter.GaussianBlur(2.5)), nz, scale=2.0, offset=0)
    return rough.point(lambda q: 255 if q > 128 else 0).filter(ImageFilter.GaussianBlur(0.6))


def fibre_rim(edge, rng, rnd, strength=0.6):
    e8 = Image.fromarray(np.clip(edge, 0, 255).astype(np.uint8))
    ring = np.asarray(e8.filter(ImageFilter.MaxFilter(5)), np.float32) - edge
    fib = streaks(edge.shape, rng, rnd.uniform(0, math.pi), 7, 0.6)
    return np.clip(ring / 255 * np.clip((fib - 0.35) * 1.6, 0, 1) * strength, 0, 1)


def mount(img_rgb, seed, border=26, paper=BORDER, cap=192.0, clean_sides=()):
    """img_rgb: HxWx3 float print. Adds a light-grey paper border, torn outside (or cut on clean_sides),
    and returns an RGBA image."""
    rng = np.random.default_rng(seed)
    rnd = random.Random(seed)
    h, w, _ = img_rgb.shape
    H, W = h + 2 * border, w + 2 * border
    base = handled(np.full((H, W), paper - rnd.randint(0, 10), np.float32), rng, rnd, cap, 0.3)
    canvas = np.repeat(base[..., None], 3, 2)
    canvas[border:border + h, border:border + w] = img_rgb
    edge = np.asarray(torn_mask(W, H, 6, rng), np.float32)
    if clean_sides:
        clean = Image.new("L", (W, H), 0)
        ImageDraw.Draw(clean).rectangle([4, 4, W - 5, H - 5], fill=255)
        c = np.asarray(clean.filter(ImageFilter.GaussianBlur(0.6)), np.float32)
        z = np.zeros((H, W), np.float32)
        for s in clean_sides:
            if s == "t": z[:H // 3] = 1
            if s == "b": z[-H // 3:] = 1
            if s == "l": z[:, :W // 3] = 1
            if s == "r": z[:, -W // 3:] = 1
        z = cv2.GaussianBlur(z, (0, 0), 20)
        edge = edge * (1 - z) + c * z
    fa = fibre_rim(edge, rng, rnd)
    ea = edge / 255
    tot = ea + fa * (1 - ea)
    out = np.zeros((H, W, 4), np.float32)
    out[..., :3] = (canvas * ea[..., None] + FIBRE * fa[..., None] * (1 - ea[..., None])) / np.maximum(tot, 1e-4)[..., None]
    out[..., 3] = tot * 255
    return out


def save(out, name):
    Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA").save(
        os.path.join(OUT, name + ".webp"), "WEBP", quality=88, method=6)


def grey3(v):
    return np.repeat(v[..., None], 3, 2)


def printed(name, w, cell, seed, gamma=1.0, paper=PAPER, ink=INK, angle=45, pre=None, cap=192.0):
    a = load(name, w)
    if pre:
        a = pre(a)
    t = tone(a, gamma=gamma)
    v = halftone(t, cell, angle, ink, paper)
    rng = np.random.default_rng(seed)
    return handled(v, rng, random.Random(seed), cap)


W = 760
CELL = 4.2

# ---- Confession: the only white. The paper and the light are white, the light blooms down from above.
def confession():
    a = load("booking.png", W)
    t = tone(a, gamma=0.8)
    h, w = t.shape
    yy = np.linspace(0, 1, h)[:, None]
    xx = np.linspace(-1, 1, w)[None, :]
    bloom = np.exp(-((xx / 0.8) ** 2 + ((yy - 0.15) / 0.55) ** 2))
    t = np.clip(t + 0.35 * bloom, 0, 1)
    v = halftone(t, CELL, 45, INK, 255.0)
    rng = np.random.default_rng(11)
    v = handled(v, rng, random.Random(11), cap=255.0, crease_chance=0.2)
    v = np.clip(v + 18 * bloom, 0, 255)
    save(mount(grey3(v), 11, paper=250.0, cap=255.0), "confession")


# ---- Too late: the same booking photo, underexposed, grey dawn
def too_late():
    def pre(a):
        h, w = a.shape
        yy = np.linspace(0, 1, h)[:, None]; xx = np.linspace(-1, 1, w)[None, :]
        vign = 1 - 0.35 * (xx ** 2 + (yy - 0.4) ** 2)
        return a * vign
    v = printed("booking.png", W, CELL, 12, gamma=1.35, paper=168.0, pre=pre)
    v = np.asarray(v)
    save(mount(grey3(v), 12), "too_late")


# ---- Burned: lit from below by the burning negative; a scorched corner
def burned():
    v = printed("burned.png", W, CELL, 13, gamma=0.72)
    h, w = v.shape
    rng = np.random.default_rng(13)
    out = mount(grey3(v), 13)
    H, Wd = out.shape[:2]
    gy, gx = np.mgrid[0:H, 0:Wd].astype(np.float32)
    nz = cv2.GaussianBlur(noise((H, Wd), rng), (0, 0), 6) * 60 + cv2.GaussianBlur(noise((H, Wd), rng), (0, 0), 1.5) * 14
    d = np.sqrt((gx - Wd) ** 2 + (gy - H) ** 2) + nz          # distance from the bottom-right corner, ragged
    R0 = 0.30 * Wd
    gone = d < R0                                                # burnt away
    char = np.clip(1 - (d - R0) / 38, 0, 1)                      # blackened rim
    scorch = np.clip(1 - (d - R0) / 120, 0, 1) * 0.55            # brown-free scorch: just darker
    out[..., :3] *= (1 - scorch[..., None])
    out[..., :3] = out[..., :3] * (1 - char[..., None]) + 6 * char[..., None]
    out[..., 3] = np.where(gone, 0, out[..., 3])
    save(out, "burned")


# ---- The new fixer: printed through the safelight. Light patches go dusty red; red caught in his eyes.
def fixer():
    v = printed("fixer.png", W, CELL, 14, gamma=0.85)
    t = np.clip((v - INK) / (PAPER - INK), 0, 1)
    h, w = v.shape
    rgb = grey3(v) * 0.35 + (INK + t[..., None] * (RED - INK)) * 0.65
    # a stronger red glint in each eye (eye points in the 1024-wide photo, scaled)
    s = W / 1024
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    for (ex, ey) in ((452, 462), (612, 432)):
        g = np.exp(-(((xx - ex * s) / 5) ** 2 + ((yy - ey * s) / 3.5) ** 2)) * 0.55
        rgb = rgb * (1 - g[..., None]) + np.array([176, 44, 38], np.float32) * g[..., None]
    save(mount(rgb, 14), "fixer")


# ---- Silent dawn: a soft, fine screen, all grey
def dawn():
    v = printed("dawn.png", W, 3.6, 15, gamma=0.95, paper=178.0)
    save(mount(grey3(v), 15), "dawn")


# ---- Silenced: the reflection in black water. The print is rippled and water-stained.
def silenced():
    a = load("silenced.png", W)
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = 7 * np.sin(yy / 23.0 + 0.6 * np.sin(xx / 61.0)) + 3 * np.sin(yy / 9.0 + xx / 40.0)
    dy = 3 * np.sin(xx / 37.0)
    a = cv2.remap(a, (xx + dx).astype(np.float32), (yy + dy).astype(np.float32), cv2.INTER_LINEAR,
                  borderMode=cv2.BORDER_REFLECT)
    t = tone(a, gamma=0.55)
    v = halftone(t, CELL, 45, INK, PAPER)
    # the paper itself rippled where it got wet: a tide-line stain across the lower part
    rng = np.random.default_rng(16)
    v = handled(v, rng, random.Random(16))
    nz = cv2.GaussianBlur(noise((h, w), rng), (0, 0), 30) * 0.4
    stain = np.clip((yy / h - 0.62 + nz) * 6, 0, 1)
    tide = np.exp(-(((yy / h - 0.62 + nz) * h) / 3.0) ** 2)
    v = v * (1 - 0.22 * stain) - 30 * tide
    save(mount(grey3(np.clip(v, 0, 192)), 16), "silenced")


# ---- Half truth: a Bay Courier clipping. Headline, his face in the crowd, coarse screen on mid-grey newsprint.
def half_truth():
    news = 150.0
    pw = 820
    v = printed("halftruth.png", pw - 60, 5.4, 17, gamma=1.0, paper=news, ink=22.0)
    ph = v.shape[0]
    head_h, cap_h, col_h = 150, 46, 170
    H = head_h + ph + cap_h + col_h
    page = np.full((H, pw), news, np.float32)
    im = Image.fromarray(page.astype(np.uint8))
    d = ImageDraw.Draw(im)
    f_head = font("28 Days Later.ttf", 108)
    f_kick = font("Top Secret.ttf", 22)
    d.text((30, 12), "BAY COURIER  LATE EDITION", font=f_kick, fill=40)
    d.line([30, 44, pw - 30, 44], fill=40, width=2)
    tw = d.textlength("ABRAMS FREED", font=f_head)
    d.text(((pw - tw) / 2, 46), "ABRAMS FREED", font=f_head, fill=18)
    page = np.asarray(im, np.float32).copy()
    page[head_h:head_h + ph, 30:30 + v.shape[1]] = v
    im = Image.fromarray(page.astype(np.uint8)); d = ImageDraw.Draw(im)
    f_cap = font("Top Secret.ttf", 18)
    d.text((30, head_h + ph + 12), "OUTSIDE THE STATE PEN AT DAWN", font=f_cap, fill=40)
    # body columns: fake lines of type
    rnd = random.Random(17)
    y0 = head_h + ph + cap_h
    cols = 3; cw = (pw - 60 - 2 * 18) / cols
    for c in range(cols):
        x = 30 + c * (cw + 18)
        y = y0
        while y < H - 14:
            L = cw * (0.55 if rnd.random() < 0.12 else rnd.uniform(0.86, 1.0))
            d.line([x, y, x + L, y], fill=rnd.randint(70, 95), width=4)
            y += 11
    page = np.asarray(im, np.float32)
    rng = np.random.default_rng(170)
    # type showing through from the back, faintly
    ghost = np.zeros_like(page)
    for k in range(int(H / 11)):
        ghost[k * 11 + 5: k * 11 + 8, 30:pw - 30] = 1
    ghost = cv2.GaussianBlur(ghost, (0, 0), 1.6) * (rng.random(page.shape) > 0.2)
    page = page - 10 * ghost * (page > news - 2)
    page = handled(page, rng, random.Random(170), cap=160.0)
    save(mount(grey3(page), 17, border=4, paper=news, cap=160.0), "half_truth")


# ---- Too many loops: a contact sheet of the same photo; his eyes emptier each frame; the last crossed out in red.
def loops():
    a = load("loops.png", 400)                      # 400 x 400
    s = 400 / 1024
    eyes = [(455 * s, 405 * s), (580 * s, 398 * s)]
    hgt, wid = a.shape
    yy, xx = np.mgrid[0:hgt, 0:wid].astype(np.float32)
    em = np.zeros_like(a)
    for (ex, ey) in eyes:
        em = np.maximum(em, np.clip(1.6 * np.exp(-(((xx - ex) / 15) ** 2 + ((yy - ey) / 8) ** 2)), 0, 1))
    cheek = float(np.median(a[int(470 * s):int(500 * s), int(470 * s):int(560 * s)]))
    blank = np.full_like(a, cheek * 1.08)            # the eyes wash out to flat skin, nothing behind them
    lo, hi = np.percentile(a, 0.5), np.percentile(a, 99.6)
    frames = []
    for k in range(6):
        f = (k / 5) ** 0.8
        b = a * (1 - em * f) + blank * em * f
        b = b * (1 + 0.12 * f) + 12 * f            # each frame a little more washed out
        t = np.clip((b - lo) / (hi - lo), 0, 1) ** 0.72
        frames.append(halftone(t, 3.4, 45, INK, PAPER))
    fw, fh = 400, 400
    gap, sp = 26, 34                                 # frame gap, sprocket band
    cols, rows = 3, 2
    strip_h = fh + 2 * sp
    W2 = cols * fw + (cols + 1) * gap
    H2 = rows * strip_h + (rows + 1) * 22 + 40
    sheet = np.full((H2, W2), PAPER, np.float32)
    im = Image.fromarray(sheet.astype(np.uint8)); d = ImageDraw.Draw(im)
    f_no = font("Top Secret.ttf", 16)
    for r in range(rows):
        y = 22 + r * (strip_h + 22)
        d.rectangle([8, y, W2 - 8, y + strip_h], fill=12)
        for x in range(18, W2 - 18, 30):
            d.rounded_rectangle([x, y + 10, x + 14, y + 22], 3, fill=150)
            d.rounded_rectangle([x, y + strip_h - 22, x + 14, y + strip_h - 10], 3, fill=150)
        for c in range(cols):
            n = r * cols + c
            d.text((gap + c * (fw + gap) + 8, y + strip_h - 31), f"{12 + n}A", font=f_no, fill=120)
    d.text((14, H2 - 32), "KESSLER J   FILE 3 15   SHEET 1", font=f_no, fill=40)
    sheet = np.asarray(im, np.float32).copy()
    pos = []
    for n, fr in enumerate(frames):
        r, c = divmod(n, cols)
        x = gap + c * (fw + gap)
        y = 22 + r * (strip_h + 22) + sp
        sheet[y:y + fh, x:x + fw] = fr
        pos.append((x, y))
    rng = np.random.default_rng(18)
    sheet = handled(sheet, rng, random.Random(18))
    rgb = grey3(sheet)
    # Shaw's red grease-pencil X on the last frame: two waxy strokes, a little uneven
    x, y = pos[-1]
    mk = Image.new("L", (W2, H2), 0); md = ImageDraw.Draw(mk)
    rnd = random.Random(19)
    for (a0, b0) in (((x + 30, y + 40), (x + fw - 24, y + fh - 30)), ((x + fw - 36, y + 34), (x + 26, y + fh - 40))):
        pts = []
        for i in range(24):
            tt = i / 23
            pts.append((a0[0] + (b0[0] - a0[0]) * tt + rnd.uniform(-2, 2) + 10 * math.sin(tt * 3),
                        a0[1] + (b0[1] - a0[1]) * tt + rnd.uniform(-2, 2)))
        md.line(pts, fill=255, width=13, joint="curve")
    m = np.asarray(mk, np.float32) / 255
    wax = np.clip(noise((H2, W2), rng) * 0.35 + 0.8, 0, 1)    # grease pencil skips on the paper tooth
    m = cv2.GaussianBlur(m, (0, 0), 0.8) * wax
    rgb = rgb * (1 - m[..., None]) + RED * m[..., None]
    save(mount(rgb, 18, border=18), "loops")


# ---- Erased: the street under the lamp, with a torn hole where he stood
def erased():
    v = printed("erased.png", W, CELL, 20, gamma=0.85)
    out = mount(grey3(v), 20)
    H, Wd = out.shape[:2]
    rng = np.random.default_rng(21)
    rnd = random.Random(21)
    s = W / 1024; b = 26
    hole = Image.new("L", (Wd, H), 0)
    # roughly the man's outline, torn wide
    ImageDraw.Draw(hole).polygon([(b + x * s, b + y * s) for x, y in
                                  [(470, 450), (540, 448), (585, 545), (612, 600), (600, 760), (590, 920),
                                   (585, 1045), (420, 1048), (418, 900), (404, 690), (410, 580), (450, 540)]],
                                 fill=255)
    hole = hole.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(6))
    nz = noise((H, Wd), rng)
    nrm = lambda x: x / (x.std() + 1e-6)
    nz = (nrm(cv2.GaussianBlur(nz, (0, 0), 16.0)) * 1.0 + nrm(cv2.GaussianBlur(nz, (0, 0), 5.0)) * 0.45
          + nrm(cv2.GaussianBlur(nz, (0, 0), 1.3)) * 0.2)
    nzi = Image.fromarray(np.clip(128 + nz * 34, 0, 255).astype(np.uint8))
    rough = ImageChops.add(hole.filter(ImageFilter.GaussianBlur(3)), nzi, scale=2.0, offset=0)
    bw = np.asarray(rough.point(lambda q: 255 if q > 128 else 0), np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(bw)          # one hole: keep the biggest piece, no islands
    big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    bw = np.where(lab == big, 255, 0).astype(np.uint8)
    inv = 255 - bw
    n, lab, st, _ = cv2.connectedComponentsWithStats(inv)           # and no paper flecks left inside it
    outside = lab[0, 0]
    bw = np.where(lab == outside, 0, 255).astype(np.uint8)
    hm = np.asarray(Image.fromarray(bw).filter(ImageFilter.GaussianBlur(0.6)), np.float32)
    # a torn hole shows the paper's white-free core as a fibre rim on the print side
    keep = 255 - hm
    fa = fibre_rim(keep, rng, rnd, 0.75)
    grow = np.asarray(Image.fromarray(hm.astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), np.float32)
    lip = np.clip((grow - hm) / 255, 0, 1) * np.clip(streaks(hm.shape, rng, 1.2, 5) * 0.5 + 0.8, 0, 1)                       # a light-grey torn lip just inside the hole edge
    out[..., :3] = out[..., :3] * (1 - lip[..., None] * 0.9) + 170 * lip[..., None] * 0.9
    a3 = out[..., 3] / 255 * (keep / 255)
    a3 = np.maximum(a3, (fa * 0.9) * (out[..., 3] > 0))
    out[..., :3] = np.where((fa > 0)[..., None] & (keep[..., None] < 128), FIBRE, out[..., :3])
    out[..., 3] = np.clip(a3, 0, 1) * 255
    save(out, "erased")


JOBS = dict(confession=confession, too_late=too_late, burned=burned, fixer=fixer, dawn=dawn,
            silenced=silenced, half_truth=half_truth, loops=loops, erased=erased)

if __name__ == "__main__":
    only = sys.argv[4:]
    for k, fn in JOBS.items():
        if not only or k in only:
            fn()
            print("printed", k)
