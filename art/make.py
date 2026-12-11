# Makes the rivals' pictures and animations with PixelLab, in the look approved for Pip (2026-12-04).
#   python3 make.py base <id...> [--seeds 3,7]   one front-facing picture per seed  -> raw/<id>/base<seed>.png   (1 generation each)
#   python3 make.py anim <id...> [--clips a,b]   the 7 clips from raw/<id>/base.png -> raw/<id>/<clip>.png       (1 generation each)
#   python3 make.py build <id...>                one sheet per rival -> <id>.png, and its numbers -> meta.json   (free)
# The key is never in a file: the environment's proxy adds it to requests for api.pixellab.ai.
import sys,os,io,json,time,base64,threading,urllib.request,urllib.error
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
API='https://api.pixellab.ai/v2';HERE=os.path.dirname(os.path.abspath(__file__));RAW=os.path.join(HERE,'raw')
PAR=int(os.environ.get('PAR','3'))
def call(method,path,body=None):
    for attempt in range(60):
        req=urllib.request.Request(API+path,method=method,data=json.dumps(body).encode() if body is not None else None,headers={'Authorization':'Bearer proxy','Content-Type':'application/json'})
        try:
            with urllib.request.urlopen(req,timeout=600) as r:return json.loads(r.read())
        except urllib.error.HTTPError as e:
            msg=e.read()[:400]
            if e.code in(429,500,502,503,504):time.sleep(6+attempt);continue
            raise RuntimeError('HTTP %d %s'%(e.code,msg))
        except (urllib.error.URLError,TimeoutError,ConnectionError) as e:time.sleep(5);continue
    raise RuntimeError('gave up '+path)
def wait(r):
    jid=r.get('background_job_id')
    while jid:
        time.sleep(4);r=call('GET','/background-jobs/'+jid)
        if r.get('status')=='completed':break
        if r.get('status') in('failed','cancelled'):raise RuntimeError(json.dumps(r)[:400])
    return r
def imgs(o,out):
    if isinstance(o,dict):
        if isinstance(o.get('base64'),str) and len(o['base64'])>100:out.append(o['base64'])
        for v in o.values():imgs(v,out)
    elif isinstance(o,list):
        for v in o:imgs(v,out)
    return out
dec=lambda b:Image.open(io.BytesIO(base64.b64decode(b.split(',',1)[-1]))).convert('RGBA')
def enc(im):
    b=io.BytesIO();im.save(b,'PNG');return {'type':'base64','format':'png','base64':base64.b64encode(b.getvalue()).decode()}
bal=lambda:call('GET','/balance')['subscription']['generations']

LOOK='retro handheld RPG battle sprite, chunky simple shapes, flat colours, very limited palette'
HUMAN='realistic body proportions, small head, tall and slim, front view, body and face turned straight toward the camera, looking directly at the viewer, symmetrical stance, both eyes visible, standing upright, full body, '+LOOK
BEAST='front view, facing the camera, looking directly at the viewer, full body, '+LOOK
# kind: wand | staff | beast.  size = the picture; it stands in the middle of a 64 x 64 frame, `up` pixels above the bottom.
C={
 'bram':dict(kind='wand',p='he',size=(32,48),who='teenage wizard school student, stocky boy with short brown hair, long brown cloak with amber gold trim, confident grin',hold='holding a plain short oak wand in one hand down at his side'),
 'odile':dict(kind='wand',p='she',size=(32,48),who='teenage wizard school student, girl with long dark plum hair in a braid over one shoulder, long plum purple cloak with pink trim, proud look',hold='holding a long pale silver wand in one hand down at her side'),
 'voss':dict(kind='wand',p='he',size=(32,52),who='older teenage wizard school student, tall boy with slicked back black hair, long slate blue duelling coat with light blue trim, smug look',hold='holding a polished black wand in one hand down at his side'),
 'kaja':dict(kind='wand',p='she',size=(32,48),who='teenage wizard student from the far north, girl with pale blond braids, teal cloak with a white fur collar and ice blue trim, calm look',hold='holding a pale ice blue wand in one hand down at her side'),
 'idris':dict(kind='wand',p='he',size=(32,48),who='teenage wizard student from the desert, boy with dark brown skin and short curly black hair, sand coloured cloak with gold trim and a gold sash, friendly smile',hold='holding a short cedar wand in one hand down at his side'),
 'raider':dict(kind='wand',p='he',size=(32,52),who='masked bandit wizard, adult, dark red hood up, black cloth mask over the mouth and nose, dark leather coat, ready stance',hold='holding a cracked short wand in one hand down at his side'),
 'vell':dict(kind='staff',p='he',size=(36,56),who='wizard teacher, thin adult man with a pointed dark red wizard hat and a short black beard, long navy blue robe with dark red trim, cold stare',hold='holding a tall wooden staff upright in one hand, the staff standing on the ground beside him'),
 'wren':dict(kind='staff',p='she',size=(36,56),who='headmistress of a wizard academy, tall elderly woman with silver hair in a high bun, long black robe with gold trim and a gold star clasp, stern look',hold='holding a tall black staff with a gold cap upright in one hand, the staff standing on the ground beside her'),
 'sorrel':dict(kind='staff',p='he',size=(36,56),who='wizard potions teacher, plump cheerful adult man with a teal pointed wizard hat, dark teal robe, stained leather apron, small potion bottles on his belt',hold='holding a tall wooden staff with a copper cap upright in one hand, the staff standing on the ground beside him'),
 'quill':dict(kind='staff',p='she',size=(36,52),who='old wizard runes teacher, small old woman with a long white braid and a wide brim olive green hat, olive brown robe with pale yellow rune marks, sharp eyes',hold='holding a tall wooden staff carved with runes upright in one hand, the staff standing on the ground beside her'),
 'ghost':dict(kind='staff',p='he',size=(36,56),up=3,who='ghost of an old duellist wizard, man, whole body see-through pale blue grey, tattered old-fashioned long coat, hollow dark eyes, floating above the ground, legs fading into mist',hold='holding a tall pale ghostly staff upright in one hand'),
 'vellk':dict(kind='staff',p='he',size=(36,56),who='raider king wizard, older thin man with a grey beard and a scar across one cheek, dark iron crown, tattered dark red cloak over black leather armour, fierce look',hold='holding a tall staff wrapped in red cloth upright in one hand, the staff standing on the ground beside him'),
 'imp':dict(kind='beast',size=(32,36),who='small fire imp creature, red orange skin, little horns, small bat wings, glowing yellow eyes, tail with a burning tip, wide grin, standing on two legs',
   up_a='it rears back, puffs up its chest and raises both claws above its head, a ball of fire growing between its claws',out_a='it hurls the ball of fire straight at the camera, lunging toward the viewer with a big bright orange flash, then settles back',
   sleep='it curls up and falls asleep where it stands, eyes closed, wings folded',beaten='it is defeated: it collapses flat on the ground, eyes shut, and the flame on its tail goes out',cheer='it wins: it cackles and hops with joy, claws in the air'),
 'wisp':dict(kind='beast',size=(32,40),up=6,who='floating ghostly wisp creature, pale blue glowing ball of mist with hollow dark eyes and a long trailing tail of mist, eerie',
   up_a='it swells up larger and brighter, its hollow eyes glow, pale mist gathers in front of it',out_a='it surges forward at the camera with its mouth wide open and a big bright pale flash, then shrinks back to where it was',
   sleep='it falls asleep in the air: its eyes close, its glow dims and it sinks a little and sways',beaten='it is defeated: it fades and shrinks into a few thin wisps of mist near the ground',cheer='it wins: it spins in a happy loop and glows brighter'),
 'troll':dict(kind='beast',size=(56,60),who='huge cellar troll, grey green skin, small head, two tusks, big belly, ragged loincloth, holding a big wooden club in one hand',
   up_a='it grips its big wooden club with both hands and pulls it back over its shoulder, leaning back and roaring with its mouth wide open, and holds that pose',out_a='it swings the club down hard toward the camera, the club head huge in the foreground with a big bright impact flash, then stands the club back at its side',
   sleep='it falls asleep on its feet: its eyes close, its head droops, the club hangs loose and it sways and snores',beaten='it is defeated: it drops its club, falls to its knees and slumps forward, eyes shut',cheer='it wins: it beats its chest and roars, shaking its club in the air'),
 'serpent':dict(kind='beast',size=(52,48),who='giant dark teal serpent with a tan belly, thick body coiled on the ground, neck and hooded head raised, yellow eyes, red forked tongue, fangs',   # no well in the picture (his note, 2026-12-05: "serpent in well is weird"); the base is a pick from generate-with-style-v2 with Pip, Odile and Bram as the style
   up_a='it rears up taller, pulls its head back, spreads its hood wide and opens its mouth wide showing its fangs, its eyes glowing bright yellow, and holds that pose',out_a='it strikes forward at the camera, its head lunging toward the viewer with fangs bared and a big bright flash, then pulls back to its coil',
   sleep='it falls asleep: its eyes close, its hood folds and its head sinks down to rest on its coils',beaten='it is defeated: its eyes close, its whole body goes limp and its head drops and lies flat on the ground in front of its coils, tongue hanging out',cheer='it wins: it rises tall, sways from side to side and hisses with its tongue flicking'),
 'wolf':dict(kind='beast',size=(60,48),who='huge grey wolf on four legs, snarling, glowing yellow eyes, silver fur, head lowered',
   up_a='it drops its chest almost to the ground and pulls back onto its hind legs like a spring, its jaws opening wide and its eyes blazing bright yellow, and stays in that pose',out_a='it leaps straight at the camera: its head and open jaws get much bigger and closer to the viewer with a big bright white flash, then it lands back in place',
   sleep='it lies down, puts its head on its paws and falls asleep, eyes closed',beaten='it is defeated: it collapses onto its side and lies still, eyes shut',cheer='it wins: it throws its head back and howls',
   # one clip per attack (his question, 2026-12-05: "does the wolf jump to me scratching or bite?"). zoom = how much the game also grows it toward the player at the strike
   moves={'lunge':dict(zoom=0.25,up_a='it lifts one front paw high up beside its head with the claws out and spread, pulling the paw back ready to slash, its weight on the other three legs, eyes fixed on the viewer, and holds the paw up in that pose',   # his note 2026-12-09: "the wolf is getting ready the paw then attack which throws a claw" (the pounce it replaces: raw/wolf/alt/lunge_*_pounce.png)
                     out_a='it slashes with the raised front paw: the paw swipes hard across and down in front of its chest toward the viewer with the claws spread, a fast claw swipe, then it puts the paw back on the ground and stands on all four legs, only the wolf, no slash marks, no streaks, no effects'),
          'bite':dict(zoom=0.4,out_a='it thrusts its head straight at the camera with its jaws wide open, showing all its fangs very close to the viewer, then snaps its jaws shut hard, then pulls its head back'),
          'howl':dict(up_a='it lifts its head, points its muzzle straight up at the sky and takes a deep breath, its chest swelling, and stays in that pose',
                      out_a='its head is thrown back, muzzle pointing straight up, howling with its mouth open, it holds the howl, then lowers its head again and faces the viewer, only the wolf, no rings, no symbols, no moon')}),
 # the practice dummy in Spell class (his idea, 2026-12-09): only idle, hurt and beaten are made; the other rows reuse idle
 'dummy':dict(kind='beast',size=(32,48),who='wooden training dummy for spell practice in a wizard school, a burlap sack body stuffed with straw and a round burlap sack head with a simple stitched face, a red and white round target painted on its chest, a wooden crossbar through its shoulders for arms, standing on one wooden post fixed in a small wooden cross stand, no legs, no wand',
   idle='it stands still on its post and sways very slightly, a few straws stick out',hurt='it is hit hard by a spell: it rocks back on its post, a puff of straw bursts from its chest, then it swings back upright',
   beaten='it is knocked over: it tips backwards off its stand and falls flat on the ground, straw spilling out'),
 'drake':dict(kind='beast',size=(60,60),who='fierce adult dragon, lean and muscular, dark crimson scales with a dull ember orange belly, narrow glowing yellow eyes, long sharp horns, jaws open in a snarl showing fangs, big tattered wings spread wide, crouching on four clawed legs ready to strike, menacing, dark muted colours, not cute',
   up_a='it rears up, spreads its wings wide and draws its head back, fire glowing in its open mouth',out_a='it thrusts its head forward at the camera and breathes a burst of bright fire straight toward the viewer, then closes its mouth',
   sleep='it folds its wings, lowers its head to the ground and falls asleep, eyes closed',beaten='it is defeated: it collapses on the ground with its wings limp, eyes shut',cheer='it wins: it spreads its wings and roars at the sky with a puff of fire'),
}
# His review of the Year 3 to 7 sheets (2026-12-09): clips redone (the replaced ones are in raw/<id>_rev1/)
C['kaja'].update(cheer_up=1,cheer='she wins: she smiles and keeps her wand held high in the same hand, shaking it a little in triumph with a few sparks at its tip, her other arm stays down at her side')
C['kaja']['hurt']='she is hit hard, flinches backwards, her head jerks back and her eyes squeeze shut, then she steadies again; no halo, no aura, no glow, nothing around her head'
C['idris'].update(cheer_up=1,cheer='he wins: he grins and keeps his wand held high in the same hand, shaking it a little in triumph with a few sparks at its tip, his other arm stays down at his side')
C['ghost'].update(cheer='he wins: he nods slowly and lifts his staff a little, a faint glow at its top, his mouth stays closed the whole time, calm and proud')
C['wisp'].update(cheer='it wins: it bobs up and down happily and glows a little brighter, its mouth stays closed the whole time, nothing appears above its head')
C['serpent'].update(hurt='it is hit hard: it recoils, its head jerks back and it hisses with its jaws open showing two long thin white snake fangs and its forked tongue, then it coils again',
  idle='it sways its head slowly from side to side and flicks its forked tongue, both eyes stay open the whole time, no blinking',
  # venom and gaze got their own wind-up and strike on 2026-12-10 (his note: "serpent spit icon stone, need animation atk instead icon"); the game draws what flies
  moves={'venom':dict(up_a='it pulls its head far back and up like a cobra about to strike, its neck arched back, and opens its jaws very wide showing two long thin white fangs, and holds that pose with its mouth wide open, eyes fixed on the viewer',
                      out_a='it thrusts its head forward and down toward the viewer with a hard jerk, jaws still wide open, then snaps its mouth shut and lifts its head back upright. Only the serpent itself: nothing comes out of its mouth, no spit, no splash, no spray, no sparks, no star, no flash, no effects'),   # first takes (raw/serpent/alt/*_1.png): the wind-up hardly moved and the strike had a star and a splash drawn at the mouth
         'gaze':dict(up_a='it rises up much taller, stretching its neck straight up until its head is near the top of the picture, spreads its hood out wide, and both its eyes turn into big bright glowing yellow circles; it holds that pose, tall and very still, eyes shining, mouth shut',
                     out_a='tall and still with its hood spread wide, both its eyes flash blinding bright yellow white, wide open, staring straight at the viewer, then the glow fades and it sinks back down into its coil. Only the serpent, mouth shut, no beams, no rays, no rings, no effects'),
         'tail':dict(up_a='it lifts the end of its tail high up beside its head, the tail tip curled back ready to whip, and holds that pose',
                     out_a='it whips the end of its tail forward at the camera in a fast arc with a big bright white flash at the tip, then pulls the tail back into its coil')})
C['wolf'].update(sleep='it lies down flat on its belly, rests its head on its front paws and falls asleep, eyes closed, its tail stays curled flat on the ground beside it',
  cheer='it wins: it lifts its head and howls, its tail stays low and still behind it')
# Entrances and dodges (his request, 2026-12-09: "rivals walking normally to duel, wolf running to show up, troll when walk the view
# shake, dragon can fly to land", "we need pixel for avoid as well"). Extra clips, each one more row on the sheet (meta rows):
#   walk / run: a loop toward the viewer, the game brings the rival in from the back of the room; fly: hovering on beating wings;
#   dodge: a quick hop aside and back. 1 generation each.
# the wild rat (his pick A, 2026-12-11: art/raw/style/rat4f_6.png): a wild creature for Tame, not a rival yet. Clips for the catch (eat, alert, flee) and a fight (bite)
C['rat']=dict(kind='beast',size=(48,48),moves={'gnaw':dict(zoom=0.3)},   # the bite jumps at you like the wolf's (his ask, 2026-12-10); gnaw_strike.png = the v2 bite
  who='big brown rat on four legs, prowling low, long bare tail, beady eyes, pink nose and ears',
  up_a='it crouches low on all four legs, pulls its head back and bares its two long front teeth, its eyes fixed on the viewer, and holds that pose',out_a='it lunges forward at the viewer and bites, its open mouth with two long front teeth snapping shut, then it hops back to where it was, only the rat, no marks, no effects',
  hurt='it is hit and braces: it flinches back, ducks its head and curls its tail around itself, eyes squeezed shut, mouth shut, then steadies again',
  beaten='it is defeated: it rolls onto its side and lies still, eyes shut',sleep='it curls up into a ball on the ground with its tail around it and falls asleep, eyes closed',
  cheer='it wins: it rises up on its hind legs and squeaks, its whiskers twitching',
  extra={'eat':'it sits up on its hind legs holding a small piece of food in its front paws and nibbles it quickly, its cheeks moving, then drops back onto four legs',
         'alert':'it freezes and lifts its head high, sniffing the air, its whiskers twitching, its eyes wide and watching the viewer, then it lowers its head again',
         'flee':'it gets a fright, jumps up and spins round and scurries quickly away out of sight to the side, then comes back to where it was'})
C['pip']=dict(kind='wand',p='he',size=(32,48),who='young wizard school student, nervous first year boy',hold='holding a short wand in one hand down at his side')   # only for extra clips: Pip's sheet is made by pip_anim.py, base = pip-base.png
# The duelling salute before the countdown ends (his request, 2026-12-09: "when they start getting ready, the wand in front of the face"). 1 generation each.
for k in ['pip','bram','odile','voss','kaja','idris','raider','vell','wren','sorrel','quill','ghost','vellk']:
    c=C[k];p=c.get('p','he');P={'he':'his','she':'her','it':'its'}[p]
    C[k].setdefault('extra',{})['salute']=(p+' lifts '+P+' wand and holds it straight up in front of '+P+' face, the wand upright close to '+P+' nose with the tip pointing at the sky, a formal duelling salute, '+p+' holds it there, then lowers it to '+P+' side again') if c['kind']=='wand' else \
        (p+' lifts '+P+' staff off the ground and holds it upright in front of '+P+' face with one hand, a formal duelling salute, '+p+' holds it there, then stands it back on the ground beside '+P+' again')
# Teachers who arrive as an animal and change back (his request, 2026-12-09; Wren in her welcome and her duel): a wren for Headmistress Wren,
# an owl for Prof. Quill. Only a base and a fly clip each; the clip is packed into fx.png (entry.py), not a sheet of their own.
C['wrenbird']=dict(kind='beast',size=(32,32),who='small round brown wren songbird with a short upturned tail and a pale cream belly, flying with its wings spread wide, small black eyes',extra={'fly':'it flies in place flapping its wings quickly, its wings beat fully down and fully up again, its body stays in place'})
C['owl']=dict(kind='beast',size=(36,32),who='small tawny brown owl with big round yellow eyes and short ear tufts, flying with its wings spread wide, pale speckled chest',extra={'fly':'it flies in place flapping its wide wings slowly, its wings beat fully down and fully up again, its body stays in place'})
# (2026-12-09, later) the front-facing walk, run and stomp clips were replaced by side views made by side.py (swalk, turn; drake land); old clips in raw/<id>_rev1/
# Pip-look wolf (2026-12-09): the lunge strike drew white slash marks over the wolf and the howl strike drew rings over its head (the game draws the claw and the sound rings itself): both redone, old ones in raw/wolf/alt/.
# The howl strike starts from howl_raise frame 5 (head up), not its last frame, which lost the white mane: made by hand with side.anim, see CLAUDE.md.
C['wolf']['extra']={'dodge':'it dodges: it springs quickly to one side out of the way with all four legs, then hops straight back to where it stood'}
C['drake']['extra']={'fly':'(made by side.py history, 2026-12-09: a side view flying loop from raw/drake/flyside.png; do not regenerate from the front picture)',
  'block':'(his pick, 2026-12-10: mad.py cover2 take B, raw/drake/hurt_cover2_s23.png copied to block.png: it shuts both wings in front of itself like doors, holds, opens them again)'}
# The drake blocks instead of dodging (his choice, 2026-12-10); its old dodge clip stays in raw/drake/dodge.png (prompt: 'it dodges: it beats its wings once and hops quickly to one side out of the way, then lands back where it stood').
# Hurt clips, second pick the same day: wolf = mad.py cover2 take B (hurt_cover2_s23.png), drake = take A (hurt_cover2_s3.png); the first covered-up takes stay in raw/<id>/hurt_cover.png. The serpent keeps hurt_cover.png.
C['imp']['extra']={'dodge':'it dodges: it hops quickly to one side out of the way with a flap of its little wings, then hops straight back'}
# Hurt clips (his rule, 2026-12-10: "body being hit like covered up, don't open mouth"): the default hurt prompt above braces with the mouth shut. The six creatures' installed hurt.png
# are the covered-up takes from mad.py cover (prompts COVER there); their first, surprised clips are raw/<id>/hurt_surprised.png.
# The imp's attacks as a wind-up and a strike (his yes to the drafts, 2026-12-10; clips made by draft_atk.py). Fireball: a growing ball of fire over its head, then thrown.
# Twin sparks: a spark in each hand; the strike clip is put together by imp_twin.py so each hand lets go of its own spark (fix.json twin.tips.hands = where the two hands are).
C['imp']['moves']={'fire':dict(up_a='the imp lifts both arms high above its head, palms up, and a ball of fire grows bigger and bigger between its hands; it leans back grinning and holds that pose with the big fireball over its head',
    out_a='the imp hurls the fireball: it throws both arms hard forward and down toward the viewer, leaning forward, its hands now empty, then stands back up with its arms at its sides. No fire in its hands at the end'),
  'twin':dict(up_a='the imp spreads both arms wide out to its sides, claws open, and a small bright pink spark crackles in each hand; it crouches a little, grinning, and holds that pose',
    out_a='the imp flicks both hands forward toward the viewer one after the other, like throwing two darts, its hands now empty, then stands back up with its arms at its sides')}
C['wisp']['extra']={'dodge':'it dodges: it zips quickly to one side leaving a thin trail of mist, then floats straight back to where it was'}
C['serpent']['extra']={'dodge':'it dodges: it sways its raised head and neck quickly far to one side out of the way, then swings back upright'}
# the drake breathes from its mouth (his note, 2026-12-09: "it throws fire circles, match the fire coming out of his mouth like wands"):
# raise and strike redone (old ones in raw/drake_rev1/), and a bite of its own (it used drawn teeth)
C['drake'].update(up_a='it rears up, spreads its wings wide and pulls its head back, its jaws open and a small bright orange flame glows inside its mouth, and holds that pose',
  out_a='it thrusts its head forward at the camera and breathes a roaring stream of orange and yellow fire out of its open mouth straight toward the viewer, then closes its mouth',
  moves={'bite':dict(zoom=0.35,up_a='it lowers its head and pulls its long neck back like a spring, jaws half open showing its fangs, eyes fixed on the viewer, and holds that pose',
                     out_a='it lunges its head straight at the camera with its jaws wide open, its fangs very close to the viewer, then snaps its jaws shut hard and pulls its head back')})
# Pip-look drake (2026-12-09): 96 px frames so the spread wings are not cut by the frame; it spits (the game draws the fire orbs from tips), and really collapses when beaten.
# Old clips of this look at 64 px: raw/drake_pip64/. The air clips (hover, flys, land) are made by drake.py.
C['drake'].update(cell=96,
  out_a='the dragon snaps its head forward toward the viewer with its jaws wide open, roaring, the inside of its open mouth glows bright orange, then it closes its jaws and lowers its wings back to rest',
  beaten='the dragon is defeated, its wings droop and fold down to the ground, its legs give way and it collapses flat on its belly, its head drops and lies on the floor, eyes shut, it lies still',
  cheer='the dragon wins: it spreads its wings wide, throws its head back and roars up at the sky in triumph with its jaws open, no fire, no smoke, no flames, then lowers its head again',   # "a puff of fire" drew a fireball and a cloud over its head at 96 px (raw/drake/alt/cheer_fireball.png)
  moves={'bite':dict(zoom=0.35,up_a='the dragon rears its head up and back with its jaws stretched wide open showing long white fangs, its wings half raised behind it, its chest lifted, eyes fixed on the viewer, and holds that pose',   # "long neck back like a spring" drew a giraffe neck at 96 px, "crouches low" hardly moved (alt/bite_*_longneck.png, alt/bite_*_still.png)
                     out_a='the dragon lunges forward and down at the viewer and bites: its head thrusts low and forward with its jaws wide open, then its jaws snap shut hard, then it pulls its head back and settles'),
          'wing':dict(up_a='the dragon spreads both wings wide open and lifts them high above its back, wing tips pointing up, its chest pushed out, eyes fixed on the viewer, and holds the wings up in that pose',   # his note 2026-12-09: "make dragon flap wing to match the attack"
                      out_a='the dragon beats both wings hard forward and down in one powerful flap toward the viewer, the wings sweep all the way down to the ground in front of it, then it lifts them and folds them back at its sides, only the dragon, no wind lines, no dust, no effects')})
SIDE_ROWS=['swalk','turn','land','flys','bank']
def prompt(id):
    c=C[id];return c['who']+', '+(c['hold']+', '+HUMAN if c['kind']!='beast' else BEAST)
cell=lambda id:C.get(id,{}).get('cell',64)   # frame size: 64, or 96 for the drake, whose wings need the room (2026-12-09)
def pad(id,im):
    c=C[id];n=cell(id);f=Image.new('RGBA',(n,n),(0,0,0,0));f.paste(im,((n-im.width)//2,n-im.height-c.get('up',0)));return f
def actions(id):
    c=C[id];k=c['kind'];p=c.get('p','it');P={'he':'his','she':'her','it':'its'}[p];F='facing the viewer the whole time: ' if k!='beast' else 'facing the viewer: '
    if k=='wand':
        up=F+p+' raises '+P+' wand arm high above '+P+' head and holds the wand up, the wand tip glowing with a small spark. '+P+' body and face stay turned to the front, feet planted'
        out='front view, shoulders square to the camera the whole time, '+p+' never turns sideways: '+p+' brings the wand down in front of '+P+' chest and thrusts the wand tip straight out at the camera, the wand foreshortened and seen end-on, with a big bright white starburst flash at the tip, then '+p+' lowers the wand back to '+P+' side'
    elif k=='staff':
        up=F+p+' grips '+P+' staff with both hands and holds it upright in front of '+P+' chest. a large ball of bright glowing light swells at the top of the staff and keeps growing brighter. '+p+' leans back a little, '+P+' robe blown by the wind of the magic, and stays in that pose. '+P+' body and face stay turned to the front, feet planted'
        out='front view, shoulders square to the camera the whole time, '+p+' never turns sideways: '+p+' thrusts the glowing top of the staff straight out at the camera and the ball of light flies at the viewer with a big bright white starburst flash, then '+p+' stands the staff back on the ground at '+P+' side'
    else:up=F+c.get('up_a','it stands still');out=F+c.get('out_a','it stands still')
    hum=k!='beast'
    A={
     'raise':(up,6,None),'strike':(out,4,'raise'),
     'idle':(F+'idle loop: '+(c.get('idle') or p+' breathes calmly, blinks once'+(', '+P+' cloak sways a little' if hum else ', and shifts a little')),4,'loop'),
     'hurt':(F+(c.get('hurt') or p+' is hit hard and braces against the blow: flinches back, turns a shoulder to it and brings an arm up to cover up, eyes narrowed, mouth shut, then steadies again'),6,'loop'),
     'sleep':(F+(c.get('sleep') or p+' falls asleep on '+P+' feet, '+P+' eyes close, '+P+' head droops forward, '+P+' arms hang limp and '+p+' sways gently'),6,None),
     'beaten':(F+(c.get('beaten') or p+' is defeated, '+p+' drops to '+P+' knees, '+('still holding '+P+' wand in the same hand' if k=='wand' else 'leaning on '+P+' staff')+', lowers '+P+' head and looks sad'),8,None),
     'cheer':(F+(c.get('cheer') or (p+' wins, grins with joy and lifts '+P+' wand in triumph above '+P+' head' if k=='wand' else p+' wins: '+p+' laughs, throws '+P+' free arm up in the air and shakes '+P+' staff up and down in triumph, a bright spark on the top of the staff')),6,'loop'),
    }
    for x,v in c.get('extra',{}).items():A[x]=(F+v,6,'loop')
    for m,v in c.get('moves',{}).items():
        if 'up_a' in v:A[m+'_raise']=(F+v['up_a'],6,None)
        A[m+'_strike']=(F+v['out_a'],4,'raise:'+(m+'_raise' if 'up_a' in v else 'raise'))
    return A
def frames(path):
    s=Image.open(path).convert('RGBA');n=s.height;return [s.crop((i*n,0,i*n+n,n)) for i in range(s.width//n)]   # a clip is one row, so its height is its frame size
def sheet(fr):
    n=fr[0].width;o=Image.new('RGBA',(n*len(fr),n),(0,0,0,0))
    for i,f in enumerate(fr):o.paste(f,(n*i,0))
    return o
def do_base(id,seed):
    try:_do_base(id,seed)
    except Exception as e:print('FAILED base',id,seed,str(e)[:300],flush=True)
def _do_base(id,seed):
    d=os.path.join(RAW,id);os.makedirs(d,exist_ok=True);out=os.path.join(d,'base%d.png'%seed)
    if os.path.exists(out):return
    w,h=C[id]['size'];r=wait(call('POST','/create-image-pixen',{'description':prompt(id),'image_size':{'width':w,'height':h},'view':'side','direction':'south','detail':'low detail','outline':'single color black outline','no_background':True,'seed':seed}))
    dec(imgs(r,[])[0]).save(out);print('base',id,seed,flush=True)
def do_clip(id,name,seed=11):
    d=os.path.join(RAW,id);out=os.path.join(d,name+'.png')
    if os.path.exists(out):return
    action,n,mode=actions(id)[name];base=pad(id,Image.open(os.path.join(d,'base.png')).convert('RGBA'));first=base
    if mode and mode.startswith('raise'):first=frames(os.path.join(d,(mode.split(':')+['raise'])[1]+'.png'))[-1]
    if name=='cheer' and C[id].get('cheer_up'):first=base=frames(os.path.join(d,'raise.png'))[-1]   # his review 2026-12-09: start and end with the wand already up in its own hand
    body={'first_frame':enc(first),'action':action,'frame_count':n,'no_background':True,'seed':seed,'drift_threshold':0}
    if mode=='loop' or (mode and mode.startswith('raise')):body['last_frame']=enc(base)
    r=wait(call('POST','/animate-with-text-v3',body));fr=[dec(b) for b in imgs(r.get('last_response',r),[])]
    sheet(fr).save(out);print('clip',id,name,len(fr),flush=True)
def do_anim(id,clips,seed):
    for n in ['raise','strike','idle','hurt','sleep','beaten','cheer']+sorted(k for k in actions(id) if '_' in k)+list(C[id].get('extra',{})):   # x_raise sorts before x_strike
        if clips and n not in clips:continue
        try:do_clip(id,n,seed)
        except Exception as e:print('FAILED',id,n,str(e)[:300],flush=True)
def hard(im):
    px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            p=px[x,y];px[x,y]=(p[0],p[1],p[2],255) if p[3]>=128 else (0,0,0,0)
    return im
def solo(f):
    f=f.copy();px=f.load();seen=set();parts=[]
    N=f.width
    for y in range(N):
        for x in range(N):
            if px[x,y][3]>0 and (x,y) not in seen:
                st=[(x,y)];seen.add((x,y));part=[]
                while st:
                    a,b=st.pop();part.append((a,b))
                    for dx in(-1,0,1):
                        for dy in(-1,0,1):
                            q=(a+dx,b+dy)
                            if 0<=q[0]<N and 0<=q[1]<N and q not in seen and px[q][3]>0:seen.add(q);st.append(q)
                parts.append(part)
    parts.sort(key=len)
    for part in parts[:-1]:
        for q in part:px[q]=(0,0,0,0)
    return f
def build(id):
    N=cell(id);d=os.path.join(RAW,id);cfg=json.load(open(os.path.join(d,'fix.json'))) if os.path.exists(os.path.join(d,'fix.json')) else {}
    g=lambda n:frames(os.path.join(d,n+'.png')) if os.path.exists(os.path.join(d,n+'.png')) else [frames(os.path.join(d,'idle.png'))[i] for i in cfg.get('rest',[0])]*10   # a clip not made (the dummy) reuses idle
    up,st,ch=g('raise'),g('strike'),g('cheer')
    rows={'idle':[g('idle')[i] for i in cfg.get('idle',[0,1,2,3,4])],'cast':[up[i] for i in cfg.get('up',[0,1,2,4,5,6])]+[st[i] for i in cfg.get('out',[1,2,3,4])],'hurt':[g('hurt')[i] for i in cfg.get('hurt',range(7))],'sleep':[g('sleep')[i] for i in cfg.get('sleep',range(7))],'beaten':[g('beaten')[i] for i in cfg.get('beaten',range(9))],'cheer':[ch[i] for i in cfg.get('cheer',[0,1,2,3,4,6])]}
    for k in cfg.get('clean',[]):   # stray marks drawn apart from the figure (a scribbled halo in Odile's hurt clip): keep only the biggest piece
        if k in rows:rows[k]=[solo(f) for f in rows[k]]
    for k in cfg.get('clear_above',[]):   # a halo or a heart drawn on the head (his review, 2026-12-09): nothing above the head line of the idle frame
        top=rows['idle'][0].getbbox()[1]-cfg.get('clear_pad',1)
        for f in rows[k]:f.paste((0,0,0,0),(0,0,N,max(0,top)))
    if cfg.get('idle_clear'):   # a stray mark above the head in the waiting clip
        top=rows['idle'][0].getbbox()[1]-1
        for f in rows['idle']:f.paste((0,0,0,0),(0,0,N,max(0,top)))
    mv={};order=['idle','cast','hurt','sleep','beaten','cheer']
    for m,v in C.get(id,{}).get('moves',{}).items():   # an attack with its own wind-up and strike: one more row
        mc=cfg.get(m,{});mu=g(m+'_raise') if 'up_a' in v else up;ms=g(m+'_strike')
        rows[m]=[mu[i] for i in mc.get('up',[0,1,2,4,5,6])]+[ms[i] for i in mc.get('out',[1,2,3,4])];mv[m]={'row':len(order)};order.append(m)
        if len(rows[m])!=10:mv[m]['n']=len(rows[m])-6   # a strike longer than four frames (the drake's double wing beat): the game plays them all, one every OUT_F seconds
        if mc.get('hop'):mv[m]['hop']=mc['hop']   # strike frames (counted from the first) where the body lifts off the floor
        if v.get('zoom'):mv[m]['zoom']=v['zoom']
        if mc.get('tips'):mv[m]['tips']=mc['tips']
        if m in cfg.get('clean',[]):rows[m]=[solo(f) for f in rows[m]]   # an attack row can be cleaned too (the wolf's lunge and howl, 2026-12-09)
    xr={}
    for x in C.get(id,{}).get('extra',{}):   # entrance and dodge clips: all their frames, one row each
        if os.path.exists(os.path.join(d,x+'.png')):pk=cfg.get('pick',{}).get(x);rows[x]=[g(x)[i] for i in pk] if pk else g(x)[:10];xr[x]=len(order);order.append(x)
    for x in SIDE_ROWS:   # side-view entrance clips from side.py (no prompt here)
        if x not in xr and os.path.exists(os.path.join(d,x+'.png')):pk=cfg.get('pick',{}).get(x);rows[x]=[g(x)[i] for i in pk] if pk else g(x)[:10];xr[x]=len(order);order.append(x)   # fix.json pick: which frames of a long clip
    # Walk-ins stand on the same floor line as the stance (his screenshot, 2026-12-10: the serpent slithered in 15 pixels above the floor, because its
    # side picture sits higher in its frame). The walk row is moved down as one piece (lifted feet stay lifted); each turn frame is set down by itself.
    def down(f,n):
        if n<=0:return f
        o2=Image.new('RGBA',f.size,(0,0,0,0));o2.paste(f,(0,n));return o2
    gb=rows['idle'][0].getbbox()[3]
    if 'swalk' in rows:
        n=gb-max(f.getbbox()[3] for f in rows['swalk'] if f.getbbox());rows['swalk']=[down(f,n) for f in rows['swalk']]
    if 'turn' in rows:rows['turn']=[down(f,gb-f.getbbox()[3]) if f.getbbox() else f for f in rows['turn']]
    o=Image.new('RGBA',(max(10,max(len(rows[k]) for k in order))*N,N*len(order)),(0,0,0,0))
    for r,k in enumerate(order):o.paste(sheet(rows[k]),(0,N*r))
    hard(o);q=o.quantize(255,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE)   # 8-bit: about a third of the size
    q.save(os.path.join(HERE,id+'.png'),optimize=True)
    base=rows['idle'][0];bb=base.getbbox();hold=rows['cast'][5];hb=hold.getbbox()
    top=[x for x in range(N) if hold.getpixel((x,hb[1]))[3]>100];upt=[sum(top)/len(top)+0.5,hb[1]+2]
    rel=rows['cast'][7];pts=[(x,y) for y in range(N) for x in range(N) if rel.getpixel((x,y))[3]>100 and min(rel.getpixel((x,y))[:3])>215 and not(base.getpixel((x,y))[3]>100 and min(base.getpixel((x,y))[:3])>215)]
    out=[round(sum(p[0] for p in pts)/len(pts)+0.5,1),round(sum(p[1] for p in pts)/len(pts)+0.5,1)] if len(pts)>=6 else [N//2,(bb[1]+bb[3])//2]
    m={'g':bb[3]+C.get(id,{}).get('up',0),'box':list(bb),'top':min(bb[1],hb[1],rows['cast'][4].getbbox()[1]),'tips':{'rest':[N//2,(bb[1]+bb[3])//2+6],'up':[round(upt[0],1),upt[1]],'out':out}}
    m['tips'].update(cfg.get('tips',{}))
    if N!=64:m['cell']=N
    if 'flys' in rows:m['air']=min(f.getbbox()[1] for f in rows['flys'])   # the highest wing tip while it hovers: the entrance keeps it under the top strip
    if xr:
        m['rows']={k:[v,len(rows[k])] for k,v in xr.items()}
        if 'dodge' in xr:   # which way the dodge clip hops (-1 left, 1 right): the game slides the same way
            cx=[(f.getbbox()[0]+f.getbbox()[2])/2 for f in rows['dodge'] if f.getbbox()];far=max(cx,key=lambda v:abs(v-cx[0]))
            m['rows']['dodge'].append(-1 if far<cx[0] else 1)
    if mv:m['moves']=mv;m['top']=min([m['top']]+[rows[k][f].getbbox()[1] for k in mv if not cfg.get(k,{}).get('notop') for f in (4,5)])   # notop: a pose that may reach under the top strip for a moment (the drake's raised wings), so the rival is not stood lower for it
    return m
if __name__=='__main__':
    cmd=sys.argv[1];args=sys.argv[2:];opt={}
    while '--seeds' in args or '--clips' in args or '--seed' in args:
        i=next(i for i,a in enumerate(args) if a.startswith('--'));opt[args[i][2:]]=args[i+1];del args[i:i+2]
    ids=args or list(C)
    if cmd=='base':
        seeds=[int(s) for s in opt.get('seeds','3,7').split(',')]
        with ThreadPoolExecutor(PAR) as ex:list(ex.map(lambda t:do_base(*t),[(i,s) for i in ids for s in seeds]))
    elif cmd=='anim':
        clips=opt.get('clips','').split(',') if opt.get('clips') else None
        with ThreadPoolExecutor(PAR) as ex:list(ex.map(lambda i:do_anim(i,clips,int(opt.get('seed',11))),ids))
    elif cmd=='build':
        mp=os.path.join(HERE,'meta.json');meta=json.load(open(mp)) if os.path.exists(mp) else {}
        for i in ids:meta[i]=build(i);print(i,meta[i])
        json.dump(meta,open(mp,'w'),indent=0)
    print('left',bal())
