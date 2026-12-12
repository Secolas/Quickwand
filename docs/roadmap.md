# Quickwand roadmap

What is planned and not built yet. Nothing here is in the game. Numbers are first guesses to tune by playing.

Last updated 2026-12-07.

**Design rule (Laz, 2026-12-07):** base spells stay plain and weak. Power comes from what you find in the run: wands, charms, mastery, combos, potions, and new abilities (a longer parry window, a stronger shield). New spells start modest, and every boost should feel like a big step. Spark went from 2 to 1 damage for this reason.

## Intro and name (built 2026-12-07, see CLAUDE.md)

- **The school badge** (his pick, 2026-12-07: #12, the three halls together over an open book, `art/badge.png`). Shown when Wren welcomes you. Still to place: the loading screen, the letters, the end of each year.
- Built 2026-12-09: the welcome map inks itself room by room like the run's first map.
- Next ideas, not built: the signature on the "You" banner of the title plan and the run map, and on the end-of-year page; a typed name for screen readers.

## Rivals cast your spells (2026-12-09)

- Built: rivals turn you into a toad with Morph from Year 6 (Voss, Prof. Quill, Wren).
- Not yet: rivals casting Gust (they have no Gust today).

## Z. Base spell review, Years 3 to 7 (to do)

Years 1 and 2 were done on 2026-12-07 (Spark 1, Ember 3 in all, Mend 2). Still to do, simulated on 2026-12-07 with a bot that casts and parries, no potions or boosts:

- **Storm (Year 3, 6 damage) is far too strong.** Once it is in the book, duels drop from about 45 s in Year 2 to about 15 s in Year 3, and Years 3 to 7 are won with 65 to 100% health left. Trying Storm at 4 only stretched duels to 19 to 56 s and still left 47 to 100% health. Suggested: Storm 3 or 4 with a longer recharge, then raise Year 3 to 7 rivals' danger (not only their health) so the boosts from the run are needed.
- **The bounce** (a perfect parry with a full meter, up to 4): check it with the Year 3 to 7 rivals, whose spells hit harder.
- **Hex, Mirror and Gust** do no damage; check that their times (5 s slow, 3 s mirror) still fit the rule.
- Run `sim3.js`-style year tables again after each change (the scripts lived in the session scratchpad; rebuild from the CLAUDE.md notes if they are gone).

## A. New duel mechanics

Laz picked these five on 2026-12-05 from the research into other draw-to-cast games (summary in `CLAUDE.md`). The mechanics are free to borrow. The names below are ours, and no Harry Potter spell words are used.

Suggested build order: 4, 1, 5, 2, 3. The reasons are under each item.

### 1. Finisher · built 2026-12-07 as Disarm, with the clash

- Drops by rarity and "study it once" (2026-12-08, his plan): creatures drop ingredients, students knowledge, teachers knowledge and by luck recipes, bosses always a recipe; chests have Common / Rare / Epic cards; a found recipe is studied once with knowledge; a lost year takes back everything it gave. Open, his questions of 2026-12-08: more drops for the maze, a pick after every win, best of 3 rounds. See CLAUDE.md, Drops by rarity.
- Knowledge points (2026-12-07, his request): Disarm is now bought in Spell class in Year 1 for 3 knowledge, and has its own Finisher place in the spellbook. Every other spell but Spark and Parry, and every recipe but healing, costs knowledge earned by winning duels. See CLAUDE.md, Knowledge points. Untested: whether the prices and earn rates feel right across a real run.

- Built (his request, 2026-12-07: "a finisher that needs the meter; if both are full, a beam struggle where whoever taps more wins"): Disarm, a five-point star, known from Year 1 (he: "available when the disarming spell is taught, Year 1"). See CLAUDE.md, Finisher and clash. Not built from the notes below: the per-wand finishers (C) and a new animated effect (the beams are drawn in code). Untested in real play: the meter's fill rates, the damage (5 + year, 1.5x for a clash) and the rivals' tap speeds (students 4.3 a second, teachers 5.6, bosses +1.2, +0.15 a year).


**To discuss (2026-12-07):** he likes two kinds and may want both: (A) the focus meter and star below, and (C) a finisher per wand, so ash, willow, oak and the rest each end a duel their own way. Not decided yet; talk it over before building.

- **What the player sees:** a focus meter under their health bar. When it is full the meter glows and a star appears beside the spell buttons. Drawing the star releases one very heavy spell.
- **Rules (first guess):**
  - The meter fills by 10 for each of your spells that hits, 15 for stopping a charge, 25 for a perfect parry. Full at 100.
  - Nova does 12 damage (twice Storm), goes through the rival's Shield and Mirror, and a braced rival cannot shrug it off.
  - Casting it empties the meter. Being hit does not drain it.
  - It does not take a spellbook slot.
- **Shape:** a five-point star in one stroke.
- **To build:** the meter and its display; a star rule in `recognize()` (a closed stroke with 4 or 5 sharp corners that crosses itself, which today reads as a triangle) with new strokes in `tests/rec.js`; one new animated effect; smoke checks.
- **Open questions:** from which year (Year 3 suggested, when Storm arrives); whether bosses get a matching finisher of their own.
- **Why second:** it rewards the two things the game is about (landing spells and parrying well) and gives every duel a high point.

### 2. Disarm (working name: Wrest)

- **What the player sees:** the attack the rival used last is crossed out under their name for a few seconds, and they cannot pick it.
- **Rules (first guess):** no damage; locks the rival's last attack for 4 seconds (2.5 on a boss); cooldown 10 seconds; does nothing if the rival has not attacked yet.
- **Shape:** a sideways chevron, like `>`.
- **To build:** a locked attack in `enemyAI()` (skip it when picking from the move table); a chevron rule in `recognize()` (one sharp corner pointing left or right; today a V or a peak is told apart only by whether the corner is lowest or highest) with new test strokes; the crossed-out label; one effect.
- **Open questions:** taught in which year (Year 5 suggested, with Mirror) or found only as a reward; what it does to a rival with only one attack.
- **Why fourth:** it needs a new shape and it is only interesting against rivals with one dangerous attack, so it matters most in the later years.

### 3. Cleanse (working name: Unravel)

- **What the player sees:** burn, slow and freeze are removed from them at once.
- **Depends on something that does not exist yet:** today rivals can only poison you, put you to sleep or turn you to stone. Nothing burns, slows or freezes the player. So this is two pieces of work:
  1. Rival attacks that leave an effect on you. Suggested: fire attacks from the Imp and the Drake burn (1 damage a second for 3 seconds); Kaja's hail chills (your spells take 50% longer to be ready, 4 seconds); a Hex from Prof. Quill and Vell slows your spells in flight.
  2. Cleanse itself: removes all of those, and poison. Cooldown 8 seconds.
- **Shape:** one loop with crossing tails, like a ribbon.
- **Open questions:** Mend cures poison today; either Cleanse takes that over or both do it. Sleep and stone stop you drawing at all, so Cleanse cannot help there unless it can be cast ahead of time as a short ward.
- **Why last:** it is only worth a spellbook slot once rivals have effects to clean off, and that changes the balance of every year.

### 4. Combo: Frost, then Storm (Shatter)

**Built 2026-12-06**, with three more combos (Wildfire, Riposte, Deep freeze); see Combos in `CLAUDE.md`. The text below is the original plan.

- **What the player sees:** Storm on a frozen rival shatters the ice: "Shattered!", a bigger hit, and the freeze ends.
- **Rules (first guess):** Storm does +4 damage to a frozen rival and ends the freeze. Not on a rival who is only asleep.
- **Shape:** none. Both spells exist (Frost from Year 2, Storm from Year 3).
- **To build:** a few lines in `hitFoe()`, the ice and lightning effects played together, one line in each spell's description and in How to play, one smoke check.
- **Later, same idea:** Hex then Ember (a slowed rival burns longer); Gust while the rival burns (fans the fire).
- **Why first:** smallest job, no new shape to learn, and it makes the spellbook choice matter.

### 5. Counter: copy the rival's shape

- **What the player sees:** while a rival charges a big attack, a glowing stroke hangs over them. Draw that same stroke before the attack is cast and it is cancelled: "Countered!", and the rival staggers for a second.
- **Rules (first guess):**
  - Only for the attacks Spark and Parry handle badly: Meteor, Club smash, Tail lash, Bite, Sleep curse, Stone gaze.
  - The stroke is one of the simple ones (line up, line down, sideways, V, peak), picked when the charge starts.
  - It does not need to be in your spellbook, costs no cooldown and works on a braced rival.
  - While a counter stroke is showing, drawing that stroke counters and does not cast your own spell of that shape.
- **To build:** the stroke picked and drawn over the rival (the stroke pictures in `art/shapes.png` already exist); the check in the drawing handler before `castPlayer()`; a line in the tutorial tip of each big attack; smoke checks.
- **Risks:** it overlaps with Spark's interrupt, so Spark should stay the answer for small attacks and this for big ones. A misread stroke under time pressure must cost nothing more than the lost time.
- **Why third:** it is the idea that most sets the game apart, and it needs no new shape, but it changes how every big attack is answered, so it should come after the two simpler ones have been played.

## B. Art, from the review of 2026-12-05

**One reference style: Pip** (rules in `docs/art-guide.md`). On trial: Year 1 (Troll, Imp, Prof. Vell) and the Well Serpent are redone, 2026-12-05. If he likes Year 1 on his phone, redo the rest, about 150 generations: Wisp and Prof. Sorrel (candidates already in `art/raw/style/`), the Moon Wolf with its three attacks, the Drake, and the other teachers (Wren, Quill, the Grey Duelist, the Raider King). Students stay. Then the backdrops and effects. Items 1 and 4 below are replaced by this.

1. Redo the Cinder Imp and the Gloom Wisp to match the troll, the wolf and the new Drake (about 18 generations).
2. Remake the 8 backdrops at half size so their pixels are the same size as the rivals' (16 generations).
3. Give the remaining still attacks an animation in flight: boulder, club, stone eye, tail, wind blade.
4. Decide whether students get smaller heads to match the adults (about 60 generations).
5. ~~One look for the interface: pixel font only, pixel frames in place of thin borders.~~ Done 2026-12-05: the map's paper, ink and fonts everywhere (see CLAUDE.md, "The look").
6. One animation per attack for the troll, the serpent and the Drake, as the Moon Wolf has.
7. A chest opening animation.
8. **Art in one size and style** (his pick "5", 2026-12-07): backgrounds are drawn at about 2.3x and rivals at 4 to 5x, so their pixels differ in size. Redo the backdrops at the rivals' pixel size and the Year 2 to 7 teachers and creatures in Pip's style, about 200 generations in all. Folds in items 1, 2 and 4.

## D. Beasts on the map (his ideas, 2026-12-05)

The ideas are free to use; two famous Harry Potter versions are not, so ours look and are named differently. Not built.

### 1. A treasure that is a beast

- **What the player sees:** a chest in the Vault, or a book in the Library, that wakes up when you try to open it. You have to beat it to get what it holds, and it holds more than a normal chest.
- **Ours:** the **Snapjaw Chest** (a mimic, an old fantasy idea that belongs to no one): the lid is a mouth, it hops and bites. And the **Flutter Tome**: a spellbook that flaps its covers like wings and throws loose pages like blades. Not a furry book with eyes and a row of teeth that has to be strapped shut: that is the Harry Potter monster book.
- **Rules (first guess):** about 1 chest in 5 is a Snapjaw (none in Year 1); drawing Unlock on it starts a short duel instead of opening it. Win and it drops 4 cards to pick from instead of 3, or a rare one. Lose and you lose only the chest, not the run. A Flutter Tome could sit in a Library room and drop a spell lesson (a free Spell class).
- **To build:** two creatures in `FOE_DEFS` with their own attacks (bite, hop; page blades, flap), PixelLab art in Pip's style (about 20 generations each with idle, attacks and clips), the mimic chance in `chestNode()`, the bigger drop in `chestLoot()`, smoke checks.

### 2. A thief beast that steals your money

- **Needs money first:** the game has no coins yet. Coins would come from duels and chests and be spent in the shop (C, "A shop"). Until then it could steal an ingredient.
- **Ours:** the **Glint Magpie**, a black and white bird that loves anything shiny (real magpies are known for it). Not the Niffler: no name like it, and not a small black furry digger with a duck bill and a belly pouch.
- **What the player sees:** it swoops in on the map like an ambush, grabs part of your coins and flies off across the plan. You can chase it: a short duel where it keeps trying to escape (a timer), and a Spark or Frost that hits it makes it drop some coins. Catch it and you get your coins back plus what it stole from others.
- **Rules (first guess):** steals 30% of your coins (at most 40); escapes after 12 seconds; every hit drops 5; beating it returns everything plus 10. Appears at most once a year, from Year 2.
- **To build:** coins (`META.coins`, shown in the bag and on the map header), the shop, then the magpie (art about 20 generations, an escape timer in the duel, a coin drop effect).

## E. The map becomes a maze (his idea, 2026-12-06)

His words: "change roguelike to maze, many ways to arrive or find the final boss, obstacles which need a lifting spell, shops, secret doors, you can go back to try another path. The map gets bigger, you can expand, drag it and click where to go." It would replace the rows of rooms (pick one of two, always upward) used today.

### What the player sees

- **A bigger school plan for each year**, larger than the screen. Drag to move around it, pinch to zoom (like the Find scenes in Pixeleon). Tap a room you can reach and your footsteps walk there along the corridors.
- **Many ways to the boss.** The boss room is at the far end; several corridors lead to it, some short and guarded by strong rivals, some long and quieter.
- **You can go back.** Rooms you have cleared stay open; walk back to try another corridor, visit a shop again, or reach a door you could not open before.
- **Only what you have seen is drawn.** The plan starts with the entrance and the rooms next to it; each new room you reach draws itself in ink (the reveal built on 2026-12-06), so exploring feels like drawing the map.
- **Obstacles that need a spell:**
  - **Lift** (our own spell, not the famous feather one; working name, shape to choose, maybe a loop that rises): lifts a fallen statue, a stuck portcullis or a heavy crate out of a corridor.
  - **Unlock** (already in the game): locked doors as well as chests.
  - **Secret doors:** a crack in a wall that only shows when you tap near it, or a new map spell (working name **Reveal**, from a later year) that shows every secret door in view. Secret doors lead to shortcuts, treasure rooms or a hidden way to the boss.
  - Other ideas to pick from later: a flooded cellar that needs Frost to walk on, cobwebs that need Ember, a wind tunnel that needs Gust.
- **Dark rooms and Glow** (his idea, 2026-12-06; he named the famous light spell, so ours is **Glow**, working name, a map spell like Unlock that takes no spellbook place). A room you have not entered shows only its outline and a question mark: you do not know if a rival, a beast, a chest (or a Snapjaw Chest, D1), a shop or nothing waits inside. Drawing Glow (shape to choose: maybe a small spiral outward, or a tap-and-hold that grows a circle) on a room next to you lights it from the doorway: its ink figure and name banner appear (the same pop-in as the map reveal), and for a rival their moves and type badges, so you can decide to go in, prepare your spellbook, or take another corridor. Rules to decide: a cooldown in rooms walked (for example once every 3 rooms) or a few uses a year, so it stays a choice; lit rooms stay lit; Year 1 starts with it or it is taught in Year 1's Spell class as the first map spell; whether it also shows a secret door's crack in the lit room (then Reveal may not be needed).
- **Shops:** a small shop room (a stall in the Great Hall, a cupboard behind the Potions Cellar) selling ingredients, potions, a treasure or a wand. Needs coins (see D2): coins from duels, chests and secret rooms.

### Rules to decide (first guesses)

- **Something has to cost when you wander**, or the run has no tension. Suggested: a candle for the year (shown in the header) that burns one notch for each room you walk to; when it runs out the boss comes to find you. Going back costs candle too, so you choose.
- Rivals stay beaten; dorm rooms rest you once each; shops restock once a year.
- Each year's maze is made from a seed (the same for everyone on a given year, or new each run: to decide).
- Size: about 20 to 30 rooms a year, growing with the years; Year 1 smaller as the lesson.

### To build (in order)

1. A maze generator: rooms on a grid with corridors, a guaranteed path to the boss, side loops, dead ends with treasure, places for locked, blocked and secret doors that the player's spells can open.
2. The bigger plan: draw any size of maze with the current ink style, a canvas you can drag and pinch (with the minimap idea from Pixeleon), and tap-to-walk with path finding along corridors.
3. Saving the whole maze state in the run (`RUN`), and Continue.
4. Dark rooms and Glow; obstacles and Lift (spell, shape in `recognize()` with strokes in `tests/rec.js`, Spell class teaches it), locked doors with Unlock, secret doors and Reveal.
5. Coins and shops.
6. The candle, then balancing by play.

### Notes

- It is a big change: the rows code (`newRun()`, `showMap()`, `drawPlan()`, ambushes, the step count) would be rewritten. A first version could keep today's rooms and duels and only change how you move between them.
- The famous school map and its footsteps stay borrowed only as an idea: no names, script or wording from it.
- Open: whether bosses can also wander; whether a year can be left early; how the step counter on the header becomes the candle.

### Year 1 maze, first draft (2026-12-10, his ask: "start to design mazes for Year 1... wider and larger map... forest where you face beasts by luck walking in brush, dark rooms you can see into with the light spell, obstacles for Lift, cracked secret walls for Blast, the goal is graduation after beating the bosses and rivals you are required to beat; use all the icons we did for the roguelike")

A design draft only: nothing in the game has changed. The draft is a page of its own, `docs/review/maze-y1.html` (live at `/docs/review/maze-y1.html`): the map drawn with the run map's paper, walls, lettering, ink figures and name banners; drag to move, tap a room to read it, and a second view shows what you see at the start. Pictures: `docs/review/maze-y1.png`, `maze-y1-start.png`, `maze-y1-phone.png` (`node tests/shot-maze.js`). The rooms and doors are two lists at the top of the page (`ROOMS`, `DOORS`), meant to move into the game as they are.

- **Size:** 29 rooms on a grid 6 wide and 7 tall, 138 x 86 px a cell: 2.3 phone screens wide, about 1.3 tall (today: 8 rows on one screen).
- **Goal:** the report card. Three **seals**, each a duel you must win: Pip (Duelling Hall), Odile (Library), the Cellar Troll (Deep Cellar, dark). With all three the **Sealed Door** opens to the Lower Cellars and Prof. Vell (best of 3). Beat him and you graduate from Year 1. Bram's spar, the raider, the imp and the forest are not needed.
- **Zones:** south = School Gate (start) and Great Hall (Wren, the report card). West wing = Duelling Hall, Dormitory, Spell Classroom, Library, Reading Nook (dark), Trophy Room (behind a fallen statue), Hidden Study (behind a cracked wall: a wand). Middle = Courtyard (crossroads), Practice Yard (Bram), Greenhouse (ingredients), Vault (locked). East and cellars = Kitchens (a snack), Potions Cellar, East Corridor (a raider in the way), Cellar Stairs, Store Room (dark: a chest), Wine Cellar (dark: an imp hides), Raiders' Stash (behind a cracked wall), Deep Cellar, Sealed Door, Lower Cellars. North-west = the Whisperwood: Forest Edge, two Thickets, Bramble Path (all brush), the Clearing (a guarded chest), and the Old Drain (behind a grate), a shortcut from the forest to the Sealed Door.
- **Ways to the cellars:** the East Corridor (short, a raider you can see), the Kitchens and Potions Cellar (longer, then the dark Wine Cellar where an imp may jump you), or the forest and the Old Drain (fights by luck, needs Lift).
- **First guesses for the rules** (all to decide with him):
  - **Walking is free** and beaten rooms stay open; the risk is in brush and dark rooms. The candle idea above is the alternative.
  - **Brush:** every step can start a fight with a wild creature, 1 step in 4. Candidates for them were made the same day: see "Wild creatures you can catch" below.
  - **Dark rooms:** shown as a dark box with a question mark. **Light** (his light spell; our own name) shows what is inside from the doorway: 3 uses, back at the Dormitory; taught free at the first Spell class. Walking in blind onto a creature means it strikes first.
  - **Lift and Blast are not first-year spells** (Lift Year 3, Blast Year 4). Draft answer: Lift can be bought for the map in Year 1's Spell class (in duels from Year 3); a cracked wall breaks with Blast **or a Fire flask** (its recipe would move from Year 2 to a chest in Year 1's Store Room). The Vault needs Unlock (Year 2) and stays shut in a first Year 1: a reason to replay.
  - **Secret rooms** are not drawn until opened; the crack shows only from the room beside it.
- **Draft marks drawn in code** (no PixelLab yet): rubble in a doorway, a cracked wall, a padlock, the three seals, grass tufts, pines. Real icons would be about 6 generations.
- **Next step if he likes it:** make the draft walkable on the same page (tap to walk, the map drawing itself as you go, brush rolls, Light), still outside the game; then swap Year 1's rows for it.

### The candle, as a walk-through on the draft (2026-12-10, his ask: "show me candle idea draft?")

Still a draft outside the game: the button **Walk it** on `docs/review/maze-y1.html`. Pictures: `docs/review/maze-y1-walk1.png` to `-walk5.png` (`node tests/shot-maze.js`).

- **What you see:** a candle lying under the title, 30 notches long, with a flame at its burning end and "26 of 30"; under it what you carry (Seals 1 of 3 · Light 3 · Lift · Fire flask). The map starts with the School Gate and what you can see through its door, and draws itself as you walk.
- **Walking:** tap a room you can see, read it, then **Walk here · N notches**. Every room you walk to burns one notch, going back too. You stop in every new room and when something jumps out of the brush (1 step in 4).
- **Dark rooms:** from the room beside one you choose **Walk in blind** or **Cast Light** (3 uses, taught at the first Spell class, back at the Dormitory; Light costs no candle).
- **When it is out:** the school goes dark and the boss comes to find you where you stand; the last duel starts with the health you have and the seals you won (first guess: each missing seal makes him stronger). Reaching him first with notches left could pay a little knowledge each.
- **The numbers** (first guesses): 30 notches; the shortest way to graduate burns 11 (Gate, Great Hall, Duelling Hall, Spell Classroom, Library, Practice Yard, Courtyard, East Corridor, Store Room, Deep Cellar, Sealed Door, Lower Cellars), so 19 are yours to spend: the Dormitory and back is 2, the forest Clearing and its chest about 10, the Raiders' Stash 4. You can not see everything in one year.
- **Stand-ins in the draft:** every duel is won; Lift comes with the first Spell class; the Store Room's chest gives the Fire flask for cracked walls; the Vault stays locked.
- **Open (he answered "candle is ok" the same evening: the candle stays):** whether classes, resting or brewing burn notches (draft: no); whether a treasure can add notches (a spare candle stub in a chest); the size per year.

### Wild creatures you can catch (2026-12-10, his ask: "generate rats, creatures... you might catch like pokemon to be pet, as in roadmap, after learning the catch spell in Creatures class; same style as the creature art")

Candidates only, nothing installed: `python3 art/style.py <name> 48 3 "..."` made 25 pictures each in Pip's look (the same style pictures as the imp, wisp and troll): `art/raw/style/{rat,bat,spider,sprite,fox,owl}_<i>.png`, sheets `art/raw/style/<name>.png`. Four of each are on `docs/review/creatures.png` (A to D): Cellar Rat (0, 1, 3, 8), Dusk Bat (0, 3, 4, 12), Thicket Spider (0, 2, 6, 3), Thorn Sprite (0, 3, 6, 9), Wood Fox (0, 1, 2, 16), Barn Owl (0, 4, 12, 3). 60 generations (10 a call; the script printed 20 for some because two jobs ran side by side and each read the other's spend); 545 left. All folklore kinds with our own names; no creature or word from the books.

- **Where they live** (draft): rats and bats in the dark cellar rooms, spiders and sprites in the forest brush, the fox deep in the brush (rare), the owl at the Clearing (rare). The imp stays the cellar ambusher.
- **Wild first, pet second:** a wild creature is a short fight with one or two attacks of its own (bite, swoop, web that slows your wand, thorn dart). This joins section G: the familiar is no longer picked from a nest, it is caught.
- **The catch spell** (working name **Tame**; our own word and stroke, to pick with him) is taught in Creatures class. Draft rule: it only works on a wild creature below a third of its health, and the weaker it is the surer the catch; drawn like any spell, it costs your turn if it fails. One familiar walks with you at a time (`RUN.pet`); a second catch asks which to keep.
- **What a familiar does** (guesses, one small effect each, as in G): rat finds 1 extra ingredient after a duel; bat shows what is in a dark room beside you once a year for free; spider's web slows the rival's first spell; sprite stings for 1 when you parry perfectly, once a duel; fox makes Ember burn a second longer; owl makes the rival's tell last longer.
- **To build after his picks:** per creature a base and its clips (idle, hurt covered up with the mouth shut, one or two attacks, beaten: about 10 to 15 generations each); a small pet sprite by your health bar can reuse the idle clip scaled down. Then the brush fights on the maze, then Creatures class and Tame.

### The rat, to try (2026-12-11)

The Cellar Rat can be fought in the Test lab (8 health, one 2-damage bite that jumps at you) and tamed on the Tame draft page with its own moving clips. Not yet: the rat in the maze's tall grass, a walk-in clip, a clearer eating clip with cheese (1 image), Tame in the game itself.

### His answers, 2026-12-10 (evening): the candle stays, candle art, and how Tame plays

- **"Candle is ok"**: the candle is the rule for the maze (walking is not free). Light with 3 uses and the Lift / Fire flask stand-ins are still his to confirm.
- **"Can you [do] candles as well?"** (read as: candle art, and candles to find): `python3 art/items.py gen candle --seeds 3,7,11` and `gen candle_stub --seeds 3,7` (`DRAFT` in `items.py`: prompts kept, not in the build; 5 generations) -> `art/raw/items/candle_*.png`. The draft's header now shows `candle_11` burning down (its wax is 12 rows taller when full and loses them as notches burn; the flame flickers; smoke when out) with one pip a notch. **Candle stubs** add notches: Kitchens +4, Trophy Room +6 (behind Lift), so a detour can pay for itself. If he meant something else by "candles", ask.
- **Do the new creatures match?** `docs/review/creatures-match.png` puts the six A picks under the imp, wisp, serpent, wolf, troll and drake and beside the toad and the two bird forms, all at one pixel scale. Same black outline, flat colours and big heads; they are on 48 px frames, so they stand about as tall as the imp and the wolf. The toad and the bird forms are 32 px icons with bigger eyes: a little cuter, the same family.

### Tame, a first gameplay draft, not taken: see the second draft below (2026-12-10, his ask: "we need a gameplay for Tame; how do [the beast films, the big wizard RPG, the wizard walking game] tame or catch? use spell status, sleep maybe, to make it easy to catch, like Pokémon Go")

How others do it (ideas only; none of their words, items or creatures):
- **The big open-world wizard RPG:** beasts run when they see you. You hold a catch button to pull one into a sack while it struggles, pressing in time a few times; stopping it first with a freeze, a slow or a lift, or sneaking up unseen, makes it easy. Nobody is hurt.
- **The beast films:** each beast is lured with the thing it loves, then coaxed into a case. Never by force.
- **The wizard walking game (the creature-walking game's sibling):** trace a spell shape on the screen; how well and how fast you trace it grades the cast; a colour shows how hard this one is; a potion raises your chance; it may resist or leave.
- **The creature-walking game:** a ring shrinks around the creature and its colour shows how hard the catch is; a throw when the ring is small counts more; a berry calms it; it can break out and run.
- **The creature RPGs:** low health and a status (asleep or frozen best) raise the chance.

Ours, playable as `docs/review/tame.html` (pictures `docs/review/tame1.png` to `4`; all numbers first guesses):
1. A wild creature is a short fight. Beat it and it only leaves ingredients; **knock it out and there is no catch**.
2. **A ring round it shows your chance** by colour (red under 35%, amber, green from 65%) and the number under it. Chance = 10 + up to 40 for how weak it is + its status (asleep 35, frozen 25, held by Bind 20; the best one counts) + 15 while it eats a treat (its favourite ingredient from your bag) - 15 if it is rare; at most 95.
3. **Cast Tame** (in the game: draw its stroke; in the draft a button). The ring shrinks again and again; casting while it is small is a perfect cast, +15.
4. **It struggles** up to three times, then it is caught or breaks free. Breaking free wakes it and makes it attack faster; three failed tries and it is gone.
5. While it is awake it keeps attacking you, so Sleep draught (already a potion), Frost and Bind make the catch both surer and safer: his "use status to make it easy".
6. Caught: it is your familiar (one at a time; a second catch asks which to keep), with one small effect each.
- **Stroke for Tame:** the four-leaf clover is already in the recognizer (it read 100% in the shake test) and casts nothing since Boost took the star; it would cost no new rule. To pick with him.
- **Open:** whether Tame takes a spellbook place or is always with you once learned (like the first Unlock rule); whether a familiar can be lost when a year is lost; treats per creature; whether bosses' creatures (imp, wisp) can be tamed (draft: no).

### Tame, second draft, replaced by the third draft below: its own game, wand away (2026-12-10, late; his words: "we need unique different gameplay for tame, like learn spell, make potion, so this is taming; how does [the famous wizard] catch creatures in the movie world?")

He did not want the first draft (a duel with a catch ring and duel spells; it is in git at commit 3d9aaf5). Taming should be an activity of its own, the way tracing a spell and brewing at the cauldron are.

How it is done in the film world (ideas only): creatures are never beaten into a catch. Trust is earned: approach slowly and never startle it, greet it and wait for it to answer (a bow, answered with a bow), offer what it loves, copy how it moves, calm a guard beast with music. A startled one runs or attacks.

Ours, playable as `docs/review/tame.html` (pictures `docs/review/tame1.png` to `5`; every number is a first guess). The wand is put away, no health bars, no spells:
1. **Treat.** Three ingredients from your bag, one is its favourite; a line of creature lore gives the clue ("Rats gnaw on bark"). The favourite keeps it busy 1.5x longer; nothing at all, 0.75x. This is where Creatures class and a creature page in the book pay off.
2. **Creep closer.** Hold your finger on the picture to walk; the creature grows as you near it (10 steps, about 5.5 s of walking). While it eats you may move. Its ears go up ("?", about half a second), then it watches ("!"): moving while it watches startles it (one of 3 calm lost, two steps back). A sleep draught makes it drowsy for 10 s (slower to look, shorter looks), once.
3. **Greet.** Up close it moves (left, right, up, down) and you copy each move with a swipe before a short bar runs out, 3 in a row (rare ones 4, faster). A wrong or late swipe costs calm.
4. **Bond.** It trusts you: cast Tame, the spell from Creatures class (in the game, draw its stroke once; in the draft a button). No luck involved: the skill was getting here.
- **Calm gone:** a common one turns on you (a wild fight, it strikes first); a rare one is simply gone.
- **Each kind differs** (`CR`): the rat and bat are the easy ones; the spider looks often; the sprite sometimes lifts its ears for nothing (a trick); the fox and owl are rare, with shorter warnings or longer stares and four moves. Favourites: rat ironbark, bat moth, spider spring water, sprite sunleaf, fox sparkroot, owl cinder.
- **Why it fits:** the same finger skills as the rest of the game (timing like a parry, swipes like strokes), ingredients and potions get a second use, and nothing is hurt.
- **Open:** Tame's stroke (the unused four-leaf clover is still the suggestion); whether the phone's tilt or microphone should be the "stand still" (the phone-is-the-wand idea); whether you may try the same creature again after it flees; music as a second way to calm (a later idea).
- **Untested:** by him, and on a real phone (holding and swiping were checked with a simulated finger at 360 px).

**The rat on four feet** (his note the same evening: "rat should look like wolf, 4 feet in floor"). The first rat stood upright like a person. `art/style.py` takes two more arguments: the style pictures (here `wolf,imp,pip`) and the view. Two calls of 25: `rat4` (side view, realistic) and `rat4f` (front, prowling like the wolf). `docs/review/rat4.png` shows the wolf, the rat before, front picks A to D (`rat4f_6`, `_2`, `_20`, `_13`) and side pick E (`rat4_1`); the Tame draft uses A. 20 generations; about 520 left. His pick is open.

### Tame, draft 7: a trail per creature, no grab (2026-12-11)

- **Suitcase in place of the token** (2026-12-11, candidates only): six stills on `docs/review/pick-case.png`. After his pick: open, close and shake, success clips; then the Tame draft uses it.
- **Tame, draft 8** (built 2026-12-11): the catch is a clover of bright light in the Tame stroke's shape that folds into a ball, drops into suitcase B, which shuts and wobbles three times, then bursts with light (caught) or pops open (it runs). In the maze (2026-12-12): a wild one jumps you with a flash and a zoom straight into the duel (no card), in the forest from the tall grass, and wanders into finished or empty rooms too (`MZ_ROAM`, mostly rats in the cellars). On 2026-12-12 (his notes): no chances shown to the player anywhere, and a tamed creature's card says what it does in a duel (its gift and its call from "Familiars in a duel"). Open: whether the case should stay on the floor afterwards, a lock without the clover (he said no clover inside), and the case in the real game once Tame is built.

- **Wild creatures in the tall grass**: the imp and the Cellar Rat now (built 2026-12-11). Next: battle art for the bat, spider, sprite, fox and owl (a base and clips, about 10 generations each), then add each to `MZ_WILD`; after a won wild fight, the stay roll and the Tame mode with the suitcase.



His idea: "instead of obstacles, each creature has a pattern, e.g. the rat: you follow an S path without failing the stroke path, holding Lift", then "should we remove that the creature can grab the item and focus on doing the path carefully?" (yes).

- **Trails** (`PATHS`): rat an S, bat a zigzag, spider a line and a hook, sprite a wave, owl a C, fox an S with a loop (the rare one, and its trail is narrower). Dots on the floor from where the food lands to the trap circle; a soft band shows how far you may stray (`TOL`, 6.5% of the screen width, per creature `tw`). What you have covered turns gold, and the Lure step fills with it.
- **Off the trail** the band turns red; off for 0.5 s (`OFF_T`) and the food drops and it runs (you keep the food).
- **No grab.** It walks the trail behind the food (`LAG`) and never catches it, so you can go as slowly as you like. When the food reaches the circle it walks in.
- **Speed** fills the Alert bar (a fuller bar lowers the catch chance at the end); only a full bar makes it leave. Freezing while it stares, and letting go, are as before.
- No obstacles at all (his note: "remove obstacles"): the floor holds only the trail and the trap circle.
- The trail is dots only (no blurry band); they turn red while you are off it.
- The token that catches it: six PixelLab candidates (gold coin, glass orb, bronze locket; `docs/review/pick-token.png`), waiting for his pick.

Untested by him. Open: the trail widths with his thumb; whether the trail should be hidden until Lift (now shown from the moment the food lands).

### Tame, draft 6: things in the way, Lift on the sniff, a trap circle, a lucky catch (2026-12-11)

His notes: "add obstacles like barrels... if it's forest then bushes... if you touch those obstacles it drops", "trigger the spell when the rat is sniffing, don't show the stroke, we have this UI as spell equipped", "success tamed, like Pokemon luck? some success animation?", "add spell Lift and the material in this tame duel UI", "can we design something other than 'bring it past this line', it's a game", "show a progress bar for each step", "don't make it fast for the creature to grab the food".

1. **Food** as before. **Lift** while it sniffs the food (the Lift box and the Lift step glow gold, "Now!"). Too soon, while it is still walking up: it jumps back and the Alert bar fills by half; the second time it is gone. Too late: it eats the food (one less in your bag).
2. **No stroke guides.** Lift and Tame are two boxes in your bottom row, like spells in a duel, showing their stroke; the six foods follow after a divider. Tap a spell box for a reminder.
3. **Lure round things.** The cellar has barrels and a crate, the forest a bush, a stump and a rock (code-drawn stand-ins, `OBS`, `SPR`). The floating food's shadow must not touch one (it turns red just before); touching drops the food and it runs (the food stays in your bag). The creature follows the food's own path (`S.trail`), so it walks round the same things.
4. **The trap circle** (`TRAPC`): a ring of glowing rune marks on the floor near you, in place of the line. It must step inside.
5. **A slower grab**: it slows down near the food, and only takes it after 1.2 s close (`GRAB_T`; a red ring fills round the food, and empties again when you pull ahead).
6. **Steps** under the Alert bar: Food, Lift, Lure, Copy, Tame, each with its own fill (the sniff, how near the circle it is, the moves copied, the wobbles); done ones get a check.
7. **The catch is luck**: after the clover a gold clover seal turns and closes round it, it shrinks into a token, and the token wobbles three times (a tick each, a green pip when it holds). Each wobble holds with p^(1/3), so all three = p = its base (rat .85, bat .8, spider .75, sprite .7, fox and owl .5) + up to .15 for a calm creature (empty Alert bar), at most .97. Shown before you draw ("Catch chance 97 in 100"). Success: rays, stars, "Tamed!" and a "New familiar" card with its picture and gift. Fail: the token cracks, it pops out and runs. Small sounds made in code.

Untested by him; all numbers are first guesses. Open: PixelLab pictures for the barrels, crate, bush, stump and rock (stand-ins now; I ask first); whether two rolls of luck (does it stay, does the token hold) is one too many; whether the catch chance should also grow with how cleanly you copied its moves.

### Tame, draft 5: a duel screen (2026-12-11)

The Tame page now looks like a duel: the rat's Alert bar where a rival's health is, your foods in the spell boxes, your wand with a line of light to the floating food. The rat takes the food it reaches (one less in your bag), and it notices food that moves faster than it walks or floats too far ahead (suspicion fills; full = it leaves). In the game the wand and the strokes would show as in a duel. Open: the numbers, a walk clip, Tame in the game itself.

### Tame, fourth draft: the lure (2026-12-11, his idea)

1. **Food.** Drag its food onto the floor; it lands in the middle and the creature comes for it.
2. **Lift.** Before it gets there, draw Lift (a line with one loop). Too slow and it eats the food and leaves. A wrong stroke only costs time.
3. **Lure.** Hold your finger down and draw the floating food toward you; it follows. Let go: the food drops and it runs. Let it catch up: it grabs the food and runs. When it goes alert (?) and stares (!), freeze but keep holding. Too far ahead and it just waits.
4. **Copy** its greeting, then 5. **Tame**: the four-leaf clover, one try.

Untested on a phone: how hard holding and dragging is with one thumb, and the speeds (`spd`, `GAP`, `LEASH` per creature are first guesses). Open: whether Lift costs its own spellbook place here; a walk clip for the rat (it bobs with its idle clip while it follows).

### Tame, third draft: one try (2026-12-11; his words: "use rat A, we should use spell tame in the end, should be once try if catch my movement, add clover spell for test, should be once try as well. add materials icons to feed, drag it to floor. each animal has preferences food, if you feed food wrong it leaves. don't say ears up... spider don't have ears. tame possibility for each creature: beat battle, trigger possibility luck if we can enter tame mode?")

Playable as `docs/review/tame.html` (pictures `docs/review/tame1.png` to `6`; every number is a first guess). The second draft (three calm, a button for the spell) is in git at c8bb5c5.

0. **Luck after the fight.** You beat a wild creature. Whether it stays to be tamed is luck, a chance per kind (`stay`): rat 60 in 100, bat 55, spider 50, sprite 45, fox 25, owl 25. If it does not stay you only get its loot. In the draft a button rolls it.
1. **Feed.** The six ingredients are a shelf of the game's own pictures; drag one onto the floor (a tap works too). Each kind takes one food only (rat ironbark, bat moth, spider spring water, sprite sunleaf, fox sparkroot, owl cinder); a line of lore is the clue. **The wrong food and it leaves.**
2. **Creep closer.** Hold the picture to walk while it eats; it goes "alert" (no word about ears: not every creature has them), then watches. **Seen moving once and it is gone.** A sleep draught still makes it drowsy for 10 s, once.
3. **Greet.** Copy its 3 or 4 moves with swipes in time. One wrong or late swipe and it is gone (my reading of "one try"; he named only the movement and the spell).
4. **Tame.** Wand out: draw the four-leaf clover on the picture, in one line. The draft reads it with the game's own `recognize()` (taken from `index.html` when the page loads), so what it accepts is what the game will accept. **One try:** any other stroke and it runs. A slip shorter than 90 px is not counted as a try.
- **Rat:** candidate A (`art/raw/style/rat4f_6.png`, front view on four feet) is his pick. Not installed: wild creatures are not in the game yet.
- **Open:** what may raise the luck (ideas: a win without losing health, ending the fight with it asleep or frozen and not with a heavy hit, a level of Creatures class, a familiar already tamed that it likes); whether the roll shows as a number before the fight; whether the food is used up when it is wrong; whether Tame takes a spellbook place; whether the greeting should allow one slip.
- **Untested:** by him and on a real phone. Checked with a simulated finger at 360 px: dragging food, holding, swipes, and the clover drawn five ways (from the middle, backwards, from a leaf tip, small and tilted, shaky), all read as the clover; a circle is refused.

### Familiars in a duel: how everything you tamed is used (2026-12-11, his ask: "add in roadmap how can we use all we tamed for duel?"; a plan, nothing built)

- **You keep them all.** Every creature tamed lives in the den (a page in the book, "Familiars · 2 of 6", and a corner of the Dorm). This replaces "one familiar at a time".
- **You bring a few.** Before a year's first step, and again at the Dorm, pick who comes: 1 in Years 1 and 2, 2 in Years 3 and 4, 3 from Year 5 (it grows like the spellbook). The ones brought show as small round portraits over the left end of your bar, opposite the wand.
- **Each does two things.** A quiet gift that is always on while it is with you, and a **call**: tap its portrait and it runs out onto the floor (the walker that Viper's snake already uses, `S.pets`), does its trick and comes home. A call loads like a spell, slowly (first guesses 20 to 30 s, with a first load).

| Familiar | Always on | Call |
|---|---|---|
| Cellar Rat | 1 more ingredient after every win | **Snatch:** runs to the rival and steals one potion (spills one being drunk); a creature is bitten for 1 |
| Dusk Bat | shows what is in a dark room beside you (maze) | **Screech:** the spell the rival is charging is lost; no damage |
| Thicket Spider | the rival's first spell of the duel loads slowly | **Web:** the rival is stuck for 2 s, no dodge and no parry; it holds flyers, which Lift can not |
| Thorn Sprite | stings for 1 on a perfect parry, once a duel | **Swarm:** 3 stings of 1 over 3 s that can not be parried |
| Wood Fox | your Ember burns a second longer | **Decoy:** the rival's next attack goes at the fox and misses you |
| Barn Owl | a rival's spell shows a moment earlier | **Watch:** for 6 s the perfect-parry moment is wider |

- **They can be hit, never killed.** While one is out on the floor the rival may Spark it, as rivals already do to a snake; a hit sends it home tired until the duel ends.
- **Rivals bring theirs** in later years (a teacher with an owl, a raider with a rat), with the same rules, like every other spell and potion.
- **The bond grows** when you feed one its food at the Dorm (ingredients get one more use): three levels, each a shorter load or a stronger call, like the hall ladder.
- **Pairs with spells,** as rewards like the other combos: Web then Storm, Screech then Blast, Decoy then a Counter.
- **All six tamed:** a title and a small gift (first guess: creatures stay more often).
- **Outside duels (the maze):** bat dark rooms, rat finds ingredients in an empty room, owl shows a secret door, spider crosses a gap, fox smells a brush fight before you step, sprite gives the candle 3 notches once a year.
- **Art it needs:** per familiar an idle, a run out from the side, the trick, a covered-up hit: about 8 to 10 generations each, about 60 for six.
- **To decide with him:** bring one or a team; a tap or a drawn stroke to call; whether a lost year takes back the creatures tamed in it (the "all goes back" rule says yes); whether a familiar may be swapped mid-year.

### Year 1 played many ways, the years plan, map spells drawn, three dormitories (2026-12-11, his ask: "review many scenarios to complete year 1, then we have to work year 2 etc. Should all locations be the same or do we move around... when we open the map, do we click each room or does it show all locations like the ink map... I should use spell stroke for light, lift, blast, those spells will have to be learned in their year. Lift and light you can learn in spell class if you have knowledge points, or found a spell book in a treasure if lucky. When you open year 2, mention new spells and potions that can be found in this map or learned", and "we must set up a dormitory for the 3 halls")

Still a draft outside the game (`docs/review/maze-y1.html`); nothing in `index.html` changed. Pictures: `maze-y1-walk1.png` (the year card), `maze-y1-class.png` (Spell class prices), `maze-y1-cast.png` (drawing Light), `maze-y1-walk5.png`, `maze-years.png` (all seven year cards).

**What changed in the draft**
- **31 rooms, three dormitories**: Lantern (off the Duelling Hall), Tide (off the Kitchens), Thorn (off the School Gate), each a dead end two rooms from the Great Hall, each with its hall's crest in ink. You pick your hall on the year card; only your own dormitory lets you rest (health, Light's uses). Another hall's says "only its own students rest here". What the other two could give is open (see decisions).
- **Map spells are learned and drawn.** Spell Classroom sells **Light for 1 knowledge** and **Lift for 5** (beside Mend 1, Gust 1, Disarm 3). A chest can hold a **spell book** by luck (Store Room 25%, Forest Clearing 50%): it teaches the map spell you lack, free. To use one you tap "Cast Light" / "Cast Lift" and **draw its stroke** on a slate; the page reads the stroke with the game's own recognizer. A wrong stroke loses nothing. Knowing Lift does not open the statue: you must be beside it and draw it.
  - **Lift** = its game stroke, a line with one loop. **Blast** = ┌ (Year 4). **Unlock** = Φ (Year 2).
  - **Light needs a stroke of its own**, since all 25 are used (the star is Boost, the clover Tame). Tried against the game's recognizer, 400 shaky copies each: a line with a circle on the tip reads as an unfinished circle; a question mark is half read as Guardian's C; fish, heart, dome, N, Z, arrow and arch all read as strokes in use. **The lamp post (a line up that curls over at the top, like a cane) reads as nothing in use: 100% free.** Its rule (`lampRule()` in the draft: a straight upright post for at least a third of the stroke, then the top swings round half a turn one way and ends beside the post) fires only on strokes the game calls unknown, so no stroke in use can change. `node tests/shake-lamp.js`: lamp posts (curl left or right, small, big, with a short drop, very shaky, tilted to 25 degrees) read as Light 100%; a curl only two-thirds done 49%; the 25 strokes in use, 20,000 shaky copies: 0 read as a lamp.
- **Shut doors stay shut until opened**: the statue (Lift, drawn), a cracked wall (a Fire flask thrown from beside it; the flask is used up), the Vault (Unlock, Year 2).
- **Knowledge in the walk**: Pip 1, Odile 1, the raider 1, a spar with Bram 1, an old book in the Reading Nook 2, the Raiders' Stash 3.
- **A year card opens each year** (and the button All years shows the seven): where you are, what you can learn (with prices), what you can brew, what you may find, what opens, what stays shut, the goal.
- Digits use the game's own digit font (Pixelify's 5 read as S on the price list).
- **Phone, tablet, desktop** (his note the same day): under 900 px wide the room text sits under the map (phone, tablet upright); from 900 px it is a panel beside the map, the candle sits beside the title and the map is centred (tablet on its side, desktop). Year cards: 1 column on a phone, 2 on a tablet, 4 on a desktop. The maze in the game must follow the same rule: the run map's side panel on wide screens, the bottom sheet on phones.

**Year 1, played many ways** (`node tests/sim-maze.js`; 2,000 years per way of playing; duels are counted, not fought; candle 30)

| Way of playing | Graduates | Walked | Left at the boss | Notes |
|---|---|---|---|---|
| Straight to graduation | 100% | 11 | 19 | 12 rooms, 4 needed duels + the raider |
| Round the raider by the Kitchens | 100% | 15 | 19 | the Kitchens' candle stub pays for the detour; the Wine Cellar imp is still on the way |
| Careful: classes, rest, Light at every dark room | 100% | 19 | 15 | Light cast 4 times (3 uses + a rest) |
| Never learns Light | 100% | 11 | 19 | walks into 2 dark rooms blind |
| Forest Clearing chest, then the school | 100% | 21 | 9 | 2 brush fights + the guard; Lift from the spell book 64% |
| Saves for Lift (every knowledge duel, then the Trophy Room) | 100% | 19 | 17 | earns 6, spends 6: nothing left for Mend, Gust or Disarm |
| Lift, then the Old Drain | 100% | 24 | 12 | the Drain saves 1 notch and costs 2 brush rolls |
| Fights everyone, buys duel spells | 100% | 23 | 11 | earns 6, spends 6 |
| Troll first | 100% | 19 | 11 | |
| Both secret rooms | 100% | 24 | 6 | Stash reached 36% (one lucky flask), Hidden Study never (needs a second flask) |
| Sees everything, turns for the boss in time | 98% | 27 | 5 | 19 of 31 rooms |
| **New player: always the nearest room not seen, boss once the seals are won** | **52%** | 31 | 6 | **candle out 48%**; with 36 notches out 22%, with 24 out 78% |
| Sees everything, never looks at the candle | 0% | 37 | 0 | 24 of 31 rooms |

What this says:
- **30 notches is generous for anyone with a plan and tight for anyone without one.** The shortest way is 11. But a player who simply opens the nearest unknown room (which is what a first-time player does) runs out about one year in two; three dormitories and the forest are where the notches go. Either Year 1 gets **36 notches**, or the bell rings at 10 left ("the candle is low: the Sealed Door is N rooms away"), or both. My pick: both, and 30 from Year 2.
- **There is no fight-free way to the cellars**: East Corridor = the raider, Kitchens way = the imp in the dark Wine Cellar, Old Drain = brush. Idea: Light shows the imp from the doorway, and a creature you have seen can be slipped past (no fight, 1 extra notch).
- **The Old Drain is not a shortcut** (saves 1 notch, costs Lift and 2 brush rolls). Either it comes out nearer the Deep Cellar, or it holds something (a candle stub, an ingredient).
- **Lift at 5 costs the whole year's knowledge** (6 can be earned before the boss, 9 with the Stash). That is a real choice (the Trophy Room and its candle stub, or three duel spells), but it means most first years will not have Lift unless a spell book drops. Without it being sold at all (spell book only) the Trophy Room is reached 10% of years.
- **The secret rooms are Year 2 content in practice**: one flask by luck opens one wall at most. Fine if said on the year card ("stays shut").
- A lost year takes back what it gave (the game's rule), so a map spell bought in a failed Year 1 is lost too.

**His two questions, answered (proposal)**
- **Same school or moving around?** The same school every year. You learn it, and that is the pleasure: a door that was shut in Year 1 opens in Year 2 with the spell you just learned. Each year adds **one new wing** and moves the people and creatures about. Exactly one part moves: from Year 5 the Old Hall wing's rooms change places when the bell rings (how often is open; a first guess is every 8 notches), which is the "school that moves" as one feature, not as a map you can never learn.
- **One sheet or room by room?** One sheet, like the ink map: you open the map and see every room you have found, the ink drawing itself as you walk; rooms beside you show as a door and a name, dark rooms as a question mark, secret rooms not at all. Tap a room to read it and walk there. You never open rooms one at a time. What you found stays drawn in later years (in faded ink until you walk it again).

**The seven years (the year cards, `YEAR_CARDS` in the draft; all to agree with him)**

| Year | Where | Map spell (drawn) | Opens | New to learn or find | Goal |
|---|---|---|---|---|---|
| 1 | the school: 31 rooms, the Whisperwood's edge | Light 1 kp, Lift 5 kp (or a spell book) | dark rooms, the fallen statue | Mend, Gust, Disarm; Sleep draught; candle stubs | 3 seals, Prof. Vell |
| 2 | + the Old Well and its tunnels | Unlock (Φ), 2 kp | the Vault, locked chests; a Fire flask opens the Hidden Study and the Stash | Frost, Ember, Bind; Fire flask | the Well Serpent |
| 3 | + the deep Whisperwood | Lift also in duels | fallen trees, the Old Drain | Storm, Viper, Soak; Tame in Creatures class; Quick tonic | the Moon Wolf |
| 4 | + the Cup Arena and the visitors' camp | Blast (┌) | any cracked wall without a flask, thick walls | Hex, Undo; Ironbark | the Cup final |
| 5 | + the Old Hall wing (rooms change places at the bell) | Reveal (∠) | hidden doors | Mirror, Smoke | the Grey Duelist |
| 6 | + the North Tower, floor by floor | none new (idea, not on the card: Morph, a toad fits through a grate) | scorched rooms to search | Muddle, Guardian; mastery | the Cinder Drake |
| 7 | the whole school, raiders hold rooms you must win back | all of them | everything | Bulwark, Boost; mastery | the Raider King at the School Gate |

**Decisions for him**
1. Light's stroke: the lamp post? (If yes it goes into the game's recognizer with its own icon and effect.)
2. Do map spells take a spellbook place like Unlock does (his rule of 2026-12-08)? With 2 places in Year 1 that would mean Spark or Parry stays home. Proposal: map spells live in their own **satchel** (no limit, never shown in a duel), and Unlock moves there too.
3. Lift sold in Year 1 for the map at 5, with its duel use from Year 3? Or spell book only in Year 1?
4. Candle: 36 in Year 1 with a bell at 10 left, 30 later?
5. Other halls' dormitories: nothing (as drafted), or a trade (a hall friend gives one ingredient or one hint a year)?
6. Fire flask in Year 1 only by luck (as drafted)?
7. Slipping past a creature you saw with Light?

**What I suggest building, in order**
1. The Year 1 maze inside the game behind a test switch (the Test lab's "Maze" button), with the art we have: rooms, doors, the candle, the seals, real duels, the three dormitories, the year card. No new art needed to try it.
2. Light in the recognizer (lamp post), Light and Lift drawn on the map, Spell class prices, spell books in chests.
3. The map marks as real pixel art (list below), after his yes.
4. Wild creatures in the brush (needs his letter picks for the other five, then their clips).
5. Year 2's map: the same sheet plus the Old Well tunnels, as a draft page first.

**Art needed, for his approval before anything is generated** (PixelLab estimates; nothing made on 2026-12-11)
- Map marks, about 8: fallen statue / rubble, cracked wall, grate, padlock, the seal, spell book, candle stub on the map, a dormitory bed in ink.
- Light: stroke icon 1, cast effect (a glow that opens) 1. Lift's and Blast's icons and effects exist.
- Wild creatures: six kinds x about 8 clips (idle, hurt, beaten, attack, dodge) = about 50, after his picks.
- New room pictures in ink: a few a year (Year 2: well mouth, tunnel, underground pool = 3).
- Duel backgrounds for new places: Whisperwood (1), tunnels (1), arena (1), tower (1), about 1 a year.
- Familiars in a duel (their walk-out clips): about 60, later.

### Year 1 maze in the game as a test, and the Year 2 sheet (2026-12-11, evening; his words: "only show my hall dormitory so we can fit more in the map", "add room where you transport to another via fireplace, show animation fire following map style, it cost much knowledge point but save notch candle", "1 ok lamp", "notches reset every year", "lift should unlock new rooms in his year", "we have creature class to learn what creatures like eat to give correct ingredients, and improve chances to catch creatures, boost creatures for duel?", "lets build year 1 maze test switch", "map 2 as draft")

**His answers, and what they changed**
- The lamp post is Light's stroke.
- Light takes no spellbook place (my reading of his answer to the question about places: "the school has a spell room, a potion room"; Unlock still needs a place). Easy to change.
- The candle is new every year (36 notches in Year 1).
- Lift is a Year 3 spell again: in Years 1 and 2 the Trophy Room and the Old Drain stay shut.
- One dormitory on the map, your own hall's.
- Hearths: his fireplace travel. A hearth takes you to any other hearth you have stood at this year, for knowledge and no candle.
- The bag, the spellbook and the potion boxes are on the maze as on the old map (the draft page left them out on purpose: it only shows the sheet).

**In the game, behind a switch** (title, Settings, "Maze map for Year 1 (test)"; or `?maze` in the address; off by default, Year 1 only; how it is built: CLAUDE.md)
- 29 rooms, the sheet of the draft without the two other dormitories. The same map screen as before, so health, knowledge, bag, spellbook and potions are where they were.
- Candle 36 notches, one a room walked; the bell rings at 10 left; out = Prof. Vell comes to find you, stronger for every seal you lack (x1.15, x1.3, x1.45).
- 3 seals: Pip (Duelling Hall), Odile (Library), the Cellar Troll (Deep Cellar, dark). Then the Sealed Door and Vell in the Lower Cellars, best of 3.
- Light: 1 knowledge in Spell class, 3 uses, drawn (the lamp post) from the doorway of a dark room; a rest in the dormitory gives the 3 back. Walking into a dark room blind costs 2 health, and whoever is inside strikes first.
- Hearths in the Great Hall, the Dormitory, the Library and the Cellar Stairs: 2 knowledge, no notches. The room fills with ink flames with an amber tip, drawn in code.
- Brush: a fight 1 step in 4. Kitchens +3 health and +4 notches. Store Room chest by luck: a spell book (25%), a Fire flask (35%), else cinder and +3 notches. A carried Fire flask breaks one cracked wall.
- Shut all year: the Vault (Unlock, Year 2), the Trophy Room and the Old Drain (Lift, Year 3).
- Numbers that are my picks, for him to change: 36 and 10; hearths 2 knowledge and those four rooms; 2 health for walking in blind; the chest odds.
- Not built: Years 2 to 7 on the maze; art for the map marks (all drawn in code); the candle picture is the PixelLab candidate `candle_11`, which he has not approved for the game yet.

**Year 2 sheet** (`docs/review/maze-y1.html?y=2`, also `maze-y2.html`; a plan to look at, no walk-through; pictures `docs/review/maze-y2.png`, `maze-y2-phone.png`)
- The same school where it was, 38 rooms on 8 columns. Candle 42 (my pick).
- New: the **Old Well** in the Courtyard (a rope, one notch), and under it the tunnels: Well Bottom, Wet Tunnel (dark, a candle stub), Old Cistern (locked chest), Flooded Tunnel (wading costs 2 notches, no fight), Side Tunnel (dark, a Gloom Wisp), Bone Tunnel (dark, a book), the Serpent's Gate (3 seals), the Serpent's Pool (the Well Serpent, best of 3). Two ways to the gate: wet and short, or dry, longer, with a fight and two things to find.
- New: the **Creatures Classroom** behind the Kitchens (below).
- Seals: Bram (Duelling Hall), Odile (Library), Prof. Sorrel (her own Potions Cellar; it is her class again afterwards).
- Unlock (taught this year) opens the Vault, the locked chests (Reading Nook, Old Cistern, Lower Cellars) and a grate from the Wine Cellar into the tunnels. A Fire flask (brewed this year) breaks the cracked walls; the Raiders' Stash has a second one into the Flooded Tunnel.
- A fifth hearth, in the Greenhouse.
- Last year's rooms change: the East Corridor is clear, a raider camps in the Deep Cellar, the Sealed Door stands open and the Lower Cellars are Vell's empty workroom.
- To decide: whether a wall broken or a door opened in one year stays open in the next (my guess: no, each year the school is put right, so every year is a full map again).

**Creatures class, a proposal from his three ideas** (nothing built; prices open)
- **Feeding notes**, one lesson a creature kind: in Tame's feed step the right food is marked. Without the lesson you read the clue, as in the Tame draft.
- **Calm voice**: wild creatures stay to be tamed more often after a won fight (for example +15 to each kind's chance).
- **Training**, from Year 3: the familiar you bring to a duel gets one level, a stronger gift or a shorter wait for its call (see "Familiars in a duel").
- Tame itself is taught here in Year 3.

**His notes of 2026-12-11, late (built)**: the header shows the school badge, "Glyphwick Academy" and "Year N", with the health number inside the bar; the year card says Locked; faces not met are black shapes (on the draft page too); the map inks itself in room by room at the start of a year, from the School Gate to the Great Hall and on. Open:
- Built since: seal A (red wax) in the header, report card, sheet and key, stamped on when won; the fire door (icon 3, and the name); plain words for the rooms; a straight, slower walk.
- **The rat's clips**: second round made (front bite like the wolf's, hurt, eat, a turn to its back and running away seen from behind, 8 directions). Still to do: a walk, and in the game moving it forward on the bite and shrinking it as it runs off. Next creatures: his picks for the bat, spider, sprite, fox and owl.

### His review of the maze, built 2026-12-11 (night; his words: "candle ok, approve it", "add transition adding emblem to square, it's quiet in the intro", "simple explanation like a game: unlock spells show strokes, unlock potions", "I don't like button walk the notch, same touch we had before, just click room and ask burn candle?", "seal report card in the spellbook or bag?", "icon legend that you can click", "ink spreading the next room like our original map than flashing the rooms... we lost the steps walking", "I lost my label in You for walking", "when you find items or materials always show icons, also show them in year 1, year 2 what's new", "can we show seals numbers in top map")

All ten are built behind the same test switch; details in `CLAUDE.md` ("His review of the maze that night").
- The candle picture is approved and is `art/candle.png`.
- Tap a room to walk: next door walks at once, a farther or a dark room asks on the sheet first. **To confirm with him:** whether a room next door should ask too.
- You walk step by step with footprints and the You label; doors walked keep grey prints; new rooms ink in from where you stand.
- Everything found is shown as picture cards; the year card, the draft page's seven year cards and a map key are pictures you can tap.
- Seals show in the top bar ("2 / 3") and as a report card in the bag.
- The welcome has sounds, and each emblem lands in its square with a pop.

Later that night (built): candles in place of notches, every room asks, unmet faces as shapes, ink icons, seals on the health line, a health bar that grows with your health.

Waiting for his picks
- **Seal icon**: A to F (new) or G to I (his old logo seals). Then: the seal in the header, on the report card and on the sheet, and **the stamp**: when a seal is won, the report card opens and the seal stamps onto it (his idea). He also asked whether the school emblem could be the report card (`art/badge.png`, the three halls' crest): my plan is the card with the school emblem at the top and three seal places under it.
- **Fireplace travel**: a better name than "hearth" (my suggestion: **Fire door**) and an icon, 1 to 3.
- The rat has only its still picture: no idle, walk, eat, attack or flee clips yet. Next creatures: his letter picks for bat, spider, sprite, fox and owl are still open.

Still open from this review
- He has not played any of it. The sounds can only be judged on his phone.
- A door label over a new room can show a moment before the room's ink arrives.
- The old 8-step map for Years 2 to 7 has no report card or key (they are maze only).
- The Year 4 to 7 cards on the draft page use stand-in icons for places that have no art yet (a camp, shortcuts, secret doors).

### Forest paths with wild creatures (his idea, 2026-12-07, for when the map becomes a maze)

Inspired by creature-catching games (random meetings in tall grass) and by fantasy action RPGs (a group of small enemies you switch between, a warning before each attack). Only the ideas are borrowed: our own creatures, art and names.

- **What the player sees:** some corridors of the maze are forest paths. They are a shortcut toward the goal, but every step on them can start a fight with wild creatures, at random, sometimes twice on the same path. Most are small (rats, bats, sprites); now and then a strong one.
- **The fight:** 2 or 3 creatures at once. Each shows its face in a row at the top; tap a face (or swipe left or right) to aim at that creature. Your spells hit the one you aim at.
- **Sensing an attack:** before a creature strikes, its face and an arrow flash (the "sense" warning), so you know whom to parry and when, even if you are aiming at another one.
- **Rewards:** ingredients and coins, less than a duel; strong ones drop more. You can always go the long way round, with no fights.
- **To decide:** how often a step starts a fight (first guess 1 in 4), whether you can flee (costs health), and whether forest creatures can be dodgers (they already dodge instead of parrying; the drake blocks with its wings).
- **To build:** forest tiles on the maze; an encounter roll per step; a group duel (several rivals, an aim, one health bar each, the "sense" warning); 4 to 6 small creatures and 1 or 2 strong ones (PixelLab, following `docs/art-guide.md`).

### Wand motion guide (his idea, 2026-12-07)

He shared two fan charts of wand motions from a famous wizard series. Only the idea is borrowed: a guide page that shows how to draw every spell. Their spell names, their pairing of a motion with an effect, and the charts' look are never copied.

- **What the player sees:** a "Wand motions" page in the spellbook. It is a paper chart grouped by year, like the run: each spell you know shows its stroke in ink, with a dot where you start and an arrowhead where you finish, and its name and one line about it under it. Spells you have not learned yet show as a blank, dashed box with "Year 3", so you know there are more to find. Tapping a stroke plays it being drawn, slowly, and you can trace it to practise (the test lab tracer already does this).
- **Same style everywhere:** the strokes on the chart are the ones on your spell buttons, on the rivals' boxes and in the class where you learn a spell (`art/shapes-ink.png`).
- **Built 2026-12-08:** six new strokes and spells (loop Lift, wave Undo, S Smoke, M Muddle, C Guardian, figure eight Bulwark), see CLAUDE.md. Rivals cast them too (same day). Still open: Lift on the maze's obstacles, and the finisher's stroke when it comes back. Then three more (same day): X in one line Bind (Year 2), Reveal (Year 5, the L; Unlock now uses the circle with a line through, Φ), four-leaf loop Glow (Year 7); rivals cast them too. Glow and Reveal are duel spells now; lighting dark rooms and showing secret doors can be their map use later.
- **New spells need new strokes.** We have 11 (`SHAPE_IDS`: up, down, side, V, caret, zigzag, L, triangle, circle, spiral, star). New spells from the roadmap (Finisher, Disarm, Cleanse, Shatter and more) need our own strokes, chosen for how well the recognizer tells them apart, not copied from any chart. Candidates to test: a loop (an "e"), an S, an M, two short lines, a hook (a "J"), a figure eight, a square, a wave. From his third chart (2026-12-07; again only stroke ideas, none of its names or pairings): a row of loops ("eee"), an "m" with curls, a figure eight lying down, a lightning bolt, an X, a check mark ("V" with a long arm), a spiral from the outside in (ours goes the other way), a four-leaf loop, a long wave, a triangle pointing down.
  - **Two-stroke shapes** (X, two lines, a cross): the recognizer reads one stroke now. Either accept a second stroke within about 0.4 s, or draw them as one stroke (an X as a "bowtie"). Decide when the first one is needed.
  - **Stroke order on the chart:** shapes with corners get small numbers (1, 2, 3) along the way and a dashed arrow beside each part, so the order and direction are clear.
  - **Harder strokes for later years:** Year 1 strokes stay one simple line; later years get loops and curls, so drawing well is part of growing, like the boosts. First check each one with `tests/rec.js` against the current 10 (no mix-ups), then give it to a spell.
- **To build:** the chart page (`#bookMore` or a new tab in the spellbook); a start dot and arrow on each stroke picture; the dashed boxes for spells not learned yet; new strokes in `recognize()` and `art/shapes-ink.png` one at a time, each with its rec test.

## F. Clean characters, one spell list, school halls, a living title (his plan request, 2026-12-07)

Order of work: 1, 2, 3, 4, 5. Each step is shown to him before the next.

### 1. Character review sheet (free, no PixelLab) · done 2026-12-07

- Built: `python3 art/review.py pip bram odile vell raider imp troll` writes `docs/review/<id>.png` (every row and frame at 2x, frame numbers, a red cross at the wand tip the game uses). His marks (2026-12-07) are fixed: Vell's cast, Pip's and Bram's cheer hand, Odile's hurt halo, the raider's hood and wand, the imp's attack, idle and cheer (`docs/review/fixes.png`, before and after; 16 generations).

- A page that shows every character, every row and every frame side by side, at 2x with a grid: idle, cast (and each creature attack), hurt, sleep, beaten, cheer. Each frame is marked with the wand-tip point the game uses (`tips`), so a spell or a parry circle that starts from the wrong hand shows at once.
- Built from the sheets in `art/*.png` and `ART` in the game (a script, `art/review.py` or a test-lab tab "Characters"), published as a private page for him to check on his phone.
- He marks what is wrong (wrong arm, a frame out of style, a pose that makes no sense); the list goes into this section.
- Seen already in his screenshots (2026-12-07): Prof. Vell's parry circle is drawn at his free hand, away from the staff, because there is no parry pose: the game uses the idle frame and a tip point that does not match the staff.

- Years 3 to 7 (2026-12-09, his request): `python3 art/review.py voss kaja idris quill sorrel ghost wren vellk wisp serpent wolf drake` wrote the other 12 sheets; they are on a private review page with Looks right / Needs fixing and a note per character (https://claude.ai/artifact/T3eYEWui3vhyEWAixDyVLJ). Waiting for his marks.

### 2. Missing poses, then fix the wrong frames (PixelLab, estimate first)

- Rows that do not exist yet and are faked with the idle frame: **parry** (drawing a circle with the wand), **shield** (wand up, holding), **drink** (a potion to the mouth), **healed** (a small glow, standing tall), **dodge** for creatures (a step to the side), **stunned** (dazed, after your counter). Emotions: a short **angry** frame when hit hard, a **smug** one when your spell is parried.
- Every new row starts from the character's own idle frame as the reference (style anchor, see `docs/art-guide.md`), same palette, same hand holding the wand, same size and ground line. Each frame is checked by eye before it goes in; the wand tip is marked per frame.
- Cost: about 1 generation per row per character with `animate-with-text`; 20 characters x 6 rows is about 120, plus redoing the wrong frames from step 1. Check the balance first; do the six Year 1 characters (Pip, Bram, Odile, Vell, raider, imp) first and show them.

### 3. Wizards use the same spell list as you · built 2026-12-07

- Built as below, except Shield (still rival-only until he answers) and the per-rival growing `book` (the p1/p2 tables play that part). Rival Storm is heavy (Parry blocks half, a perfect parry all), not unparryable like yours. Simulated: Years 1 and 2 barely change (careless bot 70% / 75%); Years 3 to 7 were already too easy because of Storm (section Z) and are a little easier now.

- Students and teachers cast only spells from your list (`SPELLS`), drawn with the same strokes; creatures keep their own attacks (bite, breath, venom and so on).
- Replacing the wizard-only attacks: Fireball becomes **Ember** (burns you over time), Hail becomes **Frost** (freezes you: no drawing for about 1 s), the sleep curse becomes **Hex** (slows your recharge, goes through Parry), Meteor becomes **Storm** (heavy, Parry blocks half), Twin sparks become **2 Sparks**, the shield stays as **Shield** (a rival-only defence, or give you a Shield spell too), Mirror stays **Mirror**. Healing: teachers may cast **Mend**.
- Each rival gets a spellbook like yours (`book`) that grows with the year, plus a wand and potions; their boxes under the health bar show the book.
- What each one does to you needs your effects: frozen (no drawing), slowed (recharge), burning. Re-simulate every year after it.

### 4. School halls (our own, not copied) · built 2026-12-07, except the robes

- Built with the draft names and perks below and PixelLab crests (`art/halls.png`, all three on the seed-11 shield since his note "consistent badge form"). Rivals get their hall's gift too (`FOE_PERK`: Lantern +3 to +5 health by year, Tide recharge x0.9, Thorn parry chance x1.3, Bram 0.195 though he never parried before), shown on the intro; Years 1 and 2 barely change in the sim. Still to do: recolour rivals' robe trim by hall (palette swap, check each sprite's palette first). Names and colours can still change.

- Three halls, each with its own name, colour on the robes' trim and one quality. Students and teachers belong to one; a few special characters (the headmistress, the champions from other schools) wear their own colours. Not Harry Potter's four houses (no lion, snake, badger or eagle, no red-gold, green-silver, yellow-black, blue-bronze pairs) and not a card show's dorms.
- Draft (names and colours to decide with him):
  - **Lantern Hall**, amber trim: Year 1 +5 health (+6 in 3-4, +7 in 5-7), Year 2 healing potions heal 2 more, Year 3 a second wind (the hall ladder, 2026-12-08).
  - **Tide Hall**, teal trim: Year 1 spells recharge 12% sooner, Year 2 potions drunk 30% faster, Year 3 spells fly 15% faster.
  - **Thorn Hall**, plum trim: Year 1 the perfect parry window is 15% longer and every third perfect parry hits the rival for 1, Year 2 a perfect parry fills 50 of the meter, Year 3 the Counter stuns 2 s.
  - Rivals of a hall climb the same ladder for the year you meet them. Tuned with the duel simulator (see CLAUDE.md, "The hall ladder"). Still to check: Years 4-7, where the ladder stops at level 3.
- You pick a hall when you start the school (Year 1, or after Reset school). Rivals' robes are recoloured by palette swap from their sprite (no new generation needed if the trim colours are separate in the palette; check per sprite).

- **Uniforms in the hall's colours** (his request, 2026-12-07: "make the uniform the same colour as each emblem, for each student, except teachers"). Every student's robe (Pip, Bram, Odile, Kaja, Quill, the raiders and the other students in `FOE_HALL`) is recoloured to their hall: Lantern amber and brass, Tide teal and sea blue, Thorn plum and rose red with leaf green. Teachers (Prof. Sorrel, Prof. Vell, Headmistress Wren, Voss) keep their own robes. Your own figure, if one is ever shown, wears your hall. First try a palette swap per sprite (free); where the robe shares colours with hair or skin, regenerate the base with PixelLab and rebuild its clips (about 20 generations each). Show before and after per character.

### 5. A living title and map · built 2026-12-07

- Title: the walking footsteps come back, but only for "You": one set of steps with your name banner walks between the rooms of the plan, and the rivals stand still in their rooms as now.
- The rooms on the title show their icons (bed in the Dormitory, book in the Spell Classroom, cauldron in the Potions Cellar, chest in the Vault) at every screen size (now only when a row is at least 88 px tall).
- Run map: when you pick a room, your "You" marker walks there step by step along the corridor (footprints), then the room opens.
- Changed the same day (his note "great hall: only the names moving around with lots of steps, no characters, just icons, logo dormitories"): no figures on the title; You and six rivals walk as name banners only; rooms show icons only, and the bottom row starts with the three hall dormitories and their crests; the Great Hall has a door on each free side of the card and a loop inside.

## G. Creatures class (his request, 2026-12-09, not built)

**Changed 2026-12-11:** all tamed creatures are kept and a few are brought to a duel: see section E, "Familiars in a duel". **Changed 2026-12-10:** he wants familiars caught in the wild with a catch spell learned in this class, not picked from a nest. See section E, "Wild creatures you can catch"; what follows is the first plan.

A third class beside Spell class and Potion class: you find a familiar and keep it for the run.

### What the player sees
- A class node on the map, like the other two. The teacher is a new character (a keeper of beasts; one PixelLab character, about 6 generations with the practice-dummy pipeline).
- The class is a short search: three or four covered nests or cages in the classroom; you tap one, a creature peeks out, you can keep it or try once more (the second pick is final).
- One familiar per run. It sits by your health bar in the duel (a small animated sprite) and has one effect.

### First familiars (guesses to try)
- **Owl**: shows the rival's next spell a moment earlier (the tell lasts longer).
- **Toad**: takes the first hit of each duel for you (once per duel).
- **Fox**: your Ember burns a second longer.
- **Cat**: one free dodge per duel when your health is low.
- **Raven**: picks up a little more gold after each duel.
- Later years: a familiar grows (level 2 from Year 4), like the hall ladder.

### To build (in order)
1. The class node and the teacher (art first, shown to him).
2. The nest search scene and the keep / try again choice.
3. The familiar in the duel: sprite by the health bar and the effects above, each with a test.
4. Saved in the run (`RUN.pet`), shown on the map and in the end-of-year page.

### Cost
About 6 generations for the teacher, about 2 per familiar (a 32 px sprite plus an idle clip), so 15 to 20 for five familiars. Check the balance first.

## H. Duel HUD redesign (his request, 2026-12-09) · built 2026-12-09 as variant A

He wants the rival's and his own HUD to match: the same parts in mirror order (hall crest in the name, health, status, weakness for beasts, spells, potions), every box the same size on a side, the rival's smaller ("mini boxes") so the duel has room. Four variants beside today's, each with a rival (Voss) and a beast (Moon Wolf), on the design canvas https://claude.ai/artifact/Lqo7KThZCZAfWBzJNp7LgM: A Mirror strips, B Paper plates, C Centred, D Slim. He chose **A, Mirror strips** ("i like A design"), with "beast or creatures dnt have potion slots" and the rival's health bar in the strip, not over its head. Built: see CLAUDE.md, Duel HUD variant A. Checked at 412 x 735, 1024 x 700, 1280 x 720 and 1440 x 900.

### Creature items in the potion places (his idea, 2026-12-09, not built)
Creatures have no potion boxes today. Later they could carry their own items in those places: a bone to gnaw or food to eat that heals (and maybe a meat that makes them quick). Same rules as a rival's potion: it shows as a mini box, eating takes a moment, and a hit spills it. Needs small item pictures (hand-drawn in code or 1 PixelLab generation each) and an eat pose per creature (1 generation each), or reuse the cheer row.

### Final bosses bigger without fatter pixels (his question, 2026-12-09, not built)
Today the Grey Duelist and the Cinder Drake are drawn one pixel size up (`big:1`), so their pixels are chunkier than everyone else's. "Zoom out" on its own would shrink the boss too, because every picture shares one pixel size. The true fix is to redraw each final boss on a larger frame (for example 96 px instead of 64): bigger at the same pixel size, with the arena kept as it is. Cost: a new base picture plus its clips, about 9 to 10 generations a boss. Ask him which bosses first.

## I. Duel entrances and the salute (his request, 2026-12-09) · built 2026-12-09, reworked the same day
- Walkers come in from the side seen from the side (students in Years 1-4, the troll with shaking footfalls and dust, the wolf, the serpent, which rears up), then turn to face you. The drake crosses the sky, flies at you, hovers down with dust along the floor and lands. Ghosts, teachers and advanced students appear in the middle; villains as smoke that circles in; Wren and Quill drop in as birds.
- Wand and staff users hold the wand in front of the face until the duel starts.
- Dodges are clips for the beasts; the drake spits fireballs from its mouth; bites are snapping fangs.
- Waiting on him: which teacher candidates to install (Quill, Wren, the Raider King, the Grey Duelist; `docs/review/teachers.png`).
- One look for the whole cast: 13 of 20 are in Pip's look, 7 are darker and more detailed (`docs/review/styles.png`). Drafts of the Moon Wolf and the Cinder Drake in Pip's look: `docs/review/monsters-pip.png`. **Done for the Moon Wolf and the Cinder Drake (2026-12-09, style A; the drake on 96 px frames so its wings fit; about 60 generations for both).** Left in look 2: Quill, Wren, the Raider, the Raider King, the Grey Duelist (A, B, C candidates for four of them in `docs/review/teachers.png`, waiting on his pick). A clip costs 1 or 2 generations and an edit about 15 (an earlier note here said 15 a clip, which was wrong), so one character with all its clips is about 20 to 40; 658 left.
- 2026-12-09, late: creature attacks are a wind-up pose and then pixel art that flies (the wolf lifts a paw and slashes a claw mark at you, the drake lifts its wings and beats wind at you); no claw marks after a bite; students walk in from the left so the wand is in the same arm as when they stand, the troll from the right. Still code-drawn: the wolf's Howl rings, the serpent's venom drop, gaze and tail swipe, the troll's club wave. Next if he likes it: the same for those (a clip of the body and one effect each, about 2 generations an attack).
- Not done: a blink for the player (Pip side) and exits after a win.

## J. His notes of 2026-12-10 · built the same day (see CLAUDE.md)

- Done: troll dust at the feet, 7 boxes fit a 360 px phone, a real five-line star for Boost, Lift does nothing to flyers, the drake's double wing beat, healing potions drunk on the map.
- Done: the covered-up hit clips (mouth shut) are installed for the wolf, drake, troll, serpent, imp and wisp (first clips kept as `hurt_surprised.png`). Not asked for yet: the same for the wizards' hurt clips (mouth open in pain), about 1 generation each.
- Done: walk-ins stand on the floor (serpent, wolf).
- Done: the serpent's Venom, Stone gaze and Tail lash as wind-up + animation (no icons).
- Done: his picks of the second takes (wolf take B, drake take A as hit clips; the serpent keeps its clip), and the drake blocks with its wings (take B) instead of dodging: a parry with a 2.4 s wait, 30% chance, wings shut in 0.3 s. To tune after he plays: the chance and the closing time (`FOE_BLOCK`, `BLOCK_DRAW`).
- Done from the drafts: the wolf's Howl as three sound-wave arcs, the imp's Fireball and Twin sparks as wind-up + animation (one spark from each hand). The wisp keeps its attacks (his choice). The troll's Boulder and Club smash are still icons.
- Offered, not asked for: the same wind-up + pixel effect for the wolf's Howl and the troll's Boulder and Club smash; an answer for flyers (a spell that grounds them) so Lift's combos have a way in.

## C. Later

- Creatures class: see section G.
- The full potion patterns: tilt to pour, blow to cool.
- Swing and voice casting.
- A shop (now part of E, the maze).
- Mockups: https://claude.ai/artifact/2jPrxU8SJXgmdFWYKeHKWP

## Put away for now (2026-12-08)

- **The finisher (Disarm)**: confusing before it is taught. The code stays behind `FIN_OFF`. Bring it back with a lesson that shows the meter filling and the star, maybe from Year 2.
- **"Reads your parry"**: removed. If a parry-only player wins too easily again, find another answer (for example more curses in later years).
- 2026-12-08: Disarm is a duel spell (┐), Storm flies as a bolt, Mirror has a triangle effect, Reveal is drawn ∠. Then Blast (┌), Morph (square, a toad for 2 s) and the villains' forbidden curses (Dread, Hollow). Not built: U-stroke spells, Weaken.
- 2026-12-08, his review of the spell list: Unlock needs a spellbook place and gold stars burst when a chest opens; own effects for Parry's block, Disarm (flies and hits), Blast and Morph (flying); a toad that moves; the Dread Curse shows its stroke and has its own hit; the Hollow Curse flies as long lines and drags life force back to the rival. Open: he has not played any of it; his own Dread / Hollow strokes if he wants other shapes.
- 2026-12-08, later: the parry and Guardian circles are pixel art made in code (pale, gold for the perfect moment, gold pieces for Guardian), a plain block and a perfect parry have their own effects, Bulwark is a stone castle wall in Pip's look, Storm is yellow. Glow's stroke was settled next (the star, as Boost).
- 2026-12-08, later still: **Viper** (S: a snake walks to the rival, bites and poisons; rivals send one too; Spark kills it, Gust blows it away), Smoke drawn as a W, Glow renamed **Boost** and drawn as the five-point star, Bulwark with 10 health for 6 seconds (20 s recharge, 12 points), and Storm, Hollow and Gust drawn as pixel lines. Open: his play test and the numbers; whether to add a water spell.
- 2026-12-08, after that: the wall stands until its health is gone and recharges from its fall; a snake that meets a wall gnaws it down; the Dread Curse flies as green pixel lines; a toad bites like a creature and shows only Nibble; small status icons at the right by both health numbers; a rival keeps the wand or staff raised while a line spell flies, and the line starts at its tip. Open: his play test; with a wall that has no time limit, check that a rival's wall is not a slog without Blast, Reveal or Viper (10 Sparks).
- 2026-12-08, last: every spell and attack starts a duel unloaded (yours, rivals', creatures'; short ones are ready first), Storm paralyses for 1 second (a parry stops it; the lightning stays crackling on a paralysed rival, which twitches until it wears off), and a rival's spell stops in mid-air only when boosted (the random stop is gone). To tune after he plays: `STORM_STUN`, and whether the first seconds of a duel feel slow.
- 2026-12-08, last of all: **Soak**, the water spell (a drop, Year 3: 2 damage, the rival's spells load at half speed for 8 s; Prof. Sorrel casts it), and burning, poison, frozen and soaked now show on the rival's body. Then built at his "Yesss combo status": three status combos (Conduct = Soak then Storm, Steam = Ember then Soak, Ice block = Soak then Frost), and the Cinder Imp and Cinder Drake are weak to water. More status combos could follow (poison, smoke, lift). Rebalanced the same evening at his note: Soak slows only fire spells and puts a fire out with no extra damage (Steam removed); weak / resist icons and the hall emblem moved beside the rival's name; no envelope over a duel.
- 2026-12-08, after Soak: **combos are rewards**. After every won duel or ambush, three cards to pick one from, free: combos for spells in your spellbook (kept for good, shown unlocked in the spellbook) or boosts for this year. Combos only work once unlocked, Counter included. Nine new ones: Melt, Flash fire, Fumes, Slam, Gale, Snake pit, Swallow, Overload, Recharge (15 in all). Ember now dries a soaked rival instead of burning. Reroll the three cards for knowledge (1, then 2, then 3). Loot drops in card by card and the pick rolls like a slot, both with sound. To watch: boosts after every win may make late duels too easy; a switch to turn a combo off, if he asks.
- 2026-12-09: the pick is written in ink instead of rolling: the pen draws each combo's strokes, then the name appears; boosts and loot pictures soak in like ink. A combo card says "Learn this combo".
- 2026-12-09, his screenshots: knowledge shown as one icon and a number, and how much you have on every class and reward screen and the map; ambush loot as cards; tap the raider on the map to fight it; rival potions as boxes; a signature spell for each Year 1 rival (Pip Mend, Odile Disarm, raider Hex); Head start replaces Quick wrist; attack tips without advice; Prof. Quill and Prof. Sorrel stand in their class rooms. Potions class became a cauldron: drag or tap ingredients in, a recipe lights it up and shows Brew. Then: the map icons back, and going to Spell class or Potions class plays a scene like the welcome (the room, Prof. Quill or Prof. Sorrel talking); no health back after a win (the dorm and potions heal). Then: Spell class practice is a duel in the classroom with a practice dummy (PixelLab, 3 health, never attacks; Prof. Quill fades out and the dummy fades in); practice fits the spell: attacks hit it, block spells block its slow Sparks, Undo clears its fire, Mend heals you; spell cards say "Load time" and no stroke words.
- **The maze map** (his idea, 2026-12-08): the year's map becomes a maze of corridors instead of rows of two rooms. Its map spells (his choice: roadmap, not now): **Light** (his Lumos; its Λ is our Ember, so Light needs a stroke of its own: the star it was promised went to Boost on 2026-12-08; the unused four-leaf `clover` or `ell` are free) lights dark corridors and rooms so you see the way and what waits; **Lift** clears a fallen block or floats an ambusher out of the way; **Unlock** opens locked doors and chests. Ready for it: a dark doorway picture (`n_dark` in `art/items.png`). A first try (dark rooms on the row map, Lift past an ambush) was built and removed on 2026-12-08.
- Rivals casting Morph on you (you as a toad: only a 1-damage nibble for 2 s). Not built.

### His notes on the maze, 2026-12-12 (built)
- Fire door smaller under a two-line name, no "Rest" label; shorter texts (Quill, Light, the Book tile); Light blinds a rival in a lit room for 2.5 s; fire door in the room bubble for 1 knowledge; Back to the map on a room rival's card and Face it in the room card; the map zooms back after a wild encounter; the reward pick mixes ingredients (most), boosts, spare candles, potions, recipes, combos and, rarely, a spell (`PICK_W`).
- Open: he wrote "so they can choose 2 reward more variety". Built as pick 1 of 3; ask whether he meant taking 2 cards. Tune `PICK_W` with him after he plays.
- Ten little charms for the reward pick (2026-12-12), icons A installed; they last one year and show in the bag under "Charms this year". At most 3 at a time: a 4th asks which one to drop. Untested by him.
- His question "why do we have the Kitchens?": it is a find room (a snack heals up to 3 and 4 spare candles), the payoff for a detour off the Great Hall. Open: keep it, or turn it into something else (a shop, a food reward for Tame).
- Lift by hand in the duel (2026-12-12): grab the lifted rival, drag up on the Tame page's wavy line, let go: up to 4 damage. Rivals' Lift on you the same way: they hold you up from their wand tip and drop you; hit them to break free. Untested by him.

### Tame, Lift and the tools spells: his rules (2026-12-12)
- **No Tame spell, no taming:** without Tame you cannot enter Tame mode at all.
- **Tame known, creature not studied:** you may still try, but its trail is not shown; following the trail is what makes the catch, so it is much harder. Creatures class shows the trail (and the favourite food).
- **Tame needs Lift** to carry the food. Open: how a Year 1 player gets Lift (it is a Year 3 spell in Spell class today).
- **Unlock, Light, Lift and Tame are tools spells.** Open: a separate row of 3 tools places in the spellbook, and whether tools also work in duels.

