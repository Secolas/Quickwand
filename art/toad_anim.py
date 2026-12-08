# The toad Morph turns a rival into, made to move (2026-12-08, his review: "generate a real toad pixel movement").
# One animate-with-text-v3 clip from the toad icon (raw/items/toad_3.png, 32 x 32, padded to 64 x 64): python3 toad_anim.py [seed]
# -> raw/toad/hop.png (a row of 64 x 64 frames). 1 generation. The key is never in a file: the proxy adds it.
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make import call,wait,imgs,dec,enc,sheet,bal
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'raw','toad');os.makedirs(D,exist_ok=True)
seed=int(sys.argv[1]) if len(sys.argv)>1 else 11
t=Image.open(os.path.join(HERE,'raw','items','toad_3.png')).convert('RGBA').resize((48,48),Image.NEAREST)
b=Image.new('RGBA',(64,64),(0,0,0,0));b.alpha_composite(t,(8,14));b.save(os.path.join(D,'base.png'))
print('bal',bal(),flush=True)
r=wait(call('POST','/animate-with-text-v3',{'first_frame':enc(b),'last_frame':enc(b),'action':'the toad hops in place: it crouches, jumps up off the ground, lands, its throat puffs out and it blinks','frame_count':8,'no_background':True,'seed':seed,'drift_threshold':0}))
fr=[dec(x) for x in imgs(r.get('last_response',r),[])];sheet(fr).save(os.path.join(D,'hop%d.png'%seed));print('frames',len(fr),'bal',bal())
