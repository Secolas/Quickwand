# Makes everything that is not a rival with PixelLab: item and spell icons, flying attacks, spell shapes, duel backgrounds.
#   python3 items.py gen [name...] [--seeds 3,7]    one 32 x 32 picture per seed -> raw/items/<name>_<seed>.png   (1 generation each)
#   python3 items.py shapes [id...] [--seed 3]      the stroke of each spell, drawn exactly, then painted as light -> raw/shapes/<id>_<seed>.png (1 each)
#   python3 items.py bg [id...] [--seeds 3,7]       one 384 x 192 backdrop per seed -> raw/bg/<id>_<seed>.png       (1 generation each)
#   python3 items.py sheet                          contact sheets of all of the above -> raw/sheet_*.png           (free)
#   python3 items.py build                          picks.json -> items.png + items.json, bg/<id>.png               (free)
# The key is never in a file: the environment's proxy adds it to requests for api.pixellab.ai.
import sys,os,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from make import call,wait,imgs,dec,enc,bal,HERE,RAW,PAR
LOOK='pixel art game item icon, one single object centred, chunky simple shapes, flat colours, very limited palette, retro handheld RPG'
FLY='pixel art magic attack effect sprite for a retro handheld RPG, one single object centred, chunky simple shapes, flat bright colours, very limited palette, an object, not a creature, no face, no eyes'
I={
 # potions
 'heal':'round glass potion flask with a cork, filled with glowing violet purple liquid, one small pink heart on the glass',
 'sleep':'tall slim glass potion bottle with a cork, filled with dark indigo blue liquid, a pale crescent moon on the label',
 'fire':'round glass flask with a cork, a bright orange flame burning inside the glass',
 'quick':'thin glass vial with a cork, filled with fizzing pale yellow liquid, a tiny yellow lightning bolt on the label',
 'bark':'squat glass jar with a cork, filled with thick mint green liquid, a strip of brown tree bark tied around it',
 # ingredients
 'water':'one big light blue water droplet with a white shine',
 'sunleaf':'one golden yellow leaf, glowing warm',
 'moth':'one small moth with open pale grey wings, seen from above',
 'cinder':'small pile of dark grey salt crystals with glowing orange embers in it',
 'sparkroot':'twisted yellow plant root with tiny white sparks',
 'ironbark':'chunk of dark grey brown tree bark with a metal iron shine',
 # wands
 'w_ash':'plain pale grey brown wooden magic wand, lying diagonally, tip pointing to the upper right',
 'w_willow':'thin light yellow green willow magic wand with one small green leaf at the handle, lying diagonally, tip pointing to the upper right',
 'w_oak':'thick dark brown oak magic wand with a knotted handle, lying diagonally, tip pointing to the upper right',
 'w_birch':'white silver birch magic wand with small dark bark marks and a violet glowing tip, lying diagonally, tip pointing to the upper right',
 'w_yew':'slim dark red brown magic wand with a carved spiral handle, lying diagonally, tip pointing to the upper right',
 'w_rowan':'warm orange brown magic wand with three red berries at the handle, lying diagonally, tip pointing to the upper right',
 'w_storm':'magic wand made of light blue glass crystal with a white glowing tip and a tiny lightning bolt, lying diagonally, tip pointing to the upper right',
 # Morph turns a rival into this for 2 s; a dark room on the map (2026-12-08)
 'toad':'small fat green toad sitting, seen from the front, big round yellow eyes, wide mouth, cute, full body',
 'n_dark':'arched stone doorway, completely black inside, a few grey cobwebs in the corners, front view',
 # chest
 'chest':'closed wooden treasure chest with iron bands and a big gold lock, front view',
 'chest_open':'open wooden treasure chest with the lid up, full of gold coins and bright yellow light, front view',
 # treasures
 'b_quick':'one brown leather glove with a small white feather wing on the wrist',
 'b_spark':'short wooden wand wrapped in crackling lilac electric sparks',
 'b_storm':'dark grey thunder cloud with a yellow lightning bolt under it',
 'b_frost':'large light blue ice crystal shard',
 'b_ember':'three glowing red orange hot coals',
 'b_shield':'round violet magic shield with a silver rim',
 'b_mend':'pair of red knitted mittens with a soft warm yellow glow',
 'b_brew':'small black iron cauldron bubbling over with violet potion',
 'b_steady':'brown leather belt pouch holding three corked potion vials',
 'b_heart':'shiny golden heart',
 'b_clover':'charm A: c_clover_3',
 'b_herbs':'charm A: c_herbs_3',
 'b_wick':'charm A: c_wick_3',
 'b_oil':'charm A: c_oil_3',
 'b_button':'charm A: c_button_3',
 'b_stone':'charm A: c_stone_3',
 'b_wind':'charm A: c_wind_3',
 'b_keen':'charm A: c_keen_3',
 'b_feather':'charm A: c_feather_3',
 'b_glove':'charm A: c_glove_3',
 # spells
 'spark':'four pointed white and lilac star, a spark of magic',
 'parry':'violet see-through magic dome shield, half a bubble',
 'frost':'light blue snowflake ice crystal',
 'storm':'bright yellow lightning bolt',
 'ember':'orange and red flame',
 'gust':'curled swirl of white and pale blue wind',
 'hex':'purple cursed eye inside a dark purple spiral swirl',
 'mirror':'silver hand mirror with shining pale blue glass',
 'mend':'bright green plus sign cross with two small leaves and sparkles, healing magic, no face',
 'unlock':'old golden key with a soft glow',
 # map
 'n_duel':'two crossed wooden magic wands with a white spark where they cross',
 'n_spell':'open spellbook with a violet cover and a glowing rune on the page',
 'n_potion':'black iron cauldron with green bubbling potion and steam',
 'n_dorm':'small wooden bed with a red blanket and a white pillow',
 'n_boss':'horned monster skull with glowing red eyes',
 'heart':'red heart with a white shine',
}
F={
 's_fire':'orange and yellow fireball comet, a glowing round ball of fire',
 's_twin':'small bright pink magic spark, a star shaped burst',
 's_hail':'sharp light blue icicle hailstone',
 's_curse':'dark purple swirling orb of sleep magic with a pale crescent moon in it',
 's_meteor':'large burning meteor rock wrapped in red and orange flames',
 's_rock':'plain round grey brown boulder rock with cracks',
 's_club':'big wooden club with iron studs, a troll weapon, lying diagonally',
 's_venom':'splash of bright green slime liquid, a blob with drips',
 's_gaze':'yellow glowing reptile eye with a black slit pupil',
 's_tail':'the pointed tip of a thick green scaly tail, curled like a whip, no head',
 's_claw':'three parallel white diagonal slash marks, a claw scratch',
 's_bite':'wide open wolf jaws with big white fangs and a red mouth',
 's_wing':'crescent shaped blade of white wind',
}
SIZE={'clopen':48,'clball':48,'case1':48,'case2':48,'case3':48,'s_meteor':48,'s_club':48,'s_tail':48,'s_bite':48,'chest':48,'chest_open':48}
BG_LOOK='pixel art background for a retro handheld RPG battle, straight-on view of the far wall, the bottom third is flat empty ground, dark muted colours, limited palette, no people, no characters, no text'
BG={
 'class':'empty duelling hall inside a wizard school: a long stone back wall with tall arched windows, bookshelves set into the wall, wall candles and one long hanging banner, and in front of the wall a wide open bare flagstone floor',   # nothing may stand on the floor: the game stretches the floor toward the player, and a prop standing on it turns into long streaks (his screenshot, 2026-12-05). Naming things to leave out ("no tables") made the model draw them.
 'cellar':'castle cellar under a wizard school, stone brick wall with low arches, wooden barrels and crates stacked along the wall, two torches',
 'well':'wizard school courtyard at night, an old round stone well in the middle, ivy covered stone walls, one lantern, green mist',
 'forest':'dark forest clearing at night, a huge full moon between tall pine trees, cold blue moonlight',
 'cup':'tournament duelling arena in a castle hall, wooden stands with orange and teal banners, a big silver trophy cup on a stand, bright torches',
 'hall':'old abandoned duelling hall, tall dusty windows, many lit candles, cobwebs, pale blue ghostly light',
 'tower':'top of a castle tower at dusk, stone battlements, a huge nest of branches, cloudy orange sky, mountains far away',
 'gate':'great iron gate in a castle wall seen from inside the yard, stone walls, burning torches, stormy dark red sky',
}
# The stroke of each spell, as the game recognises it (shapePts in index.html), start first.
SH={'up':[[.5,.9],[.5,.1]],'down':[[.5,.1],[.5,.9]],'side':[[.1,.5],[.9,.5]],'v':[[.12,.15],[.5,.88],[.88,.15]],'caret':[[.12,.85],[.5,.12],[.88,.85]],
 'zig':[[.08,.25],[.36,.8],[.64,.25],[.92,.8]],'ell':[[.25,.1],[.25,.85],[.85,.85]],'tri':[[.5,.1],[.9,.85],[.1,.85],[.5,.1]]}
import math
SH['circle']=[[.5+.4*math.sin(a/16*2*math.pi),.5-.4*math.cos(a/16*2*math.pi)] for a in range(17)]
SH['star']=[[.2,.9],[.5,.08],[.8,.9],[.08,.38],[.92,.38],[.2,.9]]
SH['spiral']=[[.5+(.06+.36*a/40)*math.cos(a/40*4*math.pi),.5+(.06+.36*a/40)*math.sin(a/40*4*math.pi)] for a in range(41)]
# the six strokes added 2026-12-08 (Bulwark, Lift, Undo, Smoke, Guardian, Muddle), the same points as shapePts() in index.html
SH.update({"eight":[[0.5,0.5],[0.445,0.422],[0.391,0.35],[0.339,0.288],[0.29,0.24],[0.244,0.21],[0.203,0.2],[0.167,0.21],[0.136,0.24],[0.112,0.288],[0.094,0.35],[0.084,0.422],[0.08,0.5],[0.084,0.578],[0.094,0.65],[0.112,0.712],[0.136,0.76],[0.167,0.79],[0.203,0.8],[0.244,0.79],[0.29,0.76],[0.339,0.712],[0.391,0.65],[0.445,0.578],[0.5,0.5],[0.555,0.422],[0.609,0.35],[0.661,0.288],[0.71,0.24],[0.756,0.21],[0.797,0.2],[0.833,0.21],[0.864,0.24],[0.888,0.288],[0.906,0.35],[0.916,0.422],[0.92,0.5],[0.916,0.578],[0.906,0.65],[0.888,0.712],[0.864,0.76],[0.833,0.79],[0.797,0.8],[0.756,0.79],[0.71,0.76],[0.661,0.712],[0.609,0.65],[0.555,0.578],[0.5,0.5]],"loop":[[0.08,0.92],[0.138,0.916],[0.196,0.906],[0.252,0.888],[0.306,0.864],[0.357,0.833],[0.406,0.797],[0.45,0.756],[0.49,0.71],[0.526,0.661],[0.556,0.609],[0.582,0.555],[0.602,0.5],[0.617,0.445],[0.626,0.391],[0.631,0.339],[0.63,0.29],[0.625,0.244],[0.616,0.203],[0.602,0.167],[0.586,0.136],[0.567,0.112],[0.546,0.094],[0.523,0.084],[0.5,0.08],[0.477,0.084],[0.454,0.094],[0.433,0.112],[0.414,0.136],[0.398,0.167],[0.384,0.203],[0.375,0.244],[0.37,0.29],[0.369,0.339],[0.374,0.391],[0.383,0.445],[0.398,0.5],[0.418,0.555],[0.444,0.609],[0.474,0.661],[0.51,0.71],[0.55,0.756],[0.594,0.797],[0.643,0.833],[0.694,0.864],[0.748,0.888],[0.804,0.906],[0.862,0.916],[0.92,0.92]],"wave":[[0.08,0.5],[0.106,0.543],[0.133,0.584],[0.159,0.622],[0.185,0.656],[0.211,0.683],[0.237,0.703],[0.264,0.716],[0.29,0.72],[0.316,0.716],[0.343,0.703],[0.369,0.683],[0.395,0.656],[0.421,0.622],[0.448,0.584],[0.474,0.543],[0.5,0.5],[0.526,0.457],[0.552,0.416],[0.579,0.378],[0.605,0.344],[0.631,0.317],[0.657,0.297],[0.684,0.284],[0.71,0.28],[0.736,0.284],[0.762,0.297],[0.789,0.317],[0.815,0.344],[0.841,0.378],[0.867,0.416],[0.894,0.457],[0.92,0.5]],"ess":[[0.717,0.185],[0.692,0.155],[0.661,0.129],[0.625,0.108],[0.586,0.093],[0.543,0.083],[0.5,0.08],[0.457,0.083],[0.414,0.093],[0.375,0.108],[0.339,0.129],[0.308,0.155],[0.283,0.185],[0.265,0.218],[0.254,0.254],[0.25,0.29],[0.254,0.326],[0.265,0.362],[0.283,0.395],[0.308,0.425],[0.339,0.451],[0.375,0.472],[0.414,0.487],[0.457,0.497],[0.5,0.5],[0.5,0.5],[0.543,0.503],[0.586,0.513],[0.625,0.528],[0.661,0.549],[0.692,0.575],[0.717,0.605],[0.735,0.638],[0.746,0.674],[0.75,0.71],[0.746,0.746],[0.735,0.782],[0.717,0.815],[0.692,0.845],[0.661,0.871],[0.625,0.892],[0.586,0.907],[0.543,0.917],[0.5,0.92],[0.457,0.917],[0.414,0.907],[0.375,0.892],[0.339,0.871],[0.308,0.845],[0.283,0.815]],"cee":[[0.765,0.127],[0.712,0.111],[0.657,0.102],[0.602,0.1],[0.547,0.107],[0.493,0.121],[0.442,0.142],[0.394,0.17],[0.351,0.204],[0.313,0.244],[0.28,0.289],[0.254,0.338],[0.235,0.39],[0.224,0.444],[0.22,0.499],[0.224,0.555],[0.235,0.609],[0.254,0.661],[0.28,0.71],[0.312,0.755],[0.35,0.795],[0.393,0.83],[0.441,0.858],[0.492,0.879],[0.546,0.893],[0.601,0.9],[0.656,0.898],[0.711,0.89],[0.764,0.873]],"em":[[0.1,0.9],[0.25,0.1],[0.5,0.62],[0.75,0.1],[0.9,0.9]]})
os.makedirs(os.path.join(RAW,'items'),exist_ok=True);os.makedirs(os.path.join(RAW,'shapes'),exist_ok=True);os.makedirs(os.path.join(RAW,'bg'),exist_ok=True)
# three more (2026-12-08, from his wand-motion charts): an X in one line, a four-leaf loop, a circle with a line through it
SH['cross']=[[.14,.14],[.86,.86],[.86,.14],[.14,.86]]
SH['clover']=[[.5+.42*math.cos(2*a/64*2*math.pi)*math.cos(a/64*2*math.pi),.5+.42*math.cos(2*a/64*2*math.pi)*math.sin(a/64*2*math.pi)] for a in range(65)]
SH['phi']=[[.46,.96]]+[[.56+.34*math.cos(-1.9-i/30*5.6),.42+.3*math.sin(-1.9-i/30*5.6)] for i in range(31)]   # as he draws it
SH['rell']=[[.12,.2],[.8,.2],[.8,.9]]   # reverse L, Disarm
SH['ell']=[[.2,.9],[.2,.15],[.85,.15]]   # ┌, Blast (an L any way round reads the same; 2026-12-08)
SH['box']=[[.15,.15],[.85,.15],[.85,.85],[.15,.85],[.15,.15]]   # square, Morph
SH['stun']=[[.78,.14],[.18,.86],[.88,.86]]   # slanted corner, Reveal (Stupefy's stroke, his request 2026-12-08)
SH['dub']=[[.1,.12],[.27,.9],[.5,.4],[.73,.9],[.9,.12]]   # W, like two fangs: Viper (2026-12-08)
_f=math.acos(.31/.56);SH['drop']=[[.5,.06]]+[[.5-.31*math.sin(_f+i/24*(2*math.pi-2*_f)),.62-.31*math.cos(_f+i/24*(2*math.pi-2*_f))] for i in range(25)]+[[.5,.06]]   # a water drop from its point: Soak (2026-12-08), the same points as shapePts('drop')
def pixen(desc,w,h,seed,nobg=True,detail='low detail'):
    b=dict(description=desc,image_size=dict(width=w,height=h),outline='single color black outline',detail=detail,no_background=nobg,seed=seed)
    if nobg:b['view']='side'
    return dec(imgs(wait(call('POST','/create-image-pixen',b)),[])[0])
# Drafts: pictures shown to him before they are in the game. Not in the build (items.png) until he picks one and it moves into I.
DRAFT={
 'candle':'one tall straight cream white wax candle standing upright in a small round brass candle holder with a handle, a small bright orange flame on top, a few wax drips, front view',
 'seal':'one round wax seal, a thick disc of dark red sealing wax with uneven melted edges, a wand and star pressed into its middle, front view',
 'sealm':'one round school medal seal, a flat bronze disc with a raised rim and a pressed wand and star in its middle, a short ribbon under it, front view',
 'firedoor':'one small stone fireplace seen from the front, with tall bright magic flames inside it shaped like an arched doorway, sparks rising, a stone mantel on top',
 'tcoin':'one round gold charm coin with a green four-leaf clover pressed into its middle and a thin bright rim, front view',
 'torb':'one small round glass orb with a glowing green four-leaf clover floating inside it and a thin gold band round its middle, front view',
 'tlocket':'one small round closed bronze locket with a green four-leaf clover on its lid and a tiny clasp, front view',
 'clopen':'one big glowing four-leaf clover seen from the front, four round heart-shaped bright green leaves spread wide open around a small gold centre, soft green glow, no stem',
 'clball':'one round magic ball made of four bright green clover leaves folded shut and overlapping like a closed flower bud, thin gold glowing seams between the leaves, front view',
 'case1':'one small closed travel suitcase of deep green leather with gold corners and a glowing green four-leaf clover lock on its front, a short handle on top, front view',
 'case2':'one small closed magic trunk case of dark blue wood with silver bands and a round gold clover seal glowing on its lid, a short handle on top, front view',
 'case3':'one small closed wizard satchel case of plum purple cloth with brass clasps and a bright green four-leaf clover charm hanging from its lock, front view',
 'c_clover':'one small gold charm pendant shaped like a green four-leaf clover on a tiny gold ring, front view',
 'c_herbs':'one small brown cloth drawstring pouch with green herb leaves and a little flower poking out of the top, front view',
 'c_wick':'one short thick cream candle with a long slow tiny blue flame and a coil of spare wick wrapped round its base, front view',
 'c_oil':'one small round glass flask of golden lamp oil with a cork and a tiny glowing light inside, front view',
 'c_button':'one big round dark iron coat button with four holes and a red thread through them, front view',
 'c_stone':'one small smooth grey pebble with a hole through its middle and a faint green glow, front view',
 'c_wind':'one small swirl of pale white wind with a single green leaf caught in it, front view',
 'c_keen':'one small round brass magnifying monocle lens with a bright glint on the glass, front view',
 'c_feather':'one single long white feather with a pale blue tip, drawn diagonally, front view',
 'c_glove':'one small brown leather glove with a sticky golden honey glow on its palm, front view',
 'candle_stub':'one very short melted candle stub in a small round brass candle holder with a handle, a tiny orange flame, a puddle of melted wax, front view',
}
def one(job):
    kind,name,seed=job
    try:
        if kind=='item':
            p=os.path.join(RAW,'items','%s_%d.png'%(name,seed))
            if os.path.exists(p):return
            s=SIZE.get(name,32);d=(I[name]+', '+LOOK) if name in I else (DRAFT[name]+', '+LOOK) if name in DRAFT else (F[name]+', '+FLY)
            pixen(d,s,s,seed).save(p)
        elif kind=='bg':
            p=os.path.join(RAW,'bg','%s_%d.png'%(name,seed))
            if os.path.exists(p):return
            pixen(BG[name]+', '+BG_LOOK,384,192,seed,nobg=False,detail='medium detail').save(p)
        elif kind=='shape':
            p=os.path.join(RAW,'shapes','%s_%d.png'%(name,seed))
            if os.path.exists(p):return
            r=wait(call('POST','/edit-image-pixen',dict(image=enc(stroke(name)),description='turn the white line into a glowing trail of magic light, pale violet with a bright white core and tiny sparkles along it, keep the exact same shape and position of the line, keep the round dot at its start',seed=seed,no_background=True)))
            dec(imgs(r,[])[0]).save(p)
        print('ok',kind,name,seed,flush=True)
    except Exception as e:print('FAILED',kind,name,seed,str(e)[:300],flush=True)
def stroke(name,n=64):
    im=Image.new('RGBA',(n,n),(0,0,0,0));d=ImageDraw.Draw(im);pts=[(6+p[0]*(n-12),6+p[1]*(n-12)) for p in SH[name]]
    d.line(pts,fill=(255,255,255,255),width=5,joint='curve');x,y=pts[0];d.ellipse([x-6,y-6,x+6,y+6],fill=(255,255,255,255));return im
def plain(name,n=64):
    """A stroke icon drawn here instead of by PixelLab, in the same colours (violet edge, pale band, white core, a dot at the start). For the star:
    PixelLab turned the five crossing lines into the outline of a star, which is not what you draw (his note, 2026-12-10: "drawn as stars properly with lines")."""
    pts=[(4+p[0]*(n-8),4+p[1]*(n-8)) for p in SH[name]];im=Image.new('RGBA',(n,n),(0,0,0,0));d=ImageDraw.Draw(im)
    for w,c in ((6,(182,130,246,255)),(4,(235,182,251,255)),(2,(255,255,255,255))):
        d.line(pts,fill=c,width=w,joint='curve')
        for x,y in pts:d.ellipse([x-w/2,y-w/2,x+w/2,y+w/2],fill=c)   # round the points of the star
        x,y=pts[0];r=w/2+3;d.ellipse([x-r,y-r,x+r,y+r],fill=c)
    return im
def run(jobs):
    print('balance',bal(),'jobs',len(jobs),flush=True)
    with ThreadPoolExecutor(PAR) as ex:list(ex.map(one,jobs))
    print('balance',bal(),flush=True)
def sheet():
    def grid(files,cell,scale,cols,out,bgc=(42,44,60,255)):
        if not files:return
        rows=(len(files)+cols-1)//cols;W=cols*(cell[0]*scale+8)+8;H=rows*(cell[1]*scale+22)+8;im=Image.new('RGBA',(W,H),bgc);d=ImageDraw.Draw(im)
        for i,f in enumerate(files):
            x=8+(i%cols)*(cell[0]*scale+8);y=8+(i//cols)*(cell[1]*scale+22);a=Image.open(f).convert('RGBA');a=a.resize((a.width*scale*cell[0]//max(a.width,1),a.height*scale*cell[1]//max(a.height,1)),Image.NEAREST) if a.width!=cell[0] else a.resize((a.width*scale,a.height*scale),Image.NEAREST)
            im.alpha_composite(a,(x,y));d.text((x,y+cell[1]*scale+4),os.path.basename(f)[:-4],fill=(255,255,255,255))
        im.save(out);print(out,im.size)
    d=os.path.join(RAW,'items');names=sorted([f for f in os.listdir(d) if f.rsplit('_',1)[0] not in DRAFT],key=lambda f:(list(I).index(f.rsplit('_',1)[0]) if f.rsplit('_',1)[0] in I else 100+list(F).index(f.rsplit('_',1)[0]),f))
    fs=[os.path.join(d,f) for f in names]
    for k in range(0,len(fs),48):grid(fs[k:k+48],(32,32),3,8,os.path.join(RAW,'sheet_items%d.png'%(k//48)))
    d=os.path.join(RAW,'shapes');grid([os.path.join(d,f) for f in sorted(os.listdir(d))],(64,64),2,5,os.path.join(RAW,'sheet_shapes.png'),(20,21,30,255))
    d=os.path.join(RAW,'bg');grid([os.path.join(d,f) for f in sorted(os.listdir(d))],(384,192),1,2,os.path.join(RAW,'sheet_bg.png'))
def build():
    P=json.load(open(os.path.join(HERE,'picks.json')));names=list(I)+list(F);cols=8;rows=(len(names)+cols-1)//cols
    at=Image.new('RGBA',(cols*48,rows*48),(0,0,0,0))
    for i,n in enumerate(names):
        a=Image.open(os.path.join(RAW,'items','%s_%d.png'%(n,P['items'].get(n,3)))).convert('RGBA');bb=a.getbbox() or (0,0,a.width,a.height);a=a.crop(bb)
        at.alpha_composite(a,((i%cols)*48+(48-a.width)//2,(i//cols)*48+(48-a.height)//2))
    at.quantize(255,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(os.path.join(HERE,'items.png'),optimize=True)
    # the strokes, in the order SHAPE_IDS has in index.html
    order=['up','down','side','v','caret','zig','ell','tri','circle','spiral','star','eight','loop','wave','ess','cee','em','cross','clover','phi','rell','stun','box','dub','drop'];sh=Image.new('RGBA',(64*len(order),64),(0,0,0,0))
    for i,n in enumerate(order):sh.alpha_composite(Image.open(os.path.join(RAW,'shapes','%s_%d.png'%(n,P.get('shapes',{}).get(n,3)))).convert('RGBA'),(i*64,0))
    sh.quantize(63,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(os.path.join(HERE,'shapes.png'),optimize=True)
    os.makedirs(os.path.join(HERE,'bg'),exist_ok=True)
    for n,v in P['bg'].items():
        a=Image.open(os.path.join(RAW,'bg','%s_%d.png'%(n,v['seed']))).convert('RGB')
        a.quantize(96,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).save(os.path.join(HERE,'bg',n+'.png'),optimize=True)
    # the numbers the game needs, written into index.html
    big=[n for n in names if SIZE.get(n,32)>32];f=os.path.join(HERE,'..','index.html');h=open(f).read()
    pix='const PIX='+json.dumps({'cols':cols,'rows':rows,'big':big,'names':names},separators=(',',':'))+';'
    bgs='const BGS='+json.dumps({n:{k:x for k,x in v.items() if k!='seed'} for n,v in P['bg'].items()},separators=(',',':'))+';'
    import re
    h,n1=re.subn(r'const PIX=\{.*?\};',lambda m:pix,h,count=1);h,n2=re.subn(r'const BGS=\{.*?\};',lambda m:bgs,h,count=1);assert n1==1 and n2==1,(n1,n2)
    open(f,'w').write(h)
    print('built',len(names),'items',os.path.getsize(os.path.join(HERE,'items.png')),'bytes; shapes',os.path.getsize(os.path.join(HERE,'shapes.png')),'; bg',sum(os.path.getsize(os.path.join(HERE,'bg',x)) for x in os.listdir(os.path.join(HERE,'bg'))))
if __name__=='__main__':
    a=sys.argv[1:];cmd=a[0];seeds=[3,7]
    if '--seeds' in a:i=a.index('--seeds');seeds=[int(x) for x in a[i+1].split(',')];a=a[:i]+a[i+2:]
    if '--seed' in a:i=a.index('--seed');seeds=[int(a[i+1])];a=a[:i]+a[i+2:]
    ids=a[1:]
    if cmd=='gen':run([('item',n,s) for n in (ids or list(I)+list(F)) for s in seeds])
    elif cmd=='bg':run([('bg',n,s) for n in (ids or list(BG)) for s in seeds])
    elif cmd=='shapes':run([('shape',n,s) for n in (ids or list(SH)) for s in seeds[:1]])
    elif cmd=='plain':   # python3 items.py plain star -> raw/shapes/star_5.png (free); then set picks.json shapes.star to 5
        for n in ids:plain(n).save(os.path.join(RAW,'shapes','%s_5.png'%n));print('plain',n)
    elif cmd=='sheet':sheet()
    elif cmd=='build':build()
