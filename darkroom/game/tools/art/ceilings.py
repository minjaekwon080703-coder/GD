"""Ceiling textures for the 3D rooms, from photos (draft set, Dec 11).
tin   = pressed tin border, Antrim House (Wikimedia, public domain)
plaster = peeling water-stained ceiling (Wikimedia, CC0)
usage: ceilings.py <tin.jpg> <peel.jpg>"""
import sys, os
from PIL import Image, ImageOps, ImageEnhance
OUT = os.path.join(os.path.dirname(__file__), '../../../art/game/ceil'); os.makedirs(OUT, exist_ok=True)
def warm(im, k=(1.0, 0.93, 0.80)):
    l = ImageOps.autocontrast(ImageOps.grayscale(im), 1)
    return Image.merge('RGB', tuple(l.point(lambda v, k=c: int(v * k)) for c in k))
tin = Image.open(sys.argv[1]).convert('RGB').crop((86, 0, 200, 330))
tin = warm(tin).resize((228, 660), Image.LANCZOS)
tin = ImageOps.mirror(tin.crop((0, 0, 228, 330))).resize((256, 360))
# a 2x2 tile: the strip and its mirror side by side so the repeat has no hard seam
t = Image.new('RGB', (512, 360)); t.paste(tin, (0, 0)); t.paste(ImageOps.mirror(tin), (256, 0))
t.save(os.path.join(OUT, 'tin.webp'), quality=82)
p = Image.open(sys.argv[2]).convert('RGB'); p = warm(p); p = ImageEnhance.Contrast(p).enhance(1.4)
p.save(os.path.join(OUT, 'plaster.webp'), quality=82)
print('ok')
