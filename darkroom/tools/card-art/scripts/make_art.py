import sys, random, math
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageChops
import os; _K=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); P=_K+'/parts/'; O=_K+'/out/'
W,H=352,248
def load(n):
    for ext in ('.png','.webp'):
        try: return Image.open(P+n+ext).convert('RGBA')
        except FileNotFoundError: pass
    raise FileNotFoundError(n)
def bg(n, box=None, dark=1.0, flip=False):
    im=load(n).convert('RGB')
    if box: im=im.crop(box)
    im=ImageOps.fit(im,(W,H),Image.NEAREST if im.width<W else Image.LANCZOS)
    if flip: im=ImageOps.mirror(im)
    if dark!=1.0: im=im.point(lambda v:int(v*dark))
    return im.convert('RGBA')
def place(c, n, x, y, h=None, rot=0, flip=False, alpha=1.0, shadow=True, neg=False, piece=None):
    p=piece if piece is not None else load(n)
    if flip: p=ImageOps.mirror(p)
    if h: p=p.resize((max(1,int(p.width*h/p.height)),int(h)),Image.LANCZOS)
    if neg:
        r,g,b,a=p.split(); rgb=ImageOps.invert(Image.merge('RGB',(r,g,b))); p=Image.merge('RGBA',(*rgb.split(),a))
    p=p.rotate(rot,expand=True,resample=Image.BICUBIC)
    if alpha<1: p.putalpha(p.split()[3].point(lambda v:int(v*alpha)))
    if shadow:
        s=Image.new('RGBA',p.size,(0,0,0,0)); s.putalpha(p.split()[3].point(lambda v:int(v*0.8)))
        s=s.filter(ImageFilter.GaussianBlur(4)); c.alpha_composite(s,(int(x-p.width/2+4),int(y-p.height/2+6)))
    c.alpha_composite(p,(int(x-p.width/2),int(y-p.height/2)))
    return c
def scraps(c, n, cx, cy, spread, seed, color=(122,22,24)):
    rnd=random.Random(seed); d=ImageDraw.Draw(c)
    for i in range(n):
        x=cx+rnd.uniform(-spread,spread); y=cy+rnd.uniform(-spread*0.7,spread*0.7); r=rnd.uniform(4,11)
        pts=[(x+r*math.cos(a)*rnd.uniform(0.5,1.2), y+r*math.sin(a)*rnd.uniform(0.5,1.2)) for a in [k*2*math.pi/6+rnd.random()*0.6 for k in range(6)]]
        d.polygon(pts, fill=color+(235,))
    return c
def negative(im):
    r,g,b,a=im.split(); return Image.merge('RGBA',(*ImageOps.invert(Image.merge('RGB',(r,g,b))).split(),a))
def finish(c, name):
    rgb=c.convert('RGB').point(lambda v: min(v,188))   # never lighter than light grey; red damage scraps keep their red
    rgb.save(O+'card-'+name+'.webp', quality=88, method=6)
    rgb.save(O+'card-'+name+'.png')
cards={}
def card(fn): cards[fn.__name__.replace('_','-')]=fn; return fn

# ---- starting deck ----
@card
def jab():
    c=bg('jab_bg'); place(c,'kfist_jab',176,126,h=196,rot=-12); return c
@card
def lean_in():
    c=bg('leanin_bg',box=(300,0,830,374),dark=1.9); place(c,'kpoint',200,128,h=236,rot=-20); return c
@card
def keep_cool(): return bg('keepcool')
@card
def matchbook(): return bg('matchbook')
@card
def lean_on_him(): return bg('leanonhim')
@card
def deja_vu():
    base=jab(); ghost=base.copy()
    n=negative(base)
    g=negative(ghost); g.putalpha(110)
    n.alpha_composite(g,(-26,10))   # the replay, offset like a double exposure
    return Image.merge('RGBA',(*n.convert('RGB').point(lambda v:int(v*0.72)).split(),n.split()[3]))
# ---- newsprint street ----
@card
def hook():
    c=bg('waterfront_big',box=(300,300,1200,832),dark=0.95); place(c,'kjab',170,128,h=190,rot=78); return c
@card
def body_shot():
    c=bg('pier',dark=0.9); place(c,'harm',230,120,h=300,rot=12,flip=True); place(c,'kfistB',140,150,h=150,rot=-80); scraps(c,4,190,150,22,3); return c
@card
def uppercut():
    c=bg('streetlamp',box=(20,40,330,300)); place(c,'kjab',176,150,h=210,rot=-8); return c
@card
def bar_brawl():
    c=bg('bar',dark=0.9); place(c,'hfist',80,150,h=140,rot=30); place(c,'kfistB',180,170,h=130,rot=-15); place(c,'kfist_jab',280,140,h=140,rot=-40,flip=True); return c
@card
def chase_him_down(): return bg('walker')
@card
def slip_the_punch():
    c=bg('fogstrip',box=(200,0,700,166),dark=0.85); place(c,'hat',150,175,h=120,rot=-14); place(c,'hswing',250,92,h=150,rot=-100,flip=True,alpha=0.95); return c
@card
def clinch():
    c=bg('waterfront_line',dark=0.8); place(c,'harm',150,124,h=280,rot=-55); place(c,'coat',210,150,h=200,rot=8); place(c,'kfistB',230,100,h=110,rot=40); return c
@card
def one_two():
    c=bg('jab_bg',flip=True); place(c,'kfistB',120,140,h=170,rot=10); place(c,'kfist_jab',240,118,h=180,rot=-18); return c
@card
def combination():
    c=bg('mountain',dark=0.85)
    for i,(x,y,h) in enumerate([(80,170,100),(170,130,140),(270,100,180)]): place(c,'kfist_jab',x,y,h=h,rot=-30+i*8)
    return c
@card
def double_up():
    c=bg('jab_bg',box=(40,0,380,253)); place(c,'kfist_jab',140,126,h=190,rot=-8)
    ghost=load('kfist_jab'); place(c,None,250,120,h=170,rot=-20,alpha=0.4,shadow=False,piece=ghost); return c
@card
def flurry():
    c=bg('police',dark=0.75); rnd=random.Random(7)
    for i in range(6): place(c,rnd.choice(['kfist_jab','kfistB','hfist']),40+i*55,70+rnd.randint(0,110),h=rnd.randint(70,100),rot=rnd.randint(-60,60))
    return c
@card
def follow_through():
    c=bg('pier'); fist=load('kjab')
    place(c,None,120,130,h=180,rot=-80,alpha=0.55,shadow=False,piece=negative(fist))
    place(c,'kjab',230,124,h=190,rot=-80); return c
@card
def last_call():
    c=bg('bar',dark=0.7); clk=load('clock').crop((70,10,290,240))
    m=Image.new('L',clk.size,0); ImageDraw.Draw(m).ellipse((0,0,clk.width-1,clk.height-1),fill=255); clk.putalpha(m)
    place(c,None,250,130,h=150,rot=8,piece=clk); return c
@card
def pay_in_blood():
    c=bg('fogstrip',box=(600,0,1100,166),dark=0.6); place(c,'kfistB',176,128,h=200,rot=-6); scraps(c,9,176,120,70,11); return c
@card
def cheap_shot():
    c=bg('walker',dark=0.85,flip=True); place(c,'hboot',150,150,h=240,rot=48); return c
@card
def broken_bottle():
    c=bg('tray',box=(0,0,340,240),dark=0.85); d=ImageDraw.Draw(c)
    d.rectangle((90,90,262,158),fill=(26,26,26,255)); 
    return c
@card
def trench_coat():
    c=bg('fogstrip',box=(0,0,600,166),dark=0.8); place(c,'coat',176,140,h=230,rot=-4); return c

if __name__=='__main__':
    names=sys.argv[1:] or list(cards)
    for n in names: finish(cards[n](),n)
    print(len(names))
