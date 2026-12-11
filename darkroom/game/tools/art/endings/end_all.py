import sys, os; sys.path.insert(0,'/tmp/tools')
from endcol import *
A='/home/user/gd/darkroom/art/game/'; OUT='/tmp/endsrc/out/'; os.makedirs(OUT,exist_ok=True)
# eye centre, strip half-width/half-height in the original photo
EYE={'ray':(634,287,103,28),'john':(404,212,100,29),'pruitt':(626,232,144,39),'nora':(480,701,80,24)}
SE=font('special-elite.woff2',24); SEs=font('special-elite.woff2',18); HW=font('covered-by-your-grace.woff2',34)
INK=(30,28,26)
def face(c,h,sc,at,strip=1.2,tilt=0,red=False,gamma=1.4,hi=.70,bright=1.0):
    fig,a,src=figure(f'{h}-cut.png',sc,gamma=gamma,hi=hi,bright=bright)
    x,y,hw,hh=EYE[h]; ex,ey=int(x*sc),int(y*sc); pos=(at[0]-ex,at[1]-ey)
    rim(c,a,pos); c.alpha_composite(fig,pos)
    bw,bh=int(hw*sc),int(hh*sc)
    eyestrip(c,src,(ex-bw,ey-bh,ex+bw,ey+bh),(at[0]-int(bw*strip)-6,at[1]-int(bh*strip)-6),strip,tilt=tilt,red=red)
def oval(c,pos,size,crop_c=(470,640),crop_w=760,strip=1.2,tilt=3,red=False,shape='oval',flip=False):
    im=Image.open(S+'nora.jpg').convert('RGB'); cx,cy=crop_c; ow,oh=size
    k=ow/crop_w*1.08; cw,ch=int(ow/k),int(oh/k)
    crop=im.crop((cx-int(cw*.57),cy-int(ch*.53),cx-int(cw*.57)+cw,cy-int(ch*.53)+ch)).resize((ow,oh),Image.LANCZOS)
    if flip: crop=ImageOps.mirror(crop)
    g=gray(crop,.5); pic=tone_img(halftone(g*1.7,gamma=.95,hi=.78,period=5)).convert('RGBA')
    m=Image.new('L',(ow,oh),0); d=ImageDraw.Draw(m)
    if shape=='oval': d.ellipse([0,0,ow-1,oh-1],fill=255)
    elif shape=='hex': d.polygon([(ow*.25,0),(ow*.75,0),(ow,oh*.5),(ow*.75,oh-1),(ow*.25,oh-1),(0,oh*.5)],fill=255)
    else: d.rectangle([0,0,ow-1,oh-1],fill=255)
    pic.putalpha(m); rim(c,m,pos,w=6); c.alpha_composite(pic,pos)
    sx=ow/cw; ex=int((480-(cx-int(cw*.57)))*sx); ey=int((701-(cy-int(ch*.53)))*sx)
    bw,bh=int(80*sx),int(24*sx); src=crop.convert('RGBA')
    if flip: ex=ow-ex; box=(ex-bw+30,ey-bh,ex+bw+10,ey+bh)
    else: box=(ex-bw-10,ey-bh,ex+bw-30,ey+bh)
    eyestrip(c,src,box,(pos[0]+box[0]-6,pos[1]+ey-bh-8),strip,tilt=tilt,red=red)
def asset(p,w,tone=True,dark=1.0):
    im=Image.open(A+p).convert('RGBA'); im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS)
    if tone:
        a=im.getchannel('A'); g=gray(im,0)*dark; im=tone_img(np.clip(g*.55+.35,0,1)).convert('RGBA'); im.putalpha(a)
    return im
def card(size,seed=1,dark=.92): return paper(size,seed=seed,dark=dark)
def typed(d,lines,x=22,y=20,f=SE,gap=38,fill=INK):
    for t in lines:
        if t: d.text((x,y),t,font=f,fill=fill)
        y+=gap
def redx(c,box,w=9):
    l=Image.new('RGBA',c.size,(0,0,0,0)); d=ImageDraw.Draw(l)
    x0,y0,x1,y1=box; d.line([(x0,y0),(x1,y1)],fill=(178,44,38,220),width=w); d.line([(x1,y0),(x0,y1)],fill=(178,44,38,220),width=w)
    c.alpha_composite(l)
def sheet(h,label):
    c=Image.new('RGBA',(W,H),(14,13,12,255))
    film=Image.new('RGBA',(880,650),(22,21,20,255)); d=ImageDraw.Draw(film)
    im=Image.open(S+f'{h}.jpg').convert('RGB'); x,y,hw,hh=EYE[h]; r=int(hw*2.3)
    crop=im.crop((x-r,y-int(r*.8),x+r,y+int(r*1.3)))
    FW,FH=270,270
    for i in range(6):
        col,row=i%3,i//3; fx,fy=22+col*286,32+row*290
        fr=crop.resize((FW,int(crop.height*FW/crop.width)),Image.LANCZOS).crop((0,0,FW,FH)); g=gray(fr,.5)
        if h=='nora': g=g*1.7
        t=tone_img(halftone(g,period=4,gamma=1.2,hi=.8)).convert('RGBA')
        film.alpha_composite(t,(fx,fy))
        # strip across the eyes in each frame
        sx=FW/crop.width; ex=int((x-(x-r))*sx); ey=int((y-(y-int(r*.8)))*sx)
        bw,bh=int(hw*sx*1.1),max(10,int(hh*sx*1.3))
        e=fr.crop((ex-bw,ey-bh,ex+bw,ey+bh)); ge=gray(e,2)*(1.6 if h=='nora' else 1); e=tone_img(np.clip(ge,0,1)).convert('RGBA')
        fr2=Image.new('RGBA',(e.width+6,e.height+6),(232,226,212,255)); fr2.paste(e,(3,3)); film.alpha_composite(fr2,(fx+ex-bw-3,fy+ey-bh-3))
        if i==5: redx(film,(fx+30,fy+24,fx+FW-30,fy+FH-24),w=10)
    for k in range(0,880,28): d.rectangle([k+8,4,k+20,16],fill=(8,8,8)); d.rectangle([k+8,634,k+20,646],fill=(8,8,8))
    d.text((24,610),f'KODAK SAFETY FILM   {label}',font=font('special-elite.woff2',16),fill=(190,180,150))
    c.alpha_composite(film,(30,30)); return c
