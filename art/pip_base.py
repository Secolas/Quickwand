import sys,os
from lib import *  # lib.py in this folder; the key comes from the environment proxy, never from a file
WHO='teenage wizard school student, boy with messy dark green hair, long dark green cloak with pale mint trim, holding a short wooden wand in one hand down at his side, nervous smile, realistic body proportions, small head, tall and slim, front view, body and face turned straight toward the camera, looking directly at the viewer, symmetrical stance, both eyes visible, standing upright, full body, retro handheld RPG battle sprite, chunky simple shapes, flat colours, very limited palette'
for seed in map(int,sys.argv[1:]):
    out='front%d.png'%seed
    if os.path.exists(out):continue
    r=wait(call('POST','/create-image-pixen',{'description':WHO,'image_size':{'width':32,'height':48},'view':'side','direction':'south','detail':'low detail','outline':'single color black outline','no_background':True,'seed':seed}))
    dec(imgs(r,[])[0]).save(out);print(out,flush=True)
print('left',bal())
