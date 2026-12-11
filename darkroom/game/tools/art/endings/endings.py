import sys; sys.path.insert(0,'/tmp/tools')
from end_all import *
E={}
def ending(f): E[f.__name__.replace('_','-')]=f; return f
OFFICE=S+'office.jpg'; BARS=S+'bars.jpg'; FOG=A+'back/pier-fog.webp'
# ---------------- Ray ----------------
@ending
def two_names():
    c=bg_from(OFFICE,None,dark=.75)
    face(c,'ray',1.0,(330,200),strip=1.18,tilt=-2)
    p=card((400,250),seed=3); d=ImageDraw.Draw(p)
    d.text((22,18),'CARBON  -  DO NOT FILE',font=SEs,fill=(120,40,36)); d.line([(20,46),(380,46)],fill=(60,55,50))
    d.text((22,58),'DESK LOG   3:15 A.M.',font=SE,fill=INK)
    d.text((22,104),'DICTATED',font=SEs,fill=(90,84,76)); d.text((140,100),'M. SHAW, LT.',font=SE,fill=INK)
    d.text((22,142),'TYPED',font=SEs,fill=(90,84,76)); d.text((140,138),'R. DOYLE',font=SE,fill=INK)
    d.line([(20,176),(380,176)],fill=(60,55,50)); d.text((22,190),'BOTH COPIES TO THE D.A.',font=SEs,fill=(70,64,58))
    place(c,torn(p,seed=5),(520,380),tilt=7); return c
@ending
def fathers_name():
    c=bg_from(OFFICE,None,dark=.5,blur=2)
    face(c,'ray',.85,(600,190),strip=1.2,tilt=2)
    p=card((360,230),seed=7,dark=.95); d=ImageDraw.Draw(p)
    d.rectangle([8,8,351,221],outline=(40,36,32),width=3)
    for t,y,f in [('FOR SALE',30,font('special-elite.woff2',52)),('HOUSE AND CONTENTS',110,SE),('INQUIRE WITHIN',150,SEs)]:
        d.text(((360-d.textlength(t,font=f))/2,y),t,font=f,fill=INK)
    place(c,torn(p,seed=2,amp=3),(60,380),tilt=-8); return c
@ending
def like_father():
    c=bg_from(OFFICE,(300,100,1719,1105),dark=.6)
    face(c,'ray',.95,(300,200),strip=1.2,tilt=-1,red=True)
    p=card((420,240),seed=13); d=ImageDraw.Draw(p)
    d.text((22,18),'REPORT  -  CARBON',font=SEs,fill=(90,84,76)); d.line([(20,46),(400,46)],fill=(60,55,50))
    d.text((22,62),'TIME OF CALL',font=SEs,fill=(90,84,76)); d.text((190,58),'2:20 A.M.',font=SE,fill=INK)
    w=d.textlength('2:20 A.M.',font=SE); d.line([(186,72),(194+w,70)],fill=(170,40,34),width=3)
    d.text((200,96),'3:15',font=HW,fill=(170,40,34))
    d.text((22,150),'SIGNED',font=SEs,fill=(90,84,76)); d.text((140,146),'R. DOYLE, INSP.',font=SE,fill=INK)
    place(c,torn(p,seed=9),(480,400),tilt=-5); return c
@ending
def wrong_man():
    c=bg_from(BARS,None,dark=.4,blur=2)
    face(c,'ray',.95,(600,200),strip=1.2,tilt=3)
    p=card((400,250),seed=17); d=ImageDraw.Draw(p)
    d.text((22,18),'ARREST REPORT',font=SE,fill=INK); d.line([(20,52),(380,52)],fill=(60,55,50))
    d.text((22,68),'PRISONER',font=SEs,fill=(90,84,76)); d.text((170,64),'KESSLER, W.',font=SE,fill=INK)
    d.text((22,108),'CHARGE',font=SEs,fill=(90,84,76)); d.text((170,104),'MURDER',font=SE,fill=INK)
    d.text((22,148),'OFFICER',font=SEs,fill=(90,84,76)); d.text((170,144),'DOYLE, R.',font=SE,fill=INK)
    d.text((22,196),'4:50 A.M.',font=SEs,fill=(70,64,58))
    place(c,torn(p,seed=1),(40,390),tilt=4); return c
@ending
def ray_too_many_loops(): return sheet('ray','DOYLE')
# ---------------- Nora ----------------
@ending
def he_walks_in():
    c=bg_from(FOG,None,dark=1.1)
    oval(c,(60,40),(440,600))
    p=asset('nora/frame.webp',300,tone=True); d=ImageDraw.Draw(p)
    f=font('im-fell-sc.woff2',30); fi=font('im-fell-italic.woff2',26)
    for t,y,ff in [('In Loving',150,fi),('Memory of',188,fi),('Dewey Malone',260,f),('Pray for him',340,fi)]:
        d.text(((300-d.textlength(t,font=ff))/2,y),t,font=ff,fill=(60,52,44))
    # torn in half: keep the left 55%
    m=Image.new('L',p.size,0); dd=ImageDraw.Draw(m); rng=np.random.default_rng(4)
    pts=[(0,0),(170,0)]+[(int(150+rng.integers(-14,14)),y) for y in range(20,p.height,24)]+[(150,p.height),(0,p.height)]
    dd.polygon(pts,fill=255); a=ImageChops.multiply(p.getchannel('A'),m); p.putalpha(a)
    place(c,p.crop(p.getbbox()),(600,110),tilt=7); return c
@ending
def called_in():
    c=bg_from(FOG,None,dark=.8)
    oval(c,(90,40),(400,520),shape='rect',tilt=-2,flip=True)
    p=asset('john/room/envelope.webp',440,tone=True,dark=1.4); d=ImageDraw.Draw(p)
    d.text((170,40),'Dewey Malone',font=HW,fill=(30,30,40)); d.text((170,80),'General Delivery',font=font('covered-by-your-grace.woff2',26),fill=(30,30,40))
    st=Image.new('RGBA',(260,80),(0,0,0,0)); ds=ImageDraw.Draw(st); ds.rectangle([3,3,256,76],outline=(150,40,36,230),width=4)
    ff=font('special-elite.woff2',22); ds.text((18,10),'RETURN TO SENDER',font=ff,fill=(150,40,36,230)); ds.text((44,42),'UNOPENED',font=ff,fill=(150,40,36,230))
    p.alpha_composite(st.resize((200,62)).rotate(8,expand=True,resample=Image.BICUBIC),(200,130))
    place(c,p,(450,400),tilt=6); return c
@ending
def the_ferry():
    c=bg_from(FOG,None,dark=1.25,gamma=1.0)
    oval(c,(60,40),(460,610))
    p=card((430,280),seed=9,dark=.95); d=ImageDraw.Draw(p)
    d.line([(215,20),(215,260)],fill=(90,84,76)); d.text((24,22),'POST CARD',font=font('special-elite.woff2',22),fill=(60,56,52))
    pm=Image.new('RGBA',(130,130),(0,0,0,0)); dp=ImageDraw.Draw(pm); dp.ellipse([4,4,126,126],outline=(70,66,90,220),width=3)
    fs=font('special-elite.woff2',15)
    for t,xy in [('OAKLAND',(26,30)),('DEC 24',(38,56)),('CALIF',(44,80))]: dp.text(xy,t,font=fs,fill=(70,66,90,230))
    p.alpha_composite(pm.rotate(-12,resample=Image.BICUBIC),(250,14)); d.rectangle([350,20,404,84],outline=(110,60,52),width=2)
    for t,y in [('Miss N. Malone',120),('Box 77',162),('San Francisco',204)]: d.text((232,y),t,font=HW,fill=(36,34,46))
    bx=232+int(d.textlength('Box ',font=HW)); w7=d.textlength('7',font=HW)
    for k in range(2):
        x=bx+k*w7; bb=d.textbbox((x,162),'7',font=HW); my=(bb[1]+bb[3])//2+2; d.line([(x+2,my),(x+w7,my-3)],fill=(36,34,46),width=4)
    place(c,torn(p,seed=11,amp=3),(480,360),tilt=-5); return c
@ending
def new_books():
    c=bg_from(S+'paper.jpg',None,dark=.25)
    oval(c,(80,50),(400,520),shape='hex',tilt=-3)
    p=card((520,300),seed=31,dark=.95); d=ImageDraw.Draw(p)
    for y in range(40,300,36): d.line([(10,y),(510,y)],fill=(150,160,170),width=1)
    d.line([(330,0),(330,300)],fill=(170,70,60),width=2); d.line([(420,0),(420,300)],fill=(170,70,60),width=1)
    hf=font('covered-by-your-grace.woff2',30)
    rows=[('F.K., the pier',' 8'),('Mrs. Coyne, rent','12'),('D.M., passage and keep','')]
    for i,(t,v) in enumerate(rows): d.text((16,48+i*36),t,font=hf,fill=(36,34,46)); d.text((360,48+i*36),v,font=hf,fill=(36,34,46))
    d.text((350,120),'12',font=hf,fill=(36,34,46)); d.line([(348,140),(392,132)],fill=(36,34,46),width=3); d.text((430,118),'20',font=hf,fill=(36,34,46))
    place(c,torn(p,seed=6,amp=4),(400,360),tilt=-4); return c
@ending
def strangers_grave():
    c=bg_from(FOG,None,dark=.9)
    oval(c,(460,40),(420,580),tilt=-4,flip=True)
    p=asset('nora/v-plain.webp',300,tone=True,dark=.9)
    p2=card((300,170),seed=41,dark=.9); d=ImageDraw.Draw(p2)
    for t,y,f in [('DEWEY MALONE',30,font('im-fell-sc.woff2',34)),('Rest in Peace',90,font('im-fell-italic.woff2',28))]:
        d.text(((300-d.textlength(t,font=f))/2,y),t,font=f,fill=(50,46,40))
    place(c,p,(60,250),tilt=-3); place(c,torn(p2,seed=3,amp=3),(150,470),tilt=5); return c
@ending
def nora_too_many_loops(): return sheet('nora','MALONE')
# ---------------- John ----------------
@ending
def cleared():
    c=bg_from(BARS,None,dark=.42,blur=2)
    face(c,'john',.7,(330,190),strip=1.3,tilt=2,bright=1.1)
    p=card((380,190),seed=21,dark=.25); d=ImageDraw.Draw(p); d.rectangle([6,6,373,183],outline=(200,196,186),width=2)
    f=font('special-elite.woff2',26)
    for t,y,ff in [('SAN FRANCISCO POLICE',24,f),('RELEASED',78,f),('NO CHARGE   6 00 A M',128,SEs)]: d.text(((380-d.textlength(t,font=ff))/2,y),t,font=ff,fill=(226,222,210))
    place(c,torn(p,seed=4,amp=2),(520,430),tilt=-4); return c
@ending
def stopped():
    c=bg_from(OFFICE,(500,0,1719,1105),dark=.4,blur=3)
    face(c,'john',.55,(260,220),strip=1.3,tilt=-2,bright=1.1)
    ck=asset('kit/clock-face.webp',300,tone=False)
    hh=Image.open(A+'kit/clock-hour.png').convert('RGBA'); mm=Image.open(A+'kit/clock-minute.png').convert('RGBA')
    for hand,ang,s in [(hh,180,1.5),(mm,0,1.4)]:
        hand=hand.resize((int(hand.width*s),int(hand.height*s))); L=Image.new('RGBA',(300,300),(0,0,0,0))
        L.alpha_composite(hand,(150-hand.width//2,150-hand.height)); ck.alpha_composite(L.rotate(-ang,center=(150,150)))
    place(c,ck,(560,300),tilt=0); return c
@ending
def the_last_note():
    c=bg_from(OFFICE,(0,300,1000,1105),dark=.45,blur=2)
    face(c,'john',1.2,(330,280),strip=1.2,tilt=1,bright=1.1)
    p=asset('john/plain.webp',300,tone=True,dark=1.1).rotate(90,expand=True); d=ImageDraw.Draw(p)
    rng=np.random.default_rng(7)
    for k in range(7):
        x=60+k*30+(36 if k>=5 else 0); d.line([(x,60+rng.integers(-4,4)),(x+rng.integers(-5,5),150)],fill=(30,30,36),width=5)
    d.line([(48,140),(200,74)],fill=(30,30,36),width=5)
    d.text((80,190),'enough',font=font('rock-salt.woff2',26),fill=(40,40,50))
    place(c,p,(520,330),tilt=-6); return c
@ending
def took_the_fall():
    c=Image.new('RGBA',(W,H),(30,29,27,255))
    ht=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ht)
    for k,lab in enumerate(['6\'0','5\'10','5\'8','5\'6','5\'4']):
        y=70+k*130; d.line([(700,y),(920,y)],fill=(150,146,136,255),width=3); d.text((800,y-34),lab,font=SE,fill=(170,166,156,255))
        for j in range(1,5): d.line([(860,y+j*26),(920,y+j*26)],fill=(110,106,98,255),width=2)
    c.alpha_composite(ht)
    face(c,'john',.85,(400,200),strip=1.25,bright=1.15)
    p=card((420,200),seed=5,dark=.25); d=ImageDraw.Draw(p); d.rectangle([6,6,413,193],outline=(200,196,186),width=2)
    f=font('special-elite.woff2',28)
    for t,y in [('SAN FRANCISCO POLICE',30),('JOHN DOE',86),('6 15 A M',138)]: d.text(((420-d.textlength(t,font=f))/2,y),t,font=f,fill=(226,222,210))
    place(c,p,(240,470),tilt=0); return c
@ending
def john_too_many_loops(): return sheet('john','DOE')
# ---------------- Pruitt ----------------
@ending
def stay_granted():
    c=bg_from(OFFICE,None,dark=.35,blur=3)
    pg=paper((600,700),seed=5,dark=.92); d=ImageDraw.Draw(pg)
    fm=font('im-fell-sc.woff2',58); fh=font('special-elite.woff2',50); ft=font('special-elite.woff2',20)
    d.text((300-d.textlength('Bay Courier',font=fm)/2,18),'Bay Courier',font=fm,fill=INK)
    d.line([(20,92),(580,92)],fill=(40,38,34),width=3); d.text((24,98),'PAGE 6',font=ft,fill=(40,38,34)); d.text((470,98),'FIVE CENTS',font=ft,fill=(40,38,34))
    d.line([(20,126),(580,126)],fill=(40,38,34)); d.text((300-d.textlength('STAY GRANTED',font=fh)/2,140),'STAY GRANTED',font=fh,fill=(24,22,20))
    st='Thirty Days for Abrams; Three-Years Pruitt Wins One'; fs=font('im-fell-italic.woff2',24); d.text((300-d.textlength(st,font=fs)/2,204),st,font=fs,fill=(40,38,34))
    rng=np.random.default_rng(2)
    for col in range(3):
        for k in range(23):
            y=250+k*19; w=int(rng.integers(120,172)) if k%7!=6 else int(rng.integers(40,100)); d.rectangle([24+col*190,y,24+col*190+w,y+7],fill=(105,98,88))
    g=gray(pg,0); pg=tone_img(halftone(g,period=4,lo=.12,hi=.86,soft=.25)).convert('RGBA')
    place(c,torn(pg,seed=8,amp=6),(320,-10),tilt=5)
    face(c,'pruitt',.6,(230,330),strip=1.22,tilt=-3,gamma=1.3,hi=.72); return c
@ending
def out_of_turn():
    c=Image.new('RGBA',(W,H),(20,19,18,255))
    g=asset('pruitt/room/fog.webp',880,tone=False).convert('RGB').resize((880,644)); gg=gray(g)*.6+.35
    glass=tone_img(halftone(gg,period=5,hi=.75,lo=.2)).convert('RGBA'); d=ImageDraw.Draw(glass)
    f=font('im-fell-sc.woff2',72); fs=font('im-fell-sc.woff2',40)
    d.text((440-d.textlength('Harold Pruitt',font=f)/2,60),'Harold Pruitt',font=f,fill=(20,18,16)); d.text((440-d.textlength('Attorney at Law',font=fs)/2,156),'Attorney at Law',font=fs,fill=(20,18,16))
    rng=np.random.default_rng(5)
    for k in range(45):   # the name half scraped off
        x=int(rng.integers(180,520)); y=int(rng.integers(70,140)); d.line([(x,y),(x+int(rng.integers(20,60)),y+int(rng.integers(-3,3)))],fill=(190,186,176),width=int(rng.integers(2,5)))
    fr=Image.new('RGBA',(920,684),(40,34,28,255)); fr.alpha_composite(glass,(20,20)); c.alpha_composite(fr,(10,10))
    face(c,'pruitt',.55,(470,400),strip=1.2,tilt=2,gamma=1.4,hi=.66); return c
@ending
def on_retainer():
    c=bg_from(OFFICE,(300,300,1400,1105),dark=.55,blur=1)
    face(c,'pruitt',.62,(300,220),strip=1.2,tilt=-2,gamma=1.4,hi=.66)
    p=asset('kit/envelope.webp',260,tone=True,dark=1.1); d=ImageDraw.Draw(p)
    d.text((40,60),'Counsellor',font=font('covered-by-your-grace.woff2',36),fill=(30,30,40))
    place(c,p,(620,120),tilt=-10)
    q=card((300,150),seed=29); d=ImageDraw.Draw(q); typed(d,['RECEIVED','RETAINER  $500','IN FULL'],gap=36)
    place(c,torn(q,seed=12),(560,500),tilt=6); return c
@ending
def the_friends_name():
    c=bg_from(A+'pruitt/room/fog.webp',None,dark=1.0,blur=2)
    face(c,'pruitt',.6,(300,230),strip=1.22,tilt=1,gamma=1.4,hi=.7)
    p=asset('pruitt/original.webp',360,tone=True,dark=1.2); d=ImageDraw.Draw(p)
    typed(d,['Q.  And the friend?','A.  He paid the fee.','Q.  His name?','A.  W.'],x=30,y=60,gap=46)
    x=30+d.textlength('A.  W.',font=SE)+8; d.rectangle([x,200,x+170,226],fill=(20,18,16))
    place(c,torn(p,seed=21,amp=4),(560,150),tilt=-6); return c
@ending
def pruitt_too_many_loops(): return sheet('pruitt','PRUITT')
if __name__=='__main__':
    ids=sys.argv[1:] or list(E)
    for i in ids: finish(E[i]()).save(OUT+i+'.png'); print(i)
