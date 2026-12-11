# The catch, his design (2026-12-11): the drawn clover opens, its four leaves fold shut into a ball round the creature,
# the ball drops into the suitcase (case B), the case shuts and shakes, then it locks with sparkles.
# python3 catch_anim.py <clip> [seeds...] -> raw/case/<clip><seed>.png (rows of 64 x 64 frames). 1 generation a seed.
#   fold3 / fold7: raw/items/clopen_<n> -> clball_<n>     shut: the open case (open223 last frame) -> closed, then shakes
#   win: the closed case: the lock glows and sparkles burst
# The key is never in a file: the proxy adds it.
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make import call,wait,imgs,dec,enc,sheet,bal
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));D=os.path.join(HERE,'raw','case')
def mid(n):
  im=Image.open(os.path.join(HERE,'raw','items',n+'.png')).convert('RGBA');b=Image.new('RGBA',(64,64),(0,0,0,0));b.alpha_composite(im,(8,8));return b
def last(n):
  r=Image.open(os.path.join(D,n+'.png')).convert('RGBA');k=r.width//64-1;return r.crop((k*64,0,k*64+64,64))
base=lambda:Image.open(os.path.join(D,'base.png')).convert('RGBA')
CL={'fold3':(lambda:mid('clopen_3'),lambda:mid('clball_3'),'the four clover leaves slowly fold up and inward and close together into a round ball, like a flower bud closing, glowing gold seams'),
    'fold7':(lambda:mid('clopen_7'),lambda:mid('clball_7'),'the four clover leaves slowly fold up and inward and close together into a round ball, like a flower bud closing, glowing gold seams'),
    'shut':(lambda:last('open223'),None,'the lid of the open green suitcase swings down and shuts with a thump, then the closed case shakes and wobbles side to side three times on the floor, no hands, no person, no clover'),
    'win':(base,None,'the closed green suitcase gives one last small hop, its gold lock clicks and glows bright, gold and green sparkles and little stars burst out around it, then it settles still, no clover, no hands')}
k=sys.argv[1];seeds=[int(x) for x in sys.argv[2:]] or [11]
f,l,act=CL[k];print('bal',bal(),flush=True)
for s in seeds:
  body={'first_frame':enc(f()),'action':act,'frame_count':8,'no_background':True,'seed':s,'drift_threshold':0}
  if l:body['last_frame']=enc(l())
  r=wait(call('POST','/animate-with-text-v3',body))
  fr=[dec(x) for x in imgs(r.get('last_response',r),[])];sheet(fr).save(os.path.join(D,'%s_%d.png'%(k,s)));print(k,s,'frames',len(fr),flush=True)
print('bal',bal())
