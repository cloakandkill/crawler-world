"""
CRAWLER WORLD: beards, eyewear, and what hangs on necks, hands, waists and backs (guide: docs/HEROES.md).
push = how a piece moves out over thick clothes underneath: 'out' (all round the body), 'back' (straight backwards)
"""
from bits import *; import body as _B
# ====================================================================== beards: a coat of hair laid on the jaw
MO = A(0, 2.189, .2)
def beard(name, line, thick, add=None, tris=1300, low=2.075, strands=70., streak=.0045, moust=None, hole=(.046, .0125), res=.0075, sharp=2):
    """line: how high it reaches [(angle from the front in degrees, height)]. thick(angle, height) -> how thick in model units"""
    o = Thing(name, 'beard', 6, bone='head'); C = Clay(.03)
    if add: add(C)
    def f(P):
        a = np.degrees(np.arctan2(np.abs(P[:, 0]), P[:, 2] + .02)); y = P[:, 1]; top = np.interp(a, [k[0] for k in line], [k[1] for k in line]); m = ss(top - y, -.004, .016) * ss(y, low, low + .03) * ss(np.interp(a, [k[0] for k in line][-1:], [0.]) + line[-1][0] + 4 - a, 0, 6); t = thick(a, y) * m
        if moust is not None: x = np.abs(P[:, 0]); mm = ss(np.interp(x, moust[0], moust[1]) - y, -.003, .008) * ss(y - np.interp(x, moust[0], moust[2]), -.003, .006) * (x < moust[0][-1]) * (P[:, 2] > .1); t = np.maximum(t, mm * moust[3])
        q = HEAD_F(P) - t + .008 * (t < .003); q = smax(q, -ell(P, MO, (*hole, .06)), .004)
        if C.S: q = smin(q, C(P), .02)
        w = noise(P, 13, 3); return q + streak * np.cos(P[:, 0] * strands + w * 1.4 + a * .02) * ss(t, .0, .012) * .8 + .0015
    lo, hi = A(-.22, 1.72 if C.S else 2.0, -.08), A(.22, 2.36, .34 if C.S else .3); h = lambda V: np.where(np.cos(V[:, 0] * strands + noise(V, 13, 3) * 1.4) > .55, -.16, 0.); VF = mesh(f, res, tris, lo, hi, sharp=sharp); o.add(VF, 'hair', 0, 'hair', 'head' if not C.S else (lambda V: weights(V, np.ones(len(V)))), field=f, ao=.7, pat=False, shades=h, region=0); return o
FULL = [(0, 2.168), (12, 2.17), (16, 2.205), (28, 2.2), (52, 2.215), (74, 2.245), (88, 2.33), (100, 2.34)]; STA = ([0, .012, .03, .048, .06], [2.222, 2.226, 2.219, 2.2, 2.18], [2.2, 2.199, 2.196, 2.178, 2.16])
@piece
def beard_short(): return beard('beard_short', FULL, lambda a, y: .014 + 0 * a, moust=(*STA, .013), tris=1300)
@piece
def beard_full(): return beard('beard_full', FULL, lambda a, y: .034 - .012 * ss(a, 50, 95) + .01 * ss(y, 2.16, 2.1) * ss(a, 60, 20), moust=(*STA, .02), low=2.06, tris=1500)
@piece
def beard_long(): return beard('beard_long', FULL, lambda a, y: .032 - .01 * ss(a, 50, 95), lambda c: c.limb([(0, 2.11, .13), (0, 2.0, .16), (0, 1.88, .175), (.004, 1.8, .165)], [.082, .076, .05, .012]), moust=(*STA, .022), tris=1700, res=.0085)
@piece
def beard_goatee(): return beard('beard_goatee', [(0, 2.168), (9, 2.17), (13, 2.2), (18, 2.19), (24, 2.1)], lambda a, y: .02 + 0 * a, lambda c: c.limb([(0, 2.105, .165), (0, 2.06, .185), (0, 2.02, .185)], [.028, .022, .005]), moust=(*STA, .012), tris=700)
@piece
def beard_moustache(): return beard('beard_moustache', [(0, 1.5), (5, 1.5)], lambda a, y: 0 * a, moust=([0, .012, .03, .05, .068], [2.223, 2.23, 2.226, 2.206, 2.172], [2.199, 2.197, 2.19, 2.168, 2.15], .02), tris=600, res=.0055, hole=(.03, .006))
@piece
def beard_handlebar():
    def add(c):
        for s in (1, -1): c.limb([(s * .008, 2.212, .232), (s * .04, 2.206, .222), (s * .075, 2.19, .198), (s * .098, 2.206, .19), (s * .094, 2.226, .19)], [.014, .017, .012, .008, .003], .008)
    return beard('beard_handlebar', [(0, 1.5), (5, 1.5)], lambda a, y: 0 * a, add, tris=800, res=.005, streak=.002)
@piece
def beard_chops(): return beard('beard_chops', [(0, 1.5), (27, 1.5), (30, 2.18), (44, 2.225), (60, 2.24), (76, 2.26), (90, 2.33), (100, 2.34)], lambda a, y: .03 - .008 * ss(a, 60, 95), low=2.09, tris=1200)
@piece
def beard_braided():
    def add(c):
        c.ball((0, 2.09, .16), (.05, .04, .04)); y = 2.05
        for i in range(7): c.ball(((-1) ** i * .012, y - i * .034, .18 - i * .003), (.026 - i * .0014, .024, .022), .008)
        c.ball((0, y - 7.4 * .034, .16), (.017, .035, .015), .006)
    o = beard('beard_braided', FULL, lambda a, y: .02 + 0 * a, add, moust=(*STA, .015), tris=1700, res=.0075); hoop(o, (0, 1.822, .162), (.017, .017), .007, 'main', 'metal', rot(90), W='head'); return o
@piece
def beard_wizard(): return beard('beard_wizard', FULL, lambda a, y: .036 - .01 * ss(a, 50, 95), lambda c: (c.limb([(0, 2.1, .13), (.0, 1.95, .19), (.03, 1.78, .21), (-.01, 1.62, .2), (.02, 1.52, .19)], [.095, .095, .07, .038, .006]), [c.limb([(s * .02, 2.21, .23), (s * .07, 2.15, .21), (s * .1, 2.04, .21)], [.017, .017, .003], .01) for s in (1, -1)]), moust=(*STA, .02), tris=2000, res=.0095) if False else beard('beard_wizard', FULL, lambda a, y: .036 - .01 * ss(a, 50, 95), lambda c: (c.limb([(0, 2.1, .13), (.0, 1.98, .185), (.02, 1.86, .2), (-.01, 1.78, .19)], [.095, .092, .06, .012]), [c.limb([(s * .02, 2.21, .23), (s * .07, 2.15, .21), (s * .1, 2.04, .21)], [.017, .017, .003], .01) for s in (1, -1)]), moust=(*STA, .02), tris=1900, res=.009)
@piece
def beard_forked(): return beard('beard_forked', FULL, lambda a, y: .026 - .008 * ss(a, 50, 95), lambda c: [c.limb([(s * .035, 2.1, .14), (s * .05, 2.02, .17), (s * .062, 1.93, .175)], [.048, .036, .005], .012) for s in (1, -1)], moust=(*STA, .018), tris=1500, res=.008)

# ====================================================================== on the face
EX, EY = .079, 2.32
def glasses(name, pts=None, r=(.05, .042), th=.0052, src='main', mat='gloss', lens=None, glass='trim', z=.236, y=EY - .002, w=EX, wrap=16, arms=True, lensmat='glass', bridge=.016, tilt=0., n=22):
    o = Thing(name, 'eyewear', 7, bone='head'); P2 = pts or [(math.cos(tau * i / n) * r[0], math.sin(tau * i / n) * r[1]) for i in range(n)]
    for s in (1, -1):
        R = rot(-4, s * wrap, s * tilt); at = A(s * w, y, z - .012); C = [at + R @ A(px * s, py, 0) for px, py in P2]
        if th: rod(o, C + [C[0], C[1]][:1], th, src, mat, 6, len(C) + 1, W='head')
        if lensmat: Q = [at + R @ A(px * s * .97, py * .97, 0) for px, py in (P2 if s > 0 else P2[::-1])]; k = len(Q); V = np.array(Q + [at + R @ A(0, 0, .007)] + [q - R @ A(0, 0, .004) for q in Q]); Fc = [(i, (i + 1) % k, k) for i in range(k)] + [(i, k + 1 + i, k + 1 + (i + 1) % k) for i in range(k)] + [(i, k + 1 + (i + 1) % k, (i + 1) % k) for i in range(k)]; raw(o, (V, np.array(Fc)), glass, 0, lensmat, W='head')
        if arms: e = at + R @ A(s * max(p[0] for p in P2), .012, 0); rod(o, [e, A(s * .196, y + .012, .12), A(s * .206, y + .012, -.02), A(s * .2, y - .02, -.055)], th * .85 or .004, src, mat, 5, W='head')
    if bridge: rod(o, [A(-w + (r[0] if not pts else max(p[0] for p in pts) * .92), y + .008, z - .004), A(0, y + bridge, z + .008), A(w - (r[0] if not pts else max(p[0] for p in pts) * .92), y + .008, z - .004)], th * .9 or .004, src, mat, 5, W='head')
    return o
@piece
def eyewear_round(): return glasses('eyewear_round', r=(.046, .046), th=.0055, mat='metal', lensmat=None)
@piece
def eyewear_square(): return glasses('eyewear_square', [(-.044, .034), (.05, .036), (.05, -.02), (.04, -.034), (-.034, -.034), (-.044, -.024)], th=.0085, lensmat=None)
@piece
def eyewear_shades(): return glasses('eyewear_shades', [(-.046, .032), (.06, .036), (.056, -.01), (.03, -.036), (-.02, -.036), (-.044, -.012)], th=.008, lensmat='gloss')
@piece
def eyewear_aviators(): return glasses('eyewear_aviators', [(-.04, .03), (.03, .036), (.054, .02), (.05, -.02), (.02, -.05), (-.02, -.046), (-.042, -.01)], th=.004, mat='metal', lensmat='gloss', bridge=.03)
@piece
def eyewear_taped():
    o = glasses('eyewear_taped', [(-.044, .032), (.048, .034), (.05, -.022), (.038, -.034), (-.034, -.034), (-.044, -.024)], th=.0085, lensmat=None); c = Clay(.006); c.box((0, 2.334, .244), (.019, .012, .01), .006); lump(o, c, 'detail', 120, .006, 'cloth'); return o
@piece
def eyewear_patch():
    o = Thing('eyewear_patch', 'eyewear', 7, bone='head'); slab(o, [(-.05, .034), (.05, .034), (.05, 0), (.026, -.036), (-.026, -.036), (-.05, 0)], .012, (-EX, 2.322, .214), rot(-3, -18, 0), 'main', 'leather', puff=.03); f = lambda P: _B.HEAD(P); P = [hit(f, HC + A(0, .02, 0) + A(math.sin(a), .22 * math.sin(a), math.cos(a)) * .6, -A(math.sin(a), .22 * math.sin(a), math.cos(a)), 1.) for a in np.linspace(0, tau, 26, endpoint=False)]; ribbon(o, P, .008, 'main', 'leather', .004, .005, W='head', closed=True); return o
@piece
def eyewear_goggles():
    o = Thing('eyewear_goggles', 'eyewear', 7, bone='head')
    for s in (1, -1): R = rot(86, 0, 0); R = rot(0, s * 17, 0) @ R; turn(o, [(.06, 0), (.062, .02), (.054, .032), (.045, .034), (.045, .026)], (s * .08, 2.32, .196), 'main', 20, R, 'metal'); turn(o, [(0, .03), (.046, .027)], (s * .08, 2.32, .196), 'trim', 18, R, 'glass'); turn(o, [(.057, -.012), (.066, -.006), (.066, .01), (.06, .012)], (s * .08, 2.32, .196), 'detail', 18, R, 'leather')
    rod(o, [A(-.025, 2.33, .228), A(.025, 2.33, .228)], .01, 'detail', 'leather', 6, W='head'); P = [hit(_B.HEAD, HC + A(math.sin(a), .0, math.cos(a)) * .6 + A(0, -.02 + .03 * (1 - math.cos(a)) * .5, 0), -A(math.sin(a), 0, math.cos(a)), 1.) for a in np.linspace(.72, tau - .72, 20)]; ribbon(o, P, .016, 'detail', 'leather', .006, .006, W='head'); return o
@piece
def eyewear_mask():
    """a paper mask from the chemist's"""
    o = Thing('eyewear_mask', 'eyewear', 7, bone='head'); G = []
    for i in range(13):
        a = lerp(-62, 62, i / 12); row = []
        for j in range(8): y = lerp(2.262, 2.085, j / 7) - abs(a) / 62 * lerp(-.012, -.05, j / 7) * 1.; d = A(math.sin(D(a)), 0, math.cos(D(a))); p, m = hit(_B.HEAD, A(0, y, .0) + d * .5, -d, 1.); p = p if p is not None else A(0, y, 0) + d * .13; row.append(p + d * (.012 + .024 * math.sin(pi * min(1, (j + .5) / 7)) * math.cos(D(a) * 1.3)) + A(0, 0, .004 * (j % 2)))
        G.append(row)
    raw(o, sheet(np.array(G), .007), 'main', 0, 'cloth', pat=True)
    for s in (1, -1): [rod(o, [A(s * .15, 2.25 - .1 * k, .075), A(s * .196, 2.29 - .03 * k, .0), A(s * .206, 2.32 - .06 * k, -.05)], .0032, 'main', 'cloth', 4, W='head', shade=-.1) for k in (0, 1)]
    return o

# ====================================================================== round the neck
def neckring(f=None, y=1.985, tilt=.05, n=28, r=.7): return over((0, y, -.02), [A(math.sin(a), 0, math.cos(a)) for a in np.linspace(0, tau, n, endpoint=False)], f)
@piece
def neck_scarf():
    o = Thing('neck_scarf', 'neck', 8, 'out'); c = Clay(.012); n = 24
    for k, (y, r, t) in enumerate(((1.99, .122, .036), (2.035, .112, .034))):
        for i in range(n): a = tau * i / n; c.ball((math.sin(a) * r, y - .03 * math.cos(a) + .008 * math.sin(a * 3 + k * 2), -.022 + math.cos(a) * r * 1.08), (t, t * .82, t), .02)
    lump(o, F(lambda P: c(P) - .003 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 30), (-.24, 1.88, -.26), (.24, 2.12, .22)), 'main', 1300, .0095, 'knit', W=lambda V: weights(V, ss(V[:, 1], 2.02, 2.12) * .6))
    for s, L, x in ((1, .5, .05), (-1, .4, -.02)):
        G = []
        for i in range(12): u = i / 11; y = 1.96 - L * u; p, m = hit(TORSO, A(x + s * .03 * u, y, .8), A(0, 0, -1)); p = p if p is not None else G[-1][1]; G.append([p + A(w * .045, 0, .02 + .006 * (1 - w * w) + .004 * math.sin(u * 9))for w in (-1, 0, 1)])
        o.add(sheet(np.array(G), .016), 'main', 0, 'knit', lambda V: weights(V, np.zeros(len(V))), ao=.6, paint=[(lambda P, e=G[-1][1][1]: np.abs(P[:, 1] - e - .05) - .016, 'trim')]); e = G[-1]; [rod(o, [lerp(e[0], e[2], k / 5), lerp(e[0], e[2], k / 5) + A(0, -.035, .002)], [.007, .009], 'trim', 'knit', 5, W=lambda V: weights(V, np.zeros(len(V)))) for k in range(6)]
    return o
@piece
def neck_tie():
    o = Thing('neck_tie', 'neck', 8, 'out'); G = []
    for i in range(12): u = i / 11; y = 1.93 - .5 * u; p, m = hit(TORSO, A(0, y, .8), A(0, 0, -1)); w = .02 + .032 * u if u < .93 else .012; G.append([p + A(k * w, 0, .012 + .005 * (1 - k * k)) for k in (-1, 0, 1)])
    o.add(sheet(np.array(G), .007), 'main', 0, 'cloth', lambda V: weights(V, np.zeros(len(V))), ao=.5); c = Clay(.01); c.box(G[0][1] + A(0, .012, .006), (.026, .024, .014), .01, taper=-.2); lump(o, c, 'main', 120, .008, shade=-.12, W=lambda V: weights(V, np.zeros(len(V)))); ribbon(o, over((0, 1.99, -.02), [norm(A(math.sin(a), .02 - .09 * math.cos(a), math.cos(a))) for a in np.linspace(0, tau, 26, endpoint=False)]), .011, 'main', 'cloth', .008, .006, closed=True); return o
def chainpath(drop=.16, w=.1, n=15, y=1.985):
    L = []
    for i in range(n): u = -1 + 2 * i / (n - 1); x = u * w * (1 - .1 * abs(u)); yy = y - drop * (1 - abs(u) ** 1.7) ; p, m = hit(TORSO, A(x, yy, .8), A(0, 0, -1)); L.append(p + m * .008)
    return L
@piece
def neck_chain():
    o = Thing('neck_chain', 'neck', 8, 'out'); B_ = neckring(y=1.99); back_ = [p + m * .008 for p, m in B_ if p[2] < -.02]; L = chainpath(.17, .1); rod(o, L, .0085, 'main', 'metal', 6, 40, W=lambda V: weights(V, np.zeros(len(V)))); rod(o, [L[-1]] + sorted(back_, key=lambda p: -p[0]) + [L[0]], .0085, 'main', 'metal', 5, 22, W=lambda V: weights(V, np.zeros(len(V)))); return o
@piece
def neck_dogtags():
    o = Thing('neck_dogtags', 'neck', 8, 'out'); L = chainpath(.24, .085); W0 = lambda V: weights(V, np.zeros(len(V))); rod(o, L, .004, 'main', 'metal', 5, 34, W=W0); b = [p + m * .006 for p, m in neckring(y=1.99) if p[2] < -.02]; rod(o, [L[-1]] + sorted(b, key=lambda p: -p[0]) + [L[0]], .004, 'main', 'metal', 4, 18, W=W0); m = L[len(L) // 2]; tag = [(-.016, .03), (.016, .03), (.02, .02), (.02, -.02), (.012, -.03), (-.012, -.03), (-.02, -.02), (-.02, .02)]; slab(o, tag, .006, m + A(.008, -.035, .008), rot(-8, 0, -14), 'main', 'metal', W=W0, puff=.005); slab(o, tag, .006, m + A(-.01, -.03, .014), rot(-8, 0, 12), 'main', 'metal', W=W0, puff=.005, shade=.1); return o
@piece
def neck_lanyard():
    """the badge from the job you were on your way to"""
    o = Thing('neck_lanyard', 'neck', 8, 'out'); W0 = lambda V: weights(V, np.zeros(len(V))); L = chainpath(.36, .1, 21); [ribbon(o, [(p, A(0, 0, 1)) for p in L], .008, 'main', 'cloth', .004, .004, W=W0)]; m = L[len(L) // 2]; slab(o, [(-.042, .055), (.042, .055), (.042, -.055), (-.042, -.055)], .008, m + A(0, -.07, .012), rot(-3), 'detail', 'gloss', W=W0, puff=.006); slab(o, [(-.03, .02), (.0, .02), (.0, -.018), (-.03, -.018)], .004, m + A(0, -.07, .021), rot(-3), 'trim', 'gloss', W=W0, puff=.004); slab(o, [(-.03, -.026), (.03, -.026), (.03, -.036), (-.03, -.036)], .004, m + A(0, -.07, .021), rot(-3), 'main', 'gloss', W=W0, puff=.004); return o
@piece
def neck_towel():
    o = Thing('neck_towel', 'neck', 8, 'out'); W0 = lambda V: weights(V, np.zeros(len(V))); G = []; n = 26
    for i in range(n):
        u = -1 + 2 * i / (n - 1); a = abs(u); s = 1 if u >= 0 else -1
        if a < .42: b = a / .42; d = norm(A(math.sin(b * 1.9) * s, .25, -math.cos(b * 1.9))); p, m = hit(TORSO, A(0, 1.97, -.02) + d * .6, -d); G.append([p + m * .014 + A(0, -.03, 0) + norm(A(m[0], 0, m[2])) * .02, p + m * .024, p + m * .02 + A(0, .035, 0)])
        else: b = (a - .42) / .58; y = 1.95 - .42 * b; q = [hit(TORSO, A(s * (.105 + .05 * k + .01 * b), y, .8), A(0, 0, -1))[0] for k in (1, 0, -1)]; G.append([p + A(0, 0, .016) for p in q])
    o.add(sheet(np.array(G), .018), 'main', 0, 'fur', W0, ao=.6, paint=[(lambda P: np.where(P[:, 2] > .02, np.abs(P[:, 1] - 1.6) - .018, 9.), 'trim', 0, 'fur')]); return o
@piece
def neck_teeth():
    """somebody else's teeth"""
    o = Thing('neck_teeth', 'neck', 8, 'out'); W0 = lambda V: weights(V, np.zeros(len(V))); L = chainpath(.2, .1, 15); rod(o, L, .0055, 'trim', 'leather', 5, 40, W=W0); b = [p + m * .006 for p, m in neckring(y=1.99) if p[2] < -.02]; rod(o, [L[-1]] + sorted(b, key=lambda p: -p[0]) + [L[0]], .0055, 'trim', 'leather', 4, 18, W=W0)
    for i in range(2, 13): k = 1 - abs(i - 7) / 8; rod(o, [L[i] + A(0, .004, .004), L[i] + A(.004, -.03 * k - .012, .012), L[i] + A(-.004, -.06 * k - .02, .006)], [.0085, .0085 * (.6 + .5 * k), .0015], 'main', 'bone', 6, W=W0)
    return o

# ====================================================================== hands
def hand_f(P, off): return _B.WHOLE(P) - off
def glove(name, off=.008, up=.02, src='main', mat='leather', fingers=True, tris=1100, paint=(), only=None, cuff=0., res=.0062):
    o = Thing(name, 'hands', 7); c = ARM_L[2] + .012 - up
    for s in ((only,) if only else (1, -1)):
        t = lambda P, s=s: arm_t(P, s)[0]; tip = lambda P, s=s: t(P) - (ARM_L[2] + .118); f = lambda P, s=s: smax(smax(_B.WHOLE(P) - off - cuff * ss(t(P), c + .05, c), c - t(P), .005), tip(P) if not fingers else -9 + 0 * P[:, 0], .005); a, b = side(A(.6, .92, -.13), s), side(A(1.02, 1.4 + up * .5, .25), s); VF = mesh(F(f, np.minimum(a, b), np.maximum(a, b)), res, tris, np.minimum(a, b), np.maximum(a, b), sharp=1)
        o.add(VF, src, 0, mat, _B.body_weights, field=f, ao=.8, ao_min=.2, paint=[((lambda P, p=p, s=s: p[0](P, s)), *p[1:]) for p in paint])
    cov = [{'r': 2 if s > 0 else 3, 'v': [round(c + .01, 3), 9 if fingers else round(ARM_L[2] + .11, 3)]} for s in ((only,) if only else (1, -1))]; o.info['covers'] = cov; o.cut = c; return o
@piece
def hands_gloves(): return glove('hands_gloves', .0075, .05, paint=[(lambda P, s: arm_t(P, s)[0] - ARM_L[2] - .012 + .05 - .02, 'trim')])
@piece
def hands_fingerless(): return glove('hands_fingerless', .008, .04, fingers=False, mat='leather', tris=800, paint=[(lambda P, s: arm_t(P, s)[0] - ARM_L[2] + .012, 'trim')])
@piece
def hands_rubber(): return glove('hands_rubber', .009, .16, mat='rubber', cuff=.018, paint=[(lambda P, s: arm_t(P, s)[0] - ARM_L[2] - .012 + .16 - .016, 'main', -.18, 'rubber')])
@piece
def hands_wraps():
    k = lambda P, s: np.sin(arm_t(P, s)[0] * 190 + P[:, 2] * 22 * s) * .5 + .28; o = glove('hands_wraps', .008, .1, fingers=False, mat='cloth', tris=1100, paint=[(lambda P, s: (np.sin(arm_t(P, s)[0] * 150 + P[:, 2] * 26) + .82) * .006, 'main', -.3)]); return o
def bracelet(o, s, t, th, src='main', mat='metal', r=0., w=1., n=20, out=.004, W=None):
    ax = norm(side(WR, s) - side(EL, s)); c = side(EL, s) + ax * (t - ARM_L[1]); R = frame(ax); C = []
    for i in range(n): d = R @ A(math.cos(tau * i / n), 0, math.sin(tau * i / n)); p, m = hit(_B.WHOLE, c + d * .3, -d, .4); C.append((p, m))
    ribbon(o, C, th * w, src, mat, out, th * .8, W=W or (lambda V: weights(V, np.zeros(len(V)))), closed=True); return C, ax
@piece
def hands_watch():
    o = Thing('hands_watch', 'hands', 7); t = ARM_L[2] - .045; C, ax = bracelet(o, 1, t, .013, 'trim', 'leather', w=1.1); p, m = max(C, key=lambda q: q[0][0] * .8 + q[0][1] * .6); R = frame(m, ax); turn(o, [(0, .017), (.021, .016), (.026, .01), (.027, -.004)], p, 'main', 16, R, 'metal', W='fore.L'); turn(o, [(0, .0185), (.019, .0175)], p, 'detail', 14, R, 'glow', W='fore.L'); return o
@piece
def hands_bands():
    o = Thing('hands_bands', 'hands', 7); [bracelet(o, s, ARM_L[2] - .06, .03, 'main', 'knit', out=.012, w=.95) for s in (1, -1)]; [bracelet(o, s, ARM_L[2] - .06, .006, 'trim', 'knit', out=.032) for s in (1, -1)]; return o

# ====================================================================== waist
@piece
def waist_belt(): o = Thing('waist_belt', 'waist', 6, 'out'); belt(o); return o
@piece
def waist_fanny():
    o = Thing('waist_fanny', 'waist', 6, 'out'); P = belt(o, 1.29, .026, 'trim', 'cloth', tilt=-.01, buckle=None); p = P[2][0]; c = Clay(.03); c.box(p + A(0, -.03, .055), (.115, .058, .032), .03); lump(o, c, 'main', 500, .011, 'cloth', W='belt', paint=[(lambda q: np.abs(q[:, 1] - p[1] - .004) - .005, 'detail', 0, 'metal')]); c = Clay(.02); c.box(p + A(0, -.045, .088), (.085, .034, .012), .012); lump(o, c, 'main', 220, .01, 'cloth', shade=-.12, W='belt'); return o
@piece
def waist_tools():
    o = Thing('waist_tools', 'waist', 6, 'out'); P = belt(o, 1.27, .045); n = len(P)
    for i, (h, d) in ((7, (.12, .03)), (29, (.12, .03)), (12, (.09, .035))): p, m = P[i]; R = frame(UP, m); c = Clay(.012); c.box(p + m * (.035 + d * .5) + A(0, -.05, 0), (.05, h * .5, d), .014, R=np.c_[np.cross(UP, m), UP, m]); lump(o, c, 'main', 240, .011, 'leather', shade=-.08, W='belt')
    p, m = P[7]; q = p + m * .05; rod(o, [q + A(0, -.06, 0), q + A(0, .06, 0)], .009, 'trim', 'wood', 6, W='belt'); c = Clay(.004); c.box(q + A(0, .07, .0), (.014, .014, .04), .006); lump(o, c, 'detail', 120, .007, 'metal', W='belt'); p, m = P[29]; q = p + m * .05; [rod(o, [q + A(0, -.05, z), q + A(0, .055 + z, z)], [.012, .01], c_, 'gloss', 6, W='belt') for z, c_ in ((-.02, '#d8433c'), (.022, '#ffd23a'))]; return o
@piece
def waist_hoodie():
    """a hoodie tied round the middle"""
    o = Thing('waist_hoodie', 'waist', 6, 'out'); g = Cloth('waist', 6, off=.03, folds=1.4); g.skirt = .8; K = [(.78, .285, .235, -.02), (.95, .28, .225, -.015), (1.15, .27, .2, -.008), (1.27, .25, .176, 0), (1.31, .245, .172, 0)]; g.trunk(K, top=1.31).front([(.78, .22), (1.0, .2), (1.2, .12), (1.31, .1)]); q = g.sew('waist_hoodie', tris=1800, paint=[(lambda P: P[:, 1] - .82, 'main', -.12, 'knit')]); o.parts += q.parts; o.slots = q.slots; o.ix = q.ix; P = [(p, m) for p, m in over((0, 1.285, 0), [A(math.sin(a), 0, math.cos(a)) for a in np.linspace(0, tau, 30, endpoint=False)])]; ribbon(o, P, .034, 'main', 'cloth', .03, .02, W='belt', closed=True, shade=-.06); f = P[0][0]; c = Clay(.012); c.ball(f + A(0, 0, .06), (.05, .04, .032)); c.limb([f + A(.02, -.01, .07), f + A(.07, -.12, .08), f + A(.09, -.24, .06)], [.034, .032, .034]); c.limb([f + A(-.02, -.01, .07), f + A(-.05, -.1, .085), f + A(-.045, -.21, .07)], [.034, .032, .034]); lump(o, c, 'main', 520, .011, 'cloth', W='belt', shade=-.04); return o
@piece
def waist_rope():
    o = Thing('waist_rope', 'waist', 6, 'out'); W = 'belt'
    for k in range(2): P = over((0, 1.262 + k * .026, 0), [A(math.sin(a), .0, math.cos(a)) for a in np.linspace(0, tau, 40, endpoint=False)]); L = [p + m * (.022 + .002 * (i % 2)) for i, (p, m) in enumerate(P)]; rod(o, L + [L[0]], .0135, 'main', 'straw', 6, 41, W=W)
    f = P[0][0]; c = Clay(.008); c.ball(f + A(0, -.01, .04), .03); lump(o, c, 'main', 120, .009, 'straw', W=W); [rod(o, [f + A(0, -.02, .045), f + A(s * .03, -.1, .06), f + A(s * .025, -.2 - .03 * s, .05)], [.0125, .0125, .016], 'main', 'straw', 6, W=W) for s in (1, -1)]; return o

# ====================================================================== backs. Everything hangs on the bone 'back', middle of the shoulder blades about (0, 1.72, -.2)
def Pack(name, straps_=True, strap='trim', w=.021, mat='cloth'):
    o = Thing(name, 'back', 9, 'back', bone='back')
    if straps_: straps(o, strap, w, mat)
    return o
@piece
def back_pack():
    o = Pack('back_pack'); c = Clay(.03); c.box((0, 1.6, -.295), (.17, .215, .085), .07); lump(o, F(lambda P: c(P) - .003 * noise(P, 9, 2), (-.26, 1.3, -.46), (.26, 1.9, -.12)), tris=900, res=.013, paint=[(lambda P: np.where(P[:, 2] < -.2, np.abs(P[:, 1] - 1.72 + .3 * np.abs(P[:, 0]) ** 2) - .006, 9.), 'detail', 0, 'metal')]); d = Clay(.02); d.box((0, 1.5, -.39), (.125, .095, .03), .028); lump(o, d, 'main', 420, .012, shade=-.1, paint=[(lambda P: np.abs(P[:, 1] - 1.565) - .005, 'detail', 0, 'metal')]); rod(o, [A(-.035, 1.8, -.24), A(0, 1.87, -.245), A(.035, 1.8, -.24)], .009, 'trim', 'cloth', 6); return o
@piece
def back_hiker():
    o = Pack('back_hiker', w=.026); c = Clay(.03); c.box((0, 1.66, -.31), (.17, .33, .1), .06); c.box((0, 2.0, -.31), (.155, .055, .11), .05); lump(o, F(lambda P: c(P) - .004 * noise(P, 8, 2), (-.28, 1.24, -.52), (.28, 2.12, -.12)), tris=1100, res=.015); [lump(o, Clay(.02).box((s * .19, 1.5, -.31), (.04, .11, .06), .035), 'trim', 260, .012) for s in (1, -1)]; turn(o, [(0, .22), (.05, .22), (.062, .21), (.062, -.21), (.05, -.22), (0, -.22)], (0, 1.27, -.33), 'detail', 14, rot(0, 0, 90), 'cloth'); [hoop(o, (x, 1.27, -.33), (.066, .066), .009, 'trim', 'leather', rot(0, 90)) for x in (-.12, .12)]; [rod(o, [A(x, 1.98, -.424), A(x, 1.7, -.418), A(x, 1.42, -.418)], .009, 'trim', 'leather', 5, flat=.6) for x in (-.09, .09)]; return o
def capeform(o, K, hem=lambda u: 0., src='main', mat='cloth', th=.012, fold=.02, n=26, m=14, waves=7, gap=.62, two=None, paint=()):
    """K: [(height, half width, how far back)] from the shoulders down"""
    G = []; H_ = [k[0] for k in K][::-1]
    for i in range(n + 1):
        u = -1 + 2 * i / n; row = []
        for j in range(m + 1):
            v = j / m; y = lerp(K[0][0], K[-1][0], v); w = np.interp(y, H_, [k[1] for k in K][::-1]); b = np.interp(y, H_, [k[2] for k in K][::-1]); f = fold * v ** .7 * math.cos(u * pi * waves * .5 + .6) ; a = u * (pi / 2) * (1 + .25 * (1 - v)); x = math.sin(a) * w if v > .0 else math.sin(a) * w; z = -.02 - math.cos(a) * b - f * .7; row.append(A(x * (1 + f * .4), y + (hem(u) if j == m else 0.) + .03 * (1 - v) * math.cos(a) * 0, z))
        G.append(row)
    def W(V):
        M = np.zeros((len(V), len(BONES))); y = V[:, 1]; a = ss(y, 1.78, 1.5); b = ss(y, 1.3, .95); put(M, 'chest', 1 - ss(y, 1.95, 1.72)); q = ss(y, 1.95, 1.72); put(M, 'cape', q * (1 - a)); put(M, 'cape2', q * a * (1 - b)); put(M, 'cape3', q * a * b); return M
    o.add(sheet(np.array(G), th), src, 0, mat, W, ao=.6, paint=paint); return o
@piece
def back_cape():
    o = Thing('back_cape', 'back', 9, 'back', bone='back'); capeform(o, [(1.985, .15, .115), (1.9, .27, .165), (1.6, .3, .215), (1.1, .34, .27), (.55, .4, .34)], paint=[(lambda P: P[:, 1] - .6, 'trim')]); c = Clay(.012); n = 22; [c.ball((math.sin(a) * .15, 1.99 - .025 * math.cos(a), -.022 + math.cos(a) * .148), .024) for a in np.linspace(0, tau, n, endpoint=False)]; lump(o, c, 'main', 500, .0105, W=lambda V: weights(V, np.zeros(len(V))), shade=-.08); turn(o, [(0, .014), (.02, .012), (.026, 0)], (0, 1.965, .148), 'detail', 14, rx(pi / 2), 'metal', W='chest'); return o
@piece
def back_towelcape():
    """bath towel, safety pin, big plans"""
    o = Thing('back_towelcape', 'back', 9, 'back', bone='back'); capeform(o, [(1.985, .15, .115), (1.9, .25, .16), (1.6, .26, .2), (1.18, .27, .235)], fold=.014, th=.018, mat='fur', paint=[(lambda P: np.abs(P[:, 1] - 1.29) - .018, 'trim', 0, 'fur')]); c = Clay(.012); [c.ball((math.sin(a) * .148, 1.985 - .03 * math.cos(a), -.022 + math.cos(a) * .148), .022) for a in np.linspace(0, tau, 22, endpoint=False)]; lump(o, c, 'main', 460, .0105, 'fur', W=lambda V: weights(V, np.zeros(len(V))), shade=-.08); rod(o, [A(-.022, 1.955, .172), A(.024, 1.955, .172), A(.03, 1.945, .172), A(.024, 1.937, .172), A(-.022, 1.945, .172)], .0032, 'detail', 'metal', 5, W='chest'); return o
@piece
def back_guitar():
    o = Thing('back_guitar', 'back', 9, 'back', bone='back'); sash(o, 'trim', .016, s=-1); R = rot(0, 180, 0) @ rz(D(-28)); T = A(-.02, 1.58, -.245); body_ = lambda x, y: min(math.hypot(x, (y + .13)) - .125, math.hypot(x, (y - .06)) - .09); pts = []
    for i in range(30):
        a = tau * i / 30; d = A(math.sin(a), math.cos(a)); r = .3
        while body_(d[0] * r, d[1] * r - .05) - .01 > 0 and r > .02: r -= .003
        pts.append((d[0] * r, d[1] * r - .05))
    slab(o, pts, .05, T, R, 'main', 'gloss', puff=.012); slab(o, [(x * .16, y * .16) for x, y in [(math.sin(tau * i / 14) * .28, math.cos(tau * i / 14) * .28) for i in range(14)]], .056, T + R @ A(0, .02, .002), R, '#120a12', 'gloss', puff=.003); b = lambda x, y, z=.03: T + R @ A(x, y, z); rod(o, [b(0, .08, .034), b(0, .45, .034)], .017, 'trim', 'wood', 6, flat=.6); slab(o, [(-.03, .06), (.03, .06), (.022, -.05), (-.022, -.05)], .014, b(0, .49, .034), R, 'trim', 'wood', puff=.004); [rod(o, [b(x, -.14, .045), b(x, .5, .052)], .0016, 'detail', 'metal', 3) for x in (-.009, 0, .009)]; slab(o, [(-.04, .008), (.04, .008), (.04, -.008), (-.04, -.008)], .014, b(0, -.15, .038), R, '#120a12', 'wood', puff=.003); return o
@piece
def back_sign():
    """found, not stolen"""
    o = Thing('back_sign', 'back', 9, 'back', bone='back'); straps(o, '#4a3428', .015, 'leather'); R = rot(0, 180, 0); pts = [(math.sin(tau * (i + .5) / 8) * .25, math.cos(tau * (i + .5) / 8) * .25) for i in range(8)]; T = A(0, 1.62, -.235); slab(o, pts, .014, T, R, 'trim', 'gloss', puff=.004); slab(o, [(x * .92, y * .92) for x, y in pts], .02, T, R, 'main', 'gloss', puff=.003); slab(o, [(-.16, .035), (.16, .035), (.16, -.035), (-.16, -.035)], .026, T, R, 'trim', 'gloss', puff=.004); [turn(o, [(0, .006), (.009, .003), (.01, 0)], T + A(0, y, -.012), 'detail', 8, rx(-pi / 2), 'metal') for y in (.19, -.19)]; return o
@piece
def back_extinguisher():
    o = Thing('back_extinguisher', 'back', 9, 'back', bone='back'); straps(o, '#2a2430', .018, 'cloth'); turn(o, [(0, .21), (.04, .2), (.082, .15), (.088, .11), (.088, -.2), (.075, -.225), (0, -.225)], (0, 1.58, -.295), 'main', 20, None, 'gloss'); turn(o, [(.0885, .02), (.0895, .02), (.0895, -.1), (.0885, -.1)], (0, 1.58, -.295), 'trim', 20, None, 'gloss'); turn(o, [(0, .06), (.024, .055), (.026, 0)], (0, 1.77, -.295), '#1c1620', 10, None, 'metal'); rod(o, [A(-.01, 1.83, -.29), A(-.06, 1.86, -.29), A(-.1, 1.85, -.29)], .011, '#1c1620', 'metal', 6, flat=.6); rod(o, [A(.02, 1.8, -.3), A(.1, 1.8, -.32), A(.115, 1.68, -.33), A(.1, 1.52, -.33)], [.012, .012, .012, .018], '#1c1620', 'rubber', 7); turn(o, [(0, .006), (.014, .004), (.016, 0)], (.0, 1.795, -.318), 'detail', 10, rx(-pi / 2), 'gloss'); return o
@piece
def back_quiver():
    o = Thing('back_quiver', 'back', 9, 'back', bone='back'); sash(o, 'trim', .018, s=-1); R = rot(6, 0, 24); T = A(.03, 1.62, -.26); turn(o, [(0, -.24), (.05, -.235), (.062, -.2), (.072, .2), (.078, .21), (.078, .235), (.06, .235), (.055, .15)], T, 'main', 16, R, 'leather'); [turn(o, [(.066 + .009 * (y > 0), y + .012), (.074 + .006 * (y > 0), y), (.066 + .008 * (y > 0), y - .012)], T, 'trim', 16, R, 'leather') for y in (.15, -.13)]
    for i, (x, z, h) in enumerate(((0, 0, .4), (.03, .02, .36), (-.03, .015, .38), (.015, -.03, .37), (-.02, -.03, .34))):
        a, b = T + R @ A(x * .6, .1, z * .6), T + R @ A(x * 1.2, h, z * 1.2); rod(o, [a, b], .0045, '#a8764a', 'wood', 5); [slab(o, [(0, .04), (.016, .03), (.016, -.03), (0, -.045)], .003, b + R @ A(0, -.01, 0), R @ ry(k * 2.09 + i), 'detail', 'feather', puff=.003) for k in range(3)]
    return o
