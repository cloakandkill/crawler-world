"""
CRAWLER WORLD: bosses that only come out in the last days of a floor (content/days.js). Same recipes as floor1.py.
The designs are our own.
"""
import math, random
import numpy as np
from sculpt import *
import parts as K
from props import rod, brick, ball, hoop, bell, GOLD, STEEL
from floor1 import front, hand_frame
MONSTERS = {
 # Floor 1: a walrus landlord with a bell as big as his head. The pub is gone; closing time isn't
 'last_orders': dict(plan='biped', skin='skin', size=3.3, stage=2, maxWide=3.0, look=dict(body_c='#a8705a', belly='#e0b094', accent='#ffc23a', extra='#2a6a5a', eye='#3a2418'),
    body=dict(head=[.44, .4, .42], headShape='pear', snout=[.13, .24, .13, 1.1], h=.52, w=.5, d=.44, waist=1.2, leg=.11, legr=.16, arm=.56, armr=.13, hand=.17, foot='shoe', pose=['fists', 'cheer'], belly=1.25, shoulders=1.0, brow=1),
    wear=dict(top='#f4ead2 cloth', bottom='#2c2a3c cloth', sleeves='#f4ead2 cloth', shoes='#1a1620 gloss'),
    eyes=dict(style='open', w=.09, h=.09, iris='#6a4a2a', lid=.5, tilt=-.15), nose='big*.8@#5a3038', mouth='none', parts=[], extra='landlord2'),
 # Floor 2: a bear who takes the floor away, a wardrobe at a time
 'removal_bear': dict(plan='biped', skin='fur', size=3.7, stage=2, maxWide=3.6, maxDeep=3.6, look=dict(body_c='#5a4a78', belly='#a898c8', accent='#ffb71a', extra='#35c8a0', eye='#ffe04a'),
    body=dict(head=[.38, .33, .36], snout=[.14, .16, .1, 1.1], h=.58, w=.54, d=.44, waist=1.02, leg=.18, legr=.17, arm=.64, armr=.17, hand=.2, foot='paw', pose=['fists', 'fists'], shoulders=1.2, belly=1.1, neck=.02, hunch=.18, brow=1),
    wear=dict(top='body_c fur', bottom='#2a6a8a cloth', sleeves='body_c fur'),
    eyes=dict(style='slit', w=.08, h=.085, iris='#ffe04a', lid=.35, tilt=.25), nose='button*1.3', mouth='frown+tusks', parts=['ears:round*1.05', 'claws*1.0'], marks=['belly'], extra='removal'),
}
def big_bell(u, at, r, bone, R=np.eye(3)):
    """a brass hand bell, mouth down in its own frame, turned over by R"""
    m, c = u.m, u.c; g = c('accent', 0, 'metal'); d = c('accent', -.3, 'metal')
    m.mesh(lathe([(0, .02), (.3, -.02), (.52, -.22), (.62, -.7), (.74, -1.05), (1.0, -1.34), (1.03, -1.42), (.93, -1.42), (.6, -1.0), (.45, -.3), (0, -.2)], 30), g, bone, at, R, r); [hoop(u, vec(at) + R @ A(0, y * r, 0), k * r, .035 * r, d, bone, R, 30, 6) for y, k in ((-.62, .63), (-1.12, .8))]
    ball(u, vec(at) + R @ A(0, -1.38 * r, 0), .22 * r, c('#5a3a1a', 0, 'metal'), bone, n=4); rod(u, vec(at), vec(at) + R @ A(0, .34 * r, 0), .13 * r, d, bone)
def x_landlord2(u):
    """tusks, a moustache like a broom, an apron, a tea towel, a full pint, and the bell"""
    c, m = u.c, u.m; iv = c('#fff6dc', 0, 'bone'); mo = c('#6a3a2a', 0, 'fur'); p, n = u.muz_hit(0, 12)
    for s in (1, -1):
        q, k = u.muz_hit(s * 22, -8); m.mesh(tube([q - k * .04, q + A(s * .03, -.16, .09), q + A(s * .02, -.38, .1), q + A(s * -.01, -.5, .04)], [.062, .055, .036, .008], 9, 14), iv, 'head')
        for i in range(6): a = i / 5; w = p + A(s * (.03 + .05 * i), -.02 - .012 * i * i * .5, .04 - .02 * i); m.mesh(tube([w, w + A(s * .06, -.12 - .02 * math.sin(i * 2), .05), w + A(s * (.12 + .05 * a), -.2 + .05 * a, .02)], [.05, .042, .01], 7, 9), c('#6a3a2a', -.1 + .08 * (i % 2), 'fur'), 'head')
        e, k = u.head_hit(s * 26, 34); brick(u, e + k * .03, A(.1, .03, .04), mo, 'head', rz(-s * .25))
    # what is left of the hair, combed across
    for i in range(5): t = -.5 + .25 * i; a, k = u.head_hit(62, 58 + i * 5); b_, k2 = u.head_hit(-55, 60 + i * 5); mid, k3 = u.head_hit(t * 10, 80); m.mesh(tube([a, mid + k3 * .012 + A(0, 0, .05 * (i - 2)), b_], .014, 5, 14), mo, 'head')
    # the apron: a bib, a skirt, strings, a pocket with a bottle opener
    gr = c('extra', 0, 'cloth'); tr = c('extra', -.25, 'cloth'); top, bot = u.sh[1] - .05, u.hip[1] - .1
    for w, y0, y1, k in ((.24, top, u.hip[1] + .22, 11), (.36, u.hip[1] + .24, bot, 13)):
        for j in range(k): x = -w + 2 * w * j / (k - 1); P = [front(u, x, y)[0] for y in np.linspace(y0, y1, 7)]; P = [q + A(0, 0, .02) for q in P if q is not None]; len(P) > 2 and m.mesh(tube(P, 1.25 * w / (k - 1), 6, 12), gr if j not in (0, k - 1) else tr, 'body' if k == 13 else 'chest')
    K.wrap(u, u.hip + A(0, .2, 0), UP, .045, tr, 'body'); q, n = front(u, 0, u.hip[1] + .04); brick(u, q + A(0, 0, .045), A(.15, .1, .02), tr, 'body', None, 9.); rod(u, q + A(.05, .05, .07), q + A(.07, .2, .08), .018, c('#dfe6f0', 0, 'metal'), 'body')
    # the tea towel over a shoulder
    t = vec(u.shoulders['L'][0]) + A(-.02, .1, 0)
    for j in range(5): x = t[0] - .1 + .05 * j; m.mesh(tube([A(x, t[1] - .34, .33), A(x, t[1] - .02, .22), A(x, t[1] + .07, 0), A(x, t[1] - .04, -.22), A(x, t[1] - .3, -.3)], .034, 6, 16), c('#fff8ec' if j % 2 else '#4a8ad8', 0, 'cloth'), 'chest')
    # a pint in one hand, the bell over his head in the other
    h, b, up, R = hand_frame(u, 'L', .05, .1); g0 = h + A(0, -.02, .1); m.mesh(lathe([(0, .36), (.15, .36), (.16, .34), (.12, -.1), (0, -.1)], 18), c('#ffb02a', 0, 'gloss'), b, g0); [ball(u, g0 + A(math.sin(a) * .09, .38 + .02 * math.sin(a * 3), math.cos(a) * .09), .075, c('#fffaf0', 0, 'cloth'), b, n=3) for a in np.linspace(0, tau, 7)[:-1]]; ball(u, g0 + A(0, .41, 0), .09, c('#fffaf0', 0, 'cloth'), b, n=3)
    m.mesh(tube([g0 + A(.14, .28, 0), g0 + A(.27, .24, 0), g0 + A(.26, .04, 0), g0 + A(.12, 0, 0)], .028, 7, 14), c('#ffe6a8', 0, 'gloss'), b)
    h, b, up, R = hand_frame(u, 'R', .55, .25); up = norm(A(-.45, .85, .28)); H_ = vec(h); rod(u, H_ - up * .16, H_ + up * .24, .055, c('#5a2e1c', 0, 'wood'), b, 9); ball(u, H_ - up * .18, .075, c('accent', 0, 'metal'), b); big_bell(u, H_ + up * .25, .36, b, frame(-up))
def x_removal(u):
    """a wardrobe, a standard lamp, a rolled-up rug and a fern, all on one back, held on with one strap"""
    c, m = u.c, u.m; wd, wl, dk = c('#a8643a', 0, 'wood'), c('#c88450', 0, 'wood'), c('#5a3020', 0, 'wood'); go = c('accent', 0, 'metal'); B = 'chest'; o = A(0, u.sh[1] + .32, -.78); T = rx(.1)
    W = lambda x, y, z: o + T @ A(x, y, z)
    brick(u, W(0, 0, 0), A(.56, .8, .27), wd, B, T, 12., 6); brick(u, W(0, .83, 0), A(.64, .07, .33), wl, B, T, 9., 4); brick(u, W(0, -.8, 0), A(.62, .07, .32), wl, B, T, 9., 4); m.mesh(pillow([(-.5, 0), (-.3, .14), (0, .22), (.3, .14), (.5, 0)], .05, .1), wl, B, W(0, .88, -.04), T)
    for s in (1, -1):   # doors on both faces, so it's a wardrobe from behind too
        for z in (1, -1): brick(u, W(s * .265, .02, z * .275), A(.24, .7, .03), wl, B, T, 12., 4); brick(u, W(s * .265, .25, z * .3), A(.17, .36, .02), wd, B, T, 12., 4); brick(u, W(s * .265, -.38, z * .3), A(.17, .2, .02), wd, B, T, 12., 4); ball(u, W(s * .05, -.02, z * .33), .035, go, B)
    m.mesh(tube([W(-.02, .5, -.32), W(.1, .1, -.42), W(.02, -.3, -.4), W(.14, -.62, -.36)], [.09, .1, .08, .02], 7, 14), c('#ff5a8a', 0, 'cloth'), B)   # somebody's scarf caught in the door
    L = W(.74, -.5, .02); lt = m.bone('orbit', L, B); rod(u, L, L + A(.16, 1.7, 0), .035, go, lt); m.mesh(lathe([(0, .02), (.17, .0), (.17, -.03), (0, -.03)], 18), go, lt, L); S = L + A(.16, 1.62, 0); m.mesh(lathe([(.14, .34), (.17, .34), (.34, 0), (.31, 0)], 24), c('#ff8a5a', 0, 'cloth'), lt, S, rz(-.09)); ball(u, S + A(.01, .1, 0), .1, c('#fff2b0'), lt, glow=True); [ball(u, S + rz(-.09) @ A(math.sin(a) * .33, -.05, math.cos(a) * .33), .028, c('#fff2d2', 0, 'cloth'), lt, n=2) for a in np.linspace(0, tau, 13)[:-1]]
    r0, r1 = W(-.74, -.62, .0), W(-.86, 1.15, -.05); m.mesh(tube([r0, lerp(r0, r1, .5), r1], .17, 14, 6), c('extra', 0, 'cloth'), B); d = norm(r1 - r0); [m.mesh(tube([q + frame(d) @ A(math.sin(t) * R_, .012, math.cos(t) * R_) for t, R_ in zip(np.linspace(0, tau * 2.4, 30), np.linspace(.15, .02, 30))], .016, 5, 40), c('#ffe0a0', 0, 'cloth'), B) for q in (r1,)]; [hoop(u, lerp(r0, r1, t), .178, .022, c('#ffe0a0', 0, 'cloth'), B, frame(d), 22, 6) for t in (.12, .3, .7, .88)]
    P = W(.12, .95, 0); m.mesh(lathe([(0, .3), (.2, .3), (.22, .27), (.15, 0), (0, 0)], 18), c('#ff6d3a', 0, 'stone'), B, P); [m.mesh(tube([P + A(0, .28, 0), P + A(math.sin(a) * .16, .55 + .08 * (i % 2), math.cos(a) * .16), P + A(math.sin(a) * .4, .46 + .16 * (i % 3), math.cos(a) * .4)], [.03, .07, .01], 6, 10, .35), c('#4aa85a', -.12 * (i % 2), 'leaf'), B) for i, a in enumerate(np.linspace(0, tau, 10)[:-1])]
    # overalls: bib, straps, name badge; the strap that holds it all, over the forehead
    bl = c('#2a6a8a', 0, 'cloth')
    for j in range(11): x = -.25 + .05 * j; Q = [front(u, x, y)[0] for y in np.linspace(u.sh[1] - .1, u.hip[1] + .05, 6)]; Q = [q + A(0, 0, .02) for q in Q if q is not None]; len(Q) > 2 and m.mesh(tube(Q, .034, 6, 10), bl, 'chest')
    for s in (1, -1): Q = [front(u, s * (.25 + .05 * k), y)[0] for k, y in enumerate(np.linspace(u.sh[1] - .1, u.sh[1] + .13, 5))]; Q = [q + A(0, 0, .02) for q in Q if q is not None]; len(Q) > 2 and m.mesh(tube(Q, .045, 6, 10), bl, 'chest'); q, n = front(u, s * .24, u.sh[1] - .1); ball(u, q + A(0, 0, .05), .045, go, 'chest')
    q, n = front(u, .12, u.sh[1] - .2); brick(u, q + A(0, 0, .055), A(.1, .06, .015), c('#fff8ec', 0, 'gloss'), 'chest', rz(-.08), 9.); [brick(u, q + A(-.02 * i, .02 - .035 * i, .072), A(.06 - .015 * i, .008, .006), c('#2a1c36'), 'chest', rz(-.08)) for i in range(2)]
    K.wrap(u, u.head_c + A(0, u.hr[1] * .5, 0), UP, .06, c('accent', 0, 'cloth'), 'head')
    p, n = u.head_hit(-38, 62); m.mesh(tube([p - A(.03, 0, .1), p + A(-.05, .06, .22)], .028, 8, 4), c('#ffc83a', 0, 'wood'), 'head'); m.mesh(spike(.07, .028, 8), c('#ffe8c0', 0, 'wood'), 'head', p + A(-.05, .06, .22), frame(norm(A(-.02, .06, .32))))   # a pencil behind the ear
EXTRA = {k[2:]: v for k, v in list(globals().items()) if k.startswith('x_')}
