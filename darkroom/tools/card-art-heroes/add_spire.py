"""Pictures for Kessler's Dec 22 cards: free Adobe Stock photos in the silver-print look of art/cards.
Usage: python3 add_spire.py <folder with the photos as <stock number>.jpg>"""
import math, os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from fx import cover
PAPER, INK = 168, 20
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art', 'cards')
# card: (Adobe Stock number, centre x, centre y, zoom, and a gamma where the photo is very dark or pale)
PICKS = {
    'every-punch-i-know': (240697165, .5, .62, 1.35, .8), 'smash-the-glass': (213713335, .65, .45, 1.15),
    'empty-his-pockets': (270963251, .5, .55, 1.15), 'needle-him': (74157090, .5, .45, 1.3),
    'raw-nerve': (408384727, .72, .5, 1.0), 'bad-temper': (246143370, .5, .5, 1.0),
    'slow-leak': (1596427517, .68, .4, 1.3), 'take-it-on-the-chin': (1625701806, .47, .5, 1.7),
    'sore-spot': (169954020, .5, .5, 1.0), 'notches': (360886680, .5, .4, 1.3),
    'full-house': (1197314024, .57, .5, 1.6), 'twist-the-knife': (549580072, .65, .4, 1.25),
    'poison-pen': (226754817, .6, .55, 1.15), 'ashtray': (245373350, .6, .55, 1.0),
    'used-to-it': (277314684, .55, .45, 1.35), 'small-favor': (274582999, .5, .5, 1.35),
    'burn-after-reading': (260541888, .5, .55, 1.0, .5), 'burn-the-file': (348854126, .5, .5, 1.05),
    'midnight-oil': (272334858, .72, .62, 1.25, .8), 'last-page': (246983065, .5, .5, 1.0, 3.2),
    'keep-moving': (553189568, .5, .55, 1.0), 'dripping-tap': (483358613, .65, .5, 1.25),
    'short-fuse': (256961060, .55, .5, 1.2), 'shard': (427104470, .5, .5, 1.15),
}

def screen(t, pitch=4.8, angle=45):
    h, w = t.shape; yy, xx = np.mgrid[0:h, 0:w].astype(float); a = math.radians(angle)
    u = xx * math.cos(a) + yy * math.sin(a); v = -xx * math.sin(a) + yy * math.cos(a)
    s = (.5 + .25 * (np.cos(2 * math.pi * u / pitch) + np.cos(2 * math.pi * v / pitch))) * .94 + .03
    return np.where(t < s, INK, PAPER).astype('uint8')

if __name__ == '__main__':
    for cid, (n, fx, fy, z, *g) in PICKS.items():
        im = cover(Image.open(f'{sys.argv[1]}/{n}.jpg'), 352, 248, fx, fy, z)
        t = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1), float) / 255
        t = np.clip((t - .5) * 1.3 + .5, 0, 1) ** (g[0] if g else 1.35)
        Image.fromarray(screen(t)).filter(ImageFilter.GaussianBlur(.45)).save(f'{OUT}/card-{cid}.webp', quality=62, method=6)
