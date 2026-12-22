"""Heads for John's and Pruitt's own street enemies (Dec 22, 2026): one photo's hat on another photo's face, or a whole head,
with the eyes in the brim's shadow. Everything comes from photos already in src/ (credits: art/game/kit/SOURCES.md).
Run: python3 own_heads.py  ->  src/k_<name>.png"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S = 'src/'


def cut(name, poly, k=1.0, gray=1.0):
    im = Image.open(S + name + '.png').convert('RGBA')
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon(poly, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(1.5))
    a = np.asarray(im).copy(); a[..., 3] = (a[..., 3].astype(np.uint16) * np.asarray(m) // 255).astype(np.uint8)
    g = np.asarray(im.convert('L')).astype(np.float32) * gray
    a[..., :3] = np.clip(g, 0, 255).astype(np.uint8)[..., None]
    x0, y0 = min(p[0] for p in poly), min(p[1] for p in poly); x1, y1 = max(p[0] for p in poly), max(p[1] for p in poly)
    return Image.fromarray(a, 'RGBA'), (x0, y0, x1, y1)


def shade(im, box, blur=16, k=.06):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse(box, fill=255)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(blur)), np.float32)[..., None] / 255
    a = np.asarray(im).copy(); a[..., :3] = (a[..., :3] * (1 - m * (1 - k))).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def make(out, face, fpoly, up, eyes, hat=None, hpoly=None, h=None, f=None, mirror=False, fg=1.0, hg=1.0):
    """up: scale of the face; eyes: box in the shadow; h/f: two points on the hat and where they land on the face photo."""
    im, b = cut(face, fpoly, gray=fg)
    pad = 160 * max(1, (b[3] - b[1]) / 300) if hat else 10
    box = [int(b[0] - pad), int(b[1] - pad * (1.4 if hat else 1)), int(b[2] + pad), int(b[3] + 10)]
    T = lambda p: ((p[0] - box[0]) * up, (p[1] - box[1]) * up)
    im = im.crop(box).resize((int((box[2] - box[0]) * up), int((box[3] - box[1]) * up)), Image.LANCZOS)
    im = shade(im, (*T(eyes[:2]), *T(eyes[2:])), blur=im.height * .022)
    if hat:
        hi, _ = cut(hat, hpoly, gray=hg)
        if mirror:
            W = hi.width; hi = hi.transpose(Image.FLIP_LEFT_RIGHT); h = [(W - x, y) for x, y in h]
        p, q = T(f[0]), T(f[1])
        z = complex(q[0] - p[0], q[1] - p[1]) / complex(h[1][0] - h[0][0], h[1][1] - h[0][1])  # hat -> canvas
        w = 1 / z
        c = complex(*h[0]) - w * complex(*p)
        hi = hi.transform(im.size, Image.AFFINE, (w.real, -w.imag, c.real, w.imag, w.real, c.imag), Image.BICUBIC)
        im.alpha_composite(hi)
    im = im.crop(im.getbbox()); im.save(S + f'k_{out}.png'); print(out, im.size)
    return im


BOATER = [(120, 300), (135, 275), (190, 255), (185, 180), (210, 130), (330, 98), (430, 92), (470, 190), (584, 232), (575, 262), (520, 292), (480, 272), (400, 275), (300, 300), (230, 335), (170, 358), (130, 335)]
BEARD = [(425, 270), (445, 213), (500, 188), (510, 125), (560, 92), (640, 78), (730, 92), (787, 140), (797, 235), (850, 255), (845, 285), (800, 312), (740, 280), (640, 262), (560, 262), (480, 268), (440, 290)]
FLAT = [(198, 290), (230, 220), (300, 206), (400, 225), (482, 280), (492, 312), (460, 352), (420, 366), (380, 335), (300, 302), (210, 302)]
SOLD = [(153, 155), (175, 118), (230, 94), (300, 112), (324, 135), (305, 165), (285, 182), (240, 190), (190, 186), (165, 170)]
BOWL2 = [(122, 260), (138, 200), (205, 185), (215, 90), (270, 25), (360, 18), (450, 60), (492, 130), (487, 205), (558, 245), (556, 280), (500, 308), (400, 284), (300, 276), (190, 304), (138, 292)]
if __name__ == '__main__':
    make('temperance', 'x_bowlercoat', [(100, 80), (125, 70), (130, 45), (165, 23), (200, 25), (232, 50), (237, 80), (259, 105), (257, 120), (238, 132), (230, 155), (212, 172), (205, 190), (180, 207), (150, 202), (130, 175), (127, 110)], 4, (112, 100, 216, 142))
    make('spender', 'm_apron', [(690, 240), (880, 240), (887, 300), (892, 345), (872, 362), (855, 402), (825, 437), (785, 446), (750, 432), (715, 392), (705, 357), (690, 342), (683, 300)], 2.2, (676, 235, 892, 314), 'x_boater_a', BOATER, [(125, 312), (580, 245)], [(655, 285), (925, 235)])
    make('bounty', 'x_belted', [(158, 80), (215, 75), (225, 20), (260, 8), (305, 30), (310, 80), (360, 105), (350, 119), (310, 119), (308, 160), (285, 192), (260, 198), (230, 182), (210, 140), (170, 96)], 4, (205, 98, 312, 135), fg=.85)
    make('bottles', 'walker', [(790, 330), (830, 260), (960, 260), (980, 330), (998, 350), (987, 397), (970, 412), (955, 442), (920, 474), (885, 491), (850, 477), (833, 452), (823, 427), (806, 387), (798, 360)], 2.4, (775, 318, 985, 402), 'n_sold_l', SOLD, [(165, 168), (303, 165)], [(782, 325), (990, 322)], hg=.7)
    make('twice', 'x_capsuit', [(116, 116), (138, 84), (170, 62), (220, 62), (264, 80), (260, 110), (252, 128), (240, 168), (228, 192), (200, 205), (175, 197), (150, 165), (141, 140)], 4, (132, 110, 252, 148), fg=1.05)
    make('heckler', 'm_phone', [(765, 340), (965, 340), (962, 400), (968, 480), (945, 560), (912, 612), (870, 612), (820, 565), (788, 512), (768, 465)], 2, (755, 370, 965, 508), 'n_beard', BEARD, [(450, 300), (840, 272)], [(738, 400), (1000, 350)], hg=1.5)
    make('windmill', 't_braces', [(400, 520), (420, 400), (600, 360), (740, 400), (782, 480), (797, 560), (817, 610), (792, 642), (784, 692), (772, 742), (745, 792), (690, 807), (620, 792), (560, 802), (480, 792), (440, 742), (400, 640)], 1.1, (560, 440, 860, 600), 'x_flatcap_a', FLAT, [(202, 296), (485, 330)], [(870, 470), (385, 470)], mirror=True)
    make('loudmouth', 't_smith', [(1030, 240), (1290, 240), (1302, 330), (1292, 400), (1312, 480), (1292, 560), (1252, 642), (1180, 692), (1110, 682), (1050, 642), (1010, 560), (1003, 470), (1028, 400), (1020, 330)], 1.4, (985, 262, 1325, 392), 'x_profile_a', [(165, 118), (190, 98), (245, 105), (270, 70), (320, 52), (420, 85), (500, 130), (520, 210), (585, 280), (570, 305), (510, 285), (420, 215), (330, 175), (250, 160), (190, 140)], [(172, 122), (580, 300)], [(955, 235), (1375, 330)])
    make('server', 'n_sold_r', [(160, 172), (290, 172), (302, 210), (290, 240), (285, 265), (255, 282), (215, 284), (185, 265), (175, 240), (157, 225), (153, 205)], 3.4, (145, 172, 308, 216), 'x_bowler2_a', BOWL2, [(128, 262), (554, 268)], [(132, 186), (322, 186)], fg=.95, hg=1.4)
    make('client', 'x_raincoat', [(148, 136), (180, 120), (190, 60), (230, 28), (290, 33), (312, 80), (347, 90), (342, 125), (320, 142), (318, 172), (300, 217), (270, 247), (235, 247), (215, 217), (205, 162), (175, 157)], 3, (192, 122, 324, 178))


    # what they carry, with the city boy's hand on it (photos: art/game/props, art/game/items)
    cb = Image.open(S + 'n_cityboy.png').convert('RGBA'); mk = Image.new('L', cb.size, 0)
    ImageDraw.Draw(mk).polygon([(420, 1130), (500, 1130), (530, 1240), (512, 1330), (450, 1310), (412, 1200)], fill=255)
    hd = cb.copy(); hd.putalpha(Image.composite(cb.split()[3], Image.new('L', cb.size, 0), mk)); hd = hd.crop(hd.getbbox())
    G = '../../art/game/'
    for out, src, w, hw, at, rot in [('bottle', 'props/bottle', 420, 300, (.5, 0), 0), ('mug', 'props/mug', 560, 300, (.8, .28), 20), ('cuffs', 'props/cuffs', 520, 300, (.5, 0), 0), ('papers', 'items/subpoena', 620, 300, (.5, 0), 0)]:
        im = Image.open(G + src + '.webp').convert('RGBA'); im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
        hh = hd.resize((hw, int(hd.height * hw / hd.width)), Image.LANCZOS).rotate(rot, expand=True, resample=Image.BICUBIC)
        c = Image.new('RGBA', (max(w, hw) + 240, im.height + int(hh.height * .75)), (0, 0, 0, 0)); top = int(hh.height * .72)
        c.alpha_composite(im, ((c.width - w) // 2, top))
        c.alpha_composite(hh, (int((c.width - w) / 2 + at[0] * w - hh.width / 2), int(max(0, at[1] * im.height))))
        c.save(S + f'k_{out}.png'); print(out, c.size)
