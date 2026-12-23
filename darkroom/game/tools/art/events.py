"""The random events' photographs (Dec 22): crops of free Adobe Stock photos, grey, night-dark, with a print dot.
Usage: python3 events.py RAW_DIR ART_GAME_DIR [only these ids]. RAW_DIR holds <stock id or file id>.jpg (1600 px licences; ids in kit/SOURCES.md)."""
import sys
from PIL import Image, ImageEnhance, ImageOps, ImageChops, ImageDraw, ImageFilter

# id: (stock number, crop box as left, top, width of a 4:3 frame, brightness, contrast, how much the sky is darkened)
SHOTS = {
    'hearse': (660896951, 330, 0, 1300, .62, 1.15, .75), 'shells': (520811430, 700, 0, 780, .8, 1.15, 0),
    'wallet': (1244569974, 420, 395, 960, .55, 1.25, .55), 'photographer': (692474447, 180, 330, 1030, 1.5, 1.05, 0),
    'doctors-bag': (116805293, 640, 330, 1000, .85, 1.2, .2), 'burning-car': (142532995, 60, 560, 1000, 1.0, 1.1, 0),
    'wedding': (303788568, 520, 330, 1050, .8, 1.15, .1), 'put-away': (404044371, 730, 0, 950, 2.3, 1.05, 0),
    'flood': (474864578, 100, 0, 1490, 1.35, 1.2, 0), 'barber': (245333568, 190, 0, 1490, .9, 1.15, .1),
    'runner': (240441892, 200, 0, 1200, 1.0, 1.05, 0), 'newsman': (603391786, 90, 140, 1300, .95, 1.1, 0),
    'laundry': (1665024760, 180, 0, 1490, 1.0, 1.1, 0), 'police-car': (123621014, 0, 0, 1490, .6, 1.15, .6),
    'soup': (314028987, 420, 330, 1050, .75, 1.2, .3), 'same-man': (537218668, 40, 40, 1050, 1.35, 1.05, 0),
    'collection-plate': (334584912, 150, 60, 1400, .62, 1.3, .35),
    # Google's Open Images (CC BY 2.0, credits in kit/SOURCES.md), 1024 px
    'locker': ('00c4da254151ea38', 60, 130, 880, 0.9, 1.2, 0.2),
    'kitchen-light': ('9d1c6186f573beab', 190, 20, 640, 1.25, 1.15, 0),
    'last-ferry': ('e1753b64a3d6628e', 70, 150, 640, 1.15, 1.15, 0),
    'bar-tab': ('7bdf186459030262', 0, 100, 590, 1.05, 1.1, 0),
    'bench': ('b8ff648000a7e7b6', 190, 60, 820, 0.5, 1.2, 0.3),
    'affidavit': ('56bb10465d68c889', 0, 0, 1024, 1.25, 1.15, 0),
    'juror-nine': ('8d99291d62f2ab58', 40, 20, 560, 1.15, 1.1, 0),
}
CORNER = (478173158, 100, 0, 1490, 1.15, 1.1, 0)


def dots(w, h, step):
    im = Image.new('L', (w, h), 128); d = ImageDraw.Draw(im)
    for y in range(0, h, step):
        for x in range((y // step % 2) * step // 2, w, step): d.point((x, y), 150)
    return im


def shot(raw, spec, w, h):
    n, x, y, cw, b, c, sky = spec
    im = Image.open(f'{raw}/{n}.jpg').convert('L')
    ch = min(cw * h // w, im.height - y)
    im = im.crop((x, y, min(im.width, x + cw), y + ch)); im = ImageOps.fit(im, (w, h), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(b)).enhance(c)
    if sky: im = ImageChops.multiply(im, Image.linear_gradient('L').resize((w, h)).point(lambda v: int(255 * (1 - sky + sky * min(1, v / 170)))))
    v = Image.new('L', (w // 8, h // 8), 95); ImageDraw.Draw(v).ellipse((-w // 60, -h // 60, w // 8 + w // 60, h // 8 + h // 60), fill=255)
    im = ImageChops.multiply(im, v.filter(ImageFilter.GaussianBlur(w // 70)).resize((w, h)))
    return ImageChops.overlay(im, dots(w, h, 3 if w > 300 else 2))


if __name__ == '__main__':
    raw, out = sys.argv[1:3]
    only = sys.argv[3:]
    for k, s in SHOTS.items():
        if not only or k in only: shot(raw, s, 720, 540).save(f'{out}/events/{k}.webp', quality=72)
    if not only: shot(raw, CORNER, 168, 124).save(f'{out}/map/print-event.webp', quality=80)
