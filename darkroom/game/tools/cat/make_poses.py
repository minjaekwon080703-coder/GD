"""Cut the black cat's poses from licensed Adobe Stock photos (Dec 17, 2026; sources in art/game/kit/SOURCES.md).
Each pose becomes props/cat-<pose>.webp (the body, eyes darkened, a thin paper rim) and props/cat-<pose>-eyes.webp
(the lit eyes alone, white, so the game can tint them by Guilt).
Run from darkroom/:  python3 game/tools/cat/make_poses.py <folder with the Stock jpgs>
Needs numpy, pillow, scipy."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/catsrc'
H = 420  # height of every pose, in pixels
# pose: (file, crop box in the source as fractions x0 y0 x1 y1, grey out colour (the telephone))
POSES = {
    'beckon':  ('s179825997.jpg', (0.0, 0.0, 1.0, 1.0), False),
    'phone':   ('s220772218.jpg', (0.0, 0.0, 1.0, 1.0), True),
    'side':    ('s480102055.jpg', (0.0, 0.0, 0.5, 0.5), False),
    'back':    ('s480102055.jpg', (0.5, 0.0, 1.0, 0.5), False),
    'front':   ('s480102055.jpg', (0.0, 0.5, 0.5, 1.0), False),
    'yawn':    ('s480102055.jpg', (0.5, 0.5, 1.0, 1.0), False),
    'profile': ('s480102059.jpg', (0.0, 0.0, 1.0, 1.0), False),
}
PAPER = np.array([232, 224, 206], np.float32)


def cut(name, file, box, grey):
    im = Image.open(f'{SRC}/{file}').convert('RGB')
    w, h = im.size
    im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)))
    a = np.asarray(im).astype(np.float32)
    lum = a.mean(-1)
    sat = a.max(-1) - a.min(-1)
    fg = (lum < 150) | ((sat > 40) & (lum < 235))
    fg = ndi.binary_closing(fg, iterations=3)
    lab, n = ndi.label(fg)
    sizes = ndi.sum(fg, lab, range(1, n + 1))
    keep = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s > sizes.max() * 0.04])
    keep = ndi.binary_fill_holes(keep)
    ys, xs = np.nonzero(keep)
    pad = 14
    y0, y1, x0, x1 = max(0, ys.min() - pad), min(a.shape[0], ys.max() + pad), max(0, xs.min() - pad), min(a.shape[1], xs.max() + pad)
    a, keep, lum, sat = a[y0:y1, x0:x1], keep[y0:y1, x0:x1], lum[y0:y1, x0:x1], sat[y0:y1, x0:x1]
    s = H / a.shape[0]
    size = (max(1, round(a.shape[1] * s)), H)
    # eyes: bright, saturated yellow/orange pixels inside the cat
    r, gch, b = a[..., 0], a[..., 1], a[..., 2]
    eye = keep & (r > 110) & (r > b + 50) & (gch > b + 20) & (lum > 80)
    if grey: eye[:, int(eye.shape[1] * 0.6):] = False  # the telephone's dial is not an eye
    eye = ndi.binary_opening(eye, iterations=1)
    lab, n = ndi.label(eye)
    if n:
        sizes = ndi.sum(eye, lab, range(1, n + 1))
        eye = np.isin(lab, [i + 1 for i, sz in enumerate(sizes) if sz > 12])
    eyeSoft = ndi.gaussian_filter(ndi.binary_dilation(eye, iterations=2).astype(np.float32), 1.2)
    body = a.copy()
    if grey:  # the telephone: a grey photo like everything else (the eyes are their own layer anyway)
        body = np.repeat(a.mean(-1, keepdims=True), 3, -1) * 0.92 + 12
    body[..., :3] *= (1 - 0.85 * np.clip(eyeSoft, 0, 1))[..., None]
    # paper rim: the mask grown a little, filled with paper colour, under the cat
    alpha = ndi.gaussian_filter(keep.astype(np.float32), 1.0)
    rim = ndi.gaussian_filter(ndi.binary_dilation(keep, iterations=int(5 / s) + 2).astype(np.float32), 1.0)
    out = np.zeros((*a.shape[:2], 4), np.float32)
    out[..., :3] = body * alpha[..., None] + PAPER * (1 - alpha[..., None])
    out[..., 3] = np.clip(rim, 0, 1) * 255
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).resize(size, Image.LANCZOS).convert('LA').convert('RGBA').save(f'art/game/props/cat-{name}.webp', quality=88)
    ey = np.zeros((*a.shape[:2], 4), np.float32)
    ey[..., :3] = 255
    lit = np.clip((lum - 60) / 120, 0, 1)
    ey[..., 3] = np.clip(eyeSoft * (0.45 + 0.55 * lit), 0, 1) * 255
    Image.fromarray(ey.astype(np.uint8)).resize(size, Image.LANCZOS).save(f'art/game/props/cat-{name}-eyes.webp', lossless=True)
    print(name, size, 'eye px', int(eye.sum()))


for k, v in POSES.items():
    cut(k, *v)
