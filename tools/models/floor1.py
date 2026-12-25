"""
CRAWLER WORLD: the creatures and bosses added to Floor 1. Same recipes as MONSTERS in make_models.py
(read the top of that file first). Kinds and levels: docs/CREATURES.md. The designs are our own.
"""
import math, random
import numpy as np
from sculpt import *
import parts as K
from props import rod, brick, ball, hoop, star, GOLD, STEEL
G_SKIN = dict(body_c='#3fa8b4', belly='#a8e0d8', accent='#ff7a1a', extra='#d8f03a', eye='#8a3ad8')
GOB = dict(head=[.4, .33, .35], headShape='heart', snout=[.05, .1, .1], h=.36, w=.22, d=.18, leg=.15, legr=.075, arm=.36, armr=.06, hand=.1, foot='boot', hunch=.12, belly=.9, brow=1)
MONSTERS = {
 'goblin': dict(plan='biped', skin='leather', size=1.75, stage=1, look=G_SKIN, body=dict(GOB, pose=['fists', 'cheer']), wear=dict(top='#5a6a7a cloth', bottom='#3b3348 cloth', shoes='#2a2028 leather'),
    eyes=dict(style='slit', w=.095, h=.095, iris='#ffd24a', lid=.3, tilt=.6), nose='big*.55', mouth='grin+under', parts=['ears:elf*1.5'], extra='goblin'),
 'goblin_engineer': dict(plan='biped', skin='leather', size=1.95, stage=1, look={**G_SKIN, 'body_c': '#b87f52', 'accent': '#e0503a', 'extra': '#7ad8e8'}, body=dict(GOB, pose=['fists', 'fists'], belly=1.1, w=.25), wear=dict(top='#a08a5a cloth', bottom='#4a3a30 leather', shoes='#2a2028 leather', gloves='#3a3040 leather'),
    eyes=dict(style='slit', w=.09, h=.09, iris='#c08aff', lid=.1, tilt=.15), nose='big*.6', mouth='grin+one', parts=['ears:elf*1.3'], extra='engineer'),
 'goblin_bomb_bard': dict(plan='biped', skin='leather', size=1.85, stage=1, look={**G_SKIN, 'body_c': '#a89a42', 'accent': '#d83a7a', 'extra': '#3ac8b8'}, body=dict(GOB, pose=['fwd', 'claws'], w=.2), wear=dict(top='#d83a7a cloth', bottom='#3a2a5a cloth', shoes='#7a3a9a leather', sleeves='#3ac8b8 cloth'),
    eyes=dict(style='slit', w=.095, h=.1, iris='#ffb02a', lid=.35, tilt=-.1), nose='big*.55', mouth='open+one', parts=['ears:elf*1.4'], extra='bard'),
 'goblin_shamanka': dict(plan='biped', skin='leather', size=2.35, stage=2, look={**G_SKIN, 'body_c': '#8f7a4a', 'accent': '#ff5a2a', 'extra': '#9af03a'}, body=dict(GOB, pose=['claws', 'claws'], robe=1.15, h=.42, w=.24, hunch=.2), wear=dict(top='#4a2a4a cloth', bottom='#4a2a4a cloth', sleeves='#6a3a5a cloth'),
    eyes=dict(style='glow', w=.075, h=.085, iris='#c8ff5a', tilt=.25), nose='big*.7', mouth='grin+one', parts=['ears:elf*1.5'], extra='shamanka'),
 'scatterer': dict(plan='spider', skin='gloss', size=1.05, stage=1, look=dict(body_c='#7a3f22', belly='#d89a5a', accent='#ffb04a', extra='#4a2414', eye='#ffe08a'), body=dict(r=.36, abd=.42, legs=6, legr=.045, reach=.7, knee=.5, head=[.31, .24, .28], abdLift=.05),
    eyes=dict(style='bead', w=.085, h=.1), nose=None, mouth='none', extra='roach'),
 'brood_guardian': dict(plan='spider', skin='gloss', size=1.75, stage=2, look=dict(body_c='#5a2f3a', belly='#d8a07a', accent='#ff6a4a', extra='#e8ffb0', eye='#ffb03a'), body=dict(r=.42, abd=.5, legs=6, legr=.06, reach=.75, knee=.6, head=[.36, .28, .32], abdLift=.25),
    eyes=dict(style='glow', w=.075, h=.09, iris='#ffd84a', tilt=.4), nose=None, mouth='none', parts=[], extra='brood'),
 'bad_llama': dict(plan='quad', skin='fur', size=2.35, stage=1, look=dict(body_c='#e8dcc8', belly='#fff6e8', accent='#ff5a1a', extra='#ffc93a', eye='#3a2a1a'), body=dict(len=.6, r=.33, chest=1.05, hip=1., leg=.42, legr=.085, neck=.62, nang=80, head=[.25, .24, .27], snout=[.14, .13, .06], foot='hoof', neckr=.85),
    eyes=dict(style='open', w=.07, h=.075, iris='#c86a2a', lid=.45, tilt=.1), nose='holes', mouth='smile+buck', parts=['ears:goat*1.1', 'tail:stub'], extra='llama'),
 'scat_thug': dict(plan='biped', skin='fur', size=2.05, stage=1, look=dict(body_c='#8b8794', belly='#e8e2dc', accent='#2f8f7a', extra='#ffcf3a', eye='#1a1216'), body=dict(head=[.38, .32, .34], snout=[.12, .11, .1], h=.44, w=.29, d=.22, leg=.17, legr=.095, arm=.38, armr=.085, hand=.115, foot='shoe', pose=['fists', 'cheer'], hunch=.1, shoulders=1.15), wear=dict(top='#2f8f7a cloth', bottom='#2a2a3a cloth', shoes='#f4efe6 gloss'),
    eyes=dict(style='open', w=.08, h=.085, iris='#ffcf3a', lid=.35, tilt=.25), nose='button*1.1', mouth='frown+one', parts=['ears:round*1.1', 'tail:bushy*.9'], marks=['bandit@#2a2430', 'muzzle@#f0ebe4'], extra='thug'),
 'rot_sticker': dict(plan='block', skin='gloss', size=1.5, stage=1, look=dict(body_c='#c8d84a', belly='#8a9a3a', accent='#e84a8a', extra='#fff2d2', eye='#1a1216'), body=dict(size=[.52, .52, .1], shape='coin', rnd=.05, legs=1, arms=1, leg=.13, face=0., armCol='#fff2d2', handCol='#fff2d2', shoeCol='#fff2d2'),
    eyes=dict(style='none'), nose=None, mouth='none', extra='sticker'),
 'chilly_goat': dict(plan='quad', skin='fur', size=2.0, stage=1, look=dict(body_c='#a8c8e8', belly='#f2fbff', accent='#6ad8ff', extra='#e8fbff', eye='#2a5a8a'), body=dict(len=.6, r=.33, chest=1.1, leg=.34, legr=.08, neck=.18, nang=58, head=[.3, .29, .31], snout=[.18, .14, .08], foot='hoof', hoofCol='#3a5a7a'),
    eyes=dict(style='slit', w=.08, h=.085, iris='#8af0ff', lid=.2, tilt=.2), nose='holes', mouth='frown', parts=['ears:goat', 'horns:ram*1.25@#8adcff', 'tail:stub', 'beard:full*.6@#e8fbff'], marks=['belly'], extra='chilly'),
 'troglodyte_basher': dict(plan='biped', skin='scales', size=2.15, stage=1, look=dict(body_c='#5f7f8f', belly='#d8d0a0', accent='#ff4a6a', extra='#ffe04a', eye='#ffd24a'), body=dict(head=[.34, .27, .33], snout=[.14, .16, .08, 1.3], h=.42, w=.38, d=.26, waist=.8, leg=.16, legr=.11, arm=.44, armr=.115, hand=.13, foot='claw', pose=['fists', 'cheer'], shoulders=1.2, neck=.0, brow=1), wear=dict(top='#ff4a6a cloth', bottom='#2a2a3a cloth', sleeves='body_c scales'),
    eyes=dict(style='slit', w=.07, h=.07, iris='#ffd24a', lid=.3, tilt=.35), nose='holes', mouth='wide+row', parts=['tail:lizard*.8'], extra='basher'),
 'troglodyte_virtuoso': dict(plan='frog', skin='scales', size=1.9, stage=2, look=dict(body_c='#7a5f9a', belly='#e8d0a8', accent='#ff6aa8', extra='#ffe08a', eye='#c8ff5a'), body=dict(r=[.42, .42, .4], head=[.46, .3, .4], eyeb=.15, legr=.1, foot=.2),
    eyes=dict(style='slit', w=.12, h=.13, iris='#c8ff5a', lid=.3), nose='holes', mouth='none', marks=['belly', 'spots@body_c>#2a1a4a:0.5'], extra='virtuoso'),
 'green_slime': dict(plan='blob', skin='gloss', size=1.45, stage=1, look=dict(body_c='#5ad04a', belly='#b8ff8a', accent='#d8ff6a', extra='#f6f0e0', eye='#103a14'), body=dict(r=[.66, .58, .6], drips=6, feet=0, puddle=1, lump=3),
    eyes=dict(style='button', w=.1, h=.13), nose=None, mouth='wide', marks=['belly'], extra='slime'),
 'tuskling_knight': dict(plan='biped', skin='skin', size=2.15, stage=1, look=dict(body_c='#e8a08a', belly='#f8d0b8', accent='#c83a4a', extra='#ffd24a', eye='#3a1a1a'), body=dict(head=[.38, .34, .35], snout=[.06, .13, .06], h=.42, w=.36, d=.3, waist=1.05, leg=.12, legr=.11, arm=.36, armr=.1, hand=.12, foot='hoof', pose=['fists', 'fists'], belly=1.0), wear=dict(top='#aab4c6 metal', bottom='#7a8698 metal', sleeves='#c4ccd8 metal'),
    eyes=dict(style='open', w=.07, h=.075, iris='#3a8ad8', lid=.35, tilt=.2), nose='pig*1.2@#d8706a', mouth='frown+tusks', parts=['ears:floppy*.55'], extra='knight'),
 'tuskling_courtesan': dict(plan='biped', skin='skin', size=2.3, stage=2, look=dict(body_c='#f0b0a0', belly='#ffd8c8', accent='#7a4ad8', extra='#ffe08a', eye='#3a1a3a'), body=dict(head=[.4, .37, .37], snout=[.05, .12, .06], h=.44, w=.3, d=.26, waist=.8, arm=.38, armr=.08, hand=.1, pose=['fists', 'hips'], robe=1.65), wear=dict(top='#7a4ad8 cloth', bottom='#7a4ad8 cloth', sleeves='#a87af0 cloth'),
    eyes=dict(style='open', w=.085, h=.09, iris='#3ac8a8', lid=.42, lash=True), nose='pig*1.05@#e07a80', mouth='smile+tusks', parts=['ears:floppy*.55'], extra='courtesan'),
 'feral_trolley': dict(plan='block', skin='gloss', size=1.7, stage=1, look=dict(body_c='#2c3350', belly='#5a6a8a', accent='#e83a3a', extra='#c8d2e0', eye='#ffb02a'), body=dict(size=[.4, .1, .6], rnd=.06, legs=0, arms=0, wheels=1, hover=.18, face=.9),
    eyes=dict(style='none'), nose=None, mouth='none', extra='trolley'),
 # ---- bosses
 'fly_tipper': dict(plan='biped', skin='leather', size=3.3, stage=2, look=dict(body_c='#7a8a6a', belly='#b8b88a', accent='#ffb71a', extra='#4a9ad8', eye='#ff8a3a'), body=dict(head=[.4, .32, .38], headShape='pear', snout=[.08, .15, .1, 1.2], h=.52, w=.5, d=.42, waist=1.15, leg=.12, legr=.17, arm=.62, armr=.15, hand=.2, foot='paw', pose=['fists', 'wide'], belly=1.1, hunch=.22, shoulders=1.15, brow=1), wear=dict(top='#6a5a4a cloth', bottom='#4a4238 cloth', sleeves='body_c leather'),
    eyes=dict(style='open', w=.075, h=.08, iris='#ff8a3a', lid=.4, tilt=.25), nose='big*.7', mouth='grin+under', extra='skip'),
 'gaffer_sprocket': dict(plan='biped', skin='leather', size=3.0, stage=2, maxWide=3., look={**G_SKIN, 'body_c': '#c9763e', 'accent': '#ffb71a', 'extra': '#3a4258'}, body=dict(GOB, head=[.44, .36, .38], pose=['fists', 'cheer'], w=.27, belly=1.2), wear=dict(top='#a83a3a cloth', bottom='#3b3348 cloth', shoes='#2a2028 leather'),
    eyes=dict(style='slit', w=.1, h=.1, iris='#ffd24a', lid=.3, tilt=.65), nose='big*.65', mouth='grin+under', parts=['ears:elf*1.6'], extra='dozer'),
 'personal_trainer': dict(plan='biped', skin='scales', size=3.3, stage=2, maxWide=2.8, look=dict(body_c='#4a8f86', belly='#e8d8a0', accent='#ff2b7c', extra='#ffe04a', eye='#fff04a'), body=dict(head=[.3, .25, .3], snout=[.13, .15, .07, 1.35], h=.55, w=.52, d=.34, waist=.66, leg=.24, legr=.13, arm=.56, armr=.18, hand=.17, foot='claw', pose=['cheer', 'fists'], shoulders=1.3, neck=.1, brow=1), wear=dict(top='body_c scales', bottom='#ff2b7c cloth', sleeves='body_c scales'),
    eyes=dict(style='slit', w=.065, h=.065, iris='#fff04a', lid=.25, tilt=.4), nose='holes', mouth='grin+row', parts=['tail:croc*.8'], extra='trainer'),
 'boar_ball': dict(plan='block', skin='skin', size=3.9, stage=2, maxWide=4., look=dict(body_c='#e8958a', belly='#f8c8b8', accent='#c83a6a', extra='#ffd24a', eye='#2a1218'), body=dict(size=[.86, .72, .86], shape='ball', legs=0, arms=0, hover=.02, face=.1),
    eyes=dict(style='none'), nose=None, mouth='none', extra='ballroom'),
}
# ---------------------------------------------------------------- shared bits
def face_plate(u, yaw, pitch, lift=0.): p, n = u.head_hit(yaw, pitch); return p + n * lift, n
def goggles(u, col, glass, on_brow=False, r=.1):
    for s in (1, -1):
        q, n = u.head_hit(s * 25, 44 if on_brow else 6); R = frame(norm(n + A(0, 0, .5)), UP); u.m.mesh(lathe([(0, .05), (r * .8, .045), (r, .05), (r * 1.08, .0), (r, -.05), (0, -.05)], 18), lambda V: np.where((np.hypot(V[:, 0], V[:, 2]) < r * .85) & (V[:, 1] > .03), u.c(glass, 0, 'gloss'), u.c(col, 0, 'metal')), 'head', q + n * .02, R)
    K.wrap(u, u.head_c + A(0, u.hr[1] * (.62 if on_brow else .12), 0), UP, .03, u.c('#2a2028', 0, 'leather'), 'head')
def hard_hat(u, col, s=1.):
    c = u.c; p, n = u.head_hit(0, 88); W = u.hr[0] * s; b = u.m.bone('top', p, 'head'); T = p - UP * .1; R = rx(-.12); h = c(col, 0, 'gloss')
    u.m.mesh(lathe([(0, W * .82), (W * .45, W * .76), (W * .78, W * .5), (W * .93, W * .12), (W * .95, 0)], 26), h, b, T, R); u.m.mesh(lathe([(W * .9, .03), (W * 1.12, .0), (W * 1.16, -.03), (W * .9, -.02)], 26), h, b, T, R); u.m.mesh(tube([(0, 0, W * .97), (0, W * .55, W * .74), (0, W * .84, 0), (0, W * .55, -W * .74), (0, 0, -W * .97)], .045, 6, 18), c(col, -.12, 'gloss'), b, T, R); u.m.mesh(pillow([(-W * .6, 0), (-W * .45, W * .42), (W * .45, W * .42), (W * .6, 0)], .03, .08), h, b, T + R @ A(0, -.01, W * .82), R @ rx(pi / 2 - .1)); return b, T, W
def bomb(u, p, r, bone, col='#2a2632', lit=True):
    ball(u, p, r, u.c(col, 0, 'gloss'), bone, n=5); rod(u, p + A(0, r * .85, 0), p + A(0, r * 1.2, 0), r * .3, u.c('#8a94a4', 0, 'metal'), bone); u.m.mesh(tube([p + A(0, r * 1.15, 0), p + A(r * .2, r * 1.6, 0), p + A(r * .5, r * 1.8, .02)], r * .08, 5, 6), u.c('#e8d8b0', 0, 'cloth'), bone)
    if lit: K.flame(u, bone, p + A(r * .5, r * 1.75, .02), UP, r * 1.1, r * .32)
def front(u, x, y): p, n = u.m.hit(A(x, y, 3), A(0, 0, -1)); return p, n
def hand_frame(u, S, lean=.2, fwd=.15): h, d, b, r = getattr(u, 'hand' + S); s = 1 if S == 'L' else -1; up = norm(A(s * lean, 1, fwd)); return h, b, up, frame(up, FWD)
def mug(u, at, k, yaw, tilt, bone, hat=None, col='body_c', q=5):
    """a whole boar's face sticking out of something"""
    c = u.c; R = ry(yaw) @ rx(tilt); sk = c(col, 0, 'skin'); pk = c('body_c>#c84a5a:0.35', 0, 'skin'); J = lambda x, y, z: vec(at) + R @ (A(x, y, z) * k)
    u.m.mesh(grid_sphere(q), sk, bone, at, R, A(.36, .33, .34) * k); u.m.mesh(lathe([(0, .13), (.12, .12), (.15, .05), (.17, -.1), (0, -.12)], 18), pk, bone, J(0, -.06, .36), R @ rx(pi / 2), k); [ball(u, J(s * .055, -.05, .49), A(.028, .042, .02) * k, c('#5a1a28', 0, 'skin'), bone, R, n=2) for s in (1, -1)]
    for s in (1, -1):
        ball(u, J(s * .14, .1, .27), A(.085, .09, .06) * k, c('#ffffff', 0, 'gloss'), bone, R, n=3); ball(u, J(s * .13, .09, .325), A(.04, .05, .025) * k, c('#1a1216', 0, 'gloss'), bone, R, n=2); brick(u, J(s * .15, .2, .29), A(.1, .025, .03) * k, c('#5a2a2a', 0, 'fur'), bone, R @ rz(s * .35))
        u.m.mesh(tube([J(s * .13, -.2, .3), J(s * .19, -.17, .42), J(s * .2, -.02, .47)], [.035 * k, .028 * k, .006 * k], 6, 8), c('#fff6e0', 0, 'bone'), bone); u.m.mesh(pillow([(-.1, 0), (0, .24), (.1, 0)], .04, .07), pk, bone, J(s * .24, .24, .02), R @ rz(-s * .7) @ rx(.5), k)
    T = J(0, .3, -.02); Rh = R @ rx(-.15)
    if hat == 'top': u.m.mesh(lathe([(0, .4), (.2, .4), (.18, .03), (.32, .02), (.33, -.01), (0, 0)], 20), c('#231f30', 0, 'cloth'), bone, T, Rh, k); u.m.mesh(lathe([(.187, .05), (.2, .05), (.2, .13), (.19, .13)], 20), c('accent', 0, 'cloth'), bone, T, Rh, k)
    if hat == 'wig': [ball(u, T + Rh @ (A(x, y, z) * k), r * k, c('#fff0f6', 0, 'fur'), bone, n=3) for x, y, z, r in ((0, .12, 0, .2), (.16, .02, 0, .14), (-.16, .02, 0, .14), (0, .32, -.02, .14), (.25, -.14, -.02, .1), (-.25, -.14, -.02, .1), (0, .46, -.02, .09))]; ball(u, T + Rh @ (A(.1, .22, .16) * k), .05 * k, c('extra', 0, 'gloss'), bone, n=2)
    if hat == 'crown': [u.m.mesh(spike(.18, .06, 6, 2), c('extra', 0, 'metal'), bone, T + Rh @ (A(math.sin(t) * .17, .06, math.cos(t) * .17) * k), Rh, k) for t in np.linspace(0, tau, 7)[:-1]]; u.m.mesh(lathe([(.17, 0), (.21, 0), (.21, .1), (.17, .1)], 18), c('extra', 0, 'metal'), bone, T, Rh, k)
    if hat == 'helm': u.m.mesh(lathe([(0, .26), (.2, .2), (.33, .02), (.37, -.1), (.34, -.1)], 20), c('#aab4c6', 0, 'metal'), bone, T - R @ A(0, .05 * k, 0), Rh, k); u.m.mesh(tube([T + Rh @ (A(0, .2, 0) * k), T + Rh @ (A(0, .42, -.1) * k), T + Rh @ (A(0, .3, -.4) * k)], [.05 * k, .09 * k, .02 * k], 7, 9), c('accent', 0, 'feather'), bone)

# ---------------------------------------------------------------- one function a creature
def x_goblin(u):
    """borrowed hi-vis, borrowed hard hat, a club with a pineapple on the end"""
    c, m = u.c, u.m; hard_hat(u, 'accent', 1.); hv = c('extra', 0, 'cloth')
    for x in (-.11, .11): P = [front(u, x, y)[0] for y in np.linspace(u.sh[1] + .02, u.hip[1] + .02, 8)]; m.mesh(tube([p + A(0, 0, .012) for p in P if p is not None], .04, 6, 16), hv, 'chest')
    K.wrap(u, u.hip + A(0, .16, 0), UP, .045, hv, 'chest'); K.wrap(u, u.hip + A(0, .02, 0), UP, .035, c('#6a4a2a', 0, 'leather'), 'body')
    h, b, up, R = hand_frame(u, 'R', -.25); P = lambda y: h + up * y; m.mesh(tube([P(-.18), P(.1), P(.4)], [.035, .045, .06], 8, 8), c('#8a5a34', 0, 'wood'), b); o = P(.56); m.mesh(grid_sphere(6), c('#e8a82a', 0, 'scales'), b, o, R, A(.15, .19, .15))
    for i in range(3):
        for t in np.linspace(0, tau, 8)[:-1]: a = -.5 + i * .5; d = R @ A(math.cos(a) * math.sin(t + i * .4), math.sin(a), math.cos(a) * math.cos(t + i * .4)); m.mesh(spike(.05, .03, 4, 2), c('#a86a1a', 0, 'bone'), b, o + d * A(.14, .17, .14), frame(d))
    for t in np.linspace(0, tau, 7)[:-1]: K.leaf(u, b, P(.72), norm(up + R @ A(math.sin(t), 0, math.cos(t)) * .6), .2, .045, c('#3f9a4a', 0, 'leaf'))
def x_engineer(u):
    """brass goggles, a boiler on the back with two chimneys, a spanner longer than the arm"""
    c, m = u.c, u.m; goggles(u, '#d8a23a', 'extra', False, .115); br = c('#c98a3a', 0, 'metal'); dk = c('#4a4250', 0, 'metal'); B = u.sh + A(0, -.08, -u.o['d'] - .2)
    m.mesh(lathe([(0, -.26), (.2, -.24), (.24, -.16), (.24, .16), (.2, .25), (0, .28)], 22), br, 'chest', B); [hoop(u, B + A(0, y, 0), .245, .022, dk, 'chest') for y in (-.14, .14)]; m.mesh(lathe([(0, .03), (.075, .03), (.09, 0), (0, -.02)], 16), c('#fff2d2', 0, 'gloss'), 'chest', B + A(.12, .02, -.21), rx(-pi / 2) @ rz(-.5))
    for s, H_ in ((1, .62), (-1, .48)): q = B + A(s * .12, .2, 0); rod(u, q, q + A(s * .04, H_, 0), .055, dk, 'chest'); m.mesh(lathe([(.05, 0), (.09, .05), (.085, .1), (.05, .08)], 12), dk, 'chest', q + A(s * .04, H_, 0)); bn = m.bone('orbit', B, 'chest'); [ball(u, q + A(s * (.05 + .03 * j), H_ + .17 + .14 * j, -.04 * j), .06 + .02 * j, c('#d8d4e0', .1 * j), bn, n=3) for j in range(2)]
    for x in (-.13, .13): P = [front(u, x, y)[0] for y in np.linspace(u.sh[1] + .02, u.hip[1] + .1, 7)]; m.mesh(tube([p + A(0, 0, .01) for p in P if p is not None], .03, 6, 14), c('#6a4a2a', 0, 'leather'), 'chest')
    K.wrap(u, u.hip + A(0, .06, 0), UP, .045, c('#6a4a2a', 0, 'leather'), 'body')
    h, b, up, R = hand_frame(u, 'R', .5, .1); m.mesh(tube([h - up * .25, h + up * .2, h + up * .62], [.04, .035, .045], 8, 8), c('#9aa6b8', 0, 'metal'), b)
    for e in (1, -1): m.mesh(tube([h + up * .6, h + up * .72 + R @ A(e * .14, 0, 0), h + up * .92 + R @ A(e * .1, 0, 0)], [.06, .055, .035], 7, 9), c('#9aa6b8', 0, 'metal'), b)
    p, n = u.head_hit(0, 80); [K.leaf(u, 'head', p, norm(A(x, 1, -.3)), .26, .05, c('accent', 0, 'fur')) for x in (-.5, -.2, .1, .45)]
def x_bard(u):
    """a lute made from a bomb, a feathered cap with a fuse, spares on a strap"""
    c, m = u.c, u.m; wd = c('#b8703a', 0, 'wood'); W = u.hr[0]; p, n = u.head_hit(0, 84); b = m.bone('top', p, 'head'); T = p - UP * .05
    m.mesh(lathe([(0, .16), (W * .6, .17), (W * .95, .08), (W * .98, .0), (0, 0)], 24), c('extra', 0, 'cloth'), b, T, rz(.14) @ rx(-.1)); m.mesh(tube([T + A(-.25, .1, .1), T + A(-.42, .42, -.02), T + A(-.2, .66, -.24)], [.02, .07, .012], 7, 12, .35), c('accent', 0, 'feather'), b)
    h, d, bn, r = u.handR; o = A(-.08, u.hip[1] + .22, u.o['d'] + .26); ax = norm(A(.95, .42, .05)); R = frame(ax, FWD)
    ball(u, o, A(.22, .24, .14), c('#2e2a38', 0, 'gloss'), 'chest', R, n=6); m.mesh(lathe([(0, .02), (.07, .018), (.08, 0), (0, -.02)], 16), c('#ffb02a', .1), 'chest', o + R @ A(0, .05, .14), R @ rx(pi / 2), glow=True); rod(u, o + ax * .2, o + ax * .72, .035, wd, 'chest'); brick(u, o + ax * .76, A(.06, .08, .03), wd, 'chest', R); [rod(u, o + R @ A(x, -.12, .15), o + R @ A(x * .7, .7, .05), .006, c('#ffe8b0', 0, 'metal'), 'chest', 4) for x in (-.03, 0, .03)]; [ball(u, o + ax * (.72 + .05 * i) + R @ A(s * .075, 0, 0), .022, c('extra', 0, 'gloss'), 'chest', n=2) for i in (0, 1) for s in (1, -1)]
    K.flame(u, 'chest', o - ax * .24, norm(-ax + UP * .6), .2, .06)
    for i, t in enumerate(np.linspace(.12, .9, 4)): q, nn = front(u, lerp(-.2, .2, t), lerp(u.sh[1], u.hip[1] + .06, t)); q is not None and bomb(u, q + A(0, 0, .05), .062, 'chest', '#d83a7a' if i % 2 else '#2a2632', False)
def x_shamanka(u):
    """a chandelier for a crown, a staff that used to be a standard lamp, keys and bones on a string"""
    c, m = u.c, u.m; go = c('#d8a23a', 0, 'metal'); W = u.hr[0]; p, n = u.head_hit(0, 86); b = m.bone('top', p, 'head'); T = p
    hoop(u, T + A(0, .02, 0), W * .82, .035, go, b); rod(u, T, T + A(0, .3, 0), .035, go, b)
    for t in np.linspace(0, tau, 7)[:-1]: d = A(math.sin(t), 0, math.cos(t)); q = T + d * W * .95 + A(0, .2, 0); m.mesh(tube([T + A(0, .12, 0), T + d * W * .6 + A(0, .02, 0), q], .022, 6, 9), go, b); rod(u, q, q + A(0, .13, 0), .03, c('#fff2d2'), b); K.flame(u, b, q + A(0, .13, 0), UP, .15, .04, ('#5ac82a', '#9af03a', '#f0ffb0')); m.mesh(K.gem_mesh(.03, .07), c('#bff0ff', 0, 'gloss'), b, q - A(0, .1, 0), flat=True)
    h, bn, up, R = hand_frame(u, 'R', .2, .05); lo = h[1] - .04; rod(u, h - up * lo, h + up * .85, .03, go, bn); m.mesh(lathe([(.0, .02), (.16, .0), (.17, -.02), (0, -.02)], 18), go, bn, h - up * (lo - .02)); C = h + up * .95; m.mesh(lathe([(.13, .3), (.15, .3), (.33, -.05), (.3, -.05)], 20), c('accent', 0, 'cloth'), bn, C, R); ball(u, C + up * .06, A(.1, .13, .1), c('extra', .2), bn, glow=True); [ball(u, C + R @ A(math.sin(t) * .32, -.09, math.cos(t) * .32), .026, c('extra', 0, 'gloss'), bn, n=2) for t in np.linspace(0, tau, 11)[:-1]]
    for i, x in enumerate(np.linspace(-.24, .24, 7)): q, nn = front(u, x, u.sh[1] - .02 - .16 * (1 - (x / .26) ** 2)); q is not None and (ball(u, q + A(0, 0, .03), A(.03, .055, .025), c('#f6f0e0', 0, 'bone'), 'chest', n=2) if i % 2 else hoop(u, q + A(0, 0, .035), .04, .012, go, 'chest', rx(pi / 2), 12, 5))
    for s in (1, -1): q, nn = u.head_hit(s * 48, -8); [ball(u, q + A(s * .02, -.09 * i, .02), .03, c('accent' if i % 2 else 'extra', 0, 'gloss'), 'head', n=2) for i in range(3)]
def antennae(u, L=.6, col='extra'):
    for s in (1, -1): p, n = u.head_hit(s * 26, 46); b = u.m.bone('ear.' + ('L' if s > 0 else 'R'), p, 'head'); u.m.mesh(tube([p, p + A(s * .12, L * .55, .16), p + A(s * .34, L * .85, .02), p + A(s * .6, L * .8, -.3)], [.026, .02, .014, .006], 6, 16), u.c(col, 0, 'gloss'), b)
def jaws(u, col='accent', s_=1.):
    for s in (1, -1): p, n = u.head_hit(s * 24, -30); u.m.mesh(tube([p, p + A(s * .1, -.05, .14) * s_, p + A(s * .02, -.07, .26) * s_], [.045 * s_, .038 * s_, .008], 7, 9), u.c(col, 0, 'gloss'), 'head')
def x_roach(u):
    """two shiny wing cases with a parting down the middle and a stolen teaspoon"""
    c, m = u.c, u.m; ac, ab = u.abd; antennae(u); jaws(u)
    for s in (1, -1): m.mesh(pillow([(0, .5), (s * .3, .38), (s * .4, .0), (s * .3, -.42), (s * .03, -.66)], .09, .07, bend=lambda x, y: -.9 * x * x - .18 * y * y), lambda V: np.where(V[:, 1] < -.42, c('extra', 0, 'gloss'), c('body_c', .08 if s > 0 else 0., 'gloss')), 'tail1', ac + A(s * .015, ab * .8, .0), rx(-pi / 2 - .12))
    p = A(0, u.chest[1] + .24, .06); m.mesh(pillow([(math.cos(t) * .3, math.sin(t) * .19) for t in np.linspace(0, tau, 15)[:-1]], .08, .07), c('extra', .12, 'gloss'), 'chest', p, rx(-pi / 2 + .25)); [ball(u, p + A(s * .13, .055, .03), A(.05, .02, .05), c('accent', 0, 'gloss'), 'chest', n=2) for s in (1, -1)]
def x_brood(u):
    """a riot shield for a face and a clutch of glowing eggs strapped on"""
    c, m = u.c, u.m; ac, ab = u.abd; antennae(u, .75); jaws(u, 'accent', 1.5); rnd = u.rnd
    for i in range(17): t = i * 2.4; e = .3 + 1.15 * (i / 16); d = A(math.sin(t) * math.cos(e), math.sin(e), math.cos(t) * math.cos(e) - .1); ball(u, ac + d * ab * .95, A(.12, .15, .12) * rnd.uniform(.85, 1.15), c('extra', .05 * (i % 3)), 'tail1', frame(d), n=4, glow=i % 3 == 0)
    for s in (1, -1): m.mesh(tube([ac + A(s * ab * .95, -.05, .3), ac + A(s * ab * .75, ab * .85, .12), ac + A(0, ab * 1.22, .1)], .05, 6, 12, .5), c('#6a4a2a', 0, 'leather'), 'tail1')
    p = u.head_c + A(0, u.hr[1] * .75, .02); m.mesh(pillow([(-.42, -.1), (-.36, .2), (-.14, .34), (.14, .34), (.36, .2), (.42, -.1), (.16, -.2), (-.16, -.2)], .07, .08, bend=lambda x, y: -.6 * x * x), c('body_c', .14, 'gloss'), 'head', p, rx(-.75)); [m.mesh(spike(.26, .06, 7, 3, .2), c('accent', 0, 'bone'), 'head', p + A(x, .16, .06), rz(-x * 1.3) @ rx(.3)) for x in (-.28, 0, .28)]
def x_llama(u):
    """shutter shades, a gold chain, a fringe with opinions, and lava where the spit should be"""
    c, m = u.c, u.m; go = c('extra', 0, 'metal'); wo = c('body_c', .1, 'fur'); rnd = u.rnd; h = u.head_c
    a, b, r = u.bodyline
    for i in range(30):
        t = i * 2.4; e = lerp(-.25, 1.35, i / 29); d = A(math.sin(t) * math.cos(e), math.sin(e), math.cos(t) * math.cos(e) * 1.6); q, n = m.hit(lerp(a, b, .5) + d * 1.6, -norm(d), ('body',)); q is not None and ball(u, q - n * .05, rnd.uniform(.12, .17), wo, 'body' if q[2] < 0 else 'chest', n=3)
    [ball(u, h + A(x, u.hr[1] * .95 + y, z), k, wo, 'head', n=3) for x, y, z, k in ((0, .06, .04, .13), (.1, .02, .08, .1), (-.1, .02, .08, .1), (0, .02, .18, .09), (.0, .14, -.04, .1))]
    for s in (1, -1): q, n = u.head_hit(s * 27, 8); R = frame(UP, norm(n + A(0, 0, 1.2))); m.mesh(pillow([(-.115, -.07), (.115, -.07), (.125, .07), (-.125, .07)], .025, .05), c('accent', 0, 'gloss'), 'head', q + A(0, -.01, .075), R); [brick(u, q + R @ A(0, y, .04) + A(0, -.01, .075), A(.1, .009, .012), c('#1a1216', 0, 'gloss'), 'head', R) for y in (-.035, 0, .035)]
    at, ax = u.neck; hoop(u, vec(at) - A(0, .06, -.06), u.neck_r * 1.35, .035, go, 'neck', rx(.45), 26, 7); q = vec(at) + A(0, -.24, u.neck_r * 1.45 + .05); m.mesh(star2m(.12), go, 'neck', q)
    mz = vec(u.muz['c']); lv = c('accent', .15); [ball(u, mz + A(x, y, z), k, lv, 'head', n=3, glow=True) for x, y, z, k in ((0, -.13, .08, .055), (.02, -.24, .1, .045), (0, -.36, .1, .03))]
def star2m(r): return pillow(star2(5, r, .45), .035, r * .35)
def x_thug(u):
    """hoodie, one gold tooth, and a crowbar that is technically a tool"""
    c, m = u.c, u.m; hd = c('accent', -.12, 'cloth'); hc = u.head_c; r = u.hr
    m.mesh(tube([(math.sin(t) * .3, .0 + .05 * math.cos(t), math.cos(t) * .24) for t in np.linspace(0, tau, 13)[:-1]], .1, 8, 26, closed=True), hd, 'chest', u.sh + A(0, .08, -.06)); q, n = front(u, 0, u.hip[1] + .16); m.mesh(pillow([(-.2, -.09), (.2, -.09), (.14, .09), (-.14, .09)], .035, .07), hd, 'chest', q + A(0, 0, .01), rx(-.1))
    for s in (1, -1): q, n = front(u, s * .07, u.sh[1] - .06); m.mesh(tube([q, q + A(s * .01, -.12, .03), q + A(s * .02, -.22, .02)], .014, 5, 8), c('#f4efe6', 0, 'cloth'), 'chest')
    h, b, up, R = hand_frame(u, 'R', -.2, .3); st = c('#c84a3a', 0, 'metal'); m.mesh(tube([h - up * .3, h + up * .2, h + up * .72, h + up * .88 + R @ A(0, 0, .1), h + up * .8 + R @ A(0, 0, .25)], [.04, .04, .04, .045, .03], 8, 18), st, b)
    [hoop(u, u.handL[0] + A(0, .0, 0), u.handL[3] * 1.02, .018, c('extra', 0, 'metal'), u.handL[2], frame(u.handL[1]), 18, 5)]
def x_sticker(u):
    """one corner coming away, a white backing, mould, and a star that said well done"""
    c, m = u.c, u.m; bc, S = u.box; r = S[0]; wh = c('extra', 0, 'gloss')
    m.mesh(tube([bc + A(math.cos(t), math.sin(t), 0) * r * .99 for t in np.linspace(pi / 4 + .74, tau + pi / 4 - .74, 30)], .055, 8, 60), wh, 'chest')
    dg = norm(A(1, 1, 0)); u.body._add(f_box(bc + dg * r * 1.24, (r, r * .5, .5), .01, rz(-pi / 4)), 'chest', u.skin, .01, cut=True)   # the corner has come away ...
    a0 = math.acos(.74); seg = [(math.sin(t) * r, 1.48 * r - math.cos(t) * r) for t in np.linspace(-a0, a0, 13)]; m.mesh(pillow(seg, .03, .06, bend=lambda x, y: .02 + .55 * max(0, .74 * r - y) ** 1.2 + .02), wh, 'head', bc + A(0, 0, S[2] + .03), rz(-pi / 4))   # ... and folded over
    for s_ in (1, -1):
        e = m.bone('eye.' + ('L' if s_ > 0 else 'R'), bc + A(s_ * .19 - .04, .07, S[2]), 'chest'); q = bc + A(s_ * .19 - .04, .07, S[2] + .02); ball(u, q, A(.125, .16, .05), c('#fff8ea', 0, 'gloss'), e, n=5); ball(u, q + A(-s_ * .02, -.02, .035), A(.07, .095, .03), c('accent', 0, 'gloss'), e, n=4); ball(u, q + A(-s_ * .02, -.02, .058), A(.035, .06, .02), c('eye', 0, 'gloss'), e, n=3); ball(u, q + A(-s_ * .02 + .03, .03, .072), A(.02, .024, .01), c('#ffffff'), e, n=2, glow=True); m.mesh(tube([q + A(-.14, .15 + s_ * .03, .03), q + A(0, .17, .05), q + A(.14, .15 - s_ * .03, .03)], [.02, .035, .02], 6, 8), c('belly', -.45, 'fur'), 'chest')
    P = [bc + A(math.sin(t) * .3 - .04, -.12 - math.cos(t) * .17, S[2] + .03) for t in np.linspace(-1.25, 1.25, 11)]; m.mesh(tube(P, .028, 7, 22), c('eye', 0, 'gloss'), 'chest'); [m.mesh(pillow([(-.05, .03), (.05, .03), (.035, -.09), (-.035, -.09)], .025, .04), wh, 'chest', bc + A(x - .04, -.27 + .1 * abs(x) , S[2] + .04)) for x in (-.09, .08)]
    rnd = u.rnd
    for i in range(8): t = 2.2 + i * .62; q = bc + A(math.cos(t) * r * .78, math.sin(t) * r * .78, S[2] + .005); ball(u, q, A(1, 1, .4) * rnd.uniform(.05, .1), c('belly', -.1, 'fur'), 'chest', n=3); i % 3 == 0 and (rod(u, q, q + A(.0, .02, .1), .014, c('extra', 0), 'chest', 5), ball(u, q + A(0, .03, .12), A(.045, .03, .045), c('accent', 0, 'gloss'), 'chest', n=3))
    m.mesh(star2m(.13), c('accent', 0, 'gloss'), 'chest', bc + A(-.3, .33, S[2] + .03), rz(.3))
    for s in (1, -1): q = bc + A(s * r * .4, -r * .82, S[2]); m.mesh(tube([q, q + A(s * .02, -.1, .05), q + A(s * .01, -.2, .02)], [.05, .03, .012], 7, 8), c('body_c', .15, 'gloss'), 'chest')
def x_chilly(u):
    """icicles under the belly, snow on the back, a frozen bell"""
    c, m = u.c, u.m; a, b, r = u.bodyline; ice = c('accent', .2, 'gloss'); sn = c('#ffffff', 0, 'fur'); rnd = u.rnd
    for i, t in enumerate(np.linspace(-.1, 1.1, 8)): q = lerp(a, b, t); [(lambda p, n: p is not None and p[1] > a[1] - r * 1.25 and .12 < t < .88 and m.mesh(spike(rnd.uniform(.14, .26), .045, 6, 3), ice, 'body' if t < .5 else 'chest', p + A(0, .03, 0), rx(pi)))(*m.hit(q + A(s * r * .3, -1.2, 0), UP)) for s in (1, -1)]
    for i in range(16): t = i / 15; q = lerp(a, b, t * 1.1 - .05); p, n = m.hit(q + A(r * .62 * math.sin(i * 2.4), 1.4, 0), A(0, -1, 0)); p is not None and p[1] < u.head_c[1] and ball(u, p - A(0, .02, 0), A(.15, .07, .15) * rnd.uniform(.8, 1.2), sn, 'body' if t < .5 else 'chest', n=3)
    [m.mesh(K.gem_mesh(.05, .15), ice, 'body', lerp(a, b, .1 + .3 * i) + A(.05 * (-1) ** i, r * 1.1, 0), rz(.3 * (-1) ** i), flat=True) for i in range(3)]
    K.wrap(u, u.neck[0], u.neck[1], .03, c('#3a5a9a', 0, 'cloth'), 'neck'); q = vec(u.neck[0]) + A(0, -.16, u.neck_r + .07); m.mesh(lathe([(0, .08), (.05, .07), (.075, -.03), (.1, -.08), (0, -.07)], 16), c('#ffd24a', 0, 'metal'), 'neck', q)
def x_basher(u):
    """sweatband, gym vest, and a dumb-bell used as a door knocker"""
    c, m = u.c, u.m; K.wrap(u, u.head_c + A(0, u.hr[1] * .5, 0), UP, .045, c('extra', 0, 'cloth'), 'head'); [K.wrap(u, h - d * .13, d, .04, c('extra', 0, 'cloth'), b, .5) for h, d, b, r in (u.handL, u.handR)]
    h, b, up, R = hand_frame(u, 'R', -.9, .1); st = c('#3a3e4e', 0, 'metal'); rod(u, h - up * .3, h + up * .3, .035, c('#b8c4d6', 0, 'metal'), b)
    for s in (1, -1):
        for k, (w, y) in enumerate(((.22, .3), (.17, .4))): m.mesh(lathe([(0, .045), (w * .85, .045), (w, .025), (w, -.025), (w * .85, -.045), (0, -.045)], 20), st if k == 0 else c('accent', 0, 'gloss'), b, h + up * y * s, R)
    p = u.back; [m.mesh(spike(.16, .05, 6, 3, .2), c('body_c', -.25, 'bone'), bn, q, frame(n)) for q, n, bn, k in p[:4]]
def x_virtuoso(u):
    """a ruff, a bow tie, and a very long tongue held like an instrument"""
    c, m = u.c, u.m; r = u.hr; mz, n = u.head_hit(0, -14); tg = c('accent', 0, 'gloss'); b = m.bone('jaw', mz, 'head')
    K.decal(u, mz, n, lambda a: K.ellipse_r(r[0] * .6, r[1] * .34)(a), c('#3a1020'), 'head', UP, off=.012, segs=26)
    m.mesh(tube([mz - A(0, 0, .06), mz + A(.02, -.08, .2), mz + A(.2, -.2, .42), mz + A(.36, .02, .5), mz + A(.3, .24, .44), mz + A(.14, .16, .5), mz + A(.2, .04, .56)], [.11, .1, .08, .07, .065, .055, .06], 9, 34, .55), tg, b); ball(u, mz + A(.2, .03, .57), .075, c('accent', -.15, 'gloss'), b, n=3); [ball(u, mz + A(*q), .024, c('#c8ff5a'), b, n=2, glow=True) for q in ((.2, -.12, .44), (.4, .05, .5), (.31, .3, .44), (.12, .12, .55))]
    N = u.neck[0] + A(0, .02, .1); W = u.neck_r * 1.02
    for i in range(20): t = tau * i / 20; d = A(math.sin(t), 0, math.cos(t)); m.mesh(pillow([(-.075, 0), (-.05, .2), (.05, .2), (.075, 0)], .035, .06), c('#fff6ea', -.08 * (i % 2), 'cloth'), 'chest', N + d * W * .86 + A(0, -.05, 0), frame(norm(d + UP * .12 * (-1) ** i), UP))
    q, nn = front(u, 0, u.chest[1] + .02); [m.mesh(pillow([(0, 0), (s * .15, .08), (s * .15, -.08)], .04, .05), c('#1a1216', 0, 'cloth'), 'chest', q + A(0, .0, .03)) for s in (1, -1)]; ball(u, q + A(0, 0, .05), .04, c('extra', 0, 'gloss'), 'chest', n=2)
def x_slime(u):
    """what it had for lunch: a trainer, a fork, a set of keys, somebody's glasses"""
    c, m = u.c, u.m; c0 = vec(u.chest); r = u.girth; bn = m.bone('orbit', c0, 'chest'); S = lambda yaw, pit, k=1.: (lambda d: (lambda p, n: (p - n * .015 * k, n))(*m.hit(c0 + d * 2, -d)))(A(math.sin(yaw) * math.cos(pit), math.sin(pit), math.cos(yaw) * math.cos(pit)))
    p, n = S(.95, .5); R = frame(norm(n + A(.4, .2, 0)), UP); brick(u, p, A(.09, .07, .17), c('extra', 0, 'gloss'), 'chest', R, 4., 4); brick(u, p - R @ A(0, .06, 0), A(.095, .03, .18), c('#e84a3a', 0, 'gloss'), 'chest', R, 5.)
    p, n = S(-.95, .45); up = norm(n + A(-.2, .7, 0)); rod(u, p - up * .1, p + up * .3, .022, c('#c4ccd8', 0, 'metal'), 'chest'); [rod(u, p + up * .28 + A(x, 0, 0), p + up * .46 + A(x, 0, 0), .014, c('#c4ccd8', 0, 'metal'), 'chest', 5) for x in (-.05, 0, .05)]; brick(u, p + up * .28, A(.065, .02, .02), c('#c4ccd8', 0, 'metal'), 'chest')
    p, n = S(.2, 1.25); hoop(u, p + A(0, .08, 0), .08, .02, c('#ffc93a', 0, 'metal'), 'chest', rx(pi / 2)); [ball(u, c0 + A(math.sin(t) * r * 1.0, .2 + .12 * (i % 3), math.cos(t) * r * .95), .045 + .02 * (i % 2), c('belly', .2), bn, n=2, glow=True) for i, t in enumerate(np.linspace(0, tau, 8)[:-1])]
    for i, (y, pt) in enumerate(((-.5, .95), (.5, .1), (-1.5, .2), (2.4, .5), (1.6, .8))): p, n = S(y, pt); ball(u, p, .07 + .025 * (i % 2), c('belly', .1, 'gloss'), 'chest', n=3)
def x_knight(u):
    """a dented helmet with a plume, a crest with a sausage on it, a mace"""
    c, m = u.c, u.m; W = u.hr[0]; me = c('#aab4c6', 0, 'metal'); go = c('extra', 0, 'metal'); p, n = u.head_hit(0, 88); b = m.bone('top', p, 'head'); T = p - UP * .16
    m.mesh(lathe([(0, W * .68), (W * .5, W * .6), (W * .88, W * .3), (W * 1.04, -.06), (W * 1.0, -.08)], 26), me, b, T, rx(-.16)); m.mesh(lathe([(W * 1.0, -.02), (W * 1.09, -.03), (W * 1.09, -.1), (W * 1.0, -.1)], 26), go, b, T, rx(-.16)); m.mesh(tube([T + A(0, W * .62, .06), T + A(0, W * 1.25, -.02), T + A(0, W * 1.25, -.3), T + A(0, W * .5, -.52)], [.05, .12, .11, .03], 8, 16), c('accent', 0, 'feather'), b)
    q, nn = front(u, 0, lerp(u.hip[1], u.sh[1], .45)); m.mesh(pillow([(-.17, .16), (0, .19), (.17, .16), (.15, -.08), (0, -.2), (-.15, -.08)], .04, .07), c('accent', 0, 'gloss'), 'chest', q + A(0, 0, .02)); m.mesh(tube([q + A(-.09, .05, .075), q + A(0, .0, .09), q + A(.09, .05, .075)], .035, 7, 9), go, 'chest'); [ball(u, u.sh + A(s * u.o['w'] * 1.15, .02, 0), A(.17, .13, .17), me, 'arm.' + S, n=4) for s, S in ((1, 'L'), (-1, 'R'))]
    h, bn, up, R = hand_frame(u, 'R', .55, -.1); rod(u, h - up * .2, h + up * .5, .035, c('#6a4a2a', 0, 'wood'), bn); C = h + up * .6; ball(u, C, .13, c('#7a8698', 0, 'metal'), bn, n=5); [m.mesh(spike(.11, .04, 6, 2), go, bn, C + d * .11, frame(d)) for d in (norm(A(x, y, z)) for x in (-1, 0, 1) for y in (-1, 0, 1) for z in (-1, 0, 1) if abs(x) + abs(y) + abs(z) in (1, 3))]
    h, d, bn, r = u.handL; R = frame(norm(A(.35, .1, 1)), UP); m.mesh(lathe([(0, .09), (.09, .08), (.11, .03), (.27, .02), (.3, -.02), (0, -.03)], 26), lambda V: np.where(np.hypot(V[:, 0], V[:, 2]) > .26, go, np.where(np.hypot(V[:, 0], V[:, 2]) < .1, go, c('accent', 0, 'gloss'))), bn, h + A(.03, .02, .1), R)
def x_courtesan(u):
    """a powdered wig with a ship's worth of curls, pearls, a fan, and a dress with its own postcode"""
    c, m = u.c, u.m; wg = c('#fff2f8', 0, 'fur'); go = c('extra', 0, 'metal'); W = u.hr[0]; p, n = u.head_hit(0, 88); b = m.bone('top', p, 'head'); T = p - UP * .1
    [ball(u, T + A(x * W, y * W, z * W), r * W, wg, b, n=4) for x, y, z, r in ((0, .25, -.15, .8), (0, .85, -.2, .62), (0, 1.35, -.25, .45), (.62, .05, -.15, .4), (-.62, .05, -.15, .4), (.42, .75, .05, .3), (-.42, .75, .05, .3), (0, 1.7, -.28, .24))]
    for s in (1, -1): [ball(u, T + A(s * W * (.98 + .02 * i), -.12 - .15 * i, -.06), A(.085, .075, .085), wg, 'head', n=3) for i in range(3)]
    m.mesh(star2m(.1), go, b, T + A(.12, W * .8, W * .5)); m.mesh(tube([T + A(-.2, W * 1.0, .1), T + A(-.4, W * 1.55, .0), T + A(-.3, W * 2.0, -.2)], [.02, .07, .012], 7, 12, .35), c('accent', .2, 'feather'), b)
    for i, t in enumerate(np.linspace(-1.2, 1.2, 9)): q, nn = m.hit(u.sh + A(math.sin(t) * 2, .02 - .05 * math.cos(t), math.cos(t) * 2), -A(math.sin(t), 0, math.cos(t))); q is not None and ball(u, q + nn * .02, .042, c('#fff8ee', 0, 'gloss'), 'chest', n=3)
    yb = .07; Wd = u.o['w'] * 1.14 * 1.25 * u.o['robe']
    for k, (y, f) in enumerate(((.12, 1.02), (.3, .84))):
        for i in range(18): t = tau * i / 18 + k * .17; d = A(math.sin(t), 0, math.cos(t)); p_, nn = m.hit(A(0, y, 0) + d * 2.4, -d); p_ is not None and ball(u, p_, A(.09, .07, .05), c('extra' if k else 'accent', .35 if not k else 0, 'cloth'), 'body', frame(UP, d), n=3)
    h, bn, up, R = hand_frame(u, 'L', .1, .4)
    for i, t in enumerate(np.linspace(-1.05, 1.05, 9)): m.mesh(pillow([(-.02, 0), (-.055, .36), (0, .4), (.055, .36), (.02, 0)], .012, .06), c('accent' if i % 2 else 'extra', .1, 'cloth'), bn, h + A(0, .02, .03), R @ rz(-t))
def x_trolley(u):
    """a wire basket with teeth, a child seat with a grudge, one wheel that has its own plans"""
    c, m = u.c, u.m; bc, S = u.box; w = c('extra', 0, 'metal'); rd = c('accent', 0, 'gloss'); y0 = bc[1] + .04; H = .62; top = lambda s, z: A(s * .47, y0 + H + .05 * z, z * .78 + .04); bot = lambda s, z: A(s * .34, y0, z * .56)
    b = m.bone('jaw', A(0, y0, -.4), 'chest')
    for s in (1, -1):
        for z in np.linspace(-1, 1, 8): rod(u, bot(s, z), top(s, z), .018, w, 'chest', 6)
        for k in (.33, .66, 1.): m.mesh(tube([lerp(bot(s, -1), top(s, -1), k), lerp(bot(s, 1), top(s, 1), k)], .02 if k < 1 else .032, 6, 5), w, 'chest')
        for z in np.linspace(-.9, .95, 8): m.mesh(spike(.17, .05, 6, 2), c('#fff6e0', 0, 'bone'), 'chest', top(s, z) + A(0, 0, 0), rz(s * .5))
    for z, n_ in ((1, 6), (-1, 6)):
        for x in np.linspace(-1, 1, n_): rod(u, bot(1, z) * A(x, 1, 1), top(1, z) * A(x, 1, 1), .018, w, 'chest', 6)
        for k in (.33, .66, 1.): m.mesh(tube([lerp(bot(-1, z), top(-1, z), k), lerp(bot(1, z), top(1, z), k)], .02 if k < 1 else .032, 6, 5), w, 'chest')
    [m.mesh(spike(.24, .06, 6, 2), c('#fff6e0', 0, 'bone'), 'chest', top(x, 1.) * A(1, 1, 1), rx(.35)) for x in (-.75, -.25, .25, .75)]
    h0 = top(1, -1) + A(0, .1, -.12); m.mesh(tube([top(1, -1), h0, h0 * A(-1, 1, 1), top(-1, -1)], .045, 8, 18), rd, 'chest'); m.mesh(tube([h0 * A(.7, 1, 1), h0 * A(-.7, 1, 1)], .06, 9, 6), rd, 'chest')
    f = A(0, y0 + H * .62, .72); 
    for s in (1, -1):
        e = m.bone('eye.' + ('L' if s > 0 else 'R'), f + A(s * .2, .0, .0), 'chest'); m.mesh(lathe([(0, .1), (.13, .09), (.17, .02), (.17, -.05), (0, -.06)], 20), c('#1a1620', 0, 'gloss'), e, f + A(s * .2, .02, 0), rx(pi / 2)); ball(u, f + A(s * .2, .02, .08), A(.115, .115, .05), c('eye', .1), e, n=4, glow=True); ball(u, f + A(s * .18, .02, .125), A(.03, .08, .02), c('#1a1216', 0, 'gloss'), e, n=2); brick(u, f + A(s * .2, .19, .06), A(.16, .035, .05), rd, 'chest', rz(s * .35))
    [ball(u, A(*p), r, c(k, 0, mt), 'chest', n=4) for p, r, k, mt in (((.1, y0 + .16, .1), A(.17, .13, .15), '#7ac84a', 'leaf'), ((-.16, y0 + .16, -.2), A(.13, .15, .13), '#e8503a', 'gloss'), ((.14, y0 + .18, -.3), A(.12, .16, .1), '#ffd84a', 'gloss'))]; m.mesh(tube([(-.2, y0 + .1, .2), (-.1, y0 + .5, .15), (.0, y0 + .82, .1)], [.07, .075, .05], 8, 10), c('#d89a4a', 0, 'bone'), 'chest')
def x_skip(u):
    """a yellow skip worn like a snail wears a house, full of other people's sofas"""
    c, m = u.c, u.m; ye = c('accent', 0, 'metal'); dk = c('accent', -.3, 'metal'); wh = c('#fff2d2', 0, 'gloss'); bk = c('#1a1620', 0, 'gloss'); o = u.sh + A(0, .0, -u.o['d'] - .32); Rk = rx(-.42); J = lambda x, y, z: o + Rk @ A(x, y, z); W, H, D = .82, .5, .5
    q = lambda k, y: [J(s * W * k, y, z * D * k) for s, z in ((1, 1), (-1, 1), (-1, -1), (1, -1))]; lo, hi = q(.68, -.35), q(1.05, H)
    for i in range(4):
        a, b, d, e = lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]; G_ = [[lerp(lerp(a, b, s), lerp(e, d, s), t) for s in np.linspace(0, 1, 9)] for t in np.linspace(0, 1, 7)]; m.mesh(sheet(G_, .07), ye, 'chest', keep=True); m.mesh(tube([e, lerp(e, d, .5), d], .065, 8, 8), dk, 'chest')
        for s in (.2, .5, .8): m.mesh(tube([lerp(a, b, s), lerp(lerp(a, b, s), lerp(e, d, s), .95)], .045, 6, 5), dk, 'chest')
    G_ = [[lerp(lerp(lo[0], lo[1], s), lerp(lo[3], lo[2], s), t) for s in np.linspace(0, 1, 5)] for t in np.linspace(0, 1, 5)]; m.mesh(sheet(G_, .07), dk, 'chest', keep=True)
    # the rubbish: a sofa arm, a telly, a lamp, bags, a toilet seat
    brick(u, J(-.35, .62, 0), A(.34, .2, .3), c('extra', 0, 'cloth'), 'chest', Rk @ rz(.3), 5., 5); brick(u, J(-.6, .82, .05), A(.12, .3, .3), c('extra', -.12, 'cloth'), 'chest', Rk @ rz(.3), 5., 4); brick(u, J(.4, .75, .1), A(.28, .23, .18), c('#4a3a44', 0, 'wood'), 'chest', Rk @ rz(-.35), 9., 4); brick(u, J(.4, .75, .27), A(.21, .17, .03), c('#9af0d8', 0), 'chest', Rk @ rz(-.35), 6., 4, glow=True); [rod(u, J(.45, .95, .1), J(.45 + x, 1.4, .05), .016, c('#c4ccd8', 0, 'metal'), 'chest', 5) for x in (-.16, .22)]
    [ball(u, J(*p), r, c('#2e2a38', 0, 'gloss'), 'chest', n=4) for p, r in (((.0, .6, .3), A(.24, .22, .2)), ((.66, .5, -.2), A(.2, .22, .22)), ((-.05, .6, -.3), A(.26, .24, .2)))]; hoop(u, J(.05, .95, -.05), .17, .05, wh, 'chest', Rk @ rx(1.1), 24, 8); rod(u, J(-.15, .6, -.1), J(-.2, 1.35, -.2), .025, c('#d8a23a', 0, 'metal'), 'chest'); m.mesh(lathe([(.09, .2), (.11, .2), (.24, -.08), (.22, -.08)], 18), c('#ff5a7a', 0, 'cloth'), 'chest', J(-.2, 1.35, -.2), Rk @ rz(.2))
    for s in (1, -1): S = 'L' if s > 0 else 'R'; P = [u.sh + A(s * .34, .22, -.38), u.sh + A(s * .36, .24, .1), u.sh + A(s * .33, -.12, .42), u.sh + A(s * .36, -.45, .3)]; m.mesh(tube(P, .06, 7, 16, .5), c('#c8743a', 0, 'leather'), 'chest')
    h, b, up, R = hand_frame(u, 'R', -.15, .25); C = h + up * .1 + A(0, 0, .12); brick(u, C + A(0, .32, 0), A(.3, .36, .24), c('#e8e4ea', 0, 'gloss'), b, rz(.2), 9., 5); hoop(u, C + A(-.02, .3, .26), .17, .035, c('#8a94a4', 0, 'metal'), b, rx(pi / 2), 26, 7); ball(u, C + A(-.02, .3, .24), A(.15, .15, .04), c('#2a3a5a', 0, 'gloss'), b, n=4)
    p, n = u.head_hit(-20, 70); m.mesh(lathe([(0, .3), (.1, .28), (.17, .1), (.2, 0), (0, 0)], 16), c('#ff7a2a', 0, 'gloss'), 'head', p - n * .04, frame(n) @ rz(.2)); m.mesh(lathe([(.125, .2), (.165, .11), (.18, .1), (.14, .21)], 16), wh, 'head', p - n * .04, frame(n) @ rz(.2))
def x_dozer(u):
    """the gaffer sits in a steam dozer with a grinning blade and saws for hands"""
    c, m = u.c, u.m; ye = c('accent', 0, 'metal'); dk = c('extra', 0, 'metal'); br = c('#c98a3a', 0, 'metal'); wh = c('#fff6e0', 0, 'gloss'); hard_hat(u, '#fff2d2', 1.02); y = -.02
    brick(u, A(0, .3, -.12), A(.52, .26, .62), ye, 'move', None, 9., 6); brick(u, A(0, .55, -.12), A(.56, .05, .66), dk, 'move', None, 9., 5)
    for s in (1, -1):
        P = [(s * .66, .08, .5), (s * .66, .2, .72), (s * .66, .42, .6), (s * .66, .44, -.6), (s * .66, .2, -.8), (s * .66, .06, -.62)]; m.mesh(tube(P, .13, 8, 48, 1., True), dk, 'move')
        for z in (-.52, -.05, .42): m.mesh(lathe([(0, .1), (.1, .09), (.17, .05), (.17, -.05), (0, -.08)], 18), br, m.bone('wheel.%d%s' % (int(z * 2 + 1), 'LR'[s < 0]), A(s * .68, .24, z), 'move'), A(s * .68, .24, z), rz(-s * pi / 2))
        for i in range(12): t = i / 12; C_ = curve([vec(p) for p in P + P[:1]], 13)[i]; brick(u, C_, A(.16, .05, .05), c('extra', -.3, 'metal'), 'move', rx(0), 8., 2)
        q = A(s * .5, .72, -.55); rod(u, q, q + A(0, .75 + .12 * s, 0), .08, dk, 'move'); m.mesh(lathe([(.07, 0), (.13, .06), (.12, .14), (.07, .1)], 14), br, 'move', q + A(0, .75 + .12 * s, 0)); bn = m.bone('orbit', q, 'move'); [ball(u, q + A(.05 * j * s, 1. + .2 * j + .12 * s, -.05 * j), .1 + .035 * j, c('#d8d4e0', .1 * j), bn, n=3) for j in range(3)]
        a = A(s * .42, .42, .5); e = A(s * .72, .55, .95); m.mesh(tube([a, lerp(a, e, .5) + A(0, .12, 0), e], .055, 7, 9), br, 'move'); sb = m.bone('orbit2', A(0, .55, 1.), 'move') if 0 else 'move'; m.mesh(pillow([(math.cos(t) * r_, math.sin(t) * r_) for t, r_ in ((tau * k / 28, .25 if k % 2 else .32) for k in range(28))], .02, .08), c('#dfe6f0', 0, 'metal'), sb, e, rx(pi / 2 * .0) @ ry(s * .3)); ball(u, e, A(.07, .07, .05), br, sb, n=3)
    G_ = [[A(x * .72, .06 + .62 * t, .86 + .2 * (2 * t - 1) ** 2 - .08 * (1 - x * x)) for x in np.linspace(-1, 1, 13)] for t in np.linspace(0, 1, 9)]; m.mesh(sheet(G_, .07), ye, 'move', keep=True); m.mesh(tube([g_ + A(0, .01, 0) for g_ in G_[-1]], .045, 7, 20), dk, 'move')
    for i, x in enumerate(np.linspace(-.6, .6, 7)): z = .93 - .08 * (1 - (x / .72) ** 2); m.mesh(spike(.16, .07, 6, 2), wh, 'move', A(x, .38, z), rx(pi)); i < 6 and m.mesh(spike(.13, .06, 6, 2), wh, 'move', A(x + .1, .16, z + .05), None)
    [(ball(u, A(s * .3, .55, .93), A(.12, .1, .05), c('#fff8a0'), 'move', n=4, glow=True), brick(u, A(s * .3, .67, .97), A(.15, .03, .04), dk, 'move', rz(s * .3))) for s in (1, -1)]
    for k in m.bones:   # sit the gaffer on top
        if k not in ('root', 'move') and not k.startswith(('wheel', 'orbit')): pass
    h, b, up, R = hand_frame(u, 'R', -.2, .2); m.mesh(lathe([(.03, -.12), (.05, .0), (.15, .32), (.17, .33), (.13, .3), (.02, .0)], 18), c('#ff3d5a', 0, 'gloss'), b, h, R)
def x_trainer(u):
    """a whistle, a headset, a bar with two flaming kettlebells, and a neck that is all vein"""
    c, m = u.c, u.m; pk = c('accent', 0, 'cloth'); ye = c('extra', 0, 'cloth'); st = c('#343a4c', 0, 'metal')
    for s in (1, -1): P = [front(u, s * (.2 + .06 * k), y)[0] for k, y in enumerate(np.linspace(u.sh[1] + .02, u.hip[1] + .06, 8))]; m.mesh(tube([p + A(0, 0, .012) for p in P if p is not None], .05, 7, 18), pk, 'chest'); P = [m.hit(A(s * (.2 - .02 * k), y, -3), A(0, 0, 1))[0] for k, y in enumerate(np.linspace(u.sh[1] + .02, u.hip[1] + .06, 8))]; m.mesh(tube([p - A(0, 0, .012) for p in P if p is not None], .05, 7, 18), pk, 'chest')
    K.wrap(u, u.hip + A(0, .12, 0), UP, .07, ye, 'body'); K.wrap(u, u.head_c + A(0, u.hr[1] * .55, 0), UP, .045, ye, 'head'); q, n = front(u, 0, u.hip[1] + .13); m.mesh(star2m(.13), c('#ffc93a', 0, 'metal'), 'body', q + A(0, 0, .08))
    for s in (1, -1): p, n = u.m.hit(vec(u.sh) + A(s * 1., .14, .12), A(-s, 0, 0)); m.mesh(tube([u.sh + A(s * .1, .02, .2), u.sh + A(s * .13, .12, .22), u.sh + A(s * .1, .22, .22), u.sh + A(s * .15, .32, .2)], .03, 7, 14), c('#ff5a4a', .1), 'chest', glow=True)
    q, n = front(u, 0, u.sh[1] - .2); m.mesh(tube([q + A(-.2, .22, -.02), q + A(0, .02, .05), q + A(.2, .22, -.02)], .014, 5, 12), c('#f4efe6', 0, 'cloth'), 'chest'); ball(u, q + A(0, -.02, .07), A(.065, .06, .05), c('#ffc93a', 0, 'metal'), 'chest', n=3); brick(u, q + A(.07, .01, .07), A(.05, .025, .03), c('#ffc93a', 0, 'metal'), 'chest')
    def bell(at, bone, k):
        ball(u, at, .24 * k, st, bone, n=6); m.mesh(tube([at + A(-.12, .17, 0) * k, at + A(-.13, .38, 0) * k, at + A(.13, .38, 0) * k, at + A(.12, .17, 0) * k], .04 * k, 7, 16), st, bone); [K.flame(u, bone, at + A(math.sin(t) * .17, .06, math.cos(t) * .17) * k, norm(A(math.sin(t) * .35, 1, math.cos(t) * .35)), .42 * k, .11 * k) for t in np.linspace(0, tau, 6)[:-1]]; m.mesh(lathe([(0, .02), (.12, .015), (.13, 0), (0, -.01)], 18), pk, bone, at + A(0, 0, .23) * k, rx(pi / 2), k)
    h, d, b, r = u.handL; bell(h + A(.0, -.0, .02) + A(0, .2, 0), b, 1.15); h, d, b, r = u.handR; bell(h - A(0, .36, -.05), b, 1.)
    for i, (q, n, bn, k) in enumerate(u.back): m.mesh(spike(.2, .06, 6, 3, .2), c('body_c', -.25, 'bone'), bn, q, frame(n))
def x_ballroom(u):
    """a dance that would not stop: boars in their best clothes, rolled into one"""
    c, m = u.c, u.m; bc, S = u.box; rb = m.bone('wheel.0', bc, 'chest'); R_ = .8; hats = ['crown', 'wig', 'top', 'helm', 'wig', 'top', 'helm', 'wig', 'top', 'wig', 'helm', 'top', 'wig', 'top']; N = 14
    cl = ['#7a4ad8', '#c83a6a', '#2b2f4c', '#3aa88a', '#e8b03a', '#4a7ad8']; first = [(0., .1), (.95, .35), (-.95, .3), (.5, -.55), (-.55, -.5), (.35, 1.0), (-.45, .95), (1.9, .1), (-1.9, .15), (2.6, .7), (-2.6, -.3), (3.1, .15), (1.6, -.6), (-1.6, .95)]
    for i, (yaw, pit) in enumerate(first):
        d = A(math.sin(yaw) * math.cos(pit), math.sin(pit), math.cos(yaw) * math.cos(pit)); k = 1.12 if i == 0 else .82; mug(u, bc + d * (R_ + .1), k, yaw, -pit * .8, rb, hats[i], q=5 if i < 4 else 3); ball(u, bc + d * (R_ - .12), A(.4, .4, .36) * k, c(cl[i % 6], 0, 'cloth'), rb, n=3); [ball(u, bc + d * (R_ + .02) + ry(yaw) @ (A(math.cos(t) * .33, math.sin(t) * .33, 0) * k), .09 * k, c('#fff6ea', 0, 'cloth'), rb, n=1) for t in np.linspace(0, tau, 11)[:-1] if i % 2]
    rnd = random.Random(5)
    for i in range(13):   # arms and trotters
        t = i * 2.4 + .6; e = math.asin(max(-.9, min(.95, -.7 + 1.65 * i / 12))); d = A(math.sin(t) * math.cos(e), math.sin(e), math.cos(t) * math.cos(e)); s = norm(np.cross(d, UP) + d * .2 + A(0, .4, 0)); p = bc + d * R_ * .85; q = p + d * .32 + s * .08; h = q + d * .16 + s * .2; m.mesh(tube([p, q, h], [.11, .095, .08], 6, 6), c(cl[(i * 5) % 6], 0, 'cloth'), rb); ball(u, h, .095, c('body_c', 0, 'skin'), rb, n=3); m.mesh(lathe([(.09, -.03), (.12, -.02), (.12, .04), (.09, .05)], 9), c('#fff6ea', 0, 'cloth'), rb, lerp(q, h, .7), frame(norm(h - q)))
    rod(u, bc + A(.55, .75, .5), bc + A(.95, 1.35, .75), .03, c('extra', 0, 'metal'), rb); ball(u, bc + A(.98, 1.38, .77), .07, c('extra', 0, 'metal'), rb)
EXTRA = {k[2:]: v for k, v in list(globals().items()) if k.startswith('x_')}
