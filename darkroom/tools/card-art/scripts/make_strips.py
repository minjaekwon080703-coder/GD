# District strips for the night map lanes: torn line-screen photo pieces stacked down a tall strip.
import math, numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageChops
import os as _o; _D=_o.path.dirname(_o.path.abspath(__file__)); B=_D+'/../../../art/blobs/%s.webp'
R=_D+'/../../../puppets/kessler/sources/raw/%s'
W,H=472,2344; INK=18; PAPER=150
def line(t,pitch=5.0,angle=0):
    h,w=t.shape; yy,xx=np.mgrid[0:h,0:w].astype(float); a=math.radians(angle)
    v=-xx*math.sin(a)+yy*math.cos(a); s=0.5+0.5*np.cos(2*math.pi*v/pitch); s=s*0.94+0.03
    return np.where(t<s,INK,PAPER).astype('uint8')
def tone(im,contrast=1.2,gamma=1.3,blur=0):
    g=im.convert('L')
    if blur: g=g.filter(ImageFilter.GaussianBlur(blur))
    g=ImageOps.autocontrast(g,cutoff=1); t=np.asarray(g,float)/255
    return np.clip((t-0.5)*contrast+0.5,0,1)**gamma
def torn_mask(w,h,seed,top=True,bottom=True,amp=14):
    r=np.random.default_rng(seed); m=Image.new('L',(w,h),255); d=ImageDraw.Draw(m)
    def edge(y0,sign):
        pts=[];y=y0
        for x in range(0,w+8,8):
            y=y0+sign*abs(r.normal(0,amp*0.5))+r.normal(0,3); pts.append((x,y))
        return pts
    if top: d.polygon([(0,-5)]+edge(0,1)+[(w,-5)],fill=0)
    if bottom: d.polygon([(0,h+5)]+edge(h,-1)+[(w,h+5)],fill=0)
    return m
def piece(src,h,seed,crop=None,raw=False,contrast=1.25,gamma=1.3,pitch=5.0,angle=0,blur=3.2,flip=False):
    im=Image.open(R%src if raw else B%src).convert('RGB')
    if crop: w0,h0=im.size; im=im.crop((int(crop[0]*w0),int(crop[1]*h0),int(crop[2]*w0),int(crop[3]*h0)))
    if flip: im=ImageOps.mirror(im)
    im=ImageOps.fit(im,(W,h),Image.LANCZOS)
    t=tone(im,contrast,gamma,0 if raw else blur)
    pr=Image.fromarray(line(t,pitch,angle)).filter(ImageFilter.GaussianBlur(0.5)).convert('RGBA')
    m=torn_mask(W,h,seed)
    rim=m.filter(ImageFilter.MaxFilter(9))  # light-grey fibre rim along torn edges
    noise=Image.fromarray((np.random.default_rng(seed+7).random((h,W))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)).point(lambda v:255 if v>105 else 0)
    rim=ImageChops.lighter(ImageChops.multiply(rim,noise),m.filter(ImageFilter.MaxFilter(3)))
    out=Image.new('RGBA',(W,h),(0,0,0,0)); out.paste(Image.new('RGBA',(W,h),(150,150,150,255)),(0,0),rim); out.paste(pr,(0,0),m)
    return out
def grain(c,seed):
    r=np.random.default_rng(seed); a=np.asarray(c.convert('RGB'),float)
    n=r.normal(0,5,(H,W,1)); a=np.clip(a+n,0,160)  # nothing lighter than light grey
    return Image.fromarray(a.astype('uint8'))
def strip(name,parts,seed):
    c=Image.new('RGBA',(W,H),(14,14,14,255)); y=-10
    for k,(p,h,off) in enumerate(parts):
        pc=piece(*p,h=h,seed=seed+k) if False else p(h,seed+k)
        sh=Image.new('RGBA',pc.size,(0,0,0,0)); sh.putalpha(pc.split()[3].point(lambda v:int(v*0.7)))
        c.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)),(0,max(0,y+6)))
        c.alpha_composite(pc,(0,max(0,y))); y+=h-off
    g=grain(c,seed); g.save(_D+f'/../out/strip-{name}.webp',quality=86); g.save(_D+f'/../out/strip-{name}.png'); return g
P=lambda *a,**k:(lambda h,s:piece(*a,h=h,seed=s,**k))
DOCKS=[(P('AdobeStock_485109177_streetlamp.jpg',raw=True,crop=(0.1,0.02,0.9,0.8)),640,40),
 (P('31730a672311087beb71140f27b8d37d',crop=(0.05,0,0.6,1),contrast=1.0,gamma=1.1),560,40),
 (P('55255766a07f98ccbf7778f2bb1e739c',crop=(0.3,0,0.62,1),contrast=1.4),300,40),
 (P('7ab5c62116d57c76e3a5d4ef333ec1d1'),480,40),
 (P('31730a672311087beb71140f27b8d37d',crop=(0.45,0.1,1,1),flip=True),520,0)]
DOWNTOWN=[(P('AdobeStock_265803726_city-fog.jpg',raw=True,crop=(0,0,0.62,0.3)),420,40),
 (P('AdobeStock_265803726_city-fog.jpg',raw=True,crop=(0.55,0.5,1,0.85)),440,40),
 (P('a1efd82e218c833993d8088336631227',crop=(0,0,0.42,1)),480,40),
 (P('a79e106a655ce9eb9d406397778aaf4f'),420,40),
 (P('8bf8cb545c6c2c1504ce6d64c47268e0'),300,40),
 (P('AdobeStock_265803726_city-fog.jpg',raw=True,crop=(0,0.62,0.5,1)),440,0)]
HILLS=[(P('16ad7f8c5fb5a625eb8d2b6657bb1859',crop=(0.2,0,0.8,1)),640,40),
 (P('7c2459aeaab184b82c5f7f98c3b01fb7'),420,40),
 (P('7ab5c62116d57c76e3a5d4ef333ec1d1',flip=True),460,40),
 (P('1a2125fa56e8fae54f288decc954d5b9'),400,40),
 (P('16ad7f8c5fb5a625eb8d2b6657bb1859',crop=(0,0.2,0.5,1),flip=True),560,0)]
if __name__=='__main__':
    for n,p,sd in (('docks',DOCKS,11),('downtown',DOWNTOWN,23),('hills',HILLS,37)): strip(n,p,sd)
    ims=[Image.open(_D+f'/../out/strip-{n}.png') for n in ('docks','downtown','hills')]
    sh=Image.new('RGB',(3*480,H),(60,60,60))
    for k,i in enumerate(ims): sh.paste(i,(k*480,0))
    sh.resize((3*480//3,H//3)).save('/tmp/strips.png')
