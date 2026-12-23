"""The exhibits' pictures (Dec 22, 2026): one photo each, cut out, greyscale with a warm paper tone, red kept where the
object is red, and a pale paper rim so it reads on the dark table. 160 px on the long side.
Photos: Adobe Stock, free tier (the numbers are in art/game/exhibits/SOURCES.md); some come from cut-outs the game already has.
Usage, from darkroom/game: python3 -I tools/art/exhibits/make_exhibits.py <folder of <stock id>.jpg> [only these ids]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

SRC, ART, OUT = sys.argv[1], '../art/game', '../art/game/exhibits'
SIZE = 160

# id: (stock number, options). tol = how far from the background still counts as background; crop in fractions; dark = gamma
STOCK = {
    'bent-nail': (303365958, dict(crop=(0.17, 0.08, 0.44, 0.88), least=0.6)),
    'dice': (290856183, dict(tol=26, crop=(0.12, 0.25, 0.445, 0.83), shadow=1, cut=[(.3, .87), (.5, .915), (.63, .925), (.76, .83), (.93, .67), (1.01, .55), (1.01, 1.01), (.3, 1.01)])),
    'phone-cord': (622143590, dict(red=1)),
    'broken-glasses': (562384899, dict(tol=70, holes=1, dark=1.0)),
    'cigar-tin': (328464172, dict(dark=1.0)),
    'umbrella': (193681816, dict(dark=0.8)),
    'bus-ticket': (77455500, dict(red=1)),
    'cold-coffee': (340809335, dict(tol=9)),
    'key-ring': (563139764, dict(holes=1, dark=0.8)),
    'dog-tag': (515432687, dict(holes=1)),
    'black-glove': (405316463, dict(dark=0.75)),
    'wallet-photo': (484162257, dict()),
    'pawn-ticket': (769869971, dict(tol=12)),
    'wedding-ring': (107453684, dict(holes=1, dark=1.3)),
    'blackthorn': (251581650, dict(turn=48, crop=(0.0, 0.0, 0.5, 1.0), dark=1.4)),
    'dead-bulb': (115921896, dict(tol=9, dark=2.2, crop=(0.2, 0.05, 0.8, 0.735), cut=[(0, .6), (.17, .62), (.275, .735), (.275, .78), (0, .78)])),
    'dead-mans-shoes': (195975584, dict(dark=1.2)),
    'straight-razor': (120190228, dict()),
    'spent-bullet': (178738408, dict(crop=(0.0, 0.05, 1.0, 0.75), shadow=1)),
    'pipe-wrench': (279401426, dict(turn=40)),
    'marked-ace': (404192937, dict(red=1)),
    'sewing-kit': (977182586, dict(holes=1, least=0.2)),
    'alarm-clock': (1154495169, dict(holes=1)),
    'rolled-newspaper': (208736695, dict(tol=10, red=1)),
    'eight-ball': (1828020633, dict(dark=0.9)),
    'love-letter': (112735425, dict(red=1)),
    'compass': (190228226, dict(holes=1, red=1)),
    'hotel-key': (315824158, dict(tol=30, red=1)),
    'film-spool': (107580885, dict(circle=(0.2154, 0.317, 0.0515))),
    'leather-belt': (304507321, dict(shadow=1)),
    'chess-knight': (469310483, dict(crop=(0.55, 0.38, 0.72, 0.82), green=1, dark=0.7)),
    'firecracker': (386093563, dict(red=1)),
    # the third batch (Dec 22, up to 100)
    'binoculars': (552059172, dict(dark=0.7)),
    'dagger': (234420638, dict(turn=40, dark=0.8)),
    'hourglass': (391691330, dict(tol=9, shadow=0)),
    'horseshoe': (1148917887, dict(holes=1, dark=0.75)),
    'gramophone': (536552280, dict(holes=1)),
    'domino': (368683536, dict(tol=26)),
    'teddy-bear': (276631441, dict(tol=8, dark=1.3)),
    'pearl-necklace': (130138331, dict(holes=1, tol=14, dark=1.6)),
    'mousetrap': (78280723, dict(tol=22, shadow=1, red=1)),
    'street-lamp': (328828684, dict(holes=1, dark=0.8)),
    'perfume': (956690138, dict(tol=9)),
    'hand-mirror': (276911033, dict(tol=10, dark=1.5)),
    'corkscrew': (1695783160, dict(tol=12)),
    'evil-eye': (359093282, dict(tol=20)),
    'gas-mask': (357246506, dict(dark=0.6)),
    'skull': (502500516, dict(tol=14, shadow=1)),
    'voodoo-doll': (1746223678, dict(crop=(0.13, 0.16, 0.56, 0.9), red=1, dark=1.3, by_hand=[(0.498, 0.130), (0.524, 0.087), (0.594, 0.043), (0.699, 0.025), (0.804, 0.032), (0.883, 0.072), (0.927, 0.130), (0.927, 0.203), (0.883, 0.268), (0.787, 0.307), (0.699, 0.322), (0.650, 0.312), (0.699, 0.355), (0.769, 0.449), (0.848, 0.551), (0.855, 0.587), (0.822, 0.623), (0.769, 0.635), (0.717, 0.616), (0.673, 0.536), (0.603, 0.452), (0.577, 0.493), (0.507, 0.638), (0.469, 0.754), (0.437, 0.855), (0.393, 0.949), (0.358, 0.993), (0.297, 1.000), (0.245, 0.986), (0.240, 0.942), (0.271, 0.841), (0.301, 0.696), (0.288, 0.674), (0.262, 0.783), (0.219, 0.884), (0.175, 0.928), (0.114, 0.939), (0.061, 0.920), (0.052, 0.877), (0.105, 0.768), (0.166, 0.623), (0.227, 0.536), (0.288, 0.370), (0.219, 0.420), (0.105, 0.474), (0.061, 0.464), (0.044, 0.420), (0.070, 0.384), (0.157, 0.312), (0.271, 0.258), (0.428, 0.239), (0.476, 0.203), (0.481, 0.167)])),
    'desk-bell': (582302798, dict(crop=(0.05, 0.36, 0.95, 0.94), by_hand=[(0.448, 0.101), (0.560, 0.101), (0.557, 0.145), (0.521, 0.162), (0.521, 0.196), (0.543, 0.210), (0.557, 0.341), (0.658, 0.370), (0.756, 0.449), (0.812, 0.551), (0.824, 0.616), (0.896, 0.710), (0.903, 0.768), (0.840, 0.841), (0.700, 0.881), (0.504, 0.896), (0.308, 0.877), (0.154, 0.826), (0.087, 0.746), (0.091, 0.688), (0.154, 0.609), (0.203, 0.572), (0.238, 0.486), (0.322, 0.384), (0.451, 0.341), (0.462, 0.210), (0.483, 0.188), (0.483, 0.162), (0.451, 0.145)])),
    'suitcase': (528926452, dict(red=1)),
    'scales': (78191512, dict(holes=1)),
    'padlock': (126271921, dict(holes=1, dark=0.75)),
    'briar-pipe': (418759597, dict(red=1, dark=0.8)),
    'gavel': (291852394, dict(dark=0.75)),
    'dynamite': (1516941547, dict(red=1, dark=0.8)),
    # Dec 23, the other four heroes' own (the rest of the list with their Stock numbers is in SOURCES.md, not licensed yet)
    'police-cap': (192802151, dict(dark=0.6)),
}
# id: a cut-out the game already has
OWN = {
    'matchbox': 'props/matchbox', 'candle-end': 'props/candle', 'empty-bottle': 'props/bottle', 'ashtray': 'props/ashtray',
    'magnifying-glass': 'kit/magnifier', 'handcuffs': 'items/handcuffs', 'pill-bottle': 'items/aspirin-bottle',
    'wanted-poster': 'keeps/wanted-poster', 'red-handkerchief': 'keeps/handkerchief',
    'gauze': 'items/iodine', 'boxing-gloves': 'props/gloves', 'brick': 'john/room/brick', 'toy-car': 'items/patrol-lift', 'radio': 'ray/room/radio',
    'typewriter': 'ray/room/typewriter', 'adding-machine': 'nora/room/adder', 'beer-mug': 'props/mug', 'coffee-pot': 'props/pot', 'shot-glass': 'john/shot-empty',
    'mint-tin': 'pruitt/tin', 'toe-tag': 'paper/cash-tag', 'buffalo-nickel': 'items/taxi-fare', 'roll-of-bills': 'items/hush-money', 'raffle-ticket': 'items/lost-found',
    'black-ledger': 'nora/room/ledger-red', 'bucket': 'john/room/bucket', 'lockbox': 'ray/room/locker', 'class-photo': 'ray/room/classphoto', 'case-envelope': 'kit/envelope',
    'safelight': 'kit/safelight', 'developing-tray': 'props/tray', 'film-can': 'props/can', 'paper-spike': 'kit/spike', 'binder-clip': 'kit/clip',
    'revolver-cylinder': 'ray/cylinder', 'chapel-cross': 'props/cross', 'guitar': 'props/guitar', 'little-safe': 'props/safe', 'fedora': 'items/borrowed-hat',
    'smokes': 'kit/smokes', 'ether': 'items/smelling-salts', 'guest-book': 'pruitt/room/signin', 'sealed-letter': 'items/sealed-envelope', 'doctors-bag': 'props/bag',
}
ALLRED = {'red-handkerchief', 'safelight'}


def mask(im, o):
    a = np.asarray(im).astype(np.int16)
    h, w = a.shape[:2]
    if 'by_hand' in o:  # traced by eye, in fractions of the crop: the shadow is too close to the object
        m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon([(x * w, y * h) for x, y in o['by_hand']], fill=255)
        return m
    if 'circle' in o:
        cx, cy, r = o['circle'][0] * w, o['circle'][1] * h, o['circle'][2] * w
        yy, xx = np.mgrid[0:h, 0:w]
        return Image.fromarray((((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) * 255).astype(np.uint8))
    if o.get('green'):
        return Image.fromarray(((a[..., 1] - np.maximum(a[..., 0], a[..., 2]) < 26) * 255).astype(np.uint8))
    corners = np.array([a[2, 2], a[2, w - 3], a[h - 3, 2], a[h - 3, w - 3]])
    bg = corners[corners.sum(axis=1).argmax()]
    near = np.abs(a - bg).max(axis=2) <= o.get('tol', 18)
    if o.get('shadow'):  # a soft grey or warm shadow on the white counts as background
        near |= (a.min(axis=2) > 168) & (a.max(axis=2) - a.min(axis=2) < 40)
    m = ImageOps.expand(Image.fromarray((near * 255).astype(np.uint8)), 2, 255)
    ImageDraw.floodfill(m, (0, 0), 128, thresh=0)
    b = np.asarray(m)[2:-2, 2:-2]
    clear = b == 128
    if o.get('holes'):
        clear |= near
    return Image.fromarray((~clear * 255).astype(np.uint8))


def biggest(m, least=0.02):
    """Drop specks: keep parts at least this share of the biggest one."""
    a = np.asarray(m.resize((m.width // 2, m.height // 2), Image.NEAREST)) > 127
    lab = Image.fromarray((a * 255).astype(np.uint8)).copy(); parts = []
    while True:
        arr = np.asarray(lab); ys, xs = np.where(arr == 255)
        if not len(ys) or len(parts) > 60:
            break
        ImageDraw.floodfill(lab, (int(xs[0]), int(ys[0])), 100, thresh=0)
        now = np.asarray(lab) == 100
        parts.append(now.copy()); arr = np.asarray(lab).copy(); arr[now] = 0; lab = Image.fromarray(arr).copy()
    top = max(p.sum() for p in parts)
    keep = sum((p for p in parts if p.sum() >= top * least), np.zeros_like(a)) > 0
    big = Image.fromarray((keep * 255).astype(np.uint8)).resize(m.size, Image.NEAREST).filter(ImageFilter.MaxFilter(3))
    return Image.fromarray(np.minimum(np.asarray(m), np.asarray(big)))


def tone(im, o):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    g = np.asarray(ImageOps.autocontrast(ImageOps.grayscale(im.convert('RGB')), cutoff=1)).astype(np.float32) / 255
    g = g ** o.get('dark', 1.1)
    out = np.stack([g * 232 + 14, g * 222 + 12, g * 198 + 10], axis=2)
    if o.get('red'):
        mx, mn = a.max(axis=2), a.min(axis=2)
        k = np.clip(((a[..., 0] - np.maximum(a[..., 1], a[..., 2])) / np.maximum(mx, 1) - 0.42) * 5, 0, 1) * (mx > 60)
        v = (mx / 255)[..., None]
        out = out * (1 - k[..., None]) + (np.array([196, 30, 30]) * v + (mn / 255)[..., None] * 60) * k[..., None]
    if o.get('allred'):
        out = np.stack([g * 190 + 18, g * 34 + 4, g * 32 + 4], axis=2)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def finish(pic, alpha, name, turn=0, cut=None):
    pic = pic.convert('RGBA'); pic.putalpha(alpha)
    if turn:
        pic = pic.rotate(turn, Image.BICUBIC, expand=True)
    pic = pic.crop(pic.getchannel('A').getbbox())
    if cut:  # leftovers cut away by hand: a polygon in fractions of the cut-out
        a = pic.getchannel('A').copy(); ImageDraw.Draw(a).polygon([(x * pic.width, y * pic.height) for x, y in cut], fill=0)
        pic.putalpha(a); pic = pic.crop(a.getbbox())
    pic.thumbnail((SIZE * 2 - 16, SIZE * 2 - 16), Image.LANCZOS)
    if max(pic.size) < SIZE * 2 - 16:
        s = (SIZE * 2 - 16) / max(pic.size); pic = pic.resize((round(pic.width * s), round(pic.height * s)), Image.LANCZOS)
    sheet = Image.new('RGBA', (pic.width + 16, pic.height + 16))
    rim = Image.new('L', sheet.size, 0); rim.paste(pic.getchannel('A'), (8, 8))
    rim = rim.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: 255 if v > 110 else 0)
    paper = Image.new('RGBA', sheet.size, (226, 216, 190, 255)); paper.putalpha(rim)
    sheet.alpha_composite(paper); sheet.alpha_composite(pic, (8, 8))
    sheet = sheet.resize((round(sheet.width / 2), round(sheet.height / 2)), Image.LANCZOS)
    sheet.save(f'{OUT}/{name}.webp', quality=84, method=6)


ONLY = sys.argv[2:]
for name, (num, o) in STOCK.items():
    if ONLY and name not in ONLY:
        continue
    im = Image.open(f'{SRC}/{num}.jpg').convert('RGB')
    if 'crop' in o:
        x0, y0, x1, y1 = o['crop']; im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    if max(im.size) > 1000 and 'circle' not in o:
        im.thumbnail((1000, 1000), Image.LANCZOS)
    m = mask(im, o)
    if 'circle' not in o:
        m = biggest(m, o.get('least', 0.02)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    finish(tone(im, o), m, name, o.get('turn', 0), o.get('cut'))
for name, path in OWN.items():
    if ONLY and name not in ONLY:
        continue
    im = Image.open(f'{ART}/{path}.webp').convert('RGBA')
    o = dict(allred=1) if name in ALLRED else None
    finish(tone(im, o) if o else im.convert('RGB'), im.getchannel('A'), name)

# The bad cards' pictures (352 x 248, art/cards): an exhibit's cut-out lying on one of the game's own dark photos.
for card, (cut, back, size, at) in {
    'dead-weight': ('brick', 'pier', 250, (50, 78)), 'bad-blood': ('voodoo-doll', 'alley', 225, (90, 12)), 'cold-sweat': ('skull', 'rain-wall', 205, (85, 24)),
}.items():
    if ONLY and card not in ONLY:
        continue
    wall = ImageOps.fit(Image.open(f'{ART}/cards/photo-{back}.webp').convert('L'), (352, 248)).filter(ImageFilter.GaussianBlur(2)).point(lambda v: int(v * 0.42 + 8))
    top = Image.open(f'{OUT}/{cut}.webp').convert('RGBA'); k = size / max(top.size); top = top.resize((round(top.width * k), round(top.height * k)), Image.LANCZOS)
    a = top.getchannel('A').filter(ImageFilter.MinFilter(7)); shade = Image.new('L', wall.size, 0); shade.paste(a, (at[0] + 10, at[1] + 10))
    wall = Image.composite(Image.new('L', wall.size, 6), wall, shade.filter(ImageFilter.GaussianBlur(9))); wall.paste(top.convert('L'), at, a)
    wall.convert('RGB').save(f'{ART}/../cards/card-{card}.webp', quality=82, method=6)
print(len(STOCK) + len(OWN), 'pictures')
