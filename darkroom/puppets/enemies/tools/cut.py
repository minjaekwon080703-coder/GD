import sys
from PIL import Image
from rembg import remove, new_session
s=new_session('isnet-general-use')
for f in sys.argv[1:]:
    im=Image.open(f'/tmp/kit/sources/dl2/{f}.jpg').convert('RGB')
    if max(im.size)>3000:
        k=3000/max(im.size); im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    o=remove(im,session=s); o.save(f'/tmp/kit/sources/cutouts/{f}.png'); print(f,o.size,o.getbbox())
