# The rat, second round (his notes, 2026-12-11: "redo rat bite, should attack like wolf, moving forward; directions with PixelLab:
# run away backward, avoid left and right; front for eating or attack"). One clip each (1 generation at 64 px, 8 frames), plus the
# 8 directions once (rot8.py rat base.png south rot8). Writes raw/rat/v2/<clip>.png; the first round stays in raw/rat/.
#   python3 rat2.py [clips]
import sys,os,subprocess
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import side
from side import anim,base,RAW
from make import bal
from PIL import Image
I='rat';V=os.path.join(RAW,I,'v2');os.makedirs(V,exist_ok=True)
if not os.path.exists(os.path.join(RAW,I,'rot8','north.png')):
    subprocess.run(['python3',os.path.join(HERE,'rot8.py'),I,'base.png','south','rot8','big brown rat on four legs, long bare tail'],check=True)
back=side.pad(I,Image.open(os.path.join(RAW,I,'rot8','north.png')).convert('RGBA'))
B=base(I)
CL={
 'bite_raise':(B,None,'facing the viewer: it crouches low on all four legs and coils back like a spring, head pulled back, its two long front teeth bared, eyes fixed on the viewer, and holds that pose, only the rat, no marks',6),
 'bite':(B,B,'facing the viewer: it leaps straight forward at the camera, its head and two long front teeth thrust very close to the viewer with its jaws wide open, snaps its jaws shut hard, then jumps back to where it stood, only the rat, no marks, no effects',8),
 'hurt':(B,B,'facing the viewer: it is hit and flinches, it squeezes its eyes shut and presses its head down low, hunching its back and pulling its tail in, its mouth stays closed the whole time, then it steadies again',6),
 'eat':(B,B,'facing the viewer: it bends down and picks up a small yellow piece of cheese from the floor in front of it, sits up on its hind legs holding the cheese in its front paws and nibbles it, cheeks moving, then drops back onto four legs',8),
 'turn':(B,back,'it gets a fright, jumps and turns round to face away from the viewer, showing its back and its long tail',6),
 'flee':(back,None,'seen from behind: it scurries straight away from the viewer into the distance, running fast on four legs with its tail trailing behind it, getting smaller as it runs away',8),
}
b0=bal()
for k in (sys.argv[1:] or CL):
    f,l,a,n=CL[k]
    if os.path.exists(os.path.join(V,k+'.png')):continue
    try:anim(I,'v2/'+k,f,l,a,n,11)
    except Exception as e:print('FAILED',k,str(e)[:300],flush=True)
print('cost',round(b0-bal(),2),'left',round(bal(),2),flush=True)
