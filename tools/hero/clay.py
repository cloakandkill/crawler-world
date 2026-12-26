"""
CRAWLER WORLD: the clay the hero and the wardrobe are made of (guide: docs/HEROES.md, "Add a new shape")

    f = Clay(); f.ball(...); f.cone(...)          soft shapes that melt together (negative inside)
    part = mesh(f, res, tris)                      one seamless skin
    out.add(part, 'main', ...)                     with a colour slot, bones, and painted borders
"""
from rig import *
MATS = dict(skin=0, fur=1, scales=2, feather=3, stone=4, wood=5, metal=6, gloss=7, pixel=8, cloth=9, leaf=10, bone=11, hair=12, stubble=13, curl=14, human=15, leather=16, knit=17, denim=18, glow=19, glass=20, foil=21, rubber=22, straw=23)

class Clay:
    def __init__(g, k=.03): g.S, g.k = [], k
    def _a(g, f, k=None, cut=False, src=None): g.S.append((f[0], np.asarray(f[1], float), np.asarray(f[2], float), g.k if k is None else k, cut, src)); return g
    def ball(g, c, r, k=None, R=None, **o): return g._a(f_ball(c, r, R), k, **o)
    def cone(g, a, b, ra, rb=None, k=None, **o): return g._a(f_cone(a, b, ra, ra if rb is None else rb), k, **o)
    def box(g, c, half, rnd=.02, k=None, R=None, taper=0., **o): return g._a(f_box(c, half, rnd, R, taper), k, **o)
    def cyl(g, a, b, ra, rb=None, k=None, rnd=.012, **o): return g._a(f_cyl(a, b, ra, ra if rb is None else rb, rnd), k, **o)
    def ring(g, c, ax, R_, r, k=None, sq=1., **o): return g._a(f_ring(c, ax, R_, r, sq), k, **o)
    def limb(g, pts, rad, k=None, n=None, **o):
        n = n or len(pts) * 3; C = curve(pts, n); r = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(rad)), rad) if not np.isscalar(rad) else np.full(n, rad)
        for i in range(n - 1): g.cone(C[i], C[i + 1], r[i], r[i + 1], k if i == 0 else min(.02, g.k if k is None else k), **o)
        return g
    def fn(g, f, lo, hi, k=None, **o): return g._a((f, lo, hi), k, **o)
    def both(g, f): f(1); f(-1); return g
    def __call__(g, P):
        d = np.full(len(P), 9.)
        for f, lo, hi, k, cut, _ in g.S:
            pad = max(.2, k * 2.5); ii = np.nonzero(((P > lo - pad) & (P < hi + pad)).all(1))[0] if len(P) > 300 else np.arange(len(P))
            if not len(ii): continue
            di = f(P[ii]); a = d[ii]; d[ii] = -smin(-a, di, k) if cut else smin(a, di, k)
        return d
    def bounds(g): S = [s for s in g.S if not s[4]]; return np.min([s[1] for s in S], 0) - .06, np.max([s[2] for s in S], 0) + .06

def tidy(V, F):
    used = np.zeros(len(V), bool); used[F] = True; re_ = np.cumsum(used) - 1; return V[used], re_[F]
def crumbs(V, F, least=2e-6):
    """leaves out loose crumbs and hollow bubbles nobody can see"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, w = np.unique(np.round(V, 6), axis=0, return_inverse=True); w = w.ravel(); n = w.max() + 1; e = np.concatenate([w[F[:, [0, 1]]], w[F[:, [1, 2]]]]); k, lab = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(n, n)), directed=False); of = lab[w[F[:, 0]]]
    a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; o = V.mean(0); vol = np.bincount(of, np.einsum('ij,ij->i', a - o, np.cross(b - o, c - o)) / 6, k); return tidy(V, F[(vol > least)[of]])
def mesh(field, res=.014, tris=1500, lo=None, hi=None, keep=None, sharp=2, agg=4, clean=True):
    """field -> (V, F). keep(points) -> only triangles whose middle is kept (for cutting a body into parts)"""
    if lo is None: lo, hi = field.bounds()
    lo, hi = np.asarray(lo, float), np.asarray(hi, float); V, F = polygonise(field, lo, hi, res)
    if keep is not None: F = F[keep(V[F].mean(1))]; V, F = tidy(V, F)
    if len(F) > tris: V, F = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_reduction=1 - tris / len(F), agg=agg); V = V.astype(float)
    m = res * .8
    for _ in range(sharp): V = V - grad(field, V, res * .25) * np.clip(field(V), -m, m)[:, None]
    V = untangle(V, F, field, m); F = orient(V, F, field); return crumbs(V, F) if clean else (V, F)
def untangle(V, F, field, m, rounds=10):
    """pulls points out of little folds (they would show as black splinters)"""
    n = len(V); s = None
    for i in range(rounds):
        fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); l = np.linalg.norm(fn, axis=1); fn /= np.maximum(l, 1e-12)[:, None]; q = (fn * grad(field, V[F].mean(1), .004)).sum(1)
        if s is None: s = np.sign(np.median(q)) or 1
        bad = q * s < .45
        if not bad.any(): break
        hot = np.zeros(n, bool); hot[F[bad].ravel()] = True; S_ = np.zeros((n, 3)); c = np.zeros(n)
        for a, b in ((0, 1), (1, 2), (2, 0)): np.add.at(S_, F[:, a], V[F[:, b]]); np.add.at(c, F[:, a], 1); np.add.at(S_, F[:, b], V[F[:, a]]); np.add.at(c, F[:, b], 1)
        T = S_ / np.maximum(c, 1)[:, None]; W = V.copy(); W[hot] = V[hot] * .35 + T[hot] * .65; W[hot] -= grad(field, W[hot], .004) * np.clip(field(W[hot]), -m, m)[:, None] * .6; V = W
    return V
def smooth_n(V, F):
    _, w = np.unique(np.round(V, 5), axis=0, return_inverse=True); w = w.ravel(); fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros((w.max() + 1, 3))
    for k in range(3): np.add.at(N, w[F[:, k]], fn)
    N = N[w]; return N / np.maximum(1e-12, np.linalg.norm(N, axis=1))[:, None]

# ---------------------------------------------------------------- the body everything is fitted to (filled in by body.py)
BODY = dict(field=None)
def body_field(P): return BODY['field'](P)
AO = ((.012, .16), (.03, .24), (.07, .26), (.15, .2), (.28, .14))
def light(V, N, field, k=1.):
    o = np.zeros(len(V))
    for h, w in AO: o += w * np.clip(1 - np.maximum(0, field(V + N * h)) / h, 0, 1)
    return np.clip(1 - 1.15 * k * o, 0, 1)

class Out:
    """collects the pieces of one file. slots: [source, shade, feel]; source = skin | hair | main | trim | detail | '#hex' | 'a>b:0.4'"""
    def __init__(o, name, slot=''): o.name, o.slotname, o.slots, o.ix, o.parts, o.info = name, slot, [], {}, [], {}
    def slot(o, src, shade=0., mat='cloth'):
        key = (src, round(shade, 3), mat)
        if key not in o.ix: o.ix[key] = len(o.slots); o.slots.append([src, round(shade, 3), MATS[mat]])
        return o.ix[key]
    def add(o, VF, src='main', shade=0., mat='cloth', W=None, N=None, paint=(), region=None, field=None, ao=1., ao_min=.12, pat=True, two=False, uv=None, shades=None):
        """W: weights (points x bones), a bone's name, or None = like the body. paint: (fn(P) -> minus inside, source, shade, feel) crisp markings.
        region: flat region number, None = work it out. pat: the player's fabric pattern may show on it. two: also seen from behind"""
        V, F = np.asarray(VF[0], float), np.asarray(VF[1]); a = o.slot(src, shade, mat); n = len(V); Al = np.full(n, a); B, E = Al.copy(), np.full(n, 1.)
        if shades is not None: Al = np.array([o.slot(src, float(x), mat) for x in shades(V)]); B = Al.copy()
        if paint:
            for lim in (.05, .022):          # more points where a border runs, so that it stays crisp
                d = np.min([np.abs(p[0](V)) for p in paint], 0); L = lambda E_: np.linalg.norm(V[E_[:, 0]] - V[E_[:, 1]], axis=1); V2, F = split_edges(V, F, lambda E_: (L(E_) > lim) & (np.minimum(d[E_[:, 0]], d[E_[:, 1]]) < L(E_) * .8)); old = len(V); V = V2
                if field is not None and len(V) > old: q = V[old:]; V[old:] = q - grad(field, q, .003) * np.clip(field(q), -.012, .012)[:, None]
            n = len(V); Al = np.full(n, a); B, E = Al.copy(), np.full(n, 1.); N = N if callable(N) else None
            for p in paint:
                s = o.slot(p[1], p[2] if len(p) > 2 else 0., p[3] if len(p) > 3 else mat); d = p[0](V); near = np.abs(d) < E; B = np.where(near, np.where(d < 0, Al, s), B); Al = np.where(d < 0, s, Al); E = np.minimum(E, np.abs(d))
        if callable(N): N = N(V)
        if N is None: N = grad(field, V, .004) if field is not None else smooth_n(V, F)
        lit = lambda P: np.minimum(field(P), body_field(P)) if field is not None else body_field(P)
        O = ao_min + (1 - ao_min) * light(V, N, lit, ao) if ao else np.ones(n)
        if isinstance(W, str): W = rigid(n, (W, 1.))
        elif callable(W): W = W(V)
        elif W is None: W = weights(V)
        elif len(W) != n: raise ValueError('give W as a function when the piece is painted')
        o.parts.append(dict(cap=field.cap(V) < .0015 if hasattr(field, 'cap') and paint else np.zeros(len(V), bool), V=V, F=F, N=N, A=Al, B=B, E=E, O=O, W=W, region=region, pat=pat, two=two, uv=uv)); return o
    def build(o):
        L = []
        for p in o.parts:
            V, F, N, Al, B, E = p['V'], p['F'], p['N'], p['A'], p['B'], p['E']; ix0 = np.arange(len(V))
            if (E < .9).any() or (Al[F] != Al[F[:, :1]]).any():
                Vx, F, _, Al, B, E = tidy_pairs(np.c_[ix0, ix0, ix0].astype(float), F, N, Al, B, E); ix0 = Vx[:, 0].astype(int); Al, B, E = ranked(Al, B, E)
            else: E = np.full(len(V), .16)
            V = V[ix0]
            if p['region'] is None: ix, F, rg, u, v = regions(V, F, True)
            elif p['region'] == 'robe': ix, F, rg, u, v = regions(V, F, False, legs=False)
            else: ix, F, rg, u, v = unroll(V, F, p['region'])
            if p['two']: k = len(ix); F = np.concatenate([F, F[:, ::-1] + k]); ix = np.r_[ix, ix]; rg = np.r_[rg, rg]; u = np.r_[u, u]; v = np.r_[v, v]; sg = np.r_[np.ones(k), -np.ones(k)]
            else: sg = np.ones(len(ix))
            j = ix0[ix]; L.append(dict(V=V[ix], N=N[j] * sg[:, None], A=Al[ix], B=B[ix], E=E[ix], O=p['O'][j], W=p['W'][j], F=F, R=rg + (0 if p['pat'] else 8) + 16 * p['cap'][j], u=u, v=v))
        off = np.cumsum([0] + [len(x['V']) for x in L]); R = {k: np.concatenate([x[k] for x in L]) for k in ('V', 'N', 'A', 'B', 'E', 'O', 'W', 'R', 'u', 'v')}; R['F'] = np.concatenate([x['F'] + f for x, f in zip(L, off)]); return R
