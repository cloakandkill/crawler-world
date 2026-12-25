"""
CRAWLER WORLD: the .cwm file (one hero piece). Small, quick to read (js/customize/piece.js), no other tools needed.
Text header, then plain number columns, everything gzipped:
  'CWM1' | header length | header JSON | pos (3 x int16, steps of 1/8192, each column as differences) | normal (3 x int8) | surf (A, B, edge, light, region) | uv (2 x int16, steps of 1/4096) | bones (4) | weights (3) | index lists
Three levels of detail share the same points: only the triangle lists differ.
"""
import gzip, json, os
from rig import *
def lods(V, F, fracs, least=60):
    """fewer triangles on the same points: simplify, then snap every new point to the nearest old one"""
    from scipy.spatial import cKDTree
    out = [F]; _, w, inv = np.unique(np.round(V, 5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); Fw = inv[F]; Fw = Fw[(Fw[:, 0] != Fw[:, 1]) & (Fw[:, 1] != Fw[:, 2]) & (Fw[:, 0] != Fw[:, 2])]; P = V[w]
    for f in fracs:
        want = max(least, int(len(F) * f))
        if want >= len(Fw): out.append(out[-1]); continue
        p, t = fast_simplification.simplify(P.astype(np.float32), Fw.astype(np.int32), target_reduction=1 - want / len(Fw), agg=5); near = cKDTree(P).query(p)[1]; t = near[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]; out.append(w[t])
    return out
def face_out(V, N, F):
    """turns triangles that look the wrong way (they would show as black splinters)"""
    q = (np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]) * N[F].sum(1)).sum(1); F = F.copy(); b = q < 0; F[b] = F[b][:, ::-1]; return F
def order(F, n):
    """triangles in a tidy order, points in the order they are used: packs smaller"""
    k = np.argsort(F.min(1), kind='stable'); F = F[k]; seen = np.full(n, -1); flat_ = F.reshape(-1); u, first = np.unique(flat_, return_index=True); o = u[np.argsort(first)]; seen[o] = np.arange(len(o)); return seen[F], o
def write(path, R, out, fracs=(.3, .1), extra=None):
    F, o = order(R['F'], len(R['V'])); G = {k: R[k][o] for k in R if k != 'F'}; n = len(o); assert n < 65535, (path, n); L = [face_out(G['V'], G['N'], f) for f in lods(G['V'], F, fracs)]; J, w = top4(G['W']); w8 = np.round(w * 15).astype(int) * 17; w8[:, 0] += 255 - w8.sum(1)
    d = lambda a, t: np.diff(a, axis=0, prepend=np.zeros((1,) + a.shape[1:], a.dtype)).astype(t).T.tobytes(); surf = np.stack([G['A'], G['B'], np.clip(np.round(127.5 + G['E'] / .16 * 127.5), 0, 255), np.round(np.clip(G['O'], 0, 1) * 31) * 8, G['R']], 1).astype(np.int64)
    used = sorted(set(J[w > 0].tolist())); re_ = {b: i for i, b in enumerate(used)}; Jm = np.vectorize(lambda b: re_.get(b, 0))(J)
    blob = [d((np.round(G['V'] * 4096) * 2).astype(np.int64), np.int16), d(np.clip(np.round(G['N'] * 31) * 4, -127, 127).astype(np.int64), np.int8), surf.astype(np.uint8).T.tobytes(), d(np.round(np.stack([G['u'], G['v']], 1) * 512).astype(np.int64) * 8, np.int16), Jm.astype(np.uint8).T.tobytes(), w8[:, 1:].astype(np.uint8).T.tobytes()]
    for f in L: blob.append(d(f.reshape(-1).astype(np.int64), np.int16))
    H = {'name': out.name, 'points': n, 'tris': [len(f) for f in L], 'slots': out.slots, 'bones': [NAMES[b] for b in used], **out.info, **(extra or {})}; h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4)
    os.makedirs(os.path.dirname(path), exist_ok=True); raw = b'CWM1' + len(h).to_bytes(4, 'little') + h
    for b in blob: raw += b + b'\0' * (-len(b) % 4)
    with open(path, 'wb') as f: f.write(gzip.compress(raw, 9, mtime=0))
    return H, os.path.getsize(path)
