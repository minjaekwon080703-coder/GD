"""Card art effects: turn a licensed photo into each hero's card picture."""
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage as ndi

def cover(im, w, h, fx=.5, fy=.5, zoom=1.0):
    im = im.convert('RGB'); W, H = im.size
    s = max(w / W, h / H) * zoom; nw, nh = int(W * s + .5), int(H * s + .5)
    im = im.resize((nw, nh), Image.LANCZOS)
    x = int(min(max(fx * nw - w / 2, 0), nw - w)); y = int(min(max(fy * nh - h / 2, 0), nh - h))
    return im.crop((x, y, x + w, y + h))

def gray(im):
    g = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1), dtype=np.float32) / 255
    return g

def halftone(g, cell=4.0, ang=45, ink=(34, 32, 30), paper=(232, 229, 220), ss=3):
    """Round dot screen, supersampled."""
    h, w = g.shape
    G = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((w * ss, h * ss), Image.BILINEAR), np.float32) / 255
    yy, xx = np.mgrid[0:h * ss, 0:w * ss].astype(np.float32) / ss
    a = np.deg2rad(ang); u = (xx * np.cos(a) + yy * np.sin(a)) / cell; v = (-xx * np.sin(a) + yy * np.cos(a)) / cell
    d = np.hypot(u - np.round(u), v - np.round(v))  # 0..0.707
    dark = 1 - G; r = np.sqrt(dark / np.pi) * 1.0
    m = (d < r).astype(np.float32)
    M = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).resize((w, h), Image.LANCZOS), np.float32) / 255
    out = np.array(paper, np.float32)[None, None] * (1 - M[..., None]) + np.array(ink, np.float32)[None, None] * M[..., None]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))

def pencil(g, strength=1.0):
    """Graphite sketch as an alpha mask (1 = full graphite)."""
    inv = 1 - g
    b = ndi.gaussian_filter(inv, 6)
    dodge = np.clip(g / np.maximum(1 - b, 1e-3), 0, 1)
    tone = 1 - dodge
    # hatching from the darks
    h, w = g.shape; yy, xx = np.mgrid[0:h, 0:w]
    hatch = ((xx + yy) % 5 < 1).astype(np.float32) * np.clip((0.45 - g) * 2.4, 0, 1)
    hatch2 = ((xx - yy) % 6 < 1).astype(np.float32) * np.clip((0.25 - g) * 3, 0, 1)
    a = np.clip(tone * 1.8 * strength + hatch * .55 + hatch2 * .5, 0, 1)
    noise = np.random.default_rng(3).random((h, w)).astype(np.float32)
    a = a * (0.75 + 0.25 * noise)
    return a

def xdog(g, sigma=1.2, k=1.6, tau=.985, eps=.04, phi=60):
    a = ndi.gaussian_filter(g, sigma); b = ndi.gaussian_filter(g, sigma * k)
    d = a - tau * b
    e = np.where(d >= eps, 1.0, 1 + np.tanh(phi * (d - eps)))
    return np.clip(1 - e, 0, 1)  # line strength

def ink_mask(g, sigma=1.1, wobble=0.0, seed=1):
    m = xdog(g, sigma)
    if wobble:
        h, w = m.shape; rng = np.random.default_rng(seed)
        dy = ndi.gaussian_filter(rng.standard_normal((h, w)), 8) * wobble * 20
        dx = ndi.gaussian_filter(rng.standard_normal((h, w)), 8) * wobble * 20
        yy, xx = np.mgrid[0:h, 0:w]
        m = ndi.map_coordinates(m, [yy + dy, xx + dx], order=1, mode='nearest')
    return m

def charcoal(g):
    t = ndi.gaussian_filter(1 - g, 1.0)
    n = np.random.default_rng(5).random(g.shape).astype(np.float32)
    grain = ndi.gaussian_filter(n, .6)
    a = np.clip(t * 1.25 - .12 + (grain - .5) * .35 * t, 0, 1)
    return np.clip(a + xdog(g, 1.4) * .7, 0, 1)

def rgba(mask, color):
    h, w = mask.shape
    out = np.zeros((h, w, 4), np.uint8); out[..., :3] = color; out[..., 3] = (mask * 255).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')

def vignette_fade(mask, edge=10):
    h, w = mask.shape; yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum.reduce([xx, yy, w - 1 - xx, h - 1 - yy]).astype(np.float32)
    rng = np.random.default_rng(9); jitter = ndi.gaussian_filter(rng.random((h, w)), 4) * edge
    return mask * np.clip((d - jitter * .6) / edge, 0, 1)

import os
_S = None
def cutout(sid, src):
    """Subject cutout (RGBA), cached."""
    global _S
    p = f'/tmp/ca/cut/{sid}.png'
    if os.path.exists(p): return Image.open(p)
    from rembg import new_session, remove
    _S = _S or new_session('isnet-general-use')
    im = Image.open(src).convert('RGB'); im.thumbnail((1400, 1400))
    os.makedirs('/tmp/ca/cut', exist_ok=True); r = remove(im, session=_S); r.save(p); return r

def cover_rgba(im, w, h, fx=.5, fy=.5, zoom=1.0, fit=False):
    W, H = im.size
    s = (min if fit else max)(w / W, h / H) * zoom; nw, nh = max(1, int(W * s + .5)), max(1, int(H * s + .5))
    im = im.resize((nw, nh), Image.LANCZOS)
    c = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    x = int(fx * (w - nw)) if nw <= w else -int(min(max(fx * nw - w / 2, 0), nw - w))
    y = int(fy * (h - nh)) if nh <= h else -int(min(max(fy * nh - h / 2, 0), nh - h))
    c.paste(im, (x, y), im); return c

def subj(c):
    a = np.asarray(c, np.float32) / 255; m = a[..., 3]
    g = np.asarray(ImageOps.autocontrast(c.convert('RGB').convert('L'), cutoff=1), np.float32) / 255
    g = g * m + (1 - m)  # white paper around the subject
    return g, m

def lines(g, m, s1=0.9, s2=2.2, gain=9.0):
    d = ndi.gaussian_filter(g, s2) - ndi.gaussian_filter(g, s1)
    l = np.clip(d * gain, 0, 1)
    edge = np.clip(ndi.gaussian_filter(m, 1.0) * (1 - ndi.gaussian_filter(m, 1.0)) * 4 * 1.2, 0, 1)  # outline
    return np.clip(l + edge, 0, 1)

def sketch_mask(g, m, hatch=True, wob=0.0, seed=1):
    l = lines(g, m)
    h, w = g.shape; yy, xx = np.mgrid[0:h, 0:w]
    t = np.zeros_like(g)
    if hatch:
        t += ((xx + yy) % 5 < 1.2) * np.clip((0.6 - g) * 1.8, 0, 1) * .7
        t += ((xx - yy) % 6 < 1.2) * np.clip((0.32 - g) * 2.5, 0, 1) * .7
        t *= ndi.gaussian_filter(m, 1)
    a = np.clip(l * 1.1 + t, 0, 1)
    if wob:
        rng = np.random.default_rng(seed)
        dy = ndi.gaussian_filter(rng.standard_normal((h, w)), 7) * wob * 25
        dx = ndi.gaussian_filter(rng.standard_normal((h, w)), 7) * wob * 25
        a = ndi.map_coordinates(a, [yy + dy, xx + dx], order=1, mode='constant')
    n = np.random.default_rng(seed + 7).random((h, w)).astype(np.float32)
    return np.clip(a * (0.7 + 0.3 * n), 0, 1)

def charcoal2(g, m):
    t = np.clip((1 - g) * 1.1, 0, 1) * ndi.gaussian_filter(m, 1.2)
    n = ndi.gaussian_filter(np.random.default_rng(5).random(g.shape).astype(np.float32), .7)
    t = np.clip(t * (0.75 + 0.5 * (n - .5) * 2 * .5), 0, 1)
    return np.clip(t * .8 + lines(g, m, 1.0, 2.6, 7) * .8, 0, 1)
