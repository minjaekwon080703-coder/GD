import sys; sys.path.insert(0,'scripts'); sys.argv=['x']
import rig as R
import preview as P
from PIL import Image
poses=[(R.STAND,(0,0),("pointF","jabF")),(R.JAB,(20,0),("pointF","fistF")),(R.LEAN,(10,0),("fistF","jabF")),(R.HIT,(-30,0),("pointF","jabF"))]
sheet=Image.new('RGBA',(R.W*len(poses),R.H),(28,28,28,255))
for k,(p,t,hd) in enumerate(poses): sheet.paste(P.render(p,t,hd),(k*R.W,0))
sheet.convert('RGB').save(sys.argv[0] if False else 'previews/poses_j.png')
