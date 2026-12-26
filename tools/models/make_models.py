#!/usr/bin/env python3
"""
CRAWLER WORLD: builds the 3D models (models/monsters, models/props, models/guides, models/rooms).

    python3 tools/models/make_models.py                      everything
    python3 tools/models/make_models.py grout_rat            just this one
    python3 tools/models/make_models.py --out /tmp/try       a try-out, the game is untouched

Needs Python 3 with numpy, scipy, scikit-image and fast-simplification. Guide: docs/ADD-A-MONSTER.md

A monster is a recipe in MONSTERS: a body plan, a face, a few parts, and an optional
function for the bits nobody else has. The clay kit in tools/models/kit comes from EPIC.
Colour names (body_c, belly, accent, extra, eye) are painted by content/monsters.js, so a
colour change needs no new model. '#rrggbb' colours are fixed.
"""
import argparse, math, os, re, sys, time, traceback, json
from concurrent.futures import ProcessPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, os.path.join(HERE, 'kit'))
os.environ.setdefault('OMP_NUM_THREADS', '1'); os.environ.setdefault('OPENBLAS_NUM_THREADS', '1')
import numpy as np
from sculpt import *
import parts as K
import plans, marks as MK, anim, special
from props import rod, brick, ball, hoop, GOLD, STEEL

# ================================================================ recipes
MONSTERS = {
 'grout_rat': dict(plan='quad', skin='fur', size=1.7, stage=1,
    look=dict(body_c='#8d83a6', belly='#dcd3e4', accent='#ff8fae', extra='#6fd3cc', eye='#ffd24a'),
    body=dict(len=.62, r=.33, chest=1., hip=1.12, leg=.24, legr=.085, neck=.04, nang=40, head=[.4, .36, .4], snout=[.2, .15, .08], foot='paw'),
    eyes=dict(style='open', w=.1, h=.13, iris='#ffc83a', tilt=.25), nose='button*1.3@#ff7a9a', mouth='smile+one',
    parts=['tail:rat*1.35@accent', 'ears:mouse*1.35', 'whiskers', 'claws*.8'], marks=['belly'], extra='grout'),
 'lampjaw': dict(plan='frog', skin='scales', size=1.95, stage=1,
    look=dict(body_c='#2f7f8c', belly='#bfe8d0', accent='#ff9d3c', extra='#ffe27a', eye='#fff1a8'),
    body=dict(r=[.52, .5, .5], head=[.6, .46, .5], eyeb=.1, legr=.13, foot=.22),
    eyes=dict(style='glow', w=.085, h=.1, iris='#fff1a8', tilt=.35), nose=None, mouth='none',
    parts=['bigjaw*1.12', 'ears:fin*1.1', 'dorsal*.9@accent'], marks=['spots@body_c>#0d3440:0.5'], extra='lamp'),
 'mortarback': dict(plan='quad', skin='scales', size=1.75, stage=1,
    look=dict(body_c='#8fae62', belly='#e6e2b0', accent='#c2563a', extra='#e9d9c0', eye='#3a2a1a'),
    body=dict(len=.6, r=.36, chest=1.0, hip=1.0, leg=.2, legr=.13, neck=.16, nang=22, head=[.31, .28, .32], snout=[.12, .17, .06], foot='stump', sprawl=.35),
    eyes=dict(style='open', w=.09, h=.11, iris='#ffb02a', lid=.32), nose='holes', mouth='frown', parts=['tail:stub'], marks=['belly'], extra='bricks'),
 'penny_wisp': dict(plan='ghost', skin='gloss', size=1.9, stage=1,
    look=dict(body_c='#e07a3c', belly='#ffd9a0', accent='#ffc24a', extra='#7af0d8', eye='#fff4c0'),
    body=dict(head=[.46, .47, .42], body=.55, style='wisp', arms=1),
    eyes=dict(style='glow', w=.11, h=.17, iris='#fff4c0', tilt=.2), nose=None, mouth='grin', parts=['hat:flame*.9', 'wispflames'], marks=['belly'], extra='pennies'),
 'coat_stalker': dict(plan='biped', skin='cloth', size=2.75, stage=2,
    look=dict(body_c='#1a1420', belly='#c9a46a', accent='#8a2f3c', extra='#d8c08a', eye='#ff5a4a'),
    body=dict(head=[.27, .3, .27], h=.62, w=.3, d=.22, arm=.62, armr=.075, hand=.1, pose='claws', robe=1.05, shoulders=1.35, hunch=.12, neck=.04),
    wear=dict(top='#6d5f52 cloth', bottom='#6d5f52 cloth', sleeves='#6d5f52 cloth', gloves='#2a2028 leather' if False else '#2a2028 cloth'),
    eyes=dict(style='glow', w=.075, h=.1, iris='#ff6a4a', tilt=.3, rim=False), nose=None, mouth='none', parts=['scarf@accent'], marks=[], extra='coat'),
 # the hobs who run the Safe Rooms (content/safe-rooms.js); one body, painted differently in each room
 'hob': dict(plan='biped', skin='fur', size=1.95, stage=1, maxWide=2.2, folder='rooms',
    look=dict(body_c='#c98f6a', belly='#f6dfb8', accent='#ff6d1f', extra='#fff2d2', eye='#3a2a1a'),
    body=dict(head=[.47, .43, .42], h=.4, w=.33, d=.29, waist=1.12, leg=.1, legr=.12, arm=.36, armr=.09, hand=.13, pose=['fists', 'down'], shoulders=.95, belly=1.0, neck=.0, foot='shoe'),
    wear=dict(shoes='#1a1620 gloss'),
    eyes=dict(style='open', w=.095, h=.12, iris='#5a3a20', lid=.18), nose='big*.95@#ff8a7a', mouth='smile', parts=['ears:elf*1.1', 'tail:tuft*1@accent'] if False else ['ears:elf*1.1'], marks=['belly'], extra='hob'),
 # the game guides (content/guides.js) are built the same way and land in models/guides
 'maude': dict(plan='biped', skin='scales', size=2.35, stage=2, maxWide=2.4, maxDeep=2.4, folder='guides',
    look=dict(body_c='#7fae6a', belly='#e8e2a8', accent='#ff6d1f', extra='#ecff2e', eye='#3a2a1a'),
    body=dict(head=[.36, .33, .37], h=.56, w=.36, d=.32, waist=1.08, leg=.13, legr=.13, arm=.46, armr=.09, hand=.13, pose=['fists', 'fists'], shoulders=1.0, belly=1.05, neck=.14, foot='shoe', hunch=.06),
    wear=dict(top='#ecff2e cloth', bottom='#2c3350 cloth', shoes='#1a1620 gloss'),
    eyes=dict(style='open', w=.085, h=.1, iris='#8a5a2a', lid=.42, tilt=-.12), nose='holes', mouth='smile', parts=[], marks=['belly'], extra='lollipop'),
 'rent_collector': dict(plan='biped', skin='scales', size=3.1, stage=2, maxWide=2.6, maxDeep=3.4,
    look=dict(body_c='#7f9e58', belly='#d9dba0', accent='#ffc23a', extra='#a83246', eye='#ffcf3a'),
    body=dict(head=[.5, .4, .44], headShape='pear', h=.5, w=.52, d=.42, waist=1.12, leg=.12, legr=.17, arm=.5, armr=.13, hand=.17, pose=['fists', 'fists'], shoulders=1.08, belly=1.05, neck=.0, foot='shoe', brow=1),
    wear=dict(top='#2b2f4c cloth', bottom='#23263c cloth', sleeves='#2b2f4c cloth', shoes='#1a1620 gloss'),
    eyes=dict(style='open', w=.1, h=.11, iris='#ffb02a', lid=.3, tilt=.25), nose='holes', mouth='grin+fangs', parts=['chains'], marks=['stripes@#444a70'] if False else [], extra='landlord'),
}

# ---------------------------------------------------------------- the bits nobody else has
def x_grout(u):
    """bathroom tiles stuck along the back, with blobs of grout between them"""
    c, m = u.c, u.m; ti = c('extra', 0, 'gloss'); wh = c('#f6f3ea', 0, 'gloss'); gr = c('#e4ded2', 0, 'stone'); rnd = u.rnd
    a, b, r = u.bodyline
    for i, t in enumerate(np.linspace(.02, 1., 5)):
        for j, x in enumerate((-.62, 0, .62)):
            o = lerp(a, b, t); d = norm(A(math.sin(x), math.cos(x), 0)); q, n = m.hit(o + d * 1.4, -d)
            if q is None: continue
            bn = 'body' if t < .5 else 'chest'; R = frame(norm(n + A(rnd.uniform(-.14, .14), 0, rnd.uniform(-.14, .14))), FWD)
            m.mesh(grid_sphere(3, 4.), gr, bn, q + n * .0, R, A(.15, .045, .15))
            if (i, j) != (3, 0): m.mesh(grid_sphere(4, 9.), ti if (i + j) % 2 else wh, bn, q + n * .055, R, A(.118, .03, .118) * (1. if i < 4 else .85))
    p, n = u.head_hit(0, 62); R = frame(n, u.head_f); m.mesh(grid_sphere(3, 4.), gr, 'head', p, R, A(.15, .05, .15)); m.mesh(grid_sphere(4, 9.), ti, 'head', p + n * .055, R @ ry(.3), A(.12, .03, .12))
def x_lamp(u):
    """an old street lamp grown out of its forehead"""
    c, m = u.c, u.m; ir = c('#3a3f52', 0, 'metal'); p, n = u.head_hit(0, 66); P = [p - n * .05, p + A(0, .42, -.06), p + A(0, .78, .12), p + A(0, .8, .42), p + A(0, .66, .56)]
    b = m.bone('top', p, u.head_bone); m.mesh(tube(P, [.055, .04, .032, .03, .028], 8, 18), ir, b); q = vec(P[-1])
    m.mesh(lathe([(0, .1), (.05, .09), (.17, .0), (.17, -.03), (0, -.02)], 14), ir, b, q); m.mesh(lathe([(.12, -.03), (.15, -.16), (.1, -.27), (0, -.28)], 14), c('extra', .2), b, q, glow=True); m.mesh(lathe([(0, -.26), (.11, -.27), (.06, -.32), (0, -.33)], 12), ir, b, q)
    for t in np.linspace(0, tau, 5)[:-1]: d = A(math.sin(t), 0, math.cos(t)); m.mesh(tube([q + d * .125 + A(0, -.03, 0), q + d * .158 + A(0, -.16, 0), q + d * .105 + A(0, -.28, 0)], .012, 5, 6), ir, b)
def x_bricks(u):
    """a little brick house of a shell, chimney and all"""
    c, m = u.c, u.m; a, b, r = u.bodyline; o = lerp(a, b, .5) + A(0, r * .28, 0); W = r * 1.5; rnd = u.rnd
    m.mesh(lathe([(W * .98, -.05), (W * .99, .1), (W * .9, W * .5), (W * .62, W * .86), (W * .25, W * 1.02), (0, W * 1.04)], 26), c('extra', 0, 'stone'), 'chest', o, None, A(1, 1, 1.18))
    H = W * 1.03; rows = 7
    for k in range(rows):
        f0 = (k + .5) / rows * math.pi / 2; y = math.sin(f0) * H; rr = math.cos(f0) * W; n = max(4, int(round(tau * rr / .235)))
        if k == rows - 1: n = 3
        for i in range(n):
            t = tau * (i + .5 * (k % 2)) / n; d = A(math.sin(t), 0, math.cos(t)); nn = norm(A(d[0] * math.cos(f0), math.sin(f0), d[2] * math.cos(f0))); q = o + A(d[0] * rr, y - .03, d[2] * rr * 1.18)
            R = np.stack([norm(np.cross(nn, norm(np.cross(A(d[2], 0, -d[0]), nn)))), nn, norm(np.cross(A(d[2], 0, -d[0]), nn))], 1); tx = norm(A(d[2], 0, -d[0])); up = np.cross(nn, tx); R = np.stack([tx, nn, np.cross(tx, nn)], 1)
            m.mesh(grid_sphere(3, 8.), c('accent', rnd.uniform(-.14, .12), 'stone'), 'chest', q + nn * .02, R, A(min(.105, tau * rr / n * .44), .04, H * math.pi / 2 / rows * .43))
    ch = o + A(W * .38, H * .78, -W * .35)
    for y in range(4):
        for i in range(4): t = pi / 2 * i + (y % 2) * .4; m.mesh(grid_sphere(2, 8.), c('accent', rnd.uniform(-.2, .0), 'stone'), 'chest', ch + A(math.sin(t) * .06, y * .075, math.cos(t) * .06), ry(t), A(.07, .034, .045))
    m.mesh(lathe([(.13, .3), (.14, .34), (.08, .35), (.07, .3)], 12), c('extra', -.1, 'stone'), 'chest', ch); bn = m.bone('orbit', ch, 'chest')
    for j in range(3): ball(u, ch + A(.03 * j, .45 + .15 * j, -.05 * j), .065 * (1 + .4 * j), c('#d8d4e0', .1 * j), bn, n=3)
    p, n = u.head_hit(0, 75); m.mesh(grid_sphere(3, 8.), c('accent', .05, 'stone'), 'head', p, frame(n, u.head_f), A(.13, .05, .09))
def x_pennies(u):
    """pennies on the forehead, in the hands, and all round it"""
    c, m = u.c, u.m; cu = c('#d98a4e', 0, 'metal'); hi = c('#ffd08a', 0, 'metal'); bn = m.bone('orbit', (0, .9, 0), 'move')
    def penny(p, r, R, b): m.mesh(lathe([(0, .035), (r * .74, .03), (r * .78, .05), (r, .045), (r, -.045), (0, -.045)], 20), lambda V: np.where(np.hypot(V[:, 0], V[:, 2]) > r * .77, hi, cu), b, p, R); m.mesh(pillow(star2(5, r * .42, .5), .02, r * .16), hi, b, vec(p) + R @ A(0, .04, 0), R @ rx(-pi / 2))
    p, n = u.head_hit(0, 44); penny(p + n * .02, .15, frame(n, UP), u.head_bone); G = max(.78, u.girth * 1.75)
    for i in range(7): t = tau * i / 7 + .4; penny(A(math.sin(t) * G, .5 + .22 * (i % 3), math.cos(t) * G), .11 + .03 * (i % 2), frame(norm(A(math.sin(t), .5 * math.sin(i * 2.), math.cos(t))), UP), bn)
def x_coat(u):
    """an overcoat that has stopped waiting for somebody: hollow collar, coat-stand hooks, buttons, too many hangers"""
    c, m = u.c, u.m; tw = c('#6d5f52', 0, 'cloth'); dk = c('#4c4139', 0, 'cloth'); br = c('extra', 0, 'metal'); wd = c('#7a5234', 0, 'wood'); hc = u.head_c; W, sh, hip = u.girth, u.sh, u.hip; r = u.hr
    g = m.clay('collar', .04, 1500)      # a tall turned-up collar, open at the front
    g.cyl(sh + A(0, -.02, -.02), hc + A(0, r[1] * .62, -.05), r[0] * 1.32, r[0] * 1.62, 'head', tw, .05, .05); g._add(f_cyl(sh + A(0, .03, .03), hc + A(0, r[1] * 1.5, .0), r[0] * 1.08, r[0] * 1.4, .02), 'head', dk, .03, cut=True); g._add(f_box(hc + A(0, -.02, r[2] * 1.5), (r[0] * .82, r[1] * 1.1, r[2] * .95), .06), 'head', dk, .05, cut=True)
    for s in (1, -1):
        m.mesh(pillow([(0, 0), (s * .22, .05), (s * .25, .32), (s * .06, .52), (-s * .02, .3)], .035, .08), dk, 'chest', sh + A(s * .03, -.5, u.o['d'] * 1.18), rx(-.12))
        for i in range(3): m.mesh(tube([hc + A(s * .05, r[1] * .7, -.12), hc + A(s * (.3 + .05 * i), r[1] * (1.15 + .42 * i), -.14), hc + A(s * (.62 - .1 * i), r[1] * (1.45 + .62 * i), -.05), hc + A(s * (.72 - .1 * i), r[1] * (1.85 + .66 * i), .02)], [.05, .042, .035, .022], 7, 12), wd, 'head'); ball(u, hc + A(s * (.72 - .1 * i), r[1] * (1.88 + .66 * i), .02), .05, br, 'head', n=3)
        h, d, b, hr = getattr(u, 'hand' + 'LR'[s < 0])   # coat hangers for claws
        for i in (-1, 0, 1): m.mesh(tube([h, h + d * .16 + A(i * .1, .02, .03), h + d * .3 + A(i * .16, -.04, .1), h + d * .26 + A(i * .15, -.13, .15)], [.026, .022, .016, .008], 6, 9), br, b)
    m.mesh(tube([hc + A(0, r[1] * .5, -.12), hc + A(0, r[1] * 2.9, -.14)], [.05, .035], 8, 6), wd, 'head'); ball(u, hc + A(0, r[1] * 3., -.14), .075, br, 'head', n=3)
    for i in range(4): p, n = m.hit(A(.07, lerp(sh[1] - .22, .32, i / 3), 2), A(0, 0, -1)); p is not None and m.mesh(lathe([(0, .03), (.036, .026), (.044, 0), (0, -.01)], 12), br, 'chest' if i < 2 else 'body', p, frame(n, UP))
    for s in (1, -1):
        p, n = m.hit(A(s * .2, hip[1] + .02, 2), A(0, 0, -1))
        if p is not None: m.mesh(pillow([(-.1, -.03), (.1, -.03), (.1, .05), (-.1, .05)], .02, .06), dk, 'body', p + n * .01, frame(UP, n))
def x_landlord(u):
    """bowler hat, monocle, moustache, a watch chain, and a front-door key as big as a door"""
    c, m = u.c, u.m; W = u.hr[0]; fe = c('#231f30', 0, 'cloth'); go = c('accent', 0, 'metal'); hc = u.head_c; p, n = u.head_hit(0, 88); b = m.bone('top', p, 'head'); T = p - UP * .07
    m.mesh(lathe([(0, .62 * W), (W * .3, .6 * W), (W * .52, .47 * W), (W * .6, .26 * W), (W * .6, .04), (W * .62, .0)], 24), fe, b, T); m.mesh(lathe([(W * .58, .02), (W * .8, .0), (W * .95, .05), (W * .97, .08), (W * .93, .085), (W * .78, .04), (W * .55, .06)], 26), fe, b, T); m.mesh(lathe([(W * .605, .05), (W * .635, .05), (W * .635, .16), (W * .61, .16)], 24), c('extra', 0, 'cloth'), b, T)
    q, nn = u.head_hit(-31, 7); M = frame(norm(nn + A(0, 0, .5)), UP); hoop(u, q + nn * .05, .15, .02, go, 'head', M, 26, 7); m.mesh(tube([q + A(-.13, -.02, .02), q + A(-.24, -.3, -.02), q + A(-.12, -.62, .1)], .011, 5, 12), go, 'head')
    for s in (1, -1):   # a proud moustache
        z = u.muz['c'] + A(0, 0, 0); pp, n2 = u.head_hit(s * 9, -10); m.mesh(tube([pp + A(-s * .06, 0, .03), pp + A(s * .1, -.04, .06), pp + A(s * .26, .02, .0), pp + A(s * .33, .12, -.05)], [.05, .06, .04, .012], 8, 12), c('#3b2f2a', 0, 'fur'), 'head')
    hp = u.hip; d = u.o['d']                                  # waistcoat, buttons, watch chain
    for i in range(4):
        pp, n2 = m.hit(A(0, lerp(u.sh[1] - .06, hp[1] + .02, i / 3), 3), A(0, 0, -1)); pp is not None and m.mesh(lathe([(0, .035), (.045, .03), (.052, 0), (0, -.01)], 12), go, 'chest', pp, frame(n2, UP))
    P = [m.hit(A(x, hp[1] + .22 - .12 * math.sin(pi * (x + .3) / .6), 3), A(0, 0, -1))[0] for x in np.linspace(-.3, .3, 9)]; m.mesh(tube([p_ + A(0, 0, .02) for p_ in P if p_ is not None], .016, 5, 24), go, 'chest')
    pp, n2 = m.hit(A(0, u.sh[1] + .03, 3), A(0, 0, -1)); [m.mesh(pillow([(0, 0), (s * .2, .1), (s * .2, -.1)], .05, .06), c('extra', 0, 'cloth'), 'chest', pp + A(0, .02, .03)) for s in (1, -1)]; ball(u, pp + A(0, .02, .04), .05, c('extra', -.2, 'cloth'), 'chest', n=3)
    h, dd, bn, hr = u.handR; up = norm(A(-.42, 1, .32)); R = frame(up, FWD); k = 1.05   # the key
    rod(u, h - up * .3 * k, h + up * 1.05 * k, .055 * k, go, bn)
    for y in (1.02, .84): brick(u, h + R @ A(-.15, y * k, 0), A(.13, .055, .05) * k, go, bn, R)
    brick(u, h + R @ A(-.24, .93 * k, 0), A(.035, .1, .045) * k, go, bn, R)
    for x, y in ((-.13, -.42), (.13, -.42), (0, -.6)): hoop(u, h + R @ (A(x, y, 0) * k), .125 * k, .04 * k, go, bn, R @ rx(pi / 2), 20, 7)
    hoop(u, h + up * .02, .085, .03, c('extra', 0, 'cloth'), bn, R, 16, 6)
    h, dd, bn, hr = u.handL; q = h + A(.06, -.2, .02)          # the ledger case
    brick(u, q - A(0, .2, 0), A(.1, .2, .27), c('#6b3a26', 0, 'wood'), bn); [brick(u, q - A(0, .2, 0) + A(0, 0, z), A(.106, .206, .025), go, bn) for z in (-.17, .17)]; m.mesh(tube([q + A(0, 0, -.08), q + A(0, .1, -.05), q + A(0, .1, .05), q + A(0, 0, .08)], .022, 6, 10), go, bn)
def x_lollipop(u):
    """Maude: a tortoise shell with a rucksack strap, a crossing guard's cap, reading glasses, a whistle, and the round sign on a pole"""
    c, m = u.c, u.m; W = u.hr[0]; hc = u.head_c; navy = c('#2c3350', 0, 'cloth'); go = c('#ffb71a', 0, 'metal'); org = c('accent', 0, 'cloth'); wh = c('#fff2d2', 0, 'gloss')
    ch = lerp(u.sh, u.hip, .5) + A(0, .04, -u.o['d'] * .85); R0 = rx(-pi / 2 + .12); H = .34; WW = .56   # the shell: a dome on her back, with plates
    m.mesh(lathe([(WW * .97, -.06), (WW, .02), (WW * .9, H * .55), (WW * .6, H * .88), (WW * .25, H * 1.0), (0, H * 1.02)], 28), c('#5a4326', 0, 'stone'), 'chest', ch, R0, A(1, 1, 1.12))
    m.mesh(lathe([(WW * .9, -.07), (WW * 1.07, -.05), (WW * 1.09, .02), (WW * .98, .07)], 28), c('#c9a35a', 0, 'bone'), 'chest', ch, R0, A(1, 1, 1.12))
    def plate(a, k, r):
        f = k; y = math.sin(f) * H * 1.04; rr = math.cos(f) * WW * .98; d = A(math.sin(a), 0, math.cos(a)); q = A(d[0] * rr, y, d[2] * rr * 1.12); n = norm(A(d[0] * math.cos(f) * .75, math.sin(f) + .15, d[2] * math.cos(f) * .75)); m.mesh(pillow([(math.cos(t) * r, math.sin(t) * r) for t in np.linspace(0, tau, 7)[:-1]], .035, r * .3), c('#a87b3c', .06 * math.sin(a * 5), 'bone'), 'chest', ch + R0 @ q, R0 @ frame(n, UP) @ rx(-pi / 2))
    plate(0, pi / 2, .17); [plate(tau * i / 6 + .5, .78, .145) for i in range(6)]; [plate(tau * i / 10, .2, .1) for i in range(10)]
    p, n = u.head_hit(0, 84); b = m.bone('top', p, 'head'); T = p - UP * .1; Rc = rx(-.1)   # the cap
    m.mesh(lathe([(0, .3), (W * .6, .31), (W * 1.05, .26), (W * 1.1, .2), (W * .9, .13), (W * .84, .0)], 26), navy, b, T, Rc); m.mesh(lathe([(W * .855, .02), (W * .9, .03), (W * .9, .1), (W * .86, .11)], 26), c('extra', 0, 'cloth'), b, T, Rc)
    m.mesh(pillow([(math.sin(t) * W * .8, math.cos(t) * W * .8) for t in np.linspace(-1.25, 1.25, 9)] + [(math.sin(t) * W * 1.05, math.cos(t) * W * 1.3 ) for t in np.linspace(.85, -.85, 9)], .025, .05), c('#141019', 0, 'gloss'), b, T + A(0, .0, .05), Rc @ rx(pi / 2 + .22) @ rz(pi) @ ry(pi)); m.mesh(lathe([(0, .04), (.06, .035), (.075, 0), (0, -.01)], 14), go, b, T + A(0, .16, W * 1.0), rx(pi / 2 - .1))
    for s in (1, -1): q, nn = u.head_hit(s * 26, 2); hoop(u, q + A(0, -.015, .07), .105, .016, go, 'head', frame(norm(nn + A(0, 0, 1.4)), UP), 24, 7)
    q, nn = u.head_hit(0, 5); m.mesh(tube([q + A(-.05, .0, .06), q + A(0, .025, .075), q + A(.05, .0, .06)], .014, 6, 8), go, 'head')
    for x in (-.17, .17):   # orange braces on the hi-vis vest, and a belt
        P = [m.hit(A(x, y, 3), A(0, 0, -1))[0] for y in np.linspace(u.sh[1] - .0, u.hip[1] + .02, 9)]; m.mesh(tube([p_ + A(0, 0, .008) for p_ in P if p_ is not None], .034, 7, 20), org, 'chest')
    P = [m.hit(A(math.sin(t) * 3, u.hip[1] + .1, math.cos(t) * 3), A(-math.sin(t), 0, -math.cos(t)))[0] for t in np.linspace(-1.45, 1.45, 15)]; m.mesh(tube([p_ for p_ in P if p_ is not None], .04, 7, 30), org, 'body')
    pp, n2 = m.hit(A(0, u.sh[1] - .1, 3), A(0, 0, -1)); m.mesh(lathe([(0, .06), (.055, .055), (.062, 0), (.055, -.055), (0, -.06)], 16), c('#ff2b84', 0, 'gloss'), 'chest', pp + A(0, -.1, .06), rz(pi / 2)); brick(u, pp + A(0, -.045, .1), A(.03, .022, .07), c('#ff2b84', 0, 'gloss'), 'chest')
    m.mesh(tube([pp + A(-.2, .16, -.02), pp + A(-.07, -.03, .03), pp + A(0, -.05, .05), pp + A(.07, -.03, .03), pp + A(.2, .16, -.02)], .012, 5, 14), wh, 'chest')
    h, dd, bn, hr = u.handR; up = norm(A(-.12, 1, .04)); R = frame(up, FWD); Y = 1.28   # the sign: STOP on one side, GO on the other
    base = h - up * (h[1] - .02)
    for i in range(9): a = base + up * ((h[1] + Y) * i / 9); rod(u, a, base + up * ((h[1] + Y) * (i + 1) / 9), .034, wh if i % 2 else org, bn)
    C = h + up * (Y + .1); RR = rx(pi / 2)
    m.mesh(lathe([(0, .03), (.27, .03), (.285, .0), (.27, -.03), (0, -.03)], 30), c('extra', 0, 'gloss'), bn, C, RR); m.mesh(lathe([(.27, .036), (.34, .036), (.355, 0), (.34, -.036), (.27, -.036)], 30), c('#0c080d', 0, 'gloss'), bn, C, RR)
    for z, col in ((1, '#ff2b84'), (-1, '#0c080d')):   # a hand that says stop / an arrow that says go
        if z > 0: ball(u, C + A(0, -.05, .045), A(.095, .1, .02), c(col, 0, 'gloss'), bn, n=3); [m.mesh(tube([C + A(x, -.02, .05), C + A(x * 1.35, .12 + .03 * (abs(x) < .05), .05)], .024, 6, 4), c(col, 0, 'gloss'), bn) for x in (-.075, -.025, .025, .075)]; m.mesh(tube([C + A(.06, -.08, .05), C + A(.15, .0, .05)], .024, 6, 4), c(col, 0, 'gloss'), bn)
        else: m.mesh(pillow([(-.17, .05), (.02, .05), (.02, .13), (.19, 0), (.02, -.13), (.02, -.05), (-.17, -.05)], .02, .04), c(col, 0, 'gloss'), bn, C - A(0, 0, .045))
def x_hob(u):
    """a paper hat, an apron with a pocket, a tea towel over the arm, and a spatula"""
    c, m = u.c, u.m; W = u.hr[0]; p, n = u.head_hit(0, 88); b = m.bone('top', p, 'head'); T = p - UP * .05; wh = c('extra', 0, 'cloth'); ac = c('accent', 0, 'cloth')
    m.mesh(pillow([(-.62 * W, 0), (-.7 * W, .34 * W), (0, .5 * W), (.7 * W, .34 * W), (.62 * W, 0)], .34 * W, .1), wh, b, T); m.mesh(pillow([(-.66 * W, 0), (-.68 * W, .14 * W), (.68 * W, .14 * W), (.66 * W, 0)], .38 * W, .1), ac, b, T)
    hp = u.hip; G = []
    for j, y in enumerate(np.linspace(u.sh[1] - .02, max(.12, hp[1] - .1), 7)):
        w = lerp(.15, .3, min(1, j / 3)); row = []
        for x in np.linspace(-w, w, 7): q, nn = m.hit(A(x, y, 3), A(0, 0, -1)); row.append((q if q is not None else A(x, y, u.o['d'] * .9)) + A(0, 0, .035))
        G.append(row)
    m.mesh(sheet(G, .035), wh, 'chest'); q = A(G[4][3]) + A(0, 0, .02); m.mesh(pillow([(-.12, -.07), (.12, -.07), (.13, .06), (-.13, .06)], .025, .05), ac, 'chest', q)
    h, dd, bn, hr = u.handR; up = norm(A(-.18, 1, .2)); rod(u, h - up * .12, h + up * .42, .024, c('#7a5234', 0, 'wood'), bn); m.mesh(pillow([(-.1, 0), (.1, 0), (.12, .24), (-.12, .24)], .02, .05), c('#c9d6e8', 0, 'metal'), bn, h + up * .4, frame(up, FWD) @ rx(0) if False else None)
EXTRA = {k[2:]: v for k, v in list(globals().items()) if k.startswith('x_')}
import floor1, floor2, floor3, late, guides, pets   # more creatures, one file a floor; late: the last days' bosses
for f_ in (floor1, floor2, floor3, late, guides, pets): MONSTERS.update(f_.MONSTERS); EXTRA.update(f_.EXTRA)

# ================================================================ building a monster (the order matters: body, markings, face, parts)
CLAY_FIRST = ('tail', 'tails', 'ruff')
def word(t):
    """'horns:ram*1.2@#c0a080' -> (horns, ram, 1.2, '#c0a080', None)"""
    m_ = re.match(r'^([\w]+)(?::([\w]+))?(?:\*([\d.]+))?(?:@([^@]+))?(?:@([^@]+))?$', t); assert m_, 'cannot read part: ' + t; return m_[1], m_[2], float(m_[3] or 1), m_[4], m_[5]
def do_part(u, t):
    n, kind, s, col, col2 = word(t)
    if n == 'hat': fn = getattr(special, 'hat_%s' % kind, None); return fn(u, s, col, col2) if fn else K.hat(u, kind, s, col)
    f = {'ears': lambda: K.ears(u, kind, s, inner=col or '#ffb0bc'), 'horns': lambda: K.horns(u, kind, s, col), 'wings': lambda: K.wings(u, kind, s, col, col2), 'tail': lambda: K.tail(u, kind, s, col, col2), 'scarf': lambda: K.scarf(u, col or 'extra'), 'collar': lambda: K.collar(u, kind or 'band', col or 'accent', col2), 'cape': lambda: K.cape(u, col or 'extra', col2 or 'accent', w=s), 'whiskers': lambda: K.whiskers(u, col or K.INK), 'dorsal': lambda: K.dorsal(u, col or 'accent', s, kind or 'spike'), 'claws': lambda: K.claws(u, col or '#f4eddc', s), 'beard': lambda: K.beard(u, kind or 'full', col or '#ffffff', s), 'ruff': lambda: K.ruff(u, col, s), 'glasses': lambda: K.glasses(u, kind or 'round', col), 'armour': lambda: K.armour(u, col or '#c4ccd8', col2 or 'accent')}.get(n)
    if f: return f()
    fn = getattr(special, 'p_' + n, None); assert fn, 'unknown part ' + t; return fn(u, kind, s, col, col2)
def build(id_, rec):
    rec = {'parts': [], 'marks': [], **rec}; look = {'size': 1, **rec['look']}; sp = {'id': id_, 'name': id_, 'look': look}; st = rec.get('stage', 1); u = plans.Uni(sp, rec, st); m = u.m
    def slot(name, default=None):
        w = (rec.get('wear') or {}).get(name)
        if not w: return default if default is not None else u.skin
        p = w.split(' '); return u.c(p[0], float(p[2]) if len(p) > 2 else 0, p[1] if len(p) > 1 else 'cloth', '#8a5a3a')
    u.slot = slot; allp = [word(p) for p in rec['parts']]; u.rec_has = lambda n, k=None: any(p[0] == n and (k is None or p[1] == k) for p in allp); u.eartip = rec.get('earTip')
    g = m.clay('body', rec.get('res', .04), rec.get('tris', 4200)); u.body = g; u.o = plans.PLANS[rec['plan']](u, g)
    for t in rec['parts']:
        if word(t)[0] in CLAY_FIRST: do_part(u, t)
    for t in rec['marks']: n, kind, s, col, col2 = word(t); g.paint(MK.MARKS[n](u, s), u.c(col or ('belly' if n in ('belly', 'bib', 'muzzle', 'mask', 'face') else 'accent'), 0, kind or u.mat), (u.skin,))
    e = dict(rec.get('eyes') or {}); sty = e.pop('style', 'cute')
    if sty != 'none': K.eyes(u, sty, **e)
    if rec.get('nose'): n_ = word(rec['nose']); K.nose(u, n_[0], n_[2], n_[3] or K.INK)
    if rec.get('mouth') and rec['mouth'] != 'none': mm = rec['mouth'].split('+'); K.mouth(u, mm[0], None, teeth=mm[1] if len(mm) > 1 else None)
    for t in rec['parts']:
        if word(t)[0] not in CLAY_FIRST: do_part(u, t)
    if rec.get('extra'): EXTRA[rec['extra']](u)
    m.build(); R = list(m.built.values()); V = np.concatenate([r['V'] for r in R]); solid = m.built['solid']['V']; H = solid[:, 1].max(); k = rec['size'] / H
    z = (np.percentile(solid[:, 2], 4) + np.percentile(solid[:, 2], 96)) / 2; off = A(0, 0, -z * .85)
    for r in R: r['V'] = (r['V'] + off) * k
    m.bones = {b: ((p + (off if b not in ('root', 'move') else 0)) * k, par) for b, (p, par) in m.bones.items()}; u.floats *= k
    P = m.built['solid']['V']; m.info = {'id': id_, 'height': round(float(P[:, 1].max()), 2), 'wide': round(float(np.percentile(np.hypot(P[:, 0], P[:, 2]), 98)), 2)}; return u, anim.clips(u)

# ================================================================ props: weapons, armour, dungeon furniture. y up, front +z
class P:
    """a plain thing to build on: P().m is the model, .c(colour, shade, feel) a colour"""
    def __init__(p): p.pal = Palette(); p.m = Model(p.pal); p.c = lambda src, sh=0., mat='skin', fb=None: p.pal(src, sh, mat, fb); p.m.bone('root', (0, 0, 0)); p.k = 1.
    def box(p, at, half, slot, bone='root', R=None, soft=9., n=3, **o): p.m.mesh(grid_sphere(n, soft), slot, bone, at, R, A(*half), **o); return p
    def rod(p, a, b, r, slot, bone='root', n=9): p.m.mesh(tube([a, lerp(vec(a), vec(b), .5), b], r, n, 5), slot, bone); return p
    def spin(p, prof, slot, at=(0, 0, 0), R=None, n=20, bone='root', **o): p.m.mesh(lathe(prof, n), slot, bone, at, R, **o); return p
    def ball(p, at, r, slot, bone='root', n=4, **o): p.m.mesh(grid_sphere(n), slot, bone, at, None, r if not np.isscalar(r) else (r, r, r), **o); return p
    def ring(p, at, r, th, slot, R=None, bone='root', n=26, **o): p.m.mesh(tube([(math.sin(t) * r, 0, math.cos(t) * r) for t in np.linspace(0, tau, 17)[:-1]], th, 7, n, closed=True), slot, bone, at, R, **o); return p

# ---- weapons: held at the origin, pointing up +y. 'metal' takes the tier's colour (content/loot-boxes.js)
def w_kerbstone_maul():
    p = P(); c = p.c; st = c('#b9b4c0', 0, 'stone'); ye = c('#ffc93a', 0, 'stone'); me = c('metal', 0, 'metal', '#c98a4e')
    p.rod((0, -.42, 0), (0, .95, 0), .045, c('#7a5234', 0, 'wood')); p.rod((0, -.2, 0), (0, .12, 0), .06, c('#3a3040', 0, 'cloth')); p.ball((0, -.45, 0), .07, me)
    p.box((0, 1.08, 0), (.5, .2, .2), st, soft=7., n=6); [p.box((x, 1.08, 0), (.075, .208, .208), ye, soft=9., n=4) for x in (-.36, .36)]; [p.box((x, 1.08, 0), (.045, .225, .225), me, soft=9., n=4) for x in (-.13, .13)]; p.box((0, 1.31, 0), (.16, .035, .1), me); return p
def w_railing_spear():
    p = P(); c = p.c; ir = c('#3b3f58', 0, 'metal'); me = c('metal', 0, 'metal', '#c98a4e'); p.rod((0, -.75, 0), (0, 1.15, 0), .036, ir)
    p.m.mesh(tube([(0, .1, 0), (0, .3, 0), (0, .5, 0)], [.05, .055, .05], 8, 6, None) if False else lathe([(.02, .2), (.06, .24), (.06, .3), (.02, .34)], 10), me, 'root')
    p.m.mesh(pillow([(0, .62), (.13, .3), (.085, .08), (0, 0), (-.085, .08), (-.13, .3)], .05, .07), me, 'root', (0, 1.12, 0)); [p.m.mesh(tube([(s * .02, 1.06, 0), (s * .2, 1.02, 0), (s * .27, 1.18, 0), (s * .19, 1.3, 0)], [.035, .032, .026, .012], 7, 12), me, 'root') for s in (1, -1)]
    p.spin([(0, .06), (.075, .04), (.085, 0), (.05, -.05), (0, -.06)], me, (0, 1.06, 0)); p.rod((0, -.12, 0), (0, .16, 0), .05, c('#a83246', 0, 'cloth')); p.ball((0, -.78, 0), .055, me); return p
def w_bin_lid_discus():
    p = P(); c = p.c; zi = c('#a9b4c4', 0, 'metal'); me = c('metal', 0, 'metal', '#c98a4e'); R = rx(pi / 2); o = (0, .14, .1)
    p.spin([(0, .1), (.16, .095), (.2, .06), (.36, .05), (.4, .015), (.52, .005), (.55, -.04), (.5, -.04), (0, 0)], zi, o, R, 30); p.ring(o, .55, .03, me, R, n=36); p.ring((0, .14, .155), .28, .016, me, R, n=30)
    for t in np.linspace(0, tau, 9)[:-1]: p.box((math.sin(t) * .455, .14 + math.cos(t) * .455, .115), (.035, .035, .03), me, R=rz(-t))
    p.m.mesh(tube([(-.1, .14, .2), (-.08, .14, .28), (.08, .14, .28), (.1, .14, .2)], .024, 7, 12), me, 'root'); return p
# ---- armour: placed on the hero's bones by js/view/hero.js
def a_cone_helm():
    p = P(); c = p.c; o = c('main', 0, 'gloss', '#ff7a2a'); w = c('#fff6ea', 0, 'gloss'); me = c('metal', 0, 'metal', '#c98a4e')
    p.spin([(.6, -.02), (.62, .02), (.44, .1), (.34, .45), (.3, .47), (.0, .47)], o, n=28); p.spin([(.35, .42), (.315, .56), (.27, .7), (0, .7)], w, n=28); p.spin([(.275, .69), (.2, .98), (.13, 1.12), (0, 1.13)], o, n=28); p.box((0, -.02, 0), (.66, .035, .66), o, soft=8., n=6); p.ring((0, .05, 0), .56, .03, me); return p
def a_duvet_cape():
    p = P(); c = p.c; a, b = c('main', 0, 'cloth', '#7a8fe0'), c('main', .28, 'cloth', '#7a8fe0')
    G = [[A((x - 3) * (.13 + .055 * y / 6) , .1 - y * .19 + 0, -.08 - .035 * y - .1 * math.cos((x - 3) * .42) + .035 * math.sin(x * 2.1 + y)) for x in range(7)] for y in range(7)]
    p.m.mesh(sheet(G, .1), lambda V: np.where((np.floor((V[:, 0] + 2) / .17) + np.floor((V[:, 1] + 3) / .19)) % 2 < 1, a, b), 'root'); p.m.mesh(tube([(-.36, .1, -.02), (0, .13, -.12), (.36, .1, -.02)], .075, 8, 12), b, 'root'); p.ball((.3, .08, .06), .055, c('metal', 0, 'metal', '#c98a4e')); p.ball((-.3, .08, .06), .055, c('metal', 0, 'metal', '#c98a4e')); return p
def a_stop_plate():
    p = P(); c = p.c; r = c('main', 0, 'gloss', '#d8323c'); w = c('#fff6ea', 0, 'gloss'); P8 = lambda k: [(math.cos(t) * k, math.sin(t) * k) for t in np.linspace(pi / 8, tau + pi / 8, 9)[:-1]]
    p.m.mesh(pillow(P8(.34), .05, .08, bend=lambda x, y: -.35 * x * x), w, 'root'); p.m.mesh(pillow(P8(.3), .062, .08, bend=lambda x, y: -.35 * x * x), r, 'root'); p.box((0, 0, .06), (.2, .038, .02), w); [p.ball((x, y, .02 - .35 * x * x), .035, c('metal', 0, 'metal', '#c98a4e'), n=3) for x in (-.22, .22) for y in (-.22, .22)]; return p
def a_oven_mitt():
    p = P(); c = p.c; a = c('main', 0, 'cloth', '#e0566a'); b = c('#fff0d8', 0, 'cloth'); p.m.mesh(grid_sphere(5, 2.6), a, 'root', (0, -.05, 0), None, A(.15, .17, .12)); p.m.mesh(grid_sphere(4, 2.4), a, 'root', (.13, .0, .04), rz(-.6), A(.06, .1, .06)); p.spin([(.12, .08), (.16, .09), (.165, .17), (.12, .17)], b, n=18); p.ring((0, .13, 0), .16, .014, c('metal', 0, 'metal', '#c98a4e')); return p

# ---- dungeon furniture
def stones(p, r0, y, n, half, rnd, col, bone='root', skip=lambda t: False):
    for i in range(n):
        t = tau * (i + .5) / n
        if skip(t): continue
        k = rnd.uniform(.9, 1.12); p.box((math.sin(t) * r0, y, math.cos(t) * r0), A(tau * r0 / n * .47, half[1] * k, half[2] * rnd.uniform(.9, 1.1)), p.c(col, rnd.uniform(-.12, .1), 'stone'), bone, ry(t), 7.)
import random
def d_entrance():
    """the hole that opens in your street: a ring of torn-up paving round steps going down, and the show's sign over it"""
    p = P(); c = p.c; rnd = random.Random(4); go = c('accent', 0, 'metal', '#ffb52e'); dk = c('#171022', 0, 'skin')
    stones(p, 2.05, .16, 15, (0, .24, .34), rnd, '#8f8aa3'); stones(p, 2.6, .06, 20, (0, .13, .22), rnd, '#6f6a86', skip=lambda t: rnd.random() < .35)
    p.spin([(0, .02), (1.86, .03), (1.9, .0)], dk, n=36)
    for i in range(6): p.box((0, .19 - .035 * i, 1.35 - .5 * i), (1.15 - .06 * i, .09, .25), c('#a59fbd', -.12 * i, 'stone'), soft=8.)
    for s in (1, -1):   # an arch with bulbs
        p.box((s * 1.72, 1.35, -.9), (.27, 1.4, .27), c('#5b5378', 0, 'stone'), soft=8., n=5); p.box((s * 1.72, .22, -.9), (.36, .22, .36), c('#7b7498', 0, 'stone'), soft=8.); p.box((s * 1.72, 2.78, -.9), (.35, .12, .35), go, soft=8.)
    arc = [(math.cos(t) * 1.72, 2.85 + math.sin(t) * 1.05, -.9) for t in np.linspace(0, pi, 9)]; p.m.mesh(tube(arc, .2, 9, 28), c('#4a2f6a', 0, 'metal'), 'root'); p.m.mesh(tube([(x * 1.0, y, -.68) for x, y, z in arc], .035, 6, 28), go, 'root')
    for t in np.linspace(.12, pi - .12, 11): p.ball((math.cos(t) * 1.72, 2.85 + math.sin(t) * 1.05, -.66), .075, c('bulb', 0, 'skin', '#ffe9a0'), glow=True, n=2)
    p.m.mesh(pillow([(-.62, 0), (-.3, .3), (0, .4), (.3, .3), (.62, 0), (.3, -.3), (0, -.4), (-.3, -.3)], .16, .14), c('#fff4e0', 0, 'gloss'), 'root', (0, 3.98, -.78)); p.ball((0, 3.98, -.6), (.24, .24, .09), c('accent2', 0, 'gloss', '#ff3d7f')); p.ball((0, 3.98, -.52), (.11, .11, .05), c('#1a1026', 0, 'gloss')); p.ball((.05, 4.04, -.475), (.035, .035, .02), c('#ffffff'), glow=True, n=2)
    return p
def d_stairwell():
    """the way down: a round stone well with a spiral of steps and a barred gate"""
    p = P(); c = p.c; rnd = random.Random(8); go = c('accent', 0, 'metal', '#ffb52e'); dk = c('#120c1c')
    stones(p, 1.75, .28, 13, (0, .3, .3), rnd, '#6f6890', skip=lambda t: abs((t + pi) % tau - pi) < .42); stones(p, 1.8, .72, 12, (0, .15, .36), rnd, '#8c85ab', skip=lambda t: abs((t + pi) % tau - pi) < .5)
    p.spin([(0, .03), (1.62, .04), (1.66, 0)], dk, n=32)
    for i in range(9): t = .0 + i * .52; p.box((math.sin(t) * 1.0, .3 - .045 * i, math.cos(t) * 1.0), (.3, .06, .62), c('#a79fc6', -.09 * i, 'stone'), R=ry(t + pi / 2) @ ry(pi / 2), soft=8.)
    for s in (1, -1): p.rod((s * 1.5, .6, .95), (s * 1.5, 2.5, .95), .11, c('#4c4668', 0, 'metal')); p.ball((s * 1.5, 2.62, .95), .17, go); p.ball((s * 1.5, 2.62, .95), .1, go)
    arc = [(math.cos(t) * 1.5, 2.45 + math.sin(t) * .7, .95) for t in np.linspace(0, pi, 7)]; p.m.mesh(tube(arc, .075, 8, 22), c('#4c4668', 0, 'metal'), 'root')
    b = p.m.bone('gate', (0, 0, .95), 'root')
    for x in np.linspace(-1.15, 1.15, 7): p.rod((x, .1, .95), (x, 2.3 + .55 * math.cos(x), .95), .05, c('#5d5680', 0, 'metal'), b); p.m.mesh(spike(.2, .08, 6), go, b, (x, 2.3 + .55 * math.cos(x), .95))
    for y in (.65, 1.7): p.rod((-1.35, y, .95), (1.35, y, .95), .055, go, b)
    p.box((0, 1.2, 1.02), (.27, .3, .1), go, b, soft=5.); p.ball((0, 1.24, 1.12), (.06, .06, .03), dk, b); p.box((0, 1.14, 1.12), (.026, .09, .03), dk, b); return p
def d_safe_room():
    """a cosy front door standing on its own, with a lamp, a mat and a snack machine"""
    p = P(); c = p.c; wa = c('#f0dcc0', 0, 'stone'); wd = c('#9a5f3a', 0, 'wood'); gr = c('accent', 0, 'gloss', '#35c9a8'); go = c('#ffca5a', 0, 'metal'); wn = c('bulb', 0, 'skin', '#ffe3a0')
    p.box((0, .1, .1), (1.9, .12, 1.3), c('#8c85ab', 0, 'stone'), soft=9., n=5); p.box((0, .24, .55), (1.1, .06, .55), c('#b7584a', 0, 'cloth'), soft=10.)
    p.box((0, 1.6, -.35), (1.55, 1.5, .5), wa, soft=12., n=6)
    p.m.mesh(pillow([(-1.95, 0), (-.25, 1.25), (0, 1.35), (.25, 1.25), (1.95, 0), (1.8, -.18), (0, .98), (-1.8, -.18)], .75, .2), c('#c2453f', 0, 'wood'), 'root', (0, 3.02, -.3)); p.m.mesh(pillow([(-1.45, 0), (0, 1.0), (1.45, 0)], .42, .2), wa, 'root', (0, 2.98, -.33))
    p.box((0, 1.35, .14), (.62, 1.15, .1), gr, soft=9., n=5); [p.box((x, y, .235), (.2, .3, .03), c('accent', -.16, 'gloss', '#35c9a8')) for x in (-.28, .28) for y in (.8,)]; p.m.mesh(pillow([(math.cos(t) * .42, math.sin(t) * .42) for t in np.linspace(0, pi, 12)], .03, .1), wn, 'root', (0, 1.75, .25), glow=True); p.ball((.44, 1.25, .29), .075, go)
    [p.box((s * .74, 1.38, .16), (.12, 1.22, .14), wd) for s in (1, -1)]; p.box((0, 2.62, .16), (.92, .13, .16), wd)
    p.m.mesh(pillow([(-.27, -.27), (.27, -.27), (.27, .27), (-.27, .27)], .03, .1), wn, 'root', (-1.12, 1.75, .17), glow=True); p.box((-1.12, 1.75, .19), (.03, .3, .03), wd); p.box((-1.12, 1.75, .19), (.3, .03, .03), wd)
    p.box((1.15, 1.0, .35), (.36, .85, .32), c('#ff3d7f', 0, 'gloss'), soft=10., n=5); p.box((1.08, 1.22, .66), (.22, .46, .03), c('#bff4ff'), glow=True); [p.ball((1.08 + x, y, .7), (.055, .075, .04), c(k, 0, 'gloss')) for (x, y, k) in ((-.12, 1.45, '#ffb52e'), (0, 1.45, '#7a5cff'), (.12, 1.45, '#35e0c2'), (-.12, 1.2, '#ff6a4a'), (0, 1.2, '#ffd24a'), (.12, 1.2, '#4aa8ff'), (-.12, .95, '#7ae05a'), (0, .95, '#ff8ac0'))]; p.box((1.4, 1.35, .68), (.05, .14, .03), c('#2a1c3a', 0, 'gloss'))
    p.m.mesh(tube([(-.74, 2.55, .2), (-.8, 2.75, .5), (-.8, 2.6, .72)], .03, 6, 9), go, 'root'); p.ball((-.8, 2.45, .72), (.13, .17, .13), wn, glow=True); p.spin([(0, .12), (.09, .1), (.16, 0), (0, 0)], go, (-.8, 2.56, .72), n=12); return p
# ---- the slim versions, for narrow streets: flat backs, made to stand flush against a wall (content/map-things.js)
def d_safe_door():
    """a Safe Room's front door on its own: lamp, little roof, doormat"""
    p = P(); c = p.c; wa = c('#f0dcc0', 0, 'stone'); wd = c('#9a5f3a', 0, 'wood'); gr = c('accent', 0, 'gloss', '#35c9a8'); go = c('#ffca5a', 0, 'metal'); wn = c('bulb', 0, 'skin', '#ffe3a0')
    p.box((0, .07, .22), (.92, .09, .46), c('#8c85ab', 0, 'stone'), soft=9., n=5); p.box((0, .18, .36), (.62, .04, .24), c('#b7584a', 0, 'cloth'), soft=10.)
    p.box((0, 1.5, -.1), (.92, 1.45, .13), wa, soft=12., n=6); p.box((0, 1.33, .05), (.6, 1.2, .08), gr, soft=9., n=5); [p.box((x, .75, .135), (.2, .3, .03), c('accent', -.16, 'gloss', '#35c9a8')) for x in (-.27, .27)]
    p.m.mesh(pillow([(math.cos(t) * .4, math.sin(t) * .4) for t in np.linspace(0, pi, 12)], .03, .1), wn, 'root', (0, 1.75, .14), glow=True); p.ball((.42, 1.25, .18), .075, go)
    [p.box((s * .72, 1.33, .06), (.11, 1.24, .12), wd) for s in (1, -1)]; p.box((0, 2.6, .06), (.86, .12, .14), wd)
    p.m.mesh(pillow([(-1.05, 0), (0, .72), (1.05, 0), (.95, -.16), (0, .46), (-.95, -.16)], .4, .16), c('#c2453f', 0, 'wood'), 'root', (0, 2.92, .1)); p.m.mesh(pillow([(-.8, 0), (0, .52), (.8, 0)], .16, .12), wa, 'root', (0, 2.88, -.06)); p.ball((0, 3.08, .12), .1, wn, glow=True)
    p.m.mesh(tube([(-.86, 2.3, .1), (-.92, 2.45, .32), (-.92, 2.32, .46)], .028, 6, 9), go, 'root'); p.ball((-.92, 2.17, .46), (.12, .16, .12), wn, glow=True); p.spin([(0, .12), (.09, .1), (.15, 0), (0, 0)], go, (-.92, 2.27, .46), n=12); return p
def d_stair_arch():
    """the way down as a barred archway"""
    p = P(); c = p.c; rnd = random.Random(8); go = c('accent', 0, 'metal', '#ffb52e'); dk = c('#120c1c'); ir = c('#5d5680', 0, 'metal')
    for s in (1, -1):
        for i in range(4): p.box((s * .92, .3 + .56 * i, -.02), A(.22, .27, .26) * rnd.uniform(.94, 1.06), c('#6f6890', rnd.uniform(-.1, .12), 'stone'), soft=7.)
    for t in np.linspace(0, pi, 8): p.box((math.cos(t) * .92, 2.42 + math.sin(t) * .8, -.02), (.21, .2, .26), c('#8c85ab', rnd.uniform(-.1, .1), 'stone'), R=rz(t), soft=7.)
    p.m.mesh(pillow([(-.8, 0), (.8, 0), (.8, 2.42)] + [(math.cos(t) * .8, 2.42 + math.sin(t) * .7) for t in np.linspace(.2, pi - .2, 9)] + [(-.8, 2.42)], .03, .14), dk, 'root', (0, .02, -.2)); [p.box((0, .2 - .06 * i, .42 - .24 * i), (.85 - .04 * i, .07, .15), c('#a79fc6', -.09 * i, 'stone'), soft=8.) for i in range(3)]
    p.ball((0, 3.32, .16), .16, go); p.ball((0, 3.32, .28), .08, c('bulb', 0, 'skin', '#ffe7a0'), glow=True)
    b = p.m.bone('gate', (0, 0, .14), 'root')
    for x in np.linspace(-.6, .6, 5): p.rod((x, .3, .14), (x, 2.4 + .5 * math.cos(x * 1.5), .14), .045, ir, b); p.m.mesh(spike(.16, .07, 6), go, b, (x, 2.4 + .5 * math.cos(x * 1.5), .14))
    for y in (.75, 1.75): p.rod((-.74, y, .14), (.74, y, .14), .05, go, b)
    p.box((0, 1.25, .22), (.22, .25, .09), go, b, soft=5.); p.ball((0, 1.29, .32), (.05, .05, .03), dk, b); p.box((0, 1.2, .32), (.022, .08, .03), dk, b); return p
def d_entrance_arch():
    """the dungeon's way in for narrow streets: a lit archway, steps going down, the show's eye over it"""
    p = P(); c = p.c; rnd = random.Random(4); go = c('accent', 0, 'metal', '#ffb52e'); dk = c('#171022', 0, 'skin'); bu = c('bulb', 0, 'skin', '#ffe9a0')
    [p.box((x, .06, z), A(.24, .09, .2) * rnd.uniform(.85, 1.1), c('#8f8aa3', rnd.uniform(-.15, .1), 'stone'), R=ry(rnd.uniform(-.3, .3)), soft=7.) for x, z in ((-1.0, .5), (-.55, .66), (0, .7), (.55, .66), (1.0, .5))]
    p.m.mesh(pillow([(-.86, 0), (.86, 0), (.86, 2.3)] + [(math.cos(t) * .86, 2.3 + math.sin(t) * .8) for t in np.linspace(.2, pi - .2, 9)] + [(-.86, 2.3)], .03, .14), dk, 'root', (0, .02, -.18)); [p.box((0, .22 - .07 * i, .4 - .2 * i), (.82 - .04 * i, .07, .14), c('#a59fbd', -.12 * i, 'stone'), soft=8.) for i in range(3)]
    for s in (1, -1): p.box((s * .98, 1.2, 0), (.2, 1.22, .22), c('#5b5378', 0, 'stone'), soft=8., n=5); p.box((s * .98, .2, 0), (.27, .2, .28), c('#7b7498', 0, 'stone'), soft=8.); p.box((s * .98, 2.42, 0), (.26, .1, .28), go, soft=8.)
    arc = [(math.cos(t) * .98, 2.5 + math.sin(t) * .82, 0) for t in np.linspace(0, pi, 9)]; p.m.mesh(tube(arc, .17, 9, 28), c('#4a2f6a', 0, 'metal'), 'root')
    for t in np.linspace(.15, pi - .15, 8): p.ball((math.cos(t) * .98, 2.5 + math.sin(t) * .82, .18), .07, bu, glow=True, n=2)
    p.m.mesh(pillow([(-.5, 0), (-.24, .24), (0, .32), (.24, .24), (.5, 0), (.24, -.24), (0, -.32), (-.24, -.24)], .13, .12), c('#fff4e0', 0, 'gloss'), 'root', (0, 3.42, .1)); p.ball((0, 3.42, .25), (.19, .19, .08), c('accent2', 0, 'gloss', '#ff3d7f')); p.ball((0, 3.42, .32), (.09, .09, .05), c('#1a1026', 0, 'gloss')); p.ball((.04, 3.47, .36), (.03, .03, .02), c('#ffffff'), glow=True, n=2); return p
def d_loot_box():
    """painted by tier (content/loot-boxes.js): body, trim, glow"""
    p = P(); c = p.c; bo = c('body', 0, 'wood', '#7a4a2e'); bd = c('body', -.2, 'wood', '#7a4a2e'); tr = c('trim', 0, 'metal', '#d08a4a'); gl = c('glow', 0, 'skin', '#ffb070'); lid = p.m.bone('lid', (0, .78, -.5), 'root')
    p.box((0, .42, 0), (.78, .4, .55), bo, soft=9., n=6); [p.box((x, .42, 0), (.09, .425, .575), tr, soft=10., n=4) for x in (-.62, .62)]; p.box((0, .06, 0), (.82, .07, .6), tr, soft=9., n=4); p.box((0, .74, 0), (.82, .06, .59), tr, soft=9., n=4); p.box((0, .8, 0), (.7, .03, .47), gl, glow=True)
    p.m.mesh(tube([(-.74, .82, 0), (0, .82, 0), (.74, .82, 0)], .55, 20, 7, .62, up=UP), bd, lid); [p.m.mesh(tube([(x - .08, .82, 0), (x + .08, .82, 0)], .585, 20, 3, .64, up=UP), tr, lid) for x in (-.62, .62)]; p.m.mesh(tube([(-.09, .82, 0), (.09, .82, 0)], .585, 20, 3, .64, up=UP), tr, lid)
    p.m.mesh(pillow([(-.42, 0), (-.2, .21), (0, .27), (.2, .21), (.42, 0), (.2, -.21), (0, -.27), (-.2, -.21)], .1, .1), c('#fff4e0', 0, 'gloss'), lid, (0, .82, .56)); p.ball((0, .82, .66), (.17, .17, .06), gl, lid, glow=True); p.ball((0, .82, .71), (.08, .08, .04), c('#1a1026', 0, 'gloss'), lid)
    [p.ball((sx * .72, .1 + .62 * k, sz * .52), .07, tr, n=2) for sx in (1, -1) for sz in (1, -1) for k in (0, 1)]; return p
def d_torch():
    p = P(); c = p.c; p.m.mesh(tube([(0, .0, 0), (0, .3, .1), (0, .62, .16)], [.05, .07], 7, 6), c('#5a3a2a', 0, 'wood'), 'root'); p.spin([(.1, -.06), (.15, .06), (.1, .08), (0, .04)], c('#5d5680', 0, 'metal'), (0, .66, .17), n=10); return p
# ---- safe room furniture (content/safe-rooms.js). Front is +z, the floor is y = 0. main, accent and accent2 are painted by the room
def feet(p, w, d, h, r, col): [p.rod((x, 0, z), (x, h, z), r, col) for x in (-w, w) for z in (-d, d)]
def f_counter():
    """a chip shop counter: tiles in front, steel on top, a hot cabinet with a light in it"""
    p = P(); c = p.c; st = c('#c9d2de', 0, 'metal'); ma = c('main', 0, 'gloss', '#23a5b8'); wh = c('#fff2d2', 0, 'gloss')
    p.box((0, .62, 0), (2.3, .62, .5), c('#2a2036', 0, 'gloss'), soft=12., n=6)
    for i in range(9):
        for j in range(3): p.box((-2.0 + .5 * i, .24 + .34 * j, .5), (.22, .15, .05), ma if (i + j) % 2 else wh, soft=8.)
    p.box((0, 1.27, .02), (2.42, .07, .62), st, soft=12., n=5); p.box((0, .06, .5), (2.34, .07, .06), c('#0c080d', 0, 'gloss'))
    p.box((-1.1, 1.72, -.08), (1.02, .38, .34), c('bulb', 0, 'skin', '#ffe7a0'), soft=10., n=5, glow=True); p.box((-1.1, 2.14, -.06), (1.1, .07, .42), st, soft=9., n=4); [p.box((x, 1.72, .27), (.04, .4, .04), st) for x in (-2.1, -.1)]
    for i in range(5): p.ball((-1.8 + .35 * i, 1.48, .1), (.15, .09, .2), c('#d8933a', 0, 'fur') if i % 2 else c('#eab04a', 0, 'skin'))
    p.box((1.35, 1.58, -.12), (.4, .26, .28), c('accent', 0, 'gloss', '#ff2b84'), soft=9., n=5); p.box((1.35, 1.9, -.2), (.3, .09, .08), c('#bff4ff'), glow=True); [p.ball((1.15 + .14 * i, 1.6 - .1 * j, .17), .04, wh, n=2) for i in range(4) for j in range(2)]
    for x, k in ((.35, '#fff2d2'), (.6, '#d8433c')): p.spin([(0, .36), (.05, .34), (.07, .24), (.09, .0), (0, 0)], c(k, 0, 'gloss'), (x, 1.33, .25), n=14)
    return p
def f_kiosk():
    """a ticket booth with a striped awning"""
    p = P(); c = p.c; wd = c('main', 0, 'wood', '#3a5aa8'); wh = c('#fff2d2', 0, 'cloth'); ac = c('accent', 0, 'cloth', '#ffb71a'); dk = c('#0c080d', 0, 'gloss')
    p.box((0, .6, 0), (1.55, .6, .55), wd, soft=11., n=6); [p.box((x, .6, .55), (.36, .42, .04), c('main', .16, 'wood', '#3a5aa8'), soft=9.) for x in (-.95, 0, .95)]; p.box((0, 1.25, .08), (1.68, .07, .68), c('#a87042', 0, 'wood'), soft=11., n=5)
    [p.rod((x, 1.2, -.35), (x, 2.9, -.35), .06, dk) for x in (-1.45, 1.45)]; p.box((0, 2.05, -.42), (1.45, .8, .05), c('#2a1c3a', 0, 'wood')); [p.box((-.95 + .63 * (i % 4), 2.45 - .42 * (i // 4), -.34), (.24, .13, .03), c(k, 0, 'cloth')) for i, k in enumerate(('#ff2b84', '#fff2d2', '#23e5e8', '#ffb71a', '#ecff2e', '#fff2d2', '#ff6d1f', '#a464ff'))]
    for i in range(8):
        x = -1.4 + .4 * i; p.m.mesh(tube([(x, 3.0, -.5), (x, 2.95, .1), (x, 2.68, .72)], .2, 6, 8, .22), ac if i % 2 else wh, 'root'); p.ball((x, 2.62, .78), (.2, .12, .06), ac if i % 2 else wh, n=3)
    p.spin([(0, .14), (.12, .1), (.15, 0), (0, 0)], c('#ffc81f', 0, 'metal'), (1.1, 1.32, .35), n=16); p.ball((1.1, 1.49, .35), .035, dk, n=2); return p
def f_booth():
    """two padded benches and a table between them, seen from the side"""
    p = P(); c = p.c; pa = c('accent', 0, 'gloss', '#ff2b84'); dk = c('#2a2036', 0, 'gloss'); wh = c('#fff2d2', 0, 'gloss')
    for s in (1, -1):
        p.box((s * 1.35, .3, 0), (.42, .3, .85), dk, soft=9., n=4); p.box((s * 1.3, .66, 0), (.46, .13, .88), pa, soft=5., n=5); [p.box((s * 1.74, 1.18, z), (.14, .62, .28), pa, soft=5., n=4) for z in (-.57, 0, .57)]; p.box((s * 1.8, 1.8, 0), (.17, .06, .9), wh, soft=8.)
    p.rod((0, 0, 0), (0, 1.0, 0), .09, c('#c9d2de', 0, 'metal')); p.spin([(0, .07), (.36, .05), (.4, 0), (0, 0)], dk); p.box((0, 1.05, 0), (.68, .06, .78), wh, soft=8., n=5); p.box((0, 1.04, 0), (.72, .035, .82), c('#c9d2de', 0, 'metal'), soft=8., n=5)
    p.spin([(0, .2), (.09, .2), (.1, .0), (0, 0)], c('#d8433c', 0, 'gloss'), (-.2, 1.1, -.4), n=14); p.spin([(.16, .1), (.13, .02), (0, .0)], c('main', 0, 'gloss', '#23a5b8'), (.22, 1.11, .2), n=16); p.ball((.22, 1.18, .2), (.12, .06, .12), c('#eab04a', 0, 'fur')); return p
def f_jukebox():
    p = P(); c = p.c; ma = c('main', 0, 'gloss', '#7a3ad8'); go = c('#ffc81f', 0, 'metal'); gl = c('accent', 0, 'skin', '#ff2b84')
    p.box((0, .85, 0), (.72, .85, .42), ma, soft=9., n=6); p.m.mesh(pillow([(math.cos(t) * .72, math.sin(t) * .62) for t in np.linspace(0, pi, 14)], .42, .1), ma, 'root', (0, 1.66, 0))
    p.m.mesh(tube([(-.62, .2, .42), (-.62, 1.65, .42), (-.44, 2.05, .42), (0, 2.2, .42), (.44, 2.05, .42), (.62, 1.65, .42), (.62, .2, .42)], .07, 8, 40), gl, 'root', glow=True); p.m.mesh(tube([(-.46, .3, .44), (-.46, 1.55, .44), (0, 1.95, .44), (.46, 1.55, .44), (.46, .3, .44)], .04, 7, 34), c('accent2', 0, 'skin', '#ecff2e'), 'root', glow=True)
    p.box((0, 1.4, .43), (.36, .24, .03), c('#fff2d2'), glow=True); [p.box((-.2 + .2 * i, .75, .44), (.05, .3, .03), go) for i in range(3)]; [p.ball((-.28 + .14 * i, 1.08, .46), .04, go, n=2) for i in range(5)]; p.box((0, .07, .02), (.78, .08, .47), go, soft=9.); return p
def f_washer():
    """a front loader; the porthole glows and something is going round in it"""
    p = P(); c = p.c; ma = c('main', 0, 'gloss', '#fff2d2'); st = c('#c9d2de', 0, 'metal'); R = rx(pi / 2)
    p.box((0, .82, 0), (.68, .8, .6), ma, soft=12., n=6); p.box((0, 1.47, .58), (.62, .12, .05), c('accent', 0, 'gloss', '#23e5e8'), soft=9., n=4); p.ball((.42, 1.47, .64), .07, st, n=3); p.box((-.3, 1.47, .63), (.2, .05, .02), c('#ecff2e'), glow=True)
    p.spin([(0, .02), (.36, .02), (.36, 0), (0, 0)], c('bulb', 0, 'skin', '#8fe8ff'), (0, .82, .6), R, 26, glow=True); p.ring((0, .82, .63), .4, .07, st, R); [p.ball((math.cos(a) * .18, .82 + math.sin(a) * .18, .63), (.13, .1, .04), c(k, 0, 'cloth')) for a, k in ((.4, '#ff2b84'), (2.4, '#ffb71a'), (4.3, '#7a5cff'))]
    p.box((0, .05, 0), (.62, .06, .54), c('#0c080d', 0, 'gloss')); return p
def f_basket():
    p = P(); c = p.c; w = c('main', 0, 'gloss', '#ff6d1f'); p.spin([(0, .04), (.42, .04), (.52, .5), (.57, .52), (.55, .46), (.46, 0), (0, 0)], w, n=24); [p.ball((x, .52, z), (.24, .15, .2), c(k, 0, 'cloth')) for x, z, k in ((-.18, .05, '#23e5e8'), (.18, .1, '#fff2d2'), (0, -.18, '#ff2b84'), (.05, .22, '#a464ff'))]; return p
def f_seats():
    """a row of waiting room chairs on one beam"""
    p = P(); c = p.c; st = c('#8f98a8', 0, 'metal'); p.box((0, .42, -.05), (1.9, .05, .07), st, soft=9.); [p.rod((x, .42, -.05), (x, .05, -.05), .05, st) or p.box((x, .04, -.02), (.06, .04, .4), st) for x in (-1.5, 1.5)]
    for i in range(4):
        x = -1.41 + .94 * i; k = c('accent' if i % 2 else 'main', 0, 'gloss', '#ff6d1f'); G = [[A(x + (a - 3) * .125 * (1 - .06 * b), .56 + (.02 * (a - 3) ** 2) + (0 if b < 4 else (b - 3.4) * .24), .42 - .19 * min(b, 4) - .05 * max(0, b - 4)) for a in range(7)] for b in range(8)]; p.m.mesh(sheet(G, .07), k, 'root')
    return p
def f_cot():
    p = P(); c = p.c; st = c('#8f98a8', 0, 'metal'); [p.rod((x, .42, -1.15), (x, .42, 1.15), .05, st) for x in (-.55, .55)]; [p.m.mesh(tube([(-.55, 0, z), (-.55, .75, z), (0, .86, z), (.55, .75, z), (.55, 0, z)], .05, 8, 24), st, 'root') for z in (-1.15, 1.15)]
    p.box((0, .52, 0), (.54, .12, 1.12), c('#fff2d2', 0, 'cloth'), soft=7., n=5); p.box((0, .6, .3), (.58, .1, .8), c('main', 0, 'cloth', '#7a8f4a'), soft=6., n=5); p.box((0, .7, -.42), (.58, .05, .14), c('main', .25, 'cloth', '#7a8f4a'), soft=6.); p.box((0, .73, -.82), (.38, .12, .24), c('#fff2d2', 0, 'cloth'), soft=4., n=5); return p
def f_shelf():
    """tins, jars and one mystery box"""
    p = P(); c = p.c; wd = c('#8a5a34', 0, 'wood'); rnd = random.Random(3); [p.box((x, 1.2, 0), (.06, 1.2, .3), wd) for x in (-1.1, 1.1)]; [p.box((0, y, 0), (1.12, .05, .32), wd, soft=9., n=4) for y in (.12, .85, 1.6, 2.35)]
    for y in (.17, .9, 1.65):
        x = -.92
        while x < .95:
            r = rnd.uniform(.1, .15); h = rnd.uniform(.26, .5); k = rnd.choice(('main', 'accent', 'accent2')); p.spin([(0, h), (r, h), (r, h * .97), (r, .02), (r, 0), (0, 0)], c('#c9d2de', 0, 'metal'), (x, y, .02), n=16); p.spin([(r * 1.02, h * .78), (r * 1.03, h * .2)], c(k, 0, 'gloss', '#ff6d1f'), (x, y, .02), n=16); x += r * 2 + rnd.uniform(.03, .12)
    p.box((.4, 2.6, 0), (.36, .22, .26), c('#c9a35a', 0, 'cloth'), soft=8.); return p
def f_stove():
    """an oil drum with a fire in it and a pot on top"""
    p = P(); c = p.c; p.spin([(0, 1.0), (.42, 1.0), (.46, .95), (.44, .7), (.47, .66), (.44, .62), (.44, .36), (.47, .32), (.44, .28), (.45, 0), (0, 0)], c('main', 0, 'metal', '#d8433c'), n=26); [p.box((math.sin(t) * .43, .48, math.cos(t) * .43), (.09, .07, .04), c('bulb', 0, 'skin', '#ffb040'), R=ry(t), glow=True) for t in (-.55, 0, .55)]
    p.spin([(0, .06), (.3, .06), (.33, .34), (.36, .36), (.33, .05), (.3, 0), (0, 0)], c('#4a4460', 0, 'metal'), (0, 1.0, 0), n=22); p.ball((0, 1.3, 0), (.3, .07, .3), c('#d8733a', 0, 'gloss')); p.rod((.1, 1.3, 0), (.42, 1.75, .1), .03, c('#7a5234', 0, 'wood')); return p
def f_screens():
    """three televisions on a pole; js/view/room.js draws what is on them"""
    p = P(); c = p.c; dk = c('#1f1828', 0, 'gloss'); p.rod((0, 0, -.1), (0, 2.6, -.1), .09, c('#8f98a8', 0, 'metal')); p.spin([(0, .1), (.5, .07), (.55, 0), (0, 0)], c('#8f98a8', 0, 'metal'), (0, 0, -.1), n=24)
    for x, y, a, k in ((0, 2.75, 0, 1.12), (-1.0, 1.75, .3, .92), (1.0, 1.75, -.3, .92)): R = ry(a); p.box((x, y, 0), A(.62, .46, .34) * k, c('main', 0, 'gloss', '#8a5a34'), R=R, soft=7., n=5); p.box(A(x, y, 0) + R @ A(0, 0, .32 * k), A(.54, .38, .05) * k, dk, R=R, soft=7., n=4)
    [p.rod((0, 1.6, -.1), (x, 1.6, -.1), .05, c('#8f98a8', 0, 'metal')) for x in (-1, 1)]; [p.rod((0, 3.2, 0), (x, 3.75, -.1), .02, c('#c9d2de', 0, 'metal')) for x in (-.35, .35)]; return p
def f_box_bench():
    """where Loot Boxes get opened: a scarred workbench, a target painted on it, a lamp and a crowbar"""
    p = P(); c = p.c; wd = c('#8a5a34', 0, 'wood'); ye = c('accent', 0, 'gloss', '#ffb71a'); dk = c('#0c080d', 0, 'gloss')
    feet(p, .95, .5, .9, .09, wd); p.box((0, .95, 0), (1.2, .1, .72), c('#a87042', 0, 'wood'), soft=11., n=6); p.box((0, .3, 0), (1.0, .05, .5), wd)
    for r, k in ((.52, ye), (.4, dk), (.28, ye), (.15, c('accent2', 0, 'gloss', '#ff2b84'))): p.spin([(0, .012), (r, .012), (r, 0), (0, 0)], k, (0, 1.05 + (.52 - r) * .05, .05), n=30)
    p.m.mesh(tube([(-.95, 1.0, -.55), (-1.0, 1.9, -.6), (-.6, 2.35, -.45), (-.25, 2.2, -.2)], .04, 7, 18), c('#c9d2de', 0, 'metal'), 'root'); p.spin([(0, .22), (.08, .2), (.26, 0), (.22, 0), (0, .1)], ye, (-.22, 2.02, -.15), n=20); p.ball((-.22, 2.02, -.15), .1, c('bulb', 0, 'skin', '#ffe7a0'), glow=True)
    p.m.mesh(tube([(.55, 1.1, .4), (.95, 1.1, -.2), (1.0, 1.12, -.34), (.9, 1.2, -.42)], .04, 7, 16), c('#d8433c', 0, 'metal'), 'root')
    for i in range(6): p.box((-.95 + .38 * i, .95, .73), (.1, .09, .02), dk if i % 2 else ye, R=rz(-.5)); 
    return p
def f_lockers():
    p = P(); c = p.c
    for i in range(3): x = -.72 + .72 * i; k = 'main' if i != 1 else 'accent'; p.box((x, 1.15, 0), (.35, 1.12, .34), c(k, 0, 'metal', '#23a5b8'), soft=12., n=5); p.box((x, 1.15, .34), (.29, 1.02, .03), c(k, .1, 'metal', '#23a5b8'), soft=12., n=4); [p.box((x, 1.85 - .09 * j, .38), (.16, .018, .01), c('#0c080d')) for j in range(3)]; p.ball((x + .2, 1.1, .4), .045, c('#ffc81f', 0, 'metal'), n=2)
    p.box((0, .05, 0), (1.1, .06, .36), c('#0c080d', 0, 'gloss')); p.box((.74, 2.4, 0), (.24, .14, .2), c('#fff2d2', 0, 'cloth'), soft=4.); return p
def f_board():
    p = P(); c = p.c; wd = c('#8a5a34', 0, 'wood'); [p.rod((x, 0, 0), (x, 2.4, 0), .06, wd) for x in (-.95, .95)]; p.box((0, 1.6, 0), (1.05, .75, .06), wd, soft=11., n=5); p.box((0, 1.6, .05), (.95, .65, .03), c('#d8a86a', 0, 'cloth'), soft=11., n=5)
    for x, y, a, k, w, h in ((-.55, 1.85, .08, '#fff2d2', .2, .25), (-.05, 1.8, -.06, '#ff2b84', .18, .22), (.5, 1.9, .05, '#ecff2e', .24, .16), (-.5, 1.3, -.05, '#23e5e8', .22, .16), (.05, 1.3, .1, '#fff2d2', .2, .2), (.55, 1.4, -.08, '#ffb71a', .2, .24)): p.box((x, y, .1), (w, h, .012), c(k, 0, 'cloth'), R=rz(a)); p.ball((x, y + h * .8, .13), .035, c('#d8433c', 0, 'gloss'), n=2)
    return p
def f_exit():
    """the way back out, with a lit sign"""
    p = P(); c = p.c; fr = c('#4a3560', 0, 'wood'); do = c('main', 0, 'gloss', '#d8433c'); [p.box((x, 1.45, 0), (.14, 1.5, .2), fr, soft=9., n=4) for x in (-.85, .85)]; p.box((0, 3.0, 0), (1.0, .14, .24), fr, soft=9., n=4); p.box((0, 1.42, -.04), (.72, 1.42, .09), do, soft=12., n=5)
    p.m.mesh(pillow([(math.cos(t) * .34, math.sin(t) * .34) for t in np.linspace(0, tau, 21)[:-1]], .05, .06), c('bulb', 0, 'skin', '#ffe7a0'), 'root', (0, 2.05, .05), glow=True); p.box((0, 1.25, .1), (.5, .05, .06), c('#ffc81f', 0, 'metal')); p.box((0, 3.45, .05), (.62, .25, .1), c('#0c080d', 0, 'gloss'), soft=9., n=4); p.box((0, 3.45, .12), (.55, .19, .05), c('#3dff8a', 0, 'skin'), soft=9., n=4, glow=True)
    p.m.mesh(pillow([(-.2, .05), (.05, .05), (.05, .13), (.24, 0), (.05, -.13), (.05, -.05), (-.2, -.05)], .03, .04), c('#0c080d'), 'root', (0, 3.45, .18)); p.box((0, .04, .75), (.8, .04, .45), c('#2a2036', 0, 'cloth'), soft=9.); return p
def f_door():
    """a spare door: the guild's, one day"""
    p = P(); c = p.c; fr = c('#ffc81f', 0, 'metal'); [p.box((x, 1.45, 0), (.12, 1.5, .18), fr, soft=9., n=4) for x in (-.85, .85)]; p.box((0, 3.0, 0), (.98, .13, .22), fr, soft=9., n=4); p.box((0, 1.42, -.04), (.72, 1.42, .09), c('accent', 0, 'wood', '#5a3aa8'), soft=12., n=5); [p.box((x, y, .06), (.25, .5, .03), c('accent', .14, 'wood', '#5a3aa8'), soft=9.) for x in (-.33, .33) for y in (.8, 2.0)]; p.ball((.5, 1.4, .12), .08, fr); return p
def f_planks():
    p = P(); c = p.c; [p.box((0, y, .16), (1.05, .13, .05), c('#a87042', -.1 * (i % 2), 'wood'), R=rz(a), soft=9., n=4) for i, (y, a) in enumerate(((.8, .16), (1.45, -.2), (2.15, .1)))]; [p.ball((x, y, .23), .035, c('#c9d2de', 0, 'metal'), n=2) for x, y in ((-.85, .66), (.85, .94), (-.85, 1.62), (.85, 1.28), (-.85, 2.06), (.85, 2.24))]; return p
def f_lane():
    """a bowling lane with ten pins at the far end"""
    p = P(); c = p.c; p.box((0, .06, 0), (1.0, .07, 4.0), c('#e0a85a', 0, 'wood'), soft=14., n=6); [p.box((s * 1.12, .06, 0), (.12, .05, 4.0), c('#2a2036', 0, 'gloss'), soft=14., n=4) for s in (1, -1)]; [p.m.mesh(pillow([(-.08, 0), (0, .26), (.08, 0)], .01, .02), c('accent', 0, 'gloss', '#ff2b84'), 'root', (x, .14, .6 + abs(x) * .7), rx(-pi / 2)) for x in (-.6, -.3, 0, .3, .6)]
    for r in range(4):
        for i in range(r + 1): p.spin([(0, .62), (.07, .6), (.085, .52), (.05, .42), (.07, .3), (.13, .18), (.1, .02), (0, 0)], c('#fff2d2', 0, 'gloss'), (-.22 * r + .44 * i, .13, -2.7 - .34 * r), n=14); p.ring((-.22 * r + .44 * i, .55, -2.7 - .34 * r), .056, .018, c('#d8433c', 0, 'gloss'), n=14)
    p.box((0, 1.3, -4.0), (1.25, .5, .12), c('main', 0, 'gloss', '#7a3ad8'), soft=9., n=5); p.box((0, 1.3, -3.88), (1.1, .36, .03), c('accent2', 0, 'skin', '#ecff2e'), soft=9., n=4, glow=True); return p
def f_ballrack():
    p = P(); c = p.c; st = c('#c9d2de', 0, 'metal'); [p.rod((-.9, y, z), (.9, y, z), .045, st) for y in (.45, 1.05) for z in (-.16, .16)]; [p.rod((x, 0, z), (x, 1.15, z), .05, st) for x in (-.92, .92) for z in (-.2, .2)]; [p.ball((-.6 + .6 * i, y + .24, 0), .26, c(k, 0, 'gloss')) for y, ks in ((.45, ('#ff2b84', '#23e5e8', '#ffb71a')), (1.05, ('#a464ff', '#ecff2e', '#ff6d1f'))) for i, k in enumerate(ks)]; return p
def f_plant():
    p = P(); c = p.c; p.spin([(0, .5), (.3, .5), (.34, .46), (.24, 0), (0, 0)], c('accent', 0, 'stone', '#ff6d1f'), n=20); [p.m.mesh(tube([(0, .5, 0), (math.sin(t) * .22, 1.0 + .2 * (i % 2), math.cos(t) * .22), (math.sin(t) * .62, 1.15 + .35 * (i % 3), math.cos(t) * .62)], [.05, .13, .015], 7, 10, .35), c('#3a9a5a', -.12 * (i % 2), 'leaf' if False else 'gloss'), 'root') for i, t in enumerate(np.linspace(0, tau, 9)[:-1])]; return p
def f_suitcases():
    p = P(); c = p.c; go = c('#ffc81f', 0, 'metal')
    for x, y, z, w, h, d, k, a in ((0, .36, 0, .62, .36, .24, 'main', .15), (.05, .92, .0, .48, .2, .3, 'accent', -.2), (.85, .3, .1, .3, .3, .2, 'accent2', .5)): R = ry(a); p.box((x, y, z), (w, h, d), c(k, 0, 'cloth', '#8a5a34'), R=R, soft=8., n=5); [p.box(A(x, y, z) + R @ A(s * w * .6, 0, 0), (.05, h * 1.03, d * 1.05), c('#3a2430', 0, 'cloth'), R=R, soft=9.) for s in (1, -1)]; p.m.mesh(tube([A(x, y, z) + R @ A(-.14, h, 0), A(x, y, z) + R @ A(0, h + .13, 0), A(x, y, z) + R @ A(.14, h, 0)], .03, 6, 10), go, 'root')
    return p
PROPS = {k[2:]: v for k, v in list(globals().items()) if k[:2] in ('w_', 'a_', 'd_', 'f_') and callable(v) and v.__module__ == __name__}
import gear                       # more weapons and armour: tools/models/gear.py
def from_file(f):
    def make(): p = P(); f(p); return p
    return make
PROPS.update({k: from_file(f) for k, f in {**gear.GEAR, **guides.PROPS}.items()})

def open_clip(b, r):
    return lambda f, n: {b: dict(r=[r[i] * smooth01(f / n) for i in range(3)])}
def one(job):
    id_, out = job; t = time.time()
    try:
        if id_ in MONSTERS: u, cl = build(id_, MONSTERS[id_]); m, sub = u.m, MONSTERS[id_].get('folder', 'monsters')
        else:
            p = PROPS[id_](); m, sub = p.m, 'rooms' if 'f_' + id_ in globals() else 'props'; m.build(); m.info = {'id': id_, 'height': round(float(m.built['solid']['V'][:, 1].max()), 2)}; cl = {}
            if 'lid' in m.bones: cl['Open'] = (12, lambda f, n: {'lid': dict(r=[-1.9 * smooth01(min(1, f / 9)) + (.12 * math.sin((f - 9) / 3 * pi) if f > 9 else 0), 0, 0])}, 1)
            if 'gate' in m.bones: cl['Open'] = (30, lambda f, n: {'gate': dict(l=[0, -2.95 * smooth01(f / n), 0])}, 2)
        d = os.path.join(out, sub); os.makedirs(d, exist_ok=True); path = os.path.join(d, id_ + '.glb'); write_glb(path, m, cl, m.info); return id_, m.tris(), os.path.getsize(path) // 1024, time.time() - t, None
    except Exception: return id_, 0, 0, time.time() - t, traceback.format_exc(limit=-4)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('ids', nargs='*'); ap.add_argument('--out', default=os.path.join(ROOT, 'models')); ap.add_argument('--jobs', type=int, default=os.cpu_count()); a = ap.parse_args()
    ids = a.ids or [*MONSTERS, *PROPS]; bad = [i for i in ids if i not in MONSTERS and i not in PROPS]; assert not bad, 'no recipe for ' + ', '.join(bad); fails = 0
    with ProcessPoolExecutor(a.jobs) as ex:
        for id_, tris, kb, dt, err in ex.map(one, [(i, a.out) for i in ids]): print('FAILED %s\n%s' % (id_, err) if err else '%-18s %5d triangles %4d KB %.1f s' % (id_, tris, kb, dt), flush=True); fails += bool(err)
    sys.exit(1 if fails else 0)
if __name__ == '__main__': main()
