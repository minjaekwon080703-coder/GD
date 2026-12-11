# assemble.py <rig> <who> <piecesdir> <atlas url (under art/)> <out.html> [drop,drop]
import re,json,sys,os
from PIL import Image
rig,who,pd,url,out=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4],sys.argv[5]; drop=set(sys.argv[6].split(',')) if len(sys.argv)>6 and sys.argv[6] else set()
src=open('/home/user/GD/darkroom/game/src/ui/rigs.ts').read()
i=src.index(f'\n "{rig}": {{'); j=src.find('\n },\n "',i+5); blk=src[i:j if j>0 else len(src)]
h=json.loads('['+blk[blk.index('"who": [')+8:blk.index('\n  ],')]+']')[who]
sw=os.environ.get('SWAP')
if sw: h=h.replace(*sw.split(':'))
meta=json.load(open(pd+'/pieces.json'))
ims={n:Image.open(f'{pd}/{n}.webp').convert('RGBA') for n in meta}
for n in ims: ims[n]=ims[n].resize((round(meta[n]['w']*2),round(meta[n]['h']*2)),Image.LANCZOS)
AW,pos,cx,cy,sh=1200,{},0,0,0
for n in sorted(ims,key=lambda k:-ims[k].size[1]):
    W,H=ims[n].size
    if cx+W>AW: cx,cy,sh=0,cy+sh+2,0
    pos[n]=(cx,cy); cx+=W+2; sh=max(sh,H)
AH=cy+sh; at=Image.new('RGBA',(AW,AH))
for n,(x,y) in pos.items(): at.paste(ims[n],(x,y))
os.makedirs(os.path.dirname('/home/user/GD/darkroom/art/'+url),exist_ok=True)
at.save('/home/user/GD/darkroom/art/'+url,quality=88,method=6)
f=lambda v:('%g'%round(v,1))
def rep(m):
    t=m.group(0); c=re.search(r'class="pc ([\w-]+)',t).group(1)
    if c in drop: return ''
    if c not in meta: return t
    p=meta[c]; x,y=pos[c]
    return (f'<div class="pc {c}" style="left: {f(p["x"])}px; top: {f(p["y"])}px; width: {f(p["w"])}px; height: {f(p["h"])}px; '
            f'background: url({url}) {f(-x/2)}px {f(-y/2)}px / {f(AW/2)}px {f(AH/2)}px no-repeat"></div>')
h=re.sub(r'<img class="pc [^>]*>',rep,h)
h=re.sub(r'<div class="pc [^"]*" style="[^"]*"></div>',rep,h)
open(out,'w').write(h); print('pieces',len(meta),'atlas',AW,AH, 'drop',drop)
