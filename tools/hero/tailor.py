"""
CRAWLER WORLD: the tailor. Cuts clothes round the hero's body (guide: docs/HEROES.md, "Add a new shape").

    g = Cloth('top', layer=3)
    g.trunk(TEE)                         a tube round the body: (height, half width, half depth, how far forward)
    g.sleeves(.24, .1, .098)             to .24 down the arm (.41 = elbow, .76 = wrist), radius at the top ... at the end
    g.neck('crew')                       cuts the opening
    o = g.sew('top_tee', paint=[...])    -> one skin, folds and shadows included
Everything is a distance field (minus = inside), so shapes melt together and never have holes. The cloth always lies
outside the body, so the simplest numbers already fit.
"""
from body import *
import body as _B
import zlib
def hit(f, o, d, far=1.5):
    """from o along d until the surface: (point, normal)"""
    o, d = vec(o), norm(d); t = 0.
    for _ in range(120):
        q = o + d * t; s = float(f(q[None])[0])
        if s < .0006: return q, grad(f, q[None], .004)[0]
        t += max(.0012, s * .85)
        if t > far: break
    return None, None
def only_trunk(f): return lambda P: np.where(np.maximum(arm_share(P, 1)[0], arm_share(P, -1)[0]) > .5, .03, f(P))
TORSO = only_trunk(lambda P: np.where(P[:, 1] > 2.07, .03, _B.WHOLE(P)))               # the body without arms and head, for rays that should not hit them
def noise(P, f, seed=0):
    """soft 3D noise, -1 to 1"""
    q = P * f + seed * 7.31; i = np.floor(q).astype(np.int64); r = q - i; r = r * r * (3 - 2 * r); o = 0.
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                k = i + (a, b, c); h = ((k[:, 0] * 374761393 + k[:, 1] * 668265263 + k[:, 2] * 2147483647 + seed * 1274126177) & 0xffffffff).astype(np.uint64); h = ((h ^ (h >> np.uint64(13))) * np.uint64(1274126177)) & np.uint64(0xffffffff); v = ((h ^ (h >> np.uint64(16))) & np.uint64(1023)) / 511.5 - 1
                o = o + v * (r[:, 0] if a else 1 - r[:, 0]) * (r[:, 1] if b else 1 - r[:, 1]) * (r[:, 2] if c else 1 - r[:, 2])
    return o
def ridge(x, sharp=1.6): return 1 - np.abs(np.sin(x)) ** (1 / sharp) * 2 if False else (np.abs(np.cos(x)) ** sharp)
prof = lambda y, K, c: np.interp(y, [k[0] for k in K], [k[c] for k in K])
def tube_d(P, K, x0=0.):
    """distance to an upright tube with an oval section: K = (height, half width, half depth, forward)"""
    y = P[:, 1]; w, d = prof(y, K, 1), prof(y, K, 2); zc = prof(y, K, 3) if len(K[0]) > 3 else 0.; return (np.sqrt(((P[:, 0] - x0) / w) ** 2 + ((P[:, 2] - zc) / d) ** 2) - 1) * np.minimum(w, d)
LEGX = lambda y: np.interp(y, [.125, .655, 1.19], [.182, .165, .125]); LEGZ = lambda y: np.interp(y, [.125, .655, 1.19], [-.035, .012, 0.])
TRUNK = [(1.0, .235, .165, -.006), (1.2, .236, .166, -.008), (1.42, .222, .156, 0), (1.62, .25, .172, 0), (1.76, .262, .176, .004), (1.86, .24, .142, -.006), (1.95, .13, .1, -.02), (2.02, .1, .095, -.02)]
def grow(K, w=0., d=None): d = w if d is None else d; return [(k[0], k[1] + w, k[2] + d, *k[3:]) for k in K]

class Both:
    """two layers of cloth as one surface, for whatever is sewn on top"""
    def __init__(b, x, y): b.x, b.y, b.skirt = x, y, max(x.skirt, y.skirt)
    def __call__(b, P): return np.minimum(b.x(P), b.y(P))
class Cloth:
    def __init__(g, slot, layer=3, off=.014, k=.025, folds=1., seed=1):
        g.slot, g.layer, g.off, g.k, g.f, g.seed = slot, layer, off, k, folds, seed; g.K = None; g.arm = None; g.legs = None; g.cuts = []; g.adds = []; g.lo = g.hi = None; g.covers = []; g.open = None; g.hemy = None; g.skirt = 0.; g.y1 = 2.045; g.side = None; g.hole = .12
    # ---- shapes
    def trunk(g, K, hem=None, top=2.045): g.K = K; g.hemy = K[0][0] if hem is None else hem; g.y1 = top; return g
    def sleeves(g, end, *r, only=None, puff=0.): g.arm = (end, r or (.1, .08), only, puff); return g
    def trousers(g, end, *r, seat=.0): g.legs = (end, r or (.14, .1, .085), seat); return g      # r: radius at the hip ... at the end
    def add(g, f, k=.01): g.adds.append((f, k)); return g
    def cut(g, f, k=.006): g.cuts.append((f, k)); return g
    def neck(g, kind='crew', d=0.):
        g.hole = {'crew': .12, 'wide': .175, 'v': .12, 'tank': .16, 'high': .08}[kind] + max(d, 0)
        if kind == 'crew': g.cut(lambda P: ell(P, (0, 2.03, .008), (.122 + d, .1 + d, .128 + d)))
        elif kind == 'wide': g.cut(lambda P: ell(P, (0, 2.02, .02), (.17 + d, .12 + d, .14 + d)))
        elif kind == 'v': g.cut(lambda P: np.minimum(ell(P, (0, 2.03, .0), (.122, .1, .122)), smax(np.abs(P[:, 0]) * .86 - np.clip(P[:, 1] - 1.74 + d, 0, 1) * .42, -P[:, 2], .01)))
        elif kind == 'tank': g.cut(lambda P: np.minimum(ell(P, (0, 2.0, .05), (.118, .17, .16)), ell(P, (0, 2.0, -.08), (.115, .1, .12))))
        elif kind == 'high': g.y1 = 2.075
        return g
    def front(g, K):
        """an open front: (height, half width of the gap) from bottom to top"""
        g.open = K; g.cut(lambda P: np.where(P[:, 2] > -.02, np.abs(P[:, 0]) - np.maximum(.0005, prof(P[:, 1], K, 1)), 9.), .004); return g
    # ---- fields
    def folded(g, P, d, a, t, aL):
        """creases where cloth bunches: elbows, armpits, waist, knees"""
        if not g.f: return d
        y = P[:, 1]; w = noise(P, 5, g.seed) * 1.6; e = 0.
        if g.arm: end = g.arm[0]; E = np.exp(-((t - ARM_L[1]) / .1) ** 2) * (end > .36) + .8 * np.exp(-((t - end + .05) / .06) ** 2) * (end > .5) + .55 * np.exp(-((t - .1) / .07) ** 2); e = e + a * E * ridge(t * 62 + P[:, 2] * 16 * np.sign(P[:, 0] + 1e-9) + w * 2.2) * .0085
        if g.K: body_ = (1 - a); e = e + body_ * (np.exp(-((y - g.hemy - .1) / .09) ** 2) * .9 + np.exp(-((y - 1.4) / .09) ** 2) * .6) * ridge(y * 44 + np.abs(P[:, 0]) * 14 + w * 2.6) * .0075 + body_ * np.exp(-((y - 1.72) / .1) ** 2) * ss(np.abs(P[:, 0]), .1, .22) * ridge(y * 30 - np.abs(P[:, 0]) * 40 + w) * .007
        if g.legs: end = g.legs[0]; e = e + aL * (np.exp(-((y - .66) / .11) ** 2) * (end < .6) + np.exp(-((y - 1.1) / .07) ** 2) * .8 + 1.1 * np.exp(-((y - end - .06) / .075) ** 2) * (end < .4)) * ridge(y * 52 + P[:, 2] * 15 + w * 2.4) * .0095
        return d - e * g.f + .002 * g.f
    def base(g, P):
        n = len(P); d = np.full(n, 9.); y = P[:, 1]; a = np.zeros(n); t = np.zeros(n); aL = np.zeros(n)
        if g.arm or g.K:
            aLf, tL = arm_share(P, 1); aRt, tR = arm_share(P, -1); a = np.where(P[:, 0] > 0, aLf, aRt); t = np.where(P[:, 0] > 0, tL, tR)
        if g.K:
            q = tube_d(P, g.K); q = np.maximum(q, y - 1.97); d = np.minimum(d, q); sh = Clay(.05)
            for s in (1, -1): sh.cone((s * .05, 1.985, -.04), (s * .235, 1.892, -.028), .05 + g.off, .052 + g.off, .05); sh.ball(side(SH + A(-.004, -.018, 0), s), A(.084, .094, .09) + g.off, .06)
            if g.arm: d = smin(d, sh(P), .05)
            else: d = smin(d, np.maximum(sh(P), np.abs(P[:, 0]) - .3), .05)
        if g.arm:
            end, r, only, puff = g.arm; _, rL = arm_t(P, 1); _, rR = arm_t(P, -1); u = np.linspace(0, end, len(r))
            for s, rr, tt in ((1, rL, tL), (-1, rR, tR)):
                if only and only != s: continue
                R = np.interp(tt, u, r) + puff * np.sin(np.clip(tt / end, 0, 1) * pi) ; q = rr - R; q = np.where(P[:, 0] * s > .1, q, 9.); d = smin(d, q, .045)
        if g.legs:
            end, r, seat = g.legs; u = np.linspace(1.1, end, len(r)); R = np.interp(-y, -u, r); q = np.minimum(np.hypot(P[:, 0] - LEGX(y), P[:, 2] - LEGZ(y)), np.hypot(P[:, 0] + LEGX(y), P[:, 2] - LEGZ(y))) - R; mid = np.hypot(P[:, 0], 0); q = np.where(y < 1.2, q, 9.); aL = ss(y, 1.2, 1.1)
            pel = tube_d(P, [(1.05, .2 + seat, .145 + seat, -.01), (1.18, .23 + seat, .162 + seat, -.012), (1.28, .218 + seat * .6, .152 + seat * .6, -.004), (1.4, .2, .143, 0)]); pel = np.maximum(pel, 1.085 - y); d = smin(d, smin(q, pel, .04), .02)
        B = body_field(P) - g.off; hd = P[:, 1] > 2.05
        if not g.legs: B = np.where(y < min(1.12, (g.hemy or 1.12)), 9., B)
        if not g.arm: B = np.where(a > .3, 9., B)
        d = smin(d, np.where(hd, 9., B), g.k); d = g.folded(P, d, a, t, aL)
        for f, k in g.adds: d = smin(d, f(P), k)
        return d, a, t, aL
    def limits(g, P, a, t, aL):
        """how far outside the garment's edges (hem, cuffs, waist) a point is"""
        y = P[:, 1]; L = np.full(len(P), -9.)
        if g.K: L = np.maximum(L, np.where(a > .5, -9., g.hemy - y)); L = np.maximum(L, y - g.y1)
        if g.arm:
            L = np.maximum(L, np.where(a > .3, t - g.arm[0], -9.))
            if g.arm[2]: L = np.maximum(L, np.where((P[:, 0] * g.arm[2] < 0) & (a > .3), t + .02, -9.))
        elif g.K: L = np.maximum(L, np.abs(P[:, 0]) - np.interp(y, [1.55, 1.7, 1.8, 1.93], [.4, .262, .216, .2]))
        if g.legs and not g.K: L = np.maximum(L, y - 1.345)
        if g.legs: L = np.maximum(L, np.where(y < 1.0, g.legs[0] - y, -9.))
        return L
    def __call__(g, P):
        d, a, t, aL = g.base(P); d = smax(d, g.limits(P, a, t, aL), .006)
        for f, k in g.cuts: d = smax(d, -f(P), k)
        return d
    def bounds(g):
        lo, hi = A(-.42, 9, -.3), A(.42, 0, .32)
        if g.K: lo[1] = min(lo[1], g.hemy - .04); hi[1] = 2.08; w = max(k[1] for k in g.K) + .06; lo[0], hi[0] = min(lo[0], -w), max(hi[0], w); dd = max(k[2] for k in g.K) + .1; lo[2], hi[2] = min(lo[2], -dd), max(hi[2], dd)
        if g.arm: e = .42 + g.arm[0] * .72 + max(g.arm[1]) * .7; lo[0], hi[0] = -e, e; lo[1] = min(lo[1], 1.85 - g.arm[0] * .86 - max(g.arm[1]))
        if g.legs: lo[1] = min(lo[1], g.legs[0] - .04); hi[1] = max(hi[1], 1.42)
        return lo, hi
    # ---- finished
    def edge(g, P):
        """distance to the nearest hem or opening (0 on it), for borders and piping"""
        a = np.where(P[:, 0] > 0, arm_share(P, 1)[0], arm_share(P, -1)[0]); t = np.where(P[:, 0] > 0, arm_t(P, 1)[0], arm_t(P, -1)[0]); y1, g.y1 = g.y1, 3.; L = -g.limits(P, a, t, None); g.y1 = y1; return L
    def cap(g, P): return np.maximum(g.base(P)[0] + .0055, -g.limits(P, np.where(P[:, 0] > 0, arm_share(P, 1)[0], arm_share(P, -1)[0]), np.where(P[:, 0] > 0, arm_t(P, 1)[0], arm_t(P, -1)[0]), None) - .0035)
    def cover(g):
        C = []
        if g.K:
            c = {'r': 1, 'v': [round(g.hemy, 3), 2.045 if g.arm else 1.8]}; 
            if g.arm: c['neck'] = round(g.hole, 3)
            if g.open: c['open'] = [[round(k[0], 3), round(math.atan2(max(k[1], .0) + .012, .24) * TORSO_R + .008, 4)] for k in g.open]
            C.append(c)
            if g.hemy < 1.16: C += [{'r': r, 'v': [round(g.hemy, 3), 1.6], **({'gap': [[k[0], round(k[1] + .015, 3)] for k in g.open]} if g.open else {})} for r in (4, 5)]
        if g.arm:
            for r, s in ((2, 1), (3, -1)):
                if not g.arm[2] or g.arm[2] == s: C.append({'r': r, 'v': [-9, round(g.arm[0], 3)]})
        if g.legs: C += [{'r': r, 'v': [round(g.legs[0], 3), 1.6]} for r in (4, 5)]; C.append({'r': 1, 'v': [.9, 1.33]})
        return C
    def sew(g, name, src='main', res=.0125, tris=3600, mat='cloth', paint=(), shade=0., inside=True, W=None, sharp=2, dark=-.55, o=None, keep=None, pat=True):
        """o: sew onto a garment that is there already (a breastplate over a padded shirt). keep(points): leave out what nobody sees. pat: patterns show on it"""
        more, o = o is not None, o or Out(name, g.slot); lo, hi = g.bounds(); VF = mesh(g, res, tris, lo, hi, keep, sharp=sharp); P = list(paint)
        if inside: P.append((g.cap, src, dark, mat))          # looking into a sleeve or up a hem: dark
        o.add(VF, src, shade, mat, W or (lambda V: weights(V, np.zeros(len(V)), g.skirt)), paint=P, field=g, ao=.9, region='robe' if g.skirt else None, pat=pat)
        if more: b = o.info.get('bulk'); o.g = Both(o.g, g); g.bulk(o); o.info['bulk'] = [max(x, y) for x, y in zip(b or [0] * 4, o.info.get('bulk') or [0] * 4)]; return o
        o.info = {'slot': g.slot, 'layer': g.layer, 'covers': g.cover()}; o.g = g; g.bulk(o); return o
    def bulk(g, o):
        """how far the cloth stands off the body: [front, back, sides at the waist, shoulders]. Bags, belts and scarves worn over it move out that much"""
        if not g.K: return
        L = []
        for a, d in (((.13, 1.66, .8), (0, 0, -1)), ((.05, 1.66, -.8), (0, 0, 1)), ((.4, 1.29, 0), (-1, 0, 0)), ((.14, 2.09, -.03), (0, -1, 0))): p, q = hit(only_trunk(g), a, d)[0], hit(TORSO, a, d)[0]; L.append(0. if p is None or q is None else round(min(.11, max(0., float(np.linalg.norm(p - q)))), 3))
        o.info['bulk'] = L
def ell(P, c, r): r = np.asarray(r, float); q = P - np.asarray(c, float); k0 = np.sqrt(((q / r) ** 2).sum(1)); k1 = np.sqrt(((q / (r * r)) ** 2).sum(1)); return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())

# ---------------------------------------------------------------- small things sewn on
def on(o, x, y, back=False, out=0.):
    """a place on the front (or back) of the garment at x, y: point, normal, and a frame with +Y out of the cloth"""
    z = -1 if back else 1; p, n = hit(o.g, (x, y, z * .8), (0, 0, -z)); 
    if p is None: p, n = hit(BODY['field'], (x, y, z * .8), (0, 0, -z))
    return p + n * out, n
def W_at(o, p): return lambda V: np.repeat(weights(np.asarray(p, float)[None], np.zeros(1), o.g.skirt), len(V), 0)
def button(o, x, y, r=.011, src='detail', mat='gloss', back=False):
    p, n = on(o, x, y, back); V, F = lathe([(0, .0055), (r * .8, .005), (r, .001), (r * .9, -.004)], 10); o.add(((V @ frame(n, UP).T) + p, F), src, 0, mat, W_at(o, p), ao=.5, pat=False)
def patch(o, x, y, w, h, src='main', shade=-.06, thick=.006, mat='cloth', back=False, rnd=.012, flap=0., tri=False, turn=0., R=None):
    """a pocket or badge lying on the cloth"""
    pts = [(-w, h), (w, h), (w, -h + rnd), (w - rnd, -h), (-w + rnd, -h), (-w, -h + rnd)] if not tri else [(-w, h), (w, h), (0, -h)]; V, F = pillow(pts, thick, max(.02, min(w, h) * .5)); c, s = math.cos(turn), math.sin(turn); V = np.c_[V[:, 0] * c - V[:, 1] * s, V[:, 0] * s + V[:, 1] * c, V[:, 2]]; z = -1 if back else 1; V[:, 0] *= z; Q = V.copy()
    for i in range(len(V)): q, n = on(o, x + V[i, 0], y + V[i, 1], back); Q[i] = q + n * (V[i, 2] * 1. + .002)
    if z < 0: F = F
    o.add(fix((Q, F)), src, shade, mat, ao=.6)
    if flap: patch(o, x, y + h - flap * .4, w * 1.06, flap, src, shade - .05, thick * 1.3, mat, back)
def fix(VF):
    """turns a closed shape the right way out"""
    V, F = VF; c = V.mean(0); return (V, F[:, ::-1]) if np.einsum('ij,ij->i', V[F[:, 0]] - c, np.cross(V[F[:, 1]] - c, V[F[:, 2]] - c)).sum() < 0 else (V, F)
def cord(o, pts, r, src='trim', mat='cloth', n=6, samples=None, W=None, shade=0., flat=1.): V, F = tube(pts, r, n, samples or len(pts) * 3, flat); o.add((np.asarray(V), np.asarray(F)), src, shade, mat, W, ao=.5, pat=False)
def seam(o, pts, r=.0035, src='trim', back=False, mat='cloth', shade=0., out=.001, n=5, samples=None, flat=1.):
    """a line of stitching, a zip or a braid that follows the cloth through (x, y) points"""
    C = curve([(x, y, 0) for x, y in pts], samples or max(6, len(pts) * 6)); cord(o, [on(o, x, y, back, out)[0] for x, y, _ in C], r, src, mat, n, len(C), shade=shade, flat=flat)
def collar(o, h=.05, spread=.045, gap=.35, src='main', shade=0., r=(.122, .124), y=1.998, z=-.022, drop=.6, tip=.03, thick=.009, mat='cloth', stand=.6, tilt=.32, n=26):
    """a folded collar round the neck. gap: how far open at the front (radians), tip: how much the points hang"""
    G = []
    for i in range(n + 1):
        a = lerp(gap, tau - gap, i / n); f = math.cos(a); d = A(math.sin(a), 0, math.cos(a)); base = A(d[0] * r[0], y - tilt * .1 * (f + .35), z + d[2] * r[1]); e = max(0, 1 - min(i, n - i) / (n * .16)); up = base + A(0, h * stand, 0) + d * .004; ov = up + d * .016 + A(0, .004, 0); dn = base + d * (spread + tip * e * .55) + A(0, h * stand - h * (1 + drop * .3) - tip * e, 0) + A(0, 0, tip * e * .3); G.append([base + A(0, -.02, 0), base, up, ov, lerp(ov, dn, .55) + d * .006, dn])
    V, F = sheet(np.array(G), thick); o.add((V, F), src, shade, mat, lambda V: weights(V, np.zeros(len(V)) + .0), ao=.7)
def band(o, y0, y1, out=.012, src='trim', mat='leather', shade=0., th=.006, n=40, field=None, W=None, skirt=None, K=None):
    """a belt or a waistband following what is under it"""
    f = field or o.g; G = []
    for i in range(n):
        a = tau * i / n; d = A(math.sin(a), 0, math.cos(a)); L = []
        for y in (y0, y1): p, m = hit(f, A(0, y, 0) + d * .6, -d); L.append(p + d * out)
        G.append(L)
    P = [(a, b) for a, b in G]; V, F = [], []
    for i, (a, b) in enumerate(P): d = norm(A(a[0], 0, a[2])); V += [a, lerp(a, b, .12) + d * th, lerp(a, b, .88) + d * th, b, b - d * .02, a - d * .02]
    for i in range(n):
        j = (i + 1) % n
        for k in range(6): p, q, r, s = i * 6 + k, j * 6 + k, j * 6 + (k + 1) % 6, i * 6 + (k + 1) % 6; F += [(p, q, r), (p, r, s)]
    o.add(fix((np.array(V), np.array(F))), src, shade, mat, W, ao=.7, pat=False)
PIECES = {}
def piece(f): PIECES[f.__name__] = f; return f
