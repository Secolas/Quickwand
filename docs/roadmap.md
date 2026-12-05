# Quickwand roadmap

What is planned and not built yet. Nothing here is in the game. Numbers are first guesses to tune by playing.

Last updated 2026-12-05.

## A. New duel mechanics

Laz picked these five on 2026-12-05 from the research into other draw-to-cast games (summary in `CLAUDE.md`). The mechanics are free to borrow. The names below are ours, and no Harry Potter spell words are used.

Suggested build order: 4, 1, 5, 2, 3. The reasons are under each item.

### 1. Finisher (working name: Nova)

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

## C. Later

- Creatures class: a search for a familiar, one kept per run (owl shows the next spell, toad takes a hit, fox boosts fire).
- The full potion patterns: tilt to pour, blow to cool.
- Swing and voice casting.
- A shop.
- Mockups: https://claude.ai/artifact/2jPrxU8SJXgmdFWYKeHKWP
