"""Pictures for the cards street enemies put in your hand (352 x 248, art/cards): the bottle and the papers.
A photo already in the game, lying on one of its own dark photos (same recipe as game/tools/art/exhibits/make_exhibits.py)."""
import os
from PIL import Image, ImageFilter, ImageOps
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../art')
for card, (cut, back, size, at, turn) in {
    'loose-bottle': ('game/props/bottle', 'alley', 262, (62, 40), 62), 'papers': ('game/items/subpoena', 'pier', 232, (64, 8), -9),
}.items():
    wall = ImageOps.fit(Image.open(f'{ART}/game/cards/photo-{back}.webp').convert('L'), (352, 248)).filter(ImageFilter.GaussianBlur(2)).point(lambda v: int(v * 0.5 + 10))
    top = Image.open(f'{ART}/{cut}.webp').convert('RGBA').rotate(turn, expand=True, resample=Image.BICUBIC)
    k = size / max(top.size); top = top.resize((round(top.width * k), round(top.height * k)), Image.LANCZOS)
    grey = ImageOps.autocontrast(top.convert('L'), cutoff=1).point(lambda v: min(235, int(v * 0.8 + 45)))
    a = top.getchannel('A').filter(ImageFilter.MinFilter(3)); shade = Image.new('L', wall.size, 0); shade.paste(a, (at[0] + 9, at[1] + 9))
    wall = Image.composite(Image.new('L', wall.size, 6), wall, shade.filter(ImageFilter.GaussianBlur(9))); wall.paste(grey, at, a)
    wall.convert('RGB').save(f'{ART}/cards/card-{card}.webp', quality=82, method=6)
