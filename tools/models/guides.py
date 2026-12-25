"""
CRAWLER WORLD: the game guides after Maude (hers is in make_models.py), and what a settlement on
Floor 3 is made of. Guides land in models/guides, settlement pieces in models/props.
Who they are and what they say: content/guides.js
"""
import math, random
import numpy as np
from sculpt import *
import parts as K
from props import rod, brick, ball, hoop, star, book, GOLD, STEEL
from floor1 import front, hand_frame
MONSTERS = {
 # a mole who surveyed drains, for the dark floor
 'norman': dict(plan='biped', skin='fur', size=2.3, stage=2, maxWide=2.8, maxDeep=2.6, folder='guides',
    look=dict(body_c='#5a4a5e', belly='#8a7488', accent='#ff6d1f', extra='#ecff2e', eye='#1a1216'),
    body=dict(head=[.38, .34, .37], snout=[.2, .12, .1], h=.5, w=.37, d=.33, waist=1.12, leg=.11, legr=.13, arm=.42, armr=.1, hand=.16, pose=['fists', 'fwd'], shoulders=1.02, belly=1.08, neck=.02, foot='shoe', hunch=.12),
    wear=dict(top='#ff6d1f cloth', bottom='#3b4258 cloth', sleeves='#c8b48a cloth', shoes='#2f7a4a gloss'),
    eyes=dict(style='open', w=.05, h=.055, iris='#3a2a2a', lid=.3), nose=None, mouth='smile+buck', parts=['whiskers'], extra='surveyor'),
 # a pelican who was a careers adviser, for the floor where you pick one
 'constance': dict(plan='biped', skin='feather' if False else 'fur', size=2.7, stage=2, maxWide=2.8, maxDeep=3.0, folder='guides',
    look=dict(body_c='#fff2e6', belly='#ffffff', accent='#ff2b84', extra='#ffb02a', eye='#2a1a30'),
    body=dict(head=[.29, .28, .3], h=.5, w=.36, d=.34, waist=1.1, leg=.24, legr=.055, arm=.46, armr=.085, hand=.12, pose=['fwd', 'fists'], shoulders=.92, belly=1.12, neck=.26, foot='claw', hunch=.03),
    wear=dict(top='#7a3a8a cloth', bottom='#7a3a8a cloth', sleeves='#7a3a8a cloth'),
    eyes=dict(style='open', w=.075, h=.085, iris='#3a8ab8', lid=.35, lash=True, yaw=34, pitch=18), nose=None, mouth='none', parts=[], extra='careers'),
}
def x_surveyor(u):
    """Norman: a hard hat with a lamp, bottle-bottom goggles, a star of a nose, spade hands, and thirty years of rolled-up maps"""
    c, m = u.c, u.m; W = u.hr[0]; hc = u.head_c; ye = c('extra', 0, 'gloss'); dk = c('#1a1620', 0, 'gloss'); st = c('#c9d2de', 0, 'metal'); pk = c('#ff8aa0', 0, 'skin'); go = c('#ffb71a', 0, 'metal')
    p, n = u.head_hit(0, 84); b = m.bone('top', p, 'head'); T = p - UP * .16
    m.mesh(lathe([(0, .36), (W * .5, .34), (W * .88, .22), (W * 1.0, .04), (W * 1.24, .0), (W * 1.24, -.03), (W * .98, -.02)], 28), ye, b, T); m.mesh(tube([T + A(0, .05, -W * 1.0), T + A(0, .3, -W * .6), T + A(0, .39, 0), T + A(0, .3, W * .6), T + A(0, .05, W * 1.0)], .045, 7, 20), ye, b)
    L = T + A(0, .15, W * .96); m.mesh(lathe([(0, .16), (.1, .16), (.13, .1), (.1, 0), (0, 0)], 20), dk, b, L, rx(pi / 2)); m.mesh(lathe([(0, .02), (.1, .015), (.1, 0), (0, 0)], 20), c('#fff6c8'), b, L + A(0, 0, .16), rx(pi / 2), glow=True)
    for s in (1, -1):    # goggles, very thick
        q, nn = u.head_hit(s * 24, 10); R = frame(norm(nn + A(0, 0, .9)), UP); m.mesh(lathe([(.115, -.05), (.125, .07), (.1, .09), (.095, .05)], 22), go, 'head', q, R); m.mesh(lathe([(0, .05), (.06, .045), (.098, .02), (0, 0)], 20), c('#d8f4ff', 0, 'gloss'), 'head', q + nn * .02, R); ball(u, q + nn * .075 + A(-s * .01, 0, .015), A(.03, .036, .02), dk, 'head', n=2)
    q, nn = u.head_hit(0, 12); rod(u, q + A(-.07, 0, .05), q + A(.07, 0, .05), .02, go, 'head')
    mz = vec(u.muz['c']); r = u.muz['r']                  # a star of a nose
    for i in range(9): t = tau * i / 9 + .17; d = A(math.sin(t), math.cos(t), .55); ball(u, mz + A(0, .03, r * .8) + d * .075, A(.03, .03, .03), pk, 'head', n=2); m.mesh(tube([mz + A(0, .03, r * .8), mz + A(0, .03, r * .8) + d * .075], .024, 6, 4), pk, 'head')
    ball(u, mz + A(0, .03, r * .9), .05, pk, 'head', n=3)
    for S in 'LR':       # spade hands
        h, d, bn, hr = getattr(u, 'hand' + S); s = 1 if S == 'L' else -1
        for i in range(4): x = A(s * (.02 + .02 * i), .07 - .05 * i, .1); m.mesh(spike(.17, .035, 6), c('#fff0dc', 0, 'bone'), bn, h + x, frame(norm(A(s * .12, .22 - .16 * i, 1)), UP))
    for x in (-.17, .17):  # reflective bands on the vest
        P = [front(u, x, y)[0] for y in np.linspace(u.sh[1] - .02, u.hip[1] - .04, 6)]; m.mesh(tube([q_ + A(0, 0, .012) for q_ in P if q_ is not None], .034, 6, 16, .35), c('extra', 0, 'cloth'), 'chest')
    P = [front(u, x, u.hip[1] + .14)[0] for x in np.linspace(-.3, .3, 7)]; m.mesh(tube([q_ + A(0, 0, .012) for q_ in P if q_ is not None], .034, 6, 16, .35), c('extra', 0, 'cloth'), 'chest')
    bk = lerp(u.sh, u.hip, .35) + A(0, .1, -u.o['d'] * 1.2); m.mesh(lathe([(0, -.34), (.2, -.33), (.23, .1), (.21, .12), (0, .08)], 20), c('#8a5a34', 0, 'leather'), 'chest', bk, rx(-.12))     # a quiver of maps
    for i, (x, z, h_, a) in enumerate(((-.1, 0, .62, .22), (.08, .06, .78, -.1), (.02, -.09, .52, .05), (.13, -.05, .6, -.3))):
        R = rz(a) @ rx(-.12); q = bk + A(x, .02, z); m.mesh(lathe([(0, h_), (.03, h_), (.03, h_ - .02), (.062, h_ - .02), (.062, 0), (0, 0)], 14), c('#fff2d2', -.05 * i, 'cloth'), 'chest', q, R); m.mesh(lathe([(.066, .2), (.068, .24)], 14), c(('#ff2b84', '#23e5e8', '#ffb71a', '#ff2b84')[i], 0, 'cloth'), 'chest', q, R)
    h, bn, up, R = hand_frame(u, 'L', .1, .3)              # a measuring stick with a very optimistic flag
    rod(u, h - up * .62, h + up * 1.05, .032, c('#fff2d2', 0, 'wood'), bn); [m.mesh(lathe([(.034, -.05), (.038, -.05), (.038, .05), (.034, .05)], 12), c('#d8433c', 0, 'gloss'), bn, h + up * y, R) for y in (-.45, -.2, .32, .57, .82)]
    m.mesh(pillow([(0, .0), (.34, .1), (0, .22)], .02, .05), c('accent', 0, 'cloth'), bn, h + up * .84, R)
def x_careers(u):
    """Constance: a beak she files people in, spectacles on a chain, a cardigan with a brooch, a fountain pen"""
    c, m = u.c, u.m; W = u.hr[0]; hc = u.head_c; ye = c('extra', 0, 'bone'); po = c('extra>#ff7a4a:0.5', 0, 'skin'); go = c('#ffc81f', 0, 'metal'); wh = c('#fff8ec', 0, 'cloth'); dk = c('#1a1620', 0, 'gloss')
    o = hc + A(0, -.03, u.hr[2] * .82); L = .98                    # the beak: a long flat top...
    m.mesh(tube([o - A(0, 0, .08), o + A(0, .0, .3), o + A(0, -.05, .66), o + A(0, -.13, L)], lambda t: .15 * (1 - .55 * t), 12, 18, flat=.42, up=UP), ye, 'head'); m.mesh(tube([o + A(0, -.1, L - .06), o + A(0, -.14, L + .02), o + A(0, -.22, L + .02)], [.05, .045, .012], 8, 8), c('#ff6d3a', 0, 'bone'), 'head')
    j = m.bone('jaw', o + A(0, -.06, 0), 'head')                   # ...and the filing system underneath
    m.mesh(tube([o + A(0, -.08, -.08), o + A(0, -.17, .18), o + A(0, -.24, .42), o + A(0, -.2, .7), o + A(0, -.15, L - .08)], lambda t: .03 + .2 * math.sin(pi * min(1, .12 + t * .9)) ** .8, 14, 20, flat=1.0, up=UP), po, j)
    for i, (x, z, a, k) in enumerate(((-.05, .22, .2, '#23e5e8'), (.05, .36, -.12, '#fff2d2'), (-.02, .5, .08, '#ff8ab8'))):       # folders poking out of the side
        for s in (1, -1): m.mesh(pillow([(-.14, -.1), (.14, -.1), (.14, .1), (.02, .1), (-.01, .14), (-.13, .14)], .012, .02), c(k, 0, 'cloth'), j, o + A(s * (.15 - .015 * i), -.075, z), ry(s * pi / 2) @ rz(a))
    for s in (1, -1):   # spectacles, and their chain
        q, nn = u.head_hit(s * 34, 18); R = frame(norm(nn + A(s * .15, 0, .5)), UP); q = q + nn * .06; hoop(u, q, .115, .017, c('accent', 0, 'gloss'), 'head', R, 24, 7); m.mesh(tube([q + A(s * .11, .02, -.02), q + A(s * .17, -.12, -.16), hc + A(s * .3, -.42, -.08), hc + A(s * .2, -.62, -.2)], .011, 5, 18), go, 'head')
        m.mesh(pillow([(0, 0), (.13, .02), (.2, .09), (.05, .05)], .02, .02), c('accent', 0, 'gloss'), 'head', q + A(s * .02, .1, .0), R if s > 0 else R @ ry(pi))
    q1, _ = u.head_hit(20, 22); q2, _ = u.head_hit(-20, 22); m.mesh(tube([q2 + A(0, 0, .05), lerp(q1, q2, .5) + A(0, .05, .08), q1 + A(0, 0, .05)], .015, 6, 10), c('accent', 0, 'gloss'), 'head')
    for i in range(6):  # a crest that has seen a hairdresser
        a = -.5 + .2 * i; p, n = u.head_hit(0, 100 + 11 * i); bn = m.bone('top', p, 'head') if i == 0 else 'top'; m.mesh(tube([p - n * .04, p + n * .16 + A(.02 * (i % 2), .05, -.06), p + n * .24 + A(.05 * (-1) ** i, .02, -.2)], [.06, .05, .012], 7, 9), c('body_c', -.04 * (i % 2), 'fur'), bn)
    d = u.o['d']                                                     # cardigan: buttons, a collar, a brooch, a lanyard
    for i in range(4): p, n = front(u, 0, lerp(u.sh[1] - .1, u.hip[1], i / 3)); p is not None and m.mesh(lathe([(0, .03), (.038, .026), (.046, 0), (0, -.01)], 12), go, 'chest', p, frame(n, UP))
    p, n = front(u, 0, u.sh[1] - .02)
    for s in (1, -1): m.mesh(pillow([(0, .02), (s * .2, .13), (s * .23, -.02), (s * .08, -.13)], .03, .05), wh, 'chest', p + A(0, .02, .02), rx(-.25))
    p, n = front(u, .19, u.sh[1] - .16); star(u, p + n * .03, .085, go, 'chest', frame(UP, n)); ball(u, p + n * .06, .034, c('#23e5e8', 0, 'gloss'), 'chest', n=2)
    h, bn, up, R = hand_frame(u, 'L', .05, .1); q = h + A(.0, .12, .1); Rb = ry(-.35) @ rx(-.35)   # a clipboard with your name on it
    brick(u, q, A(.24, .32, .02), c('#8a5a34', 0, 'wood'), bn, Rb, 9.); brick(u, q + Rb @ A(0, -.02, .025), A(.2, .26, .008), wh, bn, Rb, 9.); brick(u, q + Rb @ A(0, .29, .035), A(.08, .03, .02), c('#c9d2de', 0, 'metal'), bn, Rb, 8.)
    [brick(u, q + Rb @ A(-.03 + .02 * (i % 2), .14 - .075 * i, .036), A(.12 - .02 * (i % 3), .011, .004), dk, bn, Rb, 6., 2) for i in range(5)]
    h, bn, up, R = hand_frame(u, 'R', .3, .5); rod(u, h - up * .12, h + up * .26, .026, c('accent', 0, 'gloss'), bn); m.mesh(spike(.12, .026, 8), go, bn, h + up * .26, R)
EXTRA = {'surveyor': x_surveyor, 'careers': x_careers}
# ---------------------------------------------------------------- a settlement: its gate, and the lamps round the edge
def settlement(p):
    """a gate knocked together from doors, with bunting, lamps and a bell. accent = the paint"""
    c = p.c; wd = c('#7a5234', 0, 'wood'); lt = c('#a87042', 0, 'wood'); ac = c('accent', 0, 'gloss', '#ff6d1f'); wh = c('#fff2d2', 0, 'cloth'); st = c('#8f98a8', 0, 'metal'); go = c('#ffc81f', 0, 'metal'); gl = c('bulb', 0, 'skin', '#ffe7a0'); rnd = random.Random(4)
    for s in (1, -1):
        p.rod((s * 1.9, 0, 0), (s * 1.9, 4.3, 0), .17, wd); p.rod((s * 1.62, 0, .1), (s * 1.62, 3.7, .1), .1, lt); p.box((s * 1.78, 1.2, .05), (.5, .05, .09), st, R=rz(.1 * s), soft=9.); p.box((s * 1.78, 2.6, .05), (.42, .05, .09), st, R=rz(-.08 * s), soft=9.)
        [p.ball((s * (1.5 + .42 * (i % 3)) + .1 * (i // 3), .16 + .27 * (i // 3), .38 - .1 * (i // 3)), (.3, .15, .22), c('#c9a35a', -.06 * (i % 2), 'cloth'), n=4) for i in range(5)]      # sandbags
        p.box((s * 2.85, 1.05, -.1), (.55, 1.05, .07), c('accent' if s > 0 else 'accent2', 0, 'gloss', '#23a5b8'), R=ry(-.2 * s) @ rz(.03 * s), soft=11., n=5); p.box((s * 2.85, 1.45, -.02), (.36, .4, .04), c('accent' if s > 0 else 'accent2', .14, 'gloss', '#23a5b8'), R=ry(-.2 * s) @ rz(.03 * s), soft=9.); p.ball((s * 2.5, .98, .06), .06, go, n=2)   # a front door, doing its best as a wall
        p.box((s * 3.7, .85, -.25), (.42, .85, .06), c('#d8433c' if s < 0 else '#7a5cff', 0, 'gloss'), R=ry(-.35 * s) @ rz(-.05 * s), soft=11., n=5); p.ball((s * 3.45, .8, -.1), .055, go, n=2)
        p.spin([(0, .3), (.1, .28), (.2, .05), (.17, 0), (0, .03)], st, (s * 1.9, 4.55, 0), n=18); p.spin([(.12, .05), (.16, -.12), (.1, -.24), (0, -.26)], gl, (s * 1.9, 4.55, 0), n=16, glow=True)
    p.box((0, 3.75, .02), (1.75, .42, .1), wd, soft=11., n=6); p.box((0, 3.75, .11), (1.62, .32, .04), ac, soft=11., n=6)
    for i, (x, w) in enumerate(((-1.2, .2), (-.75, .14), (-.35, .2), (.1, .16), (.5, .2), (.95, .15), (1.3, .12))): p.box((x, 3.75 + .02 * (i % 2), .16), (w * .8, .12, .02), wh, soft=7.)      # letters nobody can read yet
    pts = [A(-1.9, 4.2, .1), A(-1.0, 3.35 - .1, .45), A(0, 3.0, .55), A(1.0, 3.25, .45), A(1.9, 4.2, .1)]; p.m.mesh(tube(pts, .018, 5, 40), wh, 'root')
    for i in range(11):
        t = (i + .5) / 11; x = -1.9 + 3.8 * t; y = 3.02 + 1.15 * (abs(x) / 1.9) ** 2.1; z = .55 - .42 * (abs(x) / 1.9) ** 2; p.m.mesh(pillow([(-.13, 0), (.13, 0), (0, -.3)], .012, .02), c(('#ff2b84', '#ecff2e', '#23e5e8', '#ffb71a')[i % 4], 0, 'cloth'), 'root', (x, y, z), rz(.5 * x / 1.9))
    p.rod((-.02, 4.15, 0), (-.02, 4.75, 0), .07, wd); p.rod((-.02, 4.7, 0), (.5, 4.7, 0), .05, wd); p.spin([(0, .16), (.07, .15), (.12, .0), (.17, -.08), (.15, -.09), (0, .0)], go, (.42, 4.5, 0), n=18); p.ball((.42, 4.4, 0), .045, st, n=2)
def settlement_lamp(p):
    """one of the lamps round the edge: inside them nothing bites"""
    c = p.c; wd = c('#7a5234', 0, 'wood'); st = c('#3a3f52', 0, 'metal'); gl = c('bulb', 0, 'skin', '#ffe7a0'); p.rod((0, 0, 0), (0, 1.9, 0), .07, wd); p.m.mesh(tube([(0, 1.8, 0), (0, 2.25, 0), (.2, 2.42, 0), (.38, 2.3, 0)], .045, 7, 16), st, 'root')
    p.spin([(0, .12), (.06, .1), (.17, 0), (.15, -.02), (0, .02)], st, (.38, 2.14, 0), n=16); p.spin([(.1, 0), (.14, -.14), (.09, -.27), (0, -.28)], gl, (.38, 2.14, 0), n=14, glow=True); [p.ball((math.sin(t) * .2, .08, math.cos(t) * .2), (.15, .1, .12), c('#8f8aa3', -.05 * (i % 2), 'stone'), n=3) for i, t in enumerate(np.linspace(0, tau, 6)[:-1])]
    p.m.mesh(pillow([(0, .13), (.34, .06), (0, -.13)], .012, .02), c('accent', 0, 'cloth', '#ff6d1f'), 'root', (.05, 1.6, 0))
PROPS = {'settlement': settlement, 'settlement_lamp': settlement_lamp}
