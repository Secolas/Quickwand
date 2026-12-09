# Entrances (2026-12-09): free steps after the PixelLab clips are made (make.py anim ... --clips walk|run|fly|dodge).
#   python3 entry.py   packs the animal fly clips (wrenbird, owl) into raw/fx as <id>_fly, and appends Pip's side walk, turn and salute rows to pip.png
#                      (Pip's sheet is made by pip_anim.py, not make.py build). Then run fx.py, make.py build <ids>, install.py.
import os,json
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));RAW=os.path.join(H,'raw')
for k in ['wrenbird','owl']:
    p=os.path.join(RAW,k,'fly.png')
    if not os.path.exists(p):continue
    im=Image.open(p).convert('RGBA');n=im.width//64;fx=os.path.join(RAW,'fx',k+'_fly')
    im.save(fx+'.png');json.dump({'frames':[{'frame':{'x':i*64,'y':0,'w':64,'h':64}} for i in range(n)]},open(fx+'.json','w'))
    json.dump({'fps':10,'loop':True},open(fx+'.resp.json','w'));print('fx',k+'_fly',n)
mp=os.path.join(H,'meta.json');meta=json.load(open(mp));m=meta['pip'];sh=Image.open(os.path.join(H,'pip.png')).convert('RGBA')
keep=min([v[0] for v in m.get('rows',{}).values()]+[sh.height//64])   # drop rows this script added before
add=[(k,Image.open(os.path.join(RAW,'pip',k+'.png')).convert('RGBA')) for k in ['swalk','turn','salute'] if os.path.exists(os.path.join(RAW,'pip',k+'.png'))]
PICK={'salute':[0,1,2,3,3,2,1]}   # Pip's salute frames 4 and 5 turned his hair bright green (his note, 2026-12-09): hold frame 3, then lower through 2 and 1
o=Image.new('RGBA',(max(640,sh.width),64*(keep+len(add))),(0,0,0,0));o.alpha_composite(sh.crop((0,0,sh.width,64*keep)),(0,0));m['rows']={}
for j,(k,im) in enumerate(add):
    fr=[im.crop((i*64,0,i*64+64,64)) for i in PICK.get(k,range(min(10,im.width//64)))];n=len(fr)
    for i,f in enumerate(fr):o.alpha_composite(f,(64*i,64*(keep+j)))
    m['rows'][k]=[keep+j,n];print('pip row',k,keep+j,n)
o.quantize(255,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(os.path.join(H,'pip.png'),optimize=True)
json.dump(meta,open(mp,'w'),indent=0)
