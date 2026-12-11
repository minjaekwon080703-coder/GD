from PIL import Image, ImageEnhance
C='/tmp/kit/sources/cutouts/'
pants=Image.open(C+'336101528.png').convert('RGBA')
r,g,b,a=pants.split()
rgb=ImageEnhance.Brightness(Image.merge('RGB',(r,g,b))).enhance(0.3)
rgb=ImageEnhance.Contrast(rgb).enhance(1.3)
pants=Image.merge('RGBA',(*rgb.split(),a))
boots=Image.open(C+'314905250.png').convert('RGBA')
canvas=Image.new('RGBA',(2400,3400),(0,0,0,0))
def paste_boot(poly, box, shaft_x, shaft_top, hem_cx, hem_y, scale, flip=False):
    from PIL import ImageDraw, ImageChops
    m=Image.new('L',boots.size,0); ImageDraw.Draw(m).polygon(poly,fill=255)
    src=boots.copy(); src.putalpha(ImageChops.multiply(boots.getchannel('A'),m))
    bt=src.crop(box)
    if flip: bt=bt.transpose(Image.FLIP_LEFT_RIGHT); shaft_x=box[2]-box[0]-(shaft_x-box[0])+box[0]
    bt=bt.resize((round(bt.width*scale),round(bt.height*scale)),Image.LANCZOS)
    ox=round(hem_cx-(shaft_x-box[0])*scale); oy=round(hem_y-140-(shaft_top-box[1])*scale)
    canvas.alpha_composite(bt,(ox,oy)); print('boot',ox,oy,bt.size)
# right boot (big, front) for leg A, left boot for leg B
paste_boot([(1330,1480),(1820,1480),(1820,2460),(700,2460),(700,2180),(1100,1990),(1330,1700)],(700,1480,1820,2460),1560,1500,1040,2440,0.62)
paste_boot([(660,1400),(1120,1400),(1120,1960),(1000,2010),(800,2220),(40,2270),(40,1900),(640,1820)],(40,1400,1120,2270),860,1420,1760,2380,0.62)
canvas.alpha_composite(pants,(0,0))
canvas.save(C+'muscle_legs.png')
