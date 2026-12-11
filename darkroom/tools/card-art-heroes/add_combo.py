"""Add the combo cards' pictures (Dec 11) without rebuilding the old atlases (their source photos are not kept).
Hero cards: new tiles appended under the existing atlases, index updated in card-art.gen.ts.
Shared cards: Kessler's two-ink print look, written as small data URLs in combo-art.gen.ts (the game link has no room for 12 more files).
Photos: Wikimedia Commons (CC0 / public domain / CC BY / CC BY-SA), read from /tmp/combo-photos/raw/<card>_<n>.jpg; metadata in combo-photos.json."""
import base64, io, json, math, os, re, sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps
sys.path.insert(0, os.path.dirname(__file__))
from fx import cover, gray, halftone, cutout, cover_rgba, subj, sketch_mask, rgba
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '..', '..')); RAW = '/tmp/combo-photos/raw/'
PICKS = json.load(open(os.path.join(D, 'combo-picks.json')))  # card -> [photo key, fx, fy, zoom]
src = lambda cid: RAW + PICKS[cid][0] + '.jpg'
# --- shared cards: Kessler's silver print (near-black dots on grey paper, 352x248)
PAPER, INK = 168, 20
def screen(t, pitch=5.0, angle=45):
    h, w = t.shape; yy, xx = np.mgrid[0:h, 0:w].astype(float); a = math.radians(angle)
    u = xx * math.cos(a) + yy * math.sin(a); v = -xx * math.sin(a) + yy * math.cos(a)
    s = (0.5 + 0.25 * (np.cos(2 * math.pi * u / pitch) + np.cos(2 * math.pi * v / pitch))) * 0.94 + 0.03
    return np.where(t < s, INK, PAPER).astype('uint8')
def kessler(cid):
    _, fx, fy, z = PICKS[cid]
    im = cover(Image.open(src(cid)), 352, 248, fx, fy, z)
    t = np.asarray(ImageOps.autocontrast(im.convert('L'), cutoff=1), float) / 255
    t = np.clip((t - 0.5) * 1.3 + 0.5, 0, 1) ** 1.35
    return Image.fromarray(screen(t, 4.8)).filter(ImageFilter.GaussianBlur(0.45))
SHARED = ['pick-it-back-up', 'old-reliable', 'contact-sheet', 'quick-hands', 'pile-on', 'from-the-top', 'second-print', 'rewind', 'back-pocket', 'double-down', 'momentum', 'sleight-of-hand']
os.makedirs('/tmp/combo-photos/out', exist_ok=True); urls = {}
for cid in SHARED:
    im = kessler(cid); im.save(f'/tmp/combo-photos/out/card-{cid}.png'); b = io.BytesIO(); im.save(b, 'WEBP', quality=62, method=6)
    urls[cid] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
open(f'{ROOT}/game/src/data/combo-art.gen.ts', 'w').write('// Pictures for the twelve shared combo cards, in the silver-print look of art/cards.\n// Written by darkroom/tools/card-art-heroes/add_combo.py; do not edit by hand. Inline so the game link needs no new files.\nexport const COMBO_ART: Record<string, string> = ' + json.dumps(urls, indent=1) + ';\n')
print('shared', sum(len(u) for u in urls.values()) // 1024, 'KB inline')
# --- hero cards: same looks as build_art.py
KINDS = {'ray': [('print', 186, 132), ('pencil', 240, 160)], 'nora': [('win', 168, 156)], 'john': [('doodle', 270, 212), ('drunk', 270, 212)], 'pruitt': [('exhibit', 168, 123)]}
HERO = {'r-ride-along': 'ray', 'r-book-him': 'ray', 'r-back-on-the-beat': 'ray', 'n-interest-on-interest': 'nora', 'n-keep-the-receipt': 'nora', 'n-call-in-the-whole-debt': 'nora',
        'j-bottoms-up': 'john', 'j-last-orders': 'john', 'j-same-again': 'john', 'p-long-cross': 'pruitt', 'p-closing-argument': 'pruitt', 'p-back-to-the-witness': 'pruitt'}
def make(cid, kind, w, h):
    _, fx, fy, z = PICKS[cid]; im = Image.open(src(cid))
    if kind == 'print': return halftone(gray(cover(im, w, h, fx, fy, z)), cell=2.6, ink=(38, 36, 34), paper=(226, 224, 216)).convert('RGBA')
    if kind == 'win': return cover(im, w, h, fx, fy, z).convert('RGBA')
    if kind == 'exhibit': g = gray(cover(im, w, h, fx, fy, z)); return Image.fromarray((g * 225 + 18).clip(0, 255).astype('uint8')).convert('RGBA')
    c = cover_rgba(cutout('combo_' + PICKS[cid][0], src(cid)), w, h, .5, .5, .94 * z, fit=True); g, m = subj(c)
    if kind == 'pencil': return rgba(sketch_mask(g, m), (52, 52, 58))
    if kind == 'doodle': return rgba(sketch_mask(g, m), (48, 46, 44))
    return rgba(sketch_mask(g, m, wob=.5), (48, 46, 44))
gen = f'{ROOT}/game/src/data/card-art.gen.ts'; ts = open(gen).read(); index = json.loads(re.search(r'= (\{.*\});', ts).group(1))
if 'r-ride-along' in index['ray']['tiles']: sys.exit('Combo tiles are already in the atlases: git checkout art/game/cardart and card-art.gen.ts first.')
GROUPS = {'heroes-a': ['ray', 'pruitt'], 'heroes-b': ['nora', 'john']}
for name, heroes in GROUPS.items():
    path = f'{ROOT}/art/game/cardart/{name}.webp'; old = Image.open(path).convert('RGBA'); y0 = old.height
    tiles = [(cid, hero, k, w, h) for hero in heroes for cid in HERO if HERO[cid] == hero for (k, w, h) in KINDS[hero]]
    x = y = rowh = 0; pos = []
    for t in tiles:
        if x + t[3] > 2048: x, y, rowh = 0, y + rowh, 0
        pos.append((x, y0 + y)); x += t[3]; rowh = max(rowh, t[4])
    sheet = Image.new('RGBA', (2048, y0 + y + rowh), (0, 0, 0, 0)); sheet.paste(old, (0, 0))
    for (cid, hero, k, w, h), (px, py) in zip(tiles, pos):
        tile = make(cid, k, w, h); sheet.paste(tile, (px, py)); tile.save(f'/tmp/combo-photos/out/{cid}-{k}.png')
        bb = tile.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
        index[hero]['tiles'].setdefault(cid, {})[k] = [px, py, w, h, bb[1] if bb else 0]
    for hero in heroes: index[hero]['h'] = sheet.height
    sheet.save(path, quality=70, alpha_quality=40, method=6); print(name, old.height, '->', sheet.height, os.path.getsize(path) // 1024, 'KB')
open(gen, 'w').write(ts[:ts.index('export const HERO_ART')] + 'export const HERO_ART: Record<string, { file: string; w: number; h: number; tiles: Record<string, Record<string, number[]>> }> = ' + json.dumps(index, separators=(',', ':')) + ';\n')
