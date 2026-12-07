import sys, math, random
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw, ImageChops
sys.path.insert(0,'scripts')
from make_art import load, bg, place, scraps, negative, finish, W, H
import os as _os; S=_os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))+'/stock/AdobeStock_%s.jpeg'
PAPER=168; INK=20
def screen(t, pitch=5.0, angle=45, kind='dot'):
    h,w=t.shape; yy,xx=np.mgrid[0:h,0:w].astype(float); a=math.radians(angle)
    u=xx*math.cos(a)+yy*math.sin(a); v=-xx*math.sin(a)+yy*math.cos(a)
    if kind=='dot': s=0.5+0.25*(np.cos(2*math.pi*u/pitch)+np.cos(2*math.pi*v/pitch))
    else: s=0.5+0.5*np.cos(2*math.pi*v/pitch)
    s=s*0.94+0.03
    return np.where(t<s, INK, PAPER).astype('uint8')
def tone(im, contrast=1.0, gamma=1.0, dark=0.0):
    g=ImageOps.autocontrast(im.convert('L'),cutoff=1)
    t=np.asarray(g,float)/255
    t=np.clip((t-0.5)*contrast+0.5,0,1)**gamma
    return np.clip(t-dark,0,1)
def crop_frac(im,c):
    if not c: return im
    w,h=im.size; return im.crop((int(c[0]*w),int(c[1]*h),int(c[2]*w),int(c[3]*h)))
def photo(id, crop=None, kind='dot', pitch=5.0, angle=45, contrast=1.2, gamma=1.0, neg=False, dark=0.0, flip=False, size=(W,H)):
    im=crop_frac(Image.open(S%id).convert('RGB'),crop)
    if flip: im=ImageOps.mirror(im)
    im=ImageOps.fit(im,size,Image.LANCZOS)
    t=tone(im,contrast,gamma*1.35,dark)
    if neg: t=1-t
    out=Image.fromarray(screen(t,pitch,angle,kind)).filter(ImageFilter.GaussianBlur(0.45))
    return out.convert('RGBA')
def cutout(id, crop=None, height=180, rot=0, pitch=4.5, contrast=1.3, gamma=1.0, thresh=232, border=5, kind='dot'):
    im=crop_frac(Image.open(S%id).convert('RGB'),crop)
    im=im.resize((int(im.width*height/im.height),height),Image.LANCZOS)
    L=np.asarray(im.convert('L'),float)
    m=Image.fromarray(((L<thresh)*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))
    t=tone(im,contrast,gamma)
    pr=Image.fromarray(screen(t,pitch,45,kind)).filter(ImageFilter.GaussianBlur(0.4))
    # torn light-grey border
    rnd=np.random.default_rng(height)
    bm=m.filter(ImageFilter.MaxFilter(2*border+1))
    noise=Image.fromarray((rnd.random((im.height,im.width))*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5))
    bm=ImageChops.multiply(bm, noise.point(lambda v:255 if v>110 else 0)); bm=ImageChops.lighter(bm,m.filter(ImageFilter.MaxFilter(2*(border//2)+1)))
    out=Image.new('RGBA',im.size,(0,0,0,0))
    out.paste(Image.new('RGBA',im.size,(166,166,166,255)),(0,0),bm)
    out.paste(pr.convert('RGBA'),(0,0),m)
    return out.rotate(rot,expand=True,resample=Image.BICUBIC)
def put(c,piece,x,y,shadow=True): return place(c,None,x,y,shadow=shadow,piece=piece)
def dark(c,f=0.75): return Image.merge('RGBA',(*c.convert('RGB').point(lambda v:int(v*f)).split(),c.split()[3]))
def ghost(c,piece,x,y,a=0.35): p=piece.copy(); p.putalpha(p.split()[3].point(lambda v:int(v*a))); return place(c,None,x,y,shadow=False,piece=p)
def red_ring(c,cx,cy,rx,ry,w=4):
    d=ImageDraw.Draw(c); 
    for k in range(w): d.ellipse((cx-rx-k,cy-ry-k*0.7,cx+rx+k,cy+ry+k*0.7),outline=(126,26,26,230))
    return c
cards={}
def card(fn): cards[fn.__name__.replace('_','-')]=fn; return fn
# ---------------- street ----------------
@card
def broken_bottle():
    c=dark(bg('bar'),0.55); put(c,cutout(458669354,height=230,rot=-28),180,124); scraps(c,3,230,190,30,4); return c
@card
def rhythm():
    c=photo(399744007,crop=(0.05,0.45,0.95,0.95),pitch=5,dark=0.05)
    f=load('kfist_jab'); 
    for i,(x,a) in enumerate([(70,0.25),(150,0.5)]): ghost(c,f.resize((90,140)),x,120,a)
    place(c,'kfist_jab',250,120,h=150,rot=-10); return c
@card
def guard_up(): return photo(240697165,crop=(0.15,0.0,0.85,0.9),pitch=5,contrast=1.4)
@card
def pound_away():
    c=photo(399744007,crop=(0.0,0.5,1,1),kind='line',pitch=4,dark=0.1)
    for x,h,r in [(110,110,-20),(180,120,-10),(250,130,0)]: place(c,'kfistB',x,140,h=h,rot=r)
    return c
@card
def clear_the_room():
    c=dark(bg('jazzfig'),0.8); place(c,'hfist',70,150,h=120,rot=60); place(c,'kfistB',180,110,h=140,rot=-30); place(c,'hswing',290,160,h=130,rot=-120); scraps(c,4,180,140,90,9); return c
@card
def spite():
    c=bg('clock',dark=0.8); place(c,'kfistB',176,130,h=180,rot=-4); return c
@card
def grudge():
    c=bg('pier'); place(c,'kfist_jab',176,130,h=180,rot=-100); return c
@card
def play_possum():
    c=dark(bg('walker',flip=True),0.7); place(c,'hat',190,180,h=110,rot=170); place(c,'kfistB',90,200,h=80,rot=95); return c
@card
def corner_man(): return photo(266077484,crop=(0.0,0.15,0.6,0.9),pitch=5,contrast=1.5,gamma=0.9)
@card
def brass_knuckles(): return photo(171361482,crop=(0.2,0.0,0.95,0.9),pitch=4.5,contrast=1.5)
@card
def boot_to_the_ribs():
    c=dark(bg('pier'),0.7); place(c,'hboot',176,120,h=280,rot=80); scraps(c,3,110,120,20,5); return c
@card
def killer_instinct():
    c=dark(bg('streetlamp',box=(0,0,345,300)),0.6); place(c,'kjab',180,130,h=220,rot=-60); return c
@card
def haymaker():
    c=bg('fogstrip',box=(300,0,900,166),dark=0.7); p=load('hswing')
    for x,a in [(80,0.2),(140,0.35)]: ghost(c,p.rotate(-70,expand=True).resize((120,140)),x,120,a)
    place(c,'hswing',240,120,h=200,rot=-70); return c
@card
def scar_tissue():
    c=photo(565255477,crop=(0.35,0.0,0.85,1),pitch=4,contrast=1.6,gamma=1.3); return c
@card
def tire_iron(): return photo(385067261,crop=(0.15,0.2,0.95,0.95),pitch=5,contrast=1.3)
@card
def lights_out(): return photo(252808030,crop=(0.15,0.0,0.85,0.9),pitch=4.5,contrast=1.2)
@card
def last_round(): return photo(266077484,crop=(0.1,0.1,0.95,0.85),kind='line',pitch=4,contrast=1.4,dark=0.05)
# ---------------- interrogation ----------------
@card
def cold_stare():
    c=bg('leanin_bg',box=(300,0,830,374),dark=1.6); place(c,'hat',176,110,h=170,rot=-6); return c
@card
def old_photo(): return bg('old_photo')
@card
def hotel_register(): return photo(190614166,crop=(0.45,0.15,0.95,0.85),pitch=4.5,contrast=1.3)
@card
def love_letter(): return photo(128177207,crop=(0.3,0.0,1,0.9),pitch=4.5,contrast=1.2)
@card
def bright_lamp(): return bg('bright_lamp')
@card
def press_him():
    c=dark(bg('tray',box=(0,100,340,362)),0.9); place(c,'kfistB',150,120,h=170,rot=170); place(c,'hfist',250,150,h=140,rot=-170); return c
@card
def read_him(): return photo(275961645,crop=(0.4,0.35,1,1),pitch=4.5,contrast=1.4)
@card
def spot_the_lie():
    c=bg('forged',dark=0.9); red_ring(c,250,150,45,60); return c
@card
def loose_thread(): return photo(128177207,crop=(0.5,0.0,0.95,0.55),kind='line',pitch=3.5,contrast=1.3)
@card
def let_it_sink_in(): return photo(1177333667,crop=(0.15,0.1,0.8,0.95),pitch=5,contrast=1.4)
@card
def off_the_record():
    c=dark(bg('leanin_bg',box=(0,0,600,374),dark=1.3),0.8); put(c,cutout(292444167,height=170,rot=6),190,135); return c
@card
def threaten():
    c=bg('leanonhim'); place(c,'kpoint',200,120,h=220,rot=-25); return c
@card
def let_him_talk(): return photo(278355272,crop=(0.0,0.0,0.7,0.8),pitch=4.5,contrast=1.3)
@card
def plant_evidence():
    c=dark(bg('tray',box=(0,100,340,362)),0.85); place(c,'lighter',140,140,h=110,rot=20); place(c,'kpoint',230,90,h=180,rot=10); return c
@card
def pattern():
    c=dark(bg('waterfront_line'),0.6); pins=[]
    for k,(id,cr,x,y,r) in enumerate([(128177207,(0.3,0,1,0.9),70,70,-6),(190614166,(0.45,0.15,0.95,0.85),280,70,5),(956047562,(0.1,0.1,0.9,0.9),90,185,4),(171361482,(0.2,0,0.95,0.9),270,185,-4)]):
        p=photo(id,crop=cr,pitch=3.5,size=(110,78)); fr=Image.new('RGBA',(118,86),(160,160,160,255)); fr.paste(p,(4,4)); put(c,fr.rotate(r,expand=True),x,y); pins.append((x,y-34))
    d=ImageDraw.Draw(c)
    for a,b in [(0,1),(0,2),(1,3),(2,3),(0,3)]: d.line([pins[a],pins[b]],fill=(126,26,26,235),width=2)
    for x,y in pins: d.ellipse((x-4,y-4,x+4,y+4),fill=(40,40,40,255))
    return c
@card
def caught_you(): return photo(956047562,crop=(0.15,0.05,0.9,0.95),pitch=4.5,contrast=1.4)
@card
def cross_examine():
    c=dark(bg('leanin_bg',box=(300,0,830,374),dark=1.4),0.9); place(c,'cagelamp',176,70,h=110,rot=0); return c
@card
def bribe(): return photo(123804334,crop=(0.0,0.0,0.8,1),pitch=4.5,contrast=1.3)
@card
def contact_sheet():
    c=photo(482296092,crop=(0.0,0.4,1,0.95),pitch=3,contrast=1.0,neg=True)
    for x,id in [(62,'walker'),(176,'forged'),(290,'pier')]:
        p=load(id).convert('RGB'); p=ImageOps.fit(p,(96,70)).convert('RGBA'); put(c,p,x,124,shadow=False)
    return c
@card
def dossier(): return photo(269188553,crop=(0.0,0.0,0.75,1),kind='line',pitch=4,contrast=1.3)
@card
def say_that_again(): return photo(278355272,crop=(0.4,0.0,1,0.7),pitch=4,contrast=1.3,flip=True)
@card
def breaking_point(): return bg('breaking_point')
@card
def airtight_case():
    c=photo(269188553,crop=(0.0,0.5,1,1),pitch=3.5,contrast=1.2); c=dark(c,0.7)
    put(c,cutout(956047562,crop=(0.1,0.1,0.9,0.9),height=160,rot=-8,thresh=60) if False else photo(956047562,crop=(0.15,0.05,0.9,0.95),pitch=3.5,size=(170,120)),176,124); return c
@card
def polygraph(): return photo(275961645,crop=(0.45,0.3,1,1),kind='line',pitch=3.5,contrast=1.3)
@card
def frame_him():
    c=dark(bg('leanin_bg',box=(0,0,600,374),dark=1.3),0.7)
    fr=cutout(171481156,height=210,thresh=245)
    inner=ImageOps.fit(load('forged').convert('RGB'),(int(fr.width*0.62),int(fr.height*0.62))).convert('RGBA')
    fr.paste(inner,((fr.width-inner.width)//2,(fr.height-inner.height)//2))
    put(c,fr,176,124); return c
@card
def press_pass():
    c=photo(891719245,crop=(0.0,0.3,1,1),pitch=4,contrast=1.2); c=dark(c,0.75); place(c,'hat',190,110,h=140,rot=-12); return c
@card
def the_whole_story(): return photo(891719245,crop=(0.0,0.0,1,0.7),kind='line',pitch=3.5,contrast=1.3)
# ---------------- both ----------------
@card
def brace():
    c=bg('fogstrip',box=(0,0,600,166),dark=0.7); place(c,'harm',176,130,h=300,rot=-70); return c
@card
def shake_it_off():
    c=bg('mountain',dark=0.8); place(c,'hat',150,90,h=120,rot=25); ghost(c,load('hat').resize((150,110)),220,140,0.3); return c
@card
def take_a_breath():
    c=bg('fogstrip',box=(700,0,1200,166),dark=0.75); place(c,'lighter',176,140,h=170,rot=-8); return c
@card
def wrong_crowd():
    c=bg('sax',dark=0.85); place(c,'hfist',60,180,h=100,rot=10); place(c,'harm',300,140,h=260,rot=10); return c
@card
def old_news():
    c=bg('newsprint',box=(0,0,400,280)); put(c,ImageOps.fit(load('press').convert('RGB'),(220,150)).convert('RGBA').rotate(-4,expand=True),180,124); return c
@card
def borrowed_time(): return bg('clock')
@card
def rough_him_up():
    c=bg('leanonhim'); place(c,'hfist',230,140,h=170,rot=-30); return c
@card
def twice_told():
    c=dark(bg('leanin_bg',box=(0,0,600,374),dark=1.2),0.7); ph=cutout(292444167,height=140,thresh=245)
    put(c,ph,120,110); ghost(c,negative(ph),220,140,0.55); return c
@card
def haunted():
    b=bg('forged'); n=negative(b); n.putalpha(110); b.alpha_composite(n,(24,-8)); return dark(b,0.8)
@card
def memory_lane():
    c=bg('mountain'); g=negative(bg('walker')); g.putalpha(90); c.alpha_composite(g); return dark(c,0.85)
@card
def nothing_to_lose(): return photo(511359120,crop=(0.1,0.1,0.9,0.95),pitch=4.5,contrast=1.2)
@card
def no_sleep_tonight(): return bg('no_sleep')
@card
def no_witnesses():
    c=bg('streetlamp',box=(25,45,320,330),dark=1.6); return c
@card
def bad_company():
    c=bg('jazzfig',dark=0.8); place(c,'harm',80,150,h=260,rot=-12); place(c,'harm',280,150,h=260,rot=12,flip=True); return c
@card
def look_the_other_way(): return bg('look_away')
@card
def steel_nerves(): return photo(319863150,crop=(0.05,0.0,0.45,1),pitch=4,contrast=1.5)
@card
def get_mean():
    c=dark(bg('jab_bg',flip=True),0.6); place(c,'hfist',176,124,h=230,rot=180); return c
@card
def same_old_song(): return photo(486334392,crop=(0.1,0.0,0.9,0.9),pitch=4.5,contrast=1.3)
@card
def second_take():
    c=photo(482296092,crop=(0.0,0.4,0.55,0.95),pitch=3,contrast=1.0,neg=True)
    p=ImageOps.fit(load('jab_bg').convert('RGB'),(150,110)).convert('RGBA'); put(c,p,120,124,shadow=False); ghost(c,negative(p),250,124,0.5); return c
@card
def round_and_round():
    return dark(photo(486334392,crop=(0.0,0.0,0.7,1),pitch=4,contrast=1.3,neg=True),0.6)
@card
def second_wind():
    c=bg('fogstrip',box=(900,0,1328,166)); place(c,'coat',176,150,h=230,rot=4); return c
# ---------------- wound and doubt ----------------
@card
def wound():
    t=tone(ImageOps.fit(crop_frac(Image.open(S%565255477).convert('RGB'),(0.3,0,0.9,1)),(W,H)),contrast=0.7,gamma=0.6)
    t=np.clip(t*0.8+0.22,0,1)   # blown out, but the bandage still reads
    c=Image.fromarray(screen(t,4,45)).filter(ImageFilter.GaussianBlur(1.0)).convert('RGBA'); scraps(c,4,220,90,60,12,(94,26,25)); return c
@card
def doubt():
    c=dark(bg('fogstrip',box=(400,0,900,166)),0.7); h=load('hat').filter(ImageFilter.GaussianBlur(2.5))
    ghost(c,h.resize((230,170)),150,120,0.6); ghost(c,negative(h).resize((210,155)),205,135,0.35); ghost(c,h.resize((180,132)),190,110,0.45)
    return c.filter(ImageFilter.GaussianBlur(0.8))
if __name__=='__main__':
    names=sys.argv[1:] or list(cards)
    for n in names: finish(cards[n](),n)
    print(len(names))
