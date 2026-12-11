"""Turn a photo of one object on a white background into a paper cutout for the 3D rooms:
background removed (flood from the border), greyscale with a warm paper tone, a coarse print dot,
and a pale paper rim so it reads as cut out with scissors.
A PNG that already has a transparent background (from rembg) keeps its own outline.
usage: cutout.py in.jpg out.webp [--crop x0,y0,x1,y1 as fractions] [--white 238] [--h 420] [--holes 1]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

def main() -> None:
    a = sys.argv[1:]
    src, out = a[0], a[1]
    opt = {a[i][2:]: a[i + 1] for i in range(2, len(a), 2)}
    white = int(opt.get('white', 238)); H = int(opt.get('h', 420))
    im = Image.open(src)
    cut = im.mode == 'RGBA' and im.getchannel('A').getextrema()[0] < 128   # already cut out (rembg): use its alpha
    im = im.convert('RGBA') if cut else im.convert('RGB')
    if 'crop' in opt:
        x0, y0, x1, y1 = (float(v) for v in opt['crop'].split(','))
        im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    im.thumbnail((1400, 1400))
    src_a = im.getchannel('A').point(lambda v: 255 if v > 128 else 0) if cut else None
    im = im.convert('RGB')
    rgb = np.asarray(im).astype(np.int16)
    near = ((rgb.min(axis=2) >= white) & (rgb.max(axis=2) - rgb.min(axis=2) < 18)).astype(np.uint8) * 255
    m = Image.fromarray(near).convert('L')
    m = ImageOps.expand(m, 2, 255)                      # a white frame so one flood reaches every side
    ImageDraw.floodfill(m, (0, 0), 128, thresh=0)
    bg = np.asarray(m)[2:-2, 2:-2] == 128
    if 'holes' in opt:                                  # also clear white inside closed shapes (a desk's knee hole)
        bg = bg | (near > 0)
    alpha = (src_a if src_a is not None else Image.fromarray((~bg).astype(np.uint8) * 255)).filter(ImageFilter.MedianFilter(5))
    alpha = alpha.filter(ImageFilter.MinFilter(3))       # eat the white fringe
    box = alpha.getbbox()
    g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
    g = Image.eval(g, lambda v: int(255 * (v / 255) ** 1.15))
    ga = np.asarray(g).astype(np.float32) / 255
    yy, xx = np.mgrid[0:ga.shape[0], 0:ga.shape[1]]
    dot = (np.sin(xx * 0.9 + yy * 0.9) * np.sin(xx * 0.9 - yy * 0.9)) * 0.06   # a faint print dot
    ga = np.clip(ga + dot * (1 - ga) * 1.5, 0, 1)
    tone = np.stack([ga * 232 + 14, ga * 222 + 12, ga * 198 + 10], axis=2).astype(np.uint8)
    pic = Image.fromarray(tone).convert('RGBA'); pic.putalpha(alpha)
    pad = 14
    pic = pic.crop(box)
    W, Hh = pic.size
    sheet = Image.new('RGBA', (W + pad * 2, Hh + pad * 2), (0, 0, 0, 0))
    rim_a = Image.new('L', sheet.size, 0); rim_a.paste(pic.getchannel('A'), (pad, pad))
    rim_a = rim_a.filter(ImageFilter.MaxFilter(2 * max(3, min(W, Hh) // 60) + 1)).filter(ImageFilter.GaussianBlur(1)).point(lambda v: 255 if v > 110 else 0)
    rim = Image.new('RGBA', sheet.size, (226, 216, 190, 255)); rim.putalpha(rim_a)
    sheet.alpha_composite(rim); sheet.alpha_composite(pic, (pad, pad))
    s = H / sheet.height
    sheet = sheet.resize((max(1, round(sheet.width * s)), H), Image.LANCZOS)
    sheet.save(out, quality=88, method=6)
    print(out, sheet.size)

main()
