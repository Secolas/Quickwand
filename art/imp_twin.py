# The imp's Twin sparks: each hand lets go of its own spark (his note, 2026-12-10: "the twin need come from his hands, each hand release spark").
# PixelLab's strike clip (raw/imp/twin_strike_raw.png) empties both hands at once, so the strike is put together here, free:
# frame 0 = the left half of the frame with empty hands + the right half of the frame that still holds a spark (the first spark has left the hand on
# the left of the screen, the other hand still holds its spark), then both hands empty, then the arms come down. python3 imp_twin.py -> raw/imp/twin_strike.png
import os,sys
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import frames,RAW
S=frames(os.path.join(RAW,'imp','twin_strike_raw.png'))
h=S[2].copy();h.paste(S[1].crop((32,0,64,64)),(32,0))
out=[h,S[2],S[3],S[4]];o=Image.new('RGBA',(64*len(out),64),(0,0,0,0))
for i,f in enumerate(out):o.paste(f,(64*i,0))
o.save(os.path.join(RAW,'imp','twin_strike.png'));print('twin_strike.png',o.size)
