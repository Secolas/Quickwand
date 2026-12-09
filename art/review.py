# Character review sheet: every row and frame of a character, at 2x, with the wand-tip point the game uses.
# python3 art/review.py pip bram ... -> docs/review/<name>.png
import sys,json,re
from PIL import Image,ImageDraw,ImageFont
src=open('index.html').read()
ART=json.loads(re.sub(r'([{,])([a-z]+):',r'\1"\2":',re.search(r'const ART=(\{.*?\}\}\}?);',src).group(1)))
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
PAPER=(240,229,204);INK=(43,30,18);RED=(214,40,40);S=2;C=64*S;L=170
ROWS=[('idle',0,5,'rest'),('cast',1,10,None),('hurt',2,7,None),('sleep',3,7,None),('beaten',4,9,None),('cheer',5,5,None)]
NAMES={'pip':'Pip Marlow','bram':'Bram Hollis','odile':'Odile Crane','vell':'Prof. Vell (Year 1 boss as raider leader)','raider':'Masked Raider','imp':'Cinder Imp','troll':'Cellar Troll','voss':'Lysander Voss','kaja':'Kaja','idris':'Idris','quill':'Prof. Quill','sorrel':'Prof. Sorrel','ghost':'The ghost','wren':'Headmistress Wren','vellk':'Prof. Vellk','wisp':'Wisp','serpent':'Serpent','wolf':'Wolf','drake':'Cinder Drake'}
def sheet(k):
  A=ART[k];N=A.get('cell',64);C=N*S;im=Image.open('art/'+k+'.png').convert('RGBA');rows=list(ROWS)
  for m,v in (A.get('rows') or {}).items():rows.append((m,v[0],v[1],None))   # entrance and dodge rows too
  for m,v in (A.get('moves') or {}).items():rows.append((m,v['row'],10,None))
  rows.sort(key=lambda r:r[1])
  W=L+10*(C+8)+20;H=70+len(rows)*(C+34)+60
  out=Image.new('RGB',(W,H),PAPER);d=ImageDraw.Draw(out)
  d.text((20,18),NAMES.get(k,k)+'  ·  '+k+'.png  ·  red cross = where the game puts the wand tip',fill=INK,font=F)
  for ri,(name,row,n,_) in enumerate(rows):
    y=70+ri*(C+34);d.text((20,y+C//2-10),name,fill=INK,font=F);d.text((20,y+C//2+16),'row '+str(row),fill=INK,font=f)
    for fr in range(10):
      x=L+fr*(C+8);cell=im.crop((fr*N,row*N,fr*N+N,row*N+N))
      d.rectangle([x-1,y-1,x+C,y+C],outline=(200,185,150))
      if cell.getbbox() is None:d.text((x+C//2-6,y+C//2-10),'–',fill=(170,150,120),font=F);continue
      out.paste(cell.resize((C,C),Image.NEAREST),(x,y),cell.resize((C,C),Image.NEAREST))
      d.text((x+4,y+C+2),str(fr),fill=INK,font=f)
      t=None
      if name=='idle':t=A['tips']['rest']
      elif name=='cast' or name in (A.get('moves') or {}):
        T=dict(A['tips']);T.update((A.get('moves') or {}).get(name,{}).get('tips',{}))
        t=T['out'] if fr>=6 else T['up'] if fr>=4 else [T['rest'][0]+(T['up'][0]-T['rest'][0])*fr/4,T['rest'][1]+(T['up'][1]-T['rest'][1])*fr/4]
      if t:cx,cy=x+t[0]*S,y+t[1]*S;d.line([cx-7,cy,cx+7,cy],fill=RED,width=3);d.line([cx,cy-7,cx,cy+7],fill=RED,width=3)
  d.text((20,H-40),'Parry, shield, drink, dodge and stunned have no rows yet: the game shows the idle frames for them.',fill=INK,font=f)
  out.save('docs/review/'+k+'.png')
for k in sys.argv[1:]:sheet(k)
