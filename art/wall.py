# Bulwark's wall (2026-12-08, his note on the glowing brick strip: "we need generate another wall, it doesn't match the reference game").
# The picture is candidate 0 of `python3 art/style.py wall 64 5 "a low wide castle wall built of big pale grey stone blocks ..."` (Pip's style, 12 generations,
# all 16 in raw/style/wall_*.png). This script (free) writes two still rows for fx.py:
#   wall   = the picture as made (58 px wide), for the rival
#   wall_w = a 90 px wide copy in two 64 px frames, for you: three battlement periods from the left, then the rest from the second tower on, so no outline in the middle
import os,json
from PIL import Image
H=os.path.dirname(os.path.abspath(__file__));src=Image.open(H+'/raw/style/wall_0.png').convert('RGBA');FX=H+'/raw/fx/'
def save(name,im):
    im.save(FX+name+'.png');n=im.width//64
    json.dump({'frames':[{'frame':{'x':i*64,'y':0,'w':64,'h':64}} for i in range(n)]},open(FX+name+'.json','w'))
    json.dump({'fps':1,'loop':True,'still':True,'made':'art/wall.py'},open(FX+name+'.resp.json','w'))
save('wall',src)
w=Image.new('RGBA',(128,64),(0,0,0,0));a=src.crop((3,0,51,64));b=src.crop((19,0,61,64));w.alpha_composite(a,(19,0));w.alpha_composite(b,(19+48,0));save('wall_w',w)
print('wall',src.getbbox(),'wall_w',w.getbbox())
