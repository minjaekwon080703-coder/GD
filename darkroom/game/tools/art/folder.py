"""The case folder for the case files (character select): a real manila folder photo
('Manila folder.jpg', Wikimedia Commons, CC BY 2.0), background cut away, colour kept but aged a little.
usage: folder.py <Manila_folder.jpg>"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageOps, ImageEnhance, ImageFilter
OUT = os.path.join(os.path.dirname(__file__), '../../../art/game/select'); os.makedirs(OUT, exist_ok=True)
im = Image.open(sys.argv[1]).convert('RGB')
rgb = np.asarray(im).astype(int)
near = ((rgb.min(axis=2) >= 225) & (rgb.max(axis=2) - rgb.min(axis=2) < 20)).astype(np.uint8) * 255
m = ImageOps.expand(Image.fromarray(near), 2, 255); ImageDraw.floodfill(m, (0, 0), 128, thresh=0)
a = Image.fromarray(((np.asarray(m)[2:-2, 2:-2] != 128) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.6))
im = ImageEnhance.Color(im).enhance(0.72); im = ImageEnhance.Brightness(im).enhance(0.92)
out = im.convert('RGBA'); out.putalpha(a); out = out.crop(out.getbbox())
out.thumbnail((760, 760)); out.save(os.path.join(OUT, 'folder.webp'), quality=84); print(out.size)
