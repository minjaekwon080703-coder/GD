import sys; sys.path.insert(0,'scripts'); sys.argv=['x']
import rig as R
R.ORDER=[n for n in R.ORDER if n not in ('shirt','hat')]
R.ORDER.insert(R.ORDER.index('head')+1,'scarf'); R.PIECE_GROUP['scarf']='head'
import preview as P
from PIL import Image
P.imgs['scarf']=Image.open('out/scarf.webp').convert('RGBA')
import json; P.meta.update(json.load(open('out/pieces.json')))
for k in list(P.imgs):
    P.imgs[k]=Image.open(f'out/{k}.webp').convert('RGBA')
poses=[(R.STAND,(0,0),("pointF","jabF")),(R.JAB,(20,0),("pointF","fistF")),(R.LEAN,(10,0),("fistF","jabF")),(R.HIT,(-30,0),("pointF","jabF")),(R.KEEP,(0,0),("pointF","jabF")),(R.LEANON,(10,0),("pointF","jabF"))]
sheet=Image.new('RGBA',(R.W*len(poses),R.H),(28,28,28,255))
for k,(p,t,hd) in enumerate(poses): sheet.paste(P.render(p,t,hd),(k*R.W,0))
sheet.convert('RGB').resize((R.W*len(poses)//2,R.H//2)).save('previews/poses.jpg',quality=86)
P.render(R.STAND).convert('RGB').save('previews/stand.jpg',quality=90)
