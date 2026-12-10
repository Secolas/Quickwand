# Angry hurt clips for the creatures (his note, 2026-12-10: "for creatures they should be mad being hit than surprised, let's compare old and new
# and I can decide which to replace"). Candidates only: python3 mad.py [ids] -> raw/<id>/hurt_mad.png (1 generation each). Nothing is installed.
# To install one: move raw/<id>/hurt.png to raw/<id>/hurt_surprised.png, copy hurt_mad.png over hurt.png, then make.py build <id>, install.py, plan.py.
# 2026-12-10: he picked the covered-up set (python3 mad.py cover) for all six; they are installed as raw/<id>/hurt.png (the first clips: hurt_surprised.png). The wisp's has the halo over its head cut out of frames 1 to 3 by hand (rows above 19, 20, 21).
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import bal
import side
END=', then it steadies itself again, still glaring at the viewer. It never looks surprised or scared, its eyes stay open and angry'
MAD={'wolf':'the wolf is hit and gets furious: it jerks back a little from the blow, then snarls with rage, its ears flat back, brows down, eyes narrowed and glaring, lips pulled back showing all its fangs, growling',
     'drake':'the dragon is hit and gets furious: its head jerks back a little from the blow, then it snarls with rage, brows down, eyes narrowed and glaring, jaws open showing its fangs, its wings flaring out wide, only the dragon, no smoke, no fire, nothing above its head',   # the first take drew a smoke blob over the head (raw/drake/alt/hurt_mad_smoke.png)
     'troll':'the troll is hit and gets furious: it jerks back a little from the blow, then scowls with rage, heavy brows down, eyes narrowed and glaring, teeth and tusks clenched and bared, grunting',
     'serpent':'the serpent is hit and gets furious: its head jerks back a little from the blow, then it hisses with rage, hood spread, eyes narrowed and glaring, mouth wide open showing two long fangs',
     'imp':'the imp is hit and gets furious: it jerks back a little from the blow, then scowls with rage, brows down, eyes narrowed and glaring, little fangs bared, fists clenched, its flames flaring up',
     'wisp':'the wisp is hit and gets furious: it jerks back a little from the blow, then flares up bigger and brighter with rage, its eyes narrowed into angry slits, glaring, its mouth a jagged angry snarl'}
# His answer to the angry takes (2026-12-10): "we need body being hit like covered up. Don't open mouth for being hit by spells."
# So: the body braces and covers itself against the blow, mouth shut the whole time. python3 mad.py cover [ids] -> raw/<id>/hurt_cover.png
END2=', then it lowers its guard and stands ready again, glaring at the viewer. Its mouth stays closed the whole time, no open mouth, no teeth showing, no tongue. It looks angry and tough, never surprised or scared. Only the creature, no effects, no marks, nothing above its head'
COVER={'wolf':'the wolf is hit by a blow and braces against it: it turns its head down and to the side, hunches its shoulders, shuts its eyes tight, ears flat back, jaws clamped shut',
     'drake':'the dragon is hit by a blow and flinches: it pulls both wings in tight against its sides, wrapping them around its body like a cloak, hunches down low and small, turns its head down and to the side, eyes shut tight, jaws clamped shut',   # the first take spread the wings flat instead of covering (raw/drake/alt/hurt_cover_flat.png)
     'troll':'the troll is hit by a blow and covers up: it raises its free forearm in front of its face to block, hunches its shoulders, turns its head aside, eyes squeezed shut, mouth clamped shut in a grim line',
     'serpent':'the serpent is hit by a blow and covers itself: it pulls its head down and back behind its coils, coils tightening, hood flattened, eyes narrowed, mouth shut',
     'imp':'the imp is hit by a blow and covers up: it crosses both arms in front of its face to block, hunches down, wings folded in, eyes squeezed shut, mouth clamped shut',
     'wisp':'the wisp is hit by a blow and shrinks: it squashes down smaller and dimmer and curls in on itself, eyes squeezed into thin angry lines, its mouth a small closed line'}
# Second takes for the three whose covered-up clip was weakest (his ask, 2026-12-10: "show me difference if you add new frames, generate the frames needed"):
# the wolf's had one frame with the mouth a little open, the drake's wings stayed spread, the serpent's hardly moved and showed its tongue.
# python3 mad.py cover2 [ids] -> raw/<id>/hurt_cover2_s3.png and _s23.png (two seeds each). Candidates only.
# 2026-12-10, his picks: wolf take B and drake take A are installed as raw/<id>/hurt.png; drake take B is raw/drake/block.png (its wing block, a row of its own); the serpent keeps hurt_cover.png.
COVER2={'wolf':'the wolf is hit by a blow and braces against it: it drops its head low and tucks its chin down to its chest, turning its face away to one side, shoulders hunched high, eyes squeezed shut, ears flat back. Its muzzle is closed and its lips are sealed the whole time',
     'drake':'the dragon is hit by a blow and shields itself with its wings: it swings both wings forward and folds them shut in front of its body like two closed doors, hiding its chest and its face behind the wing membranes, crouching low and small behind them with only its horns showing over the top; it holds that for a moment, then opens the wings and folds them back at its sides',
     'serpent':'the serpent is hit by a blow and recoils: it ducks its head down low into its coils and turns its face away to one side, its hood folded flat, its neck pulled down short, eyes shut tight, its mouth closed'}
def job2(k):
    i,seed=k
    try:side.anim(i,'hurt_cover2_s%d'%seed,side.base(i),side.base(i),'facing the viewer: '+COVER2[i]+END2,6,seed)
    except Exception as e:print('FAILED cover2',i,seed,str(e)[:300],flush=True)
if __name__=='__main__':
    a=sys.argv[1:]
    if a[:1]==['cover2']:
        print('bal',bal(),flush=True)
        with side.ThreadPoolExecutor(3) as ex:list(ex.map(job2,[(i,sd) for i in (a[1:] or list(COVER2)) for sd in (3,23)]))
        print('bal',bal(),flush=True);sys.exit()
    a=sys.argv[1:];cover=a[:1]==['cover'];ids=a[cover:] or list(MAD);print('bal',bal(),flush=True)
    with side.ThreadPoolExecutor(3) as ex:list(ex.map(lambda i:side.job_mad(i,cover),ids))
    print('bal',bal(),flush=True)
