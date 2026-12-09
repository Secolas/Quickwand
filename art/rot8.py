# All 8 directions of a picture (his request, 2026-12-09: "generate 8 style direction for dragon and wolf").
#   python3 rot8.py <id> <picture in raw/<id>/> <direction it faces> <out folder name> ["what it is"]
#   -> raw/<id>/<out>/<direction>.png (64 x 64 each) and raw/<id>/<out>.png (all eight, 4x). About 1 generation.
# The files are named in the order PixelLab documents (clockwise from the first), but look at the sheet: for the old drake the
# pictures turned the other way.
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import call,wait,imgs,dec,enc,bal,RAW
from PIL import Image
i,src,d0,out=sys.argv[1:5];desc=sys.argv[5] if len(sys.argv)>5 else None
D=['south','south-east','east','north-east','north','north-west','west','south-west'];D=D[D.index(d0):]+D[:D.index(d0)]
im=Image.open(os.path.join(RAW,i,src)).convert('RGBA');c=Image.new('RGBA',(64,64));c.alpha_composite(im,((64-im.width)//2,64-im.height))
b0=bal();body={'first_frame':enc(c),'first_frame_direction':d0,'no_background':True,'seed':11}
if desc:body['description']=desc
r=wait(call('POST','/generate-8-rotations-v3',body));fr=[dec(b) for b in imgs(r.get('last_response',r),[])]
od=os.path.join(RAW,i,out);os.makedirs(od,exist_ok=True)
sh=Image.new('RGB',(64*4*len(fr),64*4),(60,60,70))
for k,f in enumerate(fr):
    f.save(os.path.join(od,D[k]+'.png'));b=f.resize((256,256),Image.NEAREST);sh.paste(b,(k*256,0),b)
sh.save(od+'.png');print(i,out,len(fr),'cost',round(b0-bal(),2),flush=True)
