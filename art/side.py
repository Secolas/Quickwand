# Side-view entrances (his note, 2026-12-09: "generate pixel they really walking to sides", "all characters walking using as reference of character").
#   python3 side.py rot <ids> [--seed n]   the front picture turned to face right (POST /rotate)       -> raw/<id>/side.png   (1 generation each)
#   python3 side.py walk <ids>             a walk (run, slither) cycle to the right from side.png          -> raw/<id>/swalk.png  (1 each)
#   python3 side.py turn <ids>             from side.png round to the front picture                        -> raw/<id>/turn.png   (1 each)
#   python3 side.py land drake             from the last fly frame down to the standing picture            -> raw/drake/land.png  (1)
# The game mirrors swalk for a rival coming from the right. Then: make.py build <ids> (pip: entry.py), install.py.
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import call,wait,imgs,dec,enc,C,pad,frames,sheet,RAW
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
def base(i):
    p=os.path.join(HERE,'pip-base.png') if i=='pip' else os.path.join(RAW,i,'base.png')
    return pad(i,Image.open(p).convert('RGBA'))
WALK={'troll':'it walks to the right with slow heavy stomping steps, one huge foot then the other lifting high and slamming down, its big belly bouncing, holding its thick wooden club upright in its fist in front of it the whole time, side view',
      'wolf':'it runs to the right at full speed, a fast gallop cycle, front legs reaching forward and back legs pushing off, ears flat, side view',
      'serpent':'it slithers to the right along the ground, its long body moving in smooth waves, head held low and forward, tongue flicking, side view'}
HUM='%s walks to the right with a calm steady walk cycle, side view: the front foot steps forward, then the other foot, %s free arm swings a little, holding %s wand out in front in %s hand the whole time'
P={'pip':'he','bram':'he','odile':'she','voss':'he','kaja':'she','idris':'he'}
def act(i):
    if i in WALK:return WALK[i]
    p=P[i];q={'he':'his','she':'her'}[p];return HUM%(p,q,q,q)
TURN={'serpent':'it stops, turns its head and body round to face the viewer, then rears up tall, spreads its hood and hisses, ready to fight'}
def turn_act(i):
    if i in TURN:return TURN[i]
    p=P.get(i,'it');q={'he':'his','she':'her','it':'its'}[p]
    return '%s stops walking and turns %s whole body round to face the viewer, ending in a front view looking straight at the viewer'%(p,q)
def save(i,name,fr):
    sheet(fr).save(os.path.join(RAW,i,name+'.png'));print(name,i,len(fr),flush=True)
def rot(i,seed):
    out=os.path.join(RAW,i,'side.png')
    if os.path.exists(out):return
    r=wait(call('POST','/rotate',{'image_size':{'width':64,'height':64},'from_image':enc(base(i)),'from_direction':'south','to_direction':'east','from_view':'side','to_view':'side','image_guidance_scale':3.0,'seed':seed}))
    dec(imgs(r.get('last_response',r),[])[0]).save(out);print('side',i,flush=True)
def anim(i,name,first,last,action,n,seed):
    if os.path.exists(os.path.join(RAW,i,name+'.png')):return
    body={'first_frame':enc(first),'action':action,'frame_count':n,'no_background':True,'seed':seed,'drift_threshold':0}
    if last is not None:body['last_frame']=enc(last)
    r=wait(call('POST','/animate-with-text-v3',body));save(i,name,[dec(b) for b in imgs(r.get('last_response',r),[])])
def side(i):return Image.open(os.path.join(RAW,i,'side.png')).convert('RGBA')
def job(cmd,i,seed):
    try:
        if cmd=='rot':rot(i,seed)
        elif cmd=='walk':anim(i,'swalk',side(i),side(i),act(i),8,seed)
        elif cmd=='turn':anim(i,'turn',side(i),base(i),turn_act(i),8 if i=='serpent' else 6,seed)
        elif cmd=='land':anim(i,'land',frames(os.path.join(RAW,i,'fly.png'))[-1],base(i),'it glides down and lands on the ground on its back legs, beats its wings once more, then folds its wings and stands facing the viewer',8,seed)
    except Exception as e:print('FAILED',cmd,i,str(e)[:300],flush=True)
def job_mad(i,cover=False):   # see mad.py
    import mad
    try:anim(i,'hurt_cover' if cover else 'hurt_mad',base(i),base(i),'facing the viewer: '+(mad.COVER[i]+mad.END2 if cover else mad.MAD[i]+mad.END),6,11)
    except Exception as e:print('FAILED mad',i,str(e)[:300],flush=True)
if __name__=='__main__':
    a=sys.argv[1:];seed=11
    if '--seed' in a:k=a.index('--seed');seed=int(a[k+1]);del a[k:k+2]
    cmd,ids=a[0],a[1:]
    with ThreadPoolExecutor(4) as ex:list(ex.map(lambda i:job(cmd,i,seed),ids))
