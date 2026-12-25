"""
CRAWLER WORLD: the hero's measurements, bones and skin weights (guide: docs/HEROES.md)

Space: y up, the hero faces +z, feet at y = 0, about 2.58 tall. s = +1 is the hero's left side (+x).
Everything the hero wears is built round this one body. Other body types are made in the game by
stretching this body and everything on it the same way (js/customize/shape.js), so nothing has to be fitted twice.
"""
import math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'models', 'kit'))
from sculpt import (A, norm, lerp, vec, rx, ry, rz, frame, smin, f_ball, f_cone, f_box, f_cyl, f_ring, curve, grad, polygonise, orient, tube, lathe, pillow, sheet, grid_sphere, star2, spike, tidy_pairs, ranked, UP, FWD, RIGHT)
import fast_simplification
pi, tau, D = math.pi, 2 * math.pi, math.radians
def split_edges(V, F, mark):
    """splits every marked edge at its middle and keeps the mesh closed. mark(edges Nx2) -> which ones"""
    E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); ue, inv = np.unique(E, axis=0, return_inverse=True); mk = mark(ue); idx = np.full(len(ue), -1); idx[mk] = len(V) + np.arange(mk.sum())
    m = idx[inv.reshape(-1)].reshape(3, -1).T; out = []
    for t, q in zip(F.tolist(), m.tolist()):
        (a, b, c), (x, y, z) = t, q; k = sum(i >= 0 for i in q)
        if k == 0: out.append((a, b, c))
        elif k == 3: out += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]
        elif k == 1:
            while x < 0: a, b, c, x, y, z = b, c, a, y, z, x
            out += [(a, x, c), (x, b, c)]
        else:
            while z >= 0: a, b, c, x, y, z = b, c, a, y, z, x
            out += [(x, b, y), (a, x, y), (a, y, c)]
    return np.concatenate([V, V[ue[mk]].mean(1)]), np.array(out)

HC = A(0, 2.345, -.02)            # the middle of the skull
HS = A(.19, .223, .223)            # half its width, height and depth (bare head)
SH = A(.318, 1.868, -.012)         # shoulder joint (left)
EL = A(.556, 1.552, -.03)          # elbow
WR = A(.742, 1.262, .025)           # wrist
KN = A(.81, 1.135, .055)          # knuckles
HIP = A(.125, 1.19, 0.)            # hip joint
KNEE = A(.165, .655, .012)
ANK = A(.182, .125, -.035)
BONES = [('root', (0, 0, 0), None), ('move', (0, 0, 0), 'root'), ('hips', (0, 1.2, 0), 'move'), ('spine', (0, 1.4, -.01), 'hips'), ('chest', (0, 1.62, -.02), 'spine'), ('neck', (0, 1.98, -.03), 'chest'), ('head', (0, 2.12, -.01), 'neck')]
for s, k in ((1, '.L'), (-1, '.R')):
    m = A(s, 1, 1)
    BONES += [('clav' + k, tuple(A(.07, 1.93, .0) * m), 'chest'), ('arm' + k, tuple(SH * m), 'clav' + k), ('fore' + k, tuple(EL * m), 'arm' + k), ('hand' + k, tuple(WR * m), 'fore' + k), ('fingers' + k, tuple(KN * m), 'hand' + k), ('tips' + k, tuple(A(.846, 1.062, .064) * m), 'fingers' + k), ('thumb' + k, tuple(A(.748, 1.2, .088) * m), 'hand' + k), ('grip' + k, tuple(A(.783, 1.108, .07) * m), 'hand' + k),
              ('leg' + k, tuple(HIP * m), 'hips'), ('shin' + k, tuple(KNEE * m), 'leg' + k), ('foot' + k, tuple(ANK * m), 'shin' + k), ('toe' + k, tuple(A(.196, .045, .115) * m), 'foot' + k)]
BONES += [('back', (0, 1.72, -.2), 'chest'), ('cape', (0, 1.88, -.17), 'chest'), ('cape2', (0, 1.45, -.24), 'cape'), ('cape3', (0, 1.0, -.27), 'cape2'),                                    # what hangs behind
          ('tail', (0, 2.3, -.2), 'head'), ('tail2', (0, 2.02, -.24), 'tail'), ('lock.L', (.19, 2.3, 0), 'head'), ('lock.R', (-.19, 2.3, 0), 'head'), ('topk', (0, 2.52, -.02), 'head'),              # hair that swings
          ('hat', tuple(HC), 'head'), ('belt', (0, 1.27, 0), 'hips'), ('rump', (0, 1.26, -.15), 'hips'), ('rump2', (0, 1.05, -.42), 'rump')]                                                          # places to hang things; rump = a tail for species that have one
BI = {b[0]: i for i, b in enumerate(BONES)}; NAMES = [b[0] for b in BONES]; BPOS = {b: np.array(p, float) for b, p, _ in BONES}

def ss(x, a=0., b=1.):
    x = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def smax(a, b, k): return -smin(-a, -b, k)
def side(p, s): p = np.array(p, float); p[..., 0] *= s; return p

# ---------------------------------------------------------------- which limb a point belongs to
CORE = [(1.02, .19, .13), (1.2, .22, .15), (1.42, .19, .14), (1.7, .25, .17), (1.84, .24, .13), (1.96, .12, .09), (2.02, .08, .08)]       # (height, half width, half depth) of the torso without arms
def seg(P, a, b):
    ab = b - a; L = np.linalg.norm(ab); t = (P - a) @ ab / (L * L); q = P - (a + np.clip(t, 0, 1)[:, None] * ab); return np.linalg.norm(q, axis=1), t * L
def arm_t(P, s):
    """how far down the arm a point is (0 shoulder .. about 1 fingertips), and how far from its axis"""
    a, b, c, d = (side(x, s) for x in (SH, EL, WR, A(.878, 1.0, .07))); D_ = [seg(P, a, b), seg(P, b, c), seg(P, c, d)]; L = np.cumsum([0, np.linalg.norm(b - a), np.linalg.norm(c - b), np.linalg.norm(d - c)]); dd = np.stack([x[0] for x in D_]); i = np.argmin(dd, 0)
    lens = np.diff(L); t = np.stack([L[k] + (np.clip(D_[k][1], 0 if k else -9, lens[k] if k < 2 else 9)) for k in range(3)]); return np.take_along_axis(t, i[None], 0)[0], np.take_along_axis(dd, i[None], 0)[0]
ARM_L = [0, float(np.linalg.norm(EL - SH)), float(np.linalg.norm(EL - SH) + np.linalg.norm(WR - EL))]
def core_d(P):
    w = np.interp(P[:, 1], [c[0] for c in CORE], [c[1] for c in CORE]); d = np.interp(P[:, 1], [c[0] for c in CORE], [c[2] for c in CORE]); return (np.sqrt((P[:, 0] / w) ** 2 + (P[:, 2] / d) ** 2) - 1) * np.minimum(w, d)
def arm_share(P, s):
    """0 = torso, 1 = arm"""
    t, r = arm_t(P, s); q = core_d(P) - (r - .075); return ss(q, -.02, .1) * ss(P[:, 1], 2.08, 1.98) * ss(P[:, 0] * s, .14, .27), t
def put(W, b, w): W[:, BI[b]] += w
def weights(P, head=None, skirt=0., hang=None):
    """bone weights for any points on or near the body. skirt: how much a hem below the hips stays with the hips instead of following a leg"""
    n = len(P); W = np.zeros((n, len(BONES))); y = P[:, 1]; left = np.ones(n)
    if head is None: head = ss(y, 2.03, 2.11)
    put(W, 'head', head); left = left - head
    for s, k in ((1, '.L'), (-1, '.R')):
        a, t = arm_share(P, s); a = a * left * (P[:, 0] * s > 0); f = ss(t, ARM_L[1] - .055, ARM_L[1] + .055); h = ss(t, ARM_L[2] - .035, ARM_L[2] + .03)
        put(W, 'arm' + k, a * (1 - f)); put(W, 'fore' + k, a * f * (1 - h)); put(W, 'hand' + k, a * f * h); left = left - a
    nk = left * ss(y, 1.93, 2.05) * ss(np.abs(P[:, 0]), .16, .08); put(W, 'neck', nk); left = left - nk
    for s, k in ((1, '.L'), (-1, '.R')): c = left * ss(P[:, 0] * s, .1, .3) * ss(y, 1.68, 1.86) * .75; put(W, 'clav' + k, c); left = left - c
    lg = ss(y, 1.27, 1.08); mid = ss(P[:, 0], -.045, .045)
    if skirt: lg = lg * (1 - skirt * ss(y, .3, 1.1)); mid = ss(P[:, 0], -.22, .22)
    for s, k in ((1, '.L'), (-1, '.R')):
        a = left * lg * (mid if s > 0 else 1 - mid); f = ss(y, .655 + .07, .655 - .06); h = ss(y, .17, .1)
        if skirt: h = h * 0
        put(W, 'leg' + k, a * (1 - f)); put(W, 'shin' + k, a * f * (1 - h)); put(W, 'foot' + k, a * f * h)
    left = left * (1 - lg); ch = ss(y, 1.5, 1.68); sp = ss(y, 1.27, 1.45); put(W, 'chest', left * ch); put(W, 'spine', left * (1 - ch) * sp); put(W, 'hips', left * (1 - ch) * (1 - sp)); return W
def top4(W):
    J = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, J, 1); w[w < .015] = 0; w /= np.maximum(1e-9, w.sum(1))[:, None]; J[w == 0] = 0; return J, w
def rigid(n, *bw):
    """fixed to bones: rigid(n, ('head', 1)) or with weights per point"""
    W = np.zeros((n, len(BONES)))
    for b, w in bw: W[:, BI[b]] += w
    return W

# ---------------------------------------------------------------- flat coordinates: the skin and cloth unrolled
#   region 0 head, 1 torso, 2/3 left/right arm, 4/5 left/right leg.  u runs round the limb, v along it, both in model units
R_HEAD, R_TORSO, R_ARML, R_ARMR, R_LEGL, R_LEGR = range(6); HEAD_R, TORSO_R, ARM_R, LEG_R = .21, .25, .075, .1
def flat(P, region):
    if region == 0: return np.arctan2(P[:, 0], P[:, 2] + .02) * HEAD_R, P[:, 1]
    if region == 1: return np.arctan2(P[:, 0], P[:, 2] * 1.35) * TORSO_R, P[:, 1]
    if region in (2, 3):
        s = 1 if region == 2 else -1; t, _ = arm_t(P, s); ax = np.where(P[:, 1:2] > EL[1], (EL - SH)[None], (WR - EL)[None]); ax = ax / np.linalg.norm(ax, axis=1)[:, None]; ax = ax * A(s, 1, 1); o = np.where(P[:, 1:2] > EL[1], side(SH, s)[None], side(EL, s)[None]); q = P - o; q = q - ax * (q * ax).sum(1)[:, None]
        out = norm(A(s * .8, .6, 0)); return np.arctan2(q[:, 2] , q @ out) * ARM_R * s, t                 # u = 0 on the outside of the arm, front is + on the left arm
    s = 1 if region == 4 else -1; c = np.interp(P[:, 1], [.125, .655, 1.19], [.182, .165, .125]) * s; return np.arctan2((P[:, 0] - c) * s, P[:, 2]) * LEG_R, P[:, 1]
PERIOD = [tau * HEAD_R, tau * TORSO_R, tau * ARM_R, tau * ARM_R, tau * LEG_R, tau * LEG_R]
def regions(P, F, head=True, legs=True):
    """a region for every triangle, then points shared by two regions (or lying across the seam) are doubled -> P index, F, region, u, v"""
    aL, aR = arm_share(P, 1)[0], arm_share(P, -1)[0]; r = np.full(len(P), R_TORSO); low = (P[:, 1] < 1.17) & legs; r[low] = np.where(P[low, 0] > 0, R_LEGL, R_LEGR); r[(aL > .5) & (P[:, 0] > 0)] = R_ARML; r[(aR > .5) & (P[:, 0] < 0)] = R_ARMR
    if head: r[P[:, 1] > 2.05] = R_HEAD
    c = r[F]; fr = np.where(c[:, 0] == c[:, 1], c[:, 0], np.where(c[:, 1] == c[:, 2], c[:, 1], c[:, 0])); return unroll(P, F, fr)
def unroll(P, F, fr):
    fr = np.broadcast_to(np.asarray(fr), (len(F),)).copy(); U = np.zeros((len(F), 3)); V = np.zeros((len(F), 3))
    for g in np.unique(fr):
        m = fr == g; u, v = flat(P[F[m]].reshape(-1, 3), g); u = u.reshape(-1, 3); T = PERIOD[g]; u[:, 1:] -= np.round((u[:, 1:] - u[:, :1]) / T) * T; mid = u.mean(1); u -= (np.round(mid / T) * T)[:, None]; U[m], V[m] = u, v.reshape(-1, 3)
    key = np.stack([F.reshape(-1), np.repeat(fr, 3), np.round(U.reshape(-1) * 2000).astype(int)], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
    return F.reshape(-1)[first], inv.reshape(-1, 3), np.repeat(fr, 3)[first], U.reshape(-1)[first], V.reshape(-1)[first]
