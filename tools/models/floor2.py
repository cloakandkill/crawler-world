"""
CRAWLER WORLD: the creatures and bosses of Floor 2, The Deep Maze. Same recipes as floor1.py.
Kinds and levels: docs/CREATURES.md. The designs are our own.
"""
import math, random
import numpy as np
from sculpt import *
import parts as K
from props import rod, brick, ball, hoop, star, GOLD, STEEL
from floor1 import front, hand_frame, bomb
GRUB = dict(plan='blob', skin='gloss', stage=1, body=dict(r=[.44, .42, .5], drips=0, feet=0, puddle=0, flat=.05), eyes=dict(style='cute', w=.11, h=.14, yaw=24, lid=.25), nose=None, mouth='o')
MONSTERS = {
 'brindle_grub': dict(GRUB, size=1.25, look=dict(body_c='#e8c890', belly='#fff0d0', accent='#3a8ae0', extra='#ffb02a', eye='#2a1a1a'), extra='grub'),
 'cow_tailed_grub': dict(GRUB, size=1.6, look=dict(body_c='#f6efe4', belly='#ffc8c0', accent='#3a2c34', extra='#ffc93a', eye='#2a1a1a'), nose='pig*.8@#ff9aa8', mouth='smile+buck', parts=['horns:small*.9@#f4e6c8', 'ears:cow*.9'], marks=['patches@#3a2c34'], extra='cowgrub'),
 'brindled_vespa': dict(plan='bug', skin='gloss', size=2.1, stage=2, maxWide=2.8, look=dict(body_c='#ffc21a', belly='#fff0b0', accent='#e8304a', extra='#c8f0ff', eye='#1a1020'), body=dict(head=[.32, .28, .3], th=.27, abd=[.27, .5], up=.35, hover=.45, legr=.035),
    eyes=dict(style='slit', w=.12, h=.13, iris='#7af03a', lid=.25, tilt=.4), nose=None, mouth='grin', parts=['wings:bug*1.2@extra'], marks=['bands@#2a1c2c'], extra='vespa'),
 'mind_horror': dict(plan='octo', skin='gloss', size=2.0, stage=1, look=dict(body_c='#f08ab8', belly='#ffd0e0', accent='#8af0ff', extra='#7a3aa8', eye='#fff04a'), body=dict(head=[.46, .4, .44], arms=7, armr=.055, reach=.4, curl=1.3),
    eyes=dict(style='glow', w=.1, h=.12, iris='#fff04a', tilt=.35, pitch=-8), nose=None, mouth='none', extra='mind'),
 'danger_dingo': dict(plan='quad', skin='fur', size=1.95, stage=1, look=dict(body_c='#e09a4a', belly='#ffe8c0', accent='#d8ff2a', extra='#ff4a2a', eye='#3a2010'), body=dict(len=.66, r=.29, chest=1.12, hip=.9, leg=.38, legr=.07, neck=.2, nang=52, head=[.3, .26, .29], snout=[.22, .12, .06], foot='paw'),
    eyes=dict(style='slit', w=.075, h=.085, iris='#ffe04a', lid=.25, tilt=.4), nose='button', mouth='jagged', parts=['ears:wolf*1.35', 'tail:bushy*.9', 'claws*.7'], marks=['belly'], extra='dingo'),
 'kobold': dict(plan='biped', skin='scales', size=1.8, stage=1, look=dict(body_c='#c8483a', belly='#ffd08a', accent='#3a6ad0', extra='#c8d2e0', eye='#ffe04a'), body=dict(head=[.35, .29, .34], snout=[.2, .13, .06, 1.1], h=.38, w=.24, d=.2, leg=.15, legr=.085, arm=.36, armr=.065, hand=.1, foot='claw', pose=['fists', 'cheer'], hunch=.1, belly=.9), wear=dict(top='#8a6a4a cloth', bottom='#4a3a5a cloth', sleeves='body_c scales'),
    eyes=dict(style='slit', w=.095, h=.1, iris='#ffe04a', lid=.15, tilt=.2), nose='holes', mouth='smile+one', parts=['tail:lizard*.9', 'horns:small*.9@#fff0d0'], extra='kobold'),
 'clurichaun': dict(plan='biped', skin='skin', size=1.7, stage=1, look=dict(body_c='#f0b48a', belly='#ffd8b8', accent='#3aa85a', extra='#ff7a2a', eye='#2a6a4a'), body=dict(head=[.42, .37, .37], h=.34, w=.27, d=.25, waist=1.12, leg=.11, legr=.08, arm=.34, armr=.065, hand=.095, foot='curl', pose=['cheer', 'fwd'], belly=1.15, tilt=.0), wear=dict(top='#3aa85a cloth', bottom='#6a4a9a cloth', shoes='#7a3a2a leather'),
    eyes=dict(style='open', w=.085, h=.09, iris='#3aa86a', lid=.5, tilt=-.1), nose='big*.8@#ff6a5a', mouth='grin+one', parts=['ears:elf*.9', 'beard:full*.75@#ff7a2a'], extra='clurichaun'),
 'laminak': dict(plan='biped', skin='skin', size=2.25, stage=2, maxWide=2.8, look=dict(body_c='#a8d8c8', belly='#e0fff0', accent='#4a2a6a', extra='#ffb8f0', eye='#d83a8a'), body=dict(head=[.38, .36, .34], h=.46, w=.22, d=.18, waist=.8, leg=.24, legr=.07, arm=.42, armr=.058, hand=.085, foot='shoe', pose=['fwd', 'hips']), wear=dict(top='#4a2a6a cloth', bottom='#2c2040 cloth', shoes='#d83a8a gloss'),
    eyes=dict(style='slit', w=.09, h=.11, iris='#d83a8a', lid=.35, tilt=.25, lash=True), nose='tri*.6', mouth='frown', parts=['ears:elf*1.3', 'wings:fairy*1.15@extra', 'hat:bun*.9@#d83a8a'], extra='laminak'),
 'bugaboo': dict(plan='ghost', skin='fur', size=2.0, stage=1, look=dict(body_c='#5a4a9a', belly='#8a7ad0', accent='#ff9a3a', extra='#fff2dc', eye='#fff6c0'), body=dict(head=[.5, .48, .44], body=.42, style='sheet', arms=2, hem=9, arm=.36),
    eyes=dict(style='glow', w=.13, h=.17, iris='#fff6c0', tilt=-.1), nose=None, mouth='jagged', parts=['horns:imp*.8@#ff9a3a'], marks=['belly'], extra='bugaboo'),
 'sat_nag': dict(plan='quad', skin='fur', size=2.45, stage=1, look=dict(body_c='#a06a4a', belly='#f0d0a8', accent='#2ac86a', extra='#23b8ff', eye='#1a2030'), body=dict(len=.7, r=.32, chest=1.08, leg=.42, legr=.08, neck=.36, nang=62, head=[.27, .29, .3], snout=[.24, .15, .1], foot='hoof', hoofCol='#3a2c34'),
    eyes=dict(style='open', w=.08, h=.09, iris='#4a3020', lid=.55, tilt=-.15), nose='holes', mouth='smile+buck', parts=['ears:horse*1.1', 'tail:horse*1.1@#3a2c34', 'horsemane@#3a2c34'], extra='satnag'),
 'cone_crab': dict(plan='spider', skin='gloss', size=1.7, stage=2, maxWide=2.8, look=dict(body_c='#3a7ad0', belly='#a8d0ff', accent='#ff7a1a', extra='#fff2e0', eye='#fff04a'), body=dict(r=.44, abd=.4, legs=6, legr=.065, reach=.72, knee=.55, head=[.4, .26, .3], abdLift=.2),
    eyes=dict(style='none'), nose=None, mouth='frown', extra='conecrab'),
 # ---- bosses
 'the_upline': dict(plan='octo', skin='gloss', size=3.5, stage=2, maxWide=3.6, look=dict(body_c='#e85a7a', belly='#ffc0c8', accent='#ffd24a', extra='#23c8b8', eye='#fff8e0'), body=dict(head=[.5, .5, .46], arms=8, armr=.1, reach=.68, curl=1.2),
    eyes=dict(style='open', w=.12, h=.14, iris='#23c8b8', lid=.3, lash=True), nose=None, mouth='grin+row', parts=['hat:beehive*1.0@#ffd24a', 'suckers'], extra='upline'),
 'gerbil_wheel': dict(plan='quad', skin='fur', size=2.9, stage=2, maxWide=3.0, look=dict(body_c='#e0b070', belly='#fff2dc', accent='#ff2b7c', extra='#c8d2e0', eye='#ff3a3a'), body=dict(len=.42, r=.34, chest=1.05, hip=1.1, leg=.18, legr=.09, neck=.05, nang=42, head=[.42, .38, .4], snout=[.12, .14, .07], foot='paw'),
    eyes=dict(style='open', w=.13, h=.15, iris='#ff3a3a', look=(.2, .1)), nose='button*1.1@#ff8aa0', mouth='grin+buck', parts=['ears:round*1.2', 'whiskers', 'claws*1.0'], marks=['belly'], extra='wheel'),
 'dead_end': dict(plan='block', skin='stone', size=3.9, stage=2, maxWide=4.2, maxDeep=2.6, look=dict(body_c='#a8553f', belly='#c88a6a', accent='#2a6ad8', extra='#d8c8b0', eye='#ffe04a'), body=dict(size=[.86, .82, .3], legs=1, leg=.2, legr=.16, arm=.62, armr=.15, face=.02, armCol='#a8553f', handCol='#8a4434', shoeCol='#6a5a5a', legCol='#8a4434'),
    eyes=dict(style='slit', w=.13, h=.12, iris='#ffe04a', lid=.4, tilt=.3), nose=None, mouth='frown', parts=[], extra='deadend'),
 'rage_elemental': dict(plan='biped', skin='stone', size=4.4, stage=2, maxWide=4., look=dict(body_c='#3a2030', belly='#ff5a1a', accent='#ff7a1a', extra='#ffd24a', eye='#fff6a0'), body=dict(head=[.32, .28, .3], snout=[.08, .16, .08, 1.3], h=.6, w=.56, d=.4, waist=.7, leg=.2, legr=.16, arm=.62, armr=.19, hand=.22, foot='block', pose=['cheer', 'fists'], shoulders=1.35, brow=1), wear=dict(top='body_c stone', bottom='#4a5a8a cloth', sleeves='body_c stone'),
    eyes=dict(style='glow', w=.08, h=.07, iris='#fff6a0', tilt=.6), nose=None, mouth='jagged', marks=['cracks@#ff7a1a'], extra='rage'),
}
# ---------------------------------------------------------------- shared bits
def segments(u, n, r0, col, stripe, bone0='chest'):
    """a grub's body: fat rings getting smaller, on three tail bones, so it wriggles"""
    c = u.c; p = A(*u.chest); par = 'body'; out = []
    for i in range(n):
        k = 1 - .085 * i; p = p + A(.05 * math.sin(i * 1.3), -.012 * i, -r0 * .62 * k); bn = u.m.bone('tail%d' % (i // 2 + 1), p, par) if i % 2 == 0 else par; par = bn; q = A(p[0], r0 * k, p[2]); ball(u, q, A(r0 * k, r0 * k, r0 * .62 * k), col(i) if callable(col) else col, bn, n=5); out.append((q, r0 * k, bn))
        hoop(u, q + A(0, 0, r0 * .32 * k), r0 * .93 * k, .02, stripe, bn, rx(pi / 2), 24, 5)
    return out
# ---------------------------------------------------------------- creatures
def x_grub(u):
    """a grub that will not get out of its sleeping bag"""
    c, m = u.c, u.m; q, d = c('accent', 0, 'cloth'), c('accent', -.2, 'cloth'); S = segments(u, 5, .42, lambda i: q if i % 2 else d, c('extra', 0, 'cloth')); bc = A(*u.chest); r = .45
    hoop(u, bc + A(0, 0, .12), .43, .075, c('extra', 0, 'cloth'), 'chest', rx(pi / 2 - .2), 28, 8); pts = [bc + A(0, .43, .05)] + [a + A(0, b * .97, 0) for a, b, _ in S]; m.mesh(tube(pts, .022, 6, 22), c('#ffe9b0', 0, 'metal'), 'chest'); brick(u, pts[0] + A(0, .05, .12), A(.03, .02, .07), c('#ffe9b0', 0, 'metal'), 'chest')
    p, n = u.head_hit(20, 70); m.mesh(tube([p - n * .05, p + A(.02, .2, 0), p + A(.12, .28, -.05)], [.1, .07, .02], 7, 10), c('#f4f0ff', 0, 'cloth'), 'head'); ball(u, p + A(.14, .28, -.06), .055, c('extra', 0, 'cloth'), 'head')
    [ball(u, bc + A(s * .3, -.28, .36), .07, c('body_c', -.1, 'gloss'), 'chest') for s in (1, -1)]
def x_cowgrub(u):
    """same grub, better connected: a cowbell, a tail, one hoof it's very proud of"""
    c, m = u.c, u.m; wh, dk = c('body_c', 0, 'gloss'), c('accent', 0, 'gloss'); S = segments(u, 6, .43, lambda i: dk if i in (1, 4) else wh, c('#ffb0b8', 0, 'skin')); q, r, bn = S[-1]
    for a, b, k in S[:5]: [ball(u, a + A(s * b * .8, .1 - b, .05), .075, c('#ff9aa8', 0, 'skin'), k, n=3) for s in (1, -1)]
    m.mesh(tube([q + A(0, .1, -r * .5), q + A(0, .5, -r * .9), q + A(.1, .8, -r * .7), q + A(.25, .85, -r * .5)], [.045, .04, .035, .03], 7, 14), wh, bn); m.mesh(spike(.26, .1, 8), dk, bn, q + A(.22, .84, -r * .5), frame(norm(A(1, .1, .3))))
    bc = A(*u.chest); hoop(u, bc + A(0, -.05, .12), .42, .035, c('#c23a4a', 0, 'leather'), 'chest', rx(pi / 2 - .3), 26, 6); m.mesh(lathe([(0, .09), (.07, .08), (.1, -.08), (.12, -.1), (0, -.08)], 14), c('extra', 0, 'metal'), 'chest', bc + A(0, -.36, .5)); p, n = u.head_hit(0, 80); [ball(u, p + A(x, .03, z), .09, dk, 'head') for x, z in ((0, .05), (-.08, 0), (.08, .01), (0, -.08))]
def x_vespa(u):
    """half wasp, half moped, all noise: a headlamp, handlebars, mirrors, L-plate"""
    c, m = u.c, u.m; re = c('accent', 0, 'gloss'); ch = c('#dfe6f0', 0, 'metal'); bk = c('#241c30', 0, 'gloss'); p, n = u.head_hit(0, 48); m.mesh(lathe([(0, .1), (.13, .09), (.16, .0), (.1, -.1), (0, -.1)], 18), ch, 'head', p + n * .06, frame(n)); m.mesh(lathe([(0, .03), (.12, .0), (0, -.02)], 16), c('#fff6b0'), 'head', p + n * .165, frame(n), glow=True)
    t = A(*u.chest); [m.mesh(tube([t + A(s * .1, .2, .12), t + A(s * .34, .32, .2), t + A(s * .52, .28, .22)], [.03, .03, .05], 7, 10), ch if True else bk, 'chest') for s in (1, -1)]; [m.mesh(tube([t + A(s * .42, .29, .21), t + A(s * .6, .27, .23)], .05, 8, 4), bk, 'chest') for s in (1, -1)]; [(rod(u, t + A(s * .4, .3, .2), t + A(s * .46, .56, .14), .016, ch, 'chest'), ball(u, t + A(s * .48, .6, .14), A(.085, .07, .03), ch, 'chest')) for s in (1, -1)]
    ac, al, aw, d = u.abdc; d = vec(d); tip = vec(ac) - d * al; m.mesh(spike(.36, .08, 9), ch, 'tail1', tip + d * .04, frame(-d)); m.mesh(pillow([(-.33, -.02), (.33, -.02), (.3, .3), (.0, .42), (-.3, .3)], .07, .08), re, 'chest', t + A(0, -.32, .2), rx(-.35))
    brick(u, vec(ac) + A(0, .12, -aw - .05), A(.15, .13, .02), c('#fff6ea', 0, 'gloss'), 'tail1', rx(.5)); [brick(u, vec(ac) + A(x, y, -aw - .08), A(*h), c('#e0243a'), 'tail1', rx(.5)) for x, y, h in ((-.045, .12, (.018, .07, .012)), (.01, .06, (.06, .018, .012)))]
def x_mind(u):
    """a brain in a fishbowl with a gold rim, thinking about you in particular"""
    c, m = u.c, u.m; hc, hr = vec(u.head_c), vec(u.hr); fd = c('body_c>#b03a78:0.45', 0, 'gloss'); rnd = random.Random(3)
    for s in (1, -1):
        for j in range(5):
            y = .85 - .32 * j; P = []
            for i in range(9): a = .12 + 2.7 * i / 8; e = y + .16 * math.sin(i * 2.1 + j); k = math.sqrt(max(.05, 1 - min(.95, abs(e)) ** 2)); P.append(hc + A(s * math.sin(a) * k, e, math.cos(a) * k) * hr * 1.02)
            if j > 2: P = P[4:]
            m.mesh(tube(P, .05, 6, 26), fd, 'head')
    m.mesh(tube([hc + A(0, math.cos(t), math.sin(t)) * hr * 1.03 for t in np.linspace(-1.5, .75, 12)], .035, 6, 22), c('extra', 0, 'gloss'), 'head'); o = hc + A(0, -hr[1] * .72, 0); R_ = max(hr) * 1.22
    hoop(u, o, R_ * .95, .06, c('#ffc93a', 0, 'metal'), 'head', None, 34, 8); [m.mesh(tube([hc + A(math.sin(a) * R_ * math.cos(e), math.sin(e) * R_ * 1.02, math.cos(a) * R_ * math.cos(e)) for e in np.linspace(-.6, 1.45, 10)], .018, 5, 16), c('accent', .2, 'gloss'), 'head') for a in np.linspace(0, tau, 7)[:-1] + .5]; ball(u, hc + A(0, R_ * 1.05, 0), .08, c('#ffc93a', 0, 'metal'), 'head')
    ob = m.bone('orbit', (0, .3, 0), 'root'); [star(u, hc + A(math.sin(t) * R_ * 1.35, .25 * math.sin(t * 2), math.cos(t) * R_ * 1.35), .09, c('accent'), ob, ry(t), glow=True, n=4) for t in np.linspace(0, tau, 6)[:-1]]
def x_dingo(u):
    """high-visibility jacket, radio, and the look of something that has read the fire regulations"""
    c, m = u.c, u.m; hv, ora = c('accent', 0, 'cloth'), c('extra', 0, 'cloth'); a, b, r = u.bodyline; a, b = vec(a), vec(b); d = norm(b - a); R = frame(d)
    for t, col in ((.05, ora), (.3, hv), (.55, ora), (.8, hv)): p = lerp(a, b, t); K.wrap(u, p, d, .085, col, 'chest' if t > .5 else 'body', off=.02, flat=.35, only=('body',))
    [K.wrap(u, lerp(a, b, t), d, .03, c('#eef4ff', 0, 'metal'), 'chest' if t > .5 else 'body', off=.05, flat=.4, only=('body',)) for t in (.18, .68)]
    nk, nd = u.neck; hoop(u, vec(nk), u.neck_r * 1.25, .06, c('#2a2030', 0, 'leather'), 'neck' if 'neck' in m.bones else 'chest', frame(vec(nd)), 26, 7); [m.mesh(spike(.13, .04, 6), c('#dfe6f0', 0, 'metal'), 'neck' if 'neck' in m.bones else 'chest', vec(nk) + frame(vec(nd)) @ A(math.sin(t), 0, math.cos(t)) * u.neck_r * 1.3, frame(frame(vec(nd)) @ A(math.sin(t), 0, math.cos(t)))) for t in np.linspace(0, tau, 10)[:-1]]
    p = lerp(a, b, .45) + A(0, r * 1.05, 0); ball(u, p + A(0, .03, 0), A(.1, .06, .1), c('#2a2030', 0, 'gloss'), 'body'); m.mesh(lathe([(0, .16), (.06, .15), (.085, .08), (.085, 0), (0, 0)], 14), c('#ffb01a'), 'body', p + A(0, .06, 0), glow=True)
def x_kobold(u):
    """a saucepan for a hat with a lit candle on it, and a very large fork"""
    c, m = u.c, u.m; me = c('extra', 0, 'metal'); p, n = u.head_hit(0, 82); W = u.hr[0]; b = m.bone('top', p, 'head'); T = p - UP * .1; m.mesh(lathe([(W * 1.02, 0), (W * 1.06, .02), (W * .98, .28), (W * .9, .31), (0, .32)], 24), me, b, T); rod(u, T + A(-W * .95, .1, 0), T + A(-W * 2.0, .16, -.05), .035, c('#3a2c34', 0, 'gloss'), b)
    m.mesh(lathe([(0, .2), (.055, .19), (.06, 0), (.1, -.02), (0, -.02)], 12), c('#fff2d2', 0, 'gloss'), b, T + A(0, .33, 0)); K.flame(u, b, T + A(0, .54, 0), UP, .2, .06); [ball(u, T + A(x, .36, z), A(.05, .03, .05), c('#fff2d2', 0, 'gloss'), b) for x, z in ((.08, .05), (-.07, -.04))]
    h, bn, up, R = hand_frame(u, 'R', .12, .12); rod(u, h - up * .45, h + up * .75, .032, me, bn); m.mesh(pillow([(-.14, 0), (.14, 0), (.16, .16), (-.16, .16)], .03, .05), me, bn, h + up * .72, R); [rod(u, h + up * .85 + R @ A(x, 0, 0), h + up * 1.12 + R @ A(x, 0, 0), .024, me, bn) for x in (-.125, -.042, .042, .125)]
    G = u.sh; K.wrap(u, u.waist[0], UP, .05, c('accent', 0, 'leather'), 'body', off=.02, flat=.5, only=('body',)); q, _ = front(u, 0, u.waist[0][1]); brick(u, q + A(0, 0, .03), A(.07, .05, .025), c('#ffc93a', 0, 'metal'), 'body')
def x_clurichaun(u):
    """a leprechaun's cousin on a night out: a barrel, a catapult, a hat that has been sat on"""
    c, m = u.c, u.m; gr = c('accent', 0, 'cloth'); wd = c('#a8713a', 0, 'wood'); go = c('#ffc93a', 0, 'metal'); p, n = u.head_hit(0, 84); b = m.bone('top', p, 'head'); T = p - UP * .06; R = rz(.22); m.mesh(lathe([(.36, 0), (.38, .02), (.23, .04), (.21, .2), (.25, .36), (.22, .38), (0, .37)], 22), gr, b, T, R); m.mesh(lathe([(.232, .05), (.245, .05), (.24, .13), (.22, .13)], 22), c('#2a2030', 0, 'leather'), b, T, R); brick(u, T + R @ A(0, .09, .24), A(.055, .05, .02), go, b, R)
    hp = u.hip + A(0, .1, 0); m.mesh(lathe([(.33, -.2), (.4, -.02), (.4, .06), (.35, .22), (.31, .22), (.35, .0), (.3, -.2)], 24), wd, 'body', hp); [hoop(u, hp + A(0, y, 0), r_, .025, go, 'body', None, 26, 6) for y, r_ in ((-.13, .365), (.15, .385))]; [m.mesh(tube([hp + A(s * .2, .2, .3), hp + A(s * .2, .42, .24), u.sh + A(s * .16, .02, -.02), hp + A(s * .2, .2, -.3)], .022, 6, 14), c('#c23a4a', 0, 'leather'), 'chest') for s in (1, -1)]
    h, bn, up, Rh = hand_frame(u, 'R', .1, .2); J = lambda x, y, z=0: h + Rh @ A(x, y, z); rod(u, J(0, -.12), J(0, .16), .038, wd, bn); [m.mesh(tube([J(0, .14), J(s * .12, .24), J(s * .16, .42)], .034, 7, 10), wd, bn) for s in (1, -1)]; m.mesh(tube([J(.16, .4), J(.04, .34, .22), J(-.04, .34, .22), J(-.16, .4)], .016, 5, 12), c('#ff3d7f', 0, 'gloss'), bn)
    h, bn, up, Rh = hand_frame(u, 'L', .1, .3); m.mesh(lathe([(0, .14), (.09, .15), (.1, .13), (.095, -.12), (0, -.12)], 16), c('#c8d2e0', 0, 'metal'), bn, h + up * .06, Rh); ball(u, h + up * .22, A(.1, .06, .1), c('#fff6e0', 0, 'cloth'), bn)
def x_laminak(u):
    """middle management with wings: a clipboard, a headset, a lanyard, no time for this"""
    c, m = u.c, u.m; wh = c('#fff6ea', 0, 'cloth'); bk = c('#241c30', 0, 'gloss'); q, n = front(u, 0, u.sh[1] - .06); m.mesh(pillow([(-.08, .05), (.08, .05), (0, -.2)], .03, .05), wh, 'chest', q, rx(-.15)); m.mesh(tube([q + A(0, .02, .03), q + A(0, -.16, .05)], [.025, .045], 6, 6, .5), c('#d83a8a', 0, 'cloth'), 'chest')
    e = [H for H in (90, -90)]; p, n = u.head_hit(82, 5); p2, n2 = u.head_hit(-82, 5); m.mesh(tube([p + n * .02, vec(u.head_c) + A(.3, .42, 0) * 1., vec(u.head_c) + A(0, u.hr[1] * 1.12, 0), vec(u.head_c) + A(-.3, .42, 0), p2 + n2 * .02], .025, 6, 20), bk, 'head'); ball(u, p + n * .04, A(.05, .09, .09), bk, 'head'); f, fn = u.head_hit(28, -38); m.mesh(tube([p + n * .05 - A(0, .05, 0), lerp(p, f, .5) + n * .1 - A(0, .08, 0), f + fn * .05], .016, 5, 12), bk, 'head'); ball(u, f + fn * .06, .035, c('extra', 0, 'gloss'), 'head')
    h, bn, up, R = hand_frame(u, 'L', -.1, .5); o = h + up * .16; brick(u, o, A(.17, .23, .02), c('#a8713a', 0, 'wood'), bn, R); brick(u, o + R @ A(0, -.01, .025), A(.14, .19, .012), wh, bn, R); [brick(u, o + R @ A(-.02, .1 - .07 * i, .04), A(.09 - .02 * (i % 2), .012, .005), bk, bn, R) for i in range(4)]; brick(u, o + R @ A(0, .21, .03), A(.06, .03, .03), c('#c8d2e0', 0, 'metal'), bn, R); m.mesh(tube([o + R @ A(.03, -.11, .045), o + R @ A(.06, -.14, .045), o + R @ A(.11, -.06, .045)], .014, 5, 6), c('#e0243a'), bn)
def x_bugaboo(u):
    """lives under the bed, wears what it finds there: odd slippers, a nightlight, a sock on one horn"""
    c, m = u.c, u.m; hc, hr = vec(u.head_c), vec(u.hr); y0 = .16
    for s, col in ((1, '#ff7ab0'), (-1, '#5ac8f0')): q = A(s * .24, y0 - .05, .3); ball(u, q, A(.15, .1, .22), c(col, 0, 'fur'), 'body'); ball(u, q + A(0, .08, .14), .07, c('#fff6ea', 0, 'fur'), 'body')
    p, n = u.head_hit(-32, 58); m.mesh(tube([p, p + n * .2, p + n * .34 + A(-.1, .0, 0)], [.09, .085, .06], 8, 9), c('#fff2dc', 0, 'cloth'), 'head'); hoop(u, p + n * .06, .095, .02, c('accent', 0, 'cloth'), 'head', frame(n), 16, 5)
    h, d, bn, r = u.handL if hasattr(u, 'handL') else (hc + A(.6, -.3, .4), FWD, 'chest', .1); o = vec(h) + A(0, -.02, .1); m.mesh(lathe([(0, .3), (.08, .29), (.17, .16), (.15, .02), (.06, 0), (0, 0)], 16), c('#ffe28a'), bn, o + A(0, .08, 0), glow=True); m.mesh(lathe([(.0, .09), (.1, .08), (.12, 0), (0, 0)], 14), c('#ff9a3a', 0, 'gloss'), bn, o)
    [ball(u, hc + A(math.sin(t) * hr[0] * 1.02, -hr[1] * 1.0, math.cos(t) * hr[2] * 1.02), .065, c('#8a80a8', 0, 'fur'), 'chest', n=2) for t in np.linspace(0, tau, 9)[:-1]]
def x_satnag(u):
    """a horse who gives directions: a screen on its forehead, an arrow for a horn, a parcel shelf"""
    c, m = u.c, u.m; bk = c('#1c1628', 0, 'gloss'); p, n = u.head_hit(0, 62); R = frame(UP, n); n2 = norm(n * A(1, .3, 1)); R = np.stack([A(1, 0, 0), norm(np.cross(n2, A(1, 0, 0))), n2], 1); o = p + n * .1 + A(0, .06, 0); brick(u, o, A(.27, .18, .05), bk, 'head', R, p_=6.); brick(u, o + n2 * .05, A(.23, .14, .012), c('extra'), 'head', R, glow=True)
    m.mesh(pillow([(-.05, -.1), (.02, -.1), (.02, .0), (.07, .0), (-.015, .1), (-.1, .0), (-.05, .0)], .015, .04), c('#ffffff'), 'head', o + n2 * .068, R, glow=True); m.mesh(pillow([(.1, .06), (.16, 0), (.1, -.06)], .015, .04), c('accent'), 'head', o + n2 * .068, R, glow=True); m.mesh(tube([o - n2 * .05, p - n * .04], .05, 7, 4), bk, 'head')
    a, b, r = u.bodyline; a, b = vec(a), vec(b); q = lerp(a, b, .4); re = c('#e0344a', 0, 'cloth'); [K.wrap(u, lerp(a, b, t), norm(b - a), .05, re, 'body', off=.02, flat=.5, only=('body',)) for t in (.28, .52)]
    for s in (1, -1): brick(u, q + A(s * (r + .13), -.06, 0), A(.14, .2, .24), c('#c8955a', 0, 'cloth'), 'body'); brick(u, q + A(s * (r + .13), -.06, 0), A(.145, .205, .035), c('#f4e6c8', 0, 'cloth'), 'body')
    sp = q + A(0, r + .1, -.02); rod(u, sp - A(0, .12, 0), sp + A(0, .62, 0), .03, c('#c8d2e0', 0, 'metal'), 'body'); [m.mesh(pillow([(-.22 * s, -.08), (.2 * s, -.08), (.32 * s, 0), (.2 * s, .08), (-.22 * s, .08)][::s], .03, .06), c(k, 0, 'gloss'), 'body', sp + A(s * .06, y, 0), ry(.4 * s)) for s, y, k in ((1, .54, '#2ac86a'), (-1, .32, '#ff7a1a'))]
def x_conecrab(u):
    """a hermit crab that moved into the roadworks: a stack of cones, two cone claws, eyes on stalks"""
    c, m = u.c, u.m; o_, w = c('accent', 0, 'gloss'), c('extra', 0, 'gloss'); ac = u.back[2][0]; t1 = 'tail1'
    def cone(at, R, k, bone): m.mesh(lathe([(.62, -.02), (.6, .06), (.4, .1), (.32, .42), (.31, .42)], 22), o_, bone, at, R, k); m.mesh(lathe([(.33, .4), (.25, .68), (.24, .68)], 22), w, bone, at, R, k); m.mesh(lathe([(.26, .66), (.13, 1.08), (0, 1.12)], 20), o_, bone, at, R, k)
    base = A(0, .62, -.42); cone(base, rx(-.3), .95, t1); [cone(base + A(s * .45, -.06, -.12), rz(-s * .75) @ rx(-.35), .55, t1) for s in (1, -1)]; cone(base + A(0, -.05, -.48), rx(-1.25), .5, t1)
    hc, hr = vec(u.head_c), vec(u.hr)
    for s in (1, -1):
        q = hc + A(s * .14, hr[1] * .7, .1); e = q + A(s * .08, .28, .05); m.mesh(tube([q, e], .04, 7, 5), c('body_c', 0, 'gloss'), 'head'); ball(u, e + A(0, .06, 0), .115, c('#fff6d0', 0, 'gloss'), 'head', n=4); ball(u, e + A(0, .06, .075), A(.055, .06, .045), c('#160c14', 0, 'gloss'), 'head'); m.mesh(tube([e + A(-.12, .15 + s * -.04, .06), e + A(.12, .15 + s * .04, .06)], .03, 6, 5), c('body_c', -.25, 'gloss'), 'head')
        sh = A(s * .34, .42, .3); bn = m.bone('arm.' + 'LR'[s < 0], sh, 'chest'); el, hd = sh + A(s * .32, .1, .18), sh + A(s * .3, .16, .5); m.mesh(tube([sh, el, hd], [.08, .075, .09], 8, 10), c('body_c', 0, 'gloss'), bn); up = norm(A(-s * .15, .5, .85)); Rh = frame(up); [m.mesh(tube([hd, hd + Rh @ A(k * .2, .22, 0), hd + Rh @ A(k * .06, .5, 0)], [.1, .12, .02], 8, 10, .7), o_, bn) for k in (1, -1)]; [m.mesh(tube([hd + Rh @ A(k * .19, .2, 0), hd + Rh @ A(k * .17, .31, 0)], .13, 8, 4, .7), w, bn) for k in (1, -1)]
# ---------------------------------------------------------------- bosses
def x_upline(u):
    """a saleswoman with eight arms and no exit: power shoulders, pearls, bottles to sell, a pyramid she'd like to explain"""
    c, m = u.c, u.m; hc, hr = vec(u.head_c), vec(u.hr); te, go = c('extra', 0, 'cloth'), c('accent', 0, 'metal'); y = u.neck[0][1]; o = A(0, y - .13, 0); W = hr[0]
    m.mesh(lathe([(W * .62, .22), (W * .98, .16), (W * 1.12, -.02), (W * .95, -.24), (W * .7, -.26)], 28), te, 'chest', o); [ball(u, o + A(s * W * 1.05, .12, 0), A(.24, .15, .24), te, 'chest', n=4) for s in (1, -1)]; [m.mesh(pillow([(0, .2), (.2, .12), (.1, -.05), (0, -.22)] if s > 0 else [(0, .2), (0, -.22), (-.1, -.05), (-.2, .12)], .04, .06), c('extra', -.25, 'cloth'), 'chest', o + A(s * .04, .02, W * 1.02), rx(-.2)) for s in (1, -1)]
    [ball(u, o + A(math.sin(t) * W * .72, .22 - .1 * math.cos(t), math.cos(t) * W * .8), .052, c('#fff8ee', 0, 'gloss'), 'chest') for t in np.linspace(-1.5, 1.5, 13)]; q = o + A(.24, -.02, W * 1.1); m.mesh(pillow([(-.12, -.09), (.12, -.09), (0, .12)], .035, .05), go, 'chest', q); star(u, q + A(0, -.015, .04), .045, c('#fff6a0'), 'chest', glow=True)
    p, n = u.head_hit(80, 0); f, fn = u.head_hit(26, -40); bk = c('#241c30', 0, 'gloss'); ball(u, p + n * .03, A(.05, .1, .1), bk, 'head'); m.mesh(tube([p + n * .06, lerp(p, f, .5) + n * .12 - A(0, .08, 0), f + fn * .06], .018, 5, 12), bk, 'head'); ball(u, f + fn * .07, .04, go, 'head'); [m.mesh(tube([vec(u.head_hit(s * 78, -12)[0]), vec(u.head_hit(s * 78, -12)[0]) + A(s * .05, -.16, 0)], .02, 5, 4), go, 'head') for s in (1, -1)]; [m.mesh(pillow([(-.08, -.06), (.08, -.06), (0, .08)], .03, .05), go, 'head', vec(u.head_hit(s * 78, -12)[0]) + A(s * .05, -.22, 0), ry(s * .8)) for s in (1, -1)]
    for i, (s, x, yy, z, k) in enumerate(((1, .75, .55, .5, '#8aff5a'), (-1, .8, .5, .45, '#ff8ae0'), (1, 1.0, .85, -.05, '#5ad8ff'), (-1, 1.02, .9, -.1, None))):
        a = o + A(s * W * .7, -.12, .1 * (1 if z > 0 else -1)); b = o + A(s * x * .95, -.1, z * .8); h = o + A(s * x, yy * .62, z); bn = m.bone('arm.' + 'LR'[s < 0], o + A(s * W * .8, 0, .05), 'chest') if i < 2 else 'chest'; m.mesh(tube([a, b, h, h + A(-s * .1, .12, .05)], [.13, .1, .075, .05], 9, 18), c('body_c', 0, 'gloss'), bn); [ball(u, lerp(b, h, t) + A(0, 0, .07), .03, c('belly', 0, 'gloss'), bn, n=2) for t in (.3, .55, .8)]
        g = h + A(0, .04, .06)
        if k: m.mesh(lathe([(0, .5), (.05, .5), (.055, .36), (.13, .28), (.14, 0), (0, 0)], 16), c(k, 0, 'gloss'), bn, g - A(0, .1, 0)); m.mesh(lathe([(.143, .05), (.148, .05), (.148, .2), (.143, .2)], 16), c('#fff6ea', 0, 'cloth'), bn, g - A(0, .1, 0)); star(u, g + A(0, .03, .15), .05, go, bn); ball(u, g + A(0, .43, 0), .06, c('#a8713a', 0, 'wood'), bn)
        else:
            [m.mesh(lathe([(r_, 0), (r_ * .72, h_), (0, h_)], 4), c(kk, 0, 'gloss'), bn, g + A(0, yy_, 0), ry(pi / 4)) for r_, h_, yy_, kk in ((.32, .14, 0, '#ff5a4a'), (.23, .14, .15, '#ffd24a'), (.14, .16, .3, '#5ad86a'))]
def x_wheel(u):
    """a gerbil that never learned to stop, inside a wheel with spikes on the outside"""
    c, m = u.c, u.m; a, b, r = u.bodyline; o = lerp(vec(a), vec(b), .55) + A(0, .22, .04); me = c('extra', 0, 'metal'); pk = c('accent', 0, 'gloss'); w = m.bone('wheel.0', o, 'root'); R_ = 1.02; X = rz(pi / 2)
    for x in (-.52, .52): hoop(u, o + A(x, 0, 0), R_, .055, pk, w, X, 44, 8); [rod(u, o + A(x, 0, 0), o + A(x, math.cos(t) * R_, math.sin(t) * R_), .02, me, w, 5) for t in np.linspace(0, tau, 7)[:-1]] if x < 0 else None
    for i in range(22):
        t = tau * i / 22; d = A(0, math.cos(t), math.sin(t)); rod(u, o + d * R_ + A(-.52, 0, 0), o + d * R_ + A(.52, 0, 0), .026, me, w, 6)
        if i % 2 == 0: [m.mesh(spike(.2, .06, 6), c('#fff0d0', 0, 'gloss'), w, o + d * (R_ + .02) + A(x, 0, 0), frame(d)) for x in (-.52, .52)]
    for s in (1, -1): m.mesh(tube([o + A(s * .62, 0, 0), o + A(s * .74, -.6, .3), A(s * .74, .06, .75)], .055, 8, 10), c('#5a4a7a', 0, 'metal'), 'root'); m.mesh(tube([o + A(s * .62, 0, 0), o + A(s * .74, -.6, -.3), A(s * .74, .06, -.75)], .055, 8, 10), c('#5a4a7a', 0, 'metal'), 'root'); ball(u, o + A(s * .62, 0, 0), .11, c('#ffc93a', 0, 'metal'), 'root')
    p, n = u.head_hit(0, 62); hoop(u, vec(u.head_c) + A(0, u.hr[1] * .72, -.03), u.hr[0] * .78, .05, pk, 'head', rx(.12), 26, 7); bw, bn_ = u.head_hit(0, 50); m.mesh(pillow([(-.1, -.06), (.1, -.06), (.1, .06), (-.1, .06)], .025, .05), c('#fff6ea', 0, 'cloth'), 'head', bw + bn_ * .04, frame(UP, bn_)); [m.mesh(tube([vec(u.head_c) + A(x, u.hr[1] * .9, -.05), vec(u.head_c) + A(x * 2.2, u.hr[1] * 1.45, -.12), vec(u.head_c) + A(x * 3 + .03, u.hr[1] * 1.6, .02)], [.05, .035, .006], 6, 8), c('body_c', -.2, 'fur'), 'head') for x in (-.1, 0, .1)]
def x_rage(u):
    """a very bad day at the office, molten: half a shirt, a tie on fire, a printer it has not finished with"""
    c, m = u.c, u.m; wh = c('#f4efe6', 0, 'cloth'); la = c('#ff8a1a'); sh = u.sh; q, n = front(u, 0, sh[1] - .02)
    [m.mesh(pillow([(0, 0), (s * .2, .08), (s * .22, -.06), (s * .03, -.18)][::s], .05, .06), wh, 'chest', q + A(s * .01, .04, .02), rx(-.25)) for s in (1, -1)]; m.mesh(tube([q + A(0, -.02, .06), q + A(.03, -.25, .1), q + A(-.02, -.5, .1), q + A(.05, -.66, .2)], [.045, .075, .1, .03], 7, 14, .4), c('#e0243a', 0, 'cloth'), 'chest'); K.flame(u, 'chest', q + A(.05, -.62, .2), A(.3, .9, .4), .3, .09)
    p, n_ = u.head_hit(0, 84); b = m.bone('top', p, 'head'); [K.flame(u, b, p + A(x, -.05 - abs(x) * .3, z), norm(A(x * 1.4, 1, z)), L, .13) for x, z, L in ((0, 0, .75), (.17, -.02, .55), (-.17, -.02, .55), (.08, -.16, .5), (-.08, -.16, .5), (0, .1, .45))]
    for S, s in (('L', 1), ('R', -1)): el = m.bones['fore.' + S][0]; K.flame(u, 'arm.' + S, vec(m.bones['arm.' + S][0]) + A(s * .12, .16, -.02), norm(A(s * .5, 1, -.1)), .5, .14)
    h, d, bn, r = u.handL; o = vec(h) + A(.0, .26, .02); gy = c('#d8dce8', 0, 'gloss'); brick(u, o, A(.4, .2, .3), gy, bn, rz(.2) @ ry(.3), p_=7.); R = rz(.2) @ ry(.3); brick(u, o + R @ A(0, .2, -.05), A(.3, .05, .2), c('#4a5270', 0, 'gloss'), bn, R); brick(u, o + R @ A(0, -.02, .32), A(.27, .02, .14), wh, bn, R); m.mesh(pillow([(-.2, 0), (.2, 0), (.24, -.3), (.05, -.24), (-.1, -.36), (-.22, -.26)], .02, .06), wh, bn, o + R @ A(0, -.04, .46), R @ rx(-.3)); brick(u, o + R @ A(.28, .1, .3), A(.05, .03, .02), c('#ff3a3a'), bn, R, glow=True); K.flame(u, bn, o + R @ A(-.2, .2, 0), UP, .4, .12)
def x_deadend(u):
    """a brick wall that has had enough: courses of brick, a coping stone, a road sign, ivy, one flyer too many"""
    c, m = u.c, u.m; bc, S = u.box; rnd = random.Random(12); mo = c('extra', -.12, 'stone'); st = c('extra', 0, 'stone'); eye = [u.head_hit(s * 24, 10)[0] for s in (1, -1)]
    rows = 9; H = S[1] * 2 / rows
    for z in (1, -1):
        for r in range(rows):
            y = bc[1] - S[1] + H * (r + .5); n = 5
            for i in range(n + r % 2):
                w = S[0] * 2 / n; x = -S[0] + w * (i + .5 * (1 - r % 2)); half = w * .46
                lo, hi = max(-S[0], x - half), min(S[0], x + half)
                if hi - lo < .06: continue
                q = A((lo + hi) / 2, y, S[2] * z)
                if z > 0 and (min(np.hypot((q - e)[0], (q - e)[1] * 1.2) for e in eye) < .2 or (abs(q[0]) < .4 and abs(y - (bc[1] - S[1] * .3)) < .16)): continue
                out = rnd.uniform(-.01, .035); brick(u, q + A(0, 0, z * out), A((hi - lo) / 2, H * .42, .055), c('body_c', rnd.uniform(-.2, .16), 'stone'), 'chest', rz(rnd.uniform(-.02, .02)), 9., 3)
    T = bc[1] + S[1]; b = m.bone('top', (0, T, 0), 'chest')
    for i in range(4): brick(u, A(-S[0] * .76 + S[0] * .507 * i, T + .05, 0), A(S[0] * .245, .085, S[2] * 1.28), c('extra', rnd.uniform(-.1, .06), 'stone'), 'chest', rz(rnd.uniform(-.03, .03)), 8., 4)
    P0 = A(.34, T + .1, .02); rod(u, P0, P0 + A(.05, 1.05, 0), .045, c('#c9d2de', 0, 'metal'), b)                                           # the sign: this road goes nowhere
    q = P0 + A(.05, .82, .06); R = rz(-.09); brick(u, q, A(.36, .36, .03), c('#fff8ec', 0, 'gloss'), b, R, 12., 5); brick(u, q + A(0, 0, .02), A(.325, .325, .025), c('accent', 0, 'gloss'), b, R, 12., 5); brick(u, q + R @ A(0, -.09, .045), A(.055, .2, .012), c('#fff8ec', 0, 'gloss'), b, R, 9.); brick(u, q + R @ A(0, .16, .05), A(.2, .062, .014), c('#e8303c', 0, 'gloss'), b, R, 9.)
    L = A(-S[0] * .62, T + .1, 0); rod(u, L, L + A(0, .5, 0), .04, c('#2a2c3c', 0, 'metal'), b); m.mesh(lathe([(0, .3), (.05, .28), (.17, .2), (.13, .18), (.1, 0), (0, -.02)], 8), c('#2a2c3c', 0, 'metal'), b, L + A(0, .48, 0)); m.mesh(lathe([(.125, .17), (.095, .01)], 8), c('#ffe9a0'), b, L + A(0, .48, 0), glow=True)
    for k in range(3):                                                                                                                     # ivy over one shoulder
        x = S[0] * (.96 - .13 * k); V = [A(x, T + .12, S[2] * .5), A(x + .05, T + .05, S[2] * 1.32), A(x - .03, T - .35, S[2] * 1.25), A(x + .04 * k, T - .72 + .2 * k, S[2] * 1.22)]; m.mesh(tube(V, .022, 5, 14), c('#4a7a3a', 0, 'leaf'), 'chest')
        for i in range(8): t = i / 7; j = min(2, int(t * 3)); q = lerp(V[j], V[j + 1], t * 3 - j); m.mesh(pillow([(0, .1), (.07, .03), (.05, -.06), (0, -.03), (-.05, -.06), (-.07, .03)], .015, .03), c('#5a9a44', rnd.uniform(-.15, .12), 'leaf'), 'chest', q + A(rnd.uniform(-.08, .08), 0, .04), rz(rnd.uniform(-1, 1)))
    for x, y, a, k, w, h in ((-.58, -.5, .1, '#ff2b84', .15, .19), (-.3, -.62, -.12, '#ecff2e', .13, .15), (.52, -.55, .06, '#23e5e8', .16, .13)):    # posters: lost cat, lost cat, found cat
        q = bc + A(x * S[0] / .86, y, S[2] + .085); brick(u, q, A(w, h, .008), c(k, 0, 'cloth'), 'chest', rz(a), 14., 4); brick(u, q + rz(a) @ A(0, .04, .012), A(w * .6, h * .35, .004), c('#2a1c36', 0, 'cloth'), 'chest', rz(a), 9.)
    for S_ in 'LR':                                                                                                                       # knuckles of loose brick
        h, d, bn, r = getattr(u, 'hand' + S_)
        for i in range(4): a = i * 1.57; brick(u, h + A(math.cos(a) * .16, math.sin(a) * .14, .05 * (i % 2)), A(.14, .1, .13), c('body_c', -.14 + .1 * (i % 3), 'stone'), bn, rz(a * .3 + .2), 8., 4)
EXTRA = {k[2:]: v for k, v in list(globals().items()) if k.startswith('x_')}
