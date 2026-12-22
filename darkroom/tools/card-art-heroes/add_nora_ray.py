"""Pictures for Nora's and Ray's build cards (Dec 22): appends tiles under the existing atlases and updates card-art.gen.ts.
Usage: python3 add_nora_ray.py <folder with the photos>. Run it once, after add_builds.py, on a clean checkout of the atlases and card-art.gen.ts."""
import json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import cover, gray, halftone, cutout, cover_rgba, subj, sketch_mask, rgba
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '..', '..'))
# photo, centre x, centre y, zoom
NORA = {
    'n-pass-the-plate': ('334584912', .5, .5, 1.15), 'n-final-notice': ('j-leave-word_w2', .45, .45, 1.1),
    'n-hand-in-his-pocket': ('j-overcoat_w1', .5, .24, 1.45), 'n-wages-of-sin': ('j-slip-the-beat-cop-a-dollar_0', .5, .22, 1.2),
    'n-next-of-kin': ('307649099', .82, .5, 1.5), 'n-frozen-account': ('290384225', .52, .38, 1.35),
    'n-judgement': ('p-blind-trust_r4', .5, .42, 1.2), 'n-black-veil': ('452426669', .72, .3, 1.2),
    'n-word-gets-round': ('n-quiet-word_w2', .5, .5, 1.5),
}
# photo, centre x, centre y, zoom of the printed side; then an optional crop (left, top, right, bottom, as shares) for the pencil side
RAY = {
    'r-protect-and-serve': ('192802151', .5, .5, 1.5), 'r-plain-clothes': ('367567764', .5, .2, 1.5, (.15, .05, .85, .62)),
    'r-double-shift': ('1154495169', .5, .5, 1.05), 'r-split-knuckles': ('436571701', .6, .3, 1.15),
    'r-night-court': ('291852394', .66, .5, 1.4), 'r-right-behind-you': ('553189568', .47, .55, 1.6, (.2, .33, .75, .85)),
    'r-long-arm-of-the-law': ('626835261', .38, .55, 1.7, (.2, .42, .62, .82)), 'r-keep-them-guessing': ('p-speculation_1', .4, .5, 1.1),
}
src = lambda k: os.path.join(sys.argv[1], k + '.jpg')

def nora(cid, _kind, w, h):
    key, fx, fy, z = NORA[cid]; return cover(Image.open(src(key)).convert('RGB'), w, h, fx, fy, z).convert('RGBA')

def ray(cid, kind, w, h):
    key, fx, fy, z, *box = RAY[cid]
    if kind == 'print': return halftone(gray(cover(Image.open(src(key)).convert('RGB'), w, h, fx, fy, z)), cell=2.6, ink=(38, 36, 34), paper=(226, 224, 216)).convert('RGBA')
    p, sid = src(key), 'nr_' + key
    if box:
        im = Image.open(p).convert('RGB'); l, t, r, b = box[0]; W, H = im.size
        p = f'/tmp/{sid}.png'; sid += '_crop'; im.crop((int(l * W), int(t * H), int(r * W), int(b * H))).save(p)
    c = cutout(sid, p); c = c.crop(c.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
    return rgba(sketch_mask(*subj(cover_rgba(c, w, h, .5, .5, .94, fit=True))), (52, 52, 58))

if __name__ == '__main__':
    gen = f'{ROOT}/game/src/data/card-art.gen.ts'; ts = open(gen).read(); index = json.loads(re.search(r'= (\{.*\});', ts).group(1))
    if 'n-pass-the-plate' in index['nora']['tiles']: sys.exit('Already added: git checkout game/art/game/cardart and card-art.gen.ts first.')
    jobs = {'heroes-a': ('ray', ['ray', 'pruitt'], ray, [(c, 'print', 186, 132) for c in RAY] + [(c, 'pencil', 240, 160) for c in RAY]),
            'heroes-b': ('nora', ['nora', 'john'], nora, [(c, 'win', 168, 156) for c in NORA])}
    for name, (hero, shared, make, tiles) in jobs.items():
        path = f'{ROOT}/art/game/cardart/{name}.webp'; old = Image.open(path).convert('RGBA'); x, y, row, put = 0, old.height, 0, []
        for cid, kind, w, h in tiles:
            if x + w > 2048 or (row and h != row): x, y, row = 0, y + row, 0
            t = make(cid, kind, w, h); put.append((t, x, y)); bb = t.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
            index[hero]['tiles'].setdefault(cid, {})[kind] = [x, y, w, h, bb[1] if bb else 0]; x += w; row = h
        sheet = Image.new('RGBA', (2048, y + row), (0, 0, 0, 0)); sheet.paste(old, (0, 0))
        for t, tx, ty in put: sheet.paste(t, (tx, ty))
        for s in shared: index[s]['h'] = sheet.height
        sheet.save(path, quality=70, alpha_quality=40, method=6); print(name, old.height, '->', sheet.height, os.path.getsize(path) // 1024, 'KB')
        sheet.crop((0, old.height, 2048, sheet.height)).save(f'/tmp/{name}-new.png')
    open(gen, 'w').write(ts[:ts.index('export const HERO_ART')] + 'export const HERO_ART: Record<string, { file: string; w: number; h: number; tiles: Record<string, Record<string, number[]>> }> = ' + json.dumps(index, separators=(',', ':')) + ';\n')
