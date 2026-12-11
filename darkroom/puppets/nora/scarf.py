import json, random, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
SS=2; W,H=800,960
meta=json.load(open('out/pieces.json'))
h=meta['head']; hx,hy,hw,hh=h['x'],h['y'],h['w'],h['h']
P=lambda fx,fy:(SS*(hx+fx*hw),SS*(hy+fy*hh))
# a mantilla seen from the side: over the crown, down behind the ear, falling to the shoulders behind her
outline=[P(.84,.2),P(.76,.04),P(.58,-.08),P(.34,-.09),P(.13,.01),P(.0,.2),P(-.1,.48),P(-.2,.8),P(-.32,1.12),P(-.4,1.46),P(-.3,1.7),P(-.02,1.78),P(.22,1.62),P(.3,1.36),P(.36,1.12),P(.44,.9),P(.52,.66),P(.62,.44),P(.76,.32)]
m=Image.new('L',(W*SS,H*SS),0); d=ImageDraw.Draw(m); d.polygon(outline,fill=255)
for (a,b) in zip(outline,outline[1:]+outline[:1]):
    L=math.dist(a,b); n=int(L/(5*SS))
    for k in range(n):
        t=(k+.5)/max(n,1); x=a[0]+(b[0]-a[0])*t; y=a[1]+(b[1]-a[1])*t; r=1.2*SS
        d.ellipse((x-r,y-r,x+r,y+r),fill=0)
arr=np.asarray(m)
edge=np.asarray(m.filter(ImageFilter.MinFilter(2*9*SS+1)))
holes=Image.new('L',m.size,0); hd=ImageDraw.Draw(holes); random.seed(4)
# a net of tiny holes in the border band, and small flowers further in
band=(arr>128)&(edge<128)
for y in range(0,m.size[1],6):
    for x in range(((y//6)%2)*3,m.size[0],6):
        if band[y,x]:
            r=1.0*SS; hd.ellipse((x-r,y-r,x+r,y+r),fill=255)
inner=np.asarray(m.filter(ImageFilter.MinFilter(2*16*SS+1)))>128
for y in range(0,m.size[1],26):
    for x in range(((y//26)%2)*13,m.size[0],26):
        if inner[y,x]:
            for k in range(5):
                a=k*2*math.pi/5; cx=x+math.cos(a)*3*SS; cy=y+math.sin(a)*3*SS; r=1.1*SS
                hd.ellipse((cx-r,cy-r,cx+r,cy+r),fill=255)
alpha=ImageChops.subtract(m,holes.point(lambda v:int(v*.85)))
g=Image.new("RGBA",m.size,(70,70,76,0)); g.putalpha(alpha)
grown=m.point(lambda q:255 if q>90 else 0).filter(ImageFilter.MaxFilter(11))
noise=Image.effect_noise(grown.size,70).filter(ImageFilter.GaussianBlur(3))
rough=ImageChops.add(grown.filter(ImageFilter.GaussianBlur(2.5)),noise,scale=2.0,offset=-64).point(lambda q:255 if q>128 else 0).filter(ImageFilter.GaussianBlur(.7))
out=Image.new('RGBA',m.size,(182,182,182,0)); out.putalpha(ImageChops.subtract(rough,m.point(lambda q:255 if q>40 else 0)))
out.alpha_composite(g)
bb=out.getbbox(); bx0,by0=(bb[0]//SS)*SS,(bb[1]//SS)*SS; bx1,by1=-(-bb[2]//SS)*SS,-(-bb[3]//SS)*SS
out=out.crop((bx0,by0,bx1,by1)); out.save('out/scarf.webp','WEBP',quality=86,method=6)
meta['scarf']={'x':bx0//SS,'y':by0//SS,'w':out.size[0]//SS,'h':out.size[1]//SS}
json.dump(meta,open('out/pieces.json','w'),indent=1)
order=["tailK2","tailK1","thighB","shinB","thighF","shinF","upperF","foreF","fistF","scarfback","tailL1","tailL2","tailR1","tailR2","coat","head","scarf","upperB","foreB","fistB"]
cv=Image.new('RGBA',(W,H),(46,46,46,255))
for n in order:
    if n not in meta: continue
    im=Image.open(f'out/{n}.webp').convert('RGBA'); p=meta[n]
    im=im.resize((p['w'],p['h']),Image.LANCZOS); cv.alpha_composite(im,(p['x'],p['y']))
cv.convert('RGB').save('/tmp/nst/nora_stand.jpg',quality=90)
cv.crop((120,60,520,520)).resize((800,920)).convert('RGB').save('/tmp/nst/nora_top.jpg',quality=90)
