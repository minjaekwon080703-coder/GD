"""Draws a coordinate grid over a source photo, for reading polygon and anchor points.
Usage: python3 scripts/grid.py <cut-out file name> <out.jpg> [x0,y0,x1,y1 crop] [max width]"""
import os as _os
KIT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # the kit folder

import sys
from PIL import Image, ImageDraw
def grid(name, out, step=100, maxw=1000, crop=None):
    im = Image.open(_os.path.join(KIT, 'sources', 'cutouts', name)).convert('RGBA')
    if crop: im = im.crop(crop)
    bg = Image.new('RGBA', im.size, (150, 150, 150, 255)); bg.alpha_composite(im)
    d = ImageDraw.Draw(bg)
    ox, oy = (crop[0], crop[1]) if crop else (0, 0)
    for x in range((-ox) % step, im.size[0], step):
        d.line([(x, 0), (x, im.size[1])], fill=(255, 0, 0, 255) if (x + ox) % 500 == 0 else (0, 160, 255, 255), width=2)
        d.text((x + 3, 3), str(x + ox), fill=(255, 255, 0, 255))
    for y in range((-oy) % step, im.size[1], step):
        d.line([(0, y), (im.size[0], y)], fill=(255, 0, 0, 255) if (y + oy) % 500 == 0 else (0, 160, 255, 255), width=2)
        d.text((3, y + 3), str(y + oy), fill=(255, 255, 0, 255))
    s = min(1, maxw / im.size[0])
    bg.convert('RGB').resize((int(im.size[0] * s), int(im.size[1] * s))).save(out, quality=85)
if __name__ == '__main__':
    n = sys.argv[1]; crop = tuple(map(int, sys.argv[3].split(','))) if len(sys.argv) > 3 else None
    grid(n, sys.argv[2], maxw=int(sys.argv[4]) if len(sys.argv) > 4 else 1000, crop=crop)
