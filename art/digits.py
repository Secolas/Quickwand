"""Clear pixel digits for Pixelify Sans (his note, 2026-12-06: "5 damage, the 5 looks like S").

Pixelify Sans draws 5 and S (and 2) with the same outline at small sizes. This writes two tiny fonts with only 0-9,
on Pixelify's own grid (90 units a pixel, 5 x 7 pixels, the same advance and weight), so index.html can lay them over
Pixelify with unicode-range: art/fonts/digits.woff2 (weights 400-599) and art/fonts/digits-bold.woff2 (600-700).

    python3 art/digits.py
"""
import os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

D = {
    '0': ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
    '1': ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
    '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
    '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
    '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
    '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
    '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
    '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
    '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
    '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
}
NAMES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
X0, Y0, PX, PY = 60, -12, 90, 89


def glyph(rows, wx, wy):
    pen = TTGlyphPen(None)
    for r, row in enumerate(rows):
        y = Y0 + PY * (6 - r)
        c = 0
        while c < len(row):
            if row[c] != '#':
                c += 1
                continue
            c1 = c
            while c1 < len(row) and row[c1] == '#':
                c1 += 1
            # one rectangle per run of pixels, grown by the weight to the right and up like Pixelify's own stems
            x0, x1, y0, y1 = X0 + PX * c, X0 + PX * c1 + wx, y, y + PY + wy
            pen.moveTo((x0, y0)); pen.lineTo((x0, y1)); pen.lineTo((x1, y1)); pen.lineTo((x1, y0)); pen.closePath()
            c = c1
    return pen.glyph()


def build(path, wx, wy, style):
    fb = FontBuilder(1000, isTTF=True)
    order = ['.notdef'] + NAMES
    fb.setupGlyphOrder(order)
    fb.setupCharacterMap({ord(str(i)): NAMES[i] for i in range(10)})
    glyphs = {'.notdef': TTGlyphPen(None).glyph()}
    for i, n in enumerate(NAMES):
        glyphs[n] = glyph(D[str(i)], wx, wy)
    fb.setupGlyf(glyphs)
    # a narrow 1, like Pixelify's own (404), so '12' does not read as '1 2'
    fb.setupHorizontalMetrics({n: (500 if n == '.notdef' else X0 * 2 + PX * len(D[str(NAMES.index(n))][0]) + wx, 0) for n in order})
    fb.setupHorizontalHeader(ascent=900, descent=-300)
    fb.setupNameTable({'familyName': 'Quickwand Digits', 'styleName': style})
    fb.setupOS2(sTypoAscender=900, sTypoDescender=-300, usWinAscent=900, usWinDescent=300)
    fb.setupPost()
    fb.font.flavor = 'woff2'
    fb.save(path)


if __name__ == '__main__':
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts')
    build(os.path.join(here, 'digits.woff2'), 20, 23, 'Regular')
    build(os.path.join(here, 'digits-bold.woff2'), 38, 40, 'Bold')
    print('wrote art/fonts/digits.woff2 and digits-bold.woff2')
