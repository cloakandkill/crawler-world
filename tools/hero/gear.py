"""
CRAWLER WORLD: armour that is worn as clothes: breastplates, mail, robes, greaves, boots, gauntlets, cloaks.
A piece in content/items.js wears one with  look: { shape: 'gear_breastplate', colours: ['tier', '#8a2a3a', '#3a3444'] }
and it replaces the player's own shirt, trousers, shoes or gloves (guide: docs/HEROES.md, "Gear as clothes").
Colours: main = the armour itself, trim = edges and straps, detail = the padding or shirt underneath.
Add one: copy the closest function, change the numbers, run  python3 tools/hero/make_hero.py gear_mine
"""
from bits import *; from garments import *; from extras import glove, capeform, chainpath, neckring
import body as _B
PIECES = {}
def piece(f): PIECES[f.__name__] = f; return f
UND = [(1.1, .238, .172, -.004), (1.3, .228, .166, 0), (1.5, .226, .166, 0), (1.66, .25, .18, .002), (1.78, .262, .186, .005), (1.86, .23, .155, -.006), (1.95, .13, .11, -.02), (2.02, .105, .105, -.02)]
PLT = [(1.1, .262, .2, 0), (1.22, .25, .192, .002), (1.36, .24, .186, .006), (1.52, .258, .2, .012), (1.68, .276, .22, .016), (1.78, .276, .22, .012), (1.87, .23, .18, -.002), (1.95, .14, .13, -.016), (2.02, .115, .118, -.02)]
arm_of = lambda P: np.where(P[:, 0] > 0, arm_share(P, 1)[0], arm_share(P, -1)[0]); along = lambda P: np.where(P[:, 0] > 0, arm_t(P, 1)[0], arm_t(P, -1)[0])
def under(name, end=.745, hem=1.1, src='detail', mat='cloth', keep=None, tris=2600, quilt=False, r=(.106, .094, .08, .076, .062), neck='crew', d=0.):
    """the padded shirt under armour. keep: what shows"""
    g = Cloth('over', 5, off=.016, folds=.9).trunk(UND, hem=hem).sleeves(end, *r).neck(neck, d)
    if quilt: b = g.base; g.base = lambda P: (lambda q: (q[0] - .006 * np.abs(np.sin(np.arctan2(P[:, 0], P[:, 2]) * 11 * (1 - q[1]) + q[1] * q[2] * 40)) ** .5 + .003, *q[1:]))(b(P))
    return g.sew(name, src, tris=tris, mat=mat, keep=keep, pat=False, paint=[(rib(g, .02), src, -.18)])
def wrap_base(g, f): b = g.base; g.base = lambda P: (lambda q: (q[0] + f(P, q[1], q[2]), *q[1:]))(b(P)); return g
def shoulder(o, s, t=((-.075, .05), (.03, .1), (.08, .15)), r=.125, src='main', edge='trim', mat='metal', span=118, flare=.012, out=.0, th=.009, tilt=0., stud='detail', rim=.013):
    """overlapping plates round one shoulder"""
    u = norm(EL - SH); up = norm(A(.8, .6, 0) - u * (A(.8, .6, 0) @ u)); fw = np.cross(u, up); c = SH + up * out; k = '.L' if s > 0 else '.R'; w = lambda V: rigid(len(V), ('clav' + k, .5), ('arm' + k, .5))
    for j, (a, b) in list(enumerate(t))[::-1]:
        G, m, n = [], 5, 13
        for i in range(n):
            ph = D(lerp(-span, span, i / (n - 1))); row = []
            for q in range(m + 1):
                v = q / m; x = lerp(a, b, v); R = (r - .006 * j) * (math.sqrt(max(.02, 1 - ((x - .03) / .125) ** 2)) if x < .03 else 1) + flare * v ** 3; row.append(side(c + u * x + (up * math.cos(ph) + fw * math.sin(ph)) * R, s))
            G.append(row)
        V, F_ = sheet(np.array(G), th); e = lambda P, b=b: (b - rim) - (side(P, s) - c) @ u; o.add(fix((V, F_)), src, 0, mat, w, ao=.7, pat=True, paint=[(lambda P, e=e: e(P), edge, 0, mat)] if edge else ())
        if stud:
            for ph in (-70, 0, 70): p = side(c + u * (b - rim * 2.4) + (up * math.cos(D(ph)) + fw * math.sin(D(ph))) * (r - .006 * j + th), s); nn = side(up * math.cos(D(ph)) + fw * math.sin(D(ph)), s); turn(o, [(0, .006), (.006, .004), (.0085, 0)], p, edge or stud, 8, frame(nn, UP), 'metal', W=w)
def tassets(o, src='main', edge='trim', mat='metal', y=1.2, h=.17, th=.01, spots=((.115, 14), (.215, 62)), r=.2):
    """hip plates hanging from the waist"""
    for s in (1, -1):
        for x, yaw in spots:
            d = A(math.sin(D(yaw)), 0, math.cos(D(yaw))); p, m = hit(o.g, A(0, y + .015, 0) + d * .6, -d); R = ry(D(yaw)) @ rx(D(-9)); pts = [(-.07, 0), (.07, 0), (.075, -h * .7), (.045, -h), (-.045, -h), (-.075, -h * .7)]; W = lambda V, s=s: rigid(len(V), ('hips', .55), ('leg.L' if s > 0 else 'leg.R', .45))
            V, F_ = pillow([(q[0], q[1]) for q in pts], th * 1.6, .05); V = V @ R.T + (p + d * .012); V = side(V, s); o.add(fix((V, F_)), src, 0, mat, W, ao=.6, paint=[(lambda P, p=p: P[:, 1] - (y + .015 - h * .8), edge, 0, mat)])
def stroke(o, pts, r, src='trim', mat='gloss', out=.004, back=False, shade=0., flat=.6): cord(o, [on(o, x, y, back, out)[0] for x, y in pts], r, src, mat, 6, len(pts) * 3, shade=shade, flat=flat)
def buckle(o, x, y, back=False, w=.016, src='trim'): p, n = on(o, x, y, back, .009); V, F_ = tube([(*q, 0) for q in ((-w, -w), (w, -w), (w, w), (-w, w))], .0042, 5, 12, closed=True); o.add((np.asarray(V) @ frame2(n).T + p, np.asarray(F_)), src, 0, 'metal', W_at(o, p), pat=False)
def frame2(n): z = norm(n); x = norm(np.cross(UP, z)); return np.stack([x, np.cross(z, x), z], 1)

# ====================================================================== chests
def cuirass(hem=1.19, K=PLT, wide=(.2, .245, .262)):
    g = Cloth('over', 5, off=.032, k=.03, folds=0).trunk(K, hem=hem).neck('crew', .012); return g
@piece
def gear_breastplate():
    """a proper breastplate over a padded shirt"""
    p = cuirass(); ab = lambda y: sum(.013 * (ss(y, a + .003, a - .009) - ss(y, a - .009, a - .075)) for a in (1.47, 1.385, 1.3)); pec = lambda P: np.sqrt(((np.abs(P[:, 0]) - .115) / .115) ** 2 + ((P[:, 1] - 1.66) / .12) ** 2); wrap_base(p, lambda P, a, t: np.where(P[:, 2] > 0, -.02 * np.exp(-(P[:, 0] / .022) ** 2) * ss(P[:, 1], 1.2, 1.4) * ss(P[:, 1], 1.9, 1.78) - .026 * ss(pec(P), 1.02, .82), .008 * np.exp(-(P[:, 0] / .012) ** 2)) - ab(P[:, 1]))
    o = under('gear_breastplate', keep=lambda P: p(P) > -.006, quilt=True); p.sew('', 'main', tris=2600, mat='metal', o=o, paint=[(rib(p, .017), 'trim', 0, 'metal'), (nearneck(p, .02), 'trim', 0, 'metal')])
    [shoulder(o, s, ((-.09, .07), (.045, .135), (.115, .19)), .152, flare=.016, rim=.012) for s in (1, -1)]; tassets(o, h=.2); band(o, 1.2, 1.235, .006, 'trim', 'leather', -.25, .008); buckle(o, 0, 1.217, w=.022); return o
@piece
def gear_stopplate():
    """road signs, front and back, with give-way signs on the shoulders"""
    o = under('gear_stopplate'); R8 = [(math.cos(D(22.5 + 45 * i)), math.sin(D(22.5 + 45 * i))) for i in range(8)]
    for back in (False, True):
        z = -1 if back else 1; T = A(0, 1.63, .222 * z if not back else -.222); Rt = rx(D(-4 * z)) @ (np.eye(3) if not back else ry(pi))
        slab(o, [(x * .222, y * .215) for x, y in R8], .016, T, Rt, 'trim', 'gloss', W='chest'); slab(o, [(x * .2, y * .193) for x, y in R8], .012, T + A(0, 0, .007 * z), Rt, 'main', 'gloss', W='chest', pat=True)
        for i, L in enumerate(([[(.03, .036), (.012, .046), (-.02, .046), (-.03, .03), (-.02, .008), (.018, -.004), (.03, -.026), (.018, -.044), (-.018, -.044), (-.032, -.032)]], [[(-.032, .044), (.032, .044)], [(0, .044), (0, -.046)]], [[(0, .046), (-.026, .034), (-.034, 0), (-.026, -.034), (0, -.046), (.026, -.034), (.034, 0), (.026, .034), (0, .046)]], [[(-.026, -.046), (-.026, .044), (.012, .044), (.03, .03), (.03, .012), (.012, -.002), (-.024, -.002)]])):
            for st in L: rod(o, [T + A(0, 0, .015 * z) + Rt @ A(-.129 + i * .086 + x, y, 0) for x, y in st], .0082, 'trim', 'gloss', 6, len(st) * 4, W='chest', flat=.7)
        for x, y in ((0, .165), (0, -.165)): turn(o, [(0, .012), (.01, .009), (.014, 0)], T + A(0, 0, .012 * z) + Rt @ A(x, y, 0), '#b8bcc8', 9, frame(A(0, 0, z), UP), 'metal', W='chest')
    for s in (1, -1):
        ribbon(o, [q for q in strap_path(s, .13) if q[0][1] > 1.72], .024, '#2a2430', 'leather', .02)
        T = side(SH + A(.05, .075, 0), s); Rz = rz(D(-s * 52)); W = lambda V, s=s: rigid(len(V), ('clav.L' if s > 0 else 'clav.R', .5), ('arm.L' if s > 0 else 'arm.R', .5)); M = Rz @ rx(-pi / 2) @ rz(D(180)); tri = lambda r: [(r * math.sin(D(a)), r * math.cos(D(a))) for a in (0, 14, 106, 120, 134, 226, 240, 254, 346)]
        slab(o, tri(.155), .014, T, M, 'main', 'gloss', W=W); slab(o, tri(.108), .012, T + Rz @ A(0, .008, 0), M, 'trim', 'gloss', W=W)
        for y in (1.42, 1.5): P = [hit(TORSO, A(0, y, 0) + A(s * math.cos(a), 0, math.sin(a)) * .7, -A(s * math.cos(a), 0, math.sin(a)), 1.) for a in np.linspace(-1.05, 1.05, 9)]; ribbon(o, [q for q in P if q[0] is not None], .014, '#2a2430', 'leather', .024)
    o.info['bulk'] = [.075, .075, .03, .05]; return o
@piece
def gear_hide():
    """a shirt made of somebody large and green: lumps, stitches, torn hems, two bone toggles"""
    tear = lambda P: .035 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 7) + .02 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 17 + 1); g = Cloth('over', 5, off=.026, folds=1.2, seed=5).trunk(grow(UND, .012), hem=1.02).sleeves(.33, .118, .124, .13).neck('v', -.03); wrap_base(g, lambda P, a, t: -.011 * np.maximum(0, noise(P, 17, 3)) ** 1.5 * 2 - .008 * noise(P, 7, 1)); lim = g.limits; g.limits = lambda P, a, t, aL: np.maximum(lim(P, a, t, aL), np.where(a < .5, g.hemy + .05 + tear(P) - P[:, 1], t - g.arm[0] + .02 + .02 * np.sin(np.arctan2(P[:, 2], np.abs(P[:, 0]) - .4) * 9)))
    o = g.sew('gear_hide', tris=5000, mat='scales', paint=[(nearneck(g, .02), 'trim', 0, 'leather')])
    for L in ([(-.16, 1.62), (-.06, 1.5), (.03, 1.42)], [(.17, 1.74), (.15, 1.58)]):
        C = curve([(x, y, 0) for x, y in L], 9); stroke(o, [(x, y) for x, y, _ in C], .005, 'trim', 'leather', .002, shade=-.3)
        for i in range(1, 8): d = norm(C[i + 1] - C[i - 1]) if i < 8 else d; nx, ny = -d[1], d[0]; stroke(o, [(C[i][0] - nx * .022, C[i][1] - ny * .022), (C[i][0], C[i][1]), (C[i][0] + nx * .022, C[i][1] + ny * .022)], .0052, 'trim', 'leather', .006)
    for y in (1.86, 1.8): p, _ = on(o, 0, y, out=.016); rod(o, [p + A(-.045, -.004, -.008), p, p + A(.045, .004, -.008)], [.006, .0105, .006], 'detail', 'bone', 7, 9, W='chest')
    for s in (1, -1):
        for a, r, L in ((-24, .02, .07), (8, .026, .1), (40, .018, .06)): c = side(SH, s); d = norm(side(A(math.sin(D(48)), math.cos(D(48)), 0), s) + A(0, 0, math.sin(D(a)) * .9)); p, _ = hit(g, c + d * .4, -d); k = 'arm.L' if s > 0 else 'arm.R'; rod(o, [p - d * .014, p + d * L * .5 + A(0, .006, 0), p + d * L + A(0, .025, 0)], [r, r * .7, .002], 'detail', 'bone', 8, 8, W=lambda V, k=k, s=s: rigid(len(V), ('clav.L' if s > 0 else 'clav.R', .45), (k, .55)))
    return o
@piece
def gear_tape():
    """one roll of tape, one person, no second opinion"""
    a_ = lambda P: np.arctan2(P[:, 0], P[:, 2]); q = lambda P: P[:, 1] * 15 + .55 * np.sin(a_(P) * 2 + .6) + .25 * np.sin(a_(P) * 5); st = lambda P: q(P) - np.floor(q(P))
    g = Cloth('over', 5, off=.024, folds=.3).trunk(grow(UND, .008), hem=1.14).neck('tank'); g.cut(lambda P: 9. + 0 * P[:, 0]); wrap_base(g, lambda P, a, t: -.007 * (1 - st(P)))
    o = under('gear_tape', keep=lambda P: g(P) > -.006); g.sew('', 'main', tris=3800, mat='foil', o=o, paint=[(lambda P: (st(P) - .16) * .06, 'main', -.28, 'foil')])
    for s, e in ((1, 1.52), (-1, 1.3)): ribbon(o, over((0, 1.55, 0), [norm(A(s * math.cos(t) * .9, .34 * math.cos(t) * 1.5 + (e - 1.4) * .6, math.sin(t))) for t in np.linspace(.35, pi - .35, 17)], g), .032, 'trim' if s > 0 else 'main', 'foil', .008, shade=0 if s > 0 else .12)
    p, n = on(o, .1, 1.36, out=.02); hoop(o, p, (.045, .045), .017, 'trim', 'gloss', frame2(n), 8, 20, W='spine', flat=1.2)
    for s in (1, -1):
        for t0 in (.2, .3, .62): C = []; ax = norm(side(EL if t0 < .4 else WR, s) - side(SH if t0 < .4 else EL, s)); c = side(SH, s) + norm(side(EL, s) - side(SH, s)) * t0 if t0 < .4 else side(EL, s) + ax * (t0 - ARM_L[1]); R = frame(ax); C = [hit(under.g if False else o.g, c + R @ A(math.cos(x), 0, math.sin(x)) * .3, -(R @ A(math.cos(x), 0, math.sin(x))), .4) for x in np.linspace(0, tau, 16, endpoint=False)]; ribbon(o, [z for z in C if z[0] is not None], .024, 'main', 'foil', .004, closed=True, shade=-.05)
    return o
@piece
def gear_fleece():
    """a gilet that used to be a llama and has not let it go"""
    g = Cloth('over', 5, off=.05, folds=0).trunk(grow(PLT, .02, .02), hem=1.12).neck('v', .05).front([(1.12, .035), (1.5, .03), (1.72, .04), (1.95, .11)]); lum = lambda P: noise(P, 21, 2); wrap_base(g, lambda P, a, t: -.02 * np.abs(np.sin(P[:, 1] * 34 + 1.4 * np.sin(np.arctan2(P[:, 0], P[:, 2]) * 13))) ** .7 - .012 * lum(P) + .012)
    o = under('gear_fleece', keep=lambda P: g(P) > -.02); g.sew('', 'main', tris=6000, res=.0115, mat='fur', o=o, paint=[(lambda P: np.where(P[:, 2] > 0, np.abs(P[:, 0]) - np.interp(P[:, 1], [1.12, 1.72, 1.95], [.045, .05, .12]), 9.), 'trim', 0, 'leather')])
    c = Clay(.02); T = A(0, 1.98, -.02); [c.ball(T + A(math.sin(a) * .155, .012 * math.cos(a * 3) - .03 * math.cos(a), math.cos(a) * .15), .04 + .006 * math.sin(a * 5)) for a in np.linspace(.62, tau - .62, 17)]; lump(o, F(lambda P: c(P) - .008 * lum(P), *c.bounds()), 'main', 1500, .011, 'fur', W=lambda V: weights(V, np.zeros(len(V))), shade=.06)
    for y in (1.3, 1.46, 1.62): p, _ = on(o, 0, y, out=.012); rod(o, [p + A(-.042, 0, 0), p + A(0, 0, .008), p + A(.042, 0, 0)], [.007, .011, .007], 'trim', 'wood', 7, 7, W=W_at(o, p))
    return o
@piece
def gear_mail():
    """chain mail to the thighs, padded underneath, belted"""
    K = [(.86, .285, .215, 0), (1.05, .272, .205, 0), (1.28, .245, .186, 0), (1.5, .246, .186, 0), (1.72, .266, .198, .004), (1.86, .238, .165, -.006), (1.95, .135, .115, -.02), (2.02, .11, .11, -.02)]; g = Cloth('over', 5, off=.026, folds=.9); g.skirt = .7; g.trunk(K, hem=.88).sleeves(.36, .116, .112, .116).neck('crew', .008); z = lambda P: .012 * np.abs(((np.arctan2(P[:, 0], P[:, 2]) * 7) % 2) - 1); lim = g.limits; g.limits = lambda P, a, t, aL: np.maximum(lim(P, a, t, aL), np.where(a < .5, g.hemy + z(P) - P[:, 1], -9.))
    o = under('gear_mail', keep=lambda P: g(P) > -.006); C = o.info['covers']; g.sew('', 'main', tris=4600, mat='metal', o=o, paint=[(rib(g, .024), 'trim', 0, 'metal'), (nearneck(g, .018), 'trim', 0, 'metal')]); o.info['covers'] = C + g.cover()[:3]; band(o, 1.27, 1.32, .004, 'detail', 'leather', -.2, .01); buckle(o, 0, 1.295, w=.026); return o
@piece
def gear_leather():
    """a stitched leather jerkin with shoulder caps"""
    p = Cloth('over', 5, off=.03, folds=.4).trunk(PLT, hem=1.08).neck('v', .02); p.cut(lambda P: 9. + 0 * P[:, 0]); lace = lambda P: np.where(P[:, 2] > 0, np.abs(P[:, 0]) - .012, 9.)
    o = under('gear_leather', keep=lambda P: p(P) > -.006, tris=2800); p.sew('', 'main', tris=3200, mat='leather', o=o, paint=[(rib(p, .014), 'main', -.3, 'leather'), (lace, 'main', -.45, 'leather'), (lambda P: np.where(P[:, 2] > 0, np.abs(np.abs(P[:, 0]) - .13 - .05 * np.sin((P[:, 1] - 1.1) * 4)) - .004, 9.), 'main', -.35, 'leather')])
    for y in np.linspace(1.26, 1.7, 7): stroke(o, [(-.026, y), (.0, y + .016), (.026, y + .032)], .0048, 'trim', 'cloth', .006); stroke(o, [(.026, y), (.0, y + .016), (-.026, y + .032)], .0048, 'trim', 'cloth', .009)
    [shoulder(o, s, ((-.085, .07), (.045, .14)), .146, 'main', 'trim', 'leather', 105, .012, rim=.012) for s in (1, -1)]; band(o, 1.2, 1.26, .006, 'trim', 'leather', 0, .01); buckle(o, 0, 1.23, w=.028, src='detail')
    for s in (1, -1): patch(o, s * .15, 1.2, .04, .045, 'trim', -.06, .02, 'leather', flap=.02)
    return o
@piece
def gear_robe():
    """an enchanter's robe: floor length, wide sleeves, a mantle on the shoulders, runes down the front"""
    K = [(.12, .4, .34, .0), (.5, .345, .29, .0), (.9, .295, .235, .0), (1.2, .262, .2, 0), (1.32, .244, .184, 0), (1.5, .25, .188, .002), (1.72, .27, .2, .006), (1.86, .244, .168, -.004), (1.95, .145, .12, -.02), (2.02, .115, .115, -.02)]; g = Cloth('over', 5, off=.03, folds=1.1); g.skirt = .85; g.trunk(K, hem=.12).sleeves(.7, .118, .116, .13, .165, .2).neck('crew', .014); b = g.base; g.base = lambda P: (lambda q: (q[0] - .016 * np.cos(np.arctan2(P[:, 0], P[:, 2]) * 11) * ss(P[:, 1], 1.1, .5) * (1 - q[1]), *q[1:]))(b(P)); mid = lambda P: np.where((P[:, 2] > 0) & (arm_of(P) < .5), np.abs(P[:, 0]) - .055, 9.)
    o = g.sew('gear_robe', tris=5600, paint=[(mid, 'trim'), (rib(g, .05), 'trim'), (lambda P: np.abs(g.edge(P) - .064) - .004, 'detail', 0, 'foil')]); o.info['covers'] = g.cover()
    G = [];                                                                                                             # the mantle
    for i in range(33): a = lerp(.12, tau - .12, i / 32); d = A(math.sin(a), 0, math.cos(a)); G.append([A(d[0] * r, y - .03 * math.cos(a) * (j == 0), -.02 + d[2] * q) for j, (r, q, y) in enumerate(((.118, .118, 2.0), (.16, .15, 1.985), (.25, .19, 1.945), (.335, .235, 1.86), (.365, .262, 1.76 - .03 * abs(math.cos(a))), (.37, .27, 1.7 - .05 * abs(math.cos(a)))))])
    o.add(fix(sheet(np.array(G), .014)), 'main', -.1, 'cloth', lambda V: weights(V, np.zeros(len(V))), ao=.8, paint=[(lambda P: P[:, 1] - 1.735 + .035 * np.abs(P[:, 2] + .02) / np.maximum(.01, np.hypot(P[:, 0], P[:, 2] + .02)), 'detail', 0, 'foil')])
    band(o, 1.29, 1.35, .004, 'trim', 'leather', -.2, .01); buckle(o, 0, 1.32, w=.028, src='detail')
    for i, (y, L) in enumerate(((1.12, [(-.022, .03), (.0, -.03), (.022, .03)]), (.96, [(0, .032), (0, -.032), (.022, -.01), (0, .01)]), (.8, [(-.02, -.03), (-.02, .03), (.02, -.03), (.02, .03)]), (.64, [(-.02, .02), (.02, .03), (-.01, -.01), (.02, -.03)]))): cord(o, [on(o, x, y + q, out=.006)[0] for x, q in L], .0055, 'detail', 'glow', 5, 9, lambda V: weights(V, np.zeros(len(V)), .85))
    turn(o, [(0, .022), (.018, .016), (.026, 0)], (0, 1.93, .16), 'detail', 14, rx(pi / 2 - .3), 'gloss', W='chest'); b_ = o.info['bulk']; o.info['bulk'] = [max(b_[0], .1), max(b_[1], .1), b_[2], max(b_[3], .055)]; return o
@piece
def gear_quilt():
    """a gambeson: quilted, buttoned, warmer than it is brave"""
    g = Cloth('over', 5, off=.036, folds=.4).trunk(grow(OVER, .006), hem=.98).sleeves(.735, .126, .114, .1, .098, .08).neck('high'); g.skirt = .5; wrap_base(g, lambda P, a, t: -.011 * np.sqrt(np.abs(np.where(a > .5, np.sin(np.arctan2(P[:, 2] + .01, P[:, 1] - 1.55) * 7), np.sin(np.arctan2(P[:, 0], P[:, 2]) * 11)))) + .005); o = g.sew('gear_quilt', tris=5400, paint=[(rib(g, .02), 'trim'), (lambda P: np.where((P[:, 2] > 0) & (P[:, 1] < 1.97) & (arm_of(P) < .5), np.abs(P[:, 0] - .02) - .012, 9.), 'trim')]); collar(o, .06, .012, .22, 'main', -.08, r=(.13, .13), stand=1.1, drop=0, tip=0, thick=.02)
    for y in np.linspace(1.1, 1.85, 7): button(o, .02, y, .012, 'detail', 'metal')
    band(o, 1.29, 1.33, .004, 'trim', 'leather', -.15, .009); buckle(o, -.03, 1.31, w=.024, src='detail'); return o
@piece
def gear_scale():
    """overlapping scales with a thick collar plate"""
    R_ = lambda P, a, t: np.where(a > .5, t * 15, (2.0 - P[:, 1]) * 15); C_ = lambda P, a, t: np.where(a > .5, np.arctan2(P[:, 2] + .01, P[:, 1] - 1.6) * 2.6, np.arctan2(P[:, 0], P[:, 2]) * 4.8)
    def sc(P, a, t): r = R_(P, a, t); k = np.floor(r); c = C_(P, a, t) + .5 * (k % 2); u = (c - np.floor(c)) * 2 - 1; v = r - k; e = v - .55 - .45 * np.sqrt(np.maximum(0, 1 - u * u)); return -.007 * np.where(e < 0, v, v - .9)
    g = Cloth('over', 5, off=.032, folds=0).trunk(grow(PLT, -.002), hem=1.0).sleeves(.27, .122, .124, .128).neck('crew', .014); g.skirt = .3; wrap_base(g, sc); o = under('gear_scale', keep=lambda P: g(P) > -.006); C = o.info['covers']; g.sew('', 'main', tris=5200, res=.0115, mat='metal', o=o, sharp=1, paint=[(rib(g, .02), 'trim', 0, 'leather')]); o.info['covers'] = C + g.cover()[:1]; band(o, 1.26, 1.31, .004, 'trim', 'leather', -.2, .01); buckle(o, 0, 1.285, w=.026, src='detail')
    [shoulder(o, s, ((-.09, .085),), .155, 'main', 'trim', 'metal', 110, .016) for s in (1, -1)]; return o
@piece
def gear_jacket():
    """a tough jacket with plates sewn to the shoulders and ribs"""
    g = Cloth('over', 5, off=.036, folds=1.1).trunk(OVER, hem=1.14).sleeves(.745, .124, .112, .098, .096, .074).neck('crew', .022).front([(1.14, .008), (1.5, .01), (1.72, .035), (1.95, .1)]); o = under('gear_jacket', end=.1, keep=lambda P: (g(P) > -.02) & (P[:, 1] > 1.1), tris=700); C = o.info['covers']; q = g.sew('gear_jacket', 'main', tris=4600, mat='leather', o=o, paint=[(rib(g, .032), 'main', -.25, 'leather')]); o.info['covers'] = g.cover()[:0] + [{'r': 1, 'v': [1.14, 2.045], 'neck': .12}, *[{'r': r, 'v': [-9, .745]} for r in (2, 3)]]; collar(o, .06, .06, .62, tip=.05, r=(.138, .134), mat='leather', shade=-.1)
    [shoulder(o, s, ((-.09, .07), (.045, .13)), .152, 'trim', 'detail', 'metal', 100, .014) for s in (1, -1)]
    for s in (1, -1):
        for i, y in enumerate((1.6, 1.5, 1.4)): patch(o, s * (.135 - .006 * i), y, .07, .042, 'trim', 0, .02, 'metal'); 
        seam(o, [(s * .014, 1.16), (s * .016, 1.5), (s * .04, 1.72)], .005, 'detail', mat='metal')
    band(o, 1.15, 1.2, .003, 'main', 'leather', -.35, .008); buckle(o, .0, 1.175, w=.026, src='detail'); return o
@piece
def gear_tunic():
    """a loose laced shirt, for enchantments that do not like metal"""
    K = [(.92, .28, .215, 0), (1.1, .26, .198, 0), (1.3, .236, .176, 0), (1.55, .246, .182, .002), (1.74, .262, .19, .006), (1.86, .228, .155, -.006), (1.95, .13, .11, -.02), (2.02, .105, .105, -.02)]; g = Cloth('over', 5, folds=1.3); g.skirt = .55; g.trunk(K, hem=.94).sleeves(.72, .108, .112, .12, .126, .07).neck('v', .03); o = g.sew('gear_tunic', tris=4600, paint=[(lambda P: np.minimum(np.abs(g.cuts[0][0](P)), 9.) - .02 + 9. * (P[:, 1] < 1.715), 'trim'), (rib(g, .03), 'trim'), (lambda P: np.abs(g.edge(P) - .044) - .004, 'detail', 0, 'foil')])
    for i, y in enumerate((1.75, 1.79, 1.83)): w = .02 + i * .017; stroke(o, [(-w, y), (0, y + .012), (w, y + .026)], .0045, 'detail', 'cloth', .008); stroke(o, [(w, y), (0, y + .012), (-w, y + .026)], .0045, 'detail', 'cloth', .011)
    band(o, 1.28, 1.335, .004, 'trim', 'leather', -.2, .01); buckle(o, 0, 1.307, w=.026, src='detail'); return o
@piece
def gear_box():
    """a cardboard box with armholes. fragile, this way up"""
    o = under('gear_box'); T = A(0, 1.53, .0); V, F_ = plate([(-.3, -.235), (.3, -.235), (.3, .235), (-.3, .235)], .54); f = lambda P: smax(np.abs(P[:, 0]) - .295 + .12 * (P[:, 1] - 1.53), smax(np.abs(P[:, 2]) - .225, np.abs(P[:, 1] - 1.53) - .27, .012), .012); g = F(lambda P: smax(smax(f(P), -ell(P, (0, 1.86, 0), (.21, .2, .16)), .01), -np.minimum(ell(P, (.31, 1.72, 0), (.14, .13, .13)), ell(P, (-.31, 1.72, 0), (.14, .13, .13))), .01), (-.36, 1.2, -.27), (.36, 1.84, .27))
    lump(o, g, 'main', 1800, .012, 'wood', W=lambda V: weights(V, np.zeros(len(V))) * 0 + rigid(len(V), ('chest', .7), ('spine', .3)), paint=[(lambda P: np.abs(P[:, 0]) - .035, 'trim', 0, 'gloss')]); W = lambda V: rigid(len(V), ('chest', .7), ('spine', .3))
    for x, L in ((.15, [[(0, -.05), (0, .05)], [(-.026, .02), (0, .055), (.026, .02)]]), (.2, [[(0, -.05), (0, .05)], [(-.026, .02), (0, .055), (.026, .02)]]), (-.18, [[(-.03, .04), (.03, .04), (.018, -.002), (0, -.012), (-.018, -.002), (-.03, .04)], [(0, -.012), (0, -.05)], [(-.022, -.05), (.022, -.05)]])):
        for st in L: rod(o, [A(x + a, 1.42 + b, .229) for a, b in st], .0055, 'detail', 'gloss', 5, len(st) * 3, W=W, flat=.6)
    for s in (1, -1): slab(o, [(-.13, 0), (.13, 0), (.12, .11), (-.12, .11)], .008, (0, 1.795, s * .228), rx(D(s * 62)), 'main', 'wood', -.1, W=W)
    o.info['bulk'] = [.09, .09, .08, .03]; return o

# ====================================================================== legs
def legs(name, src='detail', keep=None, tris=3200, mat='cloth', r=(.142, .122, .104, .094, .082), folds=1., end=.1, paint=()): g = Cloth('bottoms', 2, off=.014, folds=folds).trousers(end, *r, seat=.004); return g.sew(name, src, tris=tris, mat=mat, keep=keep, pat=False, paint=paint)
def limb_plate(o, y0, y1, r0, r1, span=105, yaw=0, src='main', edge='trim', mat='metal', bone=None, th=.01, n=11, m=6, bow=.0, lip=.012, ridge_=.01):
    """a plate round the front of each leg, from y1 (top) to y0"""
    for s in (1, -1):
        G = []
        for i in range(n):
            ph = D(yaw * 1. + lerp(-span, span, i / (n - 1))); G.append([side(A(LEGX(y) + math.sin(ph) * R, y - .03 * (abs(ph) / D(span)) ** 2 * (1 if j < m / 2 else -1) * bow, LEGZ(y) + math.cos(ph) * R + ridge_ * math.exp(-(ph / .16) ** 2)), s) for j in range(m + 1) for y, R in [(lerp(y1, y0, j / m), lerp(r1, r0, j / m) + .004 * math.sin(pi * j / m))]])
        k = '.L' if s > 0 else '.R'; e = lambda P: np.minimum(y1 - P[:, 1], P[:, 1] - y0) - lip; o.add(fix(sheet(np.array(G), th)), src, 0, mat, (lambda V, k=k: rigid(len(V), (bone + k, 1.))) if bone else None, ao=.7, pat=True, paint=[(e, edge, 0, mat)] if edge else ())
def knee(o, src='main', edge='trim', mat='metal', r=.092, z=.05):
    for s in (1, -1): k = '.L' if s > 0 else '.R'; c = side(KNEE + A(0, .0, z), s); W = lambda V, k=k: rigid(len(V), ('leg' + k, .5), ('shin' + k, .5)); lump(o, F(lambda P, c=c: smax(ell(P, c, (r, r * 1.05, r * 1.02)), -ell(P, c - A(0, 0, .03), (r * .96, r * 1.2, r * 1.05)), .006), c - .12, c + .12), src, 420, .008, mat, W=W, paint=[(lambda P, c=c: r * .72 - np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]), edge, 0, mat)] if edge else (), pat=True); wing = side(A(1, 0, .1), s); turn(o, [(0, .014), (.036, .01), (.045, 0)], c + A(s * r * .82, 0, -.02), edge or src, 12, frame(norm(wing), UP), mat, W=W)
@piece
def gear_greaves():
    """full leg plate over thick trousers"""
    o = legs('gear_greaves'); waist(o, 'detail', -.2, 'leather'); limb_plate(o, .72, 1.07, .13, .16, 100, 8, bone='leg'); limb_plate(o, .13, .6, .1, .118, 112, 4, bone='shin'); knee(o); return o
@piece
def gear_legleather():
    """laced leather trousers with padded knees"""
    side_ = lambda P: np.where(P[:, 1] < 1.24, np.abs(np.arctan2(P[:, 2] - LEGZ(P[:, 1]), (np.abs(P[:, 0]) - LEGX(P[:, 1])) + 1e-9)) * .1 - .016, 9.); o = legs('gear_legleather', 'main', mat='leather', tris=4000, paint=[(lambda P: np.where(np.abs(P[:, 0]) > LEGX(P[:, 1]), side_(P), 9.), 'main', -.35, 'leather')]); waist(o, 'trim', 0, 'leather', belt='trim')
    for s in (1, -1):
        for y in np.linspace(.3, 1.1, 9): C = [hit(o.g, side(A(LEGX(y + dy) + .3, y + dy, LEGZ(y) + z), s), side(A(-1, 0, 0), s), .5)[0] for z, dy in ((-.02, 0), (0, .012), (.02, .024))]; cord(o, [q + side(A(.004, 0, 0), s) for q in C if q is not None], .0046, 'trim', 'cloth', 5, 6)
        c = side(KNEE + A(0, 0, .07), s); k = '.L' if s > 0 else '.R'; lump(o, F(lambda P, c=c: ell(P, c, (.062, .082, .034)), c - .11, c + .11), 'trim', 300, .009, 'leather', W=lambda V, k=k: rigid(len(V), ('leg' + k, .5), ('shin' + k, .5)))
    return o
@piece
def gear_legmail():
    """mail leggings with strapped shins"""
    o = legs('gear_legmail', 'main', mat='metal', tris=3800); o.parts[0]['pat'] = True; waist(o, 'detail', 0, 'leather', belt='trim'); limb_plate(o, .15, .56, .1, .116, 95, 0, 'trim', 'detail', 'leather', 'shin'); return o
@piece
def gear_kilt():
    """a war kilt of leather strips with studs, over shorts"""
    K = [(.72, .3, .25, 0), (.95, .285, .232, 0), (1.15, .256, .19, -.004), (1.28, .226, .16, -.002), (1.35, .21, .15, 0)]; g = Cloth('bottoms', 2, off=.014, folds=0); g.skirt = .8; g.trunk(K, top=1.345); a = lambda P: np.arctan2(P[:, 0], P[:, 2]) * 18 / tau; f = lambda P: a(P) - np.floor(a(P)); wrap_base(g, lambda P, q, t: .02 * np.exp(-((f(P) - .5) / .5) ** 8) * -1 * ss(P[:, 1], 1.25, 1.12) + .012); lim = g.limits; g.limits = lambda P, q, t, aL: np.maximum(lim(P, q, t, aL), g.hemy + .05 * np.abs(f(P) - .5) - P[:, 1]); o = g.sew('gear_kilt', tris=4200, mat='leather', paint=[(lambda P: np.where(P[:, 1] < 1.2, (.5 - np.abs(f(P) - .5)) * .09 - .006, 9.), 'main', -.45, 'leather'), (lambda P: P[:, 1] - g.hemy - .06, 'trim', 0, 'metal')]); o.info['covers'] = [{'r': 1, 'v': [.9, 1.33]}, {'r': 4, 'v': [.8, 1.6]}, {'r': 5, 'v': [.8, 1.6]}]; waist(o, 'trim', 0, 'leather', h=.05, belt='trim'); return o

# ====================================================================== feet
def bootform(top, w=1.1, r=(.075, .08, .098), sole=.021, L=1.06, toe=1.15, cuff=0.):
    shaft = lambda P: smax(smax(np.hypot(P[:, 0] - LEGX(P[:, 1]), P[:, 2] - LEGZ(P[:, 1]) + .004) - np.interp(P[:, 1], [.1, .2, top], r) - cuff * ss(P[:, 1], top - .07, top - .055), P[:, 1] - top, .012), .08 - P[:, 1], .01); return lambda P: smin(smin(last(P, w, L, .17, toe), shaft(P), .03), smax(ell(P, (.19, .02, .04), (.092 * w / 1.05, .06, .2)), np.abs(P[:, 1] - .02) - sole, .006), .004)
@piece
def gear_sabatons():
    """plate boots: pointed toes and overlapping lames"""
    b = bootform(.34, 1.1, (.076, .08, .096)); lam = lambda P: np.where(P[:, 1] > .16, (P[:, 1] - .16) * 22, (P[:, 2] + .02) * 24); f = lambda P: b(P) - .008 * (1 - (lam(P) - np.floor(lam(P)))) * (P[:, 1] > .045); o = shoe('gear_sabatons', f, 3000, top=.34, layer=4, mat='metal', paint=[(lambda P: P[:, 1] - .036, 'trim', 0, 'leather'), (lambda P: .312 - P[:, 1], 'trim', 0, 'metal'), (lambda P: ((lam(P) - np.floor(lam(P))) - .1) * .04 + 9. * (P[:, 1] < .045), 'main', -.3, 'metal')], hi=(.34, .4, .34)); return o
@piece
def gear_furboots():
    """big warm boots with a fur cuff"""
    b = bootform(.4, 1.14, (.08, .09, .104), .026, 1.06, 1.3, .022); f = lambda P: b(P) - .009 * np.abs(noise(P, 30, 4)) * (P[:, 1] > .3); o = shoe('gear_furboots', f, 3000, top=.38, layer=4, mat='leather', paint=[(lambda P: P[:, 1] - .046, 'trim', 0, 'rubber'), (lambda P: .335 - P[:, 1], 'detail', 0, 'fur')], hi=(.35, .46, .32))
    for y in (.17, .24): 
        for s in (1, -1): C = [hit(f, A(LEGX(y), y, LEGZ(y)) + A(math.sin(a), 0, math.cos(a)) * .25, -A(math.sin(a), 0, math.cos(a)), .4) for a in np.linspace(0, tau, 18, endpoint=False)]; ribbon(o, [(side(p, s), side(n, s)) for p, n in C if p is not None][::s], .013, 'trim', 'leather', .004, W=shoe_w, closed=True)
    return o
@piece
def gear_wellies():
    """rubber boots. waterproof to a depth of regret"""
    o = shoe('gear_wellies', bootform(.42, 1.1, (.078, .086, .098), .022, 1.04, 1.25, .006), 2200, top=.41, layer=4, mat='rubber', paint=[(lambda P: P[:, 1] - .04, 'trim', 0, 'rubber'), (lambda P: .395 - P[:, 1], 'trim', 0, 'rubber'), (lambda P: ell(P, (.2, .05, .22), (.09, .075, .06)), 'main', -.15, 'rubber')], hi=(.34, .47, .32)); return o

# ====================================================================== hands
def hand_W(k): return lambda V: rigid(len(V), ('hand' + k, 1.))
def back_of_hand(s): d = norm(np.cross(_B.HAND_U, A(.05, .08, 1))); d = d if d[0] > 0 else -d; return side(d, s)
@piece
def gear_gauntlets():
    """plate gauntlets with a flared cuff"""
    o = glove('gear_gauntlets', .011, .17, src='main', mat='metal', cuff=.02, tris=1900, paint=[(lambda P, s: arm_t(P, s)[0] - ARM_L[2] - .012 + .17 - .018, 'trim', 0, 'metal'), (lambda P, s: np.where(arm_t(P, s)[0] > ARM_L[2] + .02, np.abs(np.sin(arm_t(P, s)[0] * 95)) * .02 - .0035, 9.), 'main', -.4, 'metal'), (lambda P, s: np.abs(arm_t(P, s)[0] - ARM_L[2] - .005) - .007, 'detail', 0, 'leather')])
    for s in (1, -1):
        d = back_of_hand(s); c = side(WR + _B.HAND_U * .085, s); p, n = hit(_B.WHOLE, c + d * .2, -d, .3)
        if p is not None: M = frame2(n); slab(o, [(-.036, -.045), (.036, -.045), (.04, .02), (.028, .05), (-.028, .05), (-.04, .02)], .014, p + n * .016, M, 'main', 'metal', W=hand_W('.L' if s > 0 else '.R'), puff=.02); turn(o, [(0, .01), (.01, .007), (.013, 0)], p + n * .024, 'trim', 9, frame(n, UP), 'metal', W=hand_W('.L' if s > 0 else '.R'))
    return o
@piece
def gear_mitts():
    """oven mitts: one thumb, one paddle, plenty of padding"""
    o = Thing('gear_mitts', 'hands', 7); up = .1; c0 = ARM_L[2] + .012 - up; cov = []
    for s in (1, -1):
        q = lambda P, s=s: side(P, s); c = Clay(.03); W0 = side(WR, s); K = side(A(.878, 1.0, .07), s); u = _B.HAND_U; fw = norm(A(.05, .08, 1) - u * (A(.05, .08, 1) @ u)); L = lambda a, f, n=0.: side(WR + u * a + fw * f + norm(np.cross(u, fw)) * n, s)
        c.cone(L(-.07, 0), L(.02, .0), .064, .06, .03); c.cone(L(.05, .0), L(.17, .0), .07, .066, .03); c.cone(L(.05, .02), L(.17, .03), .06, .055, .03); c.cone(L(.05, -.02), L(.17, -.025), .06, .054, .03); c.cone(L(.06, .055), L(.115, .11), .036, .032, .02); f = lambda P, c=c: smax(np.minimum(c(P), _B.WHOLE(P) - .012), c0 - arm_t(P, s)[0], .008); a, b = side(A(.6, .9, -.15), s), side(A(1.06, 1.45, .27), s); lo, hi = np.minimum(a, b), np.maximum(a, b); g = F(f, lo, hi); VF = mesh(g, .0095, 1000, lo, hi, sharp=1)
        def W(V, s=s): M = _B.body_weights(V); return M
        o.add(VF, 'main', 0, 'cloth', W, field=g, ao=.8, ao_min=.25, pat=True, paint=[(lambda P, s=s: arm_t(P, s)[0] - c0 - .034, 'trim'), (lambda P, s=s: np.abs(arm_t(P, s)[0] - c0 - .12) - .004, 'main', -.25)]); e = side(EL, s) + norm(side(WR, s) - side(EL, s)) * (c0 - ARM_L[1]); hoop(o, e + side(A(.062, -.012, .0), s) + A(0, .0, 0), (.02, .02), .0045, 'trim', 'cloth', ry(0), 5, 14, W='fore.L' if s > 0 else 'fore.R'); cov.append({'r': 2 if s > 0 else 3, 'v': [round(c0 + .01, 3), 9]})
    o.info['covers'] = cov; return o
@piece
def gear_studded():
    """fingerless gloves with studs over the knuckles"""
    o = glove('gear_studded', .01, .075, fingers=False, mat='leather', tris=1100, paint=[(lambda P, s: arm_t(P, s)[0] - ARM_L[2] - .012 + .055, 'trim'), (lambda P, s: ARM_L[2] + .108 - arm_t(P, s)[0], 'trim')]); u = _B.HAND_U; fw = norm(A(.05, .08, 1) - u * (A(.05, .08, 1) @ u))
    for s in (1, -1):
        d = back_of_hand(s)
        for i in range(4): p, n = hit(_B.WHOLE, side(WR + u * .098 + fw * (-.034 + i * .024), s) + d * .2, -d, .3); p is not None and turn(o, [(0, .02), (.007, .009), (.0105, .004), (.011, 0)], p + n * .009, 'detail', 8, frame(n, UP), 'metal', W=hand_W('.L' if s > 0 else '.R'))
    return o
@piece
def gear_rubbers():
    """elbow-length washing-up gloves with suds"""
    o = glove('gear_rubbers', .0095, .2, mat='rubber', cuff=.02, tris=1500, paint=[(lambda P, s: arm_t(P, s)[0] - ARM_L[2] - .012 + .2 - .02, 'main', -.18, 'rubber')]); R = np.random.RandomState(3)
    for s in (1, -1):
        ax = norm(side(WR, s) - side(EL, s)); M = frame(ax)
        for i in range(9): a = R.rand() * tau; t = ARM_L[2] - .17 + .13 * R.rand(); d = M @ A(math.cos(a), 0, math.sin(a)); p, n = hit(_B.WHOLE, side(EL, s) + ax * (t - ARM_L[1]) + d * .3, -d, .4); r = .009 + .012 * R.rand(); p is not None and raw(o, (grid_sphere(2)[0] * r + p + n * (.012 + r * .4), grid_sphere(2)[1]), 'detail', .1, 'gloss', W='fore.L' if s > 0 else 'fore.R')
    return o
@piece
def gear_bracers():
    """laced forearm guards, hands free"""
    o = Thing('gear_bracers', 'hands', 7); cov = []
    for s in (1, -1):
        t = lambda P, s=s: arm_t(P, s)[0]; c0, c1 = .46, .715; f = lambda P, s=s: smax(smax(_B.WHOLE(P) - .013 - .008 * np.exp(-((t(P) - c0) / .02) ** 2), c0 - t(P), .005), t(P) - c1, .005); a, b = side(A(.5, 1.15, -.15), s), side(A(.86, 1.62, .2), s); lo, hi = np.minimum(a, b), np.maximum(a, b); o.add(mesh(F(f, lo, hi), .0075, 900, lo, hi, sharp=1), 'main', 0, 'leather', _B.body_weights, field=f, ao=.8, paint=[(lambda P, s=s: np.minimum(t(P, s) - c0, c1 - t(P, s)) - .016, 'trim', 0, 'metal')], pat=True); cov.append({'r': 2 if s > 0 else 3, 'v': [c0 + .01, c1 - .01]})
    o.info['covers'] = cov; return o

# ====================================================================== backs
def yoke(o, src='main', mat='cloth', r=.024, shade=-.08): c = Clay(.012); [c.ball((math.sin(a) * .15, 1.99 - .025 * math.cos(a), -.022 + math.cos(a) * .148), r) for a in np.linspace(0, tau, 22, endpoint=False)]; lump(o, c, src, 500, .0105, mat, W=lambda V: weights(V, np.zeros(len(V))), shade=shade)
def cape_W(V): M = np.zeros((len(V), len(BONES))); y = V[:, 1]; a = ss(y, 1.78, 1.5); b = ss(y, 1.3, .95); q = ss(y, 1.95, 1.72); put(M, 'chest', 1 - q); put(M, 'cape', q * (1 - a)); put(M, 'cape2', q * a * (1 - b)); put(M, 'cape3', q * a * b); return M
@piece
def gear_duvet():
    """a duvet, worn with conviction"""
    o = Thing('gear_duvet', 'back', 9, 'back', bone='back'); capeform(o, [(1.985, .15, .12), (1.9, .29, .185), (1.6, .34, .245), (1.1, .37, .3), (.62, .4, .35)], th=.045, fold=.02, waves=5, n=30, m=18, paint=[(lambda P: P[:, 1] - .66, 'trim')]); V = o.parts[-1]; q = np.abs(np.sin(V['V'][:, 1] * 21)) ** .5 * np.abs(np.sin(np.arctan2(V['V'][:, 0], -V['V'][:, 2]) * 6)) ** .5; V['V'] = V['V'] + V['N'] * ((q - .5) * .05 * ss(V['V'][:, 1], 1.95, 1.8))[:, None]; V['N'] = smooth_n(V['V'], V['F']); yoke(o, r=.036); [rod(o, [A(-.05, 1.945, .165), A(0, 1.95, .19), A(.05, 1.945, .165)], .008, 'detail', 'metal', 6, 9, W='chest')]; return o
@piece
def gear_nightcloak():
    """a ragged night-coloured cloak with a spined collar"""
    o = Thing('gear_nightcloak', 'back', 9, 'back', bone='back'); rag = lambda u: -.09 * abs(((u * 4.5) % 2) - 1) - .04 * math.sin(u * 13); capeform(o, [(1.985, .155, .12), (1.9, .3, .18), (1.6, .36, .24), (1.1, .42, .31), (.5, .5, .4)], hem=rag, th=.014, fold=.026, waves=8, n=36, m=15, paint=[(lambda P: (np.abs(np.sin(np.arctan2(P[:, 0], -P[:, 2]) * 4)) - .1) * .1 + .08 * ss(P[:, 1], 1.75, 1.9), 'main', .16)]); yoke(o, 'trim', 'fur', .036, 0)
    for i in range(9): a = lerp(-1.75, 1.75, i / 8) + pi; d = A(math.sin(a), 0, math.cos(a)); L = .1 + .06 * math.cos((a - pi) * 1.); b = A(d[0] * .155, 1.99, -.022 + d[2] * .15); rod(o, [b, b + d * .035 + A(0, L * .6, 0), b + d * .02 + A(0, L, 0)], [.017, .012, .002], 'trim', 'bone', 6, 8, W='chest')
    for s in (1, -1): turn(o, [(0, .012), (.018, .009), (.024, 0)], (s * .05, 1.955, .165), 'detail', 10, rx(pi / 2), 'glow', W='chest')
    return o
@piece
def gear_binbag():
    """a bin bag with the drawstring done up"""
    o = Thing('gear_binbag', 'back', 9, 'back', bone='back'); capeform(o, [(1.985, .14, .11), (1.9, .28, .18), (1.6, .33, .25), (1.1, .36, .3), (.72, .33, .29)], hem=lambda u: .03 * math.sin(u * 9), th=.016, fold=.034, waves=10, n=38, m=16, mat='rubber', paint=[(lambda P: np.abs(P[:, 1] - .8) - .012, 'main', .18, 'rubber')]); yoke(o, 'trim', 'rubber', .02, 0)
    for s in (1, -1): rod(o, [A(0, 1.96, .17), A(s * .05, 1.995, .19), A(s * .075, 1.96, .185), A(s * .03, 1.94, .175), A(0, 1.955, .172)], .009, 'trim', 'rubber', 6, 16, W='chest'); rod(o, [A(0, 1.955, .172), A(s * .03, 1.88, .2), A(s * .045, 1.82, .205)], .008, 'trim', 'rubber', 6, 9, W='chest')
    return o
@piece
def gear_furcloak():
    """a heavy cloak with a fur collar and a brooch"""
    o = Thing('gear_furcloak', 'back', 9, 'back', bone='back'); capeform(o, [(1.985, .15, .115), (1.9, .3, .175), (1.6, .34, .23), (1.1, .38, .29), (.45, .44, .37)], th=.016, paint=[(lambda P: P[:, 1] - .53, 'trim')]); c = Clay(.03); [c.ball((math.sin(a) * .185, 1.965 - .04 * math.cos(a) + .008 * math.sin(a * 7), -.03 + math.cos(a) * .165), .052 + .007 * math.sin(a * 11)) for a in np.linspace(0, tau, 26, endpoint=False)]; lump(o, F(lambda P: c(P) - .012 * np.abs(noise(P, 26, 6)), *c.bounds()), 'detail', 1500, .0115, 'fur', W=lambda V: weights(V, np.zeros(len(V)))); turn(o, [(0, .02), (.02, .016), (.03, .006), (.032, 0)], (0, 1.92, .185), 'trim', 16, rx(pi / 2 - .3), 'metal', W='chest'); return o

# ====================================================================== odd jobs: things that boxes and bosses hand out
@piece
def gear_apron():
    """a workshop apron with burns and full pockets, over a rolled-up shirt"""
    K = [(.72, .3, .235, .0), (1.0, .285, .222, 0), (1.2, .264, .204, 0), (1.42, .254, .2, .006), (1.62, .268, .212, .01), (1.76, .276, .216, .01), (1.86, .23, .18, 0), (1.95, .14, .13, -.016), (2.02, .115, .118, -.02)]
    g = Cloth('over', 5, off=.03, folds=.5); g.skirt = .6; g.trunk(K, hem=.76); lace = lambda P: np.minimum(P[:, 2] + .015, np.where(P[:, 1] > 1.28, .165 - np.abs(P[:, 0]) + .06 * ss(P[:, 1], 1.42, 1.28), 9.)); g.cut(lace).cut(lambda P: 1.8 - P[:, 1])
    o = under('gear_apron', end=.4, keep=lambda P: g(P) > -.006, tris=2800); g.sew('', 'main', tris=2600, mat='leather', o=o, paint=[(rib(g, .016), 'trim', 0, 'leather'), (lambda P: np.minimum(lace(P), 9.) - .016, 'trim', 0, 'leather'), (lambda P: np.minimum(ell(P, (.1, 1.62, .2), (.05, .04, .1)), ell(P, (-.09, 1.0, .22), (.06, .045, .1))) + .012 * noise(P, 30, 2), 'main', -.4, 'leather')])
    for s in (1, -1): ribbon(o, [q for q in strap_path(s, .125) if q[0][1] > 1.6], .017, 'trim', 'leather', .03)
    band(o, 1.29, 1.325, .004, 'trim', 'leather', -.1, .009); buckle(o, 0, 1.307, w=.024, src='detail')
    for x, y, w, h in ((-.13, 1.12, .085, .075), (.12, 1.12, .07, .075), (0, 1.56, .075, .055)): patch(o, x, y, w, h, 'trim', -.08, .008, 'leather')
    p, _ = on(o, -.15, 1.2, out=.02); rod(o, [p + A(0, -.08, 0), p + A(0, .06, 0)], .011, 'detail', 'wood', 6, 6, W=W_at(o, p)); p, _ = on(o, .11, 1.2, out=.02); rod(o, [p + A(0, -.08, 0), p + A(.004, .045, 0), p + A(.03, .065, 0), p + A(.034, .04, 0)], .0075, 'detail', 'metal', 6, 14, W=W_at(o, p)); return o
@piece
def gear_balloon():
    """a breastplate blown up by mouth: fat shiny lobes, a tied knot, straps to keep it down"""
    a_ = lambda P: np.arctan2(P[:, 0], P[:, 2] - .01); lobes = lambda P: np.sqrt(np.abs(np.cos(a_(P) * 4))) * (1 - .25 * np.abs(np.sin(a_(P))))
    g = Cloth('over', 5, off=.04, folds=0).trunk([(1.1, .235, .18, .01), (1.17, .27, .215, .014), (1.3, .3, .25, .02), (1.52, .312, .268, .026), (1.7, .308, .26, .024), (1.8, .29, .23, .012), (1.88, .235, .185, -.002), (1.95, .15, .14, -.016), (2.02, .12, .12, -.02)], hem=1.13).neck('crew', .016); wrap_base(g, lambda P, a, t: -.034 * lobes(P) * ss(P[:, 1], 1.12, 1.24) * ss(P[:, 1], 1.9, 1.72) + .02)
    o = under('gear_balloon', keep=lambda P: g(P) > -.006); g.sew('', 'main', tris=5200, mat='gloss', o=o, paint=[(rib(g, .016), 'trim', 0, 'gloss')])
    for s in (1, -1):
        c = side(SH + A(.035, .045, 0), s); k = '.L' if s > 0 else '.R'; W = lambda V, k=k: rigid(len(V), ('clav' + k, .5), ('arm' + k, .5)); lump(o, F(lambda P, c=c: ell(P, c, (.125, .115, .135)), c - .16, c + .16), 'main', 620, .012, 'gloss', W=W); hoop(o, c + side(A(.045, -.05, 0), s), (.1, .11), .012, 'trim', 'gloss', rz(D(-s * 48)) @ rx(pi / 2), 8, 22, W=W)
    p, n = on(o, 0, 1.24, out=.0); c = Clay(.012); c.ball(p + A(0, 0, .012), .024); c.cone(p + A(0, -.01, .02), p + A(.02, -.05, .036), .008, .03, .012); lump(o, c, 'trim', 260, .006, 'gloss', W=W_at(o, p)); rod(o, [p + A(0, .0, .024), p + A(-.03, -.08, .04), p + A(-.01, -.16, .03), p + A(-.04, -.24, .034)], .0045, 'detail', 'cloth', 5, 18, W=W_at(o, p)); return o
@piece
def gear_mirrors():
    """a waistcoat made out of a glitterball"""
    g = Cloth('over', 5, off=.034, folds=0).trunk(grow(PLT, .004), hem=1.12).neck('v', .03); u = lambda P: np.arctan2(P[:, 0], P[:, 2]) * 28 / tau; v = lambda P: P[:, 1] * 23; fr = lambda q: np.abs(q - np.floor(q) - .5) * 2; gap = lambda P: np.maximum(fr(u(P)), fr(v(P)))
    wrap_base(g, lambda P, a, t: .009 * ss(gap(P), .8, .97)); o = under('gear_mirrors', keep=lambda P: g(P) > -.006); cell = lambda P: np.sin(np.floor(u(P)) * 12.9898 + np.floor(v(P)) * 78.233) * 43758.5453
    r = lambda P: cell(P) - np.floor(cell(P)); g.sew('', 'main', tris=6200, res=.0115, mat='metal', o=o, sharp=1, paint=[(lambda P: np.where(r(P) > .8, -1., 1.), 'trim', 0, 'metal'), (lambda P: np.where(r(P) < .16, -1., 1.), 'main', .35, 'metal'), (lambda P: (.86 - gap(P)) * .05, 'main', -.5, 'metal'), (rib(g, .02), 'trim', -.1, 'leather')])
    [button(o, 0, y, .014, 'detail', 'gloss') for y in (1.24, 1.38, 1.52)]; return o
@piece
def gear_feathers():
    """a cloak of white feathers, rows and rows of them"""
    o = Thing('gear_feathers', 'back', 9, 'back', bone='back'); K = [(1.985, .15, .115), (1.9, .3, .175), (1.6, .35, .235), (1.1, .39, .29), (.5, .43, .35)]; H_, w_, b_ = [np.array([k[i] for k in K][::-1]) for i in range(3)]
    capeform(o, K, th=.014, src='trim', fold=.012, hem=lambda u: 0.); W = o.parts[-1].get('W') if isinstance(o.parts[-1], dict) else None
    def WC(V): M = np.zeros((len(V), len(BONES))); y = V[:, 1]; a = ss(y, 1.78, 1.5); b = ss(y, 1.3, .95); q = ss(y, 1.95, 1.72); put(M, 'chest', 1 - q); put(M, 'cape', q * (1 - a)); put(M, 'cape2', q * a * (1 - b)); put(M, 'cape3', q * a * b); return M
    rows = 9; VS, FS, n0 = [], [], 0; VT, FT, m0 = [], [], 0
    for j in range(rows):
        y = lerp(1.9, .66, j / (rows - 1)); w = np.interp(y, H_, w_); b = np.interp(y, H_, b_); n = 9 + j // 2; L = .2 + .012 * j
        for i in range(n + (j % 2)):
            u = -1 + 2 * (i + (0 if j % 2 else .5)) / n; a = u * (pi / 2) * 1.12; c = A(math.sin(a) * w, y, -.02 - math.cos(a) * b); nn = norm(A(math.sin(a) * b, .0, -math.cos(a) * w)); t = norm(np.cross(UP, nn)); hw = .5 * math.pi * (w + b) * .56 / n * 1.25; G = []
            for q in range(5): v = q / 4; ww = hw * math.sin(pi * min(1, .3 + v * .72)) ** .6; mid = c + nn * (.016 + .035 * v + .008 * math.sin(i * 2.1 + j)) - UP * L * v; G.append([mid - t * ww - nn * .012, mid + nn * .006, mid + t * ww - nn * .012])
            V, F_ = sheet(np.array(G), .007); tip = (i * 7 + j * 3) % 11 == 0
            if tip: VT.append(V); FT.append(np.asarray(F_) + m0); m0 += len(V)
            else: VS.append(V); FS.append(np.asarray(F_) + n0); n0 += len(V)
    o.add(fix((np.concatenate(VS), np.concatenate(FS))), 'main', 0, 'cloth', WC, ao=.7, pat=True); o.add(fix((np.concatenate(VT), np.concatenate(FT))), 'trim', 0, 'cloth', WC, ao=.7)
    c = Clay(.03); [c.ball((math.sin(a) * .18, 1.97 - .04 * math.cos(a) + .01 * math.sin(a * 9), -.03 + math.cos(a) * .16), .046 + .012 * abs(math.sin(a * 7))) for a in np.linspace(0, tau, 28, endpoint=False)]; lump(o, F(lambda P: c(P) - .01 * np.abs(noise(P, 24, 3)), *c.bounds()), 'main', 1300, .0115, 'fur', W=lambda V: weights(V, np.zeros(len(V)))); turn(o, [(0, .03), (.02, .024), (.028, .006), (.03, 0)], (0, 1.92, .182), 'detail', 14, rx(pi / 2 - .3), 'gloss', W='chest'); return o
@piece
def gear_dressshoes():
    """polished shoes with a heel that announces you"""
    f = lambda P: smin(smax(last(P, .96, 1.05, .15, .92), -ell(P, (.183, .16, -.05), (.056, .06, .09)), .008), np.minimum(smax(ell(P, (.186, .012, .075), (.075, .05, .175)), np.abs(P[:, 1] - .011) - .0105, .004), smax(np.maximum(np.abs(P[:, 0] - .183) - .048, np.abs(P[:, 2] + .085) - .042), np.abs(P[:, 1] - .024) - .024, .008)), .004); o = shoe('gear_dressshoes', f, 2300, res=.0078, top=.05, mat='gloss', paint=[(lambda P: P[:, 1] - .022, 'trim', -.2, 'leather'), (lambda P: np.where((P[:, 2] < -.04) & (P[:, 1] < .05), -1., 1.), 'trim', -.2, 'leather'), (lambda P: np.where(P[:, 1] > .03, np.abs(P[:, 2] - .125 + .04 * np.abs(P[:, 0] - .19) * 8) - .0035, 9.), 'main', -.5, 'gloss')])
    laces(o, 3, .1, .125, .085, .03, 'detail', .024); return o
@piece
def gear_kneepads():
    """round pads strapped over whatever trousers you have on"""
    o = Thing('gear_kneepads', 'knees', 7); o.info['covers'] = []
    for s in (1, -1):
        k = '.L' if s > 0 else '.R'; W = lambda V, k=k: rigid(len(V), ('leg' + k, .42), ('shin' + k, .58)); c = side(KNEE + A(.004, -.01, .058), s)
        for dy, r in ((.062, (.09, .058, .07)), (-.074, (.082, .062, .064))): lump(o, F(lambda P, c=c, dy=dy, r=r: smax(ell(P, c + A(0, dy, 0), r), -ell(P, c + A(0, dy, -.055), (.13, .13, .062)), .006), c - .16, c + .16), 'trim', 260, .01, 'rubber', W=W)
        lump(o, F(lambda P, c=c: smax(ell(P, c + A(0, 0, .006), (.098, .1, .088)), -ell(P, c - A(0, 0, .05), (.13, .14, .062)), .006), c - .16, c + .16), 'main', 560, .009, 'gloss', W=W, paint=[(lambda P, c=c: np.abs(np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]) - .058) - .006, 'detail', 0, 'gloss')])
        for y in (KNEE[1] + .055, KNEE[1] - .085): C = [(A(LEGX(y) + math.sin(a) * .122, y, LEGZ(y) + math.cos(a) * .118), A(math.sin(a), 0, math.cos(a))) for a in np.linspace(0, tau, 20, endpoint=False)]; ribbon(o, [(side(p, s), side(n, s)) for p, n in C][::s], .014, 'trim', 'leather', .0, W=W, closed=True)
    return o
@piece
def gear_bigbelt():
    """a belt that is mostly buckle"""
    o = Thing('gear_bigbelt', 'waist', 6, 'out'); P = belt(o, 1.265, .066, 'main', 'leather', .02, .012, buckle=None); p = P[0][0] + A(0, 0, .034); ov = lambda a, b, n=26: [(a * math.sin(tau * i / n), b * math.cos(tau * i / n)) for i in range(n)]
    slab(o, ov(.135, .094), .016, p, None, 'trim', 'metal', W='belt', puff=.012); slab(o, ov(.116, .076), .008, p + A(0, 0, .013), None, 'main', 'leather', -.2, W='belt'); st = [(.062 * r * math.sin(pi * i / 5), .062 * r * math.cos(pi * i / 5)) for i in range(10) for r in ((1, .46)[i % 2],)]; slab(o, st, .012, p + A(0, 0, .018), None, 'detail', 'metal', W='belt', puff=.008)
    for i in (5, 7, 9, 27, 29, 31): q, m = P[i]; turn(o, [(0, .02), (.012, .016), (.018, .004), (.019, 0)], q + m * .03, 'trim', 10, frame(m, UP), 'metal', W='belt')
    return o
@piece
def gear_pendant():
    """a heavy chain with a stone too large to be real"""
    o = Thing('gear_pendant', 'neck', 8, 'out'); W0 = lambda V: weights(V, np.zeros(len(V))); L = chainpath(.25, .1, 19); b = [p + m * .01 for p, m in neckring(y=1.99) if p[2] < -.02]
    for q in (L, [L[-1]] + sorted(b, key=lambda p: -p[0]) + [L[0]]): rod(o, [p + A(0, 0, .004) for p in q], .0095, 'trim', 'metal', 6, 40, W=W0)
    for p in L[2:-2:2]: turn(o, [(0, .013), (.013, 0), (0, -.013)], p + A(0, 0, .006), 'trim', 8, None, 'metal', W=W0)
    m = L[len(L) // 2] + A(0, -.052, .016); slab(o, [(.052 * math.sin(tau * i / 16), .06 * math.cos(tau * i / 16)) for i in range(16)], .016, m, rx(D(-6)), 'trim', 'metal', W=W0, puff=.008); turn(o, [(0, .034), (.022, .028), (.04, .01), (.043, 0)], m + A(0, 0, .004), 'main', 8, rx(pi / 2 - D(6)), 'gloss', W=W0); return o
@piece
def gear_collar():
    """a pet collar with a bell and a name on it"""
    o = Thing('gear_collar', 'neck', 8, 'out'); R = neckring(y=2.0, tilt=.03); ribbon(o, [(p, norm(A(n[0], 0, n[2]))) for p, n in R], .02, 'main', 'leather', .006, .009, W=lambda V: weights(V, np.full(len(V), .35)), closed=True); W0 = lambda V: weights(V, np.full(len(V), .2)); f = max((p for p, _ in R), key=lambda p: p[2])
    for p, n in R[::4]: turn(o, [(0, .012), (.009, .008), (.011, 0)], p + norm(A(n[0], 0, n[2])) * .012, 'trim', 8, frame(norm(A(n[0], 0, n[2])), UP), 'metal', W=W0)
    c = Clay(.004); m = f + A(0, -.045, .03); c.ball(m, .03); lump(o, c, 'trim', 260, .007, 'metal', W=W0, paint=[(lambda P: np.maximum(np.abs(P[:, 0] - m[0]) - .004, P[:, 1] - m[1] + .004), 'main', -.6, 'metal')]); hoop(o, m + A(0, .034, 0), (.01, .01), .0035, "trim", "metal", None, 6, 12, W=W0); return o
