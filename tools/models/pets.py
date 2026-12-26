"""
PETS — the animals behind the cage doors, as clay recipes (same words as floor1.py).
Colours are painted by content/pets.js: body_c, belly, accent, eye, and `extra`, which is always the
collar. That is how a collar bought at a shop shows on the pet. `extra='...'` runs x_... below.
Run:  python3 tools/models/make_models.py bin_raccoon      Look:  node tools/preview.mjs bin_raccoon
"""
import math
import numpy as np
from sculpt import *
import parts as K
from props import rod, brick, ball, hoop, GOLD, STEEL
from floor1 import front

MONSTERS = {k: dict(folder='pets', **v) for k, v in {
 'raptor_chick': dict(plan='drake', skin='feather', size=1.5, stage=1, look=dict(body_c='#e88a3a', belly='#ffe6b8', accent='#23a8b8', extra='#e8304a', eye='#2a1a10'), body=dict(h=.24, r=.27, lean=.2, leg=.26, legr=.075, arm=.2, armr=.045, neck=.1, head=[.29, .28, .3], snout=[.17, .12, .06, 1.1]),
    eyes=dict(style='cute', w=.1, h=.13, iris='#ffb01a', yaw=38), nose='holes', mouth='grin+one', parts=['tail:lizard*.95', 'claws*.8'], marks=['belly', 'stripes@accent'], extra='raptor'),
 'bin_raccoon': dict(plan='quad', skin='fur', size=1.35, stage=0, look=dict(body_c='#8a8898', belly='#f2ecf4', accent='#2e2838', extra='#3aa85a', eye='#1a1420'), body=dict(len=.5, r=.3, chest=.98, hip=1.12, leg=.24, legr=.08, neck=.06, nang=52, head=[.38, .32, .34], snout=[.13, .12, .07], foot='paw', cheek=.8, footCol='accent'),
    eyes=dict(style='cute', w=.11, h=.13, iris='#6a4a2a'), nose='button', mouth='smile', parts=['ears:round*.95', 'tail:bushy*1.05', 'whiskers'], marks=['belly', 'muzzle@belly', 'bandit@accent'], extra='raccoon'),
 'manhole_tortoise': dict(plan='quad', skin='scales', size=1.05, stage=1, look=dict(body_c='#7a9a5a', belly='#e8dca8', accent='#5a6070', extra='#ffb02a', eye='#2a2a1a'), body=dict(len=.42, r=.3, chest=1., leg=.07, legr=.115, neck=.2, nang=30, neckr=.8, head=[.27, .25, .27], snout=[.08, .16, .05, 1.1], foot='stump', sprawl=.35),
    eyes=dict(style='open', w=.09, h=.1, iris='#c88a2a', lid=.35), nose='holes', mouth='smile', parts=['tail:stub'], extra='tortoise'),
 'lamp_moth': dict(plan='bug', skin='fur', size=1.35, stage=1, maxWide=2., look=dict(body_c='#e8dcc8', belly='#fff6e0', accent='#a86ad0', extra='#23c8e8', eye='#1a1428'), body=dict(head=[.33, .3, .3], th=.27, abd=[.21, .3], legs=4, up=.6, hover=.32),
    eyes=dict(style='cute', w=.13, h=.17, iris='#6a3aa8'), nose=None, mouth='smile', parts=['wings:moth*1.1@accent'], extra='moth'),
 'post_pigeon': dict(plan='bird', skin='feather', size=1.25, stage=0, wingCol='accent', look=dict(body_c='#9aa4bc', belly='#d8deea', accent='#5a6484', extra='#2a6ad8', eye='#ff7a2a'), body=dict(r=[.34, .36, .4], leg=.16, legr=.032, neck=.05, head=[.25, .24, .25], lean=.35, legCol='#e8707a'),
    eyes=dict(style='open', w=.09, h=.1, iris='#ff7a2a', yaw=48, look=(.1, .15)), nose=None, mouth='none', parts=['tail:fan*.9@accent'], marks=['belly'], extra='pigeon'),
 'mop_dog': dict(plan='quad', skin='fur', size=1.45, stage=0, look=dict(body_c='#efe4cc', belly='#fffaf0', accent='#d8c6a0', extra='#e8304a', eye='#1a1420'), body=dict(len=.5, r=.32, leg=.26, legr=.1, neck=.08, nang=50, head=[.38, .36, .37], snout=[.12, .15, .08], foot='paw'),
    eyes=dict(style='cute', w=.09, h=.11, iris='#4a2a1a'), nose='button*1.5', mouth='tongue', parts=['tail:bushy*.8'], extra='mop'),
}.items()}

def tag(u, r=.075):
    """every pet's collar: a band in the `extra` colour and a brass number tag"""
    c = u.c; at, ax = vec(u.neck[0]), u.neck[1]; P = K.wrap(u, at, ax, .045 * u.k, c('extra', 0, 'cloth'), u.neck_bone, off=.012, flat=1.5); p = P[np.argmax(P @ (u.head_f * A(1, 0, 1) - UP * .25))]; n = norm(u.head_f * A(1, 0, 1))
    u.m.mesh(lathe([(0, .02), (r * .9, .02), (r, 0), (r * .9, -.02), (0, -.02)], 16), c('#ffd24a', 0, 'metal'), u.neck_bone, p + n * .045 - UP * r * .75, frame(n))
def x_raptor(u):
    """a feathered dinosaur the size of a goose, sure it is the size of a bus"""
    c, m = u.c, u.m; tag(u); a, d = c('accent', 0, 'feather'), c('accent', -.22, 'feather')
    for i, (y, L) in enumerate(((84, .34), (68, .42), (100, .28))): p, n = u.head_hit(0, y); K.leaf(u, 'head', p - n * .03, norm(n * .7 - FWD * (.75 + .1 * i)), L, .07, a if i != 1 else d, vein=False)
    for s, S in K.SIDES:
        p, n = u.head_hit(s * 28, 70); K.leaf(u, 'head', p - n * .03, norm(n * .6 - FWD * .8 + A(s * .3, 0, 0)), .28, .06, d, vein=False)
        el = u.m.bones['fore.' + S][0]
        for i in range(4): K.leaf(u, 'fore.' + S, vec(el) + A(s * .02, -.0 + .02 * i, .05 * i), norm(A(s * .8, -.35 + .1 * i, -.8 + .1 * i)), .3 - .04 * i, .06, a if i % 2 else d, vein=False)
    q = vec(u.m.bones['tail3'][0]) if 'tail3' in u.m.bones else vec(u.tail_base)
    for i, x in enumerate((-.5, 0, .5)): K.leaf(u, 'tail3', q + A(0, .05, -.2), norm(A(x, .5, -1)), .4 - .06 * abs(x), .08, a if i % 2 else d, vein=False)
def x_raccoon(u):
    """has already been through your bag. rings on the tail, a bottle-cap medal it awarded itself"""
    c, m = u.c, u.m; tag(u); dk = c('accent', 0, 'fur'); T = [vec(u.m.bones['tail%d' % i][0]) for i in (1, 2, 3)]
    pts = [T[0], T[1], T[2], T[2] + (T[2] - T[1]) * .5 + A(0, .1, 0)]; C = curve(pts, 12)
    for i in (3, 5, 7, 9): d = norm(C[i + 1] - C[i - 1]); hoop(u, C[i], [0, 0, 0, .15, .18, .215, .235, .24, .225, .17][i] * u.k * 1.05, .04, dk, 'tail%d' % (1 if i < 4 else 2 if i < 7 else 3), frame(d), 22, 6)
def x_tortoise(u):
    """the shell is a manhole cover. it was here before the city, and it is still annoyed about the cover"""
    c, m = u.c, u.m; tag(u); a, b, r = u.bodyline; o = (vec(a) + vec(b)) / 2; ir, dk = c('accent', 0, 'metal'), c('accent', -.3, 'metal'); W, D = r * 1.5, (np.linalg.norm(vec(b) - vec(a)) / 2 + r) * 1.08
    V, F = grid_sphere(6); V[:, 1] = np.where(V[:, 1] < 0, V[:, 1] * .15, V[:, 1]); m.mesh((V, F), c('#6a5238', 0, 'bone'), 'body', o + A(0, r * .05, 0), None, A(W, r * 1.12, D))
    R = max(W, D) * 1.02; y = o[1] + r * 1.02; q = A(o[0], y, o[2] - .04); m.mesh(lathe([(0, .055), (R * .82, .055), (R * .86, .04), (R * .86, -.04), (0, -.05)], 40), ir, 'body', q); hoop(u, q + A(0, .05, 0), R * .8, .035, dk, 'body', None, 40, 6)
    for i in range(-3, 4):
        for j in range(-3, 4):
            x, z = i * R * .2, j * R * .2
            if math.hypot(x, z) < R * .68 and (i + j) % 2 == 0: brick(u, q + A(x, .06, z), A(R * .07, .02, R * .07), dk, 'body')
    for s in (1, -1): brick(u, q + A(s * R * .6, .062, 0), A(.05, .02, .02), c('#1a1420'), 'body')
def x_moth(u):
    """follows any light, and brought its own"""
    c, m = u.c, u.m; tag(u, .06); wh = c('belly', 0, 'fur')
    for s in (1, -1):
        p, n = u.head_hit(s * 24, 62); C = curve([p, p + A(s * .1, .2, .02), p + A(s * .28, .32, .06)], 8); m.mesh(tube(C, .016, 6, 14), c('#5a4a6a'), 'head')
        for i in range(2, 8): [m.mesh(tube([C[i], C[i] + norm(A(s * .3 * e, .7 * e, -.2)) * (.12 - .008 * i)], [.014, .004], 4, 3), c('#8a7a9a'), 'head') for e in (1, -1)]
    at = vec(u.neck[0]); rs = u.neck_r
    for i in range(11): t = i / 11 * tau; ball(u, at + A(math.sin(t) * rs * 1.05, -.05, math.cos(t) * rs * 1.0), .1, wh, 'chest', n=3)
    ac, al, aw, d = u.abdc; tip = vec(ac) - vec(d) * al * 1.02; ball(u, tip, .13, c('#fff0a0'), 'tail1', glow=True); hoop(u, tip + vec(d) * .08, .12, .028, c('#c8a24a', 0, 'metal'), 'tail1', frame(vec(d)), 18, 5)
def x_pigeon(u):
    """delivers. nobody asked it to, and nobody knows what"""
    c, m = u.c, u.m; K.beak(u, 'short', '#f0c0a0', .85); tag(u, .06); sh = [c('#4ab88a', 0, 'gloss'), c('#a86ad0', 0, 'gloss')]; at, ax = vec(u.neck[0]), u.neck[1]
    p, n = u.head_hit(0, 82); m.mesh(lathe([(0, .1), (.13, .09), (.16, .02), (.155, -.03), (0, -.03)], 22), c('extra', 0, 'cloth'), 'head', p + n * .02, frame(n)); m.mesh(pillow([(-.13, 0), (.13, 0), (.1, .12), (0, .15), (-.1, .12)], .012, .02), c('#241c30', 0, 'gloss'), 'head', p + A(0, .0, .1), rx(1.35)); ball(u, p + n * .06 + A(0, 0, .14), .03, c('#ffd24a', 0, 'metal'), 'head', n=3)
    ch = vec(u.chest); g = u.girth; m.mesh(tube([ch + A(-g * .75, .22, .1), ch + A(0, .02, g * 1.12), ch + A(g * .98, -.2, .08)], .022, 6, 20, up=UP), c('#8a5a3a', 0, 'leather'), 'chest'); q = ch + A(g * 1.08, -.26, .05); brick(u, q, A(.05, .12, .14), c('#a86a3a', 0, 'leather'), 'chest'); brick(u, q + A(.03, .05, 0), A(.035, .07, .145), c('#8a4a2a', 0, 'leather'), 'chest'); m.mesh(pillow([(-.1, -.06), (.1, -.06), (.1, .1), (-.1, .1)], .008, .01), c('#fffaf0', 0, 'cloth'), 'chest', q + A(-.005, .13, .0), ry(pi / 2))
def x_mop(u):
    """is it a dog or is it a mop? it cleaned a floor once, by accident. rope locks all over"""
    c, m = u.c, u.m; a, b, r = u.bodyline; a, b = vec(a), vec(b); rs = np.random.RandomState(4); cols = [c('body_c', 0, 'cloth'), c('body_c', .25, 'cloth'), c('accent', 0, 'cloth')]
    for i in range(8):
        t = -.12 + i / 7 * 1.24; q = b * (1 - t) + a * t; R = r * (1.24 if t < .6 else 1.14)
        for s in (1, -1):
            for k, (ang, L) in enumerate(((22, 1.25), (50, .95), (78, .62))):
                w = math.radians(ang); o = q + A(s * R * math.sin(w) * .9, R * math.cos(w) * .92, 0); out = A(s * R * (1.0 + .06 * (2 - k)), o[1], q[2]) ; lo = max(.06, o[1] - L * r * 1.75); z = rs.uniform(-.035, .035)
                P = [o, A(max(abs(o[0]), R * .92) * s, o[1] - .12, q[2] + z * .5), A(s * R * (1.04 + .05 * (k % 2)), lo, q[2] + z)]; m.mesh(tube(P, [.075, .085, .055], 7, 8), cols[(i * 2 + k) % 3], 'chest' if t < .5 else 'body')
    for i, y in enumerate(range(-165, 180, 22)):
        if abs(y) < 14: continue
        p, n = u.head_hit(y * .9, 62); f = abs(y) < 60; L = .26 if f else .46; d = norm(A(n[0], 0, n[2])); m.mesh(tube([p - n * .04, p + d * .13 - UP * .04, p + d * (.17 if f else .2) - UP * L], [.055, .058, .04], 6, 8), cols[i % 3], 'head')
    p, n = u.head_hit(0, 86); [m.mesh(tube([p, p + A(x * .3, .12, z * .3), p + A(x, .02, z)], [.05, .05, .035], 6, 8), cols[i % 3], 'head') for i, (x, z) in enumerate(((.16, .08), (-.17, .05), (.05, -.2), (-.08, .2)))]
    tag(u, .085)
EXTRA = {k[2:]: v for k, v in globals().items() if k.startswith('x_')}
