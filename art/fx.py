# Animated spell effects, made by PixelLab's effects tool (POST /v2/vfx, "lite", 1 generation each; prompts in CLAUDE.md).
# Each effect is saved as raw/fx/<name>.png (a grid of 64 x 64 frames) + <name>.json (frame order, fps, loop).
#   python3 fx.py     packs them into fx.png (one row per effect) and writes `const FX={...};` into ../index.html   (free)
import os,json,re
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));RAW=os.path.join(HERE,'raw','fx')
names=sorted(f[:-5] for f in os.listdir(RAW) if f.endswith('.json') and not f.endswith('.resp.json'))
rows=[];meta={}
PICK={'claw_fly':[2,3,4,5,4,3]}   # frames to keep, in order: the claw slash grows from a dot and shrinks away again, so a flying loop uses only the whole slashes
TURN={'tail_fly':-90,'howl_fly':-90}   # degrees: the whip-crack crescent was drawn bulging to the right; turned so it bulges down, toward the player
for k in names:
    j=json.load(open(os.path.join(RAW,k+'.json')));im=Image.open(os.path.join(RAW,k+'.png')).convert('RGBA')
    fr=j['frames'] if isinstance(j['frames'],list) else list(j['frames'].values())
    cells=[]
    for f in fr:   # a frame smaller than 64 x 64 (the ground wave is 64 x 48) is centred in its cell
        q=f['frame'];c=Image.new('RGBA',(64,64),(0,0,0,0));c.alpha_composite(im.crop((q['x'],q['y'],q['x']+q['w'],q['y']+q['h'])),((64-q['w'])//2,(64-q['h'])//2));cells.append(c)
    r=json.load(open(os.path.join(RAW,k+'.resp.json')))
    if k in PICK:cells=[cells[i] for i in PICK[k]]
    if k in TURN:cells=[c.rotate(TURN[k]) for c in cells]
    while len(cells)>1 and not r.get('loop') and cells[-1].getbbox() is None:cells.pop()   # an empty last frame is not needed
    meta[k]={'row':len(rows),'n':len(cells),'fps':r.get('fps',12),'loop':1 if r.get('loop') else 0};rows.append(cells)
    if r.get('ground'):meta[k]['foot']=[c.getbbox()[3] for c in cells]   # a creature that stands on the floor (the toad): the row under its feet in each frame, so the game can put them on the ground
W=max(len(c) for c in rows)*64;at=Image.new('RGBA',(W,len(rows)*64),(0,0,0,0))
for y,c in enumerate(rows):
    for x,f in enumerate(c):at.alpha_composite(f,(x*64,y*64))
at.quantize(255,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(os.path.join(HERE,'fx.png'),optimize=True)
f=os.path.join(HERE,'..','index.html');h=open(f).read()
h,n=re.subn(r'const FX=\{.*?\};',lambda m:'const FX='+json.dumps(meta,separators=(',',':'))+';',h,count=1);assert n==1
open(f,'w').write(h);print(len(names),'effects',at.size,os.path.getsize(os.path.join(HERE,'fx.png')),'bytes')
