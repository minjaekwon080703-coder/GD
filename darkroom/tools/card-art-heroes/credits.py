"""Write CREDITS.md + sources.json for the hero card pictures from picks.txt and the photo metadata (/tmp/ca/ov/meta.json)."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
meta = json.load(open('/tmp/ca/ov/meta.json'))
LN = {'by': 'CC BY', 'by-sa': 'CC BY-SA', 'cc0': 'CC0', 'pdm': 'Public domain'}
rows, src = [], {}
for line in open(os.path.join(D, 'picks.txt')):
    p = line.split()
    if len(p) < 2: continue
    cid, s = p[0], p[1]
    if not s.startswith('ov:'):
        e = {'site': 'Adobe Stock', 'id': s, 'license': 'Adobe Stock standard licence (free tier)', 'link': f'https://stock.adobe.com/{s}'}
    else:
        k = s[3:]; m = meta[cid][k]
        if m.get('source') == 'wikimedia':
            e = {'site': 'Wikimedia Commons', 'title': m['title'].removeprefix('File:'), 'creator': m.get('creator') or 'unknown', 'license': m['license'], 'link': m['landing']}
        else:
            lic = LN.get(m['license'], m['license'].upper()) + (' ' + m['license_version'] if m.get('license_version') and m['license'] not in ('cc0', 'pdm') else '')
            e = {'site': f"Openverse ({m.get('source')})", 'title': m.get('title') or '', 'creator': m.get('creator') or 'unknown', 'license': lic, 'link': m['landing']}
    src[cid] = e
    rows.append(f"| {cid} | {e.get('title', e.get('id'))} | {e.get('creator', '')} | {e['license']} | [{e['site']}]({e['link']}) |".replace('\n', ' '))
# The combo cards (Dec 11, add_combo.py): Wikimedia Commons photos listed in combo-photos.json.
for cid, m in json.load(open(os.path.join(D, 'combo-photos.json'))).items():
    e = {'site': 'Wikimedia Commons', 'title': m['title'].removeprefix('File:'), 'creator': m.get('artist') or 'unknown', 'license': m['license'], 'link': m['page']}
    src[cid] = e
    rows.append(f"| {cid} | {e['title']} | {e['creator']} | {e['license']} | [{e['site']}]({e['link']}) |".replace('\n', ' '))
json.dump(src, open(os.path.join(D, 'sources.json'), 'w'), indent=1, ensure_ascii=False)
open(os.path.join(D, 'CREDITS.md'), 'w').write('# Hero card pictures: sources\n\nEvery picture on Ray, Nora, John and Pruitt cards is a free-licensed or public-domain photo, redrawn (halftone, pencil, sepia window, grey exhibit print).\nCC BY / CC BY-SA photos need this credit; the game also shows it on HELP > CREDITS.\n\n| Card | Photo | By | Licence | Source |\n|---|---|---|---|---|\n' + '\n'.join(rows) + '\n')
print(len(rows), 'rows;', sum('BY' in e['license'] for e in src.values()), 'need attribution')
# Short in-game credit line (HELP > CREDITS): every named creator whose licence asks for attribution.
import re
names = sorted({re.sub(r'\s+', ' ', re.sub(r'https?://\S+', '', e['creator'])).strip() for e in src.values() if 'BY' in e['license'] and e.get('creator') and e['creator'] != 'unknown'}, key=str.lower)
line = ('Ray, Nora, John and Pruitt card pictures, and the shared combo cards, are redrawn from photos shared under Creative Commons Attribution (CC BY / CC BY-SA 2.0-4.0, creativecommons.org/licenses) via Wikimedia Commons and Flickr by '
        + ', '.join(names) + '; plus public domain and CC0 photos and Adobe Stock. Titles and links for every card: tools/card-art-heroes/CREDITS.md.')
ROOT = os.path.abspath(os.path.join(D, '..', '..'))
open(f'{ROOT}/game/src/data/card-art-credits.gen.ts', 'w').write('// Written by darkroom/tools/card-art-heroes/credits.py; do not edit by hand.\nexport const CARD_ART_CREDIT = ' + json.dumps(line, ensure_ascii=False) + ';\n')
print(len(names), 'names')
