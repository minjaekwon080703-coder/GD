"""Ending photo collages in Kessler's style: dark halftone print, pale-rimmed cutout, sharp eye strip."""
import sys, math, numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageFont, ImageChops
S='/tmp/endsrc/'; F='/home/user/gd/darkroom/game/src/ui/fonts/'
W,H=940,704
def font(n,s): return ImageFont.truetype(F+n,s)
def screen(shape,period=6.0,ang=45):
    yy,xx=np.mgrid[0:shape[0],0:shape[1]].astype(np.float32); a=math.radians(ang)
    u=(xx*math.cos(a)+yy*math.sin(a))*2*math.pi/period; v=(-xx*math.sin(a)+yy*math.cos(a))*2*math.pi/period
    return (np.sin(u)*np.sin(v)+1)/2
def halftone(g,lo=.03,hi=.80,period=6,gamma=1.0,soft=.12):
    """g: float 0..1 tone -> printed tone (dark shadows, dotted mids, pale highs)."""
    g=np.clip(g,0,1)**gamma; s=screen(g.shape,period)
    t=np.clip((g-s)/soft+.5,0,1)
    out=lo+(hi-lo)*t
    out=np.where(g<.14,lo,out)
    return out
def tone_img(arr,warm=True):
    a=np.clip(arr,0,1)
    if warm: rgb=np.stack([a*238+8,a*230+8,a*212+8],2)
    else: rgb=np.stack([a*235+10]*3,2)
    return Image.fromarray(rgb.astype(np.uint8))
def gray(im,cut=1): return np.asarray(ImageOps.autocontrast(ImageOps.grayscale(im.convert('RGB')),cutoff=cut)).astype(np.float32)/255
def bg_from(path,box,dark=.55,period=7,gamma=1.3,blur=0):
    im=Image.open(path).convert('RGB'); im=ImageOps.fit(im.crop(box) if box else im,(W,H),Image.LANCZOS)
    if blur: im=im.filter(ImageFilter.GaussianBlur(blur))
    g=gray(im)*dark
    return tone_img(halftone(g,period=period,gamma=gamma,hi=.62)).convert('RGBA')
def figure(cut,scale,gamma=1.0,period=5,bright=1.0,hi=.72):
    im=Image.open(S+cut).convert('RGBA'); im=im.resize((int(im.width*scale),int(im.height*scale)),Image.LANCZOS)
    a=im.getchannel('A').point(lambda v:255 if v>120 else 0).filter(ImageFilter.MedianFilter(5))
    g=gray(im)*bright
    pic=tone_img(halftone(g,period=period,gamma=gamma,hi=hi)).convert('RGBA'); pic.putalpha(a)
    return pic,a,im
def rim(canvas,a,pos,w=7,col=(222,214,196,255)):
    pad=w+2; m=Image.new('L',(a.width+2*pad,a.height+2*pad),0); m.paste(a,(pad,pad))
    m=m.filter(ImageFilter.MaxFilter(w*2+1 if w%2==0 else w*2-1)).filter(ImageFilter.MedianFilter(5))
    sh=m.filter(ImageFilter.GaussianBlur(10)).point(lambda v:v*.8)
    canvas.paste(Image.new('RGBA',m.size,(0,0,0,255)),(pos[0]-pad+10,pos[1]-pad+14),sh)
    canvas.paste(Image.new('RGBA',m.size,col),(pos[0]-pad,pos[1]-pad),m)
def eyestrip(canvas,src,box,dst,scale,tilt=0,red=False):
    """box in figure-scaled coords of `src` (RGBA scaled image); paste sharper tone, white frame."""
    c=src.crop(box).convert('RGB'); g=gray(c,2); g=np.clip((g-.5)*1.15+.55,0,1)
    yy,xx=np.mgrid[0:g.shape[0],0:g.shape[1]]; g=g*(.93+.07*((yy%3)>0))
    t=tone_img(g); 
    if red: t=Image.blend(t,Image.new('RGB',t.size,(150,40,36)),.22)
    t=t.resize((int(t.width*scale),int(t.height*scale)),Image.LANCZOS)
    fr=Image.new('RGBA',(t.width+12,t.height+12),(232,226,212,255)); d=ImageDraw.Draw(fr)
    d.rectangle([0,0,fr.width-1,fr.height-1],outline=(20,18,16,255),width=2)
    fr.paste(t,(6,6))
    if red: d.rectangle([3,3,fr.width-4,fr.height-4],outline=(170,60,52,255),width=2)
    fr=fr.rotate(tilt,expand=True,resample=Image.BICUBIC)
    sh=Image.new('RGBA',fr.size,(0,0,0,150)); sh.putalpha(fr.getchannel('A').point(lambda v:v*.6))
    canvas.alpha_composite(sh,(dst[0]+5,dst[1]+7)); canvas.alpha_composite(fr,dst)
def paper(size,path=S+'paper.jpg',seed=0,dark=.9):
    im=Image.open(path).convert('RGB'); x=(seed*137)%max(1,im.width-size[0]); y=(seed*71)%max(1,im.height-size[1])
    p=im.crop((x,y,x+size[0],y+size[1])) if im.width>size[0] and im.height>size[1] else im.resize(size)
    g=gray(p,0)*.25+.6; g=g*dark
    return tone_img(g).convert('RGBA')
def torn(p,seed=1,amp=5):
    rng=np.random.default_rng(seed); w,h=p.size; m=Image.new('L',p.size,0); d=ImageDraw.Draw(m)
    pts=[]
    for x in range(0,w+1,8): pts.append((x,rng.integers(0,amp)))
    for y in range(0,h+1,8): pts.append((w-rng.integers(0,amp),y))
    for x in range(w,-1,-8): pts.append((x,h-rng.integers(0,amp)))
    for y in range(h,-1,-8): pts.append((rng.integers(0,amp),y))
    d.polygon(pts,fill=255); p.putalpha(m); return p
def place(canvas,p,pos,tilt=0,shadow=True):
    p=p.rotate(tilt,expand=True,resample=Image.BICUBIC)
    if shadow:
        sh=Image.new('RGBA',p.size,(0,0,0,0)); sh.putalpha(p.getchannel('A').filter(ImageFilter.GaussianBlur(6)).point(lambda v:v*.7))
        canvas.alpha_composite(sh,(pos[0]+8,pos[1]+10))
    canvas.alpha_composite(p,pos)
def finish(canvas):
    a=np.asarray(canvas.convert('RGB')).astype(np.float32)
    yy,xx=np.mgrid[0:H,0:W]; r=np.sqrt(((xx-W/2)/(W*.62))**2+((yy-H/2)/(H*.62))**2)
    v=np.clip(1-(r-.55)*.9,.35,1)[...,None]
    n=np.random.default_rng(3).normal(0,6,(H,W,1))
    a=np.clip(a*v+n,0,255).astype(np.uint8)
    return Image.fromarray(a)
