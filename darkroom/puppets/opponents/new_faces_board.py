"""Turn a cut puppet (out_<name>/) into a finished board. Run from puppets/opponents: python3 new_faces_board.py doorman dog ...
Pieces become art/blobs/<md5>.webp, build_opp.py writes the board, pack_board.py packs the pieces into one atlas."""
import hashlib, io, json, os, re, subprocess, sys
from PIL import Image
BLOBS = '../../art/blobs'
for n in sys.argv[1:]:
    a = {k: v for k, v in json.load(open('assets_tail.json')).items() if k.startswith('bg_')}
    made = []
    for p in json.load(open(f'out_{n}/pieces.json')):
        buf = io.BytesIO(); Image.open(f'out_{n}/{p}.webp').convert('RGBA').save(buf, 'WEBP', quality=90, method=6)
        a[p] = hashlib.md5(buf.getvalue()).hexdigest(); made.append(f'{BLOBS}/{a[p]}.webp'); open(made[-1], 'wb').write(buf.getvalue())
    json.dump(a, open(f'assets_{n}.json', 'w'), indent=1)
    title = re.search(r'TITLE, TAG = [\'"](.*?)[\'"],', open(f'rig_{n}.py').read()).group(1)
    out = '../../art/boards/Puppet-' + title.lower().replace(' ', '-') + '.dc.html'
    subprocess.run(['python3', 'build_opp.py', n, out], check=True)
    h = open(out).read(); h = re.sub(r'/_blob/([0-9a-f]{32})', r'../blobs/\1.webp', h); open(out, 'w').write(h)
    subprocess.run(['python3', 'puppets/opponents/pack_board.py', out.replace('../../', '')], check=True, cwd='../..')
    if not os.environ.get('KEEP'):   # KEEP=1 when several run at once: men who share a photo share a piece (then delete the unused blobs after)
        for m in made: os.remove(m)   # the board now uses the atlas only
