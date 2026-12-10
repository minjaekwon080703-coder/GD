#!/usr/bin/env python3
"""Cut the flame pieces for the lighter's burn out of a real photo of a fire. Run from darkroom/:

    python3 tools/fx/flames.py

The photo (tools/fx/campfire-mountains.jpg) is "A campfire in the mountains.jpg" from Wikimedia
Commons, released CC0 (see art/game/fx/SOURCES.md). Each piece keeps the photo's own flame shapes:
a pixel is kept by how much it is fire (red well above blue), and printed in the game's greys,
because nothing in Darkroom burns in color. Writes art/game/fx/flame-1.webp to flame-5.webp."""
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parent.parent.parent
SRC = Path(__file__).resolve().parent / 'campfire-mountains.jpg'
OUT = ROOT / 'art' / 'game' / 'fx'
# (left, top, right, bottom) on the 1280 x 960 photo
PIECES = [
    (590, 0, 800, 400),     # the tall tongue
    (540, 200, 820, 470),   # the body of the fire
    (520, 350, 640, 470),   # a small flame, left
    (560, 380, 900, 640),   # the wide base
    (430, 540, 570, 640),   # embers, low left
]


def main():
    photo = Image.open(SRC).convert('RGB')
    OUT.mkdir(parents=True, exist_ok=True)
    for i, box in enumerate(PIECES, 1):
        im = photo.crop(box)
        r, g, b = im.split()
        # how much of each pixel is fire: red minus blue, with the dark ground cut away
        fire = ImageChops.subtract(r, b).point(lambda v: max(0, min(255, int((v - 46) * 2.4))))
        # fade the piece out toward its edges so the cut of the crop never shows
        w, h = im.size
        edge = Image.new('L', (w, h), 0)
        edge.paste(255, (int(w * .12), int(h * .08), int(w * .88), int(h * .96)))
        edge = edge.filter(ImageFilter.GaussianBlur(min(w, h) * .09))
        alpha = ImageChops.multiply(fire, edge)
        # printed grey: the brightness of the flame, lifted, on warm pale paper tones
        lum = Image.merge('RGB', (r, g, b)).convert('L').point(lambda v: min(255, int(70 + v * .78)))
        tone = Image.merge('RGB', (lum.point(lambda v: int(v * .93)), lum.point(lambda v: int(v * .91)), lum.point(lambda v: int(v * .85))))
        tone.putalpha(alpha)
        tone.save(OUT / f'flame-{i}.webp', quality=88, method=6)
        print(f'flame-{i}.webp', tone.size)


if __name__ == '__main__':
    main()
