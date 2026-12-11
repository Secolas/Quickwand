# Quickwand art guide

Status: **on trial in Year 1.** On 2026-12-05 Laz asked for one reference style for the whole world ("like Balatro, Dave the Diver"), said Pip's art is the one he likes, saw the proof picture and answered "generate only year 1 to test using the bottom". Year 1's cast (Pip, Odile, Raider, Cellar Troll, Cinder Imp, Prof. Vell) and the Well Serpent are in this style. The rest waits for his verdict after playing Year 1.

Pictures: `docs/style/pip-style-proof.png` (the first proof: today's three styles above, the same cast drawn from Pip below) and `docs/style/year1-in-game.png` (Year 1 in duels).

## The reference

**Pip** (`art/pip-base.png`, 32 x 48). Odile and Bram (`art/raw/odile/base.png`, `art/raw/bram/base.png`) are in the same look and are used as the second and third style pictures.

## Rules read off Pip

1. One dark outline, one pixel wide, around the whole figure. No outline in a second colour, no glow baked into the picture.
2. Few flat colours: each material has a base tone, one shadow and at most one highlight. No dithering, no speckle noise, no gradients.
3. Soft, slightly muted colours. Nothing neon except eyes and magic.
4. Front view: the rival faces the player (his rule from the first day).
5. Normal body proportions, no big heads on adults (his rule). Students may be a little rounder.
6. One pixel size for everyone: characters are drawn at 32 x 48 (students), about 36 x 56 (adults) and up to 60 x 60 (large creatures), and all are shown at the same scale, so a pixel is the same size on every rival.
7. The picture holds only the character. No scenery in the sprite (the old serpent had a well baked in, which is why it looked odd in front of a backdrop).
8. Friendly storybook mood even for monsters: dangerous by shape and expression, not by gore or realistic texture.

## Rules for a clean battle (his notes after playing Year 1, 2026-12-05)

- Nothing in a duel may look like an icon. An attack flies as an animated effect in the chunky effect style, never as a detailed item picture, and never smaller than 80 px on screen.
- Effects on the player (hit, parry) are small, partly see-through and sit above the area where the finger draws.
- A backdrop has nothing standing on its floor. The floor is stretched toward the player, so a prop there turns into streaks. Describe the wall and "a wide open bare floor"; do not list things to leave out.

## How to make a new character in this style

1. `python3 art/style.py <name> <canvas> 3 "<what it is>" [style ids] [view]`: candidates from PixelLab's style tool with Pip, Odile and Bram as the style (10 to 16 generations a call). The tool fills its canvas, so the canvas sets the size: 48 for a small creature (25 candidates), 60 for a person or a person-sized creature (16), 76 for a huge one (9). The contact sheet is `art/raw/style/<name>.png`. For a beast, name beasts as the style pictures and say the view (e.g. `wolf,imp,pip "front view facing the viewer, a four-legged animal walking toward the viewer with all four feet on the ground"`): with the default three students, the first rat came out standing upright like a person.
2. Pick one, crop it to its outline, save it as `art/raw/<id>/base.png` (keep the old files in `art/raw/<id>_old/`).
3. `python3 art/make.py anim <id>` (7 clips, 7 generations), look at every frame, set mouth or wand points in `art/raw/<id>/fix.json`.
4. `python3 art/make.py build <id>` and `python3 art/install.py`.
5. Both test suites, then show him a screenshot before and after.
6. A creature wider than 64 px with its wings or arms out (the Cinder Drake) gets a bigger frame: `C[id]['cell']=96` in `art/make.py`. Clips then cost 1 or 2 generations each, and the sheet, `ART[id].cell`, the review sheet and the map's ink figure all follow. Look for flat cut edges at the frame border before you accept a clip.
7. Tell PixelLab what not to draw when the game draws it: no fire for a fire attack, no rings for a howl, no slash marks for a claw. Otherwise it paints them onto the sprite.
8. For a side-view entrance: `python3 art/rot8.py` gives all 8 directions from the front picture for 1 generation; `east.png` becomes `side.png` for `side.py walk` and `turn`.
9. An attack is two clips and one effect: the wind-up pose that is held (the tell the player reads to parry), the strike, and what flies as its own effect (`art/vfx_new.py`), never an icon drawn in code. Set `tips` for the move in `fix.json` so the effect leaves the paw, mouth or wings.
10. A walk-in must show the arm the character holds its weapon in when it stands: the walk clips face right and show the right arm, so right-handed characters come from the left (`ENTRY_SIDE`), and a left-handed one from the right with a turn clip made from the mirrored side picture (`TURN_OWN`).
11. A stroke icon must show every line of the stroke. When PixelLab draws only the outline (the five-point star), draw it in code: `python3 art/items.py plain <shape>` (same colours as the PixelLab strokes), then set `picks.json` and run `items.py build` and `plan.py`.
12. Whoever is hit covers up with the mouth shut: no surprised face, no open mouth (his notes, 2026-12-10; a first angry set that roared was turned down). `python3 art/mad.py cover <id>` makes the candidate `raw/<id>/hurt_cover.png`; say "only the creature, nothing above its head" in the prompt, and show old and new side by side (`docs/review/hurt-cover.png`) before installing. He took all six on 2026-12-10; the clip it replaces stays as `hurt_surprised.png`.
13. A strike can have more than 4 frames (the drake's double wing beat): list them in `fix.json` `<move>.out`; `build` writes the count (`n`) and the game plays them all. `hop` lists the frames where the body should lift.
14. Side clips stand on the floor: `build` sets the walk row and each turn frame down onto the standing picture's bottom row. After adding one, look at a recording of the entrance anyway (`tests/record-entrances.js`).
15. Even with "no effects" in the prompt PixelLab sometimes draws a burst at the mouth in one strike frame: leave that frame out with `fix.json` `<move>.out` rather than paying for another take. If a wind-up hardly moves, ask for one big readable change (jaws wide open, the body rising tall), not several small ones.
16. An attack thrown from two hands gets `tips.hands` in `fix.json` (one point per hand): each shot of the volley leaves from its own hand and each hand glows while it charges. If PixelLab's strike empties both hands at once, put the frames together in code (`art/imp_twin.py`: half of one frame, half of another) rather than paying for retries.
17. A creature that blocks gets a `block` row (the drake: wings shut in front like doors): frame 0 standing, 1 and 2 closing, 3 shut (held while the spell flies in), the rest opening again. A covered-up hit take that hides the whole body makes a good block clip.

## Pictures he approved outside the character pipeline

- The candle (the maze's header, candle stubs, the year card): `art/candle.png`, a copy of the PixelLab candidate `art/raw/items/candle_11.png` (approved 2026-12-11). The other candle candidates stay in `art/raw/items/`.

## Not decided yet

- Backdrops and spell effects were not made from Pip. Whether the style tool can do a 384 x 192 room is untested.
- The interface (fonts, frames) is not covered here; see item B5 in `docs/roadmap.md`.
