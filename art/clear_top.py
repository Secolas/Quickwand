# Clears everything above a row in every frame of a clip (stray marks PixelLab draws over a head: a flash, a second face, howl marks).
#   python3 clear_top.py <id> <clip> <y>   -> raw/<id>/<clip>.png, the untouched clip kept as <clip>_raw.png
import sys,os,shutil
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from make import frames,sheet,RAW
i,clip,y=sys.argv[1],sys.argv[2],int(sys.argv[3]);p=os.path.join(RAW,i,clip+'.png');r=os.path.join(RAW,i,clip+'_raw.png')
if not os.path.exists(r):shutil.copy(p,r)
fr=frames(r)
for f in fr:f.paste((0,0,0,0),(0,0,f.width,y))
sheet(fr).save(p);print(i,clip,'cleared above',y)
