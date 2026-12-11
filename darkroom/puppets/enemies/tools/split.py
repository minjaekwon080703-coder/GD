# split.py <rig> <outdir>: crop every piece of a board rig out of its atlas(es) -> outdir/<cls>.png + pieces.json
import re,json,sys,os
from PIL import Image
src=open('/home/user/GD/darkroom/game/src/ui/rigs.ts').read()
rig,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True)
i=src.index(f'\n "{rig}": {{'); j=src.find('\n },\n "',i+5); blk=src[i:j if j>0 else len(src)]
whos=json.loads('['+blk[blk.index('"who": [')+8:blk.index('\n  ],')]+']')
meta={}
for wi,h in enumerate(whos):
  for m in re.finditer(r'<div class="(pc [^"]+)" style="left: ([\d.-]+)px; top: ([\d.-]+)px; width: ([\d.]+)px; height: ([\d.]+)px; background: url\(([^)]+)\) ([\d.-]+)px ([\d.-]+)px / ([\d.]+)px ([\d.]+)px',h):
    cls,x,y,w,hh,url,bx,by,bw,bh=m.groups(); x,y,w,hh,bx,by,bw,bh=map(float,(x,y,w,hh,bx,by,bw,bh))
    im=Image.open('/home/user/GD/darkroom/art/'+url); k=im.size[0]/bw
    name=cls.split()[1]+(f'@{wi}' if len(whos)>1 else '')
    im.crop((round(-bx*k),round(-by*k),round((-bx+w)*k),round((-by+hh)*k))).save(f'{out}/{name}.png')
    meta[name]=dict(x=x,y=y,w=w,h=hh,url=url,bx=bx,by=by,bw=bw,bh=bh,who=wi)
  for m in re.finditer(r'<img class="(pc [^"]+)" src="([^"]+)" alt="" style="left: ([\d.-]+)px; top: ([\d.-]+)px; width: ([\d.]+)px; height: ([\d.]+)px"',h):
    cls,url,x,y,w,hh=m.groups(); name=cls.split()[1]+(f'@{wi}' if len(whos)>1 else '')
    Image.open('/home/user/GD/darkroom/art/'+url).save(f'{out}/{name}.png')
    meta[name]=dict(x=float(x),y=float(y),w=float(w),h=float(hh),url=url,img=True,who=wi)
json.dump(meta,open(f'{out}/pieces.json','w'),indent=1)
print(rig,len(whos),'who',sorted(meta))
