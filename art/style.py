# Candidates for a new picture in Pip's style (PixelLab generate-with-style-v2; Pip, Odile and Bram are the style pictures).
#   python3 art/style.py <name> <canvas 51-64> <seed> "<description>" [style ids] [view]   -> art/raw/style/<name>_<i>.png (16 to choose from) and <name>.png (contact sheet)
# One call costs 10 to 12 generations. Pick one, crop it, save it as art/raw/<id>/base.png, then: make.py anim <id>, make.py build <id>, install.py.
import sys,os,json
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import call,wait,imgs,dec,enc,bal
from PIL import Image
name,size,seed,desc=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
A=HERE+'/';OUT=A+'raw/style/'
def pad(p):
    im=Image.open(p).convert('RGBA');o=Image.new('RGBA',(size,size),(0,0,0,0));o.paste(im,((size-im.width)//2,size-im.height-2 if im.height<size-2 else 0));return o
# optional 5th argument: other style pictures, e.g. wolf,imp,pip (ids with a raw/<id>/base.png; pip is pip-base.png); 6th: the view, in place of "front view facing the viewer"
REF=sys.argv[5].split(',') if len(sys.argv)>5 else ['pip','odile','bram'];VIEW=sys.argv[6] if len(sys.argv)>6 else 'front view facing the viewer'
refs=[pad(A+'pip-base.png' if k=='pip' else A+'raw/%s/base.png'%k) for k in REF]
b0=bal()
body={'style_images':[{'image':enc(r),'width':size,'height':size} for r in refs],'description':desc,
  'style_description':'chunky low detail pixel art game sprite, single black outline, few flat colours with one shadow tone, soft warm muted palette, friendly storybook look, '+VIEW,'seed':seed,'no_background':True}
r=wait(call('POST','/generate-with-style-v2',body));bs=list(dict.fromkeys(imgs(r.get('last_response',r),[])));out=[dec(b) for b in bs]
os.makedirs(OUT,exist_ok=True)
for i,im in enumerate(out):im.save(OUT+'%s_%d.png'%(name,i))
n=len(out);cols=4 if n<=16 else 6;k=4;W=out[0].width
sh=Image.new('RGB',(cols*(W*k+8),((n+cols-1)//cols)*(W*k+8)),(40,38,48))
for i,im in enumerate(out):
    b=im.resize((W*k,W*k),Image.NEAREST);sh.paste(b,((i%cols)*(W*k+8)+4,(i//cols)*(W*k+8)+4),b)
sh.save(OUT+'%s.png'%name);print(name,n,'images',out[0].size,'cost',round(b0-bal(),2),'left',round(bal(),1))
