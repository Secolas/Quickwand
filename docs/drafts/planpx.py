#!/usr/bin/env python3
"""The school plan as pixel art on old paper: hatched ink walls, hand-lettered room names, ink drawings, still figures.
   python3 planpx.py  -> a/plan.png (358 x 644, drawn on a 2 px grid)"""
import os, random, math
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 358, 644
INK, MID, WASH, PALE = (59, 42, 26), (107, 82, 56), (160, 134, 96), (212, 193, 152)
PAPER = [(238, 224, 190), (230, 214, 176), (221, 203, 162), (209, 189, 146), (192, 169, 124), (170, 144, 102)]
RH, WALL = 70, 6
def yt(r): return 22 + (7 - r) * (RH + WALL)       # top of row r's inside (row 0 is at the bottom)
LX0, LX1, CX0, CX1, RX0, RX1 = 18, 152, 158, 200, 206, 340
MIDX = 179
HALLS = (0, 3, 5, 7)

def paper(seed=4):
    rnd = random.Random(seed); gw, gh = W // 2, H // 2
    def layer(n):
        cw, ch = gw // n + 2, gh // n + 2
        g = Image.new('L', (cw, ch)); g.putdata([rnd.randrange(256) for _ in range(cw * ch)])
        return g.resize((cw * n, ch * n), Image.BICUBIC).crop((0, 0, gw, gh))
    a, b, c = layer(40).load(), layer(14).load(), layer(4).load()
    im = Image.new('RGB', (gw, gh)); px = im.load()
    for y in range(gh):
        for x in range(gw):
            v = (a[x, y] * .5 + b[x, y] * .3 + c[x, y] * .2) / 255          # 0..1, soft blotches
            e = min(x, y, gw - 1 - x, gh - 1 - y)                            # the edges are darker, as on a worn sheet
            v += max(0, (9 - e)) * .055 + (rnd.random() - .5) * .05
            i = 0 if v < .40 else 1 if v < .52 else 2 if v < .62 else 3 if v < .74 else 4 if v < .88 else 5
            px[x, y] = PAPER[i]
    return im.resize((W, H), Image.NEAREST)

def hwall(d, x0, x1, y, t=WALL):
    d.rectangle([x0, y, x1 - 1, y + t - 1], fill=PALE); d.rectangle([x0, y, x1 - 1, y + 1], fill=INK); d.rectangle([x0, y + t - 2, x1 - 1, y + t - 1], fill=INK)
    for x in range(x0 - (x0 % 6), x1, 6):
        for k in range((t - 4) // 2):
            xx = x + k * 2
            if x0 <= xx < x1 - 1: d.rectangle([xx, y + 2 + k * 2, xx + 1, y + 3 + k * 2], fill=MID)
    d.rectangle([x0, y, x0 + 1, y + t - 1], fill=INK); d.rectangle([x1 - 2, y, x1 - 1, y + t - 1], fill=INK)
def vwall(d, x, y0, y1, t=WALL):
    d.rectangle([x, y0, x + t - 1, y1 - 1], fill=PALE); d.rectangle([x, y0, x + 1, y1 - 1], fill=INK); d.rectangle([x + t - 2, y0, x + t - 1, y1 - 1], fill=INK)
    for y in range(y0 - (y0 % 6), y1, 6):
        for k in range((t - 4) // 2):
            yy = y + k * 2
            if y0 <= yy < y1 - 1: d.rectangle([x + 2 + k * 2, yy, x + 3 + k * 2, yy + 1], fill=MID)
    d.rectangle([x, y0, x + t - 1, y0 + 1], fill=INK); d.rectangle([x, y1 - 2, x + t - 1, y1 - 1], fill=INK)

def inked(im):
    """a colour sprite as an ink-and-wash drawing: four tones, the outline stays"""
    im = im.convert('RGBA'); o = Image.new('RGBA', im.size, (0, 0, 0, 0)); p, q = im.load(), o.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            if a < 128: continue
            l = .299 * r + .587 * g + .114 * b
            q[x, y] = (INK if l < 62 else MID if l < 112 else WASH if l < 168 else PAPER[0]) + (255,)
    return o
def art(name): return Image.open(os.path.join(HERE, 'a', name + '.png'))
def trim(im): return im.crop(im.getbbox())

def render(out):
    im = paper(); d = ImageDraw.Draw(im); d.fontmode = '1'
    F = ImageFont.truetype(os.path.join(HERE, 'fonts', 'Jacquard12-Regular.ttf'), 24); F2 = ImageFont.truetype(os.path.join(HERE, 'fonts', 'PixelifySans[wght].ttf'), 13)
    top, bot = yt(7) - 8, yt(0) + RH
    # outer wall with the entrance, corner blocks, steps
    hwall(d, 10, 348, top, 8); hwall(d, 10, 164, bot, 8); hwall(d, 194, 348, bot, 8)
    vwall(d, 10, top, bot + 8, 8); vwall(d, 340, top, bot + 8, 8)
    for cx, cy in ((4, top - 6), (336, top - 6), (4, bot - 4), (336, bot - 4)):
        d.rectangle([cx, cy, cx + 17, cy + 17], fill=PALE, outline=INK, width=2)
        for k in range(0, 12, 4): d.rectangle([cx + 4 + k, cy + 4 + k, cx + 5 + k, cy + 5 + k], fill=MID)
    for i in range(3): d.rectangle([166 - i * 4, bot + 8 + i * 4 - 2 * (i > 0), 191 + i * 4, bot + 9 + i * 4 - 2 * (i > 0)], fill=MID if i else INK)
    # inner walls: one between every two rows (open at the middle passage), and the passage walls beside side rooms (with a door each)
    for r in range(7):
        y = yt(r) - WALL; hwall(d, 18, 166, y); hwall(d, 192, 340, y)
    for r in range(8):
        if r in HALLS: continue
        for x in (LX1, CX1):
            vwall(d, x, yt(r) - 2, yt(r) + 22); vwall(d, x, yt(r) + 48, yt(r) + RH + 2)
    def name(x, y, lines, col=INK):
        for i, t in enumerate(lines): d.text((x, y - 4 + i * 20), t, font=F, fill=col)
    def sub(x, y, t, col=MID): d.text((x, y - 2), t, font=F2, fill=col)
    def put(pic, right, bottom, ink=True):
        p = trim(pic); p = inked(p) if ink else p; im.paste(p, (right - p.width, bottom - p.height), p)
    def tick(x, y):
        for i, (dx, dy) in enumerate([(0, 6), (2, 8), (4, 10), (6, 8), (8, 6), (10, 4), (12, 2), (14, 0)]): d.rectangle([x + dx, y + dy, x + dx + 3, y + dy + 3], fill=INK)
    # rows, bottom to top
    name(26, yt(0) + 2, ['Duelling Hall']); sub(26, yt(0) + 52, 'Bram, beaten'); tick(300, yt(0) + 26)
    name(26, yt(1) + 2, ['Spell', 'Classroom']); sub(26, yt(1) + 52, 'Storm learned'); tick(124, yt(1) + 8)
    name(214, yt(1) + 2, ['Potions', 'Cellar'], WASH); put(art('n_potion'), 334, yt(1) + RH - 4)
    name(26, yt(2) + 2, ['Practice', 'Yard']); put(art('c_pip'), 134, yt(2) + RH - 2); sub(26, yt(2) + 52, 'Pip')
    name(214, yt(2) + 2, ['Vault']); put(art('chest'), 336, yt(2) + RH - 2); sub(214, yt(2) + 52, 'Locked chest')
    name(26, yt(3) + 2, ['Library']); put(art('c_odile'), 300, yt(3) + RH - 2); sub(26, yt(3) + 52, 'Odile')
    name(26, yt(4) + 2, ['Dormitory']); put(art('n_dorm'), 146, yt(4) + RH - 2); sub(26, yt(4) + 52, 'Rest')
    name(214, yt(4) + 2, ['Spell', 'Classroom']); put(art('n_spell'), 334, yt(4) + RH - 2)
    name(26, yt(5) + 2, ['Greenhouse']); put(art('c_sorrel'), 304, yt(5) + RH - 2); sub(26, yt(5) + 52, 'Prof. Sorrel')
    name(26, yt(6) + 2, ['Dormitory']); put(art('n_dorm'), 146, yt(6) + RH - 2); sub(26, yt(6) + 52, 'Rest')
    name(214, yt(6) + 2, ['Potions', 'Cellar']); put(art('n_potion'), 334, yt(6) + RH - 4)
    name(26, yt(7) + 2, ['Old Well', 'Courtyard']); put(art('c_serpent'), 312, yt(7) + RH - 2); sub(26, yt(7) + 52, 'The Well Serpent')
    # the ambusher stands in the passage, one row ahead
    put(art('c_imp'), MIDX + 20, yt(4) + RH - 6)
    im.save(out)

if __name__ == '__main__':
    render(os.path.join(HERE, 'a', 'plan.png')); print('ok')
