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

## What is built

`index.html` is the whole game: one duel against Prof. Vell. No build step, no backend, no saved data yet.

- **Recognizer** (`recognize()`, between `// REC-START` and `// REC-END`): rule-based, one stroke. Spark = a straight flick up; Parry = a closed loop (total turning > 4 rad, ends near the start); Frost = one sharp corner at the bottom (a V); Storm = 2 to 6 sharp corners (zigzag). Either drawing direction works.
- **Player spells** (`SPELLS`): Spark (2 damage, 0.9 s cooldown, interrupts a charge), Parry (shield for `SHIELD` 0.7 s; within `PERFECT` 0.32 s of casting it reflects for 1.5x), Frost (freezes 2.2 s, 7 s), Storm (6 damage, breaks a shield, 6 s).
- **Enemy** (`enemyAI()`, `FOES`): states idle, wind, guard, stagger, frozen. Fireball (4), Sleep curse (goes through Parry; 2.2 s asleep, no drawing), Twin sparks (2 shots, only below half health, when he is also faster). Two Sparks within 2.2 s make him likely to raise a shield.
- **Potion:** 2 per duel, heals 6, takes 0.75 s; a hit while drinking spills it. Drunk by tilting the phone (25 degrees from where it was when opened) when the motion sensor answers, else by holding a button.
- Tapping a spell button shows its shape on screen.
- `window.__duel` (`S` = live state, `recognize`) is for tests only.

## Testing

- `node tests/rec.js`: the recognizer against drawn strokes.
- `node tests/smoke.js`: plays the duel in headless Chromium (Playwright): each spell, a perfect parry, a potion, the win screen, no page errors, no outside requests except fonts.

Run both before every push. Nothing has been tested on a real phone yet: shape recognition with a real finger, parry timing and tilt-to-drink all need his feedback.

## Planned next

The run map, more opponents, Potions class (stir, blow, tilt patterns as in Shiba Mania; result Weak / Good / Perfect), Spell class (pick 1 of 3, trace it 3 times), Creatures class (a Pixeleon-style search; keep one familiar per run: owl shows the next spell, toad takes a hit, fox boosts fire), swing and voice casting, PixelLab art. Mockups: https://claude.ai/artifact/2jPrxU8SJXgmdFWYKeHKWP

## Working agreements

- He is on a phone: keep replies short and lead with what changed.
- Push small changes; tell him to reload.
