"""Pictures for John's and Pruitt's build cards (Dec 22): appends tiles under the existing atlases and updates card-art.gen.ts.
Usage: python3 add_builds.py <folder with the photos>. Run it once, on a clean checkout of the atlases and card-art.gen.ts.
The photos were already licensed for this game (free Adobe Stock numbers) or are the open-licence photos of other cards."""
import json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fx import cover, gray, cutout, cover_rgba, subj, sketch_mask, rgba
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(D, '..', '..'))
# John: photo and an optional crop (left, top, right, bottom, as shares of the photo) before the subject is cut out
JOHN = {
    'j-one-more': ('246143370', (0, .2, .45, .9)), 'j-bleed-for-it': ('r-cutman_0',),
    'j-lead-with-the-chin': ('1625701806', (.12, .05, .6, 1)), 'j-every-bruise': ('169954020', (.4, .1, .88, 1)),
    'j-glass-jaw': ('562384899',), 'j-throw-everything': ('247621189',), 'j-see-red': ('246143370',),
    'j-last-man-standing': ('240697165',), 'j-the-empties': ('249591533',), 'j-empty': ('249591533',),
    'j-splash-of-cold-water': ('n-cold-water_w1',), 'j-getting-even': ('297356083',),
}
# Pruitt: photo, centre x, centre y, zoom
PRUITT = {
    'p-the-defense-rests': ('116805293', .66, .7, 1.7), 'p-cease-and-desist': ('307396336', .47, .5, 1.15),
    'p-wear-him-down': ('409883775', .42, .45, 1.2), 'p-countersuit': ('r-department-seal_1', .5, .5, 1.1),
    'p-war-of-attrition': ('469310483', .5, .6, 1.8), 'p-double-jeopardy': ('double-down', .5, .5, 1.0),
    'p-gag-order': ('378885431', .5, .5, 1.6), 'p-continuance': ('n-overdue_q0', .5, .72, 1.05),
    'p-death-by-paperwork': ('r-the-full-report_2', .5, .5, 1.0), 'p-thicker-skin': ('n-umbrella_w0', .5, .5, 1.0),
}
JOHN_KINDS = [('doodle', 270, 212), ('drunk', 270, 212)]
src = lambda k: os.path.join(sys.argv[1], k + '.jpg')

def bottles(c):
    """The empties: the one bottle standing, leaning and on its side."""
    c = c.crop(c.getbbox()); c.thumbnail((600, 600)); out = Image.new('RGBA', (1000, 640), (0, 0, 0, 0))
    for ang, x, y in ((0, 90, 30), (-14, 330, 25), (82, 420, 390)):
        r = c.rotate(ang, expand=True, resample=Image.BICUBIC); out.alpha_composite(r, (x, y) if y + r.height <= 640 else (x, 640 - r.height))
    return out

def john(cid, kind, w, h):
    key, *box = JOHN[cid]; p, sid = src(key), 'builds_' + key
    if box:
        im = Image.open(p).convert('RGB'); l, t, r, b = box[0]; W, H = im.size
        p = f'/tmp/builds-{key}.png'; sid += '_crop'; im.crop((int(l * W), int(t * H), int(r * W), int(b * H))).save(p)
    c = cutout(sid, p); c = bottles(c) if cid == 'j-the-empties' else c.crop(c.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox())
    g, m = subj(cover_rgba(c, w, h, .5, .5, .94, fit=True))
    return rgba(sketch_mask(g, m, wob=.5 if kind == 'drunk' else 0), (48, 46, 44))

def pruitt(cid, w, h):
    key, fx, fy, z = PRUITT[cid]; g = gray(cover(Image.open(src(key)), w, h, fx, fy, z))
    return Image.fromarray((g * 225 + 18).clip(0, 255).astype('uint8')).convert('RGBA')

if __name__ == '__main__':
    gen = f'{ROOT}/game/src/data/card-art.gen.ts'; ts = open(gen).read(); index = json.loads(re.search(r'= (\{.*\});', ts).group(1))
    if 'j-one-more' in index['john']['tiles']: sys.exit('Already added: git checkout game/art/game/cardart and card-art.gen.ts first.')
    jobs = {'heroes-a': ('pruitt', ['ray', 'pruitt'], [(c, 'exhibit', 168, 123) for c in PRUITT]),
            'heroes-b': ('john', ['nora', 'john'], [(c, *k) for c in JOHN for k in JOHN_KINDS])}
    for name, (hero, shared, tiles) in jobs.items():
        path = f'{ROOT}/art/game/cardart/{name}.webp'; old = Image.open(path).convert('RGBA')
        w, h = tiles[0][2:]; per = 2048 // w; sheet = Image.new('RGBA', (2048, old.height + h * -(-len(tiles) // per)), (0, 0, 0, 0)); sheet.paste(old, (0, 0))
        for i, (cid, kind, _, _) in enumerate(tiles):
            t = pruitt(cid, w, h) if hero == 'pruitt' else john(cid, kind, w, h)
            x, y = i % per * w, old.height + i // per * h; sheet.paste(t, (x, y))
            bb = t.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
            index[hero]['tiles'].setdefault(cid, {})[kind] = [x, y, w, h, bb[1] if bb else 0]
        for s in shared: index[s]['h'] = sheet.height
        sheet.save(path, quality=70, alpha_quality=40, method=6); print(name, old.height, '->', sheet.height, os.path.getsize(path) // 1024, 'KB')
    open(gen, 'w').write(ts[:ts.index('export const HERO_ART')] + 'export const HERO_ART: Record<string, { file: string; w: number; h: number; tiles: Record<string, Record<string, number[]>> }> = ' + json.dumps(index, separators=(',', ':')) + ';\n')
