"""Make the game's cursor images (one per hero: Kessler loupe, Ray round, Nora pencil, John nail, Pruitt nib) from photo cutouts (art/game/cursor/*.png, max 48 px so browsers accept them).
nib = fountain pen photo (Wikimedia, Auckland Museum AM 1982.39-1, CC BY 4.0); hand = Kessler's pointing hand photo;
loupe = the kit magnifier photo. Each gets a thin dark rim so it reads on pale paper and on the dark room.
usage: cursors.py <path to the pen photo jpg>"""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ART = os.path.join(os.path.dirname(__file__), '../../../art/game')
OUT = os.path.join(os.path.dirname(__file__), '../../src/ui/cursor')   # small enough that the build inlines them into the CSS; os.makedirs(OUT, exist_ok=True)

def rim(im: Image.Image, px=2) -> Image.Image:
    a = im.getchannel('A').point(lambda v: 255 if v > 90 else 0)
    big = a.filter(ImageFilter.MaxFilter(px * 2 + 1))
    base = Image.new('RGBA', im.size, (20, 16, 12, 0)); base.putalpha(big.point(lambda v: int(v * 0.85)))
    base.alpha_composite(im); return base

def fit(im: Image.Image, size=44) -> Image.Image:
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()); im.thumbnail((size - 6, size - 6), Image.LANCZOS)
    c = Image.new('RGBA', (size, size), (0, 0, 0, 0)); c.alpha_composite(im, (3, 3)); return rim(c)

def tone(im: Image.Image, warm=(1.0, 0.95, 0.86)) -> Image.Image:
    r, g, b, a = im.split(); l = ImageOps.grayscale(Image.merge('RGB', (r, g, b)))
    l = ImageOps.autocontrast(l, 2)
    return Image.merge('RGBA', tuple(l.point(lambda v, k=k: int(v * k)) for k in warm) + (a,))

def nib(src: str) -> None:
    im = Image.open(src).convert('RGB')
    w, h = im.size
    im = im.crop((int(w * 0.11), int(h * 0.45), int(w * 0.33), int(h * 0.59)))   # the nib and the front of the barrel
    rgb = np.asarray(im).astype(int)
    fg = ~((rgb.min(axis=2) > 175) & (rgb.max(axis=2) - rgb.min(axis=2) < 40))
    a = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
    im = im.convert('RGBA'); im.putalpha(a)
    im = im.rotate(-38, resample=Image.BICUBIC, expand=True)     # tip points up and to the left
    im = tone(im)
    for n, k in (('nib', (1.0, 0.95, 0.86)), ('nib-on', (1.0, 0.55, 0.45))):
        c = fit(tone(im, k) if n == 'nib-on' else im); c.save(os.path.join(OUT, f'{n}.png'))

def hand() -> None:   # not used (draft B, Dec 11)
    im = Image.open(os.path.join(ART, 'kessler/handPoint.webp')).convert('RGBA')
    im = im.crop((0, 0, im.width, int(im.height * 0.36)))
    im = im.rotate(18, resample=Image.BICUBIC, expand=True)       # finger leans to the upper left
    fit(tone(im)).save(os.path.join(OUT, 'hand.png'))
    fit(tone(im, (1.0, 0.6, 0.5))).save(os.path.join(OUT, 'hand-on.png'))

def loupe() -> None:
    im = Image.open(os.path.join(ART, 'kit/magnifier.webp')).convert('RGBA')
    im = im.transpose(Image.FLIP_LEFT_RIGHT).rotate(-35, resample=Image.BICUBIC, expand=True)   # lens up-left, handle down-right
    fit(tone(im)).save(os.path.join(OUT, 'loupe.png'))
    fit(tone(im, (1.0, 0.6, 0.5))).save(os.path.join(OUT, 'loupe-on.png'))

def nail() -> None:
    # John Doe: a nail out of the drunk tank (the kit's desk spike, its point turned to the upper left)
    im = Image.open(os.path.join(ART, 'kit/spike.webp')).convert('RGBA').rotate(-135, resample=Image.BICUBIC, expand=True)
    fit(tone(im)).save(os.path.join(OUT, 'nail.png'))
    fit(tone(im, (1.0, 0.6, 0.5))).save(os.path.join(OUT, 'nail-on.png'))

def keyed(src: str, box, keep) -> Image.Image:
    im = Image.open(src).convert('RGB'); w, h = im.size
    im = im.crop(tuple(int(v * (w if i % 2 == 0 else h)) for i, v in enumerate(box)))
    rgb = np.asarray(im).astype(int)
    a = Image.fromarray((keep(rgb) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    out = im.convert('RGBA'); out.putalpha(a); return out

def revolver(src: str) -> None:
    # Ray Doyle: a service revolver ('Revolver, cartridge (AM 1982.80-2)', Auckland Museum, CC BY 4.0), muzzle to the upper left
    im = keyed(src, (0, 0, 1, 1), lambda rgb: ~((rgb[..., 2] > rgb[..., 0] + 40) & (rgb[..., 2] > 120)))
    im = im.rotate(-40, resample=Image.BICUBIC, expand=True)
    fit(tone(im)).save(os.path.join(OUT, 'revolver.png')); fit(tone(im, (1.0, 0.6, 0.5))).save(os.path.join(OUT, 'revolver-on.png'))

def pencil(src: str) -> None:
    # Nora Malone: a knife-sharpened pencil ('Wooden pencils sharpened with knife.jpg', Wikimedia Commons, CC BY-SA 4.0), point to the upper left
    im = keyed(src, (0.03, 0.455, 0.66, 0.52), lambda rgb: (np.abs(rgb - rgb.mean(axis=2, keepdims=True)).max(axis=2) > 14) | (rgb.mean(axis=2) < 95))
    im = im.rotate(135, resample=Image.BICUBIC, expand=True)
    from PIL import ImageEnhance
    warm = ImageEnhance.Color(ImageEnhance.Brightness(im).enhance(1.25)).enhance(0.55)
    fit(warm).save(os.path.join(OUT, 'pencil.png')); fit(tone(im, (1.0, 0.6, 0.5))).save(os.path.join(OUT, 'pencil-on.png'))

if __name__ == '__main__':
    # usage: cursors.py <pen.jpg> <revolver.jpg> <pencils.jpg>
    nib(sys.argv[1]); loupe(); nail(); revolver(sys.argv[2]); pencil(sys.argv[3])
