"""Pack a finished puppet board's per-piece pictures into one atlas (the published game link has a file cap).
pack_board.py <board.dc.html>...  Every <img class="pc ..."> becomes a <div> showing its part of art/blobs/<md5>.webp, pieces stored at 2x."""
import hashlib, io, re, sys
from PIL import Image

f = lambda v: '%g' % round(v, 1)
for board in sys.argv[1:]:
    h = open(board).read()
    tags = re.findall(r'<img class="pc[^"]*" src="\.\./blobs/[0-9a-f]+\.webp" alt="" style="[^"]*">', h)
    ims = {}
    for t in tags:
        b = re.search(r'blobs/([0-9a-f]+)\.webp', t).group(1)
        w, hh = (float(v) for v in re.search(r'width: ([\d.]+)px; height: ([\d.]+)px', t).groups())
        if (b, w, hh) not in ims:
            ims[(b, w, hh)] = Image.open(f'art/blobs/{b}.webp').convert('RGBA').resize((round(w * 2), round(hh * 2)), Image.LANCZOS)
    AW, pos, cx, cy, sh = 1400, {}, 0, 0, 0
    for k in sorted(ims, key=lambda k: -ims[k].size[1]):
        W, H = ims[k].size
        if cx + W > AW: cx, cy, sh = 0, cy + sh + 2, 0
        pos[k] = (cx, cy); cx += W + 2; sh = max(sh, H)
    AH = cy + sh; at = Image.new('RGBA', (AW, AH))
    for k, (x, y) in pos.items(): at.paste(ims[k], (x, y))
    buf = io.BytesIO(); at.save(buf, 'WEBP', quality=86, method=6); data = buf.getvalue()
    md = hashlib.md5(data).hexdigest(); open(f'art/blobs/{md}.webp', 'wb').write(data)
    def rep(m):
        t = m.group(0); cls = re.search(r'class="([^"]*)"', t).group(1); st = re.search(r'style="([^"]*)"', t).group(1)
        b = re.search(r'blobs/([0-9a-f]+)\.webp', t).group(1)
        w, hh = (float(v) for v in re.search(r'width: ([\d.]+)px; height: ([\d.]+)px', t).groups())
        x, y = pos[(b, w, hh)]
        return f'<div class="{cls}" style="{st}; background: url(../blobs/{md}.webp) {f(-x/2)}px {f(-y/2)}px / {f(AW/2)}px {f(AH/2)}px no-repeat"></div>'
    h = re.sub(r'<img class="pc[^"]*" src="\.\./blobs/[0-9a-f]+\.webp" alt="" style="[^"]*">', rep, h)
    open(board, 'w').write(h); print(board, len(tags), 'pieces ->', md, AW, AH, len(data) // 1024, 'KB')
