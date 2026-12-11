"""Ending frame atlases: every frame of an ending gets its own picture, never shared with another ending.
Sources are public-domain / CC0 photos from Wikimedia Commons (see SOURCES.md beside this file), captured to
/tmp/wm/<key>.png (1040x780). Usage: python3 build.py pruitt  -> art/game/<hero>/end-frames.webp"""
import sys, json
from PIL import Image, ImageOps, ImageFilter
import numpy as np
W, H = 560, 420
# frame list per hero, in ending order then frame order: (source key, crop box as fractions x0,y0,x1,y1 of the 1040x780 capture)
SPEC = {
 'pruitt': {
  'stay-granted': [('parlor5', (.05, .02, .95, .98)), ('papers1', (.25, .5, .62, .86)), ('clk0', (.25, .05, .85, .85)), ('clk0', (.05, .1, .95, .95))],
  'out-of-turn': [('doors2', (0, 0, 1, 1)), ('doors2', (.25, .25, .75, .75)), ('clk1', (.0, .0, 1, 1)), ('cell0', (.02, .05, .98, .95)), ('news2', (.03, .05, .97, .95))],
  'on-retainer': [('desk4', (0, 0, 1, 1)), ('papers4', (.05, .1, 1, .8)), ('study7', (.03, .03, .53, .97)), ('cof6', (.15, .1, 1, .9))],
  'the-friends-name': [('lamp0', (0, 0, .85, 1)), ('fdoor1', (.2, .05, .9, .85)), ('rug0', (0, .1, .6, 1)), ('phone5', (0, 0, 1, 1)), ('tel0', (0, .55, .6, 1)), ('jdoor5', (.02, .05, .98, .95))],
  'pruitt-too-many-loops': [('pier0', (0, 0, 1, 1)), ('news4', (0, .05, 1, 1)), ('glass20', (.4, .4, .8, .8))],
 },
}
def cell(key, box):
    im = Image.open(f'/tmp/wm/{key}.png').convert('L')
    w, h = im.size; x0, y0, x1, y1 = box
    c = im.crop((int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h)))
    c = ImageOps.fit(c, (W, H), Image.LANCZOS)
    c = ImageOps.autocontrast(c, cutoff=1)
    a = np.asarray(c).astype(float) / 255
    rng = np.random.default_rng(len(key)); a = np.clip(a + rng.normal(0, .02, a.shape), 0, 1)   # film grain
    return Image.fromarray((a * 255).astype('uint8')).convert('RGB')
if __name__ == '__main__':
    hero = sys.argv[1]; spec = SPEC[hero]
    cells = [cell(k, b) for frames in spec.values() for k, b in frames]
    cols = 6; rows = (len(cells) + cols - 1) // cols
    at = Image.new('RGB', (cols * W, rows * H))
    for i, c in enumerate(cells): at.paste(c, ((i % cols) * W, (i // cols) * H))
    out = f'/home/user/GD/darkroom/art/game/{hero}/end-frames.webp'; at.save(out, 'WEBP', quality=72, method=6)
    idx = {}; n = 0
    for e, frames in spec.items(): idx[e] = list(range(n, n + len(frames))); n += len(frames)
    print(json.dumps({'cols': cols, 'rows': rows, 'cells': idx})); import os; print(os.path.getsize(out))
