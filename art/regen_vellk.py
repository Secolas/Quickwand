# The Raider King's cast, redone (2026-12-08, his screenshot: "this villain is using wrong arm to use spell?"). His first cast clip
# moved the staff in front of his chest and turned him white; Prof. Vell's was fixed on 2026-12-07 and his was missed.
#   python3 regen_vellk.py raise [seed]    -> raw/vellk/raise_<seed>.png      (1 generation)
#   python3 regen_vellk.py strike [seed]   -> raw/vellk/strike_<seed>.png     (1 generation, starts on the brightest raise frame)
# Copy the chosen ones over raw/vellk/raise.png and strike.png (old ones in raw/vellk_old/), then make.py build vellk and install.py.
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make import *
D=os.path.join(RAW,'vellk');F='facing the viewer the whole time: '
base=pad('vellk',Image.open(os.path.join(D,'base.png')).convert('RGBA'))
UP=F+'he lifts his tall red wrapped staff a little higher in the same hand that holds it, the staff stays at his side in that hand and never crosses his body, and a ball of bright light grows on the very top of the staff. his other hand stays down. his clothes keep their dark colours. his body and face stay turned to the front, feet planted, and he holds that pose'
OUT='front view, he never turns sideways: with the same hand he tips the glowing top of his staff forward toward the camera and the light on the top of the staff bursts into a big bright white starburst flash at the top of the staff, nothing glows on his body or his other hand, his clothes keep their dark colours, then he stands the staff back on the ground at his side in the same hand'
def clip(name,first,action,n,last,seed):
    out=os.path.join(D,'%s_%d.png'%(name,seed))
    if os.path.exists(out):return
    body={'first_frame':enc(first),'action':action,'frame_count':n,'no_background':True,'seed':seed,'drift_threshold':0}
    if last is not None:body['last_frame']=enc(last)
    r=wait(call('POST','/animate-with-text-v3',body));fr=[dec(b) for b in imgs(r.get('last_response',r),[])];sheet(fr).save(out);print('done',name,seed,len(fr),flush=True)
cmd=sys.argv[1];seed=int(sys.argv[2]) if len(sys.argv)>2 else 11
if cmd=='raise':clip('raise',base,UP,6,None,seed)
else:clip('strike',frames(os.path.join(D,'raise_%d.png'%seed))[4],OUT,4,base,seed)   # from the frame where the staff top is brightest
print('left',bal())
