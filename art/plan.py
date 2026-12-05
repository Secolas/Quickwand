#!/usr/bin/env python3
"""Pictures for the map screen, made from art that already exists (no PixelLab):
   art/ink.png   every rival's first frame and the room drawings as ink-and-wash figures for the paper plan
   art/bag.png   the satchel opening, 9 frames of 44 x 56, cut from art/raw/bag/open.png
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

def main():
    html = open(os.path.join(ROOT, 'index.html')).read()
    pix = json.loads(re.search(r'const PIX=(\{.*?\});', html).group(1))
    figs = []
    for k in json.load(open(os.path.join(HERE, 'meta.json'))):
        figs.append((k, Image.open(os.path.join(HERE, k + '.png')).convert('RGBA').crop((0, 0, 64, 64))))
    items = Image.open(os.path.join(HERE, 'items.png')).convert('RGBA')
    for n in ('n_spell', 'n_potion', 'n_dorm', 'chest'):
        i = pix['names'].index(n); x, y = (i % pix['cols']) * 48, (i // pix['cols']) * 48
        figs.append((n, items.crop((x, y, x + 48, y + 48))))
    figs = [(k, inked(f.crop(f.getbbox()))) for k, f in figs]
    sheet = Image.new('RGBA', (sum(f.width + 2 for _, f in figs), max(f.height for _, f in figs)), (0, 0, 0, 0))
    where, x = {}, 0
    for k, f in figs:
        sheet.paste(f, (x, 0)); where[k] = [x, f.width, f.height]; x += f.width + 2
    sheet.save(os.path.join(HERE, 'ink.png'))
    js = 'const INK=' + json.dumps(where, separators=(',', ':')) + ';'
    html, n = re.subn(r'const INK=\{.*?\};', lambda m: js, html, count=1); assert n == 1, 'no INK line in index.html'
    open(os.path.join(ROOT, 'index.html'), 'w').write(html)
    bag = Image.open(os.path.join(HERE, 'raw', 'bag', 'open.png')).convert('RGBA'); out = Image.new('RGBA', (44 * 9, 56), (0, 0, 0, 0))
    for i in range(9): out.paste(bag.crop((i * 64 + 10, 4, i * 64 + 54, 60)), (i * 44, 0))
    out.save(os.path.join(HERE, 'bag.png'))
    print('ink.png', sheet.size, len(where), 'figures · bag.png', out.size)

if __name__ == '__main__': main()
