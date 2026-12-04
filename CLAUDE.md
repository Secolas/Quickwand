# Quickwand: project memory

Started 2026-12-04. Read this before changing anything.

## What the owner wants

Laz wants a wizard school game to ride the Harry Potter trend (the HBO series), without using anything that belongs to Harry Potter. He reviews by playing on his phone, not by reading code ("vibe code"). Keep the UI standard with few colors: dark ground, one violet accent (`#9d8cff`); spells glow in their own colors.

**Never use Harry Potter property:** no Hogwarts, Quidditch, house names, "Muggle", real spell words, the lightning scar, a boy with round glasses, red-and-gold scarves or the famous castle. The magic school genre itself (wands, potions, classes, creatures, houses) is free. The academy's own name is undecided ("Glyphwick Academy" was suggested).

## Decisions made (2026-12-04)

- **Name:** Quickwand (a play on "quick draw"; store listing would be "Quickwand: Wizard School Duels"). No game with that name was found in a short web search; not a trademark check.
- **Structure:** a roguelike run with a light story. One run = one school year; nodes are duels and classes; each boss is a teacher or rival with a short line before and after.
- **Look:** pixel art characters (PixelLab later) with bright glowing spells. View A, face to face: the opponent is big at the top, the player is only the drawing hand at the bottom. Side view and over-the-shoulder were rejected.
- **Spells:** a spellbook of 4 fixed spells with cooldowns, not a random hand of cards. New spells come as "pick 1 of 3" rewards; a 5th means swapping one out.
- **Duel:** real time and about reaction (his request): 3-2-1 starts it, then both sides cast freely. Every enemy spell is telegraphed (charge glow, name, then a growing projectile with a landing ring) so it can be parried in time.
- **What makes it different** from other draw-a-spell games (Spellisimo, Magic Fusion, Swipe Casters): the phone is the wand (swing, voice, tilt, blow, with drawing as the fallback that always works) inside a boss run. Only drawing and tilt-to-drink exist so far.
- **Seven school years, spells kept for good** (his idea, 2026-12-05: "I can't start with 3 spells yet since it's my first year"): one run = one year. Year 1 starts with 2 spells (Spark, Parry). Spells are learned in class or as rewards and kept for good, even after losing. The spellbook holds 2, 3, then 4 spells; easy shapes come first. Losing means repeating the year. All 7 years are built ("build years 4 to 7", 2026-12-05).
- **Borrow the monster types, not the plot** (he asked to "copy Harry Potter without copyright": troll, two-faced boss, serpent): trolls, giant serpents, werewolves, dragons and tournaments are old myths and free. A teacher with a second face under a turban, a serpent in a hidden chamber, hooded soul-eaters and any year that follows a book's plot beat for beat are not. Each year uses a monster of the same kind with our own twist.
- **Phone and desktop together** (2026-12-05): every screen must work with a finger at about 412 px wide and with a mouse and keyboard on a wide screen.

## What is built

`index.html` is the whole game: seven school years, each one a run. No build step, no backend. The run is saved in `localStorage` key `quickwand.run` after every step (Continue on the title). What lasts between runs is in `localStorage` key `quickwand.meta` (`META`: `passed` = years passed, `known` = spell ids known for good, `master` = spell ids mastered, `book` = the last spellbook used).

### Years (`YEARS`, `startYear()`, `META`)

| Year | Spellbook | Taught (`pool`) | Duels | Boss | Ambushes |
|---|---|---|---|---|---|
| 1 | 2 | Mend, Gust (straight lines) | Pip, Odile, Cellar Troll | Prof. Vell, who turns out to lead the raiders (`vellx`) | Raider, Imp |
| 2 | 3 | Frost, Ember (V and peak), Unlock (L) | Bram, Odile (x1.2 health), Prof. Sorrel | The Well Serpent | Raider, Imp, Wisp |
| 3 | 4 | Storm (zigzag) | Lysander Voss, Prof. Sorrel (x1.2), Odile (x1.4) | The Moon Wolf | Raider, Imp, Wisp |
| 4 · the Ember Cup | 4 | Hex (spiral) | Kaja Frostholm, Idris Vale (visiting champions), Voss (x1.4) | Odile in the Cup final (`odilex`) | Raider, Imp, Wisp |
| 5 | 4 | Mirror (triangle) | Bram (x2), Prof. Quill, Prof. Sorrel (x1.5) | The Grey Duelist, a ghost | Wisp, Imp, Raider |
| 6 | 4 | nothing new: mastery | Voss (x1.8), Prof. Quill (x1.3), Odile (x2.1) | The Cinder Drake | Raider, Imp, Wisp |
| 7 | 4 | nothing new: mastery | Odile (x2.3), Headmistress Wren (x1.3, the last exam), a Masked Raider at the gate (x2.4) | Vell, the Raider King (`vellk`) | mostly Raiders |

Years 4 to 7 keep to the rule above. The cup is a duelling ladder with visiting champions and has no dragon and no "three schools". The dragon is in a different year. The ghost and the villain's return are our own. Passing Year 7 says "You graduate" and every year can be replayed.

- **Weaknesses** (his idea, 2026-12-05: "creature have weakness like Hogwarts Legacy / Pokemon"): three spells have an element (`SPELLS[id].el`, names in `EL`): Ember fire, Frost ice, Storm lightning. A creature's `weak` element does double damage and works longer (freeze 3.4 s, burn 7 ticks); its `resist` element does half damage (rounded down) and hardly works (freeze 0.9 s, no burn). Imp, Serpent and Drake: weak to ice, resist fire. Troll: weak to fire. Wolf: weak to fire, resists ice. Wisp and Grey Duelist: weak to lightning, resist ice. Students and teachers have none. Shown on the intro screen (`#inMoves`) and under the opponent's name in the duel (`weakLine()` in `#eFx`). Creature attacks have no element against the player yet.
- **Chests and treasures** (his idea, 2026-12-05: "you must have the spell equipped to open treasure or skip it... boost to spells or potions like roguelike"; he named Alohomora, which is a Harry Potter word, so ours is **Unlock**). From Year 2 every year has exactly one `chest` step in the two random-choice rows (`pick2(true)` forces it). `chestNode()`: without Unlock in `RUN.book` it says so and the step is spent ("Walk on"); the map label reads "Chest · needs Unlock". With it, draw the L once (`LAB.chest`), then `chestLoot()` offers 3 of `BOONS` (or "Leave it"). A treasure lasts for the year (`RUN.boons`, `has(k)`), is listed on the map (`#boonList`), and spell treasures are offered only for spells in the spellbook: Quick wrist (all cooldowns x0.85), Charged wand (Spark +1), Thunderhead (Storm +2), Deep cold (freeze +1 s), Hot coals (+3 burn), Wide shield (`SHIELD` 1.0, `PERFECT` 0.42), Warm hands (Mend +2), Strong brew (healing potions +3), Steady hand (potions twice as fast, never spilled), Golden heart (+6 max health). The point is the trade: Unlock takes one of the 3 or 4 spellbook slots.
- **Wands, not staffs, for students** (his request, 2026-12-05: "no need to use whole staff for rivals, as students they need wands"; then "everyone has unique wands"): students and raiders (`student:1` without `staff:1`) are drawn from `SPRITES.student` (the wizard without the staff) plus a short wand; teachers and the Headmistress keep the tall staff. Every character has its own `wand:[shape, wood colour, words]`: `WAND_SHAPES` are plain, long, short and crooked, the tip pixel is the character's accent colour, and the words show under the name on the intro screen (`#inWand`).
- **The player's wand** (his idea: "I can find wands on the run, better wand, faster reaction"): `WANDS`, held one at a time in `META.wand` (kept for good; `ash` at the start, does nothing). Willow: cooldowns x0.9. Oak: +1 damage on damage spells. Silver birch: `SHIELD` +0.15, `PERFECT` +0.08. Yew: your spells fly 30% faster. Rowan: Mend and healing potions +2. Stormglass (rare, 15%): cooldowns x0.8. Found in chests (60% of chests put a wand in place of one treasure) and in the bag of a beaten raider ambush (40%); `wandScreen()` asks Take it or Keep mine. The map lists it under "Your wand". It is drawn in the duel (his request, "draw my wand on screen during the duel"): `drawMyWand()` / `wandGeo()`, chunky 4 px blocks in the wand's own colours (`WANDS[k].col`), rising from behind the spell buttons on the right (`hudTop`). It sways, leans toward the finger while drawing, flicks on a cast (`S.cast`, glow in the spell's colour), droops while asleep, and the player's spells leave from its tip (`meOrigin()`).
- **Wand tells** (his question: "do the rivals move their wand so I can prepare the parry timing?"): `foePose()` gives `wk` (0 to 1 through the charge) and `fl` (1 to 0 for 0.22 s after the cast, `e.flick`). A wand user's wand swings around the hand (`wandPts()`): up and a pixel longer while charging, snapped forward at the cast; the arm lifts 2 px. A staff is lifted 2 px and brought down. Creatures rear up and lunge (the `bob`). The charge glow follows the tip (`tipPos()`).
- **Mastery** (Years 6 and 7, `YEARS[i].master`): spell class offers "Master X" for spells in the spellbook. Drawing it 3 times with almost no guide (`traceLab(id, true)`) adds it to `META.master` for good: cooldown x0.7 (`cdOf()`), +1 damage for damage spells (`dmgOf()`), Mend heals 5. A mastered spell shows as "Spark+" (`nameOf()`).
- **Mirror on opponents** (`FOES.ward`, used by Prof. Quill, the Grey Duelist and Vell in Year 7): a guard with `e.ward`. A spell that hits it comes back as a foe shot (`k:'back'`) and can be parried; Storm breaks it; it fades after 1.9 s.
- The Cinder Drake: Fire breath (5 shots, 0.2 s apart), Wing beat, Bite.
- A repeat opponent's `up` also raises speed by a quarter of the health increase.

- A later year's spell class and rewards also offer any earlier year's spells not yet known (`unknown()`).
- The title shows the three years (`paintTitle()`, `#yearRow`): Year N opens when Year N-1 is passed. `startYear(y)` shows "Pick N spells to bring" when more spells are known than the spellbook holds, then the year's short story, then the map.
- A spell is saved to `META.known` the moment it is learned (`learnForGood()`), so it survives a lost duel. With a full spellbook it asks which one to swap, for this run only. Spell class also offers known spells left at school, to swap in.
- `endRun()`: winning sets `META.passed` and offers the next year; losing offers the same year again. After Year 7 the button goes back to the title.
- Starting health per year: 24, 26, 28, 30, 32, 34, 36. Ambushers get +15% health per year, the sparring partner +30%. A step in `RUN.rows` can carry `up` (health multiplier).
- Creature attacks are `FOES` entries with flags instead of names in code: `curse` (seconds asleep; goes through Parry), `heavy` (a normal Parry blocks half), `glyph`, `word`, `zz`, `thru`. Troll: Boulder, Club smash. Serpent: Venom, Stone gaze (through Parry, 2.6 s as stone), Tail lash. Wolf: Lunge (very fast), Howl, Bite.
- **Creature attacks are not spells** (his question, 2026-12-05: "the serpent or ogre don't know spells but you can parry?"): Parry blocks them like any spell, but they are drawn as what they are through `look` (`foeShot()`): `rock`, `drop`, `swipe`, `claw`, `ring`, `eye`. Venom has `poison:3`: a hit that is not parried costs 1 health a second for 3 seconds (`S.p.poison`, "You · poisoned" by the health bar); Mend or a healing potion cures it.

### Phone and desktop (his request, 2026-12-05)

One layout for both. The duel canvas fills the window; the bars (`.in`) are centred at most 720 px wide. From 900 px wide the map shows the spellbook with descriptions beside it (`.side`), choice cards sit in a row, and the arena draws four columns. Mouse draws spells; keys: Space = hold to use a potion, 1 2 3 = pick a potion, Esc or P = pause. Leaving the tab pauses a duel.

### Spells (10 shapes, a spellbook of up to 4)

`recognize()` (between `// REC-START` and `// REC-END`) is rule-based, one stroke, and returns a shape id; either drawing direction works. A straight line is `up`, `down` or `side` by its angle. More than 1.5 turns is `spiral`. A closed loop is `tri` with 2 or more sharp corners, else `circle` (a circle that overshoots its start still counts). One sharp corner (or a rounded U) is `v` when the corner is lowest and `caret` when highest. 2 to 6 corners is `zig`. One corner near a right angle with one arm upright and one level is `ell` (an L, any way round).

`SPELLS` (shape, cooldown): Spark (up, 0.9 s, 2 damage, stops a charge), Parry (circle, 1.3 s, shield for `SHIELD` 0.7 s; cast within `PERFECT` 0.32 s of the hit it reflects for 1.5x), Frost (v, 7 s, freezes 2.2 s), Storm (zig, 6 s, 6 damage, breaks a shield), Ember (caret, 5 s, 1 + 4 burn ticks), Gust (side, 6 s, removes every enemy spell in the air, curses too), Hex (spiral, 9 s, he and his spells are slower for 5 s), Mirror (tri, 10 s, for 3 s reflects the next spell, even a curse), Mend (down, 10 s, heals 3), Unlock (ell, 4 s, opens chests on the map; in a duel it opens the opponent's Shield or Mirror, no damage). `START_KNOWN` = Spark, Parry. A drawn shape casts the spell in `RUN.book` with that shape, else "Not in your spellbook". `shapePts(id)` is the one source for the guide drawings, icons and tests.

### The run (`newRun()`, `RUN`)

Every year has the same 8 steps (`RUN.rows`): duel → Spell class or Potions class → 2 random choices → duel → 2 random choices → duel → Dorm or Potions class → boss. Random choices come from Spell class, Potions class, Dorm and one optional sparring duel. Health carries over within the year (+4 after every duel won). Losing a duel ends the run.

- **Map** (`showMap()`): nodes bottom to top, the open step has a violet ring, done steps are filled. The academy is called Glyphwick.
- **Duel reward** (`rewardScreen()`): pick 1 of 3: up to two spells of this year not yet known, Stronger heart (+4 max health, heal 4, this year only), then a Perfect healing potion or Catch your breath (heal 8) to fill the row. A spell beyond the spellbook's size asks which one to swap (`learnSpell()`).
- **Spell class** (`spellClass()`, `traceLab()`): pick a spell, then draw its shape 3 times while the guide fades.
- **Potions class** (`potionClass()`, `stirLab()`): 2 brews. Pick Healing potion or Sleep draught, then stir for 6 s in the direction of the arrow, which flips every 2 s; 5 loops = Good, 8 = Perfect (`POTIONS[k].amt` = heal 4/6/9, sleep 2/3/4.5 s). A bag holds 3. The tilt, blow and pour patterns he asked for are not built; stirring is a first version.
- **Dorm:** heals half of max health.
- **Ambushes** (his idea, 2026-12-05: "marauders can show up randomly in map blocking your run... creatures also show up"): `ambushPlan()` blocks 1 or 2 of steps 3, 5 and 7 with a Masked Raider, a Cinder Imp or a Gloom Wisp (`AMBUSHERS`). The map shows "Ambush: X blocks the way"; tapping any node fights it first, then carries on to that node (`ambushWon()`: leaves a Good potion, or +3 health when the bag is full). They are called raiders, not marauders, because "Marauders" is a Harry Potter name.
- **Opponents** (`FOE_DEFS`: health, speed, power, move weights before and below half health): Pip 14, Bram 18, Odile 22, Voss 26, Prof. Sorrel 28, Prof. Vell 30 as the Year 1 boss (`vell`, 28, is the plain teacher and is only used by tests), Cellar Troll 26, Well Serpent 36, Moon Wolf 42, Kaja 32, Idris 34, Odile in the final 46, Prof. Quill 40, Grey Duelist 50, Cinder Drake 60, Headmistress Wren 40, Vell the Raider King 64, Raider 18, Imp 12, Wisp 14. Enemy spells (`FOES`): Fireball, Twin sparks (2 shots), Hail (3 shots), Sleep curse (goes through Parry; 2.2 s asleep), Meteor (8 damage; a normal Parry blocks half), Shield. Two Sparks within 2.2 s make an opponent with a shield likely to raise it.
- **Sprites:** `SPRITES` wizard, imp, wisp, troll, serpent, wolf, drake (16 x 22 grids; the ghost is the wizard in pale colours) drawn in code, recoloured per opponent; students are the wizard without the beard). Placeholders until PixelLab art.
- **Potions in a duel:** tap one (or key 1 2 3), then tilt the phone, hold the button or hold Space for 0.75 s. A hit while doing it spills it.
- `window.__qw` (`S` duel, `RUN`, `LAB`, `screen`, `META`, `setMeta(m)`, `YEARS`, `open(type, foe)`, `ambush(foe)`) is for tests only.

## Testing

- `node tests/rec.js`: the recognizer against 41 drawn strokes of all 10 shapes.
- `node tests/smoke.js`: plays a run in headless Chromium (Playwright) at 412 x 800 and 1440 x 900: map, duel, all 10 spells, chests and treasures, perfect parry, reward, spell class, potions class, ambush, keys, pause, losing and repeating the year with the learned spell kept, picking spells to bring, Continue, Years 2 to 7 (spellbook size, what each year teaches, the stone gaze, poison, the opponent's Mirror, mastery, fire breath, passing a year, graduating), the desktop layout, no page errors, no outside requests except fonts.

Run both before every push. Balance is a guess: nobody has played a whole year yet (Year 1 has only Spark for damage, so duels there may run long; Years 4 to 7 were never played by a person at all and their numbers are pure guesses), and nothing was tuned on a real phone (shape recognition with a finger, parry timing, tilt-to-drink, how hard each opponent is).

## Planned next

Creatures class (a Pixeleon-style search; keep one familiar per run: owl shows the next spell, toad takes a hit, fox boosts fire), the full potion patterns (tilt to pour, blow to cool), swing and voice casting, a shop, PixelLab art. Mockups: https://claude.ai/artifact/2jPrxU8SJXgmdFWYKeHKWP

## Working agreements

- He is on a phone: keep replies short and lead with what changed.
- Push small changes to `main`; Vercel (project `quickwand`) redeploys https://quickwand.vercel.app. Tell him to reload.
