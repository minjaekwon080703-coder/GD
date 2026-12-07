import sys, numpy as np
sys.path.insert(0,'/home/claude/gd/darkroom/tools/screens')
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import importlib.util
spec=importlib.util.spec_from_file_location('pb','/home/claude/gd/darkroom/tools/screens/print_backdrops.py')
src=open('/home/claude/gd/darkroom/tools/screens/print_backdrops.py').read()
cut=src.find('\nfor ') if '\nfor ' in src else len(src)
g={}; exec(src[:src.find('def strip')], g)
im=Image.open('/home/claude/gd/darkroom/puppets/opponents/src/m_phone.png').convert('RGBA').crop((900,300,1450,1000))
poly=[(58,70),(150,72),(185,118),(205,170),(250,255),(330,268),(440,330),(522,430),(520,585),(420,545),(300,420),(215,320),(150,300),(128,345),(30,348),(22,300),(48,245),(62,190),(70,130)]
m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon(poly,fill=255)
m=Image.composite(m, Image.new('L',im.size,0), im.getchannel('A'))
# cord: keep the cord strand below the mouthpiece
cord=Image.new('L',im.size,0); d=ImageDraw.Draw(cord)
d.line([(70,345),(95,400),(150,470),(210,540),(280,600),(345,640)],fill=255,width=12)
cord=Image.composite(cord, Image.new('L',im.size,0), im.getchannel('A'))
m=Image.fromarray(np.maximum(np.asarray(m),np.asarray(cord)))
p=g['printed'](im.convert('RGB'), 0.18, 0.93, 'dots', c=5.0, paper=150.0)
# posterize lightly: darken so it reads as a dark figure piece
a=np.asarray(p).astype(np.float32); a=np.where(a<70,22,a)
p=Image.fromarray(a.astype(np.uint8))
# light-grey torn border around the hand/receiver silhouette
mb=m.filter(ImageFilter.MaxFilter(13))
tm=g['torn_mask'](im.width,im.height,5,amp=6,step=5)
rim=Image.new('L',im.size,176)
out=Image.new('RGBA',im.size,(0,0,0,0))
mb=m.filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(2.2))
nz=np.asarray(Image.effect_noise(im.size,70).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32)
mb=Image.fromarray(((np.asarray(mb).astype(np.float32)+ (nz-128)*0.9)>128).astype(np.uint8)*255)
mb=Image.fromarray(np.maximum(np.asarray(mb),np.asarray(m)))
out.paste(Image.merge('RGBA',(rim,rim,rim,mb)),(0,0))
pc=p.convert('RGBA'); pc.putalpha(m)
out.alpha_composite(pc)
out=out.rotate(-12,expand=True,resample=Image.BICUBIC)
out=out.crop(out.getbbox())
out.save('receiver.webp',quality=90); out.save('receiver.png')
bg=Image.new('RGBA',out.size,(14,14,14,255)); bg.alpha_composite(out); bg.convert('RGB').save('/tmp/rec_prev.png')
print(out.size)
