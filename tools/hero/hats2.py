"""
CRAWLER WORLD: more things on heads (guide: docs/HEROES.md). Same rules as hats.py: `line` = where the rim sits, `hair` = what hair does.
"""
from hats import *; from hats import H, dome, above, knit, peak, brim, bandring, LINE, HB
KEEP = dict(hair='keep')
def on(a, y, r=1., up=0.): return A(math.sin(a) * .215 * r, y + up, -.02 + math.cos(a) * .24 * r)      # a point round the head: a = 0 is the front
def band(o, y=2.43, th=.011, src='main', mat='gloss', a=1.35, tilt=-.02):                                    # an alice band, ear to ear over the top
    C = [A(math.sin(t) * .222, 2.375 + math.cos(t) * .24, tilt) for t in np.linspace(-a, a, 19)]; rod(o, C, th, src, mat, 7, 36, flat=1.6); return C
def ear(o, s, at, size, src='main', inner='trim', mat='fur', lean=18, tall=1., R0=None):
    R = R0 if R0 is not None else rot(-4, s * 8, -s * lean); w, h = size; pts = [(-w, 0), (-w * .92, h * .45 * tall), (-w * .35, h * .92 * tall), (0, h * tall), (w * .35, h * .92 * tall), (w * .92, h * .45 * tall), (w, 0), (0, -h * .08)]; slab(o, pts, .026, at, R, src, mat, puff=.02); slab(o, [(x * .58, y * .8 + h * .05) for x, y in pts], .012, A(*at) + R @ A(0, 0, .012), R, inner, mat, puff=.016)
@piece
def hat_tophat():
    o = H('hat_tophat', (2.43, .0), room=.012); R = rot(-3, 0, 5); turn(o, [(0, .29), (.19, .29), (.2, .282), (.196, .2), (.19, .1), (.198, 0)], (0, 2.44, -.02), 'main', 34, R, 'gloss', sq=(1, 1.12), pat=True); turn(o, [(.1935, .066), (.203, .066), (.206, .006), (.2, .004)], (0, 2.44, -.02), 'trim', 34, R, 'cloth', sq=(1, 1.12)); brim(o, .195, .305, 2.436, mat='gloss', th=.013, wave=lambda a: .035 * math.sin(a) ** 2, sq=1.12); return o
@piece
def hat_bowler():
    o = H('hat_bowler', (2.425, .02), room=.012); lump(o, F(lambda P: smax(ell(P, HB + A(0, .02, 0), HS + A(.03, .05, .03)), above(P, (2.42, .02)), .008), HB - .3, HB + .36), tris=900); bandring(o, 2.428, 2.462, .224, 'trim'); brim(o, .212, .285, 2.425, wave=lambda a: .03 * math.sin(a) ** 2 + .008); return o
@piece
def hat_fedora():
    o = H('hat_fedora', (2.425, .0), room=.012); f = lambda P: smax(smax(ell(P, (0, 2.47, -.02), (.2, .2, .23)), -ell(P, (0, 2.7, -.02), (.045, .085, .25)), .03), P[:, 1] - 2.645, .02); lump(o, F(lambda P: smax(smax(f(P), -np.minimum(ell(P, (.16, 2.6, .17), (.06, .08, .08)), ell(P, (-.16, 2.6, .17), (.06, .08, .08))), .03), 2.425 - P[:, 1], .006), (-.3, 2.38, -.33), (.3, 2.72, .3)), tris=1000, res=.0095); bandring(o, 2.43, 2.47, .209, 'trim'); brim(o, .2, .31, 2.428, wave=lambda a: -.035 * math.cos(a) + .016 * math.sin(a) ** 2, slope=.002); return o
@piece
def hat_beret():
    o = H('hat_beret', (2.41, .1), room=.012); R = rot(-8, 0, -14); f = lambda P: ell((P - A(.02, 2.53, -.03)) @ R, (0, 0, 0), (.27, .075, .285)); lump(o, F(lambda P: smax(smin(f(P), ell(P, HB, HS + .026), .06), above(P, (2.41, .1)), .008), HB - .34, HB + A(.36, .36, .36)), tris=1100, res=.0105); bandring(o, 2.405, 2.428, .216, 'trim', 'leather', tilt=-.02); rod(o, [A(.0, 2.6, -.03), A(-.005, 2.645, -.035)], [.009, .006], 'trim', 'cloth', 6); return o
@piece
def hat_witch():
    o = H('hat_witch', (2.42, .02), room=.014); c = Clay(.03); c.limb([(0, 2.46, -.02), (.0, 2.6, -.03), (.03, 2.76, -.07), (.1, 2.9, -.14), (.2, 2.95, -.2)], [.205, .15, .1, .05, .014]); lump(o, F(lambda P: smax(c(P) - .005 * np.sin(P[:, 1] * 55 + P[:, 0] * 14), 2.43 - P[:, 1], .006), (-.3, 2.38, -.34), (.32, 3.02, .28)), tris=1300, res=.0105); bandring(o, 2.435, 2.485, .212, 'trim', 'leather'); slab(o, [(-.036, .034), (.036, .034), (.036, -.034), (-.036, -.034)], .012, (0, 2.46, .222), rot(-6), 'detail', 'metal', puff=.006); slab(o, [(-.019, .018), (.019, .018), (.019, -.018), (-.019, -.018)], .008, (0, 2.46, .228), rot(-6), 'trim', 'leather', puff=.004); brim(o, .2, .4, 2.425, wave=lambda a: .022 * math.sin(a * 3 + 1) - .012 * math.cos(a), slope=-.02, th=.014, k=6); return o
@piece
def hat_wizard():
    o = H('hat_wizard', (2.4, .08), room=.014); c = Clay(.02); c.limb([(0, 2.42, -.02), (0, 2.62, -.03), (-.01, 2.86, -.05), (.0, 3.03, -.07)], [.225, .15, .07, .012]); star = lambda P: np.min([np.abs(np.linalg.norm(P - A(*q), axis=1)) - r for q, r in (((.06, 2.55, .19), .028), ((-.1, 2.63, .1), .022), ((.02, 2.74, .1), .02), ((.12, 2.66, .05), .018), ((-.05, 2.84, .06), .016), ((-.13, 2.5, .14), .017), ((.15, 2.5, .07), .02), ((0, 2.62, -.19), .03), ((.1, 2.52, -.2), .022), ((-.12, 2.56, -.16), .02))], 0); lump(o, F(lambda P: smax(c(P), above(P, (2.4, .08)), .006), (-.32, 2.34, -.34), (.32, 3.1, .3)), tris=1500, res=.0105, paint=[(star, 'trim', 0, 'glow')]); bandring(o, 2.4, 2.436, .23, 'detail', 'metal', tilt=-.016); return o
@piece
def hat_viking():
    o = H('hat_viking', (2.405, .06), room=.018); f = dome(.04, (2.405, .06), .03); lump(o, F(lambda P: smin(f(P), smax(np.minimum(np.abs(P[:, 0]), np.abs(P[:, 2] + .02)) - .02, smax(ell(P, HB + A(0, .012, 0), HS + .055 + A(0, .02, 0)), above(P, (2.405, .06)), .004), .008), .008), *f.bounds()), tris=1300, mat='metal'); bandring(o, 2.4, 2.448, .236, 'trim', 'metal', .01, tilt=-.012)
    for s in (1, -1): turn(o, [(.052, 0), (.054, .02), (.044, .03)], (s * .2, 2.47, -.02), 'trim', 14, rz(-s * D(80)), 'metal'); rod(o, [A(s * .2, 2.47, -.02), A(s * .3, 2.49, -.02), A(s * .37, 2.58, -.01), A(s * .375, 2.7, .02)], [.044, .04, .026, .004], 'detail', 'bone', 9, 18)
    [turn(o, [(0, .009), (.012, .006), (.014, 0)], on(a, 2.424, 1.1), 'main', 8, ry(a) @ rx(pi / 2), 'metal') for a in np.linspace(0, tau, 14, endpoint=False)]; return o
@piece
def hat_chef():
    o = H('hat_chef', (2.42, .02), room=.012); bandring(o, 2.41, 2.53, .222, 'main', 'cloth', .01); c = Clay(.03); [c.ball((math.sin(a) * .16, 2.64 + .02 * math.sin(a * 3), -.02 + math.cos(a) * .18), (.105, .095, .105)) for a in np.linspace(0, tau, 9, endpoint=False)]; c.ball((0, 2.69, -.02), (.16, .1, .17)); lump(o, F(lambda P: smax(c(P) + .012 * np.cos(np.arctan2(P[:, 0], P[:, 2] + .02) * 14) * ss(P[:, 1], 2.7, 2.56), 2.52 - P[:, 1], .02), (-.36, 2.46, -.38), (.36, 2.86, .34)), tris=1400, res=.0115); return o
@piece
def hat_straw():
    o = H('hat_straw', (2.42, .0), room=.012); turn(o, [(0, .15), (.1, .148), (.16, .13), (.185, .09), (.2, .0)], (0, 2.425, -.02), 'main', 32, None, 'straw', sq=(1, 1.12), pat=True); bandring(o, 2.43, 2.47, .211, 'trim', 'cloth'); brim(o, .2, .42, 2.426, mat='straw', wave=lambda a: .03 * math.sin(a * 2 + .4) + .012 * math.sin(a * 5), slope=-.02, k=6, th=.012); return o
@piece
def hat_sombrero():
    o = H('hat_sombrero', (2.42, .0), room=.012); turn(o, [(0, .25), (.035, .24), (.075, .17), (.14, .09), (.195, .0)], (0, 2.43, -.02), 'main', 28, None, 'straw', sq=(1, 1.1), pat=True); bandring(o, 2.435, 2.468, .205, 'trim', 'cloth'); brim(o, .19, .47, 2.426, mat='straw', wave=lambda a: .075, slope=-.03, k=8, th=.014, sq=1.02); hoop(o, (0, 2.475, -.02), (.472, .482), .016, 'trim', 'cloth', rx(pi / 2), 6, 44); [turn(o, [(0, .02), (.014, .014), (.018, 0), (.01, -.014)], (math.sin(a) * .47, 2.452, -.02 + math.cos(a) * .48), 'detail', 8, None, 'fur') for a in np.linspace(0, tau, 18, endpoint=False)]; return o
@piece
def hat_propeller():
    o = H('hat_propeller', (2.4, .1), room=.014); seg = lambda P: .055 - np.abs((np.arctan2(P[:, 0], P[:, 2] + .015) / (pi / 3)) % 2 - 1.) * .11; lump(o, dome(.026, (2.4, .1)), tris=1100, paint=[(seg, 'trim')]); peak(o, L=.09, w=.12); rod(o, [A(0, 2.6, -.02), A(0, 2.68, -.02)], .007, 'detail', 'metal', 6); [slab(o, [(0, .012), (.07, .032), (.15, .02), (.155, -.012), (.07, -.02), (0, -.01)], .007, (0, 2.68, -.02), ry(D(a)) @ rx(D(-72)), 'detail', 'gloss') for a in (25, 205)]; turn(o, [(0, .016), (.014, .008), (.014, -.008), (0, -.014)], (0, 2.685, -.02), 'trim', 10, None, 'gloss'); return o
@piece
def hat_party():
    o = H('hat_party', (2.7, 0), hair='keep'); R = rot(-6, 0, -12); T = A(-.045, 2.555, -.01); turn(o, [(0, .3), (.006, .296), (.108, 0), (.102, .0)], T, 'main', 24, R, 'foil', pat=True); [turn(o, [(0, .011), (.012, .007), (.015, 0)], T + R @ A(math.sin(a) * r, y, math.cos(a) * r), 'trim' if i % 2 else 'detail', 7, R @ ry(a) @ rx(pi / 2 - .35), 'gloss') for i, (a, y, r) in enumerate([(a + y * 9, y, .108 * (1 - y / .3) + .003) for y in (.05, .13, .2) for a in np.linspace(0, tau, 6, endpoint=False)])]; c = Clay(.008); [c.ball(T + R @ A(0, .3, 0) + norm(A(*np.random.RandomState(i).randn(3))) * .024, .019) for i in range(14)]; lump(o, c, 'detail', 240, .009, 'fur'); hoop(o, T, (.108, .108), .008, 'trim', 'foil', R @ rx(pi / 2)); [rod(o, [T + R @ A(s * .1, 0, 0), on(s * 1.3, 2.4, 1.02), on(s * 1.45, 2.24, .93), A(s * .06, 2.08, .1)], .0026, 'detail', 'cloth', 4) for s in (1, -1)]; return o
@piece
def hat_crown():
    """not a prize. they gave everyone one"""
    o = H('hat_crown', (2.7, 0), hair='keep'); n = 40; G = []
    for i in range(n + 1): a = tau * i / n; z = max(0, 1 - abs((i % 8) - 4) / 3.2); q = 1.05 + .05 * z; G.append([on(a, 2.43, 1.03), on(a, 2.476, 1.05), on(a, 2.49 + .1 * z ** 1.2, q)])
    raw(o, sheet(np.array(G), .012), 'main', 0, 'metal'); hoop(o, (0, 2.434, -.02), (.226, .25), .012, 'main', 'metal', rx(pi / 2), 6, 40); [turn(o, [(0, .02), (.014, .014), (.02, 0), (.014, -.014), (0, -.02)], on(tau * (i + .5) / 5, 2.6, 1.1), 'main', 10, None, 'metal') for i in range(5)]; [turn(o, [(0, .016), (.016, .01), (.021, 0)], on(a, 2.462, 1.07), 'trim' if i % 2 else 'detail', 8, ry(a) @ rx(pi / 2), 'gloss') for i, a in enumerate(np.linspace(0, tau, 10, endpoint=False))]; lump(o, F(lambda P: smax(ell(P, HB + A(0, .0, 0), HS + A(.03, .055, .03)), 2.45 - P[:, 1], .01), HB - .3, HB + .34), 'trim', 700, .011, 'fur', shade=-.1); return o
@piece
def hat_halo():
    o = H('hat_halo', (2.7, 0), hair='keep'); hoop(o, (0, 2.76, -.03), (.16, .17), .017, 'main', 'glow', rot(82), 8, 32); rod(o, [A(0, 2.4, -.24), A(0, 2.6, -.27), A(0, 2.75, -.2)], .005, 'trim', 'metal', 5); band(o, th=.007, src='trim', mat='metal', tilt=-.05); return o
@piece
def hat_horns():
    o = H('hat_horns', (2.7, 0), hair='keep'); band(o, th=.008, src='trim', tilt=.0)
    for s in (1, -1): rod(o, [A(s * .105, 2.575, .02), A(s * .15, 2.655, .035), A(s * .155, 2.73, .02), A(s * .125, 2.79, -.01)], [.036, .03, .02, .003], 'main', 'gloss', 9, 16); [hoop(o, lerp(A(s * .11, 2.585, .022), A(s * .15, 2.665, .035), k), (.036 - .006 * k,) * 2, .006, 'main', 'gloss', rot(80, 0, -s * 25), 5, 14, shade=-.2) for k in (.25, .7)]
    return o
@piece
def hat_bunny():
    o = H('hat_bunny', (2.7, 0), hair='keep'); band(o, th=.009, tilt=.0); ear(o, 1, (.085, 2.595, .0), (.045, .3), lean=8); R = rot(-4, 6, 12); ear(o, -1, (-.085, 2.595, .0), (.045, .16), R0=R); q = A(-.085, 2.595, 0) + R @ A(0, .15, 0); ear(o, -1, q, (.043, .15), R0=rot(20, 0, 95)); return o
@piece
def hat_catears():
    o = H('hat_catears', (2.7, 0), hair='keep'); band(o, th=.009, tilt=.01); [slab(o, [(-.07, -.01), (-.045, .06), (0, .12), (.045, .06), (.07, -.01), (0, -.02)], .03, (s * .125, 2.57, .015), rot(-6, s * 10, -s * 22), 'main', 'fur', puff=.018) for s in (1, -1)]; [slab(o, [(-.042, .0), (-.025, .045), (0, .085), (.025, .045), (.042, 0)], .012, A(s * .125, 2.572, .015) + rot(-6, s * 10, -s * 22) @ A(0, 0, .015), rot(-6, s * 10, -s * 22), 'trim', 'fur', puff=.016) for s in (1, -1)]; return o
@piece
def hat_antlers():
    o = H('hat_antlers', (2.7, 0), hair='keep'); band(o, th=.009, src='trim', mat='cloth', tilt=.0)
    for s in (1, -1): p = lambda x, y, z=0.: A(s * x, y, z); rod(o, [p(.1, 2.58), p(.17, 2.68, -.02), p(.23, 2.8, -.02), p(.21, 2.93, .01)], [.02, .019, .016, .006], 'main', 'wood', 7, 16); rod(o, [p(.165, 2.67, -.02), p(.25, 2.7, .03), p(.29, 2.77, .05)], [.015, .013, .005], 'main', 'wood', 6); rod(o, [p(.22, 2.78, -.02), p(.29, 2.85, -.03), p(.32, 2.93, -.02)], [.014, .011, .004], 'main', 'wood', 6); rod(o, [p(.13, 2.62, -.01), p(.11, 2.7, .05), p(.1, 2.75, .06)], [.013, .01, .004], 'main', 'wood', 6); hoop(o, p(.1, 2.585), (.026, .026), .008, 'trim', 'fur', rot(80, 0, -s * 30), 6, 14)
    turn(o, [(0, .022), (.018, .012), (.02, -.006), (.026, -.018), (0, -.02)], (0, 2.62, .05), 'detail', 12, None, 'metal'); return o
@piece
def hat_flowers():
    o = H('hat_flowers', (2.7, 0), hair='keep'); L = lambda a: on(a, 2.45 + .012 * math.cos(a), 1.03); rod(o, [L(a) for a in np.linspace(0, tau, 33)], .009, '#3a7a3a', 'wood', 5, 34); R = np.random.RandomState(4)
    for i in range(15):
        a = tau * i / 15 + R.rand() * .12; big = 1 if i % 3 == 0 else .68; B = ry(a) @ rx(D(68)) ; c = L(a) + A(math.sin(a), .1, math.cos(a)) * .012; col = ('main', 'trim', 'detail')[i % 3]
        for k in range(5): t = tau * k / 5; q = B @ A(math.sin(t) * .026 * big, 0, math.cos(t) * .026 * big); turn(o, [(0, .008), (.016 * big, .005), (.019 * big, -.002)], c + q, col, 7, B, 'cloth')
        turn(o, [(0, .013), (.01 * big, .008), (.012 * big, 0)], c, '#ffd23a', 7, B, 'cloth')
        for s in (1, -1): slab(o, [(0, 0), (.02, .016), (.045, 0), (.02, -.016)], .004, L(a + .11), ry(a) @ rot(0, 0, s * 55), '#4a9a4a', 'cloth')
    return o
@piece
def hat_pirate():
    o = H('hat_pirate', (2.42, .02), room=.014); lump(o, dome(.03, (2.42, .02)), tris=600); f = lambda a: .06 + .11 * abs(math.cos(a * 1.5)) ** .6; n = 48; G = [[A(math.sin(a) * r, y, -.02 + math.cos(a) * r * 1.1) for r, y in ((.212, 2.424), (.262, 2.436 + .1 * f(a)), (.27 + .06 * (1 - f(a) / .17), 2.47 + f(a) * .75), (.262 + .1 * (1 - f(a) / .17), 2.5 + f(a) * 1.05))] for a in [tau * i / n + pi / 3 for i in range(n + 1)]]; raw(o, sheet(np.array(G), .016), 'main', 0, 'leather', pat=True); C = [q[-1] for q in G]; rod(o, C, .012, 'trim', 'cloth', 6, 60); R = rot(-4); T = A(0, 2.58, .275); turn(o, [(0, .014), (.026, .012), (.036, 0)], T + A(0, .012, 0), 'detail', 12, rx(pi / 2), 'bone'); [turn(o, [(0, .018), (.008, .014), (.01, .0)], T + A(x, .012, 0), 'main', 6, rx(pi / 2), 'leather') for x in (-.013, .013)]; [rod(o, [T + A(-.05, -.045 * s, 0), T + A(.05, .0 - .045 * -s - .02, 0)], .008, 'detail', 'bone', 5) for s in (1, -1)]; return o
@piece
def hat_headwrap():
    o = H('hat_headwrap', (2.4, .14), room=.01); f = dome(.03, (2.4, .14)); lump(o, F(lambda P: f(P) - .006 * np.sin((P[:, 1] * 1. + P[:, 0] * .55 * np.sign(P[:, 2] + .02)) * 95), *f.bounds()), tris=1300); c = Clay(.02); c.limb([(-.1, 2.52, .16), (0, 2.6, .12), (.1, 2.52, .16)], [.045, .06, .045]); c.ball((0, 2.63, .07), (.075, .06, .06)); c.ball((.06, 2.68, .05), (.05, .035, .04)); lump(o, F(lambda P: c(P) - .004 * np.sin(P[:, 0] * 120 + P[:, 1] * 60), (-.2, 2.42, -.05), (.2, 2.78, .26)), 'main', 700, .01, shade=-.06); return o
@piece
def hat_turban():
    o = H('hat_turban', (2.4, .12), room=.012); c = Clay(.012)
    for k in range(6):                                                                                            # folds of cloth wound round and crossing at the front
        L = [on(a, 2.43 + k * .034 + .016 * math.cos(a * (1 if k % 2 else -1) + k * .5), 1.13 - .02 * k - .014 * k * k) for a in np.linspace(0, tau, 25)]
        for i in range(24): c.cone(L[i], L[i + 1], .027, .027, .012 if i else .018)
    c.ball((0, 2.58, -.02), (.13, .085, .15)); lump(o, F(c, (-.33, 2.36, -.36), (.33, 2.75, .33)), tris=1700, res=.0105); turn(o, [(0, .016), (.018, .012), (.024, 0)], (0, 2.5, .265), 'trim', 12, rx(pi / 2 - .2), 'gloss'); return o
@piece
def hat_earmuffs():
    o = H('hat_earmuffs', (2.7, 0), hair='keep'); C = [A(math.cos(a) * .238, 2.33 + math.sin(a) * .275, -.02) for a in np.linspace(.1, pi - .1, 15)]; rod(o, C, .009, 'trim', 'gloss', 7, 30, flat=2.); [lump(o, F(lambda P, s=s: ell(P, (s * .235, 2.3, -.02), (.05, .078, .078)) - .004 * noise(P, 30, 2), (s * .235 - .08, 2.19, -.13), (s * .235 + .08, 2.41, .09)), 'main', 500, .0105, 'fur') for s in (1, -1)]; return o
@piece
def hat_ushanka():
    o = H('hat_ushanka', (2.42, .02), room=.018); lump(o, F(lambda P: smax(smax(ell(P, HB + A(0, .02, 0), HS + A(.042, .06, .042)), P[:, 1] - 2.63, .04), above(P, (2.41, .04)), .008), HB - .32, HB + .36), tris=800, mat='cloth'); fur = lambda P: .005 * noise(P, 32, 2); f = lambda P: smax(smax(ell(P, HB, HS + .075), -ell(P, HB, HS + .02), .01), smax(above(P, (2.395, .02)), -above(P, (2.395, .02), .085), .02), .02) - fur(P); g = lambda P: np.minimum(*[smax(ell(P, (s * .235, 2.31, -.03), (.032, .15, .09)), P[:, 1] - 2.44, .02) - fur(P) for s in (1, -1)]); lump(o, F(lambda P: np.minimum(f(P), g(P)), (-.34, 2.12, -.36), (.34, 2.54, .34)), 'trim', 1700, .0115, 'fur', W='hat'); turn(o, [(0, .016), (.022, .013), (.028, 0)], (0, 2.5, .275), 'detail', 5, rx(pi / 2 - .1), 'metal'); return o
@piece
def hat_bucketmetal():
    """an actual bucket"""
    o = H('hat_bucketmetal', (2.4, -.02), room=.0); R = rot(5, 0, 7); T = A(0, 2.4, -.015); turn(o, [(0, .31), (.15, .31), (.168, .305), (.172, .29), (.205, .02), (.215, .0), (.222, .0), (.222, -.012), (.21, -.012), (.2, .03)], T, 'main', 34, R, 'metal', sq=(1, 1.08)); [hoop(o, T + R @ A(0, y, 0), (r, r * 1.08), .0055, 'main', 'metal', R @ rx(pi / 2), 5, 34, shade=-.08) for y, r in ((.1, .198), (.13, .194), (.25, .18))]; rod(o, [T + R @ A(math.cos(a) * .225, .03 - .05 * math.sin(a), math.sin(a) * .3) for a in np.linspace(0, pi, 13)], .005, 'trim', 'metal', 5, 24); rod(o, [T + R @ A(x, .03 - .05, .3 - abs(x) * .12) for x in (-.045, 0, .045)], .013, 'trim', 'wood', 7); return o
@piece
def hat_mushroom():
    o = H('hat_mushroom', (2.42, .0), room=.01); turn(o, [(0, .19), (.08, .185), (.18, .15), (.27, .08), (.31, .01), (.3, -.03), (.25, -.03), (.19, -.0)], (0, 2.45, -.02), 'main', 36, rot(-3, 0, -5), 'gloss', sq=(1, 1.06)); R = np.random.RandomState(8); P0 = [(.17, .5), (.21, 1.6), (.15, 2.8), (.22, 3.9), (.19, 5.1), (.08, .1), (.26, .95), (.27, 2.3), (.265, 4.5), (.27, 5.75), (.09, 3.3)]
    for r, a in P0: y = np.interp(r, [0, .08, .18, .27, .31], [.19, .185, .15, .08, .01]); sl = np.interp(r, [0, .1, .2, .28], [0, .25, .6, 1.2]); q = rot(-3, 0, -5); turn(o, [(0, .012), (.022 + .008 * R.rand(), .009), (.034, 0)], A(0, 2.45, -.02) + q @ A(math.sin(a) * r, y, math.cos(a) * r * 1.06), 'trim', 10, q @ ry(a) @ rx(sl), 'cloth')
    return o
@piece
def hat_boppers():
    o = H('hat_boppers', (2.7, 0), hair='keep'); band(o, th=.008, src='trim', tilt=.0)
    for s in (1, -1): rod(o, [A(s * .08 + math.cos(t * 9) * .011 * (t < .8), 2.6 + t * .2, .01 + math.sin(t * 9) * .011) + A(s * t * .07, 0, 0) for t in np.linspace(0, 1, 40)], .0032, 'detail', 'metal', 4, 60); turn(o, [(0, .042), (.026, .034), (.042, 0), (.026, -.034), (0, -.042)], (s * .15, 2.83, .015), 'main', 12, None, 'glow')
    return o
@piece
def hat_visor():
    o = H('hat_visor', (2.7, 0), hair='keep'); L = (2.4, .1); lump(o, F(lambda P: smax(smax(ell(P, HB, HS + .034), -ell(P, HB, HS + .0), .006), smax(above(P, L), -above(P, L, .046), .008), .008), HB - .3, HB + .3), 'trim', 900, .009); peak(o, L=.2, w=.14, src='main', mat='gloss'); return o
@piece
def hat_showercap():
    o = H('hat_showercap', (2.39, .1), room=.03); f = dome(.075, (2.39, .1), .03); w = lambda P: .012 * np.cos(np.arctan2(P[:, 0], P[:, 2] + .02) * 16) * ss(P[:, 1], 2.62, 2.42); lump(o, F(lambda P: smax(smax(f(P) + w(P), ell(P, HB + A(0, .06, 0), HS + A(.09, .1, .09)), .02), above(P, (2.39, .1)), .008), HB - .36, HB + A(.38, .42, .4)), tris=1500, res=.0105, mat='rubber'); n = 60; raw(o, sheet(np.array([[on(tau * i / n, 2.39 - .024 * math.cos(tau * i / n) + dy, r + .025 * (i % 2)) for r, dy in ((1.06, .02), (1.16, -.012))] for i in range(n + 1)]), .006), 'trim', 0, 'rubber'); return o
@piece
def hat_grad():
    o = H('hat_grad', (2.405, .08), room=.012); lump(o, dome(.024, (2.405, .08)), tris=600); R = rot(-7, 45, 0); slab(o, [(-.23, -.23), (.23, -.23), (.23, .23), (-.23, .23)], .016, (0, 2.622, -.02), rot(-5, 0, 0) @ ry(D(45)) @ rx(-pi / 2), 'main', 'cloth'); turn(o, [(0, .01), (.014, .007), (.016, 0)], (0, 2.632, -.02), 'trim', 8, None, 'cloth'); rod(o, [A(0, 2.636, -.02), A(.13, 2.638, .06), A(.225, 2.625, .1), A(.24, 2.55, .11), A(.24, 2.5, .11)], .005, 'trim', 'cloth', 5, 16); c = Clay(.004); c.limb([(.24, 2.5, .11), (.24, 2.42, .11)], [.012, .02]); lump(o, c, 'trim', 90, .008, 'fur'); return o
@piece
def hat_duck():
    """it squeaks when you dodge"""
    o = H('hat_duck', (2.7, 0), hair='keep'); c = Clay(.03); T = A(0, 2.63, -.02); c.ball(T + A(0, .045, 0), (.1, .07, .125)); c.limb([T + A(0, .07, -.09), T + A(0, .12, -.15)], [.05, .015]); lump(o, c, 'main', 500, .0095, 'gloss'); d = Clay(.01); d.ball(T + A(0, .165, .075), .068); lump(o, d, 'main', 300, .0095, 'gloss'); [lump(o, Clay(.01).ball(T + A(s * .095, .06, -.01), (.02, .042, .07)), 'main', 140, .009, 'gloss', shade=-.1) for s in (1, -1)]; slab(o, [(-.03, 0), (-.026, .03), (0, .046), (.026, .03), (.03, 0)], .016, T + A(0, .15, .135), rx(D(78)), 'trim', 'gloss', puff=.004); [turn(o, [(0, .008), (.008, .005), (.01, 0)], T + A(s * .034, .185, .13), '#120a12', 8, rx(pi / 2) @ rz(-s * .5), 'gloss') for s in (1, -1)]; return o
@piece
def hat_nest():
    o = H('hat_nest', (2.7, 0), hair='keep'); R = np.random.RandomState(2)
    for i in range(40): a = R.rand() * tau; r = .17 + .065 * R.rand(); b = a + .7 + .5 * R.rand(); y = 2.585 + .095 * R.rand(); m = (a + b) / 2; rod(o, [A(math.sin(a) * r, y, -.02 + math.cos(a) * r), A(math.sin(m) * (r + .015), y + .02 * (R.rand() - .5), -.02 + math.cos(m) * (r + .015)), A(math.sin(b) * (r + .03 * R.rand()), y + .04 * (R.rand() - .4), -.02 + math.cos(b) * r)], .0075, 'main' if i % 3 else 'trim', 'wood', 4, 5)
    turn(o, [(0, .0), (.155, .015), (.215, .08), (.195, .095), (.13, .045), (0, .03)], (0, 2.58, -.02), 'main', 18, None, 'straw', shade=-.15); [lump(o, Clay(.01).ball(p, (.045, .06, .045)), 'detail', 160, .0085, 'gloss') for p in ((.055, 2.675, .03), (-.06, 2.67, .01), (.0, 2.67, -.085))]; return o
@piece
def hat_jester():
    o = H('hat_jester', (2.4, .1), room=.014); f = dome(.028, (2.4, .1)); c = Clay(.02); E_ = []
    for a, h in ((1.35, .1), (-1.35, .1), (pi, .16)): d = A(math.sin(a), 0, math.cos(a)); q = A(0, 2.55, -.02); e = [q + d * .06, q + d * .2 + A(0, h + .02, 0), q + d * .33 + A(0, h * .7, 0), q + d * .38 + A(0, -.06, 0)]; c.limb(e, [.12, .075, .04, .014]); E_.append(e[-1])
    lump(o, F(lambda P: smax(smin(f(P), c(P), .03), above(P, (2.4, .1)), .006), (-.46, 2.3, -.48), (.46, 2.8, .3)), tris=1500, res=.0115, paint=[(lambda P: -P[:, 0], 'trim')]); [turn(o, [(0, .028), (.02, .02), (.028, 0), (.02, -.02), (0, -.028)], e + A(0, -.02, 0), 'detail', 10, None, 'metal') for e in E_]; n = 32; raw(o, sheet(np.array([[on(tau * i / n, 2.405 - .02 * math.cos(tau * i / n), 1.05), on(tau * i / n, 2.375 - .02 * math.cos(tau * i / n) + .028 * (i % 2), 1.14)] for i in range(n + 1)]), .008), 'detail', 0, 'cloth'); return o
@piece
def hat_umbrella():
    o = H('hat_umbrella', (2.7, 0), hair='keep'); bandring(o, 2.43, 2.462, .216, 'detail', 'cloth', tilt=.01); turn(o, [(0, .02), (.012, .014), (.012, 0)], (0, 2.86, -.02), 'detail', 8, None, 'metal'); rod(o, [A(0, 2.6, -.02), A(0, 2.87, -.02)], .007, 'detail', 'metal', 6); n = 8
    for i in range(n):
        G = []
        for k in range(5):
            a = tau * (i + k / 4) / n; dip = .03 * (1 - abs(k - 2) / 2); G.append([A(math.sin(a) * r * (1 - dip * (r > .3)), 2.86 - .14 * (r / .42) ** 1.8 + dip * .5 * (r / .42), -.02 + math.cos(a) * r * (1 - dip * (r > .3))) for r in (.004, .15, .3, .42)])
        raw(o, sheet(np.array(G), .007), 'trim' if i % 2 else 'main', 0, 'gloss')
    [rod(o, [on(a, 2.45, 1.0), A(math.sin(a) * .1, 2.62, -.02 + math.cos(a) * .1), A(0, 2.68, -.02)], .004, 'detail', 'metal', 4) for a in (0, pi / 2, pi, -pi / 2)]; return o
@piece
def hat_security():
    o = H('hat_security', (2.41, .08), room=.012); turn(o, [(0, .15), (.18, .16), (.262, .135), (.258, .12), (.218, .05), (.214, 0)], (0, 2.415, -.02), 'main', 34, rot(-7), 'cloth', sq=(1, 1.1), pat=True); bandring(o, 2.41, 2.45, .222, 'trim', 'gloss', tilt=-.02); peak(o, L=.15, w=.14, mat='gloss', drop=.03); slab(o, [(0, .045), (.03, .025), (.028, -.015), (0, -.04), (-.028, -.015), (-.03, .025)], .012, (0, 2.51, .257), rot(12), 'detail', 'metal', puff=.006); return o
@piece
def hat_welder():
    o = H('hat_welder', (2.42, .05), room=.016); bandring(o, 2.44, 2.47, .222, 'trim', 'leather'); R = rot(-52); T = A(0, 2.52, .1); G = [[T + R @ A(x * (1 - .12 * v), .2 - .34 * v, .17 * math.cos(x * 5.2)) for v in np.linspace(0, 1, 7)] for x in np.linspace(-.22, .22, 11)]; raw(o, sheet(np.array(G), .012), 'main', 0, 'gloss'); slab(o, [(-.085, .045), (.085, .045), (.085, -.045), (-.085, -.045)], .016, T + R @ A(0, .06, .172), R, 'trim', 'rubber', puff=.004); slab(o, [(-.068, .03), (.068, .03), (.068, -.03), (-.068, -.03)], .02, T + R @ A(0, .06, .174), R, 'detail', 'glow', puff=.003); [turn(o, [(0, .02), (.03, .016), (.034, 0)], (s * .226, 2.45, .0), 'trim', 12, rz(-s * pi / 2), 'rubber') for s in (1, -1)]; [slab(o, [(-.02, -.04), (.02, -.04), (.02, .12), (-.02, .12)], .008, (s * .228, 2.48, .02), rot(0, 90, 0) @ rz(D(-s * 0)), 'main', 'gloss') for s in (1, -1)]; return o
