# The Cinder Drake in Pip's look, on 96 px frames (2026-12-09; his notes: "dragon flying and land", "ensure drago spits fire orbs
# from his mouth"). On 64 px frames its spread wings were cut square by the frame edge.
#   python3 drake.py prep          free: base.png from raw/style/drakep_4.png (whole, 65 wide); the side fly loop and the 3/4
#                                  bank frame (not cut at 64) set into 96 px frames; 64 px clips to raw/drake_pip64/
#   python3 drake.py hover         the take-off from the standing picture -> hover.png           (2 generations)
#   python3 drake.py air <frame>   flysouth.png = that hover frame; then flys.png (hover loop) and land.png (4 generations)
#   then: python3 make.py anim drake ; python3 make.py build drake ; python3 install.py ; python3 plan.py
# A 96 x 96 clip of 8 frames costs 2 generations (ceil(w*h*frames/65536)).
import sys,os,shutil
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import side
from make import frames,sheet,RAW,cell
from PIL import Image
D=os.path.join(RAW,'drake');N=cell('drake')
HOVER='facing the viewer: the dragon beats its big wings hard and lifts off the ground, it hovers in the air facing the viewer with its legs hanging down and its tail hanging, wings beating fully up and fully down, it stays in the air'
FLYS='facing the viewer: the dragon hovers in the air in place, a wing beat loop, its wings beat fully down and fully up again, its body bobs a little, legs hanging'
LAND='facing the viewer: the dragon sinks slowly straight down on beating wings, its back feet touch the ground, then its front feet, it settles and stands on the ground with its wings half folded'
# the side loop (fly.png) was made at 64 px from flyside.png: 'side view, the dragon flies to the right in place: a wing beat loop, its wings beat fully down and fully up again, body level, legs tucked, tail streaming behind'
def big(f):   # a 64 px frame set in the bottom middle of a 96 px one
    o=Image.new('RGBA',(N,N),(0,0,0,0));o.alpha_composite(f.convert('RGBA'),((N-f.width)//2,N-f.height));return o
cmd=sys.argv[1]
if cmd=='prep':
    old=os.path.join(RAW,'drake_pip64')
    if not os.path.exists(old):shutil.copytree(D,old)
    im=Image.open(os.path.join(RAW,'style','drakep_4.png')).convert('RGBA');im.crop(im.getbbox()).save(os.path.join(D,'base.png'))
    sheet([big(f) for f in frames(os.path.join(old,'fly.png'))]).save(os.path.join(D,'fly.png'))
    big(Image.open(os.path.join(old,'bank.png'))).save(os.path.join(D,'bank.png'))
    for n in ['raise','strike','idle','hurt','sleep','beaten','cheer','bite_raise','bite_strike','dodge','hover','flys','land','flysouth','takeoff']:
        p=os.path.join(D,n+'.png')
        if os.path.exists(p):os.remove(p)
    print('prep done: base',Image.open(os.path.join(D,'base.png')).size)
elif cmd=='hover':
    side.anim('drake','hover',side.base('drake'),None,HOVER,8,int(sys.argv[2]) if len(sys.argv)>2 else 11)
elif cmd=='air':
    fs=frames(os.path.join(D,'hover.png'))[int(sys.argv[2])];fs.save(os.path.join(D,'flysouth.png'))
    side.anim('drake','flys',fs,fs,FLYS,8,11);side.anim('drake','land',fs,side.base('drake'),LAND,8,11)
