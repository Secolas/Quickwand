#!/usr/bin/env python3
"""Drafts for Quickwand: little boxes, the bag, the walking school plan.
   python3 gen.py preview            -> preview_<Name>.html beside this file (art from ./a/)
   python3 gen.py dc <urls.json> <root>  -> <root>/project/<Name>.dc.html (art from uploaded urls)"""
import sys, os, json, math
HERE = os.path.dirname(os.path.abspath(__file__))
U = {}
BG, PANEL, LINE, LINE2, TEXT, DIM, ACC = '#12131a', '#1a1c27', '#2c2e3e', '#3a3d52', '#f2f2f5', '#9a9cab', '#9d8cff'
PIX = "'Pixelify Sans', sans-serif"

CSS = """
body{margin:0}
@keyframes qw-step{0%{opacity:0}4%{opacity:1}68%{opacity:1}84%{opacity:0}100%{opacity:0}}
@keyframes qw-walk30{0%{transform:translateX(0)}46%{transform:translateX(30px)}50%{transform:translateX(30px)}96%{transform:translateX(0)}100%{transform:translateX(0)}}
@keyframes qw-walk60{0%{transform:translateX(0)}46%{transform:translateX(60px)}50%{transform:translateX(60px)}96%{transform:translateX(0)}100%{transform:translateX(0)}}
@keyframes qw-walk150{0%{transform:translateX(0)}46%{transform:translateX(150px)}50%{transform:translateX(150px)}96%{transform:translateX(0)}100%{transform:translateX(0)}}
@keyframes qw-flip{0%{transform:scaleX(1)}48%{transform:scaleX(-1)}98%{transform:scaleX(1)}100%{transform:scaleX(1)}}
@keyframes qw-bob{0%{transform:translateY(0)}50%{transform:translateY(-2px)}100%{transform:translateY(0)}}
@keyframes qw-pa{0%{opacity:.9}50%{opacity:.15}100%{opacity:.9}}
@keyframes qw-pb{0%{opacity:.15}50%{opacity:.9}100%{opacity:.15}}
@keyframes qw-ring{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.1);opacity:0}}
@keyframes qw-glow2{0%{box-shadow:0 0 0 0 rgba(91,63,209,.55)}100%{box-shadow:0 0 0 6px rgba(91,63,209,0)}}
@keyframes qw-glow{0%{box-shadow:0 0 0 0 rgba(157,140,255,.55)}100%{box-shadow:0 0 0 7px rgba(157,140,255,0)}}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
"""

def img(name, w, h, alt='', extra=''):
    a = 'alt="%s"' % alt if alt else 'alt="" aria-hidden="true"'
    return '<img src="%s" %s style="width: %dpx; height: %dpx; image-rendering: pixelated; display: block; %s">' % (U[name], a, w, h, extra)

GLYPH = {
    'spark': '<path d="M12 19V5"></path><circle cx="12" cy="19" r="2.2" fill="currentColor" stroke="none"></circle>',
    'parry': '<circle cx="12" cy="12.5" r="6.5"></circle><circle cx="12" cy="6" r="2.2" fill="currentColor" stroke="none"></circle>',
    'storm': '<polyline points="4,8 9,17 13,8 19,17"></polyline><circle cx="4" cy="8" r="2.2" fill="currentColor" stroke="none"></circle>',
    'unlock': '<polyline points="8,5 8,18 18,18"></polyline><circle cx="8" cy="5" r="2.2" fill="currentColor" stroke="none"></circle>',
    'lock': '<rect x="6" y="11" width="12" height="9" rx="1.5"></rect><path d="M9 11V8a3 3 0 0 1 6 0v3"></path>',
    'check': '<path d="M5 12l5 5 9-10"></path>',
    'x': '<path d="M6 6l12 12M18 6L6 18"></path>',
}
def glyph(k, size=22, col=TEXT, sw=2):
    return '<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color: %s; display: block">%s</svg>' % (size, size, col, sw, col, GLYPH[k])

def box(inner, size=38, label='', state='', badge=''):
    bd = '1px solid ' + LINE2; bgc = PANEL; op = ''
    if state == 'empty': bd = '1px dashed ' + LINE2; bgc = 'transparent'
    if state == 'later': bd = '1px dashed ' + LINE2; bgc = 'transparent'; op = 'opacity: .7;'
    if state == 'on': bd = '2px solid ' + ACC
    b = '<span style="position: absolute; right: 2px; bottom: 1px; font: 600 10px Inter, sans-serif; color: %s">%s</span>' % (TEXT, badge) if badge else ''
    return '<button aria-label="%s" style="position: relative; width: %dpx; height: %dpx; padding: 0; box-sizing: border-box; border-radius: 6px; border: %s; background: %s; %s display: flex; align-items: center; justify-content: center">%s%s</button>' % (label, size, size, bd, bgc, op, inner, b)

def group(title, boxes, gap=4):
    return '<div style="display: flex; flex-direction: column; gap: 4px"><div style="font-size: 10px; color: %s; letter-spacing: .04em">%s</div><div style="display: flex; gap: %dpx">%s</div></div>' % (DIM, title, gap, ''.join(boxes))

def bottom_bar():
    spells = [box(glyph('spark'), label='Spark'), box(glyph('parry'), label='Parry'), box(glyph('storm'), label='Storm')]
    pots = [box(img('heal', 30, 30), label='Good healing potion'), box('', label='Empty potion box', state='empty'), box('', label='Empty potion box', state='empty')]
    util = [box(glyph('unlock', col=ACC), label='Unlock', state='on'), box(glyph('lock', 16, DIM), label='Lift, a later spell', state='later')]
    return ('<div style="display: flex; justify-content: space-between; align-items: flex-end; padding: 8px 10px; border-radius: 10px; background: #161822; border: 1px solid %s">%s%s%s</div>'
            % (LINE, group('Spells', spells), group('Potions', pots), group('Map spells', util)))

def header(bag_open=False, attrs=''):
    bd = '2px solid ' + ACC if bag_open else '1px solid ' + LINE2
    return ('<div style="display: flex; align-items: center; justify-content: space-between; height: 44px">'
            '<div><div style="font-family: %s; font-size: 22px; font-weight: 700; line-height: 1.1">Glyphwick · Year 2</div><div style="font-size: 12px; color: %s">Step 3 of 8</div></div>'
            '<button aria-label="Bag: 13 ingredients" %s style="position: relative; width: 44px; height: 44px; padding: 0; border-radius: 8px; border: %s; background: %s; display: flex; align-items: center; justify-content: center">%s'
            '<span style="position: absolute; right: -5px; top: -5px; min-width: 18px; height: 18px; box-sizing: border-box; padding: 0 4px; border-radius: 9px; background: %s; color: #12131a; font: 600 11px/18px Inter, sans-serif; text-align: center">13</span></button></div>'
            '<div><div style="display: flex; justify-content: space-between; font-size: 12px; color: %s; margin-bottom: 4px"><span>Health</span><span>26 / 26</span></div><div style="height: 6px; border-radius: 3px; background: %s"></div></div>'
            % (PIX, DIM, attrs, bd, PANEL, img('bagc', 40, 38), ACC, DIM, ACC))

# ---------------- the school plan ----------------
PW, PH, RH, CH = 358, 644, 52, 28
def top(r): return PH - 16 - RH - r * (RH + CH)
def cy(r): return top(r) - CH / 2          # middle of the passage above row r
SKINS = {
    'night': dict(sheet='#161822', wall='#4a4e68', fill='#1a1c27', line='#3a3d52', label='#9a9cab', text='#f2f2f5', acc='#9d8cff', other='#7a7d92', done='#22223a', tagbg='#12131a'),
    'paper': dict(sheet='#e6d7b8', wall='#5a4632', fill='#efe3c8', line='#7a6248', label='#6b5640', text='#3a2c1c', acc='#5b3fd1', other='#8a7458', done='#d9c9a3', tagbg='#f6eedb'),
}

def prints(pts, step=12, first=0):
    out = []; side = 1; carry = first
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        L = math.hypot(x2 - x1, y2 - y1); ang = math.degrees(math.atan2(y2 - y1, x2 - x1)) + 90
        nx, ny = -(y2 - y1) / L, (x2 - x1) / L
        d = carry
        while d <= L:
            out.append((x1 + (x2 - x1) * d / L + nx * 4 * side, y1 + (y2 - y1) * d / L + ny * 4 * side, ang)); side = -side; d += step
        carry = d - L
    return out
def foot(x, y, ang, col, style=''):
    return ('<div style="position: absolute; left: %.1fpx; top: %.1fpx; width: 6px; height: 11px; transform: rotate(%ddeg); %s">'
            '<div style="position: absolute; left: 0; top: 0; width: 6px; height: 7px; border-radius: 3px 3px 2px 2px; background: %s"></div>'
            '<div style="position: absolute; left: 1px; top: 8px; width: 4px; height: 3px; border-radius: 1px 1px 2px 2px; background: %s"></div></div>' % (x - 3, y - 5.5, round(ang), style, col, col))

def walker(S, x, feet_y, name, w, h, dist, secs, tag, delay=0):
    """a sprite that paces: outer moves, inner flips at each end, two footprints blink behind it"""
    tail = ('<div style="position: relative; width: 16px; height: 10px">'
            '<div style="position: absolute; left: 1px; top: 0; width: 7px; height: 4px; border-radius: 3px 2px 2px 3px; background: %s; animation: qw-pa .5s steps(1) infinite"></div>'
            '<div style="position: absolute; left: 8px; top: 6px; width: 7px; height: 4px; border-radius: 3px 2px 2px 3px; background: %s; animation: qw-pb .5s steps(1) infinite"></div></div>' % (S['other'], S['other']))
    return ('<div style="position: absolute; left: %dpx; top: %dpx; width: %dpx; animation: qw-walk%d %ss linear %ss infinite">'
            '<div style="display: flex; align-items: flex-end; justify-content: flex-end; height: %dpx; animation: qw-flip %ss steps(1) %ss infinite">%s<div style="animation: qw-bob .5s steps(1) infinite">%s</div></div>'
            '<div style="position: absolute; left: 16px; top: %dpx; width: %dpx; display: flex; justify-content: center"><span style="font: 600 9px Inter, sans-serif; color: %s; background: %s; padding: 1px 4px; border-radius: 3px; white-space: nowrap">%s</span></div></div>'
            % (x - 16, feet_y - h, w + 16, dist, secs, delay, h, secs, delay, tail, img(name, w, h, name), -13, w, S['text'], S['tagbg'], tag))

def plan(skin):
    S = SKINS[skin]; o = []
    def room(x, y, w, name, state='', extra=''):
        bd = '2px solid ' + S['line']; bgc = S['fill']; more = ''
        if state == 'done': bgc = S['done']
        if state == 'open': bd = '2px solid ' + S['acc']; more = 'animation: qw-glow 1.6s ease-out infinite;'
        if state == 'skip': more = 'opacity: .5;'
        if state == 'boss': bd = '2px dashed ' + S['wall']
        tag = 'button' if state == 'open' else 'div'
        lab = '<div style="position: absolute; left: 6px; top: 4px; font: 600 9px Inter, sans-serif; letter-spacing: .08em; text-transform: uppercase; color: %s; text-align: left">%s</div>' % (S['label'], name)
        o.append('<%s %s style="position: absolute; left: %dpx; top: %dpx; width: %dpx; height: %dpx; box-sizing: border-box; padding: 0; border: %s; border-radius: 3px; background: %s; %s">%s%s</%s>'
                 % (tag, 'aria-label="%s, open"' % name if state == 'open' else '', x, y, w, RH, bd, bgc, more, lab, extra, tag))
    def door(x, y, w, h): o.append('<div style="position: absolute; left: %dpx; top: %dpx; width: %dpx; height: %dpx; background: %s"></div>' % (x, y, w, h, S['sheet']))
    def note(text, col=None): return '<div style="position: absolute; left: 6px; bottom: 5px; font: 400 10px Inter, sans-serif; color: %s; text-align: left">%s</div>' % (col or S['text'], text)
    def icon(name, right=8, size=40): return '<div style="position: absolute; right: %dpx; bottom: 4px">%s</div>' % (right, img(name, size, size))
    def tick(): return '<div style="position: absolute; right: 8px; top: 16px">%s</div>' % glyph('check', 22, S['acc'], 2.5)
    # the sheet, the outer wall and its four towers
    o.append('<div style="position: absolute; left: 6px; top: 6px; width: %dpx; height: %dpx; box-sizing: border-box; border: 2px solid %s"></div>' % (PW - 12, PH - 14, S['wall']))
    for tx, ty in ((7, 7), (PW - 7, 7), (7, PH - 9), (PW - 7, PH - 9)):
        o.append('<div style="position: absolute; left: %dpx; top: %dpx; width: 12px; height: 12px; box-sizing: border-box; border: 2px solid %s; border-radius: 50%%; background: %s"></div>' % (tx - 6, ty - 6, S['wall'], S['sheet']))
    door(165, PH - 11, 28, 6)
    o.append('<div style="position: absolute; left: 0; width: %dpx; top: %dpx; text-align: center; font: 600 8px/10px Inter, sans-serif; letter-spacing: .12em; color: %s"><span style="background: %s; padding: 0 4px">ENTRANCE</span></div>' % (PW, PH - 14, S['label'], S['sheet']))
    LX, RX, DW, HX, HW = 16, 198, 144, 59, 240
    # rows, bottom to top
    room(HX, top(0), HW, 'Duelling hall', 'done', tick() + note('Bram, beaten'))
    room(LX, top(1), DW, 'Spell classroom', 'done', tick() + note('Storm learned'))
    room(RX, top(1), DW, 'Potions cellar', 'skip', icon('n_potion'))
    room(LX, top(2), DW, 'Practice yard', 'open')
    room(RX, top(2), DW, 'Vault', 'open', icon('chest', 6, 44) + note('Unlock opens it', S['acc']))
    room(HX, top(3), HW, 'Library')
    room(LX, top(4), DW, 'Dormitory', '', icon('n_dorm') + note('Rest'))
    room(RX, top(4), DW, 'Spell classroom', '', icon('n_spell'))
    room(HX, top(5), HW, 'Greenhouse')
    room(LX, top(6), DW, 'Dormitory', '', icon('n_dorm') + note('Rest'))
    room(RX, top(6), DW, 'Potions cellar', '', icon('n_potion'))
    room(39, top(7), 280, 'Old well courtyard', 'boss', note('End of the year'))
    for r in (1, 2, 4, 6):                      # side rooms: a door onto the middle passage
        door(LX + DW - 3, top(r) + 18, 4, 16); door(RX - 1, top(r) + 18, 4, 16)
    for r in (0, 3, 5):                          # halls: a door below and above
        door(170, top(r) + RH - 3, 18, 4); door(170, top(r) - 1, 18, 4)
    door(170, top(7) + RH - 3, 18, 4)
    # where you have walked (still) and where you can walk next (stepping)
    here = (179, cy(1))
    for x, y, a in prints([(179, PH - 20), (179, cy(1) + 12)]): o.append(foot(x, y, a, S['acc'], 'opacity: .4;'))
    for x, y, a in prints([(166, top(1) + 26), (126, top(1) + 26)]): o.append(foot(x, y, a, S['acc'], 'opacity: .4;'))
    stem = prints([(179, cy(1) - 12), (179, top(2) + 26)], first=0)
    left = prints([(168, top(2) + 26), (122, top(2) + 26)]); right = prints([(190, top(2) + 26), (236, top(2) + 26)])
    for i, (x, y, a) in enumerate(stem): o.append(foot(x, y, a, S['acc'], 'animation: qw-step 4.6s linear %.2fs infinite both;' % (i * 0.3)))
    for br in (left, right):
        for i, (x, y, a) in enumerate(br): o.append(foot(x, y, a, S['acc'], 'animation: qw-step 4.6s linear %.2fs infinite both;' % ((len(stem) + i) * 0.3)))
    o.append('<div style="position: absolute; left: %dpx; top: %dpx; width: 12px; height: 12px"><div style="position: absolute; inset: 0; border-radius: 50%%; border: 2px solid %s; animation: qw-ring 1.6s ease-out infinite"></div><div style="position: absolute; inset: 1px; border-radius: 50%%; background: %s; border: 2px solid %s"></div></div>'
             % (here[0] - 6, here[1] - 6, S['acc'], S['acc'], S['sheet']))
    o.append('<div style="position: absolute; left: %dpx; top: %dpx; font: 600 10px Inter, sans-serif; color: %s; background: %s; padding: 1px 5px; border-radius: 3px">You</div>' % (here[0] + 12, here[1] - 8, S['acc'], S['tagbg']))
    # everyone else, walking
    o.append(walker(S, LX + 78, top(2) + RH - 4, 'c_pip', 23, 46, 30, 5, 'Pip'))
    o.append(walker(S, HX + 128, top(3) + RH - 4, 'c_odile', 26, 46, 60, 7, 'Odile', -2))
    o.append(walker(S, HX + 120, top(5) + RH - 2, 'c_sorrel', 36, 55, 60, 8, 'Prof. Sorrel', -5))
    o.append(walker(S, 39 + 150, top(7) + RH - 3, 'c_serpent', 50, 47, 60, 9, 'Well Serpent', -3))
    o.append(walker(S, 34, int(cy(2)) + 17, 'c_imp', 40, 36, 150, 9, 'Imp · ambush', -1))
    return ('<div style="position: relative; width: %dpx; height: %dpx; border-radius: 8px; background: %s; overflow: hidden">%s</div>' % (PW, PH, S['sheet'], '\n'.join(o)))

# ---- the paper plan as pixel art (planpx.py draws the sheet; only your own steps are added here, and only they move) ----
import planpx
VIO, INKM = '#5b3fd1', '#6b5238'
def foot_px(x, y, way, col, style=''):
    """a blocky footprint on the 2 px grid: way is 'u', 'l' or 'r'"""
    if way == 'u': parts = ((0, 0, 6, 6), (1, 8, 4, 4))
    elif way == 'l': parts = ((0, 0, 6, 6), (8, 1, 4, 4))
    else: parts = ((6, 0, 6, 6), (0, 1, 4, 4))
    return '<div style="position: absolute; left: %dpx; top: %dpx; width: 12px; height: 12px; %s">%s</div>' % (x, y, style, ''.join(
        '<div style="position: absolute; left: %dpx; top: %dpx; width: %dpx; height: %dpx; background: %s"></div>' % (a, b, c, d, col) for a, b, c, d in parts))
def plan_px():
    yt, o = planpx.yt, []
    o.append(img('plan', 358, 644, 'Floor plan of Glyphwick on old paper', 'position: absolute; left: 0; top: 0;'))
    here_y = yt(1) + 30
    # walked: from the entrance up the passage, and into the classroom
    y = 618; side = 1
    while y > here_y + 16: o.append(foot_px(176 + 5 * side, y, 'u', INKM, 'opacity: .75;')); side = -side; y -= 14
    for i, x in enumerate((132, 118)): o.append(foot_px(x, yt(1) + 28 + (5 if i % 2 else -5), 'l', INKM, 'opacity: .75;'))
    # where you can walk now: up the passage, then through either door
    steps = []; y = here_y - 20; side = 1
    while y > yt(2) + 34: steps.append((176 + 5 * side, y, 'u')); side = -side; y -= 14
    n = len(steps)
    for i, x in enumerate((154, 140, 126)): steps.append((x, yt(2) + 28 + (5 if i % 2 else -5), 'l', n + i))
    for i, x in enumerate((194, 208, 222)): steps.append((x, yt(2) + 28 + (5 if i % 2 else -5), 'r', n + i))
    for i, st in enumerate(steps):
        k = st[3] if len(st) > 3 else i
        o.append(foot_px(st[0], st[1], st[2], VIO, 'animation: qw-step 4.2s linear %.2fs infinite both;' % (k * 0.32)))
    for x0, lab in ((18, 'Practice yard'), (206, 'Vault')):
        o.append('<button aria-label="%s, open" style="position: absolute; left: %dpx; top: %dpx; width: 134px; height: 70px; box-sizing: border-box; padding: 0; background: transparent; border: 2px solid %s; border-radius: 0; animation: qw-glow2 1.6s ease-out infinite"></button>' % (lab, x0, yt(2), VIO))
    o.append('<div style="position: absolute; left: 173px; top: %dpx; width: 12px; height: 12px"><div style="position: absolute; left: -2px; top: -2px; width: 16px; height: 16px; box-sizing: border-box; border: 2px solid %s; animation: qw-ring 1.6s ease-out infinite"></div><div style="position: absolute; left: 0; top: 0; width: 12px; height: 12px; box-sizing: border-box; background: %s; border: 2px solid #eee0be"></div></div>' % (here_y, VIO, VIO))
    o.append('<div style="position: absolute; left: 190px; top: %dpx; font: 700 12px %s; color: %s; background: #eee0be; padding: 0 3px">You</div>' % (here_y + 14, PIX, VIO))
    return '<div style="position: relative; width: 358px; height: 644px; flex: none; border-radius: 6px; overflow: hidden">%s</div>' % '\n'.join(o)

def phone(inner, pad='16px 16px 12px'):
    return '<div style="position: relative; width: 390px; height: 844px; box-sizing: border-box; overflow: hidden; background: %s; color: %s; font-family: Inter, sans-serif; display: flex; flex-direction: column; padding: %s; gap: 8px">%s</div>' % (BG, TEXT, pad, inner)

def map_board(skin): return phone(header() + (plan_px() if skin == 'paper' else plan(skin)) + bottom_bar())

# ---- the bag opens: flap flips up, sparkles, ingredients fly out to their boxes ----
MATLIST = [('water', 4, 'Spring water'), ('sunleaf', 2, 'Sunleaf'), ('moth', 3, 'Moth wing'), ('cinder', 1, 'Cinder salt'), ('sparkroot', 2, 'Sparkroot'), ('ironbark', 1, 'Ironbark')]
STAGE_H, MOUTH = 120, (165, 50)
def cellpos(i): return (i % 4) * 84.5 + 38.25, STAGE_H + 10 + 18 + 10 + (i // 4) * 86 + 32
SPARK = [(-70, -52), (64, -60), (-28, -84), (30, -90), (-96, -14), (92, -20), (-50, -70), (52, -44), (0, -100), (-14, -58)]
def bag_css():
    o = ['.qw-bag{background-image:url(%s);background-size:1152px 128px;background-repeat:no-repeat;image-rendering:pixelated}' % U['bagsheet'],
         '@keyframes qw-bagopen{from{background-position:0 0}to{background-position:-1024px 0}}',
         '@keyframes qw-hop{0%{transform:scale(1,1)}18%{transform:scale(1.1,.86)}40%{transform:translateY(-12px) scale(.95,1.08)}58%{transform:translateY(0) scale(1.06,.94)}72%{transform:scale(.98,1.03)}100%{transform:scale(1,1)}}',
         '@keyframes qw-fade{from{opacity:0}to{opacity:1}}',
         '@keyframes qw-sheet{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}']
    for i in range(len(MATLIST)):
        cx, cy = cellpos(i); dx, dy = MOUTH[0] - cx, MOUTH[1] - cy
        o.append('@keyframes qw-in%d{0%%{transform:translate(%.0fpx,%.0fpx) scale(.2) rotate(-40deg);opacity:0}10%%{opacity:1}38%%{transform:translate(%.0fpx,%.0fpx) scale(.9) rotate(12deg);opacity:1}80%%{transform:translate(0,4px) scale(1.18,.9) rotate(0);opacity:1}90%%{transform:translate(0,-3px) scale(.96,1.06)}100%%{transform:translate(0,0) scale(1);opacity:1}}'
                 % (i, dx, dy, dx * .62, dy - 44))
    for i, (x, y) in enumerate(SPARK):
        o.append('@keyframes qw-sp%d{0%%{transform:translate(0,0) rotate(45deg) scale(.3);opacity:0}20%%{opacity:1}100%%{transform:translate(%dpx,%dpx) rotate(45deg) scale(1);opacity:0}}' % (i, x, y))
    return '\n'.join(o) + '\n'

def bag_sheet(close_attrs=''):
    def cell(i, k, n, name):
        t = 0.8 + i * 0.13
        return ('<button aria-label="%d %s" style="position: relative; height: 78px; padding: 0; box-sizing: border-box; border-radius: 8px; border: 1px solid %s; background: %s; color: %s; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px">'
                '<div style="position: relative; z-index: 2; animation: qw-in%d .75s cubic-bezier(.3,.1,.3,1) %.2fs both">%s</div>'
                '<span style="font: 400 10px Inter, sans-serif; color: %s; animation: qw-fade .2s linear %.2fs both">%s</span><span style="position: absolute; right: 5px; top: 3px; font: 600 12px Inter, sans-serif; animation: qw-fade .2s linear %.2fs both">%d</span></button>'
                % (n, name, LINE2, PANEL, TEXT, i, t, img(k, 40, 40), DIM, t + .6, name, t + .6, n))
    empty = '<div style="height: 78px; box-sizing: border-box; border-radius: 8px; border: 1px dashed %s"></div>' % LINE2
    grid = '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">%s%s%s</div>' % (''.join(cell(i, k, n, nm) for i, (k, n, nm) in enumerate(MATLIST)), empty, empty)
    h3 = lambda t, r='': '<div style="display: flex; justify-content: space-between; align-items: baseline; height: 18px"><div style="font: 600 13px Inter, sans-serif">%s</div><div style="font-size: 12px; color: %s">%s</div></div>' % (t, DIM, r)
    sparks = ''.join('<div style="position: absolute; left: %dpx; top: %dpx; width: %dpx; height: %dpx; background: %s; opacity: 0; animation: qw-sp%d .8s ease-out %.2fs %d both"></div>'
                     % (MOUTH[0] - 3, MOUTH[1] - 3, 5 if i % 3 else 7, 5 if i % 3 else 7, ACC if i % 2 else '#ffffff', i, 0.62 + (i % 5) * 0.16, 2 if i % 2 else 1) for i in range(len(SPARK)))
    stage = ('<div style="position: relative; height: %dpx; flex: none">'
             '<div style="position: absolute; left: 101px; top: -8px; width: 128px; height: 128px; transform-origin: 50%% 90%%; animation: qw-hop .7s ease-out both"><div class="qw-bag" role="img" aria-label="The bag opens" style="width: 128px; height: 128px; animation: qw-bagopen .5s steps(8) .28s both"></div></div>%s'
             '<div style="position: absolute; left: 0; top: 0; font-family: %s; font-size: 22px; font-weight: 700">Your bag</div>'
             '<button aria-label="Close the bag" %s style="position: absolute; right: 0; top: 0; width: 44px; height: 44px; padding: 0; border-radius: 8px; border: 1px solid %s; background: %s; display: flex; align-items: center; justify-content: center">%s</button></div>'
             % (STAGE_H, sparks, PIX, close_attrs, LINE2, PANEL, glyph('x', 20)))
    tre = '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px">%s</div>' % (empty.replace('78px', '56px') * 4)
    return ('<div style="flex: 1; min-height: 0; box-sizing: border-box; border-radius: 12px; border: 1px solid %s; background: #161822; padding: 14px; display: flex; flex-direction: column; gap: 10px; animation: qw-sheet .25s ease-out both">'
            '%s%s%s'
            '%s<div style="display: flex; align-items: center; gap: 10px">%s<div style="font-size: 13px; line-height: 1.4"><b>Silver birch wand</b><br><span style="color: %s">Steady: Parry lasts longer and the perfect moment is easier to hit.</span></div></div>'
            '%s%s<div style="font-size: 12px; color: %s">Boosts and rare things from chests are kept here.</div></div>'
            % (LINE, stage, h3('Ingredients', '13 in the bag'), grid, h3('Wand'), box(img('w_birch', 40, 40), 56, 'Silver birch wand'), DIM, h3('Treasures', 'none yet'), tre, DIM))

def bag_board(): return phone(header(True) + bag_sheet() + bottom_bar())
def bag_board_dc():
    sheet = bag_sheet('onClick="{{ toggle }}"').replace('<div style="flex: 1; min-height: 0; box-sizing: border-box;', '<div style="position: absolute; left: 0; top: 0; width: 358px; height: 644px; box-sizing: border-box;', 1)
    assert 'position: absolute; left: 0; top: 0; width: 358px; height: 644px' in sheet
    hint = '<div style="position: absolute; right: 0; top: -14px; font: 600 11px Inter, sans-serif; color: #12131a; background: %s; padding: 3px 8px; border-radius: 6px; display: {{ hintShow }}">Tap the bag</div>' % ACC
    area = '<div style="position: relative; width: 358px; height: 644px; flex: none">%s%s<div style="display: {{ sheetShow }}">%s</div></div>' % (plan_px(), hint, sheet)
    return phone(header(False, 'onClick="{{ toggle }}"') + area + bottom_bar())
BAG_SCRIPT = """class Component extends DCLogic {
  constructor(props) { super(props); this.state = { open: false }; }
  renderVals() {
    const open = !!this.state.open;
    return { sheetShow: open ? 'block' : 'none', hintShow: open ? 'none' : 'block', toggle: () => this.setState({ open: !open }) };
  }
}"""

def duel_board():
    def sbox(k, name, cool=0, util=False):
        if cool:
            return ('<div style="position: relative; width: 62px; height: 56px; box-sizing: border-box; border-radius: 8px; border: 1px solid %s; background: rgba(18,19,26,.82); overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px">'
                    '<div style="position: absolute; left: 0; right: 0; bottom: 0; height: 38%%; background: rgba(157,140,255,.28)"></div><div style="position: relative; opacity: .45">%s</div><div style="position: relative; font: 600 11px Inter, sans-serif; color: %s">%s</div>'
                    '<div style="position: absolute; right: 5px; top: 3px; font: 600 12px Inter, sans-serif">%d</div></div>' % (LINE2, glyph(k, 22), DIM, name, cool))
        return ('<div style="position: relative; width: 62px; height: 56px; box-sizing: border-box; border-radius: 8px; border: %s; background: rgba(18,19,26,.82); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px">%s<div style="font: 600 11px Inter, sans-serif">%s</div></div>'
                % ('1px dashed ' + ACC if util else '1px solid ' + ACC, glyph(k, 22, ACC if util else TEXT), name))
    def pbox(inner, label, empty=False, q=''):
        b = '<span style="position: absolute; right: 3px; bottom: 1px; font: 600 9px Inter, sans-serif">%s</span>' % q if q else ''
        return '<button aria-label="%s" style="position: relative; width: 44px; height: 44px; padding: 0; box-sizing: border-box; border-radius: 8px; border: %s; background: %s; color: %s; display: flex; align-items: center; justify-content: center">%s%s</button>' % (label, '1px dashed ' + LINE2 if empty else '1px solid ' + LINE2, 'rgba(18,19,26,.5)' if empty else 'rgba(18,19,26,.82)', TEXT, inner, b)
    return ('<div style="position: relative; width: 390px; height: 844px; overflow: hidden; background: %s; color: %s; font-family: Inter, sans-serif">'
            '%s'
            '<div style="position: absolute; left: 16px; right: 16px; top: 14px"><div style="display: flex; justify-content: space-between; align-items: center"><div style="font-family: %s; font-size: 20px; font-weight: 700">Bram Hollis</div><div style="font-size: 12px; color: %s">18 / 18</div></div><div style="height: 8px; border-radius: 3px; background: %s; margin-top: 4px"></div></div>'
            '<div style="position: absolute; left: 16px; right: 16px; bottom: 16px; display: flex; flex-direction: column; gap: 10px">'
            '<div style="display: flex; justify-content: space-between; align-items: flex-end"><div style="display: flex; gap: 6px">%s%s%s</div>%s</div>'
            '<div style="display: flex; align-items: center; gap: 10px"><div style="flex: 1"><div style="display: flex; justify-content: space-between; font-size: 12px; color: %s; margin-bottom: 4px"><span>You</span><span>26 / 26</span></div><div style="height: 8px; border-radius: 3px; background: %s"></div></div>'
            '<div style="display: flex; gap: 6px">%s%s%s</div></div></div></div>'
            % (BG, TEXT, img('arena', 390, 844, 'The duel, as it looks in the game today', 'position: absolute; left: 0; top: 0;'), PIX, TEXT, TEXT,
               sbox('spark', 'Spark'), sbox('parry', 'Parry'), sbox('storm', 'Storm', 4), sbox('unlock', 'Unlock', util=True), DIM, ACC,
               pbox(img('heal', 34, 34), 'Good healing potion', q='Good'), pbox('', 'Empty potion box', True), pbox('', 'Empty potion box', True)))

def icon_board():
    one = lambda k, t: '<div style="display: flex; flex-direction: column; align-items: center; gap: 10px"><div style="width: 128px; height: 128px; border-radius: 12px; border: 1px solid %s; background: %s; display: flex; align-items: center; justify-content: center">%s</div><div style="display: flex; align-items: center; gap: 8px"><div style="width: 44px; height: 44px; border-radius: 8px; border: 1px solid %s; background: %s; display: flex; align-items: center; justify-content: center">%s</div><div style="font: 600 14px Inter, sans-serif">%s</div></div></div>' % (LINE2, PANEL, img(k, 96, 96), LINE2, PANEL, img(k, 32, 32), t)
    return '<div style="width: 390px; height: 260px; box-sizing: border-box; background: %s; color: %s; font-family: Inter, sans-serif; display: flex; align-items: center; justify-content: center; gap: 36px">%s%s</div>' % (BG, TEXT, one('baga', 'A · with a handle'), one('bagb', 'B · with a strap'))

BOARDS = [
    ('PlanPaper', 'Map · paper plan in pixel art, your steps only', 844, lambda: map_board('paper')),
    ('Bag', 'The bag · tap it to open', 844, bag_board),
    ('DuelBoxes', 'Duel · little boxes', 844, duel_board),
]
FONT = '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&amp;family=Pixelify+Sans:wght@500;700&amp;display=swap" rel="stylesheet">'

def dc(title, h, body, script=None):
    return ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<title>%s</title>\n<script src="./support.js"></script>\n</head>\n<body>\n<x-dc>\n<helmet>\n%s\n<style>%s</style>\n</helmet>\n%s\n</x-dc>\n'
            '<script type="text/x-dc" data-dc-script data-props=\'{"$preview":{"width":390,"height":%d}}\'>\n%s\n</script>\n</body>\n</html>\n' % (title, FONT, CSS + bag_css(), body, h, script or 'class Component extends DCLogic {\n  renderVals() { return {}; }\n}'))

if __name__ == '__main__':
    mode = sys.argv[1]
    names = [f[:-4] for f in os.listdir(os.path.join(HERE, 'a')) if f.endswith('.png')]
    if mode == 'preview':
        U.update({n: 'a/%s.png' % n for n in names})
        for name, title, h, fn in BOARDS:
            open(os.path.join(HERE, 'preview_%s.html' % name), 'w').write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>%s</title>%s<style>%s</style></head><body>%s</body></html>' % (title, FONT, CSS + bag_css(), fn()))
    else:
        U.update(json.load(open(sys.argv[2]))); root = sys.argv[3]; os.makedirs(os.path.join(root, 'project'), exist_ok=True)
        for name, title, h, fn in BOARDS:
            open(os.path.join(root, 'project', name + '.dc.html'), 'w').write(dc(title, h, bag_board_dc(), BAG_SCRIPT) if name == 'Bag' else dc(title, h, fn()))
    print('ok', mode, [b[0] for b in BOARDS])
