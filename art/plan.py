#!/usr/bin/env python3
"""Pictures for the map screen, made from art that already exists (no PixelLab):
   art/ink-idle.png  every rival's 5 idle frames in ink, one row each, for the figures that breathe on the plans (INKI line)
   art/ink.png   every rival's first frame and the room drawings as ink-and-wash figures for the paper plan
   art/book.png  the spellbook opening, 9 frames of 96 x 96 (book3: the logo book, art/raw/logo/open96_5.png), closed (0) to open (8)
   art/logo.png  the logo and favicon: two crossed wands with sparking tips (art/raw/logo/wands_11.png)
   art/bag.png   the satchel opening, 9 frames of 44 x 56, cut from art/raw/bag/open.png
   art/paper.png a seamless tile of the same worn paper, for every card and box (120 px, shown at 240 px: a 2 px grid)
   art/shapes-ink.png  the spell strokes of art/shapes.png in ink, for paper
   and the INK line in index.html (where each figure sits in ink.png).
   python3 art/plan.py"""
import json, os, re
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
INK, MID, WASH, LIGHT = (59, 42, 26), (107, 82, 56), (160, 134, 96), (238, 224, 190)

def inked(im):
    """a colour sprite as an ink drawing: four tones, the dark outline stays"""
    im = im.convert('RGBA'); o = Image.new('RGBA', im.size, (0, 0, 0, 0)); p, q = im.load(), o.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            if a < 128: continue
            l = .299 * r + .587 * g + .114 * b
            q[x, y] = (INK if l < 62 else MID if l < 112 else WASH if l < 168 else LIGHT) + (255,)
    return o

def win(m, i):
    """frame i of the first row as a 64 x 64 window: a sheet with bigger frames (the drake's 96) gives its bottom middle, so the map's figures keep their size"""
    n = m.get('cell', 64); x = i * n + (n - 64) // 2
    return (x, n - 64, x + 64, n)

def main():
    html = open(os.path.join(ROOT, 'index.html')).read()
    pix = json.loads(re.search(r'const PIX=(\{.*?\});', html).group(1))
    figs = []
    meta = json.load(open(os.path.join(HERE, 'meta.json')))
    for k in meta:
        figs.append((k, Image.open(os.path.join(HERE, k + '.png')).convert('RGBA').crop(win(meta[k], 0))))
    items = Image.open(os.path.join(HERE, 'items.png')).convert('RGBA')
    for n in ('n_spell', 'n_potion', 'n_dorm', 'chest', 'n_duel', 'heart', 'mirror', 'mend', 'w_oak'):   # the title's room icons too
        i = pix['names'].index(n); x, y = (i % pix['cols']) * 48, (i // pix['cols']) * 48
        figs.append((n, items.crop((x, y, x + 48, y + 48))))
    bk = Image.open(os.path.join(HERE, 'book.png')).convert('RGBA').crop((0, 0, 96, 96)); bk = bk.crop(bk.getbbox())
    figs.append(('book', bk.resize((round(bk.width * .72), round(bk.height * .72)), Image.LANCZOS)))   # the closed spellbook: the Library, about the size of the old one   # the closed spellbook: the Library
    halls = Image.open(os.path.join(HERE, 'halls.png')).convert('RGBA')   # the dorm crests in ink for the title plan, whole and at half size
    for i, k in enumerate(('lantern', 'tide', 'thorn')):
        c = halls.crop((i * 48, 0, i * 48 + 48, 48)); figs += [('c_' + k, c), ('c_' + k + '_s', c.resize((24, 24), Image.LANCZOS))]
    figs = [(k, inked(f.crop(f.getbbox()))) for k, f in figs]
    sheet = Image.new('RGBA', (sum(f.width + 2 for _, f in figs), max(f.height for _, f in figs)), (0, 0, 0, 0))
    where, x = {}, 0
    for k, f in figs:
        sheet.paste(f, (x, 0)); where[k] = [x, f.width, f.height]; x += f.width + 2
    sheet.save(os.path.join(HERE, 'ink.png'))
    js = 'const INK=' + json.dumps(where, separators=(',', ':')) + ';'
    html, n = re.subn(r'const INK=\{.*?\};', lambda m: js, html, count=1); assert n == 1, 'no INK line in index.html'
    html = idle(html)
    open(os.path.join(ROOT, 'index.html'), 'w').write(html)
    bag = Image.open(os.path.join(HERE, 'raw', 'bag', 'open.png')).convert('RGBA'); out = Image.new('RGBA', (44 * 9, 56), (0, 0, 0, 0))
    for i in range(9): out.paste(bag.crop((i * 64 + 10, 4, i * 64 + 54, 60)), (i * 44, 0))
    out.save(os.path.join(HERE, 'bag.png'))
    print('ink.png', sheet.size, len(where), 'figures · bag.png', out.size)

def idle(html):
    """each rival's idle clip (row 0, 5 frames) in ink, cut to one box that holds all five so they line up; one row per rival"""
    rows = []
    meta = json.load(open(os.path.join(HERE, 'meta.json')))
    for k in meta:
        sh = Image.open(os.path.join(HERE, k + '.png')).convert('RGBA'); fr = [sh.crop(win(meta[k], i)) for i in range(5)]
        bb = [f.getbbox() for f in fr]; box = (min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb))
        rows.append((k, [inked(f.crop(box)) for f in fr]))
    W = max(5 * f[0].width for _, f in rows); out = Image.new('RGBA', (W, sum(f[0].height + 2 for _, f in rows)), (0, 0, 0, 0)); where, y = {}, 0
    for k, f in rows:
        for i, im in enumerate(f): out.paste(im, (i * im.width, y))
        where[k] = [y, f[0].width, f[0].height]; y += f[0].height + 2
    out.save(os.path.join(HERE, 'ink-idle.png'))
    js = 'const INKI=' + json.dumps(where, separators=(',', ':')) + ';'
    if 'const INKI=' in html: html = re.sub(r'const INKI=\{.*?\};', lambda m: js, html, count=1)
    else: html = html.replace('const INK=', js + '\nconst INK=', 1)
    print('ink-idle.png', out.size); return html

def book3():
    """The logo book as the spellbook (his request, 2026-12-07: "use this spellbook to replace the spellbook in the game UI").
    raw/logo/open96_5.png: PixelLab animate-with-text from book_11 (Pixen, seed 11) on a 96 px frame so both pages fit.
    Its grey-brown pages become parchment (PL.paper); its last frame is lighter than the one before, so frame 7 is used twice."""
    sh = Image.open(os.path.join(HERE, 'raw', 'logo', 'open96_5.png')).convert('RGBA'); px = sh.load()
    PAGE = {(143, 119, 89): (230, 214, 176), (183, 169, 143): (238, 224, 190)}
    for y in range(sh.height):
        for x in range(sh.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in PAGE: px[x, y] = PAGE[(r, g, b)] + (a,)
    sh.paste(sh.crop((7 * 96, 0, 8 * 96, 96)), (8 * 96, 0)); sh.save(os.path.join(HERE, 'book.png'), optimize=True)
    Image.open(os.path.join(HERE, 'raw', 'logo', 'wands_11.png')).convert('RGBA').save(os.path.join(HERE, 'logo.png'), optimize=True)
    print('book.png', sh.size, '· logo.png')

def book():
    sh = Image.open(os.path.join(HERE, 'raw', 'book', 'open_seed3.png')).convert('RGBA'); fr = [sh.crop((i * 64, 0, i * 64 + 64, 64)) for i in range(sh.width // 64)]
    bb = [f.getbbox() for f in fr]; box = (min(b[0] for b in bb), min(b[1] for b in bb), max(b[2] for b in bb), max(b[3] for b in bb))
    w, h = box[2] - box[0], box[3] - box[1]; o = Image.new('RGBA', (w * len(fr), h), (0, 0, 0, 0))
    from PIL import ImageOps   # mirrored: the clip opened the cover to the right; a book opens to the left (his note, 2026-12-06)
    for i, f in enumerate(fr): o.paste(ImageOps.mirror(f.crop(box)), (i * w, 0))
    o.save(os.path.join(HERE, 'book.png')); print('book.png', len(fr), 'frames of', w, 'x', h)

def book2():
    """The spellbook seen from above (his note, 2026-12-06: the old one "looks weird opening with 2 borders"; he asked for a
    full open and close). raw/book2/open_3.png is candidate 1 of 4 (PixelLab Pixen, seed 3); its leather front cover is the last
    frame of the closing clip raw/book2/close_3.png. PixelLab's clips never ended as a closed book (a page stayed on the
    table), so the page turn is done here: the left half swings over the spine, narrowing to an edge, then comes down as the
    cover over the right half, lifting a little in the middle of the turn. 9 frames of 64 x 64, closed (0) to open (8)."""
    import math
    d = os.path.join(HERE, 'raw', 'book2'); base = Image.open(os.path.join(d, 'base.png')).convert('RGBA')
    last = Image.open(os.path.join(d, 'close_3.png')).convert('RGBA').crop((8 * 64, 0, 9 * 64, 64))
    S = 32; leaf = base.crop((0, 0, S, 64)); cover = last.crop((S, 0, 64, 64)); right = base.crop((S, 0, 64, 64))
    def no_ribbon(im):   # the ribbon stays on the right half; a turning copy of it would show twice
        px = im.load()
        for yy in range(im.height):
            for xx in range(im.width):
                r, g, b, al = px[xx, yy]
                if al and r > 150 and g < 100 and b < 100: px[xx, yy] = (0, 0, 0, 0)
        return im
    cover = no_ribbon(cover)
    N = 9; out = Image.new('RGBA', (64 * N, 64), (0, 0, 0, 0))
    for i in range(N):
        th = math.pi * (1 - i / (N - 1)); c = math.cos(th); lift = 1 + 0.12 * math.sin(th)
        f = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); f.alpha_composite(right, (S, 0))
        w = max(2, round(S * abs(c))); h = round(64 * lift); y = (64 - h) // 2 - round(4 * math.sin(th))
        if c < -0.05:                                   # the cover lies on (or comes down onto) the right half
            f.alpha_composite(cover.resize((w, h), Image.NEAREST), (S, y))
        elif c > 0.05:                                  # the left page with its board, narrowing toward the spine
            f.alpha_composite(leaf.resize((w, h), Image.NEAREST), (S - w, y))
        else:                                           # on its edge: the spine of the leaf
            g = Image.new('RGBA', (2, 42), (59, 30, 18, 255)); f.alpha_composite(g, (S - 1, 10))
        out.alpha_composite(f, (i * 64, 0))
    out.save(os.path.join(HERE, 'book.png')); print('book.png', N, 'frames of 64 x 64')

def envelope():
    """The letter's envelope in pixel art (his request, 2026-12-06: "I want to see the envelope in pixel art"; it was an SVG drawn
    in code). raw/env/env_7.png is candidate 2 of 4 (PixelLab Pixen, seed 7), cut into four 76 x 52 cells of art/env.png:
    the body with the inside showing where the flap was, the flap, the back of the flap (flipped and darker, so it reads as the
    inside when the flap swings up) and the wax seal."""
    from PIL import ImageOps
    im = Image.open(os.path.join(HERE, 'raw', 'env', 'env_7.png')).convert('RGBA'); W, H = im.size; px = im.load()
    A, B, C = (5, 6), (70, 6), (37, 31)                       # the flap: top corners and its tip under the seal
    def inside(x, y):
        def s(p, q, r): return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
        d1, d2, d3 = s(A, B, (x, y)), s(B, C, (x, y)), s(C, A, (x, y))
        return not ((d1 < 0 or d2 < 0 or d3 < 0) and (d1 > 0 or d2 > 0 or d3 > 0))
    red = lambda x, y: px[x, y][0] > 80 and px[x, y][0] - px[x, y][1] > 45 and px[x, y][2] < 110
    gold = lambda x, y: px[x, y][0] > 170 and px[x, y][1] > 120 and px[x, y][2] < 110
    def seal(x, y):   # the wax and its star and drip, without the paper around it
        if (x - 35.5) ** 2 + (y - 30) ** 2 <= 9.6 ** 2: return sum(px[x, y][:3]) < 470 or red(x, y) or gold(x, y)
        return 36 <= x <= 45 and 35 <= y <= 42 and (red(x, y) or sum(px[x, y][:3]) < 330)
    paper = (240, 222, 180, 255); inner = (201, 180, 136, 255)
    body, flap, sl = im.copy(), Image.new('RGBA', (W, H)), Image.new('RGBA', (W, H)); bp, fp, sp = body.load(), flap.load(), sl.load()
    for y in range(H):
        for x in range(W):
            if not px[x, y][3]: continue
            if seal(x, y): sp[x, y] = px[x, y]; bp[x, y] = paper
            if inside(x, y) and y > 4:
                fp[x, y] = paper if seal(x, y) else px[x, y]
                if 6 < y and 5 < x < 69: bp[x, y] = inner
    back = ImageOps.flip(flap); bk = back.load()
    for y in range(H):
        for x in range(W):
            r, g, b, a = bk[x, y]
            if a: bk[x, y] = (int(r * .82), int(g * .8), int(b * .76), a)
    out = Image.new('RGBA', (W * 4, H))
    for i, c in enumerate([body, flap, back, sl]): out.alpha_composite(c, (i * W, 0))
    out.save(os.path.join(HERE, 'env.png')); print('env.png 4 cells of', W, 'x', H)

def paper_tile(n=120, seed=7):
    """value noise on lattices that wrap around, so the tile repeats without a seam; only the four light tans, so text stays readable"""
    import random
    rnd = random.Random(seed); tans = [(238, 224, 190), (232, 217, 181), (225, 208, 170), (214, 196, 156)]
    def layer(cells):
        v = [[rnd.random() for _ in range(cells)] for _ in range(cells)]; step = n / cells
        def f(x, y):
            fx, fy = x / step, y / step; ix, iy = int(fx), int(fy); tx, ty = fx - ix, fy - iy
            sx, sy = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
            a = v[iy % cells][ix % cells]; b = v[iy % cells][(ix + 1) % cells]; c = v[(iy + 1) % cells][ix % cells]; d = v[(iy + 1) % cells][(ix + 1) % cells]
            return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy
        return f
    A, B, C = layer(3), layer(8), layer(30)
    im = Image.new('RGB', (n, n)); px = im.load()
    for y in range(n):
        for x in range(n):
            v = A(x, y) * .5 + B(x, y) * .3 + C(x, y) * .2 + (rnd.random() - .5) * .04
            px[x, y] = tans[0 if v < .48 else 1 if v < .58 else 2 if v < .68 else 3]
    im.save(os.path.join(HERE, 'paper.png'))

def shapes_ink():
    """the white core of each stroke, without the lone sparkles, one pixel thicker, in ink"""
    from PIL import ImageFilter
    im = Image.open(os.path.join(HERE, 'shapes.png')).convert('RGBA'); W, H = im.size; p = im.load()
    core = [[p[x, y][3] > 160 and min(p[x, y][:3]) > 225 for x in range(W)] for y in range(H)]
    seen = [[False] * W for _ in range(H)]; keep = Image.new('L', (W, H), 0); k = keep.load()
    for y in range(H):
        for x in range(W):
            if not core[y][x] or seen[y][x]: continue
            st, comp = [(x, y)], []; seen[y][x] = True
            while st:
                a, b = st.pop(); comp.append((a, b))
                for da in (-1, 0, 1):
                    for db in (-1, 0, 1):
                        c, d = a + da, b + db
                        if 0 <= c < W and 0 <= d < H and core[d][c] and not seen[d][c]: seen[d][c] = True; st.append((c, d))
            if len(comp) >= 8:
                for a, b in comp: k[a, b] = 255
    keep = keep.filter(ImageFilter.MaxFilter(3))
    o = Image.new('RGBA', (W, H), INK + (0,)); o.putalpha(keep); o.save(os.path.join(HERE, 'shapes-ink.png'))

if __name__ == '__main__':
    book3(); main(); envelope(); paper_tile(); shapes_ink(); print('paper.png, shapes-ink.png')
