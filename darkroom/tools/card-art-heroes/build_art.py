"""Build one card-art atlas per hero from the licensed photos (picks.txt) and write the index for the game."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from fx import *
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); S = '/tmp/ca/stock/'
picks = {}
for line in open(os.path.join(os.path.dirname(__file__), 'picks.txt')):
    p = line.split()
    if len(p) >= 2: picks[p[0]] = p[1]
crops = json.load(open('/tmp/ca/crops.json')) if os.path.exists('/tmp/ca/crops.json') else {}  # cid -> [fx, fy, zoom]
cards = json.load(open('/tmp/ca/cards.json'))
# tile kinds per hero: (name, w, h)
KINDS = {'ray': [('print', 186, 132), ('pencil', 240, 160)], 'nora': [('win', 168, 156)], 'john': [('doodle', 270, 212), ('drunk', 270, 212)], 'pruitt': [('exhibit', 168, 123)]}
def make(hero, kind, cid, sid, w, h):
    src = ('/tmp/ca/ov/' + sid[3:] if sid.startswith('ov:') else S + sid) + '.jpg'; im = Image.open(src); fx_, fy, z = crops.get(cid, [.5, .5, 1.0])
    if kind == 'print': return halftone(gray(cover(im, w, h, fx_, fy, z)), cell=2.6, ink=(38, 36, 34), paper=(226, 224, 216)).convert('RGBA')
    if kind == 'win': return cover(im, w, h, fx_, fy, z).convert('RGBA')
    if kind == 'exhibit':
        g = gray(cover(im, w, h, fx_, fy, z)); return Image.fromarray((g * 225 + 18).clip(0, 255).astype('uint8')).convert('RGBA')
    c = cover_rgba(cutout(sid.replace(':', '_'), src), w, h, .5, .5, .94 * z, fit=True); g, m = subj(c)
    if kind == 'pencil': return rgba(sketch_mask(g, m), (52, 52, 58))
    if kind == 'doodle': return rgba(sketch_mask(g, m), (48, 46, 44))
    if kind == 'drunk': return rgba(sketch_mask(g, m, wob=.5), (48, 46, 44))
index = {}; atlases = {}
GROUPS = {'heroes-a': ['ray', 'pruitt'], 'heroes-b': ['nora', 'john']}
for hero, kinds in KINDS.items():
    ids = [c['id'] for c in cards[hero] if c['id'] in picks]
    tiles = [(cid, k, w, h) for cid in ids for (k, w, h) in kinds]
    if not tiles: continue
    W = 2048; x = y = rowh = 0; pos = []
    for t in tiles:
        if x + t[2] > W: x, y, rowh = 0, y + rowh, 0
        pos.append((x, y)); x += t[2]; rowh = max(rowh, t[3])
    H = y + rowh
    atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for (cid, k, w, h), (px, py) in zip(tiles, pos):
        tile = make(hero, k, cid, picks[cid], w, h); atlas.paste(tile, (px, py))
        bb = tile.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()  # where the ink starts (for fitting under text)
        index.setdefault(hero, {'w': W, 'h': H, 'tiles': {}})['tiles'].setdefault(cid, {})[k] = [px, py, w, h, bb[1] if bb else 0]
    atlases[hero] = atlas; print(hero, len(ids), 'cards', W, H)
# The game link has a file cap, so the four heroes share two atlas files, stacked top to bottom.
for name, heroes in GROUPS.items():
    hs = [h for h in heroes if h in atlases]; H = sum(atlases[h].height for h in hs); sheet = Image.new('RGBA', (2048, H), (0, 0, 0, 0)); y0 = 0
    for h in hs:
        sheet.paste(atlases[h], (0, y0)); ix = index[h]; ix.update(file=name, h=H)
        for kinds in ix['tiles'].values():
            for t in kinds.values(): t[1] += y0
        y0 += atlases[h].height
    out = f'{ROOT}/art/game/cardart/{name}.webp'; os.makedirs(os.path.dirname(out), exist_ok=True)
    sheet.save(out, quality=70, alpha_quality=40, method=6); print(name, hs, H, os.path.getsize(out) // 1024, 'KB')
ts = '// Card pictures for Ray, Nora, John and Pruitt: two shared atlases (art/game/cardart/heroes-a.webp, heroes-b.webp).\n// Written by darkroom/tools/card-art-heroes/build_art.py; do not edit by hand.\n// Each tile is [x, y, w, h, inkTop] in the atlas, drawn at 2/3 size on the card.\n'
ts += 'export const HERO_ART: Record<string, { file: string; w: number; h: number; tiles: Record<string, Record<string, number[]>> }> = ' + json.dumps(index, separators=(',', ':')) + ';\n'
open(f'{ROOT}/game/src/data/card-art.gen.ts', 'w').write(ts)
