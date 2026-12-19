"""List pictures worth writing into the code (vite.config.ts INLINE) to cut the game link's file count.

Run after `npm run build`:   python3 tools/inline-pick.py [BUDGET_BYTES=20000]
A picture qualifies when the built code names its path in full (and its file name nowhere else, so no code builds
the name from parts), and its size times the number of mentions is under the budget (each mention becomes a copy).
"""
import glob, os, re, sys

budget = float(sys.argv[1]) if len(sys.argv) > 1 else 20000
here = os.path.dirname(os.path.abspath(__file__))
art, dist = os.path.join(here, '../../art'), os.path.join(here, '../dist')
code = ''.join(open(f, errors='ignore').read() for f in glob.glob(dist + '/assets/*.js') + glob.glob(dist + '/assets/*.css') + [dist + '/index.html'])
rows = []
for f in glob.glob(art + '/**/*', recursive=True):
    if not f.endswith(('.webp', '.png')) or '/cards/' in f:  # card pictures go in data/card-pics.ts
        continue
    p = os.path.relpath(f, art)
    n = code.count(p)
    stem = re.escape(os.path.basename(p).rsplit('.', 1)[0])
    if n and len(re.findall(stem, code)) == n and os.path.getsize(f) * n < budget:
        rows.append((os.path.getsize(f) * n, p))
for cost, p in sorted(rows):
    print(f'{cost:8.0f}  {p}')
print(f'{len(rows)} pictures, about {sum(c for c, _ in rows) * 1.34 / 1024:.0f} KB more code', file=sys.stderr)
