/* =====================================================================
   THE STREETS as a net, for ways too long for js/map/way.js.
   streets(x0, z0, x1, z1) -> [[x, z], ...] in metres. It follows streets
   (never motorways, big trunk roads or rails), then walks straight for the
   last bit when you tapped beside the path.
   ===================================================================== */
import { WM } from './worldmap.js'; import { LINE_KINDS } from './worldtile.js';
const OK = new Set(['path', 'track', 'service', 'minor', 'tertiary', 'secondary', 'primary']), COST = { path: 1, track: 1, service: 1.05, minor: 1, tertiary: 1.05, secondary: 1.1, primary: 1.2 }, OFF = 45;
/* the net of one map square. `warm` makes it a little at a time while nobody needs it yet, so a tap never waits for it */
function graph(t) { while (!t.graph) (t.netting ||= net(t)).next(); return t.graph; }
export function warm(ms = 2) { const t0 = performance.now(); for (const t of WM.tiles.values()) while (t.state === 'ready' && !t.graph) { (t.netting ||= net(t)).next(); if (performance.now() - t0 > ms) return; } }
function* net(t) {
  const L = t.data.lines, px = [], py = [], adj = [], segs = [], cell = 40, grid = new Map(), hash = new Map(), K = (x, y) => Math.round(x / 3) * 100003 + Math.round(y / 3);
  const node = (x, y) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = hash.get((Math.round(x / 3) + i) * 100003 + Math.round(y / 3) + j); if (l) for (const n of l) if (Math.hypot(px[n] - x, py[n] - y) < 2.5) return n; } const n = px.push(x) - 1; py.push(y); adj.push([]); const k = K(x, y); if (hash.has(k)) hash.get(k).push(n); else hash.set(k, [n]); return n; };
  let n = 0; for (let l = 0; l < L.n; l++) { if (++n % 60 === 0) yield; const k = LINE_KINDS[L.kind[l]]; if (!OK.has(k)) continue; for (let i = L.ls[l]; i < L.ls[l + 1] - 1; i++) { const s = { ax: L.pts[i * 2], ay: L.pts[i * 2 + 1], bx: L.pts[i * 2 + 2], by: L.pts[i * 2 + 3], c: COST[k], br: L.flag[l] & 1, cut: [0, 1], end: i === L.ls[l] ? 0 : 1 }; if (Math.hypot(s.bx - s.ax, s.by - s.ay) < .5) continue; const id = segs.push(s) - 1; for (let gy = Math.floor((Math.min(s.ay, s.by) - 4) / cell); gy <= Math.floor((Math.max(s.ay, s.by) + 4) / cell); gy++) for (let gx = Math.floor((Math.min(s.ax, s.bx) - 4) / cell); gx <= Math.floor((Math.max(s.ax, s.bx) + 4) / cell); gx++) { const q = gy * 4096 + gx; if (grid.has(q)) grid.get(q).push(id); else grid.set(q, [id]); } } }
  const onSeg = (s, x, y) => { const vx = s.bx - s.ax, vy = s.by - s.ay, u = Math.max(0, Math.min(1, ((x - s.ax) * vx + (y - s.ay) * vy) / (vx * vx + vy * vy))); return [u, Math.hypot(x - s.ax - vx * u, y - s.ay - vy * u)]; };
  const link = [], seen = new Set();
  for (const list of grid.values()) { if (++n % 12 === 0) yield; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
    const key = list[i] * 1e6 + list[j]; if (seen.has(key)) continue; seen.add(key); const a = segs[list[i]], b = segs[list[j]], rx = a.bx - a.ax, ry = a.by - a.ay, sx = b.bx - b.ax, sy = b.by - b.ay, d = rx * sy - ry * sx;
    if (Math.abs(d) > 1e-6 && !(a.br !== b.br)) { const u = ((b.ax - a.ax) * sy - (b.ay - a.ay) * sx) / d, v = ((b.ax - a.ax) * ry - (b.ay - a.ay) * rx) / d; if (u >= 0 && u <= 1 && v >= 0 && v <= 1) { a.cut.push(u); b.cut.push(v); continue; } }
    for (const [p, q] of [[a, b], [b, a]]) for (const [x, y] of [[p.ax, p.ay], [p.bx, p.by]]) { const [u, dd] = onSeg(q, x, y); if (dd < 4.5) { q.cut.push(u); link.push([x, y, q.ax + (q.bx - q.ax) * u, q.ay + (q.by - q.ay) * u]); } }
  } }
  const join = (a, b, c) => { if (a === b) return; const l = Math.hypot(px[a] - px[b], py[a] - py[b]) * c; if (!adj[a].some((e) => e[0] === b)) { adj[a].push([b, l]); adj[b].push([a, l]); } };
  for (const s of segs) { if (++n % 60 === 0) yield; s.cut.sort((a, b) => a - b); let last = -1; for (const u of s.cut) { const n = node(s.ax + (s.bx - s.ax) * u, s.ay + (s.by - s.ay) * u); if (last >= 0) join(last, n, s.c); last = n; } }
  for (const [a, b, c, d] of link) join(node(a, b), node(c, d), 1);
  t.netting = null; t.graph = { px, py, adj, segs, grid, cell, node, onSeg, edge: null };
}
const near = () => [...WM.tiles.values()].filter((t) => t.state === 'ready');
const X = (t, x) => t.mx + x * t.fE, Z = (t, y) => t.mz + y * t.fN;
/* the closest spot on a street, within `max` metres: { t, seg, x, z, d, ux, uz } */
export function onStreet(x, z, max = 160) {
  let best = null; for (const t of near()) { const lx = (x - t.mx) / t.fE, ly = (z - t.mz) / t.fN, T = t.data.tileM; if (lx < -max || ly < -max || lx > T + max || ly > T + max) continue; const g = graph(t), r = Math.ceil(max / g.cell), cx = Math.floor(lx / g.cell), cy = Math.floor(ly / g.cell);
    for (let k = 0; k <= r; k++) { if (best && best.d < (k - 1) * g.cell) break; for (let j = -k; j <= k; j++) for (let i = -k; i <= k; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== k) continue; for (const id of g.grid.get((cy + j) * 4096 + cx + i) || []) { const s = g.segs[id], [u, d] = g.onSeg(s, lx, ly); if (d <= max && (!best || d < best.d)) { const sx = s.ax + (s.bx - s.ax) * u, sy = s.ay + (s.by - s.ay) * u, l = Math.hypot(s.bx - s.ax, s.by - s.ay); best = { t, seg: s, sx, sy, x: X(t, sx), z: Z(t, sy), d, ux: (s.bx - s.ax) / l, uz: (s.by - s.ay) / l }; } } } } } return best;
}
/* streets of neighbouring tiles overlap a little at the edge: hop across there */
function hops(t, n) {
  const g = t.graph, T = t.data.tileM, x = g.px[n], y = g.py[n]; if (x > 30 && y > 30 && x < T - 30 && y < T - 30) return []; const wx = X(t, x), wz = Z(t, y), out = [];
  for (const o of near()) { if (o === t) continue; const lx = (wx - o.mx) / o.fE, ly = (wz - o.mz) / o.fN; if (lx < -40 || ly < -40 || lx > o.data.tileM + 40 || ly > o.data.tileM + 40) continue; const q = graph(o); const cx = Math.floor(lx / q.cell), cy = Math.floor(ly / q.cell); let b = null, bd = 7; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) for (const id of q.grid.get((cy + j) * 4096 + cx + i) || []) { const s = q.segs[id], [u, d] = q.onSeg(s, lx, ly); if (d < bd) { bd = d; b = u < .5 ? q.node(s.ax, s.ay) : q.node(s.bx, s.by); } } if (b != null) out.push([o, b, Math.hypot(X(o, q.px[b]) - wx, Z(o, q.py[b]) - wz) + 1]); } return out;
}
export function streets(x0, z0, x1, z1) {
  const A = onStreet(x0, z0), B = onStreet(x1, z1); if (!A || !B) return [[x1, z1]]; const end = B.d <= OFF ? [[x1, z1]] : []; if (Math.hypot(x1 - x0, z1 - z0) < 14) return [[x1, z1]];
  if (A.seg === B.seg) return [[B.x, B.z], ...end];
  const ids = new Map(), open = [], done = new Set(), from = new Map(), cost = new Map(), key = (t, n) => { let k = ids.get(t); if (!k) ids.set(t, k = ids.size + 1); return k * 1e7 + n; }, goal = new Map();
  const ends = (P) => { const g = graph(P.t), c = [...P.seg.cut], l = Math.hypot(P.seg.bx - P.seg.ax, P.seg.by - P.seg.ay), u = Math.hypot(P.sx - P.seg.ax, P.sy - P.seg.ay) / l; const lo = Math.max(...c.filter((v) => v <= u + 1e-6)), hi = Math.min(...c.filter((v) => v >= u - 1e-6)); return [lo, hi].map((v) => [g.node(P.seg.ax + (P.seg.bx - P.seg.ax) * v, P.seg.ay + (P.seg.by - P.seg.ay) * v), Math.abs(v - u) * l]); };
  const push = (t, n, c, prev) => { const k = key(t, n); if (cost.has(k) && cost.get(k) <= c) return; cost.set(k, c); from.set(k, prev); const f = c + Math.hypot(X(t, t.graph.px[n]) - B.x, Z(t, t.graph.py[n]) - B.z); let i = open.length; open.push([f, t, n, k]); while (i > 0) { const p = (i - 1) >> 1; if (open[p][0] <= open[i][0]) break; [open[p], open[i]] = [open[i], open[p]]; i = p; } };
  const pop = () => { const top = open[0], last = open.pop(); if (open.length) { open[0] = last; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= open.length) break; if (c + 1 < open.length && open[c + 1][0] < open[c][0]) c++; if (open[c][0] >= open[i][0]) break; [open[c], open[i]] = [open[i], open[c]]; i = c; } } return top; };
  for (const [n, d] of ends(B)) goal.set(key(B.t, n), d); for (const [n, d] of ends(A)) push(A.t, n, d, null);
  let hit = null, best = Infinity, steps = 0; while (open.length && steps++ < 9000) { const [f, t, n, k] = pop(); if (done.has(k)) continue; done.add(k); if (f >= best) break; const c = cost.get(k); if (goal.has(k) && c + goal.get(k) < best) { best = c + goal.get(k); hit = k; } for (const [m, l] of t.graph.adj[n]) push(t, m, c + l, [t, n, k]); for (const [o, m, l] of hops(t, n)) push(o, m, c + l, [t, n, k]); }
  if (!hit) return [[x1, z1]]; const out = []; let tn = null; for (const [t, i] of ids) if (Math.floor(hit / 1e7) === i) tn = [t, hit % 1e7, hit]; while (tn) { out.push([X(tn[0], tn[0].graph.px[tn[1]]), Z(tn[0], tn[0].graph.py[tn[1]])]); tn = from.get(tn[2]); }
  return [[A.x, A.z], ...out.reverse(), [B.x, B.z], ...end];
}
