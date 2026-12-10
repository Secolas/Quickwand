# The six effects of the spells added 2026-12-08 (Lift, Undo, Smoke, Muddle, Guardian, Bulwark), made the same way as the
# others (POST /v2/vfx, artist lite, 1 generation each): python3 vfx_new.py [name...] -> raw/fx/<name>.png/.json/.resp.json,
# then python3 fx.py packs them. The key is never in a file: the environment's proxy adds it.
import sys,json,urllib.request,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'raw','fx'))
from make import call,wait,bal
from concurrent.futures import ThreadPoolExecutor
END=' Chunky retro pixel art with few flat colours, hard pixel edges and a dark outline, 64x64 canvas, transparent background.'
LOOP=' Seamless loop, 8 frames.';ONCE=' Plays once, about 10 frames, the last frame is empty.'
J={
 'lift':'A lifting spell: a swirl of pale blue wind spirals upward from the bottom of the canvas, carrying small dust specks and white sparkles up with it, then fades at the top.'+ONCE,
 'undo':'A cleansing spell: a soft mint green ripple ring washes outward from the centre, small white sparkles pop along it, then it fades away.'+ONCE,
 'smoke':'A thick puff of grey and soft violet smoke billows out from the centre into big round rolling clouds, then thins out and vanishes.'+ONCE,
 'muddle':'A confusion spell: a big bright pink and violet spiral swirl spins in the centre, with chunky little stars orbiting it in a ring, then it spins out and fades.'+ONCE,
 'guardian':'A golden shield spell: a curved arc of warm gold light forms across the centre like a shield, its edge glowing with small sparkles, then fades.'+ONCE,
 # three more (2026-12-08): Bind, Reveal, Glow
 'bind':'A binding spell: glowing rust orange ropes of light wrap around in a tight X shape across the centre, tighten with a few small sparks, then fade away.'+ONCE,
 'reveal':'A revealing spell: a bright cyan white ring of light sweeps outward from the centre like a lantern beam, cracking apart a thin glassy bubble into small shards that fade away.'+ONCE,
 'mirror':'A mirror spell: a glowing triangle of pale gold and white light draws itself edge by edge in the centre, flashes bright like polished glass with a shine sliding across it, then fades. Plain light, no letters, no symbols.'+ONCE,
 'blast':'A blasting spell: a bright orange and white explosion bursts out from the centre with chunky smoke puffs and flying stone bits, then fades.'+ONCE,
 'morph':'A transfiguration spell: a puff of green and violet magic smoke swirls in the centre with small sparkles, then clears and fades.'+ONCE,
 'dread':'A dark curse orb floating alone on a transparent background: one round ball of black smoke with a glowing sickly green core and thin crackling green sparks around its edge, pulsing. Only the orb, nothing else, no background fill, no face, no skull, no letters.'+LOOP,
 'glow':'A glow spell: a warm pale yellow four petal flower of light opens in the centre, gently pulses brighter with tiny sparkles around it, then fades.'+ONCE,
 'bulwark':'A barrier spell: a wide flat glowing rectangle of cream and white light grows up from the bottom edge across the whole width like a wall of light, shimmers with a bright top edge, then fades to nothing. Plain glow, no letters, no symbols.'+ONCE,
 # fixes after his review of 2026-12-08: Parry's block looked like Spark's hit, and Disarm, Blast, Morph and the curses needed their own looks
 'block':'A parry shield: a round glassy dome of pale sky blue and silver light snaps into place in the centre, a hexagon pattern ripple flashes across it as if struck, small white chips fly off its rim, then it fades. Plain light, no letters, no purple.'+ONCE,
 'disarm_fly':'A disarming bolt floating alone: a spinning scarlet red ring of light with a white hot centre, two crimson streaks whirling around it, pulsing. Only the bolt, no background fill.'+LOOP,
 'disarm_hit':'A disarming hit: a sharp scarlet and gold starburst flashes out from the centre, a small brown wooden wand spins up and away out of it, red sparks scatter, then it fades.'+ONCE,
 'blast_fly':'A heavy blasting charge floating alone: a big dense ball of white hot orange energy crackling with small yellow lightning, ringed by a spinning orange shockwave, trailing grey smoke and stone grit, shaking with power. Only the charge, no background fill, no flames shaped like fire.'+LOOP,
 'morph_fly':'A transfiguration bolt floating alone: a twisting ribbon of bright lime green and violet light spiralling around a small glowing core, shedding tiny green leaves and sparkles, pulsing. Only the bolt, no background fill.'+LOOP,
 'dread_hit':'A dark curse strike: a sickly bright green flash bursts from the centre, jagged black smoke tendrils claw outward with thin green cracks of light, then the black smoke curls away and fades. No skull, no face, no letters.'+ONCE,
 'hollow_hit':'A life draining hit: thin dark grey and crimson threads are pulled out of the centre and stretch upward, tearing loose small glowing red drops of life that rise up and fade. No purple, no spiral, no letters.'+ONCE,   # the first take (raw/fx_old/hollow_hit1) began as a purple spiral like Hex's hit
 'unlock':'An unlocking spell: a burst of bright golden five pointed stars and white twinkles bursts outward from the centre, spinning as they fly, then fade away.'+ONCE,
 # his notes that evening: the parry arc and the Bulwark bar were plain lines drawn in code ("replace to pixel shield and need be fast", "the wall effect look confusing")
 'parry_up':'A magic parry shield seen from the front: one wide low arch of pale sky blue and silver light spanning the whole width of the canvas, like a flat rainbow or the top rim of a dome, open at the bottom and empty inside, with a bright white top edge. It is already fully formed in the very first frame, flashes bright white once, shimmers with a few small sparkles along the arch, then fades away. Only the arch band, nothing inside it, no hexagons, no letters.'+ONCE,
 'wall':'A magic barrier wall seen from the front: a low wide wall built of big glowing cream and pale gold stone blocks of light, three rows of bricks spanning the whole width of the canvas and sitting on the bottom edge, bright white mortar lines glowing between the bricks, a soft shimmer travelling along the top row. The wall stays in place the whole time. Only the brick wall, no letters, no symbols.'+LOOP,
 # his next note (2026-12-08): "make it look good animation like pixel, diff effect for perfect parry and normal block". The circle is drawn in code
 # in pixel cells; these two play where a spell meets it
 'parry_hit':'A magic shield blocking a hit: a big bold burst of chunky white and pale cream shards cracks outward from the centre like breaking glass, with a thick bright white ripple ring expanding around it and four short thick impact streaks, filling most of the canvas, then it fades. White, cream and light grey only, no gold, no blue, no letters.'+ONCE,   # the first take (raw/fx_old/parry_hit1) was a small grey puff
 'parry_perfect':'A perfect parry: a brilliant golden four pointed star flashes in the centre with a white hot core, a thin gold ring bursts outward from it, long straight gold rays shoot out in all directions with small twinkling stars at their ends, then it fades. Bright gold and white only, no letters.'+ONCE,
 # his next asks (2026-12-08): a spell that sends a snake at the rival (ours is Viper), and Glow renamed Boost on the star stroke
 'viper_fly':'A small snake seen from directly above, slithering forward toward the top of the canvas: a lime green snake with a darker green zigzag pattern on its back, its long body bending in S curves from side to side as it moves, head at the top, a tiny red forked tongue flicking. Only the snake, no ground, no background fill, no letters.'+LOOP,
 # Soak, the water spell (2026-12-08, his request)
 'soak_fly':'A ball of water floating alone: one round blob of clear bright blue water with a white shine on it, wobbling as it flies, with a few small blue droplets splashing off behind it. Only the water ball, no background fill, no face, no ice, no snowflake.'+LOOP,
 'soak_hit':'A water splash: a big burst of bright blue water splashes outward and upward from the centre with a white foam crown and chunky blue droplets flying up and falling back, then it drains away and fades. Blue and white only, no ice, no snowflake, no letters.'+ONCE,
 'boost':'A power up spell: a bright gold five pointed star pops up in the centre, flashes white, and a ring of small gold stars and sparkles rises upward around it, then it fades. Gold and white only, no letters.'+ONCE,
 # entrances (his request, 2026-12-09): a teleport pop, the villains' dark smoke (a flying streak, then the cloud they step out of),
 # dust when something heavy lands; and the drake's breath and a bite as pixel art (his note: "it throws fire circles", "a bite not pixel generated")
 'blink':'A teleport arrival: a tight vertical twist of swirling black and white air snaps open in the centre with a sharp bright white crack of light, a ring of small dust specks bursts outward along the ground, then it fades. Plain light and air, no letters, no symbols.'+ONCE,
 'darktrail':'A streak of thick black smoke flying fast, seen alone: a dense swirling head of black and dark grey smoke with a few dark red embers, trailing long torn wisps behind it, churning. Only the smoke, no background fill, no face.'+LOOP,
 'darksmoke':'A cloud of thick black smoke with a few dark red embers swirling inside it billows out from the centre into big rolling puffs, then thins out and vanishes. Black, dark grey and dark red only, no face.'+ONCE,
 'dust':'A puff of dust kicked up from the ground: brown and pale tan dust clouds burst out sideways along the bottom of the canvas with small pebbles, then settle and fade.'+ONCE,
 'breath_fly':'A gout of dragon fire flying toward the viewer, seen alone: a roaring billowing ball of orange and yellow flame with a white hot core and licking flame tongues at its edges, flickering. Only the flame, no background fill, no ring, no circle outline.'+LOOP,
 # the first breath_fly was a round fireball again: a plume the game stretches from the drake's mouth to where the fire has reached
 'breath_jet':'A stream of dragon fire breath pouring straight down from the top edge of the canvas: a narrow jet of white hot and yellow flame at the top that widens into a broad roaring cone of orange and red flame at the bottom edge, flame tongues licking along its sides, flickering. Only the flame, no background fill, no ball, no circle.'+LOOP,
 'drake_jaws':'A dragon bite seen from the front, alone: the open jaws of a dark crimson scaly dragon snout lunging at the viewer, a row of long sharp ivory fangs on top and on the bottom, a glowing orange throat inside, the jaws snap shut and open again. Only the jaws and snout, no eyes, no background fill.'+LOOP,
 # his note on the jaws above (2026-12-09): "bites look ugly, just bite fangs triggering"
 'fangs':'Monster teeth snapping, seen alone from the front: an upper row of five sharp ivory white triangular fangs pointing down, two long canines at the ends, and a lower row of matching fangs pointing up, each tooth with a dark outline and a light grey shade on one side; the two rows slam shut in the centre with a small spark and open again, over and over. Only the teeth, no gums, no lips, no face, no background fill.'+LOOP,
 # first take (raw/fx_old/fangs1): four white blobs
 'fangs_old':'A bite seen alone: two big curved sharp white fangs at the top pointing down and two at the bottom pointing up, they snap together in the centre with a small white flash and spring apart again, over and over. Only the four fangs, no gums, no mouth, no lips, no face, no background fill.'+LOOP,
 # his note 2026-12-09: "generate wolf attack with paw which releases a claw pixel", "dragon flap wing to release a storm or wind instead of an icon"
 # the serpent's attacks flew as icons (an eye, a curled tail): his note, 2026-12-10, "need animation atk instead icon"
 # gaze_fly came out as a yellow cloud with a grey edge (raw/fx_old/gaze_fly1); the gaze is drawn as two eye beams in code instead (gazeBeam)
 'gaze_fly':'A wave of petrifying magic rushing toward the viewer, seen alone: a wide crackling sheet of pale yellow light with a jagged grey stone crust forming along its front edge, small grey stone chips and dust carried in it, flickering. Only the light and the stone chips, no eye, no face, no circle, no ring, no ball, no background fill.'+LOOP,
 'stone_hit':'A petrifying hit: grey stone crust spreads fast outward from the centre in jagged cracked plates with a pale yellow flash behind it, then the stone cracks apart into chips and dust and fades away.'+ONCE,
 'tail_fly':'The crack of a giant whip flying toward the viewer, seen alone: one big curved crescent shockwave of pale green and white air, thick in the middle and thin at both ends like a sweeping arc, with a few speed lines and dust specks behind it, shimmering. Only the crescent arc, no tail, no snake, no animal, no circle, no ball, no background fill.'+LOOP,
 # drafts for the wolf's Howl, which flies as three rings drawn in code (2026-12-10); kept in raw/fx_draft/ until he picks one
 'howl_fly':'A wolf howl flying toward the viewer as sound, seen alone: three curved arcs of pale blue and white sound waves nested one behind the other like ripples, thick chunky arcs with a dark outline, the biggest in front, pulsing and wobbling. Only the arcs, no wolf, no full circles, no rings, no ball, no music notes, no background fill.'+LOOP,
 'howl_head':'A ghostly howling wolf head flying toward the viewer, seen alone from the front: the head of a wolf made of pale blue and white mist and wind, jaws wide open howling, glowing white eyes, wisps of mist streaming back from its ears and fur, flickering. Only the misty wolf head, no body, no moon, no circle, no background fill.'+LOOP,
 'claw_fly':'A beast claw slash flying toward the viewer, seen alone: three long curved parallel slash marks side by side like the swipe of a wolf paw, bright white with pale silver blue edges and a dark outline, sharp pointed ends, shimmering and pulsing as they fly. Only the three slash marks, no paw, no animal, no blood, no background fill.'+LOOP,
 'wind_fly':'A blast of wind from a huge wing beat rushing down toward the viewer, seen alone: many long curved white and pale grey air streaks sweeping downward in a wide fan from the top of the canvas to the bottom, with small dust puffs, specks and a few tiny leaves carried along, the streaks flow and flicker. Only the wind streaks and dust, no circle, no ring, no spiral, no ball, no tornado, no background fill.'+LOOP,   # the first take (raw/fx_old/wind_fly1) was a round spiral disc, like an icon
 'bite_fly':'A pair of snapping monster jaws seen from the front, alone: an upper and a lower row of sharp white fangs in dark red gums open wide and snap shut, again and again. Only the jaws, no background fill, no face, no eyes.'+LOOP,
}
def one(k):
    if os.path.exists('%s.resp.json'%k):return
    try:
        r=wait(call('POST','/vfx',dict(description=J[k]+END,artist='lite',name='qw_'+k)));lr=r.get('last_response',r);json.dump(lr,open('%s.resp.json'%k,'w'))
        for n,u in lr['files'].items():
            if n.endswith('.png') or n.endswith('.json'):open('%s.%s'%(k,n.rsplit('.',1)[1]),'wb').write(urllib.request.urlopen(urllib.request.Request(u,headers={'Authorization':'Bearer proxy'}),timeout=120).read())
        print('ok',k,lr.get('frames'),lr.get('fps'),lr.get('canvas'),flush=True)
    except Exception as e:print('FAILED',k,str(e)[:300],flush=True)
ks=sys.argv[1:] or list(J)
print('bal',bal(),flush=True)
with ThreadPoolExecutor(3) as ex:list(ex.map(one,ks))
print('bal',bal(),flush=True)
