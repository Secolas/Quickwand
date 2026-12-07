# Emblem animations for the welcome (his idea, 2026-12-07: "when she explains each emblem: the lantern flashing, strong, a
# leader, a light, then it becomes the logo; tide water waving; thorn showing a flower", like a famous TV show's opening titles).
#   python3 art/emblem.py base            one 64 x 64 Pixen picture of each element, 2 seeds -> raw/emblem/<k>_<seed>.png
#   python3 art/emblem.py clip <k> <seed>  from the chosen picture: loop_<k>.png (8 frames: the element alive) and
#                                          morph_<k>.png (it turns into the hall's crest from art/halls.png)
#   python3 art/emblem.py build           art/emblems.png: one row per hall (lantern, tide, thorn) of 64 x 64 frames: the loop (9),
#                                          the morph (9) and the exact crest from art/halls.png last, so the hand-over to the cards has no jump
import sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import call,wait,imgs,dec,enc,bal
OUT=os.path.join(HERE,'raw','emblem');os.makedirs(OUT,exist_ok=True)
LOOK='pixel art game icon, centred, bold chunky simple shapes, single black outline, few flat colours with one shadow tone, soft warm muted palette'
E={'lantern':'an old brass lantern with a bright warm golden flame inside, glowing',
   'tide':'a single curling sea wave with white foam on its crest, teal and blue water',
   'thorn':'one red rose in bloom on a short green stem with sharp thorns and two leaves'}
LOOP={'lantern':'the flame inside the lantern flickers and flashes brighter and brighter, warm light pulsing around the lantern',
      'tide':'the wave rolls and curls, the water waves up and down, foam splashes',
      'thorn':'the rose slowly opens its petals and blooms, the leaves sway a little'}
IDX={'lantern':0,'tide':1,'thorn':2}
def sheet(fr,path):
    w=fr[0].width;o=Image.new('RGBA',(w*len(fr),fr[0].height));[o.paste(f,(i*w,0)) for i,f in enumerate(fr)];o.save(path)
def crest(k):
    h=Image.open(os.path.join(HERE,'halls.png')).convert('RGBA').crop((IDX[k]*48,0,IDX[k]*48+48,48));o=Image.new('RGBA',(64,64));o.paste(h,(8,8));return o
def base(job):
    k,s=job;p=os.path.join(OUT,'%s_%d.png'%(k,s))
    if os.path.exists(p):return
    b=dict(description=E[k]+', '+LOOK,image_size=dict(width=64,height=64),outline='single color black outline',detail='low detail',no_background=True,seed=s,view='side')
    dec(imgs(wait(call('POST','/create-image-pixen',b)),[])[0]).save(p);print(k,s,flush=True)
def clip(k,s):
    f=Image.open(os.path.join(OUT,'%s_%d.png'%(k,s))).convert('RGBA')
    jobs=[('loop',{'first_frame':enc(f),'action':LOOP[k],'frame_count':8}),
          ('morph',{'first_frame':enc(f),'last_frame':enc(crest(k)),'action':'the '+k+' glows with light and turns into a heraldic shield emblem','frame_count':8})]
    def go(j):
        n,b=j;p=os.path.join(OUT,'%s_%s.png'%(n,k))
        if os.path.exists(p):return
        b.update(no_background=True,seed=s,drift_threshold=0)
        r=wait(call('POST','/animate-with-text-v3',b));fr=[dec(x) for x in imgs(r.get('last_response',r),[])];sheet(fr,p);print(n,k,len(fr),fr[0].size,flush=True)
    with ThreadPoolExecutor(2) as ex:list(ex.map(go,jobs))
def build():
    rows=[]
    for k in ('lantern','tide','thorn'):
        fr=[Image.open(os.path.join(OUT,'%s_%s.png'%(n,k))).convert('RGBA') for n in ('loop','morph')]
        cells=[f.crop((i*64,0,i*64+64,64)) for f in fr for i in range(f.width//64)]+[crest(k)];rows.append(cells)
    n=max(len(r) for r in rows);o=Image.new('RGBA',(64*n,64*len(rows)))
    for y,r in enumerate(rows):
        for x,c in enumerate(r):o.paste(c,(x*64,y*64))
    o.save(os.path.join(HERE,'emblems.png'),optimize=True);print('emblems.png',o.size,[len(r) for r in rows])
if sys.argv[1]=='build':build();sys.exit()
b0=bal()
if sys.argv[1]=='base':
    with ThreadPoolExecutor(4) as ex:list(ex.map(base,[(k,s) for k in E for s in (3,11)]))
else:clip(sys.argv[2],int(sys.argv[3]))
print('cost',round(b0-bal(),2),'left',round(bal(),1))
