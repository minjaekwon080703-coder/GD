import numpy as np
from PIL import Image,ImageDraw,ImageFilter
S='/tmp/ph/src/'; D='/home/user/GD/darkroom/puppets/opponents/src/'
def dark(im,ells,k=.12,blur=14):
    m=Image.new('L',im.size,0); d=ImageDraw.Draw(m)
    for x0,y0,x1,y1 in ells: d.ellipse([x0,y0,x1,y1],fill=255)
    m=np.asarray(m.filter(ImageFilter.GaussianBlur(blur)),np.float32)[...,None]/255
    a=np.asarray(im.convert('RGBA'),np.float32).copy(); a[...,:3]*=1-m*(1-k); return Image.fromarray(a.astype(np.uint8),'RGBA')
def lift(im,g):
    a=np.asarray(im.convert('RGBA'),np.float32).copy(); a[...,:3]=255*(a[...,:3]/255)**g; return Image.fromarray(a.astype(np.uint8),'RGBA')
o=lambda n:Image.open(S+n+'.png').convert('RGBA')
P=lambda n:Image.open(D+n+'.png').convert('RGBA')
save=lambda im,n:(im.save(D+n+'.png'))
save(dark(o('n_tophat'),[(400,520,790,640)]),'n_tophat')
for n in ['n_butler','n_noir','n_sold_l','n_sold_r','n_tweedcap','n_pastor']: save(o(n),n)
save(dark(o('n_sold_c'),[(208,140,345,205)],blur=7),'n_sold_c')
save(dark(o('n_carte'),[(490,325,605,378)],blur=7),'n_carte')
save(dark(o('n_cityboy'),[(525,320,735,400)],blur=9),'n_cityboy')
save(dark(o('n_leaner'),[(500,365,625,405)],blur=6),'n_leaner')
save(dark(o('n_blackhat'),[(780,195,990,250)],blur=9),'n_blackhat')
save(dark(lift(o('n_miner'),.55),[(570,415,1080,600)],k=.05),'n_miner')
save(dark(o('n_beard'),[(490,250,800,380)],k=.1),'n_beard')
save(dark(P('x_blacksuit'),[(188,92,300,122)],blur=5),'n_blacksuit')
# hands on what they carry
cb=o('n_cityboy'); mk=Image.new('L',cb.size,0); ImageDraw.Draw(mk).polygon([(420,1130),(500,1130),(530,1240),(512,1330),(450,1310),(412,1200)],fill=255)
h=cb.copy(); h.putalpha(Image.composite(cb.split()[3],Image.new('L',cb.size,0),mk)); h=h.crop(h.getbbox())
def hold(im,at,w,rot=0):
    c=h.resize((w,int(h.height*w/h.width)),Image.LANCZOS).rotate(rot,expand=True,resample=Image.BICUBIC); im=im.copy(); im.alpha_composite(c,(max(0,at[0]-c.width//2),max(0,at[1]))); return im
cs=Image.new('RGBA',(1444,1516),(0,0,0,0)); cs.paste(o('n_case'),(0,200)); save(hold(cs,(690,0),330),'n_case')
save(hold(o('n_lantern'),(712,500),200),'n_lantern')
save(hold(o('n_stick'),(560,440),330,60),'n_stick')
save(o('n_dog'),'n_dog')
