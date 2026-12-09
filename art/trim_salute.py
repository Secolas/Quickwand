# Salute clips: PixelLab stretched the wands into staffs (his note, 2026-12-09: "dont make wands big like swords").
# Cut everything above the top of the head in each frame, so the wand ends at the hairline. Free, no generation.
# Keeps the untouched clip as salute_raw.png and always works from it.
import sys,os
from PIL import Image
for i in sys.argv[1:]:
    src=f'raw/{i}/salute_raw.png'
    if not os.path.exists(src): Image.open(f'raw/{i}/salute.png').save(src)
    im=Image.open(src).convert('RGBA');n=im.width//im.height;s=im.height
    for k in range(n):
        f=im.crop((k*s,0,k*s+s,s));px=f.load()
        top=next(y for y in range(s) if sum(px[x,y][3]>0 for x in range(s))>=8)
        for y in range(top):
            for x in range(s): px[x,y]=(0,0,0,0)
        im.paste(f,(k*s,0))
    im.save(f'raw/{i}/salute.png');print(i,'trimmed')
