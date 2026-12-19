"""Dec 19 off-theme replacements from Adobe Stock (free tier, licensed with the person's OK):
hymnal 1878233644, silver dollar 401224102, quiet booth 283940526, boxing gym 77594810.
Usage: python3 make_theme.py <dir with hymnal.jpg dollar.jpg booth.jpg gym.jpg>  (run from darkroom/game)"""
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

src = sys.argv[1]
ART = '../art'

def grey(im, gamma=1.0, contrast=1.1):
    g = ImageOps.grayscale(im)
    a = np.asarray(g).astype(float) / 255.0
    a = np.clip((a ** gamma - 0.5) * contrast + 0.5, 0, 1)
    return Image.fromarray((a * 255).astype(np.uint8)).convert('RGB')

def cover(im, w, h, fy=0.5):
    s = max(w / im.width, h / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = (im.width - w) // 2; y = round((im.height - h) * fy)
    return im.crop((x, y, x + w, y + h))

# backdrops: same size and names as the pictures they replace, grey like the rest
cover(grey(Image.open(f'{src}/booth.jpg'), 0.9, 1.15), 1400, 750, 0.62).save(f'{ART}/blobs/d47fb867a105d5a1c53785c715389da6.webp', quality=80)
cover(grey(Image.open(f'{src}/gym.jpg'), 1.05, 1.1), 1400, 986, 0.5).save(f'{ART}/blobs/ef0853b0a94a3ac7455f5ccfcf91b4c7.webp', quality=80)

# the silver dollar: the coin cut out of its black ground
d = Image.open(f'{src}/dollar.jpg').convert('RGB')
a = np.asarray(ImageOps.grayscale(d))
ys, xs = np.where(a > 40)
cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
r = min(xs.max() - xs.min(), ys.max() - ys.min()) / 2 - 2
coin = d.crop((int(cx - r), int(cy - r), int(cx + r), int(cy + r))).resize((300, 300), Image.LANCZOS)
yy, xx = np.mgrid[0:300, 0:300]
m = Image.fromarray((((xx - 149.5) ** 2 + (yy - 149.5) ** 2 <= 148 ** 2) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
coin = grey(coin, 0.95, 1.1); coin.putalpha(m); coin.save(f'{ART}/game/keeps/silver-dollar.webp', quality=85)

# the hymnal: the open book lifted off the table (the pages are the bright part)
h = Image.open(f'{src}/hymnal.jpg').convert('RGB')
g = np.asarray(ImageOps.grayscale(h)).astype(float)
bright = g > 150
rows = np.where(bright.mean(axis=1) > 0.35)[0]; cols = np.where(bright.mean(axis=0) > 0.35)[0]
y0, y1, x0, x1 = rows.min(), rows.max(), cols.min(), cols.max()
pad = 14  # keep the dark cover edge
book = h.crop((max(0, x0 - pad), max(0, y0 - pad), min(h.width, x1 + pad), min(h.height, y1 + pad)))
book = grey(book, 1.05, 1.15)
book.thumbnail((360, 360), Image.LANCZOS)
book.putalpha(255)
book.save(f'{ART}/game/keeps/hymnal.webp', quality=85)
print('ok', book.size)
