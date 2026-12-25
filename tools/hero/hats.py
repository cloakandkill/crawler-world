"""
CRAWLER WORLD: things on heads (guide: docs/HEROES.md). A hat follows the bone 'hat'. `hat=` says what hair does under it:
line = where the rim sits (height, slope towards the front), room = how much hair fits, hair = 'cap' (pressed down), 'hide' or 'keep'.
"""
from bits import *
LINE = (2.385, .16); HB = HC + A(0, .004, 0)
def H(name, line=LINE, room=.014, hair='cap', **k): return Thing(name, 'hat', hat={'line': list(line), 'room': room, 'hair': hair}, **k)
def above(P, line=LINE, d=0.): return line[0] + d + line[1] * P[:, 2] - P[:, 1]
def dome(off=.03, line=LINE, tall=0., flat=0., d=0.):
    """a shell round the skull, open below: off = how thick, tall = higher on top"""
    return F(lambda P: smax(ell(P, HB + A(0, tall * .35, 0), HS + off + A(0, tall * .65, 0)), above(P, line, d), .008), HB - .32, HB + A(.32, .34 + tall, .34))
def rim_paint(line=LINE, w=.035): return lambda P: -above(P, line, 0) - w
def peak(o, w=.138, L=.185, y=2.428, z=.17, drop=.012, src='trim', mat='cloth', th=.012, back=False, flat=False, shade=0.):
    """a cap's peak"""
    G = []
    for i in range(13):
        u = -1 + i / 6; row = []
        for j in range(6): t = j / 5; a = u * 1.15; e = math.sqrt(max(0, 1 - abs(u) ** 2.6)); x = math.sin(a) * (w + .012) * (1 + t * .05 * e); z_ = z - (1 - math.cos(a)) * .16 + t * L * e; y_ = y - (0 if flat else .03) * u * u - drop * t * t * e; row.append(A(x, y_, z_ * (-1 if back else 1) + (-.03 if back else 0)))
        G.append(row)
    V, F_ = sheet(np.array(G), th); raw(o, (V, F_), src, shade, mat, pat=False)
def brim(o, R0=.2, R1=.34, y=2.41, src='main', mat='cloth', th=.012, wave=lambda a: 0., n=40, slope=0., z=-.015, k=5, sq=1.12, pat=True, two=None, shade=0.):
    """a brim all the way round. wave(angle) -> height at the outside (angle 0 = front)"""
    G = []
    for i in range(n + 1):
        a = tau * i / n; G.append([A(math.sin(a) * lerp(R0, R1, j / k), y + slope * j / k + wave(a) * (j / k) ** 1.6, z + math.cos(a) * lerp(R0, R1, j / k) * sq) for j in range(k + 1)])
    V, F_ = sheet(np.array(G), th); raw(o, (V, F_), src, shade, mat, pat=pat)
def bandring(o, y0, y1, r, src='trim', mat='cloth', th=.006, z=-.015, sq=1.12, shade=0., n=40, tilt=0.): G = [[A(math.sin(tau * i / n) * r, y + tilt * math.cos(tau * i / n), z + math.cos(tau * i / n) * r * sq) for y in (y0, y1)] for i in range(n + 1)]; raw(o, sheet(np.array(G), th), src, shade, mat)
crown_ = lambda prof_, z=-.015, sq=1.12: dict(prof_=prof_, sq=(1, sq), at=(0, 0, z))

@piece
def hat_cap():
    o = H('hat_cap'); lump(o, dome(.026), tris=900, paint=[(lambda P: np.where(P[:, 2] > .08, np.abs(P[:, 0]) - .085 + (P[:, 1] - 2.4) * .22, 9.), 'main', .06)]); peak(o); turn(o, [(0, .016), (.012, .014), (.017, .004), (.016, -.004)], (0, 2.598, -.02), 'trim', 10); [rod(o, [HB + (HS + .0275) * norm(A(math.sin(a) * math.sin(t), math.cos(t), math.cos(a) * math.sin(t))) for t in np.linspace(.08, 1.25, 7)], .0028, 'main', 'cloth', 4, shade=-.2) for a in (pi / 3, pi, -pi / 3)]; return o
@piece
def hat_capback():
    o = H('hat_capback', (2.4, .0)); lump(o, dome(.026, (2.4, .0)), tris=900); peak(o, back=True, y=2.402, drop=.05); turn(o, [(0, .016), (.012, .014), (.017, .004), (.016, -.004)], (0, 2.598, -.02), 'trim', 10); hoop(o, (0, 2.42, .205), (.055, .03), .006, 'trim', 'cloth', rot(-18), W='hat'); return o
def knit(o, line, off=.034, tall=.0, cuff=.06):
    rib_ = lambda P: .0035 * np.cos(np.arctan2(P[:, 0], P[:, 2] + .015) * 34); lump(o, F(lambda P: dome(off, line, tall)(P) - rib_(P), HB - .33, HB + A(.33, .36 + tall, .35)), tris=1500, res=.0085, mat='knit')
    if cuff: lump(o, F(lambda P: smax(smax(ell(P, HB + A(0, tall * .35, 0), HS + off + .013 + A(0, tall * .65, 0)) - rib_(P), -ell(P, HB, HS + .006), .004), smax(above(P, line, -.004), -above(P, line, cuff), .01), .01), HB - .33, HB + .35), 'trim', tris=1300, res=.0085, mat='knit')
@piece
def hat_beanie(): o = H('hat_beanie', (2.39, .1)); knit(o, (2.39, .1), .03, .02); return o
@piece
def hat_bobble():
    o = H('hat_bobble', (2.385, .1)); knit(o, (2.385, .1), .032, .02); c = Clay(.01); R = np.random.RandomState(3)
    for i in range(46): d = norm(R.randn(3)); c.cone(A(0, 2.652, -.03), A(0, 2.652, -.03) + d * .052, .03, .008, .012)
    lump(o, c, 'detail', 500, .009, 'fur'); return o
@piece
def hat_bucket():
    o = H('hat_bucket', (2.41, .02)); turn(o, [(0, .0), (.09, .0), (.165, -.012), (.186, -.05), (.212, -.185), (.2, -.19), (.19, -.16)], (0, 2.6, -.015), 'main', 32, sq=(1, 1.12), pat=True); brim(o, .204, .29, 2.42, slope=-.075, th=.01, src='trim', pat=True); [bandring(o, 2.405 - i * .02, 2.409 - i * .02, .232 + i * .024, 'main', shade=-.15, th=.012) for i in range(3)]; return o
@piece
def hat_hardhat():
    o = H('hat_hardhat', (2.4, .06), room=.02); f = dome(.045, (2.4, .06), .015); lump(o, F(lambda P: smin(f(P), smax(np.abs(P[:, 0]) - .024, ell(P, HB + A(0, .006, 0), HS + .056 + A(0, .012, 0)), .012), .014) if True else 0, *f.bounds()) if False else F(lambda P: smax(smin(f(P), smax(np.abs(P[:, 0]) - .022, ell(P, HB + A(0, .006, 0), HS + .06 + A(0, .01, 0)), .012), .012), above(P, (2.4, .06)), .006), *f.bounds()), tris=1500, mat='gloss'); brim(o, .215, .262, 2.402, th=.012, mat='gloss', wave=lambda a: .008 * math.cos(a), slope=-.006, pat=False); peak(o, .15, .07, 2.415, .2, .016, 'main', 'gloss'); slab(o, [(-.035, .028), (.035, .028), (.035, -.02), (0, -.034), (-.035, -.02)], .012, (0, 2.485, .252), rot(-22), 'trim', 'gloss'); return o
@piece
def hat_miner():
    o = H('hat_miner', (2.4, .06), room=.02); f = dome(.042, (2.4, .06), .01); lump(o, f, tris=1100, mat='gloss', paint=[(lambda P: above(P, (2.4, .06), 0) + 9, 'main')]); brim(o, .212, .258, 2.402, th=.012, mat='gloss', slope=-.006, pat=False); bandring(o, 2.43, 2.462, .236, 'trim', 'rubber', tilt=.01); R = rot(68); turn(o, [(0, .046), (.03, .044), (.045, .03), (.05, 0), (.046, -.02), (0, -.022)], (0, 2.487, .25), 'detail', 18, R, 'metal'); turn(o, [(0, .056), (.022, .052), (.037, .044), (.037, .036)], (0, 2.487, .25), '#fff2b0', 16, R, 'glow'); return o
@piece
def hat_bike():
    o = H('hat_bike', (2.42, .05), room=.02); f = dome(.05, (2.42, .05), .012); g = lambda P: np.min([ell(P, HB + A(x, .20 - abs(x) * .55, z), (.02, .06, .1)) for x in (-.13, -.065, 0, .065, .13) for z in (-.11, .12)], 0); lump(o, F(lambda P: smax(f(P), -g(P), .008), *f.bounds()), tris=2200, res=.009, mat='gloss', paint=[(lambda P: above(P, (2.42, .05), 0) * -1 - .03, 'trim', 0, 'rubber')]); [rod(o, [A(s * .2, 2.43, z), A(s * .195, 2.27, .035), A(s * .1, 2.09, .09), A(0, 2.065, .1)], .005, 'trim', 'cloth', 5, W='head') for s in (1, -1) for z in (.08, -.08)]; return o
@piece
def hat_colander():
    """from the kitchen, worn with pride"""
    o = H('hat_colander', (2.41, .0), room=.02); f = dome(.04, (2.41, .0), .02); lump(o, f, tris=1300, mat='metal', paint=[(lambda P: np.min([np.linalg.norm(P - (HB + A(0, .006, 0) + (HS + .042) * norm(A(math.sin(a) * math.sin(t), math.cos(t), math.cos(a) * math.sin(t)))), axis=1) for t, m in ((.22, 5), (.5, 9), (.78, 13), (1.05, 16)) for a in [tau * (i + (m % 2) * .5) / m for i in range(m)]], 0) - .0095, '#120a12')]); bandring(o, 2.405, 2.418, .243, 'main', 'metal', .012); [rod(o, [A(s * .23, 2.418, .05), A(s * .3, 2.43, .035), A(s * .3, 2.43, -.06), A(s * .23, 2.418, -.075)], .008, 'trim') for s in (1, -1)]; [turn(o, [(0, .02), (.02, .015), (.024, -.004)], (math.sin(a) * .1, 2.605, -.015 + math.cos(a) * .1), 'main', 8, mat='metal') for a in (0, 2.1, 4.2)] if False else None; return o
@piece
def hat_pot():
    o = H('hat_pot', (2.42, -.02), room=.02, hair='cap'); R = rot(4, 0, -6); turn(o, [(0, .2), (.18, .2), (.205, .19), (.212, .17), (.212, 0), (.224, -.004), (.224, -.012), (.205, -.012), (.2, .02)], (0, 2.42, -.015), 'main', 34, R, 'metal', sq=(1, 1.1)); rod(o, [A(.2, 2.5, .0), A(.3, 2.515, .0), A(.52, 2.56, .0)], [.014, .016, .022], 'trim', 'rubber', 8, flat=.6); return o
@piece
def hat_cone():
    o = H('hat_cone', (2.42, .02), room=.0, hair='cap'); turn(o, [(0, .37), (.024, .37), (.034, .355), (.072, .25)], (0, 2.45, -.015), 'main', 24, rot(3, 0, 4), 'rubber'); turn(o, [(.071, .252), (.112, .13)], (0, 2.45, -.015), 'trim', 24, rot(3, 0, 4), 'rubber'); turn(o, [(.111, .132), (.196, .03), (.206, -.01), (.19, -.02)], (0, 2.45, -.015), 'main', 24, rot(3, 0, 4), 'rubber'); c = Clay(); c.box((0, 2.452, -.015), (.25, .012, .26), .012, R=rot(3, 0, 4)); lump(o, c, 'main', 260, .012, 'rubber', shade=-.08); return o
@piece
def hat_phones():
    o = H('hat_phones', (2.7, 0), hair='keep'); C = [A(math.cos(a) * .25, 2.335 + math.sin(a) * .292, -.02) for a in np.linspace(.12, pi - .12, 17)]; rod(o, C, .013, 'main', 'gloss', 8, 34, flat=1.8)
    for s in (1, -1): R = rz(-s * pi / 2); turn(o, [(0, .04), (.044, .038), (.058, .028), (.062, .012), (.06, 0)], (s * .222, 2.31, -.02), 'main', 20, R, 'gloss'); turn(o, [(.06, .004), (.066, -.006), (.06, -.022), (.03, -.026)], (s * .226, 2.31, -.02), 'trim', 18, R, 'leather'); hoop(o, (s * .264, 2.31, -.02), (.03, .03), .005, 'detail', 'glow', ry(pi / 2))
    return o
@piece
def hat_sweatband():
    o = H('hat_sweatband', (2.7, 0), hair='keep'); L = (2.41, .06); lump(o, F(lambda P: smax(smax(ell(P, HB, HS + .034), -ell(P, HB, HS - .01), .006), smax(above(P, L), -above(P, L, .05), .012), .012), HB - .3, HB + .3), tris=1100, res=.009, mat='knit', paint=[(lambda P: np.abs(-above(P, L) - .025) - .007, 'trim')]); return o
@piece
def hat_bandana():
    o = H('hat_bandana', (2.405, .16), room=.004); f = dome(.016, (2.405, .16)); lump(o, F(lambda P: f(P) - .003 * np.sin(P[:, 0] * 60 + P[:, 2] * 40) * ss(P[:, 1], 2.42, 2.5), *f.bounds()), tris=1000); c = Clay(.012); c.ball((0, 2.37, -.262), (.026, .02, .02)); lump(o, c, 'main', 120, .008, shade=-.1); [raw(o, sheet(np.array([[A(s * (.005 + .05 * t) + w * .022, 2.37 - .13 * t - abs(w) * .01, -.262 - .02 * math.sin(t * 3)) for w in (-1 * (1 - t * .7), 1 * (1 - t * .7))] for t in np.linspace(0, 1, 6)]), .006), 'main', -.05, 'cloth', 'tail', True) for s in (1, -1)]; return o
@piece
def hat_sleepmask():
    o = H('hat_sleepmask', (2.7, 0), hair='keep'); L = (2.43, .04); bandring(o, 2.428, 2.45, .206, 'trim', 'cloth', .005, tilt=.012); G = []
    for i in range(17):
        a = lerp(-.95, .95, i / 16); h = .052 * (1 - abs(i - 8) / 8 * .35) * (.72 if i == 8 else 1); G.append([A(math.sin(a) * .206, 2.452 + v * h, -.02 + math.cos(a) * (.232 - .02 * max(0, v))) for v in (-1, -.4, .3, 1)])
    raw(o, sheet(np.array(G), .014), 'main', 0, 'cloth', pat=True); [rod(o, [A(s * .035, 2.452, .235), A(s * .066, 2.44, .222), A(s * .1, 2.455, .2)], .004, 'detail', 'cloth', 5) for s in (1, -1)]; return o
@piece
def hat_towel():
    o = H('hat_towel', (2.4, .12), room=.012); c = Clay(.03); n = 26
    for i in range(n): a = tau * i / n; c.ball((math.sin(a) * .2, 2.445 + .035 * math.cos(a), -.02 + math.cos(a) * .225), (.036, .04, .036))
    c.ball((0, 2.52, -.03), (.17, .12, .19)); c.limb([(0, 2.6, .13), (.05, 2.68, .05), (.04, 2.7, -.06), (-.05, 2.6, -.16)], [.05, .075, .07, .04]); lump(o, F(lambda P: smax(c(P), above(P, (2.385, .16)), .01) - .004 * np.sin((P[:, 0] * .8 + P[:, 1]) * 70), HB - .3, HB + A(.3, .46, .33)), tris=1700, res=.0105, mat='fur'); return o
@piece
def hat_papercrown():
    o = H('hat_papercrown', (2.7, 0), hair='keep'); n = 40; G = []
    for i in range(n + 1): a = tau * i / n; z = 1 - abs((i % 4) - 2) / 2; G.append([A(math.sin(a) * .216, 2.43 + .01 * math.cos(a), -.02 + math.cos(a) * .24), A(math.sin(a) * .226, 2.485, -.02 + math.cos(a) * .25), A(math.sin(a) * .236, 2.51 + .075 * z, -.02 + math.cos(a) * .26)])
    raw(o, sheet(np.array(G), .005), 'main', 0, 'foil'); [turn(o, [(0, .008), (.012, .005), (.016, 0)], (math.sin(a) * .23, 2.475, -.02 + math.cos(a) * .254), 'trim' if i % 2 else 'detail', 6, ry(a) @ rx(pi / 2), 'gloss') for i, a in enumerate(np.linspace(0, tau, 10, endpoint=False))]; return o
@piece
def hat_santa():
    o = H('hat_santa', (2.405, .1), room=.012); f = dome(.024, (2.4, .1)); c = Clay(.05); c.limb([(0, 2.5, -.02), (.02, 2.66, -.05), (.13, 2.7, -.1), (.24, 2.58, -.13)], [.175, .1, .06, .03]); lump(o, F(lambda P: smax(smin(f(P), c(P), .05), above(P, (2.4, .1)), .006), HB - .3, HB + A(.36, .46, .33)), tris=1300, res=.0105)
    d = Clay(.02); [d.ball((math.sin(a) * .212, 2.418 + .02 * math.cos(a), -.018 + math.cos(a) * .236), (.032, .034, .032)) for a in np.linspace(0, tau, 28, endpoint=False)]; lump(o, d, 'trim', 900, .0105, 'fur'); e = Clay(.01); e.ball((.262, 2.55, -.135), .042); lump(o, e, 'trim', 160, .01, 'fur'); return o
@piece
def hat_cowboy():
    o = H('hat_cowboy', (2.42, .0), room=.014); f = lambda P: smax(smax(smin(ell(P, (0, 2.5, -.02), (.178, .14, .215)), 9., .01), P[:, 1] - 2.62 + 1.2 * np.abs(P[:, 0]) ** 1.5 * 0, .02), -ell(P, (0, 2.655, -.02), (.05, .06, .24)), .035); lump(o, F(lambda P: smax(smax(f(P), -np.minimum(ell(P, (.17, 2.6, .12), (.05, .06, .09)), ell(P, (-.17, 2.6, .12), (.05, .06, .09))), .03), 2.42 - P[:, 1], .006), (-.3, 2.38, -.33), (.3, 2.72, .33)), tris=1500, res=.0105, mat='leather', region=0); brim(o, .17, .33, 2.425, wave=lambda a: .1 * abs(math.sin(a)) ** 2.2 - .035 * abs(math.cos(a)) ** 3, mat='leather', sq=1.12); bandring(o, 2.43, 2.462, .186, 'trim', 'leather', sq=1.18); return o
