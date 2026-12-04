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
- **Phone and desktop together** (2026-12-05): every screen must work with a finger at about 412 px wide and with a mouse and keyboard on a wide screen.

## What is built

`index.html` is the whole game: one school year as a run. No build step, no backend. The run is saved in `localStorage` key `quickwand.run` after every step (Continue on the title).

### Phone and desktop (his request, 2026-12-05)

One layout for both. The duel canvas fills the window; the bars (`.in`) are centred at most 720 px wide. From 900 px wide the map shows the spellbook with descriptions beside it (`.side`), choice cards sit in a row, and the arena draws four columns. Mouse draws spells; keys: Space = hold to use a potion, 1 2 3 = pick a potion, Esc or P = pause. Leaving the tab pauses a duel.

### Spells (9 shapes, a spellbook of 4)

`recognize()` (between `// REC-START` and `// REC-END`) is rule-based, one stroke, and returns a shape id; either drawing direction works. A straight line is `up`, `down` or `side` by its angle. More than 1.5 turns is `spiral`. A closed loop is `tri` with 2 or more sharp corners, else `circle` (a circle that overshoots its start still counts). One sharp corner (or a rounded U) is `v` when the corner is lowest and `caret` when highest. 2 to 6 corners is `zig`.

`SPELLS` (shape, cooldown): Spark (up, 0.9 s, 2 damage, stops a charge), Parry (circle, 1.3 s, shield for `SHIELD` 0.7 s; cast within `PERFECT` 0.32 s of the hit it reflects for 1.5x), Frost (v, 7 s, freezes 2.2 s), Storm (zig, 6 s, 6 damage, breaks a shield), Ember (caret, 5 s, 1 + 4 burn ticks), Gust (side, 6 s, removes every enemy spell in the air, curses too), Hex (spiral, 9 s, he and his spells are slower for 5 s), Mirror (tri, 10 s, for 3 s reflects the next spell, even a curse), Mend (down, 10 s, heals 3). `START_BOOK` = Spark, Parry, Frost, Storm. A drawn shape casts the spell in `RUN.book` with that shape, else "Not in your spellbook". `shapePts(id)` is the one source for the guide drawings, icons and tests.

### The run (`newRun()`, `RUN`)

8 steps (`RUN.rows`): Pip (duel) → Spell class or Potions class → 2 random choices → Odile (duel) → 2 random choices → Prof. Vell (duel) → Dorm or Potions class → Headmistress Wren (boss). Random choices come from Spell class, Potions class, Dorm and one optional sparring duel (Bram). Health carries over (24 at the start; +4 after every duel won). Losing a duel ends the run.

- **Map** (`showMap()`): nodes bottom to top, the open step has a violet ring, done steps are filled. The academy is called Glyphwick.
- **Duel reward** (`rewardScreen()`): pick 1 of 3: two spells not yet known, or Stronger heart (+4 max health, heal 4). A 5th spell asks which one to swap (`learnSpell()`).
- **Spell class** (`spellClass()`, `traceLab()`): pick 1 of 3 spells, then draw its shape 3 times while the guide fades.
- **Potions class** (`potionClass()`, `stirLab()`): 2 brews. Pick Healing potion or Sleep draught, then stir for 6 s in the direction of the arrow, which flips every 2 s; 5 loops = Good, 8 = Perfect (`POTIONS[k].amt` = heal 4/6/9, sleep 2/3/4.5 s). A bag holds 3. The tilt, blow and pour patterns he asked for are not built; stirring is a first version.
- **Dorm:** heals half of max health.
- **Ambushes** (his idea, 2026-12-05: "marauders can show up randomly in map blocking your run... creatures also show up"): `ambushPlan()` blocks 1 or 2 of steps 3, 5 and 7 with a Masked Raider, a Cinder Imp or a Gloom Wisp (`AMBUSHERS`). The map shows "Ambush: X blocks the way"; tapping any node fights it first, then carries on to that node (`ambushWon()`: leaves a Good potion, or +3 health when the bag is full). They are called raiders, not marauders, because "Marauders" is a Harry Potter name.
- **Opponents** (`FOE_DEFS`: health, speed, power, move weights before and below half health): Pip 14, Bram 18, Odile 22, Prof. Vell 28, Headmistress Wren 40, Raider 18, Imp 12, Wisp 14. Enemy spells (`FOES`): Fireball, Twin sparks (2 shots), Hail (3 shots), Sleep curse (goes through Parry; 2.2 s asleep), Meteor (8 damage; a normal Parry blocks half), Shield. Two Sparks within 2.2 s make an opponent with a shield likely to raise it.
- **Sprites:** `SPRITES` wizard, imp, wisp (16 x 22 grids drawn in code, recoloured per opponent; students are the wizard without the beard). Placeholders until PixelLab art.
- **Potions in a duel:** tap one (or key 1 2 3), then tilt the phone, hold the button or hold Space for 0.75 s. A hit while doing it spills it.
- `window.__qw` (`S` duel, `RUN`, `LAB`, `screen`, `open(type, foe)`, `ambush(foe)`) is for tests only.

## Testing

- `node tests/rec.js`: the recognizer against 35 drawn strokes of all 9 shapes.
- `node tests/smoke.js`: plays a run in headless Chromium (Playwright) at 412 x 800 and 1440 x 900: map, duel, all 9 spells, perfect parry, reward, spell class, potions class, ambush, keys, pause, losing, Continue, the desktop layout, no page errors, no outside requests except fonts.

Run both before every push. Balance is a guess: nobody has played a whole run yet, and nothing was tuned on a real phone (shape recognition with a finger, parry timing, tilt-to-drink, how hard each opponent is).

## Planned next

Creatures class (a Pixeleon-style search; keep one familiar per run: owl shows the next spell, toad takes a hit, fox boosts fire), the full potion patterns (tilt to pour, blow to cool), swing and voice casting, more years and bosses, a shop, PixelLab art. Mockups: https://claude.ai/artifact/2jPrxU8SJXgmdFWYKeHKWP

## Working agreements

- He is on a phone: keep replies short and lead with what changed.
- Push small changes to `main`; Vercel (project `quickwand`) redeploys https://quickwand.vercel.app. Tell him to reload.
