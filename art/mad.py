# Angry hurt clips for the creatures (his note, 2026-12-10: "for creatures they should be mad being hit than surprised, let's compare old and new
# and I can decide which to replace"). Candidates only: python3 mad.py [ids] -> raw/<id>/hurt_mad.png (1 generation each). Nothing is installed.
# To install one: move raw/<id>/hurt.png to raw/<id>/hurt_surprised.png, copy hurt_mad.png over hurt.png, then make.py build <id>, install.py, plan.py.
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
if __name__=='__main__':
    ids=sys.argv[1:] or list(MAD);print('bal',bal(),flush=True)
    with side.ThreadPoolExecutor(3) as ex:list(ex.map(lambda i:side.job_mad(i),ids))
    print('bal',bal(),flush=True)
