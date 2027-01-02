# App icons from picture I (sunset lake, queen below). First: python make_paper.py 2 I ; PAD=.84 python make_paper.py 2 I ; PAD=.66 python make_paper.py 2 I
import os,sys
from PIL import Image,ImageDraw,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1]
A=lambda t='':Image.open(f'{H}/blotter/paper2/I-lake-queen{t}.png').convert('RGB')
def fit(im,n):
    im=im.resize((n,n),Image.LANCZOS);return im.filter(ImageFilter.UnsharpMask(.6,45,0)) if n<200 else im
def rnd(im):
    n=im.width;m=Image.new('L',(n*8,n*8));ImageDraw.Draw(m).rounded_rectangle((0,0,n*8-1,n*8-1),n*8*.2,fill=255)
    im=im.convert('RGBA');im.putalpha(m.resize((n,n),Image.LANCZOS));return im
def save(im,f):im.save(f'{out}/{f}',optimize=True)
for n in(192,512):save(rnd(fit(A(),n)),f'icon-{n}-lake.png');save(fit(A('-pad84'),n),f'icon-maskable-{n}-lake.png')
save(rnd(fit(A(),32)),'favicon-32-lake.png');save(fit(A(),180),'apple-touch-icon-lake.png')
if len(sys.argv)>2:  # Android package: res folder
    R=sys.argv[2];fit(A('-pad66'),432).save(R+'/drawable-nodpi/icon.png',optimize=True);rnd(fit(A(),192)).save(R+'/mipmap-xxxhdpi/ic_launcher.png',optimize=True)
