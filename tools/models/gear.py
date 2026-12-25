"""=====================================================================
GEAR: weapons, armour and thrown things found in Loot Boxes.
Guide: docs/ADD-LOOT.md.   Build one:  python3 tools/models/make_models.py goblin_club

One function per model, and its name is the file it makes in models/props.
  p.box(at, half sizes, colour)   p.rod(from, to, thickness, colour)
  p.ball(at, size, colour)        p.ring(at, radius, thickness, colour)
  p.spin([(radius, height), ...], colour)   a turned shape, like a vase
Colours: '#rrggbb', or 'main' (the item's `main` in content/items.js), or
'metal' (takes the colour of the tier: Bronze, Silver, Gold ...).
Weapons are held at (0, 0, 0) and point up +y, about 1.5 tall. Armour sits
round (0, 0, 0): see WEAR in js/view/hero.js for where each slot goes.
====================================================================="""
import math, numpy as np
from kit.sculpt import *
pi = math.pi; tau = 2 * pi
def cols(p): return p.c, p.c('metal', 0, 'metal', '#c98a4e'), p.c('#3a3040', 0, 'cloth')
def grip(p, slot, a=-.2, b=.12, r=.06):
    p.rod((0, a, 0), (0, b, 0), r, slot); [p.ring((0, y, 0), r * 1.02, .014, slot) for y in np.linspace(a, b, 5)]
def bow(p, pts, r, slot, n=8, s=14): p.m.mesh(tube(pts, r, n, s), slot, 'root')
def plate(p, poly, thick, slot, at=(0, 0, 0), R=None, **o): p.m.mesh(pillow(poly, thick, .07), slot, 'root', at, R, **o)
def disc(k, n=22): return [(math.cos(t) * k, math.sin(t) * k) for t in np.linspace(0, tau, n + 1)[:-1]]

# ================================================================ weapons
def goblin_club(p):
    """a stick with a pineapple on it"""
    c, me, gr = cols(p); p.rod((0, -.5, 0), (0, .62, 0), .052, c('#8a5a34', 0, 'wood')); grip(p, gr); p.ball((0, -.52, 0), .075, me); p.ring((0, .56, 0), .1, .035, me)
    y0 = .98; p.ball((0, y0, 0), (.29, .4, .29), c('#f0a92a', 0, 'gloss'), n=6)
    for j in range(6):
        v = -.78 + 1.56 * j / 5
        for i in range(9):
            a = tau * (i + (j % 2) * .5) / 9; rr = math.sqrt(1 - v * v); d = A(math.sin(a) * rr, v, math.cos(a) * rr); p.m.mesh(spike(.1, .05, 5), c('#b8641a', 0, 'gloss'), 'root', A(0, y0, 0) + d * A(.275, .38, .275), frame(d))
    for i in range(9): a = tau * i / 9; w = .16 if i % 2 else .3; p.m.mesh(tube([(0, 1.32, 0), (math.sin(a) * w * .5, 1.5, math.cos(a) * w * .5), (math.sin(a) * w, 1.62 + (.1 if i % 2 else 0), math.cos(a) * w)], [.06, .055, .012], 6, 8, .45), c('#2fae4a', .1 * (i % 2), 'gloss'), 'root')
def toad_cudgel(p):
    """a knobbly root with a very disappointed toad at the end"""
    c, me, gr = cols(p); sk = c('#6fae3e', 0, 'gloss'); be = c('#e6dc92', 0, 'gloss'); bow(p, [(0, -.5, 0), (.04, -.1, 0), (-.04, .3, 0), (0, .72, 0)], [.055, .06, .07, .1], c('#6a4428', 0, 'wood'), 9, 16); grip(p, gr); p.ring((0, .7, 0), .12, .04, me)
    p.ball((0, 1.02, 0), (.36, .3, .33), sk, n=6); p.ball((0, .93, .07), (.3, .2, .29), be, n=5); bow(p, [(-.29, .97, .2), (-.14, .985, .35), (0, 1.0, .385), (.14, .985, .35), (.29, .97, .2)], .022, c('#24401a'), 6, 16)
    for s in (1, -1): p.ball((s * .19, 1.28, .12), .125, sk); p.ball((s * .2, 1.29, .2), (.085, .085, .06), c('#ffd23a', 0, 'gloss')); p.box((s * .2, 1.285, .255), (.055, .02, .012), c('#160c10')); p.m.mesh(tube([(s * .08, 1.36, .19), (s * .32, 1.33, .19)], .03, 7, 5), c('#4a8226'), 'root')
    for x, y, z, r in ((.0, 1.31, -.05, .06), (-.2, 1.16, -.22, .07), (.22, 1.13, -.2, .06), (.02, 1.18, -.31, .06), (.33, 1.03, -.02, .055), (-.34, 1.05, .0, .05)): p.ball((x, y, z), r, c('#a8d860', 0, 'gloss'), n=3)
def fire_poker(p):
    """from somebody's nice fireplace"""
    c, me, gr = cols(p); ir = c('#3b3f58', 0, 'metal'); p.rod((0, -.35, 0), (0, 1.1, 0), .038, ir); bow(p, [(0, -.34, 0), (.12, -.44, 0), (.0, -.62, 0), (-.12, -.44, 0), (0, -.34, 0)], .035, me); grip(p, c('#8a2c3a', 0, 'cloth'), -.22, .14, .055); p.ball((0, .2, 0), .07, me); p.ball((0, 1.06, 0), .075, me)
    ho = c('#ff6a1a', 0, 'gloss'); p.m.mesh(spike(.36, .06, 9), ho, 'root', (0, 1.08, 0), glow=True); bow(p, [(.0, 1.1, 0), (.2, 1.12, 0), (.27, 1.3, 0), (.17, 1.4, 0)], [.045, .042, .035, .012], ho); [p.ball((x, y, .02), r, c('#ffd24a'), n=2, glow=True) for x, y, r in ((.05, 1.55, .035), (-.12, 1.42, .028), (.2, 1.58, .025))]
def chain_knuckles(p):
    """a bicycle chain, wrapped round a fist's worth of bad ideas"""
    c, me, gr = cols(p); p.box((0, 0, .02), (.2, .15, .2), c('#4a3a5a', 0, 'cloth'), soft=4., n=5)
    for j, y in enumerate((-.09, .02, .13)):
        for i in range(12): a = tau * i / 12 + j * .26; p.m.mesh(tube([(math.cos(t) * .055, math.sin(t) * .035, 0) for t in np.linspace(0, tau, 9)[:-1]], .018, 6, 14, closed=True), me, 'root', (math.sin(a) * .235, y + .02 * math.sin(a * 2), .02 + math.cos(a) * .235), ry(a) @ rz(.5 * (i % 2)) @ rx(.5 * (i % 2)))
    for x in (-.14, -.047, .047, .14): p.m.mesh(gem(.055, .12, 5), c('#ff3d7f', 0, 'gloss'), 'root', (x, .06, .26), rx(pi / 2))
def shuriken(p):
    """bigger than it should be, and it hums"""
    c, me, gr = cols(p); re = c('#e01a3c', 0, 'gloss'); bl = []
    for i in range(4): a = i * pi / 2; bl += [(math.cos(a) * .1 - math.sin(a) * -.12, math.sin(a) * .1 + math.cos(a) * -.12), (math.cos(a - .18) * .5, math.sin(a - .18) * .5), (math.cos(a + .06) * .78, math.sin(a + .06) * .78), (math.cos(a + .22) * .42, math.sin(a + .22) * .42), (math.cos(a + .5) * .24, math.sin(a + .5) * .24)]
    o = (0, .1, .06); plate(p, bl, .055, me, o); q = [(x * .74, y * .74) for x, y in bl]; plate(p, q, .075, re, o); p.ring(o, .14, .045, me, rx(pi / 2)); p.ball((0, .1, .12), (.1, .1, .05), c('#fff06a'), glow=True); p.box((0, .1, .165), (.018, .07, .012), c('#160c10'))
def slingshot(p):
    """a branch, a bike's inner tube, and a grudge"""
    c, me, gr = cols(p); wd = c('#9a6a3a', 0, 'wood'); p.rod((0, -.42, 0), (0, .22, 0), .07, wd); grip(p, c('#23b8c8', 0, 'cloth'), -.3, .05, .075); p.ball((0, -.44, 0), .08, wd)
    for s in (1, -1): bow(p, [(0, .18, 0), (s * .16, .34, 0), (s * .3, .54, 0), (s * .3, .78, 0)], [.075, .075, .065, .055], wd); p.ring((s * .3, .7, 0), .06, .024, me); bow(p, [(s * .3, .7, 0), (s * .22, .6, -.2), (s * .08, .54, -.36)], .022, c('#ff3d7f', 0, 'gloss'))
    p.box((0, .53, -.37), (.11, .07, .035), c('#5a3a2a', 0, 'leather'), soft=4.); p.ball((0, .54, -.33), .075, c('#c9d6e8', 0, 'metal'))
def stick(p, x, z, y0, h, fuse=True, R=None):
    c = p.c; T = lambda v: tuple((R if R is not None else np.eye(3)) @ A(*v) + A(x, 0, z)); p.m.mesh(tube([T((0, y0, 0)), T((0, y0 + h * .5, 0)), T((0, y0 + h, 0))], .105, 14, 5), c('#e0342c', 0, 'gloss'), 'root'); [p.m.mesh(tube([T((0, y0 + h * k, 0)), T((0, y0 + h * k + .05, 0))], .112, 14, 3), c('#ffe2b0', 0, 'cloth'), 'root') for k in (.12, .82)]
    if fuse: q = T((.04, y0 + h + .22, .03)); bow(p, [T((0, y0 + h, 0)), T((.05, y0 + h + .1, 0)), q], .018, c('#f0e0b8', 0, 'cloth'), 6, 8); p.ball(q, .045, c('#ffb52e'), n=2, glow=True); [p.m.mesh(spike(.1, .02, 4), c('#fff06a'), 'root', q, frame(norm(A(*d))), glow=True) for d in ((1, .6, 0), (-1, .7, .3), (0, 1, .8), (.2, 1, -.8))]
def goblin_dynamite(p):
    """three sticks and one alarm clock, because goblins like to feel organised"""
    c, me, gr = cols(p); [stick(p, x, z, -.2, .78, i == 2) for i, (x, z) in enumerate(((-.115, .02), (.115, .02), (0, -.16)))]; [p.box((0, y, -.05), (.255, .045, .2), c('#2a2030', 0, 'cloth'), soft=5.) for y in (-.03, .38)]
    p.spin([(0, .06), (.16, .055), (.18, .02), (.18, -.05), (0, -.05)], me, (0, .18, .16), rx(pi / 2), n=20); p.spin([(0, .02), (.135, .015), (.135, 0), (0, 0)], c('#fff6e0', 0, 'gloss'), (0, .18, .205), rx(pi / 2), n=18); [p.ball((s * .1, .37, .16), .055, me) for s in (1, -1)]; p.rod((0, .18, .235), (.0, .27, .235), .014, c('#160c10')); p.rod((0, .18, .235), (.07, .16, .235), .014, c('#160c10'))
def dynamite_stick(p): stick(p, 0, 0, -.35, .7)
def jug_o_boom(p):
    """brown, corked, three crosses on the front. Do not ask what is in it"""
    c, me, gr = cols(p); br = c('#a8683a', 0, 'gloss'); cr = c('#f4dfb4', 0, 'gloss'); p.spin([(0, -.42), (.3, -.42), (.36, -.32), (.36, .08), (.3, .24)], br, n=26); p.spin([(.31, .22), (.2, .36), (.11, .42), (.1, .56), (.0, .56)], cr, n=26); p.ring((0, .55, 0), .115, .03, me); p.rod((0, .56, 0), (0, .68, 0), .08, c('#c89a60', 0, 'wood'))
    bow(p, [(.1, .5, 0), (.28, .56, 0), (.33, .4, 0), (.24, .3, 0)], .035, cr); [p.box((x, -.1, .355 - .4 * x * x), (.075, .018, .018), c('#1a1020'), R=rz(s * .8)) for x in (-.19, 0, .19) for s in (1, -1)]
    bow(p, [(0, .68, 0), (.06, .8, 0), (-.02, .9, .03)], .018, c('#f0e0b8', 0, 'cloth')); p.m.mesh(spike(.2, .06, 7), c('#ff8a1a'), 'root', (-.02, .9, .03), glow=True); p.m.mesh(spike(.12, .035, 6), c('#fff06a'), 'root', (-.02, .9, .06), glow=True)
def war_gauntlet(p):
    """one glove of a set nobody has found the rest of"""
    c, me, gr = cols(p); dk = c('#3a3550', 0, 'metal'); p.spin([(.15, -.34), (.27, -.3), (.24, -.12), (.17, -.02), (.0, -.02)], me, n=18); p.ring((0, -.3, 0), .27, .03, dk); p.box((0, .12, .02), (.23, .2, .2), dk, soft=4., n=6); p.box((0, .12, .11), (.215, .16, .13), me, soft=5., n=5)
    for x in (-.15, -.05, .05, .15): p.ball((x, .27, .13), .062, me); p.m.mesh(spike(.2, .05, 7), c('#fff0d0', 0, 'gloss'), 'root', (x, .27, .17), frame(norm(A(x * .6, .55, 1))))
    p.box((.24, .05, .08), (.07, .13, .08), me, soft=4.); p.m.mesh(gem(.09, .06, 6), c('#23e5e8', 0, 'gloss'), 'root', (0, .1, .25), rx(pi / 2), glow=True)
def gnoll_baton(p):
    """telescoping. It goes shink"""
    c, me, gr = cols(p); bk = c('#241c30', 0, 'gloss'); p.rod((0, -.42, 0), (0, .14, 0), .085, bk); [p.ring((0, y, 0), .088, .016, c('#4a3a60')) for y in np.linspace(-.36, .08, 7)]; p.spin([(0, .05), (.13, .04), (.13, -.02), (0, -.04)], me, (0, .16, 0), n=16)
    for a, b, r in ((.18, .55, .068), (.55, .92, .052), (.92, 1.24, .038)): p.rod((0, a, 0), (0, b, 0), r, me); p.ring((0, b, 0), r * .95, .02, bk)
    p.ball((0, 1.3, 0), .085, me); p.box((.13, -.02, 0), (.09, .035, .035), bk); bow(p, [(0, -.42, 0), (.1, -.56, .02), (0, -.66, 0), (-.08, -.54, 0), (0, -.42, 0)], .022, c('#ffc93a', 0, 'cloth')); [p.m.mesh(tube([(math.sin(a) * .1, 1.24, math.cos(a) * .1), (math.sin(a + .7) * .19, 1.32, math.cos(a + .7) * .19), (math.sin(a + .3) * .13, 1.42, math.cos(a + .3) * .13)], [.02, .018, .004], 5, 7), c('#b98aff'), 'root', glow=True) for a in (0, 2.1, 4.2)]
def wet_floor_sign(p):
    """caution"""
    c, me, gr = cols(p); ye = c('#ffd21a', 0, 'gloss'); bk = c('#1c1424', 0, 'gloss'); p.rod((0, -.45, 0), (0, .2, 0), .05, c('#8a5a34', 0, 'wood')); grip(p, gr); [p.ring((0, y, 0), .062, .03, me) for y in (.18, .3)]
    pl = [(-.3, 0), (.3, 0), (.23, 1.1), (.1, 1.24), (-.1, 1.24), (-.23, 1.1)]; plate(p, pl, .055, ye, (0, .28, .045), rx(-.05)); plate(p, pl, .055, c('#f0b80a', 0, 'gloss'), (0, .28, -.045), rx(.05)); plate(p, [(-.2, 0), (.2, 0), (0, .36)], .03, bk, (0, .92, .09), rx(-.05)); p.rod((0, 1.0, .125), (0, 1.12, .125), .02, ye); p.ball((0, .965, .125), .022, ye, n=2)
    p.ball((.06, .8, .1), (.05, .05, .02), bk, n=3); bow(p, [(.03, .74, .1), (-.06, .64, .1), (-.02, .5, .1)], .024, bk, 6, 8); bow(p, [(.0, .7, .1), (.13, .72, .1)], .018, bk, 6, 5); bow(p, [(-.05, .62, .1), (-.18, .58, .1), (-.2, .68, .1)], .018, bk, 6, 7); [p.ball((x, y, .1), (.03, .045, .015), c('#23b8ff', 0, 'gloss'), n=3) for x, y in ((.16, .5), (.08, .42), (-.14, .42))]; p.box((0, .3, 0), (.32, .035, .1), me, soft=6.)
def trolley_flail(p):
    """one wheel, permanently squeaking, on a chain"""
    c, me, gr = cols(p); re = c('#e0342c', 0, 'gloss'); p.rod((0, -.45, 0), (0, .5, 0), .055, re); grip(p, gr); p.ball((0, .52, 0), .075, me); pts = [(0, .56, 0), (.06, .68, .04), (.14, .79, .08), (.24, .86, .12)]
    for i, q in enumerate(pts): p.m.mesh(tube([(math.cos(t) * .045, math.sin(t) * .07, 0) for t in np.linspace(0, tau, 9)[:-1]], .02, 6, 14, closed=True), me, 'root', q, rz(-.7) @ ry(pi / 2 * (i % 2)))
    o = (.42, 1.02, .16); R = rx(pi / 2) @ rz(.0); p.spin([(.0, .09), (.17, .09), (.19, .07), (.19, -.07), (.17, -.09), (0, -.09)], me, o, R, n=24); p.ring(o, .25, .085, c('#241c30', 0, 'gloss'), R, n=28); p.ball((.42, 1.02, .26), .06, re)
    for i in range(8): a = tau * i / 8; d = A(math.sin(a), math.cos(a), 0); p.m.mesh(spike(.15, .055, 6), c('#fff0d0', 0, 'gloss'), 'root', A(*o) + d * .3, frame(d))
def parking_mace(p):
    """it has expired. So will they"""
    c, me, gr = cols(p); gy = c('#5a6488', 0, 'metal'); p.rod((0, -.5, 0), (0, .72, 0), .055, gy); grip(p, gr); p.ball((0, -.52, 0), .08, me); p.spin([(0, -.05), (.14, -.03), (.12, .06), (0, .06)], me, (0, .74, 0), n=16)
    p.box((0, 1.02, 0), (.23, .25, .16), gy, soft=5., n=6); p.m.mesh(tube([(0, 1.18, -.1), (0, 1.18, .1)], .22, 20, 5), gy, 'root'); p.m.mesh(tube([(0, 1.2, .1), (0, 1.2, .15)], .165, 20, 3), c('#cfeeff', 0, 'gloss'), 'root'); p.ring((0, 1.2, .15), .17, .026, me, rx(pi / 2)); p.box((-.03, 1.2, .165), (.06, .05, .012), c('#e0342c'), glow=True); p.rod((0, 1.12, .17), (.08, 1.28, .17), .016, c('#160c10')); p.box((0, .94, .165), (.055, .012, .02), c('#160c10')); p.box((0, .86, .16), (.1, .03, .02), me)
    [p.m.mesh(spike(.17, .055, 6), me, 'root', (s * .22, y, 0), rz(-s * pi / 2)) for s in (1, -1) for y in (.88, 1.06)]; p.m.mesh(spike(.18, .06, 6), me, 'root', (0, 1.39, 0))
def selfie_stick(p):
    """extends. Judges"""
    c, me, gr = cols(p); bk = c('#241c30', 0, 'gloss'); p.rod((0, -.6, 0), (0, .05, 0), .06, c('#ff3d7f', 0, 'gloss')); [p.ring((0, y, 0), .062, .014, bk) for y in np.linspace(-.5, -.1, 6)]; p.ball((0, -.62, 0), .07, bk)
    for a, b, r in ((.05, .45, .042), (.45, .8, .034), (.8, 1.1, .027)): p.rod((0, a, 0), (0, b, 0), r, me)
    p.ball((0, 1.12, 0), .07, bk); [p.box((0, y, .02), (.11, .03, .06), bk) for y in (1.18, 1.62)]; p.box((0, 1.4, .02), (.145, .24, .035), bk, soft=6., n=5); p.box((0, 1.4, .055), (.122, .205, .01), c('#23e5e8'), glow=True); p.ball((-.04, 1.45, .068), .02, bk, n=2); p.ball((.04, 1.45, .068), .02, bk, n=2); bow(p, [(-.05, 1.37, .07), (0, 1.34, .072), (.05, 1.37, .07)], .012, bk, 5, 7); [p.m.mesh(spike(.22, .035, 5), me, 'root', (s * .15, 1.5 - .1 * k, .02), frame(norm(A(s, .7, 0)))) for s in (1, -1) for k in (0, 1.4)]; p.m.mesh(spike(.26, .045, 6), me, 'root', (0, 1.62, .02))
def pebble(p):
    c, me, gr = cols(p); p.ball((0, 0, 0), (.13, .115, .12), c('#c9d6e8', 0, 'stone')); p.ball((.05, .05, .08), (.03, .03, .02), c('#ff3d7f'))
# ---- for Floor 2 and below
def hob_lobber(p):
    """a mortar pipe with a strap. It launches whatever fits"""
    c, me, gr = cols(p); ir = c('#4a5270', 0, 'metal'); d = norm(A(0, 1, .0)); p.m.mesh(tube([(0, -.3, 0), (0, .3, 0), (0, .95, 0)], [.13, .14, .17], 18, 6), ir, 'root'); [p.ring((0, y, 0), r, .04, me) for y, r in ((-.28, .13), (.1, .14), (.55, .155))]; p.ring((0, .95, 0), .17, .055, me); p.spin([(0, .02), (.15, .02), (.15, 0), (0, 0)], c('#160c10'), (0, .955, 0), n=18)
    p.rod((0, .05, -.12), (0, -.15, -.32), .045, c('#8a5a34', 0, 'wood')); p.box((0, .2, .17), (.05, .1, .05), me); bow(p, [(.12, .55, -.05), (.3, .2, -.16), (.12, -.25, -.05)], .03, c('#c23a5a', 0, 'cloth')); p.ball((0, 1.06, 0), .14, c('#7ee23a', 0, 'gloss')); p.ball((.05, 1.12, .1), .025, c('#160c10'), n=2); p.ball((-.05, 1.12, .1), .025, c('#160c10'), n=2)
def goo_ball(p):
    c, me, gr = cols(p); p.ball((0, 0, 0), .17, c('#7ee23a', 0, 'gloss')); [p.ball((s * .06, .05, .14), .032, c('#160c10'), n=2) for s in (1, -1)]; p.m.mesh(spike(.18, .07, 7), c('#7ee23a', 0, 'gloss'), 'root', (0, .1, -.05), frame(norm(A(0, .4, -1))))
def xistera(p):
    """a long wicker scoop for throwing things much too fast"""
    c, me, gr = cols(p); wk = c('#e0b060', 0, 'wood'); w2 = c('#a8743a', 0, 'wood'); P = [A(0, -.12, 0), A(0, .25, .06), A(0, .62, .04), A(0, .95, -.1), A(0, 1.2, -.36)]
    for x in np.linspace(-1, 1, 7): bow(p, [q + A(x * w, 0, .1 * abs(x) ** 2) for q, w in zip(P, (.11, .16, .18, .16, .06))], .03, wk, 6, 16)
    for k in np.linspace(.08, .95, 9):
        i = min(3, int(k * 4)); f = k * 4 - i; q = P[i] * (1 - f) + P[i + 1] * f; w = np.interp(k * 4, range(5), (.11, .16, .18, .16, .06)); bow(p, [q + A(x * w * 1.05, 0, .1 * x * x - .0) for x in (-1, -.5, 0, .5, 1)], .026, w2, 6, 9)
    p.box((0, -.18, -.02), (.13, .13, .11), c('#c23a3a', 0, 'leather'), soft=4.); p.ring((0, -.06, 0), .13, .03, me); p.ball((0, .3, .16), .11, c('#fff0d0', 0, 'gloss')); p.ring((0, .3, .16), .11, .012, c('#c23a3a'), rx(.6))

# ================================================================ armour: head (sits on top of the hair)
def colander_helm(p):
    """drains well"""
    c, me, gr = cols(p); a = c('main', 0, 'metal', '#c9d6e8'); prof = [(.6, 0), (.585, .16), (.5, .36), (.33, .5), (.12, .56), (0, .565)]; p.spin(prof, a, n=30); p.ring((0, .0, 0), .6, .045, me, n=34); [bow(p, [(s * .58, .04, .12), (s * .78, .08, .1), (s * .78, .08, -.1), (s * .58, .04, -.12)], .035, me) for s in (1, -1)]
    for r, y, n in ((.592, .1, 14), (.555, .25, 12), (.46, .4, 10), (.27, .52, 6)):
        for i in range(n): t = tau * (i + .5 * (n % 4 == 0)) / n; d = norm(A(math.sin(t) * r, y * .62, math.cos(t) * r)); p.m.mesh(grid_sphere(2), c('#1a1226'), 'root', (math.sin(t) * r, y, math.cos(t) * r), frame(d), (.036, .014, .036))
    p.spin([(.1, 0), (.07, .1), (.0, .1)], me, (0, .55, 0), n=12); [bow(p, [(0, .62, 0), (math.sin(t) * .12, .82, math.cos(t) * .12), (math.sin(t) * .3, .8 - .1 * (i % 2), math.cos(t) * .3), (math.sin(t) * .36, .6, math.cos(t) * .36)], [.035, .032, .03, .02], c('#ffe08a', 0, 'gloss'), 6, 14) for i, t in enumerate(np.linspace(0, tau, 8)[:-1])]
def pigeon_hat(p):
    """the pigeon came with it. The pigeon is in charge"""
    c, me, gr = cols(p); s1, s2 = c('#9a6a3a', 0, 'wood'), c('#c79a58', 0, 'wood')
    for i in range(16): a = i * 2.4; r = .5 + .06 * math.sin(i * 1.7); y = .04 + .035 * (i % 4); p.m.mesh(tube([(math.sin(a + t) * r, y + .03 * math.sin(t * 4 + i), math.cos(a + t) * r) for t in np.linspace(0, 1.9, 7)], .042, 6, 12), s1 if i % 2 else s2, 'root')
    p.spin([(0, .1), (.45, .12), (.5, .04), (0, .02)], s1, n=20); g, g2 = c('main', 0, 'skin', '#8c93b8'), c('main', -.25, 'skin', '#8c93b8'); p.ball((0, .36, -.06), (.27, .24, .38), g, n=6); p.ball((0, .55, .2), (.15, .24, .15), c('#3fae8a', 0, 'gloss'), n=5); p.ball((0, .76, .24), .155, g, n=5)
    p.m.mesh(spike(.15, .05, 7), c('#ffb02a', 0, 'gloss'), 'root', (0, .74, .37), frame(norm(A(0, -.25, 1)))); [p.ball((s * .1, .8, .32), (.055, .055, .04), c('#ff7a1a', 0, 'gloss')) for s in (1, -1)]; [p.ball((s * .115, .8, .35), .022, c('#120a12'), n=2) for s in (1, -1)]; [p.ball((s * .24, .4, -.12), (.07, .16, .3), g2, n=5) for s in (1, -1)]; [plate(p, leaf2(.07, .4), .03, g2, (x, .38, -.36), rx(-pi / 2 + .25) @ rz(x * 1.6)) for x in (-.12, 0, .12)]
    p.spin([(.1, 0), (.13, .12), (.09, .04), (0, .03)], me, (0, .88, .22), n=5)
def knight_helm(p):
    """made for a pig. Roomy round the nose"""
    c, me, gr = cols(p); a = c('main', 0, 'metal', '#aab4cc'); p.spin([(.62, -.1), (.63, .1), (.56, .36), (.38, .56), (.14, .64), (0, .645)], a, n=30); p.ring((0, -.06, 0), .63, .05, me, n=34); p.m.mesh(tube([(0, .1, .62), (0, .42, .5), (0, .64, 0), (0, .42, -.5), (0, .1, -.62)], .055, 7, 22), me, 'root'); [p.ball((math.sin(t) * .635, .08, math.cos(t) * .635), .032, me, n=2) for t in np.linspace(.4, tau - .4, 14)]
    [p.m.mesh(tube([(s * .5, .22, .3), (s * .72, .3, .42), (s * .78, .52, .42)], [.075, .06, .012], 8, 10), c('#fff0d0', 0, 'gloss'), 'root') for s in (1, -1)]; p.spin([(.07, 0), (.05, .1), (0, .1)], me, (0, .62, 0), n=10)
    for i in range(6): t = i / 5; p.m.mesh(tube([(0, .7, .0), (0, 1.0 + .1 * math.sin(t * 3), .22 - .3 * t), (0, 1.0 - .1 * t, .2 - .72 * t), (0, .72 - .22 * t, .02 - .78 * t)], [.05, .1, .1, .03], 7, 13, .6), c('#e02a4a', .1 * (i % 2), 'cloth'), 'root')
def lampshade_crown(p):
    """goblin royalty. The bulb still works"""
    c, me, gr = cols(p); a = c('main', 0, 'cloth', '#ff6a3a'); p.spin([(.64, -.02), (.6, .1), (.42, .5), (.4, .5), (.6, -.02)], a, n=28); p.ring((0, -.01, 0), .63, .035, me, n=32); p.ring((0, .5, 0), .41, .03, me)
    for i in range(16): t = tau * i / 16; p.rod((math.sin(t) * .63, -.02, math.cos(t) * .63), (math.sin(t) * .64, -.14, math.cos(t) * .64), .012, me); p.ball((math.sin(t) * .645, -.16, math.cos(t) * .645), .036, c(('#c8ff3a', '#ff3d7f')[i % 2], 0, 'gloss'), n=2)
    p.rod((0, .1, 0), (0, .5, 0), .07, me); p.ball((0, .66, 0), (.17, .2, .17), c('#fff2a0'), glow=True)
    for i in range(5): t = tau * i / 5; p.m.mesh(spike(.26, .07, 5), me, 'root', (math.sin(t) * .41, .48, math.cos(t) * .41), frame(norm(A(math.sin(t) * .3, 1, math.cos(t) * .3))))
# ---- body (a plate on the chest: thin, facing +z)
def curve_back(k=.35): return lambda x, y: -k * x * x
def trollskin_shirt(p):
    """heals its own holes. Nobody has asked the troll"""
    c, me, gr = cols(p); a = c('main', 0, 'skin', '#5f9a4a'); b = c('main', .22, 'skin', '#5f9a4a'); poly = [(-.4, .3), (-.2, .36), (-.1, .26), (.1, .26), (.2, .36), (.4, .3), (.38, -.2), (.24, -.36), (.12, -.28), (0, -.4), (-.12, -.28), (-.24, -.36), (-.38, -.2)]; p.m.mesh(pillow(poly, .07, .07, bend=curve_back(.5)), a, 'root')
    [p.ball((x, y, .055 - .5 * x * x), (r, r, .03), b, n=3) for x, y, r in ((.2, .14, .06), (.27, .02, .04), (-.24, -.12, .06), (-.16, .2, .045), (.12, -.24, .05), (-.3, .12, .035))]; bow(p, [(-.12, .1, .065), (.0, -.02, .08), (.06, -.18, .075)], .02, c('#2a1c20'), 6, 9); [bow(p, [(x - .055, y + .05, .075), (x + .055, y - .0, .075)], .016, c('#f4e0b0', 0, 'cloth'), 5, 4) for x, y in ((-.08, .06), (-.02, -.03), (.03, -.12))]; [p.ball((s * .3, .27, -.0), .06, me, n=3) for s in (1, -1)]; [p.m.mesh(spike(.13, .05, 6), c('#fff0d0', 0, 'gloss'), 'root', (s * .3, .29, .04), frame(norm(A(s * .7, .6, .6)))) for s in (1, -1)]
def duct_tape_vest(p):
    """load-bearing tape"""
    c, me, gr = cols(p); a = c('main', 0, 'gloss', '#aab4c8'); b = c('main', -.18, 'gloss', '#aab4c8'); p.m.mesh(pillow([(-.36, .32), (.36, .32), (.4, 0), (.34, -.34), (-.34, -.34), (-.4, 0)], .06, .07, bend=curve_back(.5)), a, 'root')
    for i, (y, t) in enumerate(((.22, .12), (.07, -.1), (-.08, .16), (-.23, -.06))): p.m.mesh(pillow([(-.4, -.055), (.4, -.055), (.4, .055), (-.4, .055)], .028, .07, bend=curve_back(.5)), b if i % 2 else a, 'root', (0, y, .06), rz(t))
    p.m.mesh(pillow([(-.075, -.27), (.075, -.27), (.075, .27), (-.075, .27)], .03, .07), c('#ff3d7f', 0, 'gloss'), 'root', (.13, .04, .085), rz(.5)); [p.ball((x, y, .02), .034, me, n=3) for x in (-.29, .29) for y in (.24, -.26)]; p.spin([(.06, .02), (.11, .02), (.11, -.02), (.06, -.02)], c('#c89a60', 0, 'wood'), (-.17, -.16, .12), rx(pi / 2), n=16); p.ring((-.17, -.16, .12), .1, .035, a, rx(pi / 2))
def llama_gilet(p):
    """still warm, still judging you"""
    c, me, gr = cols(p); a = c('main', 0, 'cloth', '#fff2dc'); p.m.mesh(pillow([(-.36, .32), (-.08, .26), (.08, .26), (.36, .32), (.36, -.3), (-.36, -.3)], .06, .07, bend=curve_back(.5)), c('#c23a7a', 0, 'cloth'), 'root')
    for s in (1, -1):
        for y in np.linspace(.3, -.32, 6): p.ball((s * (.1 + .05 * math.sin(y * 9)), y, .07), .085, a, n=4); p.ball((s * .31, y - .04, .01), .09, a, n=4)
    for x in np.linspace(-.24, .24, 5): p.ball((x, .33, .04), .085, a, n=4); p.ball((x, -.36, .04), .08, a, n=4)
    [p.ball((.0, y, .1), .035, me, n=3) for y in (.16, 0, -.16)]
# ---- back (hangs from the shoulders, behind: -z)
def cape_sheet(p, w0, w1, L, slot, wave=.035, n=8, hem=0.):
    G = [[A((x - 4) * (w0 + (w1 - w0) * y / n), .1 - y * L / n - hem * (x % 2) * (y == n), -.08 - .035 * y * 7 / n - .1 * math.cos((x - 4) * .36) + wave * math.sin(x * 2.1 + y)) for x in range(9)] for y in range(n + 1)]; p.m.mesh(sheet(G, .07), slot, 'root')
def nightgaunt_cloak(p):
    """has no face, and neither did its last owner"""
    c, me, gr = cols(p); a = c('main', 0, 'cloth', '#2c2350'); b = c('main', .2, 'cloth', '#2c2350'); cape_sheet(p, .095, .2, 1.32, a, .04, 9, .16); [bow(p, [(x, .05, -.2 - .06), (x * 1.5, -.5, -.42 + .25 * abs(x)), (x * 2.05, -1.1, -.56 + .3 * abs(x))], .024, b, 6, 12) for x in (-.24, 0, .24)]
    for i in range(9): x = (i - 4) * .1; p.m.mesh(tube([(x, .06, -.02), (x * 1.25, .24, -.1), (x * 1.5, .3 + .06 * (i % 2), -.2)], [.07, .06, .012], 7, 8, .5), a if i % 2 else b, 'root')
    [p.ball((s * .3, .08, .06), .06, me) for s in (1, -1)]; bow(p, [(-.3, .08, .06), (0, .0, .1), (.3, .08, .06)], .022, me); [p.ball((x, y, -.36 + .09 * abs(x) * 3 - .1), (.055, .03, .03), c('#b98aff'), n=3, glow=True) for x, y in ((-.18, -.5), (.18, -.5))]
def bin_bag_cape(p):
    """ninety litres of drama"""
    c, me, gr = cols(p); a = c('main', 0, 'gloss', '#2a2638'); b = c('main', .16, 'gloss', '#2a2638'); cape_sheet(p, .09, .17, 1.18, a, .075); [bow(p, [(x, .04, -.24), (x * 1.4 + .05, -.45, -.4), (x * 1.8, -1.0, -.5)], .026, b, 6, 12) for x in (-.22, .2)]; bow(p, [(-.36, .1, -.02), (0, .15, -.12), (.36, .1, -.02)], .07, c('#ffc93a', 0, 'gloss')); [p.m.mesh(tube([(.3, .1, .05), (.3 + s * .12, .2, .1), (.3 + s * .17, .06, .1), (.3, .1, .05)], .03, 6, 10, .5), c('#ffc93a', 0, 'gloss'), 'root') for s in (1, -1)]; p.ball((-.32, .1, .05), .06, me); p.box((.1, -.55, -.47), (.13, .09, .02), c('#fff6e0', 0, 'cloth'), R=rz(.2))
def dish_back(p):
    """better reception. You are getting ads from Neptune"""
    c, me, gr = cols(p); a = c('main', 0, 'gloss', '#e6ecf6'); o = (0, .05, -.3); R = rx(-pi / 2 - .25); p.spin([(0, .0), (.25, .04), (.45, .14), (.56, .27), (.53, .28), (.42, .17), (.24, .08), (0, .05)], a, o, R, n=30); p.ring(A(*o) + R @ A(0, .275, 0), .545, .03, me, R, n=34); q = A(*o) + R @ A(0, .42, 0); [p.rod(A(*o) + R @ A(math.sin(t) * .3, .12, math.cos(t) * .3), q, .02, me) for t in (0, 2.1, 4.2)]; p.ball(q, .08, c('#ff3d7f'), glow=True); p.box((0, .0, -.14), (.22, .3, .1), c('#4a5270', 0, 'metal'), soft=6.); [bow(p, [(s * .16, .25, -.08), (s * .3, .16, .1)], .035, c('#8a5a34', 0, 'leather')) for s in (1, -1)]; [p.box((x, -.2, -.25), (.03, .03, .02), c(k), glow=True) for x, k in ((-.1, '#7ee23a'), (0, '#ffc93a'), (.1, '#ff3d3d'))]
# ---- hands (one glove; the game mirrors it. The wrist is up +y)
def fingerless_gloves(p):
    """for typing angrily in the cold"""
    c, me, gr = cols(p); a = c('main', 0, 'leather', '#3a3048'); p.m.mesh(grid_sphere(5, 2.8), a, 'root', (0, -.03, 0), None, A(.165, .13, .15)); p.spin([(.12, .05), (.165, .07), (.17, .17), (.12, .17)], a, n=18); p.box((0, .12, .155), (.09, .045, .02), me, soft=5.); [p.ball((x, -.06, .15), .034, me, n=3) for x in (-.09, 0, .09)]; p.ring((0, .165, 0), .165, .018, c('#ff3d7f', 0, 'cloth')); [p.ring((x, -.14, .05), .045, .02, a) for x in (-.08, .0, .08)]
def washing_gloves(p):
    """elbow length, for elbow jobs"""
    c, me, gr = cols(p); a = c('main', 0, 'gloss', '#ffd21a'); p.m.mesh(grid_sphere(5, 2.4), a, 'root', (0, -.07, .01), None, A(.165, .16, .15)); p.spin([(.13, .02), (.145, .1), (.17, .3), (.2, .34), (.19, .37), (.13, .36)], a, n=20); p.ring((0, .35, 0), .19, .026, me); [p.ball((x, -.21 + .03 * abs(i - 1.5), .03), (.045, .09, .05), a) for i, x in enumerate((-.12, -.04, .04, .12))]; [p.ball((x, y, z), r, c('#bff4ff', 0, 'gloss'), n=3) for x, y, z, r in ((.12, -.02, .13, .05), (.05, .05, .17, .035), (-.1, -.12, .15, .04), (.16, .1, .08, .03))]
def gnoll_shield(p):
    """for crowd control. You are the crowd now"""
    c, me, gr = cols(p); a = c('main', 0, 'gloss', '#4a3a78'); R = lambda k: [(-.36 * k, .5 * k), (.36 * k, .5 * k), (.4 * k, 0), (.32 * k, -.5 * k), (0, -.62 * k), (-.32 * k, -.5 * k), (-.4 * k, 0)]; p.m.mesh(pillow(R(1.08), .05, .09, bend=curve_back(.7)), me, 'root', (0, 0, .2)); p.m.mesh(pillow(R(.98), .07, .09, bend=curve_back(.7)), a, 'root', (0, 0, .2)); p.m.mesh(pillow([(-.24, -.055), (.24, -.055), (.24, .055), (-.24, .055)], .03, .07, bend=curve_back(.7)), c('#cfeeff', 0, 'gloss'), 'root', (0, .27, .275))
    y = c('#ffd21a', 0, 'gloss'); [p.m.mesh(pillow([(-.27, -.04), (-.13, .04), (-.13, .13), (-.27, .05)] if s < 0 else [(.13, .04), (.27, -.04), (.27, .05), (.13, .13)], .02, .06, bend=curve_back(.7)), y, 'root', (0, q, .28)) for s in (1, -1) for q in (-.02, -.2)]; [p.ball((s * .06, .02, .29), (.04, .055, .02), y) for s in (1, -1)]; bow(p, [(-.1, -.12, .285), (-.05, -.16, .29), (0, -.12, .29), (.05, -.16, .29), (.1, -.12, .285)], .018, y, 5, 14)
GEAR = {k: v for k, v in list(globals().items()) if callable(v) and getattr(v, '__module__', '') == __name__ and v.__code__.co_varnames[:v.__code__.co_argcount] == ('p',) and k != 'cols'}
