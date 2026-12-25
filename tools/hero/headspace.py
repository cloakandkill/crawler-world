"""
CRAWLER WORLD: hair space. Hairstyles are shaped round an egg-shaped skull of about .6 round (0, 2, 0) and then laid on
the hero's own skull. place(points) does the laying; below the chin lengths are drawn out, so long hair is really long.
"""
from clay import *
import body as _body
HM, SM = HC.copy(), HS.copy()                               # the hero's own skull (model units)
HC = A(0, 2., 0); HS = A(.64, .6, .6); K = SM / HS          # the egg the styles are written for, and how much smaller the hero is
def place(P):
    P = np.asarray(P, float); y = P[:, 1]; u = np.maximum(0, 1.5 - y); return np.stack([HM[0] + P[:, 0] * K[0] * (1 + .5 * ss(1.55 - y, 0, .5)), HM[1] + (y - 2) * K[1] - (.92 - K[1]) * u * u / (u + .16), HM[2] + P[:, 2] * K[2]], 1)
def body_field(P): return _body.WHOLE(place(P)) / .34
def smooth01(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def head(th, ph, off=0.):
    th, ph = np.asarray(th, float), np.asarray(ph, float); d = np.stack(np.broadcast_arrays(np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)), -1); return HC + d * (HS + np.asarray(off, float)[..., None])
def head_n(th, ph): d = (head(th, ph) - HC) / HS ** 2; return d / np.linalg.norm(d, axis=-1, keepdims=True)
def polar(P):
    q = (P - HC) / HS; r = np.sqrt((q * q).sum(1)); th = np.arccos(np.clip(q[:, 1] / np.maximum(r, 1e-9), -1, 1)); ph = np.arctan2(q[:, 2], q[:, 0]); k1 = np.sqrt(((q / HS) ** 2).sum(1)); return r * (r - 1) / np.maximum(k1, 1e-9), th, ph
def slope(P, N):
    """normals after laying on the head"""
    e = 1e-3; V = place(P); T1 = np.cross(N, np.where(np.abs(N[:, 1:2]) < .8, [[0, 1., 0]], [[1., 0, 0]])); T1 /= np.linalg.norm(T1, axis=1)[:, None]; T2 = np.cross(N, T1); M_ = np.cross(place(P + T1 * e) - V, place(P + T2 * e) - V); return M_ / np.maximum(1e-12, np.linalg.norm(M_, axis=1))[:, None]
