"""
CRAWLER WORLD: the clothes, one function each. The function's name is the file's name; content/customize/wardrobe.js
gives it a name and colours. Copy the closest one and change the numbers. Tools: tailor.py. Guide: docs/HEROES.md
"""
from tailor import *
y_ = lambda P: P[:, 1]; x_ = lambda P: np.abs(P[:, 0])
TEE = [(1.1, .236, .17, -.004), (1.3, .23, .167, 0), (1.55, .24, .174, .002), (1.74, .256, .183, .006), (1.86, .222, .148, -.006), (1.95, .125, .105, -.02), (2.02, .1, .1, -.02)]
FIT = [(1.12, .23, .163, -.004), (1.3, .216, .154, 0), (1.45, .206, .15, 0), (1.62, .234, .17, 0), (1.76, .252, .179, .004), (1.86, .22, .145, -.006), (1.95, .125, .105, -.02), (2.02, .1, .1, -.02)]
WIDE = [(1.06, .26, .198, -.004), (1.2, .268, .198, 0), (1.45, .262, .197, .004), (1.7, .274, .202, .006), (1.86, .236, .162, -.006), (1.95, .135, .115, -.02), (2.02, .11, .11, -.02)]
def rib(g, w=.024): return lambda P: g.edge(P) - w
def nearneck(g, w=.02, i=0): return lambda P: np.abs(g.cuts[i][0](P)) - w

# ====================================================================== tops
@piece
def top_tee():
    g = Cloth('top', 3).trunk(TEE).sleeves(.235, .1, .1, .104).neck('crew'); o = g.sew('top_tee', paint=[(nearneck(g, .02), 'trim')]); return o
@piece
def top_tank():
    g = Cloth('top', 3).trunk(FIT).neck('tank'); return g.sew('top_tank', tris=2400, paint=[(nearneck(g, .014), 'trim'), (lambda P: np.where(y_(P) > 1.5, np.interp(y_(P), [1.55, 1.7, 1.8, 1.93], [.4, .262, .216, .2]) - x_(P) - .014, 9.), 'trim')])
@piece
def top_long():
    g = Cloth('top', 3).trunk(FIT).sleeves(.745, .096, .083, .072, .07, .056).neck('crew'); o = g.sew('top_long', tris=4200, paint=[(nearneck(g, .02), 'trim'), (rib(g), 'trim')])
    for y in (1.88, 1.845, 1.81): button(o, 0, y, .008)
    return o
@piece
def top_hoodie():
    g = Cloth('top', 3, folds=1.25).trunk(WIDE, hem=1.09).sleeves(.76, .112, .104, .094, .094, .07).neck('crew', .012); o = g.sew('top_hoodie', tris=4600, paint=[(rib(g, .042), 'trim')]); hood_down(o)
    patch(o, 0, 1.24, .125, .062, 'main', -.1, .009); [cord(o, [on(o, s * .035, 1.9, out=.012)[0], on(o, s * .04, 1.82, out=.011)[0], on(o, s * .037, 1.73, out=.01)[0]], .0055, 'detail') for s in (1, -1)]; return o
def hood_down(o, src='main', lining='trim', k=1.):
    """a hood lying on the shoulders"""
    G = []
    for i in range(29):
        a = lerp(.34, tau - .34, i / 28); f = -math.cos(a); d = A(math.sin(a), 0, math.cos(a)); b = max(0, f) ** 1.2; r = .1; base = A(d[0] * r, 1.945 - .025 * (1 - f), -.02 + d[2] * r)
        G.append([base, base + A(0, .05 + .03 * b, 0) + d * (.012 + .01 * b), base + A(0, .072 + .035 * b, 0) + d * (.045 + .03 * b), base + A(0, .045 + .0 * b, 0) + d * (.078 + .075 * b) * k, base + A(0, -.015 - .06 * b, 0) + d * (.082 + .1 * b) * k, base + A(0, -.045 - .13 * b, 0) + d * (.06 + .065 * b) * k])
    V, F = sheet(np.array(G), .02); q = lambda P: np.where(P[:, 2] > -.4, 0, 0); o.add((V, F), src, 0, 'cloth', lambda V: weights(V, np.zeros(len(V))), ao=.8)
@piece
def top_shirt():
    g = Cloth('top', 3, folds=1.1).trunk(TEE, hem=1.08).sleeves(.735, .1, .092, .082, .08, .062).neck('v', -.06); o = g.sew('top_shirt', tris=4300, paint=[(lambda P: np.where(P[:, 2] > 0, np.abs(P[:, 0]) - .017, 9.), 'main', -.09)]); collar(o, .055, .05, .42)
    for y in np.linspace(1.17, 1.77, 6): button(o, 0, y, .009)
    patch(o, .1, 1.71, .04, .045, 'main', -.07); return o
@piece
def top_shirtshort():
    g = Cloth('top', 3, folds=1.1).trunk(TEE, hem=1.08).sleeves(.28, .104, .108, .114).neck('v', -.02); o = g.sew('top_shirtshort', tris=3600, paint=[(lambda P: np.where((P[:, 2] > 0) & (P[:, 1] < 1.75), np.abs(P[:, 0]) - .017, 9.), 'main', -.09)]); collar(o, .055, .07, .62, tip=.045)
    for y in np.linspace(1.17, 1.72, 5): button(o, 0, y, .009)
    patch(o, .1, 1.7, .04, .045, 'main', -.07); return o
@piece
def top_sweater():
    g = Cloth('top', 3, off=.02, folds=1.3).trunk(WIDE, hem=1.1).sleeves(.765, .11, .1, .094, .094, .072).neck('crew', .004); o = g.sew('top_sweater', tris=4300, mat='knit', paint=[(nearneck(g, .034), 'trim', 0, 'knit'), (rib(g, .05), 'trim', 0, 'knit')]); return o
@piece
def top_turtleneck():
    g = Cloth('top', 3).trunk(FIT).sleeves(.75, .094, .08, .07, .07, .054).neck('high'); g.add(lambda P: smax(smax(np.hypot(P[:, 0], (P[:, 2] + .032) * .95) - .1, np.abs(P[:, 1] - 2.015) - .06, .02), 0 * P[:, 0] - 9, .01), .03); g.y1 = 2.08; o = g.sew('top_turtleneck', tris=4000, mat='knit', paint=[(rib(g, .03), 'main', -.12, 'knit'), (lambda P: 2.022 - P[:, 1], 'main', -.1, 'knit')], inside=False); return o
@piece
def top_gown():
    """a hospital gown"""
    K = [(.62, .3, .23, 0), (.9, .285, .215, 0), (1.2, .262, .19, 0), (1.5, .256, .182, .002), (1.74, .27, .186, .006), (1.86, .25, .152, -.004), (1.95, .14, .11, -.02), (2.02, .1, .1, -.02)]
    g = Cloth('top', 4, folds=1.2); g.skirt = .75; g.trunk(K).sleeves(.3, .108, .118, .13).neck('crew', .012); o = g.sew('top_gown', tris=4000, paint=[(nearneck(g, .012), 'trim'), (rib(g, .014), 'trim')]); [cord(o, [on(o, .0, y, True, .008)[0], on(o, -.03, y - .05, True, .012)[0], on(o, -.02, y - .11, True, .01)[0]], .005, 'trim') for y in (1.86, 1.55)]; return o

# ====================================================================== over: jackets, coats, vests
OVER = [(1.08, .266, .196, -.004), (1.2, .262, .193, 0), (1.42, .25, .188, .002), (1.62, .266, .2, .004), (1.76, .28, .207, .008), (1.86, .242, .168, -.006), (1.95, .142, .12, -.02), (2.02, .115, .118, -.02)]
@piece
def over_denim():
    g = Cloth('over', 5, off=.034, folds=1.1).trunk(OVER, hem=1.17).sleeves(.735, .122, .108, .094, .092, .074).neck('crew', .02).front([(1.17, .06), (1.5, .07), (1.8, .085), (1.95, .1)]); st = 'trim'; o = g.sew('over_denim', tris=4800, mat='denim', paint=[(rib(g, .034), 'main', -.12, 'denim'), (lambda P: np.where(P[:, 2] > 0, np.abs(np.abs(P[:, 1] - 1.735 + .35 * np.abs(np.abs(P[:, 0]) - .17)) - .0) - .003, 9.), 'main', -.4, 'denim')]); collar(o, .062, .062, .72, tip=.05, r=(.134, .132), mat='denim')
    for s in (1, -1): patch(o, s * .175, 1.67, .05, .05, 'main', -.08, .007, 'denim', flap=.018); button(o, s * .175, 1.7, .008, 'detail', 'metal'); [button(o, s * .083 + s * .01 * (y - 1.2), y, .0085, 'detail', 'metal') for y in np.linspace(1.24, 1.72, 4)]
    return o
@piece
def over_varsity():
    arm = lambda P: np.where(np.where(P[:, 0] > 0, arm_share(P, 1)[0], arm_share(P, -1)[0]) > .5, .05 - np.where(P[:, 0] > 0, arm_t(P, 1)[0], arm_t(P, -1)[0]), .05)
    g = Cloth('over', 5, off=.036, folds=1.2).trunk(OVER, hem=1.13).sleeves(.745, .128, .118, .106, .104, .076).neck('crew', .022).front([(1.13, .035), (1.5, .045), (1.8, .055), (1.95, .07)]); e = rib(g, .05); o = g.sew('over_varsity', tris=4800, paint=[(arm, 'trim', 0, 'leather'), (e, 'main', -.12, 'knit'), (lambda P: np.abs(g.edge(P) - .025) - .006, 'trim', 0, 'knit')]); collar(o, .04, .02, .5, 'main', -.12, r=(.136, .134), stand=1.2, drop=0, tip=0, mat='knit')
    for s in (1, -1): [button(o, s * .052 + s * .008 * (y - 1.2), y, .01, 'detail', 'gloss') for y in np.linspace(1.22, 1.76, 5)]; seam(o, [(s * .13, 1.36), (s * .2, 1.27)], .006, 'trim')
    return o
@piece
def over_puffer():
    g = Cloth('over', 5, off=.05, folds=.3).trunk(grow(OVER, .03, .035), hem=1.1).sleeves(.75, .14, .134, .124, .122, .09).neck('crew', .03).front([(1.1, .02), (1.5, .03), (1.8, .06), (1.95, .09)])
    def puff(P):
        a = np.where(P[:, 0] > 0, arm_share(P, 1)[0], arm_share(P, -1)[0]); t = np.where(P[:, 0] > 0, arm_t(P, 1)[0], arm_t(P, -1)[0]); return -.022 * np.sqrt(np.abs(np.sin(lerp((1.9 - P[:, 1]) * 27, t * 30 + .3, a))))
    b = g.base; g.base = lambda P: (lambda r: (r[0] + puff(P) + .012, *r[1:]))(b(P)); o = g.sew('over_puffer', tris=6000, res=.0115, mat='rubber', paint=[(rib(g, .02), 'trim')]); collar(o, .085, .03, .5, 'main', -.08, r=(.14, .138), stand=1.05, drop=-.3, tip=0, thick=.03, mat='rubber'); [seam(o, [(s * .026, 1.12), (s * .034, 1.5), (s * .062, 1.8)], .006, 'detail', mat='metal') for s in (1, -1)]; return o
@piece
def over_robe():
    """a dressing gown"""
    K = [(.5, .335, .27, .0), (.8, .312, .25, .0), (1.1, .285, .218, 0), (1.3, .262, .196, 0), (1.42, .256, .19, .002), (1.62, .28, .202, .004), (1.76, .294, .208, .008), (1.86, .27, .172, -.004), (1.95, .155, .125, -.02), (2.02, .115, .118, -.02)]
    F_ = [(.5, .1), (.9, .06), (1.25, .008), (1.36, .008), (1.6, .05), (1.85, .1), (1.95, .11)]; g = Cloth('over', 5, off=.036, folds=1.2); g.skirt = .7; g.trunk(K).sleeves(.7, .125, .122, .122, .13, .138).neck('crew', .02).front(F_); lap = lambda P: np.where(P[:, 2] > -.02, np.abs(np.abs(P[:, 0]) - prof(P[:, 1], F_, 1)) - .034 * ss(P[:, 1], 1.3, 1.7) - .012, 9.); o = g.sew('over_robe', tris=5200, paint=[(lap, 'trim'), (rib(g, .035), 'trim')]); collar(o, .05, .055, .55, 'trim', r=(.134, .132), stand=.5, tip=.0, thick=.016); band(o, 1.3, 1.36, .004, 'trim', 'cloth', -.08, .01)
    p, n = on(o, .02, 1.33, out=.02); o.add(((grid_sphere(3)[0] * A(.03, .024, .02)) + p, grid_sphere(3)[1]), 'trim', -.08, W=W_at(o, p), pat=False); [cord(o, [p, p + A(s * .02 + .01, -.08, .02), p + A(s * .035 + .01, -.2, .02)], [.012, .013, .016], 'trim', flat=.5, W=lambda V: weights(V, np.zeros(len(V)), .7)) for s in (1, -1)]; [patch(o, s * .17, 1.12, .06, .06, 'main', -.06, .008) for s in (1, -1)]; return o
@piece
def over_hivis():
    """a road worker's vest"""
    g = Cloth('over', 5, off=.034, folds=.6).trunk(OVER, hem=1.12).neck('v', .04).front([(1.12, .012), (1.72, .012), (1.76, .012), (1.95, .11)]); tape = lambda P: np.minimum(np.minimum(np.abs(P[:, 1] - 1.23) - .022, np.abs(P[:, 1] - 1.42) - .022), np.where(P[:, 1] > 1.42, np.abs(np.abs(P[:, 0]) - .14) - .02, 9.)); o = g.sew('over_hivis', tris=3400, paint=[(tape, 'trim', 0, 'foil'), (lambda P: np.where(g.edge(P) < .5, 9., 9.), 'detail')]); return o

# ====================================================================== bottoms
def waist(o, src='main', shade=-.1, mat='denim', y=1.325, h=.034, belt=None):
    band(o, y - h, y + .008, .002, src, mat, shade, .007)
    if belt: band(o, y - h + .004, y + .002, .01, belt, 'leather', 0, .008); p, n = hit(o.g, (0, y - h / 2, .6), (0, 0, -1)); G = [(-.026, -.02), (.026, -.02), (.026, .02), (-.026, .02)]; V, F = tube([(*q, 0) for q in G], .006, 6, 16, closed=True); o.add((np.asarray(V) + p + A(0, 0, .026), np.asarray(F)), 'detail', 0, 'metal', 'hips', pat=False)
def fly(o, src='main', mat='denim'): seam(o, [(.004, 1.3), (.004, 1.2), (.0, 1.14)], .0045, src, shade=-.35, mat=mat)
def leg_pockets(o, mat='denim', shade=-.3): [seam(o, [(s * .1, 1.29), (s * .145, 1.25), (s * .2, 1.235)], .0042, 'main', shade=shade, mat=mat) for s in (1, -1)]
def back_pockets(o, mat='denim'): [patch(o, s * .1, 1.18, .05, .055, 'main', -.08, .007, mat, back=True) for s in (1, -1)]
@piece
def bottoms_jeans():
    g = Cloth('bottoms', 2, off=.012, folds=1.1).trousers(.085, .138, .116, .096, .09, .088); sm = lambda P: np.where((P[:, 1] < 1.05), np.abs(np.arctan2((np.abs(P[:, 0]) - LEGX(P[:, 1])), np.abs(P[:, 2] - LEGZ(P[:, 1])) + 1e-6) - 1.45) * .1 - .003, 9.); o = g.sew('bottoms_jeans', tris=4000, mat='denim', paint=[(lambda P: P[:, 1] - .118, 'main', .14, 'denim')]); waist(o, belt='detail' if False else None); button(o, 0, 1.312, .011, 'detail', 'metal'); fly(o); leg_pockets(o); back_pockets(o); return o
@piece
def bottoms_joggers():
    g = Cloth('bottoms', 2, off=.014, folds=1.4).trousers(.14, .15, .132, .112, .1, .068, seat=.012); st = lambda P: np.where(P[:, 1] < 1.24, np.abs(np.arctan2(P[:, 2] - LEGZ(P[:, 1]), (np.abs(P[:, 0]) - LEGX(P[:, 1])) + 1e-9)) * .1 - .011, 9.); o = g.sew('bottoms_joggers', tris=4000, paint=[(lambda P: np.where(np.abs(P[:, 0]) > LEGX(P[:, 1]), st(P), 9.), 'trim'), (lambda P: P[:, 1] - .19, 'main', -.12, 'knit')]); waist(o, 'main', -.12, 'knit', h=.045); [cord(o, [on(o, s * .012, 1.31, out=.012)[0], on(o, s * .03, 1.25, out=.012)[0], on(o, s * .026, 1.19, out=.01)[0]], .005, 'trim') for s in (1, -1)]; return o
@piece
def bottoms_shorts():
    g = Cloth('bottoms', 2, off=.014, folds=1.).trousers(.66, .15, .146, .144, seat=.012); o = g.sew('bottoms_shorts', tris=3000, paint=[(lambda P: P[:, 1] - .69, 'main', -.1)]); waist(o, mat='cloth'); fly(o, mat='cloth'); leg_pockets(o, 'cloth'); back_pockets(o, 'cloth'); return o
@piece
def bottoms_boxers():
    g = Cloth('bottoms', 2, off=.012, folds=1.2).trousers(.86, .146, .144, .146, seat=.006); o = g.sew('bottoms_boxers', tris=2600, paint=[(lambda P: P[:, 1] - .876, 'main', -.1)]); waist(o, 'trim', 0, 'knit', h=.04); button(o, 0, 1.2, .007); return o
@piece
def bottoms_trousers():
    g = Cloth('bottoms', 2, off=.012, folds=.9).trousers(.08, .14, .12, .102, .096, .092, seat=.004); o = g.sew('bottoms_trousers', tris=3800); [seam(o, [(s * .125, 1.26), (s * .15, .9), (s * .165, .5), (s * .182, .12)], .0035, 'main', shade=-.2) for s in (1, -1)]; waist(o, mat='cloth', belt='trim'); fly(o, mat='cloth'); leg_pockets(o, 'cloth'); return o
@piece
def bottoms_skirt():
    K = [(.78, .3, .25, 0), (.95, .28, .23, 0), (1.15, .25, .185, -.004), (1.28, .222, .156, -.002), (1.35, .206, .147, 0)]; g = Cloth('bottoms', 2, off=.012, folds=.5); g.skirt = .8; g.trunk(K, top=1.345); b = g.base; g.base = lambda P: (lambda r: (r[0] - .012 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 18) * ss(P[:, 1], 1.25, .9), *r[1:]))(b(P)); g.covers = []; o = g.sew('bottoms_skirt', tris=3400, paint=[(lambda P: P[:, 1] - .81, 'trim')]); o.info['covers'] = [{'r': 1, 'v': [.9, 1.33]}, {'r': 4, 'v': [.86, 1.6]}, {'r': 5, 'v': [.86, 1.6]}]; waist(o, mat='cloth'); return o

# ====================================================================== shoes
def shoe(name, field, tris=1500, res=.0085, top=.17, paint=(), mat='leather', layer=1, lo=None, hi=None, W=None, **kw):
    """one shoe, mirrored. field(P) for the left foot"""
    o = Out(name, 'shoes'); f = lambda P: field(P); f2 = lambda P: field(side(P, -1)); a, b = np.asarray(lo or (.06, -.02, -.17)), np.asarray(hi or (.34, .2 if top < .2 else top + .05, .3)); V, F = mesh(f, res, tris, a, b, sharp=2)
    for s in (1, -1): Q = side(V, s); o.add((Q, F if s > 0 else F[:, ::-1]), 'main', 0, mat, W or shoe_w, field=f if s > 0 else f2, paint=[((lambda P, p=p, s=s: p[0](side(P, s))), *p[1:]) for p in paint], ao=.8, **kw)
    o.info = {'slot': 'shoes', 'layer': layer, 'covers': [{'r': 4, 'v': [-9, top]}, {'r': 5, 'v': [-9, top]}]}; o.f = f; return o
def shoe_w(V):
    W = weights(V, np.zeros(len(V)))
    for k in ('.L', '.R'): f = W[:, BI['foot' + k]].copy(); t = ss(V[:, 2], .1, .14); W[:, BI['foot' + k]] = f * (1 - t); W[:, BI['toe' + k]] += f * t
    return W
R6 = rot(0, 6, 0)
def last(P, w=1., L=1., top=.16, toe=1.):
    """the shape a shoe is built on"""
    c = Clay(.05); c.ball((.182, .07, -.06), (.062 * w, .075, .075 * L), .05); c.box((.192, .052, .09), (.068 * w, .05 * toe, .115 * L), .046, .05, R6); c.cone((.183, .07, -.045), (.184, top, -.04), .066 * w, .068 * w, .05); return smax(smax(c(P), P[:, 1] - top, .01), .001 - P[:, 1], .006)
def laces(o, n=4, y0=.115, y1=.158, z0=.12, z1=.02, src='trim', w=.03):
    for s in (1, -1):
        for i in range(n):
            u = i / (n - 1); z = lerp(z0, z1, u); P = [hit(o.f, (.187 + x, .5, z + .01 * k), (0, -1, -.35))[0] for k, x in ((0, -w), (1, -w * .4), (1, w * .4), (0, w))]
            if any(p is None for p in P): continue
            cord(o, [side(p + A(0, .004, .001), s) for p in P], .0058, src, W=shoe_w)
@piece
def shoes_sneakers():
    f = lambda P: smin(last(P, 1.02, 1.03, .175), smax(ell(P * A(1, 1, 1), (.19, .022, .045), (.09, .045, .2)), np.abs(P[:, 1] - .022) - .02, .008), .006); o = shoe('shoes_sneakers', f, 1900, paint=[(lambda P: P[:, 1] - .04, 'trim', 0, 'rubber'), (lambda P: np.where(P[:, 1] > .04, ell(P, (.2, .03, .26), (.09, .075, .09)), 9.), 'trim', 0, 'rubber'), (lambda P: np.where(np.abs(P[:, 0] - .186) > .045, np.abs(P[:, 1] - .085 - .5 * (P[:, 2] - .02)) - .009, 9.), 'detail'), (lambda P: .162 - P[:, 1], 'main', -.45)]); laces(o); return o
@piece
def shoes_boots():
    shaft = lambda P: smax(smax(np.hypot(P[:, 0] - LEGX(P[:, 1]), P[:, 2] - LEGZ(P[:, 1]) + .004) - np.interp(P[:, 1], [.1, .2, .36], [.075, .078, .094]), P[:, 1] - .38, .012), .08 - P[:, 1], .01); f = lambda P: smin(smin(last(P, 1.1, 1.06, .17, 1.15), shaft(P), .03), smax(ell(P, (.19, .02, .04), (.096, .06, .205)), np.abs(P[:, 1] - .02) - .021, .006), .004); o = shoe('shoes_boots', f, 2400, top=.38, layer=4, paint=[(lambda P: P[:, 1] - .036, 'trim', 0, 'rubber'), (lambda P: .352 - P[:, 1], 'main', -.2), (lambda P: ell(P, (.2, .05, .2), (.09, .08, .075)), 'main', -.12)], hi=(.34, .42, .32)); laces(o, 5, z0=.13, z1=-.0, src='detail')
    for s in (1, -1):
        for y in (.2, .25, .3): P = [hit(o.f, (LEGX(y) + x, y + dy, .3), (0, 0, -1))[0] for x, dy in ((-.034, -.012), (-.012, .004), (.012, .004), (.034, -.012))]; cord(o, [side(p + A(0, 0, .003), s) for p in P if p is not None], .0062, 'detail', W=shoe_w)
    return o
@piece
def shoes_slippers():
    f = lambda P: smin(smax(last(P, 1.12, 1.04, .15, 1.25), -np.maximum(ell(P, (.183, .145, -.07), (.066, .085, .13)), -P[:, 1] + .04), .012), smax(ell(P, (.19, .014, .035), (.09, .05, .19)), np.abs(P[:, 1] - .014) - .013, .006), .006); o = shoe('shoes_slippers', f, 1700, top=.03, mat='fur', paint=[(lambda P: P[:, 1] - .024, 'trim', 0, 'rubber'), (lambda P: np.abs(ell(P, (.183, .145, -.07), (.066, .085, .13))) - .02, 'detail', 0, 'fur')]); o.info['covers'] = [{'r': r, 'v': [-9, .025]} for r in (4, 5)]; return o
@piece
def shoes_sandals():
    f = lambda P: smax(ell(P, (.19, .012, .035), (.082, .05, .18)), np.abs(P[:, 1] - .012) - .0125, .006); o = shoe('shoes_sandals', f, 900, top=0, mat='rubber', paint=[(lambda P: P[:, 1] - .006, 'trim', 0, 'rubber')]); o.info['covers'] = []
    for s in (1, -1):
        for pts, r in (([(.125, .02, .1), (.15, .078, .09), (.2, .088, .085), (.255, .05, .075), (.262, .018, .07)], .012), ([(.13, .02, -.02), (.135, .1, -.01), (.182, .15, .02), (.236, .1, -.01), (.24, .02, -.02)], .011)):
            P = np.array(pts); Q = curve(list(P), 14)
            for _ in range(5): d = BODY['field'](Q); Q = Q + grad(BODY['field'], Q) * np.maximum(0, .006 - d)[:, None]
            cord(o, [side(q, s) for q in Q], r, 'main', 'leather', 8, 16, shoe_w, flat=.45)
    return o
