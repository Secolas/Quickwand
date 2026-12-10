# 2026-12-10: he took the imp's two (installed: raw/imp/fire_*, twin_*; see make.py and imp_twin.py) and kept the wisp's attacks as they were.
# Draft attack clips (his ask, 2026-12-10: "show me draft" for the wolf's Howl rings and the imp's and wisp's shots, to be done like
# the serpent: a wind-up pose that is held, a strike, and pixel art for what flies). python3 draft_atk.py -> raw/<id>/draft/<move>_raise.png and
# _strike.png (1 generation each). To install one: copy the two clips to raw/<id>/, add the move to C[id]['moves'] in make.py with these prompts,
# then make.py build <id>, install.py, plan.py. The two howl effects are made with vfx_new.py howl_fly howl_head and moved to raw/fx_draft/.
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import bal,frames,RAW
import side
F='facing the viewer: '
D={('imp','fire'):('the imp lifts both arms high above its head, palms up, and a ball of fire grows bigger and bigger between its hands; it leans back grinning and holds that pose with the big fireball over its head',
                   'the imp hurls the fireball: it throws both arms hard forward and down toward the viewer, leaning forward, its hands now empty, then stands back up with its arms at its sides. No fire in its hands at the end'),
   ('imp','twin'):('the imp spreads both arms wide out to its sides, claws open, and a small bright pink spark crackles in each hand; it crouches a little, grinning, and holds that pose',
                   'the imp flicks both hands forward toward the viewer one after the other, like throwing two darts, its hands now empty, then stands back up with its arms at its sides'),
   ('wisp','hail'):('the wisp takes a deep breath: it swells up much bigger and rounder, its cheeks puffed out, mouth shut, turning icy pale blue with small frost crystals forming on its edge; it holds that pose, swollen',
                    'the wisp blows hard: its mouth opens into a big round O and it shrinks back to its normal size as it blows toward the viewer, leaning forward, then floats back upright with its mouth closed. Only the wisp, no ice drawn, no breath drawn, no lines, no effects'),
   ('wisp','curse'):('the hollow eyes of the wisp turn into two bright glowing violet spirals and it sways slowly from side to side, its body darkening to deep violet at the edges; it holds that pose, eyes glowing violet',
                     'the wisp lunges its face forward toward the viewer with both violet eyes wide and glowing and its mouth open in a silent wail, then drifts back and its eyes turn dark again. Only the wisp, no orb, no rings, no lines, no effects')}
def job(k):
    i,m=k;up,out=D[k];os.makedirs(os.path.join(RAW,i,'draft'),exist_ok=True)
    try:
        side.anim(i,'draft/'+m+'_raise',side.base(i),None,F+up,6,11)
        side.anim(i,'draft/'+m+'_strike',frames(os.path.join(RAW,i,'draft',m+'_raise.png'))[-1],side.base(i),F+out,4,11)
    except Exception as e:print('FAILED',k,str(e)[:300],flush=True)
if __name__=='__main__':
    print('bal',bal(),flush=True)
    with side.ThreadPoolExecutor(4) as ex:list(ex.map(job,list(D)))
    print('bal',bal(),flush=True)
