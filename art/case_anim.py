# The catching suitcase (his pick B = raw/items/case1_7.png, 2026-12-11), made to move with animate-with-text-v3.
# python3 case_anim.py open [seeds...]  -> raw/case/<kind><seed>.png (a row of 64 x 64 frames). 1 generation a seed.
# The case sits at the bottom of the frame so the lid has room to swing up. The key is never in a file: the proxy adds it.
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make import call,wait,imgs,dec,enc,sheet,bal
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'raw','case');os.makedirs(D,exist_ok=True)
ACT={'open2':'the green suitcase lies flat and its lid swings open upward on a hinge at the back, the lock pops open, '
            'soft green magic light and a few sparkles glow out of the open case, the inside is dark and empty, no clover, no leaf, no symbol, no plant, '
            'the case itself stays still on the floor, no hands, no person',
     'open':'the green suitcase lies flat and its lid swings open upward on a hinge at the back, the clover lock pops open, '
            'a soft green clover light glows out of the open case, the case itself stays still on the floor, no hands, no person'}
k=sys.argv[1];seeds=[int(x) for x in sys.argv[2:]] or [11]
c=Image.open(os.path.join(HERE,'raw','items','case1_7.png')).convert('RGBA').crop((4,3,44,43))
b=Image.new('RGBA',(64,64),(0,0,0,0));b.alpha_composite(c,(12,64-40-2));b.save(os.path.join(D,'base.png'))
print('bal',bal(),flush=True)
for s in seeds:
  r=wait(call('POST','/animate-with-text-v3',{'first_frame':enc(b),'action':ACT[k],'frame_count':8,'no_background':True,'seed':s,'drift_threshold':0}))
  fr=[dec(x) for x in imgs(r.get('last_response',r),[])];sheet(fr).save(os.path.join(D,'%s%d.png'%(k,s)));print(k,s,'frames',len(fr),flush=True)
print('bal',bal())
