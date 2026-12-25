"""
CRAWLER WORLD: small helpers for hats, beards, glasses, bags and everything hung on a hero (guide: docs/HEROES.md).
    o = Thing('hat_cap', 'hat', hat=CAPLINE)      a new file for a slot
    lump(o, clay, 'main')                          soft shapes made of one skin
    turn(o, [(radius, height) ...], at, 'trim')    something round, turned on a wheel
    ribbon(o, path, .02)                           a strap that lies on the body
"""
from tailor import *; import body as _B
HEAD_F = _B.HEAD
def rot(x=0, y=0, z=0): return ry(D(y)) @ rx(D(x)) @ rz(D(z))
def Thing(name, slot, layer=8, push=None, **info): o = Out(name, slot); o.info = {'slot': slot, 'layer': layer, **({'push': push} if push else {}), **info}; o.g = BODY_G; return o
class _G:
    skirt = 0.
    def __call__(g, P): return _B.WHOLE(P)
BODY_G = _G()
def lump(o, f, src='main', tris=600, res=.009, mat='cloth', shade=0., W=None, paint=(), pat=True, lo=None, hi=None, ao=.75, sharp=1, region=None, **k):
    VF = mesh(f, res, tris, lo, hi, sharp=sharp); o.add(VF, src, shade, mat, W or o.info.get('bone', 'hat'), field=f, paint=paint, pat=pat, ao=ao, region=region, **k); return VF
def raw(o, VF, src='main', shade=0., mat='cloth', W=None, pat=False, ao=.6, **k): o.add(fix(VF), src, shade, mat, W or o.info.get('bone', 'hat'), pat=pat, ao=ao, **k); return o
def turn(o, prof_, at=(0, 0, 0), src='main', n=24, R=None, mat='cloth', shade=0., W=None, sq=(1, 1), pat=False, **k): V, F = lathe(prof_, n); V = V * A(sq[0], 1, sq[1]); V = V @ (np.eye(3) if R is None else R).T + A(*at); return raw(o, (V, F), src, shade, mat, W, pat, **k)
def rod(o, pts, r, src='main', mat='metal', n=7, samples=None, W=None, shade=0., flat=1., pat=False): V, F = tube([A(*p) for p in pts], r, n, samples or max(2, (len(pts) - 1) * 4), flat); o.add((np.asarray(V), np.asarray(F)), src, shade, mat, W or o.info.get('bone', 'hat'), ao=.5, pat=pat)
def ring_pts(c, r, n=24, R=None, a0=0., a1=tau): M = np.eye(3) if R is None else R; return [A(*c) + M @ A(math.cos(a0 + (a1 - a0) * i / n) * r[0], math.sin(a0 + (a1 - a0) * i / n) * r[1], 0) for i in range(n + 1)]
def hoop(o, c, r, th, src='main', mat='metal', R=None, n=6, k=24, W=None, shade=0., flat=1.):
    C = ring_pts(c, r, k, R)[:-1]; M = np.eye(3) if R is None else R; ax = M @ A(0, 0, 1); V, F = [], []
    for p in C:
        d = norm(p - A(*c))
        for j in range(n): t = tau * j / n; V.append(p + d * math.cos(t) * th + ax * math.sin(t) * th * flat)
    m = len(C)
    for i in range(m):
        for j in range(n): a, b, c_, e = i * n + j, ((i + 1) % m) * n + j, ((i + 1) % m) * n + (j + 1) % n, i * n + (j + 1) % n; F += [(a, b, c_), (a, c_, e)]
    return raw(o, (np.array(V), np.array(F)), src, shade, mat, W)
def plate(pts, th, bevel=.35):
    """a hard flat shape, thickness along z"""
    P = np.asarray(pts, float); c = P.mean(0); n = len(P); b = min(th * bevel, .004); e = P - c; I = c + e * (1 - b / np.maximum(np.linalg.norm(e, axis=1), 1e-6))[:, None]; z = lambda Q, h: np.c_[Q, np.full(len(Q), h)]; V = np.concatenate([z(I, th * .5), z(P, th * .5 - b), z(P, b - th * .5), z(I, -th * .5), z(c[None], th * .5), z(c[None], -th * .5)]); F = []
    for i in range(n):
        j = (i + 1) % n
        for k in range(3): F += [(k * n + i, (k + 1) * n + i, (k + 1) * n + j), (k * n + i, (k + 1) * n + j, k * n + j)]
        F += [(4 * n, i, j), (4 * n + 1, 3 * n + j, 3 * n + i)]
    return V, np.array(F)
def slab(o, pts, th, at, R=None, src='main', mat='cloth', shade=0., W=None, puff=0., **k):
    """a flat shape: hard, or a cushion when puff (the size of its bumps) is given"""
    V, F = pillow(pts, th, puff) if puff > .015 else plate(pts, th); return raw(o, (V @ (np.eye(3) if R is None else R).T + A(*at), F), src, shade, mat, W, **k)
def ribbon(o, path, w, src='trim', mat='leather', out=.008, th=.006, W=None, shade=0., closed=False):
    """path: [(point, normal)]"""
    n = len(path); G = []
    for i, (p, m) in enumerate(path): a = path[(i - 1) % n if closed else max(0, i - 1)][0]; b = path[(i + 1) % n if closed else min(n - 1, i + 1)][0]; d = norm(np.cross(m, norm(b - a))); G.append([p - d * w + m * out, p + m * (out + .002), p + d * w + m * out])
    if closed: G.append(G[0])
    o.add(sheet(np.array(G), th), src, shade, mat, W or (lambda V: weights(V, np.zeros(len(V)))), ao=.6, pat=False)
def over(C, dirs, f=None): f = f or TORSO; L = [hit(f, A(*C) + A(*d) * .7, -A(*d), 1.2) for d in dirs]; return [(p, n) for p, n in L if p is not None]
def strap_path(s, x=.15, a0=-58, a1=222, n=20): return over((s * x, 1.70, -.01), [norm(A(s * .06 * math.sin(D(a)), math.sin(D(a)), math.cos(D(a)))) for a in np.linspace(a0, a1, n)])
def straps(o, src='trim', w=.021, mat='cloth', x=.15): [ribbon(o, strap_path(s, x), w, src, mat, .006) for s in (1, -1)]
def sash(o, src='trim', w=.02, mat='leather', s=1, y=1.62, lean=.55, out=.008, n=34):
    """one strap from a shoulder to the other hip, right round"""
    P = []
    for i in range(n):
        a = tau * i / n; d = A(math.cos(a), math.sin(a) * 1., 0); ax = norm(A(s * lean, 1, 0)); u = math.sin(a) * .34; x = math.cos(a); base = A(s * u * .62 / .8, 1.62 + u, 0); q = hit(TORSO, base + A(0, 0, .6 * (1 if x > 0 else -1)), A(0, 0, -1 if x > 0 else 1), 1.2) if abs(x) > .25 else hit(TORSO, base + norm(A(s * math.sin(a) * .7, math.sin(a), x * .8)) * .5, -norm(A(s * math.sin(a) * .7, math.sin(a), x * .8)), 1.)
        if q[0] is not None: P.append(q)
    ribbon(o, P, w, src, mat, out, closed=True)
def belt(o, y=1.27, h=.04, src='main', mat='leather', out=.02, th=.009, tilt=0., buckle='detail', n=36):
    P = [hit(TORSO, A(0, y + tilt * math.sin(tau * i / n), 0) + A(math.sin(tau * i / n), 0, math.cos(tau * i / n)) * .7, -A(math.sin(tau * i / n), 0, math.cos(tau * i / n)), 1.) for i in range(n)]; P = [(p, norm(A(m[0], 0, m[2]))) for p, m in P]; ribbon(o, P, h * .5, src, mat, out, th, W='belt', closed=True)
    if buckle: p = P[0][0] + A(0, 0, out + th); slab(o, [(-.034, .03), (.034, .03), (.034, -.03), (-.034, -.03)], .009, p, None, buckle, 'metal', W='belt', puff=.006); slab(o, [(-.02, .017), (.02, .017), (.02, -.017), (-.02, -.017)], .006, p + A(0, 0, .006), None, src, mat, W='belt', shade=-.2, puff=.004)
    return P
def ell(P, c, r): r = np.asarray(r, float); q = P - np.asarray(c, float); k0 = np.sqrt(((q / r) ** 2).sum(1)); k1 = np.sqrt(((q / (r * r)) ** 2).sum(1)); return np.where(k1 > 1e-9, k0 * (k0 - 1) / np.maximum(k1, 1e-9), -r.min())
class F:
    """a plain formula with a box round it, for lump()"""
    def __init__(s, f, lo, hi): s.f, s.b = f, (A(*lo), A(*hi))
    def __call__(s, P): return s.f(P)
    def bounds(s): return s.b
