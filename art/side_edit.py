# A side picture redrawn with the weapon in the hand (his note, 2026-12-09: "troll wrong weapon from entrance to idle").
#   python3 side_edit.py <id> <seed> "<what to change>"   -> raw/<id>/side_e<seed>.png   (1 generation; copy the one you keep over side.png)
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import call,wait,imgs,dec,enc,RAW
from PIL import Image
i,seed,desc=sys.argv[1],int(sys.argv[2]),sys.argv[3]
src=sys.argv[4] if len(sys.argv)>4 else 'side.png'
im=Image.open(os.path.join(RAW,i,src)).convert('RGBA');c=Image.new('RGBA',(64,64));c.alpha_composite(im,((64-im.width)//2,64-im.height))
r=wait(call('POST','/edit-image-pixen',dict(image=enc(c),description=desc,width=64,height=64,seed=seed,no_background=True)))
dec(imgs(r.get('last_response',r),[])[0]).save(os.path.join(RAW,i,'side_e%d.png'%seed));print(i,seed,'ok',flush=True)
