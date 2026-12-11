import sys; sys.path.insert(0,'/tmp/tools')
from endings import *
def scene(name,box=None,dark=.85,gamma=1.15,period=6,blur=0):
    return bg_from(S+f's-{name}.jpg',box,dark=dark,gamma=gamma,period=period,blur=blur)
def snap(c,h,pos,w=210,tilt=-6,red=False):
    """a small snapshot of the hero, clipped on: photo crop around the face, halftone, eye strip, white border"""
    im=Image.open(S+f'{h}.jpg').convert('RGB'); x,y,hw,hh=EYE[h]; r=int(hw*2.0)
    cr=im.crop((x-r,y-int(r*.75),x+r,y+int(r*1.05))); hgt=int(w*cr.height/cr.width); cr=cr.resize((w,hgt),Image.LANCZOS)
    g=gray(cr,.5)*(1.7 if h=='nora' else 1.0); t=tone_img(halftone(g,period=4,gamma=1.2,hi=.8)).convert('RGBA')
    sx=w/(2*r); ex,ey=int(r*sx),int(int(r*.75)*sx); bw,bh=int(hw*sx*1.05),max(8,int(hh*sx*1.2))
    e=cr.crop((ex-bw,ey-bh,ex+bw,ey+bh)); ge=gray(e,2)*(1.6 if h=='nora' else 1)
    et=tone_img(np.clip(ge,0,1)).convert('RGBA')
    if red: et=Image.blend(et,Image.new('RGBA',et.size,(150,40,36,255)),.22)
    fr=Image.new('RGBA',(et.width+6,et.height+6),(232,226,212,255)); fr.paste(et,(3,3)); t.alpha_composite(fr,(ex-bw-3,ey-bh-3))
    card=Image.new('RGBA',(w+20,hgt+20),(226,220,204,255)); card.paste(t,(10,10))
    place(c,card,pos,tilt=tilt)
# ---------------- Ray ----------------
@ending
def two_names():
    c=scene('sink',dark=.9)
    p=card((400,250),seed=3); d=ImageDraw.Draw(p)
    d.text((22,18),'CARBON  -  DO NOT FILE',font=SEs,fill=(120,40,36)); d.line([(20,46),(380,46)],fill=(60,55,50))
    d.text((22,58),'DESK LOG   3:15 A.M.',font=SE,fill=INK)
    d.text((22,104),'DICTATED',font=SEs,fill=(90,84,76)); d.text((140,100),'M. SHAW, LT.',font=SE,fill=INK)
    d.text((22,142),'TYPED',font=SEs,fill=(90,84,76)); d.text((140,138),'R. DOYLE',font=SE,fill=INK)
    d.line([(20,176),(380,176)],fill=(60,55,50)); d.text((22,190),'BOTH COPIES TO THE D.A.',font=SEs,fill=(70,64,58))
    place(c,torn(p,seed=5),(480,330),tilt=8); return c
@ending
def fathers_name():
    c=scene('house',(0,250,1125,1100),dark=.8)
    p=card((330,210),seed=7,dark=.95); d=ImageDraw.Draw(p); d.rectangle([8,8,321,201],outline=(40,36,32),width=3)
    for t,y,f in [('FOR SALE',26,font('special-elite.woff2',50)),('HOUSE AND CONTENTS',100,SE),('INQUIRE WITHIN',140,SEs)]:
        d.text(((330-d.textlength(t,font=f))/2,y),t,font=f,fill=INK)
    place(c,torn(p,seed=2,amp=3),(560,380),tilt=-5); return c
@ending
def like_father():
    c=bg_from(OFFICE,(380,250,1350,980),dark=.75)
    p=card((420,240),seed=13); d=ImageDraw.Draw(p)
    d.text((22,18),'REPORT  -  CARBON',font=SEs,fill=(90,84,76)); d.line([(20,46),(400,46)],fill=(60,55,50))
    d.text((22,62),'TIME OF CALL',font=SEs,fill=(90,84,76)); d.text((190,58),'2:20 A.M.',font=SE,fill=INK)
    w=d.textlength('2:20 A.M.',font=SE); d.line([(186,72),(194+w,70)],fill=(170,40,34),width=3)
    d.text((200,96),'3:15',font=HW,fill=(170,40,34))
    d.text((22,150),'SIGNED',font=SEs,fill=(90,84,76)); d.text((140,146),'R. DOYLE, INSP.',font=SE,fill=INK)
    place(c,torn(p,seed=9),(470,410),tilt=-5)
    snap(c,'ray',(40,60),w=200,tilt=-7,red=True); return c
@ending
def wrong_man():
    c=scene('frame',dark=.8)
    cp=asset('ray/room/classphoto.webp',430,tone=True,dark=1.0)
    c.alpha_composite(cp.rotate(2,expand=True,resample=Image.BICUBIC),(250,190))
    p=card((400,250),seed=17); d=ImageDraw.Draw(p)
    d.text((22,18),'ARREST REPORT',font=SE,fill=INK); d.line([(20,52),(380,52)],fill=(60,55,50))
    d.text((22,68),'PRISONER',font=SEs,fill=(90,84,76)); d.text((170,64),'KESSLER, W.',font=SE,fill=INK)
    d.text((22,108),'CHARGE',font=SEs,fill=(90,84,76)); d.text((170,104),'MURDER',font=SE,fill=INK)
    d.text((22,148),'OFFICER',font=SEs,fill=(90,84,76)); d.text((170,144),'DOYLE, R.',font=SE,fill=INK)
    d.text((22,196),'4:50 A.M.',font=SEs,fill=(70,64,58))
    place(c,torn(p,seed=1),(30,420),tilt=4); return c
# ---------------- Nora ----------------
@ending
def he_walks_in():
    c=scene('door',(0,120,1335,1123),dark=.8)
    p=asset('nora/frame.webp',300,tone=True); d=ImageDraw.Draw(p)
    f=font('im-fell-sc.woff2',30); fi=font('im-fell-italic.woff2',26)
    for t,y,ff in [('In Loving',150,fi),('Memory of',188,fi),('Dewey Malone',260,f),('Pray for him',340,fi)]:
        d.text(((300-d.textlength(t,font=ff))/2,y),t,font=ff,fill=(60,52,44))
    m=Image.new('L',p.size,0); dd=ImageDraw.Draw(m); rng=np.random.default_rng(4)
    pts=[(0,0),(170,0)]+[(int(150+rng.integers(-14,14)),y) for y in range(20,p.height,24)]+[(150,p.height),(0,p.height)]
    dd.polygon(pts,fill=255); p.putalpha(ImageChops.multiply(p.getchannel('A'),m))
    place(c,p.crop(p.getbbox()),(120,170),tilt=-9)
    q=p.copy(); m2=ImageOps.invert(m); q.putalpha(ImageChops.multiply(asset('nora/frame.webp',300,tone=True).getchannel('A'),m2))
    place(c,q.crop(q.getbbox()),(660,250),tilt=12); return c
@ending
def called_in():
    c=scene('letters',dark=.6)
    p=asset('john/room/envelope.webp',440,tone=True,dark=1.4); d=ImageDraw.Draw(p)
    d.text((170,40),'Dewey Malone',font=HW,fill=(30,30,40)); d.text((170,80),'General Delivery',font=font('covered-by-your-grace.woff2',26),fill=(30,30,40))
    st=Image.new('RGBA',(260,80),(0,0,0,0)); ds=ImageDraw.Draw(st); ds.rectangle([3,3,256,76],outline=(150,40,36,230),width=4)
    ff=font('special-elite.woff2',22); ds.text((18,10),'RETURN TO SENDER',font=ff,fill=(150,40,36,230)); ds.text((44,42),'UNOPENED',font=ff,fill=(150,40,36,230))
    p.alpha_composite(st.resize((200,62)).rotate(8,expand=True,resample=Image.BICUBIC),(200,130))
    place(c,p,(420,380),tilt=-7); return c
@ending
def new_books():
    c=scene('ledger',dark=.7)
    p=card((560,300),seed=31,dark=.95); d=ImageDraw.Draw(p)
    for y in range(40,300,36): d.line([(10,y),(550,y)],fill=(150,160,170),width=1)
    d.line([(360,0),(360,300)],fill=(170,70,60),width=2); d.line([(450,0),(450,300)],fill=(170,70,60),width=1)
    hf=font('covered-by-your-grace.woff2',30)
    rows=[('F.K., the pier',' 8'),('Mrs. Coyne, rent','12'),('D.M., passage and keep','')]
    for i,(t,v) in enumerate(rows): d.text((16,48+i*36),t,font=hf,fill=(36,34,46)); d.text((390,48+i*36),v,font=hf,fill=(36,34,46))
    d.text((380,120),'12',font=hf,fill=(36,34,46)); d.line([(378,140),(422,132)],fill=(36,34,46),width=3); d.text((462,118),'20',font=hf,fill=(36,34,46))
    place(c,torn(p,seed=6,amp=4),(190,200),tilt=-3); return c
@ending
def strangers_grave():
    c=scene('grave',(500,0,1688,1125),dark=.85)
    p2=card((320,170),seed=41,dark=.9); d=ImageDraw.Draw(p2)
    for t,y,f in [('DEWEY MALONE',30,font('im-fell-sc.woff2',34)),('Rest in Peace',90,font('im-fell-italic.woff2',28))]:
        d.text(((320-d.textlength(t,font=f))/2,y),t,font=f,fill=(50,46,40))
    place(c,torn(p2,seed=3,amp=3),(80,420),tilt=-4); return c
# ---------------- John ----------------
@ending
def cleared():
    c=scene('park',dark=1.0,gamma=1.0)
    p=card((380,190),seed=21,dark=.25); d=ImageDraw.Draw(p); d.rectangle([6,6,373,183],outline=(200,196,186),width=2)
    f=font('special-elite.woff2',26)
    for t,y,ff in [('SAN FRANCISCO POLICE',24,f),('RELEASED',78,f),('NO CHARGE   6 00 A M',128,SEs)]: d.text(((380-d.textlength(t,font=ff))/2,y),t,font=ff,fill=(226,222,210))
    place(c,torn(p,seed=4,amp=2),(540,460),tilt=-4); return c
@ending
def stopped():
    c=scene('clock',(500,0,1300,600),dark=.9)
    ck=asset('kit/clock-face.webp',240,tone=False)
    hh=Image.open(A+'kit/clock-hour.png').convert('RGBA'); mm=Image.open(A+'kit/clock-minute.png').convert('RGBA')
    for hand,ang,s in [(hh,180,1.2),(mm,0,1.15)]:
        hand=hand.resize((int(hand.width*s),int(hand.height*s))); L=Image.new('RGBA',(240,240),(0,0,0,0))
        L.alpha_composite(hand,(120-hand.width//2,120-hand.height)); ck.alpha_composite(L.rotate(-ang,center=(120,120)))
    place(c,ck,(640,420),tilt=0); return c
# ---------------- Pruitt ----------------
@ending
def stay_granted():
    c=bg_from(OFFICE,None,dark=.35,blur=3)
    pg=paper((760,640),seed=5,dark=.92); d=ImageDraw.Draw(pg)
    fm=font('im-fell-sc.woff2',62); fh=font('special-elite.woff2',54); ft=font('special-elite.woff2',20)
    d.text((380-d.textlength('Bay Courier',font=fm)/2,16),'Bay Courier',font=fm,fill=INK)
    d.line([(20,94),(740,94)],fill=(40,38,34),width=3); d.text((24,100),'PAGE 6',font=ft,fill=(40,38,34)); d.text((620,100),'FIVE CENTS',font=ft,fill=(40,38,34))
    d.line([(20,128),(740,128)],fill=(40,38,34)); d.text((380-d.textlength('STAY GRANTED',font=fh)/2,140),'STAY GRANTED',font=fh,fill=(24,22,20))
    st='Thirty Days for Abrams; Three-Years Pruitt Wins One'; fs=font('im-fell-italic.woff2',26); d.text((380-d.textlength(st,font=fs)/2,208),st,font=fs,fill=(40,38,34))
    rng=np.random.default_rng(2)
    for col in range(3):
        x0=24+col*245
        for k in range(19):
            y=258+k*19
            if col==0 and k<11: continue
            w=int(rng.integers(150,222)) if k%7!=6 else int(rng.integers(50,120)); d.rectangle([x0,y,x0+w,y+7],fill=(105,98,88))
    # the photo in the article: Pruitt on the court steps
    im=Image.open(S+'pruitt.jpg').convert('RGB'); x,y=626,300; ph=im.crop((x-330,y-260,x+330,y+260)).resize((220,174),Image.LANCZOS)
    pg.paste(ph,(24,256)); d.text((24,436),'Counsel for the defence',font=font('im-fell-italic.woff2',18),fill=(40,38,34))
    g=gray(pg,0); pg=tone_img(halftone(g,period=4,lo=.12,hi=.86,soft=.25)).convert('RGBA')
    place(c,torn(pg,seed=8,amp=6),(90,30),tilt=3); return c
@ending
def out_of_turn():
    c=Image.new('RGBA',(W,H),(20,19,18,255))
    g=asset('pruitt/room/fog.webp',880,tone=False).convert('RGB').resize((880,644)); gg=gray(g)*.6+.35
    sil=Image.open(A+'kit/silhouette.webp').convert('RGBA'); sil=sil.resize((int(sil.width*520/sil.height),520))
    sa=np.asarray(sil.getchannel('A')).astype(np.float32)/255; sx=440-sil.width//2
    gg[124:644,sx:sx+sil.width]=gg[124:644,sx:sx+sil.width]*(1-.55*sa)
    glass=tone_img(halftone(gg,period=5,hi=.75,lo=.2)).convert('RGBA'); d=ImageDraw.Draw(glass)
    f=font('im-fell-sc.woff2',72); fs=font('im-fell-sc.woff2',40)
    d.text((440-d.textlength('Harold Pruitt',font=f)/2,60),'Harold Pruitt',font=f,fill=(20,18,16)); d.text((440-d.textlength('Attorney at Law',font=fs)/2,156),'Attorney at Law',font=fs,fill=(20,18,16))
    rng=np.random.default_rng(5)
    for k in range(45):
        x=int(rng.integers(180,520)); y=int(rng.integers(70,140)); d.line([(x,y),(x+int(rng.integers(20,60)),y+int(rng.integers(-3,3)))],fill=(190,186,176),width=int(rng.integers(2,5)))
    fr=Image.new('RGBA',(920,684),(40,34,28,255)); fr.alpha_composite(glass,(20,20)); c.alpha_composite(fr,(10,10)); return c
@ending
def on_retainer():
    c=scene('money',(250,150,1400,1050),dark=.75)
    q=card((300,150),seed=29); d=ImageDraw.Draw(q); typed(d,['RECEIVED','RETAINER  $500','IN FULL'],gap=36)
    place(c,torn(q,seed=12),(80,120),tilt=-6)
    p=card((260,90),seed=30,dark=.95); d=ImageDraw.Draw(p); d.text((26,18),'Counsellor',font=font('covered-by-your-grace.woff2',44),fill=(30,30,40))
    place(c,torn(p,seed=13,amp=3),(560,520),tilt=5); return c
if __name__=='__main__':
    ids=sys.argv[1:] or list(E)
    for i in ids: finish(E[i]()).save(OUT+i+'.png'); print(i)
