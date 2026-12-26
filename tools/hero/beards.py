"""
CRAWLER WORLD: beards and moustaches, made of tufts laid on the jaw (guide: docs/HEROES.md).
A beard is a thin coat plus rows of tufts. Every tuft is a soft limb with its own shade, so a beard reads as hair and
not as a chin strap. New beard = one short function with @piece under it, then a line in content/customize/wardrobe.js.
    b = Beard('beard_mine')
    b.coat(.01)                          the thin layer underneath (thickness in model units; .01 = about a finger)
    b.row(...)                           tufts side by side from ear to ear
    b.hang([...points], [...radii])      one long lock
    b.lip(...)                           the moustache
    return b.done(tris)
"""
from bits import *; import body as _B
HEAD_F = _B.EARLESS                                                                                                       # beards run up in front of the ears, not over them
def cheek(a, y, up=0.):
    """a point on the jaw: a = degrees from the front (+ = the hero's left), y = height"""
    d = A(math.sin(D(a)), 0, math.cos(D(a))); p, n = hit(HEAD_F, A(0, y, -.02) + d * .45, -d, .5)
    if p is None: p, n = A(0, y, -.02) + d * .09, d
    return A(*p) + A(*n) * up, A(*n)
def front(x, y, up=0.):
    p, n = hit(HEAD_F, A(x, y, .5), A(0, 0, -1), .5)
    if p is None or p[2] < .12: p, n = A(x, y, .2), A(0, 0, 1)                              # below the chin or beside the face: hangs free
    return A(*p) + A(*n) * up, A(*n)
TOP = [(0, 2.163), (12, 2.166), (17, 2.196), (28, 2.197), (52, 2.212), (72, 2.245), (80, 2.3), (90, 2.32)]             # where a beard starts, by angle
def top_at(a, line=TOP): return float(np.interp(abs(a), [k[0] for k in line], [k[1] for k in line]))
class Beard:
    def __init__(b, name): b.o, b.C, b.L, b.thin, b.line, b.low, b.end = Thing(name, 'beard', 6, bone='head'), Clay(.006), [], 0., TOP, 2.075, 80
    def coat(b, thick=.01, line=TOP, low=2.085, end=80): b.thin, b.line, b.low, b.end = thick, line, low, end; return b
    def hang(b, pts, rad, shade=0, k=.006):
        C = curve([A(*p) for p in pts], len(pts) * 3); r = np.interp(np.linspace(0, 1, len(C)), np.linspace(0, 1, len(rad)), rad)
        for i in range(len(C) - 1): b.C.cone(C[i], C[i + 1], float(r[i]), float(r[i + 1]), k if not i else .012)
        b.L.append((C, r, shade)); return b
    def row(b, n, a1, y0, y1, thick, r, drop=0., a0=None, off=0., jag=.35, lean=.92):
        """n tufts from -a1 to a1 (or a0 to a1). y0 / y1: where they start and end, a height or a function of the angle. drop: how far the tips hang past the jaw"""
        for i in range(n):
            a = lerp(-a1 if a0 is None else a0, a1, (i + .5 + off * (i % 2)) / n); f = lambda v, q: v(q) if callable(v) else v; ya, yb = f(y0, a), f(y1, a); j = (.5 - ((i * 7) % 5) / 4) * jag; t = f(thick, a); d = f(drop, a) * (1 + j)
            p, _ = cheek(a, ya, -.002); q, _ = cheek(a * (1 + lean) / 2, (ya + yb) / 2, t); e, _ = cheek(a * lean, yb, t * .85); rr = f(r, a); e2 = e + A(0, -d - .012, .004 + d * .12)
            b.hang([p, q, e, e2], [rr * .5, rr, rr * .8, rr * .12], (0, -1, 1)[i % 3])
        return b
    def lip(b, w=.064, end=2.16, r=.0105, up=.004, n=3, curl=None):
        """a moustache: n tufts to each side, from under the nose out over the corners of the mouth"""
        for s in (1, -1):
            for i in range(n):
                t = i / max(1, n - 1); x1 = lerp(w * .62, w, t); y1 = lerp(2.2, end, t ** 1.5); p, _ = front(s * lerp(.004, .012, t), lerp(2.213, 2.224, t), -.001); q, _ = front(s * x1 * .55, lerp(2.21, 2.218, t), up + r * .35); m, _ = front(s * x1 * .88, lerp(2.204, (2.212 + y1) / 2, t), up + r * .3); e, _ = front(s * x1, y1, up * .6)
                b.hang([p, q, m, e], [r * .55, r, r * .85, r * .15], (0, 1, -1)[i % 3], .004)
        return b
    def done(b, tris=1900, res=.0068, ao=.6, k=.012):
        def coat(P):
            if not b.thin: return np.full(len(P), 9.)
            a = np.degrees(np.arctan2(np.abs(P[:, 0]), P[:, 2] + .02)); y = P[:, 1]; top = np.interp(a, [q[0] for q in b.line], [q[1] for q in b.line]); m = ss(top - y, -.002, .014) * ss(y, b.low, b.low + .03) * ss(b.end + 2 - a, 0, 6); return HEAD_F(P) - b.thin * m + .008 * (m < .15)
        def f(P): d = b.C(P) if b.C.S else np.full(len(P), 9.); return smin(d, coat(P), k) if b.thin else d
        lo, hi = b.C.bounds() if b.C.S else (A(-.22, 2.02, -.1), A(.22, 2.38, .3)); lo, hi = np.minimum(lo, A(-.21, 2.05, -.06)) if b.thin else lo, np.maximum(hi, A(.21, 2.36, .27)) if b.thin else hi
        def shades(V):
            best, sh = np.full(len(V), 9.), np.zeros(len(V))
            for C, r, s in b.L:
                q = C[None] - V[:, None]; d = np.min(np.linalg.norm(q, axis=2) - r[None], 1); m = d < best; best[m] = d[m]; sh[m] = s
            t = np.clip((2.2 - V[:, 1]) / .3, 0, 1); return np.round(np.where(best < .012, sh * .13, -.06) - .05 * t, 2)
        VF = mesh(f, res, tris, lo, hi, sharp=2); b.o.add(VF, 'hair', 0, 'hair', lambda V: weights(V, np.ones(len(V))), field=f, ao=ao, ao_min=.3, pat=False, shades=shades, region=0); return b.o
jaw = lambda a: 2.098 + .055 * ss(abs(a), 40, 78) + .02 * ss(abs(a), 78, 95)                                               # the edge of the jaw, by angle
def full(b, thick=.02, r=.02, drop=.0, n=15):
    """the usual two rows: cheeks, then along the jaw"""
    b.row(n, 79, lambda a: top_at(a) - .004, lambda a: (top_at(a) + jaw(a)) / 2 - .012, lambda a: thick * (.7 + .3 * ss(abs(a), 80, 45)), lambda a: r * (1 - .3 * ss(abs(a), 60, 90)), .0)
    b.row(n - 1, 76, lambda a: (top_at(a) + jaw(a)) / 2 + .012, jaw, lambda a: thick * (.8 + .4 * ss(abs(a), 60, 10)), lambda a: r * (1.08 - .3 * ss(abs(a), 60, 90)), lambda a: drop * ss(abs(a), 80, 20) + .004); return b
@piece
def beard_short(): b = Beard('beard_short').coat(.0095); full(b, .0085, .0125, 0, 21); return b.lip(.062, 2.165, .0085, .002).done(2000)
@piece
def beard_full(): b = Beard('beard_full').coat(.014); full(b, .021, .02, .03); return b.lip(.066, 2.158, .0115).done(2100)
@piece
def beard_boxed():                                               # neat and square: a sharp line along the cheek
    b = Beard('beard_boxed').coat(.012, line=[(0, 2.16), (13, 2.162), (18, 2.186), (40, 2.182), (62, 2.196), (74, 2.24), (80, 2.3), (90, 2.32)]); b.row(17, 60, lambda a: top_at(a, b.line) - .004, lambda a: jaw(a) - .004, .014, .0135, .016); return b.lip(.06, 2.164, .009, .002).done(1900)
def locks(b, n, a1, y0, y1, r, z=.03, wave=.012, tip=.1):
    """long hair down the front, wide at the jaw and closing in to the tip"""
    for j, (m, lift) in enumerate(((n, 0.), (n - 1, .012))):
        for i in range(m):
            t = (i + .5) / m * 2 - 1; a = a1 * t; p, _ = cheek(a, 2.135 + .02 * abs(t), .008 + lift); x = p[0]; L = y1 + (y0 - y1) * abs(t) ** 1.7; w = wave * (-1) ** i
            b.hang([p, A(x * .98, 2.04, p[2] * .8 + .05 + z * .3 + lift), A(x * .8 + w, lerp(2.04, L, .5), .155 + z + lift - .03 * abs(t)), A(x * .5 - w * .5, L, .15 + z * 1.05 + lift * .5 - .02 * abs(t))], [r * .8, r, r * .85, r * tip], (0, 1, -1)[(i + j) % 3])
    return b
@piece
def beard_long(): b = Beard('beard_long').coat(.014); full(b, .021, .02, .01); return locks(b, 7, 52, 1.99, 1.83, .025).lip(.07, 2.13, .012).done(2700, .0075)
@piece
def beard_wizard(): b = Beard('beard_wizard').coat(.014); full(b, .021, .02, .01); locks(b, 8, 58, 1.95, 1.66, .029, .045, .02); return b.lip(.082, 2.06, .0135, .006).done(3200, .0085)
@piece
def beard_goatee(): b = Beard('beard_goatee').coat(.011, line=[(0, 2.164), (10, 2.166), (13, 2.18), (18, 2.176), (24, 2.13), (30, 2.08)], end=30); b.row(5, 24, lambda a: 2.158 - .012 * ss(abs(a), 8, 20), 2.105, .016, .015, .012); [b.hang([cheek(x * 320, 2.115, .012)[0], A(x * .9, 2.075, .2), A(x * .3, 2.032, .204)], [.014, .0135, .002], c) for x, c in ((-.026, -1), (0, 1), (.026, 0))]; return b.lip(.056, 2.166, .0085, .002).done(1300, .006)
@piece
def beard_vandyke():                                             # a pointed chin and a turned-up moustache, nothing between
    b = Beard('beard_vandyke').coat(.01, line=[(0, 2.162), (8, 2.162), (13, 2.14), (18, 2.1), (22, 2.07)], end=22); [b.hang([cheek(a, 2.142 - abs(a) * .0012, .004)[0], cheek(a * .8, 2.105, .014)[0], A(a * .0008, 2.06, .206), A(0, 2.015 + abs(a) * .001, .212)], [.008, .0135, .011, .002], c) for a, c in ((-13, -1), (0, 1), (13, 0), (-6, 0), (6, -1))]
    curl(b, .0095, .086, 2.236); return b.done(1300, .0056)
def curl(b, r, w, y):
    for s in (1, -1):
        for i in range(2): u = i * .008; b.hang([front(s * .006, 2.214 + u, -.001)[0], front(s * .032, 2.208 + u, r * .5)[0], front(s * .062, 2.19 + u, r * .7)[0], A(s * w, y - .03, .196), A(s * (w + .008), y, .19)], [r * .6, r, r * .75, r * .4, r * .15], (0, 1)[i], .004)
@piece
def beard_moustache(): return Beard('beard_moustache').lip(.064, 2.168, .012, .004, 4).done(1100, .005)
@piece
def beard_walrus():                                              # hangs over the whole mouth
    b = Beard('beard_walrus')
    for i in range(11): x = (i - 5) * .0125; y1 = 2.178 - .022 * (abs(x) / .06) ** 1.5; b.hang([front(x * .5, 2.224 - abs(x) * .1, -.001)[0], front(x * .85, 2.207 - abs(x) * .12, .012)[0], front(x * 1.08, 2.19 - abs(x) * .3, .0125)[0], front(x * 1.15, y1, .008)[0]], [.007, .0115, .0105, .003], (0, 1, -1)[i % 3], .004)
    return b.done(1300, .005)
@piece
def beard_handlebar(): b = Beard('beard_handlebar'); curl(b, .013, .1, 2.24); return b.done(1100, .005)
@piece
def beard_chops():
    b = Beard('beard_chops').coat(.012, line=[(0, 1.5), (30, 1.5), (34, 2.16), (46, 2.205), (60, 2.222), (74, 2.25), (80, 2.3), (90, 2.32)])
    for s in (1, -1): b.row(6, s * 79, lambda a: top_at(a, b.line) - .004, lambda a: jaw(a) + .035, .02, .019, .004, a0=s * 40); b.row(6, s * 76, lambda a: jaw(a) + .06, jaw, .024, .021, .018, a0=s * 36)
    return b.done(1900)
def plait(b, x, y0, z0, n, step=.03, r=.023, sway=.011):
    for i in range(n): y = y0 - i * step; w = r * (1 - .4 * i / n); s = (-1) ** i; b.hang([A(x + s * sway * 1.3, y + step * .7, z0), A(x - s * sway * .4, y - step * .35, z0 + .008), A(x - s * sway * 1.2, y - step * .9, z0 - .002)], [w * .6, w, w * .45], (0, 1)[i % 2], .003)
    return y0 - n * step
@piece
def beard_braided():
    b = Beard('beard_braided').coat(.013); full(b, .018, .018, .012); [b.hang([cheek(a, 2.12, .012)[0], A(a * .0012, 2.07, .2), A(0, 2.03, .205)], [.018, .018, .015], c) for a, c in ((-22, -1), (0, 1), (22, 0))]; y = plait(b, 0, 2.02, .205, 6); b.hang([A(0, y - .005, .2), A(0, y - .03, .203), A(0, y - .062, .2)], [.012, .017, .003]); o = b.lip(.066, 2.15, .011).done(2700, .0068); hoop(o, (0, y - .006, .202), (.0165, .0165), .0065, 'main', 'metal', rot(90), W='head'); return o
@piece
def beard_forked():
    b = Beard('beard_forked').coat(.013); full(b, .019, .019, .008)
    for s in (1, -1): [b.hang([cheek(s * (16 + 14 * i), 2.125, .012)[0], A(s * (.045 + .012 * i), 2.05, .2 - .008 * i), A(s * (.066 + .004 * i), 1.985, .205), A(s * (.074 - .004 * i), 1.925 + .02 * i, .2)], [.018, .02, .014, .002], c) for i, c in ((0, 1), (1, 0), (2, -1))]
    return b.lip(.066, 2.152, .011).done(2400, .007)
@piece
def beard_twoplaits():                                           # two plaits with rings, for people who own an axe
    b = Beard('beard_twoplaits').coat(.013); full(b, .019, .019, .008); E = []
    for s in (1, -1): b.hang([cheek(s * 20, 2.12, .012)[0], A(s * .05, 2.07, .195), A(s * .052, 2.03, .2)], [.019, .02, .016], 1); E.append((s, plait(b, s * .052, 2.02, .2, 5, .028, .0195, .009)))
    for s, y in E: b.hang([A(s * .052, y, .196), A(s * .052, y - .024, .199), A(s * .052, y - .05, .196)], [.01, .0145, .003])
    o = b.lip(.072, 2.13, .0115).done(3000, .0068); [hoop(o, (s * .052, y - .002, .197), (.014, .014), .006, 'main', 'metal', rot(90), W='head') for s, y in E]; return o
