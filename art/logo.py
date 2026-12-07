# Candidates for the game's logo (his request, 2026-12-07: "two wands crossing like two swords, their tips light up", or other ideas).
#   python3 art/logo.py [concept...] [--seeds 3,11,23]   one 48 x 48 Pixen picture per concept and seed -> art/raw/logo/<concept>_<seed>.png, sheet.png
import sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import call,wait,imgs,dec,bal
OUT=os.path.join(HERE,'raw','logo');os.makedirs(OUT,exist_ok=True)
LOOK='pixel art game logo emblem, centred, bold chunky simple shapes, single black outline, few flat colours with one shadow tone, soft warm muted palette, gold and warm brown'
K={
 'swords':'two magic wands crossed in an X like two crossed swords, handles at the bottom, the two tips at the top each glowing with a small bright white and gold star of light',
 'spark':'two wooden magic wands crossed in an X like crossed swords, a big bright white and gold starburst where the wands cross in the middle',
 'shield':'a heraldic shield crest, brown leather with a gold rim, two crossed magic wands on it like crossed swords with a bright gold star above them',
 'book':'a closed brown leather spellbook seen from the front, on its cover a gold emblem of two crossed magic wands with a gold star between their tips',
 'wands':'two thin dark wooden magic wands, plain sticks with a small handle, no blades, no hilts, no crossguards, crossed in an X like two crossed swords, each wand tip at the top glowing with a bright white and gold spark',
 'wandstar':'two thin wooden magic wands, plain sticks, no blades, crossed in an X, their two tips touching at the top where a bright gold star of light shines',
 'seal':'a round red wax seal stamp, pressed with two crossed magic wands and a small star',
}
args=sys.argv[1:];seeds=[3,11,23]
if '--seeds' in args:i=args.index('--seeds');seeds=[int(s) for s in args[i+1].split(',')];del args[i:i+2]
ids=args or list(K)
def one(job):
    k,s=job;p=os.path.join(OUT,'%s_%d.png'%(k,s))
    if os.path.exists(p):return
    b=dict(description=K[k]+', '+LOOK,image_size=dict(width=48,height=48),outline='single color black outline',detail='low detail',no_background=True,seed=s,view='side')
    try:dec(imgs(wait(call('POST','/create-image-pixen',b)),[])[0]).save(p);print(k,s,flush=True)
    except Exception as e:print('FAILED',k,s,str(e)[:200],flush=True)
b0=bal()
with ThreadPoolExecutor(4) as ex:list(ex.map(one,[(k,s) for k in ids for s in seeds]))
fs=sorted(f for f in os.listdir(OUT) if f.endswith('.png') and f!='sheet.png');S=4;cols=6
sh=Image.new('RGB',(cols*(48*S+10),((len(fs)+cols-1)//cols)*(48*S+24)),(238,224,190));d=ImageDraw.Draw(sh)
for i,f in enumerate(fs):
    im=Image.open(os.path.join(OUT,f)).convert('RGBA').resize((48*S,48*S),Image.NEAREST);x=(i%cols)*(48*S+10);y=(i//cols)*(48*S+24)
    sh.paste(im,(x,y+14),im);d.text((x+2,y+1),f[:-4],fill=(59,42,26))
sh.save(os.path.join(OUT,'sheet.png'));print('cost',round(b0-bal(),1),'left',round(bal(),1))
