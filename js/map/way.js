/* =====================================================================
   FINDING THE WAY for tap to walk (and for bosses that roam).
   findWay(x0, z0, x1, z1) -> [[x, z], ...] in metres, a smooth line to walk.

   Every map square comes with a small chart of its ground (`walk`, made in
   js/map/worldtile.js): building, right beside a building, yard, or street
   and open ground, one letter for about 3 metres. The way goes straight
   there over anything open, and round buildings, water and the walls of a
   maze floor (added when a square is drawn: `lowWalls`). Roads don't
   matter, so a street under a bridge and the bridge itself are neighbours.
   Only taps very far away follow the streets (js/map/path.js) first. Either way the line is then pulled tight and its
   corners rounded, so nobody zigzags.
   Tap a spot that's shut in and the hero goes as near as they can. Only a
   door or monster that's shut in, or a hero who is, gets a way through.
   Numbers: `walk.way` in content/settings.js. Test: node tools/tap_test.mjs
   ===================================================================== */
import SET from '../../content/settings.js'; import { WM } from './worldmap.js'; import { WALK_N } from './worldtile.js'; import { streets } from './path.js';
const O = SET.walk.way, PAD = 24, MOST = 260;   // cells of room around the two ends, and the widest chart looked at
let g = null, from = null, seen = null, stamp = 0, heapK = null, heapI = null;
const room = (n) => { if (g && g.length >= n) return; g = new Float32Array(n); from = new Int32Array(n); seen = new Uint32Array(n); stamp = 0; heapK = new Float32Array(n * 3); heapI = new Int32Array(n * 3); };

/* the piece of the chart around both ends: { w, h, c: cost of each cell, cell(x, z), back(i, j) } */
function chart(x0, z0, x1, z1, pad = PAD) {
  const a = WM.cell(x0, z0), b = WM.cell(x1, z1), i0 = Math.floor(Math.min(a.x, b.x)) - pad, j0 = Math.floor(Math.min(a.y, b.y)) - pad, w = Math.ceil(Math.max(a.x, b.x)) + pad - i0, h = Math.ceil(Math.max(a.y, b.y)) + pad - j0; if (w > MOST || h > MOST) return null;
  const c = new Float32Array(w * h), cost = WM.maze ? O.cost.maze : O.cost.town, C = [cost.building, cost.beside, cost.yard, 1, cost.passage, cost.water]; let any = false;
  for (let ty = Math.floor(j0 / WALK_N); ty <= Math.floor((j0 + h - 1) / WALK_N); ty++) for (let tx = Math.floor(i0 / WALK_N); tx <= Math.floor((i0 + w - 1) / WALK_N); tx++) {
    const t = WM.ready(tx, ty), W = t?.data.walk, L = WM.maze ? t?.low : null; if (W) any = true; const xa = Math.max(i0, tx * WALK_N), xb = Math.min(i0 + w, (tx + 1) * WALK_N), ya = Math.max(j0, ty * WALK_N), yb = Math.min(j0 + h, (ty + 1) * WALK_N);
    for (let y = ya; y < yb; y++) { let k = (y - j0) * w + xa - i0, q = (y - ty * WALK_N) * WALK_N + xa - tx * WALK_N; for (let x = xa; x < xb; x++) { c[k++] = W ? (L && L[q] ? cost.wall : C[W[q]]) : 1; q++; } }
  }
  return any ? { w, h, c, wall: cost.building, size: a.size, to: (x, z) => { const p = WM.cell(x, z); return [p.x - i0, p.y - j0]; }, back: (x, y) => [x0 + (x + i0 - a.x) * a.sx, z0 + (y + j0 - a.y) * a.sz] } : null;
}
/* what a straight line costs, in cells */
function lineCost(M, ax, ay, bx, by, most = Infinity) { const l = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(l * 1.6)); let s = 0; for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = Math.floor(ax + (bx - ax) * u), y = Math.floor(ay + (by - ay) * u); s += x < 0 || y < 0 || x >= M.w || y >= M.h ? 3 : M.c[y * M.w + x]; if (s * l / n > most) return Infinity; } return s * l / n; }
/* how many steps of a straight line are in a building or water */
function solid(M, ax, ay, bx, by) { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 4)); let s = 0; for (let i = 0; i < n; i++) if ((M.c[Math.floor(ay + (by - ay) * (i + .5) / n) * M.w + Math.floor(ax + (bx - ax) * (i + .5) / n)] ?? 0) >= M.wall) s++; return s; }
const open = (M, a, b, l) => lineCost(M, ...a, ...b, l * 1.12 + 1) < Infinity && !solid(M, ...a, ...b);
/* the easiest way over the chart, from cell to cell. Nothing solid is crossed, unless `through`. When there's no way, it goes to the
   nearest spot there is one to, and sets search.off to how many cells that is from the goal. null = too much to look at */
function search(M, a, b, through = false) {
  const { w, h, c } = M, S = Math.floor(a[1]) * w + Math.floor(a[0]), T = Math.floor(b[1]) * w + Math.floor(b[0]), tx = T % w, ty = (T / w) | 0; room(w * h); if (++stamp > 4e9) { seen.fill(0); stamp = 1; } let n = 0, looked = 0, near = S, nd = 1e9; search.off = 0; search.looked = 0; const hard = through ? Infinity : M.wall;
  const far = (i) => { const dx = Math.abs(i % w - tx), dy = Math.abs(((i / w) | 0) - ty); return (dx > dy ? dx + dy * .4142 : dy + dx * .4142) * 1.02; };
  const put = (k, i) => { let q = n++; while (q > 0) { const p = (q - 1) >> 1; if (heapK[p] <= k) break; heapK[q] = heapK[p]; heapI[q] = heapI[p]; q = p; } heapK[q] = k; heapI[q] = i; };
  const take = () => { const top = heapI[0], k = heapK[--n], i = heapI[n]; let q = 0; for (;;) { let r = q * 2 + 1; if (r >= n) break; if (r + 1 < n && heapK[r + 1] < heapK[r]) r++; if (heapK[r] >= k) break; heapK[q] = heapK[r]; heapI[q] = heapI[r]; q = r; } heapK[q] = k; heapI[q] = i; return top; };
  g[S] = 0; from[S] = -1; seen[S] = stamp; put(far(S), S); const done = new Uint8Array(w * h);
  const trace = (e) => { const out = []; for (let q = e; q >= 0; q = from[q]) out.push([q % w + .5, ((q / w) | 0) + .5]); out.reverse(); out[0] = a; if (e === T) out[out.length - 1] = b; return out.length > 1 ? out : [a, out[0]]; };
  while (n) {
    const i = take(); if (i === T) return trace(T); if (done[i]) continue; done[i] = 1; if (++looked > O.mostCells) return null; const x = i % w, y = (i / w) | 0, fd = Math.hypot(x - tx, y - ty); if (fd < nd && c[i] < M.wall) { nd = fd; near = i; }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = Y * w + X; if (done[j] || (c[j] >= hard && c[i] < hard)) continue; if (dx && dy && (c[y * w + X] >= hard || c[Y * w + x] >= hard) && c[i] < hard) continue; const v = g[i] + (c[i] + c[j]) * .5 * (dx && dy ? 1.4142 : 1); if (seen[j] === stamp && g[j] <= v) continue; g[j] = v; seen[j] = stamp; from[j] = i; if (n < heapK.length - 1) put(v + far(j), j); }
  }
  search.off = nd; search.looked = looked; return trace(near);
}
/* round everything solid. Only when you're shut in, or when the thing you want is, does the way go through a wall */
function round(M, a, b, enter) { const p = search(M, a, b); if (!p || !search.off) return p; if (search.looked < 250 || (enter && search.off > 4)) return search(M, a, b, true) || p; return p; }
/* pulls the line tight: from each corner straight to the furthest one that costs no more */
function tight(M, p) {
  const sum = [0], wall = [0]; for (let i = 1; i < p.length; i++) { sum.push(sum[i - 1] + lineCost(M, ...p[i - 1], ...p[i])); wall.push(wall[i - 1] + solid(M, ...p[i - 1], ...p[i])); } const out = [p[0]]; let i = 0;
  while (i < p.length - 1) { let far = i + 1; for (let step = Math.min(p.length - 1 - i, 90); step > 1; step = Math.floor(step * .8)) { const j = i + step, was = sum[j] - sum[i]; if (lineCost(M, ...p[i], ...p[j], was * 1.03 + .3) <= was * 1.03 + .3 && solid(M, ...p[i], ...p[j]) <= wall[j] - wall[i]) { far = j; break; } } out.push(p[far]); i = far; } return out;
}
/* rounds the corners, in metres */
function rounded(p, r = O.cornerMetres, hits = null) {
  const out = [p[0]]; for (let i = 1; i < p.length - 1; i++) {
    const [ax, az] = p[i - 1], [bx, bz] = p[i], [cx, cz] = p[i + 1], l0 = Math.hypot(ax - bx, az - bz), l1 = Math.hypot(cx - bx, cz - bz), most = Math.min(r, l0 * .48, l1 * .48); let k = most; if (hits) while (k > .3 && hits(bx + (ax - bx) / l0 * k, bz + (az - bz) / l0 * k, bx + (cx - bx) / l1 * k, bz + (cz - bz) / l1 * k)) k *= .6; if (k < .3) { out.push(p[i]); continue; }
    const sx = bx + (ax - bx) / l0 * k, sz = bz + (az - bz) / l0 * k, ex = bx + (cx - bx) / l1 * k, ez = bz + (cz - bz) / l1 * k, bend = Math.abs(Math.atan2((bx - ax) * (cz - bz) - (bz - az) * (cx - bx), (bx - ax) * (cx - bx) + (bz - az) * (cz - bz))), n = Math.max(1, Math.ceil(bend / .16)); for (let q = 0; q <= n; q++) { const u = q / n, v = 1 - u; out.push([v * v * sx + 2 * u * v * bx + u * u * ex, v * v * sz + 2 * u * v * bz + u * u * ez]); }
  } out.push(p[p.length - 1]); return out;
}
/* somebody tapped a building: the nearest ground you can stand on, a street first */
function offWall(M, b) { const at = (x, y) => (x < 1 || y < 1 || x >= M.w - 1 || y >= M.h - 1 ? 99 : M.c[Math.floor(y) * M.w + Math.floor(x)]); if (at(...b) < 5) return b; let best = b, bd = 1e9; for (let r = 1; r < 22 && r < bd; r++) for (let i = 0, n = r * 8; i < n; i++) { const a = i / n * 6.2832, x = b[0] + Math.sin(a) * r, y = b[1] + Math.cos(a) * r, v = at(x, y); if (v < 5 && r + v * 1.5 < bd) { bd = r + v * 1.5; best = [x, y]; } } return best; }

/* `heading`: the way somebody is already running, so a new tap bends their path instead of breaking it */
export function findWay(x0, z0, x1, z1, { heading = null, enter = false } = {}) {
  let pts = null, hits = null; const d = Math.hypot(x1 - x0, z1 - z0); if (d < .5) return [[x1, z1]];
  const M = chart(x0, z0, x1, z1); if (M) { const a = M.to(x0, z0), b = enter ? M.to(x1, z1) : offWall(M, M.to(x1, z1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (open(M, a, b, l)) pts = [a, b]; else { const p = round(M, a, b, enter); if (p) pts = tight(M, p); } if (pts) { pts = pts.map((q) => M.back(...q)); const wall = M.wall; hits = (...q) => { const a = M.to(q[0], q[1]), b = M.to(q[2], q[3]), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let i = 1; i < n; i++) if (M.c[Math.floor(a[1] + (b[1] - a[1]) * i / n) * M.w + Math.floor(a[0] + (b[0] - a[0]) * i / n)] >= wall) return true; return false; }; } }
  if (!pts) { // far away: along the streets, with both ends and every corner tidied up over the chart
    const r = streets(x0, z0, x1, z1), out = [[x0, z0]]; let i = 0; const leg = (a, b) => { const N = chart(...a, ...b, 14); if (!N) return [b]; const s = N.to(...a), e = N.to(...b), q = open(N, s, e, Math.hypot(e[0] - s[0], e[1] - s[1])) ? null : round(N, s, e, enter); return q ? tight(N, q).slice(1).map((v) => N.back(...v)) : [b]; };
    if (!enter) { const N = chart(x1, z1, x1, z1, 24); if (N) r[r.length - 1] = N.back(...offWall(N, N.to(x1, z1))); } const line = [[x0, z0], ...leg([x0, z0], r[0]), ...r.slice(1, -1), ...(r.length > 1 ? leg(r[r.length - 2], r[r.length - 1]) : [])]; while (i < line.length - 1) { let far = i + 1; for (let j = Math.min(line.length - 1, i + 8); j > i + 1; j--) { const N = chart(...line[i], ...line[j], 2); if (!N) continue; const s = N.to(...line[i]), e = N.to(...line[j]); let was = 0, wall = 0; for (let q = i; q < j; q++) { const a = N.to(...line[q]), b = N.to(...line[q + 1]); was += lineCost(N, ...a, ...b); wall += solid(N, ...a, ...b); } if (lineCost(N, ...s, ...e, was + 1) <= was + 1 && solid(N, ...s, ...e) <= wall) { far = j; break; } } out.push(line[far]); i = far; } pts = out;
    hits = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 1.5); for (let i = 1; i < n; i++) if (WM.solidAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return true; return false; };
  }
  if (heading && pts.length > 1) { const [ax, az] = pts[0], hx = Math.sin(heading.dir), hz = Math.cos(heading.dir), k = heading.metres, [bx, bz] = pts[1], l = Math.hypot(bx - ax, bz - az); if (l > k * 2 && (hx * (bx - ax) + hz * (bz - az)) / l > .25) pts.splice(1, 0, [ax + hx * k, az + hz * k]); }
  pts = rounded(rounded(pts, O.cornerMetres, hits), 2.5); pts.shift(); return pts;
}
