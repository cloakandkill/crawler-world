/* =====================================================================
   CRAWLER WORLD: THE STREET MAP            (guide: docs/HOW-IT-FITS.md)
   Your real surroundings from OpenStreetMap data, built as 3D squares. The
   loading, caching and tile maths come from EPIC (js/worldmap.js, commit
   1651905); how things look, the collapse and the maze are new.

   COORDINATES: metres, x east and z south, from a movable origin near you
   (it hops after settings.map.rebaseMetres so numbers stay small).
   S turns metres into 3D units: 1 unit = 5 m, the hero is 2.4 units tall.

     WM.attach(scene)                once
     WM.setLook(look, { extra })     colours and build style of a floor
     WM.toMap(lat, lon)              { x, z, shift } · WM.toGeo(x, z)
     WM.frame(dt, x, z)              every frame: loads, builds, unloads
     WM.probe(lat, lon)              what is at a spot (js/map/places.js)
     WM.clearance(x, z)              metres outside the nearest corridor (minus = inside one)
     WM.hubs(x, z, r)                buildings near you, for dust in the collapse
   ===================================================================== */
import * as THREE from 'three';
import SET from '../../content/settings.js';
import { prepareTile, AREA_KINDS, LINE_KINDS, tileLat, tileLon, tileMetres, pip, WALK_N } from './worldtile.js';
import { isGzip } from './mvt.js';
import { materials, setStone } from './surface.js';
import { hash2, metresBetween } from '../util.js';
import { ROAD_WIDTH as WIDTH, boxLine } from './fit.js';

export const S = 0.2;
const DEG = Math.PI / 180, SPH = 111319.49079327357, NAME = 'crawler-world', M = SET.map;
const LK = Object.fromEntries(LINE_KINDS.map((k, i) => [k, i]));
const HEIGHT = { perMetre: .25, cap: 18, above: .2, min: .7, max: 9, fallback: 6 };
const TREES = { park: 3.4, wood: 9, cemetery: 2, grass: 1 }, MAX_TREES = 85, CHUNKS = 4, BUDGET = { hurry: 14, here: 10, walking: 4 } /* milliseconds a frame for drawing the map: before you start, for the ground under you, and while you walk */;
const PAT = { water: 1, river: 1, wetland: 1, park: 2, wood: 2, grass: 2, cemetery: 2, sport: 2, farm: 2, residential: 2, commercial: 7, paved: 7, industrial: 7 };

const C3 = new THREE.Color(), lin = (hex) => { C3.set(hex); return [C3.r, C3.g, C3.b]; }, tint = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
const tileXY = (lat, lon, z) => { const n = 2 ** z, la = Math.max(-85.05, Math.min(85.05, lat)) * DEG; return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n]; };

/* ---------- growing geometry ---------- */
class Grow { constructor(n = 4096) { this.a = new Float32Array(n); this.n = 0; } need(k) { if (this.n + k > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + k)); b.set(this.a); this.a = b; } } out() { return this.a.slice(0, this.n); } }
class Ground {
  constructor() { this.p = new Grow(); this.c = new Grow(); this.m = new Grow(1500); this.pat = 0; }
  tri(ax, az, bx, bz, cx, cz, col) {
    if ((bz - az) * (cx - ax) - (bx - ax) * (cz - az) < 0) { let t = bx; bx = cx; cx = t; t = bz; bz = cz; cz = t; }
    const { p, c, m } = this; p.need(9); c.need(9); m.need(3); const a = p.a; let k = p.n; a[k] = ax; a[k + 1] = 0; a[k + 2] = az; a[k + 3] = bx; a[k + 4] = 0; a[k + 5] = bz; a[k + 6] = cx; a[k + 7] = 0; a[k + 8] = cz; p.n += 9;
    for (let i = 0; i < 3; i++) { c.a[c.n++] = col[0]; c.a[c.n++] = col[1]; c.a[c.n++] = col[2]; m.a[m.n++] = this.pat; }
  }
  get tris() { return this.p.n / 9; }
  geometry() { if (!this.p.n) return null; const g = new THREE.BufferGeometry(), n = new Float32Array(this.p.n); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('position', new THREE.BufferAttribute(this.p.out(), 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c.out(), 3)); g.setAttribute('pat', new THREE.BufferAttribute(this.m.out(), 1)); return ballOf(g, this.p.a, this.p.n); }
}
/* the ball round a list of points, in one quick pass */
const ballOf = (g, a, n, more = 0) => { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < n; i += 3) { const x = a[i], y = a[i + 1], z = a[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + more); return g; };
class Solid {
  constructor() { this.p = new Grow(20000); this.q = new Grow(20000); this.c = new Grow(20000); this.a = new Grow(26000); this.k = new Grow(20000); this.mid = [0, 0, 0, 1]; }
  /* everything added after this belongs to one thing: its middle, a random number and its height (the collapse moves it as a whole) */
  thing(x, z, seed, tall) { this.mid = [x, z, seed, tall]; }
  /* one triangle facing (nx, ny, nz); a, b, c = [x, y, z], ua.. = [along, up]; na.. = own normals (smooth things) */
  tri(a, b, c, col, nx, ny, nz, kind, ua, ub, uc, na, nb, nc) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx; const l = Math.hypot(fx, fy, fz) || 1; fx /= l; fy /= l; fz /= l;
    if (fx * nx + fy * ny + fz * nz < 0) { let t = b; b = c; c = t; t = ub; ub = uc; uc = t; t = nb; nb = nc; nc = t; fx = -fx; fy = -fy; fz = -fz; }
    const P = this.p, Q = this.q, C = this.c, A = this.a, K = this.k, m = this.mid, F = [fx, fy, fz]; P.need(9); Q.need(9); C.need(9); A.need(12); K.need(9);
    const v = (p, u, n) => { n = n || F; P.a[P.n++] = p[0]; P.a[P.n++] = p[1]; P.a[P.n++] = p[2]; Q.a[Q.n++] = n[0]; Q.a[Q.n++] = n[1]; Q.a[Q.n++] = n[2]; C.a[C.n++] = col[0]; C.a[C.n++] = col[1]; C.a[C.n++] = col[2]; A.a[A.n++] = m[0]; A.a[A.n++] = m[1]; A.a[A.n++] = m[2]; A.a[A.n++] = m[3]; K.a[K.n++] = u ? u[0] : p[0]; K.a[K.n++] = u ? u[1] : p[1]; K.a[K.n++] = kind; };
    v(a, ua, na); v(b, ub, nb); v(c, uc, nc);
  }
  quad(a, b, c, d, col, nx, ny, nz, kind, ua, ub, uc, ud) { this.tri(a, b, c, col, nx, ny, nz, kind, ua, ub, uc); this.tri(a, c, d, col, nx, ny, nz, kind, ua, uc, ud); }
  /* an upright box: middle, direction along it (unit), half length, half width, bottom, top. `kind` for the sides, `topKind` for the top */
  box(x, z, dx, dz, hl, hw, y0, y1, col, topCol, kind = 3, topKind = kind, along = 0) {
    const px = -dz, pz = dx, P = (s, t, y) => [x + dx * hl * s + px * hw * t, y, z + dz * hl * s + pz * hw * t], L = hl / S * 2, W = hw / S * 2;
    const side = (s0, t0, s1, t1, nx, nz, u0, u1) => this.quad(P(s0, t0, y0), P(s1, t1, y0), P(s1, t1, y1), P(s0, t0, y1), col, nx, 0, nz, kind, [u0, y0], [u1, y0], [u1, y1], [u0, y1]);
    side(-1, 1, 1, 1, px, pz, along, along + L); side(-1, -1, 1, -1, -px, -pz, along, along + L); side(1, -1, 1, 1, dx, dz, along + L, along + L + W); side(-1, -1, -1, 1, -dx, -dz, along - W, along);
    this.quad(P(-1, -1, y1), P(1, -1, y1), P(1, 1, y1), P(-1, 1, y1), topCol, 0, 1, 0, topKind, [0, 0], [L, 0], [L, W], [0, W]);
  }
  cone(x, z, r0, r1, y0, y1, n, col, kind = 3) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)], na = [A[0], .3, A[1]], nb = [B[0], .3, B[1]]; const p = [x + A[0] * r0, y0, z + A[1] * r0], q = [x + B[0] * r0, y0, z + B[1] * r0], r = [x + B[0] * r1, y1, z + B[1] * r1], s = [x + A[0] * r1, y1, z + A[1] * r1], mx = A[0] + B[0], mz = A[1] + B[1]; this.tri(p, q, r, col, mx, .2, mz, kind, null, null, null, na, nb, nb); if (r1 > .001) this.tri(p, r, s, col, mx, .2, mz, kind, null, null, null, na, nb, na); } }
  ball(x, y, z, rx, ry, col, kind = 2) { const g = ICO, a = g.p; for (let i = 0; i < a.length; i += 9) { const v = (o) => [x + a[i + o] * rx, y + a[i + o + 1] * ry, z + a[i + o + 2] * rx], n = (o) => [a[i + o], a[i + o + 1], a[i + o + 2]]; const A = n(0), B = n(3), C = n(6); this.tri(v(0), v(3), v(6), col, A[0] + B[0] + C[0], A[1] + B[1] + C[1], A[2] + B[2] + C[2], kind, null, null, null, A, B, C); } }
  get tris() { return this.p.n / 9; }
  *geometry() { if (!this.p.n) return null; const g = new THREE.BufferGeometry(); ballOf(g, this.p.a, this.p.n, 2); for (const [n, a, k] of [['position', this.p, 3], ['normal', this.q, 3], ['color', this.c, 3], ['aC', this.a, 4], ['aK', this.k, 3]]) { yield; g.setAttribute(n, new THREE.BufferAttribute(a.out(), k)); a.a = null; } return g; }
}
const ICO = { p: (() => { const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(); return Array.from(g.attributes.position.array); })() };

/* clip a closed ring (flat [x,y,...]) to a box (Sutherland-Hodgman) */
function clipRing(r, x0, y0, x1, y1) {
  let pts = r; const edge = (inside, cut) => { const out = [], n = pts.length; if (!n) return out; for (let i = 0; i < n; i += 2) { const ax = pts[(i - 2 + n) % n], ay = pts[(i - 1 + n) % n], bx = pts[i], by = pts[i + 1], ia = inside(ax, ay), ib = inside(bx, by); if (ib) { if (!ia) out.push(...cut(ax, ay, bx, by)); out.push(bx, by); } else if (ia) out.push(...cut(ax, ay, bx, by)); } return out; };
  const atX = (X) => (ax, ay, bx, by) => [X, ay + (by - ay) * (X - ax) / (bx - ax)], atY = (Y) => (ax, ay, bx, by) => [ax + (bx - ax) * (Y - ay) / (by - ay), Y];
  pts = edge((x) => x >= x0, atX(x0)); pts = edge((x) => x <= x1, atX(x1)); pts = edge((x, y) => y >= y0, atY(y0)); pts = edge((x, y) => y <= y1, atY(y1)); return pts.length >= 6 ? pts : null;
}
const vec2s = (r) => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(new THREE.Vector2(r[i], r[i + 1])); while (o.length > 2 && o[0].equals(o[o.length - 1])) o.pop(); return o; };

export const WM = {
  root: null, F: null, look: null, pal: null, maze: false, extraMetres: 4, tiles: new Map(), queue: [], fetching: 0, extra: new Map(), t: 0, last: { at: -1, x: 0, z: 0 }, tj: null, loader: null, lastError: null, prunes: 0, frameId: 0,
  counters: { fetched: 0, cached: 0, failed: 0, built: 0 }, version: 0,

  zoom: M.zoom,
  /* what stands on the map (js/floor.js tells): trees, lamps, parked cars and maze walls leave its ground and its front door free.
     { id, lat, lon, turn, box: [left, right, back, front] in metres, front } */
  clears: [], clearAt: 0,
  setClear(list) {
    const had = new Set(this.clears.map((c) => c.id)); if (list.length === had.size && list.every((c) => had.has(c.id))) return; if (this.t < this.clearAt && !list.some((c) => c.near && !had.has(c.id))) return; this.clearAt = this.t + 3;   // far-off ones in batches: every change means drawing squares again
    this.clears = list; for (const t of this.tiles.values()) { t.clears = null; if (t.state !== 'ready') continue; const fresh = this.clearsOf(t).filter((c) => !had.has(c.id)); if (!fresh.length) continue; if (this.job?.t === t) (this.job.fresh ||= []).push(...fresh); for (const ch of t.chunks.values()) if (ch.deco?.some((e) => this.hits(fresh, ...e))) { ch.stale = true; this.last.at = -1; } }
  },
  clearsOf(t) { return (t.clears ||= this.clears.map((c) => { const [fx, fy] = tileXY(c.lat, c.lon, M.zoom); return { ...c, x: (fx - t.x) * t.data.tileM, y: (fy - t.y) * t.data.tileM, s: Math.sin(c.turn), c: Math.cos(c.turn) }; }).filter((c) => c.x > -60 && c.y > -60 && c.x < t.data.tileM + 60 && c.y < t.data.tileM + 60)); },
  /* does something from a to b, `r` metres thick, get in the way of one of them? */
  hits(list, ax, ay, bx, by, r) { return list.some((c) => { if (Math.min(Math.abs(ax - c.x), Math.abs(bx - c.x)) > 60 || Math.min(Math.abs(ay - c.y), Math.abs(by - c.y)) > 60) return false; const L = (x, y) => [(x - c.x) * c.c - (y - c.y) * c.s, (x - c.x) * c.s + (y - c.y) * c.c], p = L(ax, ay), q = L(bx, by), [x0, x1, z0, z1] = c.box; return boxLine(p[0], p[1], q[0], q[1], x0, x1, z0, z1 + c.front) < r; }); },
  /* a map square for js/map/fit.js: { data }, { failed } or null while it loads */
  square(tx, ty) { const n = 2 ** M.zoom, key = `${M.zoom}/${((tx % n) + n) % n}/${ty}`, t = this.tiles.get(key); this.extra.set(key, this.t); if (t?.state === 'ready') return t; if (t?.state === 'error' && t.tries >= 3) return { failed: true }; this.last.at = Math.min(this.last.at, this.t - .3); return null; },

  /* the chart of the ground (js/map/way.js): where a spot lies on it, in cells counted over the whole world */
  cell(x, z) { const { lat, lon } = this.toGeo(x, z), [fx, fy] = tileXY(lat, lon, M.zoom), n = 2 ** M.zoom, F = this.F; return { x: fx * WALK_N, y: fy * WALK_N, sx: 360 / n / WALK_N * F.mE, sz: 360 / n / WALK_N * Math.cos(lat * DEG) * F.mN }; },
  ready(tx, ty) { const n = 2 ** M.zoom, t = this.tiles.get(`${M.zoom}/${((tx % n) + n) % n}/${ty}`); return t?.state === 'ready' ? t : null; },

  wallAt(x, z) { const p = this.cell(x, z), tx = Math.floor(p.x / WALK_N), ty = Math.floor(p.y / WALK_N), W = this.ready(tx, ty)?.data.walk; if (!W) return false; return W[Math.floor(p.y - ty * WALK_N) * WALK_N + Math.floor(p.x - tx * WALK_N)] === 0; },

  /* the low stone walls of a maze floor, on the same chart: 1 = one stands here. They're known as soon as a square is drawn */
  lowWalls(t, k, lows, redo) {
    const N = WALK_N, f = N / t.data.tileM, put = (ch) => { for (const [x0, y0, ux, uy, h] of ch) for (const side of [-.45, .45]) { const n = Math.ceil(h * 2 * f / .3), x = x0 - uy * side, y = y0 + ux * side; let px = -1, py = -1; for (let i = 0; i <= n; i++) { const o = -h + 2 * h * i / n, cx = Math.floor((x + ux * o) * f), cy = Math.floor((y + uy * o) * f); if (cx < 0 || cy < 0 || cx >= N || cy >= N) { px = -1; continue; } t.low[cy * N + cx] = 1; if (px >= 0 && px !== cx && py !== cy) t.low[cy * N + px] = 1; /* no slipping through corners */ px = cx; py = cy; } } };
    if (!t.low) t.low = new Uint8Array(N * N); else if (redo) { t.low.fill(0); for (const [q, ch] of t.chunks) if (q !== k && ch.lows) put(ch.lows); } put(lows); this.wallsAt++;
  },
  wallsAt: 0,
  /* does anything solid stand here: a building or a low wall? */
  solidAt(x, z) { const p = this.cell(x, z), tx = Math.floor(p.x / WALK_N), ty = Math.floor(p.y / WALK_N), t = this.ready(tx, ty); if (!t) return false; const i = Math.floor(p.y - ty * WALK_N) * WALK_N + Math.floor(p.x - tx * WALK_N); return t.data.walk[i] === 0 || !!t.low?.[i]; },

  attach(scene) { this.root = new THREE.Group(); this.root.name = 'map'; scene.add(this.root); },

  /* ---------- the look of a floor ---------- */
  setLook(L, { extra = 4 } = {}) {
    const g = L.ground, p = {}; for (const [k, v] of Object.entries(g)) p[k] = Array.isArray(v) && typeof v[0] === 'string' ? v.map(lin) : typeof v === 'string' ? lin(v) : v;
    p.fill = Object.fromEntries(LINE_KINDS.map((k) => [k, p['road_' + k] || p.road])); p.fill.river = p.fill.stream = p.river; this.pal = p; this.look = L; this.maze = L.build === 'maze'; this.extraMetres = extra; setStone(this.maze); this.rebuild();
  },
  rebuild() { this.job = null; for (const t of this.tiles.values()) this.dropTile(t); this.last.at = -9; this.version++; },

  /* ---------- GPS <-> metres ---------- */
  setOrigin(lat, lon) { this.F = { lat, lon, mE: Math.cos(lat * DEG) * 111320, mN: 110850 }; this.frameId++; for (const t of this.tiles.values()) if (t.data) this.place(t); },
  toMap(lat, lon) {
    let shift = null; if (!this.F) this.setOrigin(lat, lon);
    else if (metresBetween(this.F.lat, this.F.lon, lat, lon) > M.rebaseMetres) { const a = this.at(lat, lon); this.setOrigin(lat, lon); const b = this.at(lat, lon); shift = [b.x - a.x, b.z - a.z]; this.last.at = -9; }
    return { ...this.at(lat, lon), shift };
  },
  at(lat, lon) { const F = this.F; return { x: (lon - F.lon) * F.mE, z: -(lat - F.lat) * F.mN }; },
  toGeo(x, z) { const F = this.F; return { lat: F.lat - z / F.mN, lon: F.lon + x / F.mE }; },

  /* ---------- each frame ---------- */
  frame(dt, x, z) {
    if (!this.root || !this.pal || !this.F) return; this.t += dt;
    if (this.t - this.last.at > .4 || Math.hypot(x - this.last.x, z - this.last.z) > 25) { this.last = { at: this.t, x, z }; this.plan(x, z); }
    const t0 = performance.now();
    /* squares are drawn in small bites, so walking never waits for the map */
    const most = this.hurry ? BUDGET.hurry : this.job && this.job.d < 60 && !this.job.t.chunks.has(this.job.k) ? BUDGET.here : Math.max(BUDGET.walking, Math.min(BUDGET.here, dt * 250));
    while (this.job || this.queue.length) {
      let q = this.job; const ok = (q) => q.t.state === 'ready' && this.tiles.has(q.t.key); if (q && !ok(q)) q = this.job = null; if (!q) { q = this.queue.shift(); if (!q) break; if (!ok(q)) continue; q.work = this.build(q.t, q.i, q.j, q.lod); this.job = q; }
      const step = q.work.next(); if (step.done) { const old = q.t.chunks.get(q.k), had = old?.lows?.length; if (old) this.dropChunk(q.t, q.k, old); if (step.value.lod === 0 && this.maze) this.lowWalls(q.t, q.k, step.value.lows, had); if (!q.t.group) { q.t.group = new THREE.Group(); this.root.add(q.t.group); this.place(q.t); } q.t.group.add(step.value.group); step.value.group.updateMatrixWorld(true); q.t.chunks.set(q.k, step.value); if (q.fresh && step.value.deco.some((e) => this.hits(q.fresh, ...e))) { step.value.stale = true; this.last.at = -1; } this.counters.built++; this.job = null; } if (performance.now() - t0 > most) break;
    }
  },
  /* is the map around you drawn? 0 to 1 */
  readiness(x, z, r = 260) { const { lat, lon } = this.toGeo(x, z), [fx, fy] = tileXY(lat, lon, M.zoom), t = this.tiles.get(`${M.zoom}/${Math.floor(fx)}/${Math.floor(fy)}`); if (!t || t.state !== 'ready') return 0; const near = [this.job, ...this.queue].filter((q) => q && q.d < r).length; return t.chunks.size ? 1 / (1 + near) : 0; },
  plan(x, z) {
    const zz = M.zoom, { lat, lon } = this.toGeo(x, z), [fx, fy] = tileXY(lat, lon, zz), tm = tileMetres(zz, Math.floor(fy)), R = M.loadMetres, r = R / tm, need = new Set(), n = 2 ** zz;
    for (let ty = Math.floor(fy - r); ty <= Math.floor(fy + r); ty++) for (let tx = Math.floor(fx - r); tx <= Math.floor(fx + r); tx++) { if (ty < 0 || ty >= n) continue; const wx = ((tx % n) + n) % n, dx = Math.max(tx - fx, 0, fx - (tx + 1)), dy = Math.max(ty - fy, 0, fy - (ty + 1)); if (Math.hypot(dx, dy) * tm <= R) need.add(`${zz}/${wx}/${ty}`); }
    for (const [key, at] of this.extra) { if (this.t - at > 90) this.extra.delete(key); else need.add(key); }
    for (const key of need) { let t = this.tiles.get(key); if (!t) { const [, a, b] = key.split('/').map(Number); t = { key, z: zz, x: a, y: b, state: 'new', chunks: new Map(), tries: 0, retryAt: 0 }; this.tiles.set(key, t); } t.used = this.t; if (t.state === 'new' || (t.state === 'error' && this.t >= t.retryAt)) this.load(t); }
    const want = [];
    for (const t of this.tiles.values()) {
      t.wanted = need.has(t.key); if (t.state !== 'ready') continue; const cw = t.data.tileM / CHUNKS, px = (fx - t.x) * t.data.tileM, py = (fy - t.y) * t.data.tileM;
      for (let j = 0; j < CHUNKS; j++) for (let i = 0; i < CHUNKS; i++) { const dx = Math.max(i * cw - px, 0, px - (i + 1) * cw), dy = Math.max(j * cw - py, 0, py - (j + 1) * cw), d = Math.hypot(dx, dy), k = j * CHUNKS + i, ch = t.chunks.get(k); if (d > R * 1.3) { if (ch) this.dropChunk(t, k, ch); continue; } if (d > R) continue; const lod = d < M.detailMetres ? 0 : 1, J = this.job; if (J && J.t === t && J.k === k && J.lod === lod) continue; if (!ch || ch.stale || (ch.lod !== lod && !(ch.lod === 0 && d < M.detailMetres * 1.25))) want.push({ t, i, j, k, d, lod }); }
      if (!t.chunks.size && !t.wanted) this.dropTile(t);
    }
    this.queue = want.sort((a, b) => a.d - b.d);
    for (const t of [...this.tiles.values()].filter((t) => t.state === 'ready' && !t.wanted && !t.chunks.size).sort((a, b) => b.used - a.used).slice(8)) { this.dropTile(t); this.tiles.delete(t.key); }
  },
  dropChunk(t, k, ch) { ch.group.parent?.remove(ch.group); ch.group.traverse((o) => o.geometry?.dispose()); t.chunks.delete(k); },
  dropTile(t) { t.low = null; for (const [k, ch] of [...t.chunks]) this.dropChunk(t, k, ch); if (t.group) { this.root.remove(t.group); t.group = null; } },

  /* ---------- loading: memory, then the phone's cache, then the network ---------- */
  load(t) {
    if (this.fetching >= 2) return; t.state = 'loading'; this.fetching++;
    this.bytes(t.z, t.x, t.y).then((b) => this.prepare(b, t)).then((d) => { t.data = d; t.state = 'ready'; t.tries = 0; this.place(t); this.last.at = -1; this.version++; })
      .catch((e) => { t.state = 'error'; t.tries++; t.retryAt = this.t + Math.min(120, 4 * 2 ** t.tries); this.counters.failed++; this.lastError = String(e?.message || e); }).finally(() => { this.fetching--; this.last.at = -1; });
  },
  async prepare(bytes, t) {
    const o = { cells: 16, buildingDefaultMetres: HEIGHT.fallback }; if (!bytes?.length) return prepareTile(new Uint8Array(0), t.z, t.x, t.y, o);
    if (typeof Worker !== 'undefined' && this.workerOk !== false) { try { return await this.inWorker(bytes, t, o); } catch (e) { this.workerOk = false; } }
    await new Promise((r) => setTimeout(r, 0)); return prepareTile(bytes, t.z, t.x, t.y, o);
  },
  inWorker(bytes, t, cfg) {
    if (!this.worker) { this.worker = new Worker(new URL('./worldtile.js', import.meta.url), { type: 'module' }); this.wseq = 0; this.wwait = new Map(); this.worker.onmessage = (e) => { const w = this.wwait.get(e.data.id); if (!w) return; this.wwait.delete(e.data.id); e.data.error ? w.no(new Error(e.data.error)) : w.ok(e.data.tile); }; this.worker.onerror = (e) => { for (const w of this.wwait.values()) w.no(e); this.wwait.clear(); this.workerOk = false; }; }
    const id = ++this.wseq, copy = bytes.slice(); return new Promise((ok, no) => { this.wwait.set(id, { ok, no }); setTimeout(() => { if (this.wwait.delete(id)) no(new Error('slow worker')); }, 12000); this.worker.postMessage({ id, bytes: copy.buffer, z: t.z, x: t.x, y: t.y, cfg }, [copy.buffer]); });
  },
  async bytes(z, x, y) {
    if (this.loader) { const b = await this.loader(z, x, y); this.counters.fetched++; return b ? new Uint8Array(b) : null; }
    const key = `https://${NAME}-map.invalid/${z}/${x}/${y}`; let cache = null;
    try { cache = typeof caches !== 'undefined' ? await caches.open(NAME + '-map-v1') : null; } catch (e) { }
    if (cache) try { const hit = await cache.match(key), at = +(hit?.headers.get('x-saved') || 0); if (hit && Date.now() - at < M.keepDays * 864e5) { this.counters.cached++; return new Uint8Array(await hit.arrayBuffer()); } } catch (e) { }
    let r = await fetch(await this.tileUrl(z, x, y), { credentials: 'omit' });
    if (r.status === 404 && !M.tiles) { this.tj = null; try { localStorage.removeItem(NAME + '/map-source'); } catch (e) { } r = await fetch(await this.tileUrl(z, x, y), { credentials: 'omit' }); }   // the weekly tile set moved on
    if (r.status === 204 || r.status === 404) return null; if (!r.ok) throw new Error('map HTTP ' + r.status);
    let u = new Uint8Array(await r.arrayBuffer()); if (isGzip(u) && typeof DecompressionStream !== 'undefined') u = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    this.counters.fetched++; if (cache) try { await cache.put(key, new Response(u, { headers: { 'content-type': 'application/x-protobuf', 'x-saved': String(Date.now()) } })); if (++this.prunes % 10 === 1) { const ks = await cache.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - M.keepTiles))) await cache.delete(k); } } catch (e) { }
    return u;
  },
  async tileUrl(z, x, y) {
    let tpl = M.tiles;
    if (!tpl) { if (!this.tj) try { const s = JSON.parse(localStorage.getItem(NAME + '/map-source') || 'null'); if (s && Date.now() - s.at < 864e5) this.tj = s.url; } catch (e) { } if (!this.tj) { const r = await fetch(M.tilejson, { credentials: 'omit' }); if (!r.ok) throw new Error('map source HTTP ' + r.status); this.tj = (await r.json()).tiles?.[0]; if (!this.tj) throw new Error('no map source'); try { localStorage.setItem(NAME + '/map-source', JSON.stringify({ url: this.tj, at: Date.now() })); } catch (e) { } } tpl = this.tj; }
    return tpl.replace('{z}', z).replace('{x}', x).replace('{y}', y);
  },

  /* ---------- a tile in the world ---------- */
  place(t) { const F = this.F, m = this.at(tileLat(t.y, t.z), tileLon(t.x, t.z)), latc = tileLat(t.y + .5, t.z); t.mx = m.x; t.mz = m.z; t.fE = F.mE / (SPH * Math.cos(latc * DEG)); t.fN = F.mN / SPH; if (t.group) { t.group.position.set(m.x * S, 0, m.z * S); t.group.scale.set(t.fE, 1, t.fN); t.group.updateMatrixWorld(true); } },
  locate(x, z) { const { lat, lon } = this.toGeo(x, z), [fx, fy] = tileXY(lat, lon, M.zoom), t = this.tiles.get(`${M.zoom}/${Math.floor(fx)}/${Math.floor(fy)}`); return t && t.state === 'ready' ? { t, lx: (fx - t.x) * t.data.tileM, ly: (fy - t.y) * t.data.tileM } : null; },

  /* ---------- roads near a spot ---------- */
  grid(t) {
    if (t.grid) return t.grid; const L = t.data.lines, cell = 40, n = Math.ceil(t.data.tileM / cell) + 2, cells = new Map(), pad = 26;
    for (let li = 0; li < L.n; li++) { if (L.kind[li] <= LK.stream) continue; for (let i = L.ls[li]; i < L.ls[li + 1] - 1; i++) { const ax = L.pts[i * 2], ay = L.pts[i * 2 + 1], bx = L.pts[i * 2 + 2], by = L.pts[i * 2 + 3]; for (let gy = Math.floor((Math.min(ay, by) - pad) / cell); gy <= Math.floor((Math.max(ay, by) + pad) / cell); gy++) for (let gx = Math.floor((Math.min(ax, bx) - pad) / cell); gx <= Math.floor((Math.max(ax, bx) + pad) / cell); gx++) { const k = gy * n + gx; let c = cells.get(k); if (!c) cells.set(k, c = []); c.push(li, i); } } }
    return (t.grid = { cell, n, cells });
  },
  half(kind) { const k = LINE_KINDS[kind]; return WIDTH[k] / 2 + (this.maze && k !== 'rail' ? this.extraMetres + (k === 'path' ? 1 : 0) : 0); },
  /* metres from the edge of the nearest road or path (minus: on it), in tile metres. 26 = none near */
  clear(t, x, y) {
    const L = t.data.lines, g = this.grid(t), list = g.cells.get(Math.floor(y / g.cell) * g.n + Math.floor(x / g.cell)); let best = 26; if (!list) return best;
    for (let q = 0; q < list.length; q += 2) { const i = list[q + 1], k = L.kind[list[q]]; if (this.maze && k === LK.rail) continue; const ax = L.pts[i * 2], ay = L.pts[i * 2 + 1], vx = L.pts[i * 2 + 2] - ax, vy = L.pts[i * 2 + 3] - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))), d = Math.hypot(x - ax - vx * u, y - ay - vy * u) - this.half(k); if (d < best) best = d; } return best;
  },
  clearance(x, z) { const l = this.locate(x, z); return l ? this.clear(l.t, l.lx, l.ly) : 0; },
  /* open ground (parks, grass, sport), a building, or water? */
  inside(t, x, y) { const d = t.data, N = d.cells, c = Math.min(N - 1, Math.max(0, Math.floor(y / d.tileM * N))) * N + Math.min(N - 1, Math.max(0, Math.floor(x / d.tileM * N))); const hit = (I, P) => { for (let k = I.start[c]; k < I.start[c + 1]; k++) { const f = I.items[k], b = f * 4; if (x >= P.bb[b] && y >= P.bb[b + 1] && x <= P.bb[b + 2] && y <= P.bb[b + 3] && pip(P, f, x, y)) return true; } return false; }; return { building: hit(d.bldIndex, d.bld), water: hit(d.waterIndex, d.areas) }; },
  open(t, x, y) { const A = t.data.areas; if (!t.openList) t.openList = Array.from({ length: A.n }, (_, i) => i).filter((f) => ['park', 'grass', 'sport', 'wood', 'cemetery', 'farm'].includes(AREA_KINDS[A.kind[f]])); for (const f of t.openList) { const b = f * 4; if (x < A.bb[b] || y < A.bb[b + 1] || x > A.bb[b + 2] || y > A.bb[b + 3]) continue; if (pip(A, f, x, y)) return true; } return false; },
  free(x, z) { const l = this.locate(x, z); if (!l) return true; const i = this.inside(l.t, l.lx, l.ly); return !i.building && !i.water; },
  isOpen(x, z) { const l = this.locate(x, z); return l ? this.open(l.t, l.lx, l.ly) : false; },
  /* a random spot on a small street or path between r0 and r1 metres away, or null */
  streetSpot(x, z, r0, r1, rnd = Math.random) {
    const out = []; for (const t of this.tiles.values()) {
      if (t.state !== 'ready') continue; const L = t.data.lines, lx = (x - t.mx) / t.fE, ly = (z - t.mz) / t.fN; if (lx < -r1 || ly < -r1 || lx > t.data.tileM + r1 || ly > t.data.tileM + r1) continue;
      const g = this.grid(t); for (let gy = Math.floor((ly - r1) / g.cell); gy <= Math.floor((ly + r1) / g.cell); gy++) for (let gx = Math.floor((lx - r1) / g.cell); gx <= Math.floor((lx + r1) / g.cell); gx++) { const list = g.cells.get(gy * g.n + gx); if (!list) continue; for (let q = 0; q < list.length; q += 2) { const k = L.kind[list[q]]; if (k < LK.path || k > LK.tertiary) continue; const i = list[q + 1], u = rnd(), px = L.pts[i * 2] * (1 - u) + L.pts[i * 2 + 2] * u, py = L.pts[i * 2 + 1] * (1 - u) + L.pts[i * 2 + 3] * u, d = Math.hypot(px - lx, py - ly); if (d >= r0 && d <= r1) out.push([t.mx + px * t.fE, t.mz + py * t.fN]); } }
    }
    return out.length ? out[Math.floor(rnd() * out.length)] : null;
  },
  hubs(x, z, r) { const out = []; for (const t of this.tiles.values()) for (const ch of t.chunks.values()) { if (!ch.hubs) continue; for (const h of ch.hubs) { const hx = t.mx + h[0] * t.fE, hz = t.mz + h[1] * t.fN, d = Math.hypot(hx - x, hz - z); if (d < r) out.push({ x: hx, z: hz, d, size: h[2], tall: h[3], seed: h[4] }); } } return out.sort((a, b) => a.d - b.d); },
  torches(x, z, r) { const out = []; for (const t of this.tiles.values()) for (const ch of t.chunks.values()) for (const h of ch.torches || []) { const hx = t.mx + h[0] * t.fE, hz = t.mz + h[1] * t.fN, d = Math.hypot(hx - x, hz - z); if (d < r) out.push([hx, hz, h[2], h[3], h[4], d]); } return out.sort((a, b) => a[5] - b[5]); },

  /* =====================================================================
     ONE SQUARE. Flat layers first (ground, kerbs, roads: painted in order,
     no depth), then everything that stands.
     ===================================================================== */
  /* a list of small steps: every `yield` is a place where drawing may pause until the next frame */
  *build(t, ci, cj, lod) {
    const d = t.data, cw = d.tileM / CHUNKS, x0 = ci * cw, y0 = cj * cw, x1 = x0 + cw, y1 = y0 + cw, P = this.pal, maze = this.maze, X = (v) => (v - x0) * S, Z = (v) => (v - y0) * S;
    const areas = new Ground(), kerbs = new Ground(), roads = new Ground(), solid = new Solid(), hubs = [], torches = [], deco = [], lows = [], clears = this.clearsOf(t), stands = (ax, ay, bx, by, r) => { if (clears.length && this.hits(clears, ax, ay, bx, by, r)) return false; deco.push([ax, ay, bx, by, r]); return true; };
    { const o = .6; areas.pat = maze ? 0 : 2; areas.tri(X(x0 - o), Z(y0 - o), X(x1 + o), Z(y0 - o), X(x1 + o), Z(y1 + o), P.ground); areas.tri(X(x0 - o), Z(y0 - o), X(x1 + o), Z(y1 + o), X(x0 - o), Z(y1 + o), P.ground); }
    this.runs(t); yield; this.grid(t); yield;
    // areas, clipped to the square
    const A = d.areas, list = [], woods = []; for (let f = 0; f < A.n; f++) { const b = f * 4; if (A.bb[b] > x1 || A.bb[b + 2] < x0 || A.bb[b + 1] > y1 || A.bb[b + 3] < y0) continue; list.push(f); } list.sort((a, b) => A.kind[a] - A.kind[b] || a - b);
    for (const f of list) {
      const kind = AREA_KINDS[A.kind[f]], rings = [], b = f * 4, whole = A.bb[b] >= x0 && A.bb[b + 2] <= x1 && A.bb[b + 1] >= y0 && A.bb[b + 3] <= y1; areas.pat = maze && ['residential', 'commercial', 'paved', 'industrial'].includes(kind) ? 0 : PAT[kind] || 0;
      for (let r = A.fr[f]; r < A.fr[f + 1]; r++) { let ring = Array.from(A.pts.subarray(A.rs[r] * 2, A.rs[r + 1] * 2)); if (!whole) ring = clipRing(ring, x0, y0, x1, y1); if (!ring) { if (r === A.fr[f]) break; continue; } rings.push(ring); } if (!rings.length) continue;
      const contour = vec2s(rings[0]), holes = rings.slice(1).map(vec2s).filter((h) => h.length >= 3), all = contour.concat(...holes); let faces; try { faces = THREE.ShapeUtils.triangulateShape(contour, holes); } catch (e) { continue; }
      for (const [i, j, k] of faces) areas.tri(X(all[i].x), Z(all[i].y), X(all[j].x), Z(all[j].y), X(all[k].x), Z(all[k].y), P[kind] || P.ground); yield;
      if (lod === 0 && TREES[kind]) woods.push({ f, kind });
    }
    // roads: kerb, road, painted marks
    const L = d.lines, runs = this.runs(t)[cj * CHUNKS + ci] || [], rr = [];
    const disc = (g, x, y, r, col) => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832, b = (i + 1) / 9 * 6.2832; g.tri(X(x), Z(y), X(x + Math.cos(a) * r), Z(y + Math.sin(a) * r), X(x + Math.cos(b) * r), Z(y + Math.sin(b) * r), col); } };
    const ribbon = (g, p, h, col) => { let px = null, py = null; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], ay = p[i + 1], dx = p[i + 2] - ax, dy = p[i + 3] - ay, l = Math.hypot(dx, dy); if (l < 1e-3) continue; const nx = -dy / l * h, ny = dx / l * h, bx = ax + dx, by = ay + dy; g.tri(X(ax + nx), Z(ay + ny), X(bx + nx), Z(by + ny), X(bx - nx), Z(by - ny), col); g.tri(X(ax + nx), Z(ay + ny), X(bx - nx), Z(by - ny), X(ax - nx), Z(ay - ny), col); if (px != null && (px * dx + py * dy) / l < .985) disc(g, ax, ay, h, col); px = dx / l; py = dy / l; } disc(g, p[0], p[1], h, col); disc(g, p[p.length - 2], p[p.length - 1], h, col); };
    for (const [li, s, e] of runs) { const k = L.kind[li], p = L.pts.subarray(s * 2, (e + 1) * 2); if (k <= LK.stream) { areas.pat = 1; ribbon(areas, p, WIDTH[LINE_KINDS[k]] / 2, P.river); continue; } if (maze && k === LK.rail) continue; rr.push({ k, p, li, s, bridge: L.flag[li] & 1 }); }
    rr.sort((a, b) => a.k - b.k);
    for (const r of rr) { const h = this.half(r.k), name = LINE_KINDS[r.k], small = r.k <= LK.track; if (!small || maze) { kerbs.pat = 4; ribbon(kerbs, r.p, h + (maze ? .5 : r.k === LK.service ? 1 : 2.1), P.kerb); } roads.pat = small ? 6 : 3; ribbon(roads, r.p, h, P.fill[name]); }
    if (lod === 0 && !maze) { roads.pat = 5; for (const r of rr) { if (r.k < LK.minor) continue; const big = r.k >= LK.tertiary, every = big ? 9 : 13, len = big ? 2.4 : 1.8; this.walk(r.p, every, (x, y, ux, uy) => { const nx = -uy * .14, ny = ux * .14, ax = x - ux * len, ay = y - uy * len, bx = x + ux * len, by = y + uy * len; roads.tri(X(ax + nx), Z(ay + ny), X(bx + nx), Z(by + ny), X(bx - nx), Z(by - ny), P.paint); roads.tri(X(ax + nx), Z(ay + ny), X(bx - nx), Z(by - ny), X(ax - nx), Z(ay - ny), P.paint); }); } }
    yield; let count = 0;
    // buildings whose middle is in this square
    const B = d.bld, mine = [], top3 = (m) => Math.max(HEIGHT.min, Math.min(HEIGHT.max, (m <= HEIGHT.cap ? m : HEIGHT.cap + (m - HEIGHT.cap) * HEIGHT.above) * HEIGHT.perMetre));
    for (let f = 0; f < B.n; f++) {
      const b = f * 4, mx = (B.bb[b] + B.bb[b + 2]) / 2, my = (B.bb[b + 1] + B.bb[b + 3]) / 2; if (mx < x0 || mx >= x1 || my < y0 || my >= y1) continue; mine.push(f); if (++count % 6 === 0) yield;
      const s0 = B.rs[B.fr[f]], e0 = B.rs[B.fr[f] + 1], o = B.pts.subarray(s0 * 2, e0 * 2); let area = 0; for (let i = 0; i < o.length; i += 2) { const j = (i + 2) % o.length; area += o[i] * o[j + 1] - o[j] * o[i + 1]; } area = Math.abs(area / 2); if (area < 9 || (lod && area < 45)) continue;
      const h1 = hash2(t.x * 31 + f, t.y), h2 = hash2(t.y * 17 + f, t.x, 3), hM = B.ex[0][f], base = B.ex[1][f] > 0 ? top3(B.ex[1][f]) : 0, tall = hM >= 20; let top = Math.max(base + .3, top3(hM));
      if (maze) { const [a, c] = P.blockHeight; top = a + (c - a) * Math.min(1, .25 * h1 + top / 9); }
      const wall = maze ? P.blocks[Math.floor(h1 * P.blocks.length)] : tall ? P.towers[Math.floor(h1 * P.towers.length)] : P.walls[Math.floor(h1 * P.walls.length)], roof = maze ? P.blockTops[Math.floor(h2 * P.blockTops.length)] : tall ? P.towerRoofs[Math.floor(h2 * P.towerRoofs.length)] : P.roofs[Math.floor(h2 * P.roofs.length)], wk = maze ? 6 : 0;
      solid.thing(X(mx), Z(my), h2, top); hubs.push([mx, my, Math.sqrt(area), top, h2]);
      for (let r = B.fr[f]; r < B.fr[f + 1]; r++) { const s = B.rs[r], e = B.rs[r + 1]; let ar = 0; for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; ar += B.pts[i * 2] * B.pts[j * 2 + 1] - B.pts[j * 2] * B.pts[i * 2 + 1]; } const sg = Math.sign(ar) || 1; let along = 0;
        for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s, ax = B.pts[i * 2], ay = B.pts[i * 2 + 1], bx = B.pts[j * 2], by = B.pts[j * 2 + 1], dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); if (l < 1e-3) continue; const n = Math.max(1, Math.round(l / 3.1)), u0 = maze ? along : -h2 * 7 * 3.1, u1 = maze ? along + l : u0 + n * 3.1; along += l; solid.quad([X(ax), base, Z(ay)], [X(bx), base, Z(by)], [X(bx), top, Z(by)], [X(ax), top, Z(ay)], wall, sg * dy, 0, -sg * dx, wk, [u0, base], [u1, base], [u1, top], [u0, top]); } }
      if (!maze && this.pitched(B, f, area, top, roof, wall, solid, X, Z, h1, lod)) continue;
      const contour = vec2s(o), holes = []; for (let r = B.fr[f] + 1; r < B.fr[f + 1]; r++) holes.push(vec2s(B.pts.subarray(B.rs[r] * 2, B.rs[r + 1] * 2))); const all = contour.concat(...holes); let faces = []; try { faces = THREE.ShapeUtils.triangulateShape(contour, holes); } catch (e) { }
      for (const [i, j, k] of faces) solid.tri([X(all[i].x), top, Z(all[i].y)], [X(all[j].x), top, Z(all[j].y)], [X(all[k].x), top, Z(all[k].y)], roof, 0, 1, 0, maze ? 7 : 3);
      if (lod === 0) { // a rim round flat roofs, and a hut or two on big ones
        for (let i = 0; i < contour.length; i++) { const a = contour[i], c = contour[(i + 1) % contour.length], l = a.distanceTo(c); if (l < 1.2) continue; const ux = (c.x - a.x) / l, uy = (c.y - a.y) / l; solid.box(X((a.x + c.x) / 2), Z((a.y + c.y) / 2), ux, uy, l * S / 2, maze ? .11 : .06, top - .02, top + (maze ? .2 : .13), maze ? roof : tint(wall, .94), maze ? tint(roof, 1.12) : tint(wall, 1.05), maze ? 6 : 3, maze ? 7 : 3); }
        if (area > 130 && pip(B, f, mx, my)) { const s = Math.min(.9, Math.sqrt(area) * S * .16); solid.box(X(mx), Z(my), Math.cos(h1 * 6), Math.sin(h1 * 6), s, s * .7, top, top + (maze ? .5 : .35), maze ? wall : tint(roof, .9), maze ? roof : tint(roof, 1.1), maze ? 6 : 3, maze ? 7 : 3); }
      }
    }
    const taken = (x, y, pad) => mine.some((f) => { const b = f * 4; return x > B.bb[b] - pad && x < B.bb[b + 2] + pad && y > B.bb[b + 1] - pad && y < B.bb[b + 3] + pad && (pad > 1.5 || pip(B, f, x, y)); });
    if (lod === 0) { if (maze) yield* this.walls(t, rr, x0, y0, x1, y1, solid, X, Z, torches, taken, stands, lows); else yield* this.street(t, rr, solid, X, Z, taken, stands); if (woods.length) yield* this.plant(t, woods, x0, y0, x1, y1, taken, solid, X, Z, stands); }
    yield;
    // assemble
    const g = new THREE.Group(), MT = materials(), add = (geo, mat, order, y) => { if (!geo) return; const m = new THREE.Mesh(geo, mat); m.renderOrder = order; m.position.y = y; m.matrixAutoUpdate = false; m.updateMatrix(); if (mat === MT.solid) { m.castShadow = lod === 0; m.customDepthMaterial = MT.depth; m.receiveShadow = true; } else m.receiveShadow = true; g.add(m); };
    g.position.set(x0 * S, 0, y0 * S); add(areas.geometry(), MT.flat, -8, -.02); yield; add(kerbs.geometry(), MT.flat, -7, -.02); yield; add(roads.geometry(), MT.flat, -6, -.02); yield; const solidTris = solid.tris; add(yield* solid.geometry(), MT.solid, 0, 0);
    return { group: g, lod, hubs, torches, deco, lows, tris: solidTris + areas.tris + kerbs.tris + roads.tris };
  },
  /* call fn(x, y, ux, uy, n) every `every` metres along a line */
  walk(p, every, fn, start = every / 2) { let carry = start, n = 0; for (let i = 0; i + 3 < p.length; i += 2) { const ax = p[i], ay = p[i + 1], dx = p[i + 2] - ax, dy = p[i + 3] - ay, l = Math.hypot(dx, dy); if (l < 1e-3) continue; const ux = dx / l, uy = dy / l; while (carry < l) { fn(ax + ux * carry, ay + uy * carry, ux, uy, n++); carry += every; } carry -= l; } },
  /* every line cut into runs by the square their middles fall in */
  runs(t) {
    if (t.runs) return t.runs; const L = t.data.lines, cw = t.data.tileM / CHUNKS, out = [];
    for (let li = 0; li < L.n; li++) { let cur = -2, start = 0; for (let i = L.ls[li]; i < L.ls[li + 1] - 1; i++) { const ci = Math.floor((L.pts[i * 2] + L.pts[i * 2 + 2]) / 2 / cw), cj = Math.floor((L.pts[i * 2 + 1] + L.pts[i * 2 + 3]) / 2 / cw), k = ci < 0 || cj < 0 || ci >= CHUNKS || cj >= CHUNKS ? -1 : cj * CHUNKS + ci; if (k !== cur) { if (cur >= 0) (out[cur] ||= []).push([li, start, i]); cur = k; start = i; } } if (cur >= 0) (out[cur] ||= []).push([li, start, L.ls[li + 1] - 1]); }
    return (t.runs = out);
  },
  /* a hipped or gabled roof on a small near-rectangle, with a chimney. false if it isn't one */
  pitched(B, f, area, top, roof, wall, solid, X, Z, pick, lod) {
    if (B.fr[f + 1] - B.fr[f] !== 1 || area > 340 || area < 12) return false; const s = B.rs[B.fr[f]], e = B.rs[B.fr[f] + 1]; if (e - s !== 4 && !(e - s === 5)) return false; const n = 4;
    const p = Array.from({ length: n }, (_, i) => [B.pts[(s + i) * 2], B.pts[(s + i) * 2 + 1]]), D = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), l0 = D(p[0], p[1]), l1 = D(p[1], p[2]); if (area / (l0 * l1) < .9 || area / (l0 * l1) > 1.1) return false;
    let [a, b, c, d] = l0 >= l1 ? p : [p[1], p[2], p[3], p[0]]; const long = Math.max(l0, l1), short = Math.min(l0, l1), ux = (b[0] - a[0]) / long, uy = (b[1] - a[1]) / long, cx = (a[0] + c[0]) / 2, cy = (a[1] + c[1]) / 2;
    const over = .5; [a, b, c, d] = [a, b, c, d].map((q) => { const vx = q[0] - cx, vy = q[1] - cy, l = Math.hypot(vx, vy); return [q[0] + vx / l * over, q[1] + vy / l * over]; });   // eaves
    const gable = pick > .5, ins = gable ? 0 : Math.min(short / 2, long / 2 - .01), m1 = [(b[0] + c[0]) / 2 - ux * ins, (b[1] + c[1]) / 2 - uy * ins], m0 = [(d[0] + a[0]) / 2 + ux * ins, (d[1] + a[1]) / 2 + uy * ins], rh = top + short * .47 * S, V = (q, y) => [X(q[0]), y, Z(q[1])], ea = top - .05, sl = rh - ea;
    const face = (q0, q1, r1, r0) => { const mx = (q0[0] + q1[0]) / 2 - cx, my = (q0[1] + q1[1]) / 2 - cy; solid.quad(V(q0, ea), V(q1, ea), V(r1, rh), V(r0, rh), roof, mx, 1, my, 1, [0, 0], [long, 0], [long - ins, sl], [ins, sl]); };
    face(a, b, m1, m0); face(c, d, m0, m1); const end = (q0, q1, r) => { const mx = (q0[0] + q1[0]) / 2 - cx, my = (q0[1] + q1[1]) / 2 - cy; solid.tri(V(q0, ea), V(q1, ea), V(r, rh), gable ? wall : roof, mx, gable ? 0 : 1, my, gable ? 3 : 1, [0, 0], [short, 0], [short / 2, sl]); }; end(b, c, m1); end(d, a, m0);
    if (lod === 0 && pick * 7 % 1 > .35) { const k = .22 + .5 * (pick * 13 % 1), x = m0[0] + (m1[0] - m0[0]) * k, y = m0[1] + (m1[1] - m0[1]) * k; solid.box(X(x), Z(y), ux, uy, .13, .1, rh - .25, rh + .26, tint(wall, .82), tint(wall, .6)); }
    return true;
  },
  /* the normal world's street: lamps, parked cars, trees on the verge */
  *street(t, rr, solid, X, Z, taken, stands) {
    const P = this.pal; let cars = 0, trees = 0, lamps = 0;
    for (const r of rr) {
      if (r.bridge || r.k < LK.service || r.k > LK.secondary) continue; yield; const h = this.half(r.k), id = r.li * 7 + r.s;
      if (r.k >= LK.minor) this.walk(r.p, 34, (x, y, ux, uy, n) => { if (lamps > 60) return; const s = n % 2 ? 1 : -1, lx = x - uy * s * (h + 1.1), ly = y + ux * s * (h + 1.1); if (this.clear(t, lx, ly) < .6 || taken(lx, ly, .5) || !stands(lx, ly, lx, ly, 1.5)) return; lamps++; const a = X(lx), b = Z(ly), dx = uy * s, dy = -ux * s, m = [.27, .3, .36]; solid.thing(a, b, hash2(lx, ly), 1.9); solid.cone(a, b, .06, .035, 0, 1.75, 5, m); solid.box(a + dx * .2, b + dy * .2, dx, dy, .24, .035, 1.72, 1.79, m, m); solid.box(a + dx * .4, b + dy * .4, dx, dy, .12, .07, 1.64, 1.72, [1, .86, .5], m, 5, 3); });
      if (r.k === LK.minor || r.k === LK.tertiary) this.walk(r.p, 13, (x, y, ux, uy, n) => { const q = hash2(id + n * 3, r.li, 5); if (cars > 46 || q > .3) return; const s = q < .15 ? 1 : -1, cx = x - uy * s * (h - 1.15), cy = y + ux * s * (h - 1.15); if (this.clear(t, cx - uy * s * 1.6, cy + ux * s * 1.6) < .2 || !stands(cx - ux * 2, cy - uy * 2, cx + ux * 2, cy + uy * 2, 1.4)) return; cars++; this.car(solid, X(cx), Z(cy), ux * s, uy * s, P.cars[Math.floor(q * 997) % P.cars.length], q); });
      this.walk(r.p, 15, (x, y, ux, uy, n) => { const q = hash2(id + n, r.li, 9); if (trees > 70 || q > .5) return; const s = q < .25 ? 1 : -1, o = h + 3.1 + q * 4, tx = x - uy * s * o, ty = y + ux * s * o; if (this.clear(t, tx, ty) < 2.4 || taken(tx, ty, 2) || !stands(tx, ty, tx, ty, 3.6 * (.62 + q * .8) + .6)) return; trees++; this.tree(solid, X(tx), Z(ty), .62 + q * .8, false, hash2(tx, ty)); }, 7);
    }
  },
  car(solid, x, z, ux, uz, col, q) { solid.thing(x, z, q * 3 % 1, .55); const dk = [.1, .11, .15], gl = [.32, .5, .62]; solid.box(x, z, ux, uz, .42, .185, .07, .27, col, col); solid.box(x - ux * .04, z - uz * .04, ux, uz, .235, .16, .27, .43, gl, col, 4, 3); for (const a of [-.26, .26]) solid.box(x + ux * a, z + uz * a, ux, uz, .075, .2, 0, .15, dk, dk); solid.box(x + ux * .415, z + uz * .415, ux, uz, .012, .14, .16, .22, [1, .95, .75], col, 5, 3); solid.box(x - ux * .415, z - uz * .415, ux, uz, .012, .14, .16, .22, [.9, .15, .12], col, 5, 3); },
  tree(solid, x, z, k, pine, h) {
    const P = this.pal, H = (pine ? 2.6 : 2) * k; solid.thing(x, z, h, H); solid.cone(x, z, .13 * k, .08 * k, 0, .95 * k, 5, P.trunk);
    if (pine) { solid.cone(x, z, .74 * k, .28 * k, .5 * k, 1.35 * k, 7, P.pine, 2); solid.cone(x, z, .58 * k, .12 * k, 1.1 * k, 1.95 * k, 7, tint(P.pine, 1.12), 2); solid.cone(x, z, .4 * k, .001, 1.7 * k, 2.6 * k, 7, tint(P.pine, 1.25), 2); return; }
    const c = P.leaf[Math.floor(h * 97) % P.leaf.length], a = h * 40; solid.ball(x, 1.3 * k, z, .68 * k, .62 * k, c); solid.ball(x + Math.cos(a) * .4 * k, 1.05 * k, z + Math.sin(a) * .4 * k, .45 * k, .4 * k, tint(c, .9)); if (h > .4) solid.ball(x - Math.cos(a) * .34 * k, 1.58 * k, z - Math.sin(a) * .3 * k, .42 * k, .38 * k, tint(c, 1.12));
  },
  *plant(t, woods, x0, y0, x1, y1, taken, solid, X, Z, stands) {
    const A = t.data.areas; let n = 0; for (const { f, kind } of woods) { const step = Math.sqrt(1e4 / TREES[kind]), b = f * 4, gx0 = Math.max(x0, A.bb[b]), gy0 = Math.max(y0, A.bb[b + 1]), gx1 = Math.min(x1, A.bb[b + 2]), gy1 = Math.min(y1, A.bb[b + 3]);
      for (let gy = Math.floor(gy0 / step) * step; gy < gy1; gy += step) { yield; for (let gx = Math.floor(gx0 / step) * step; gx < gx1; gx += step) { if (n >= MAX_TREES) return; const hx = hash2(Math.round(gx * 10), Math.round(gy * 10), 7), hy = hash2(Math.round(gy * 10), Math.round(gx * 10), 13), x = gx + hx * step, y = gy + hy * step; if (x < x0 || x >= x1 || y < y0 || y >= y1 || !pip(A, f, x, y) || this.clear(t, x, y) < 2.2 || taken(x, y, 2) || this.inside(t, x, y).water || !stands(x, y, x, y, 3.6 * (.85 + hx * .6) + .6)) continue; this.tree(solid, X(x), Z(y), .85 + hx * .6, kind === 'wood' && hy > .4, hy); n++; } } }
  },
  /* Floor 1's stone: a wall down both sides of every corridor, and a labyrinth in the blocks between. Drawings only: anyone can walk through them */
  *walls(t, rr, x0, y0, x1, y1, solid, X, Z, torches, taken, stands, lows) {
    const P = this.pal, [lo, hi] = P.wallHeight, wallAt = (x, y, ux, uy, len, thick, h, seed) => { const w = P.wall[Math.floor(seed * 97) % P.wall.length], a = X(x), b = Z(y); solid.thing(a, b, seed, h); lows.push([x, y, ux, uy, len / 2]); solid.box(a, b, ux, uy, len * S / 2, thick * S / 2, 0, h, w, P.wallTop, 6, 7, x + y); solid.box(a, b, ux, uy, len * S / 2 + .02, thick * S / 2 + .045, h, h + .13, tint(P.wallTop, .92), P.wallTop, 6, 7, x - y); };
    for (const r of rr) { if (r.bridge) continue; yield; const h = this.half(r.k), step = 7; this.walk(r.p, step, (x, y, ux, uy, n) => { for (const s of [1, -1]) {
      const nx = -uy * s, ny = ux * s, cx = x + nx * (h + 1.5), cy = y + ny * (h + 1.5), sd = hash2(cx * 3, cy * 3, 2); if (cx < 2 || cy < 2 || cx > t.data.tileM - 2 || cy > t.data.tileM - 2) continue;
      if (this.clear(t, cx, cy) < .75 || this.clear(t, cx + ux * step * .5, cy + uy * step * .5) < .55 || this.clear(t, cx - ux * step * .5, cy - uy * step * .5) < .55 || taken(cx, cy, .4)) continue;
      const open = this.open(t, cx, cy); if (open && sd > .3) continue; if (!stands(cx - ux * step * .5, cy - uy * step * .5, cx + ux * step * .5, cy + uy * step * .5, 1.5)) continue; const broken = sd < .1 || open; wallAt(cx, cy, ux, uy, step + .15, 2.1, broken ? lo * .45 : lo + (hi - lo) * sd, sd);
      if (!broken && (n + (s > 0 ? 0 : 2)) % 4 === 0) torches.push([cx - nx * 1.25, cy - ny * 1.25, lo * .72, -nx, -ny]); } }); }
    const C = 13; for (let j = Math.floor(y0 / C); j < y1 / C; j++) for (let i = Math.floor(x0 / C); i < x1 / C; i++) { if (i % 6 === 0) yield;
      const q = hash2(i + t.x * 160, j + t.y * 160, 4), gx = i * C, gy = j * C; for (const [on, ux, uy] of [[q > .5, 1, 0], [q <= .5, 0, 1], [q > .3 && q < .42, 1, 0]]) { if (!on) continue; const cx = gx + ux * C / 2, cy = gy + uy * C / 2, sd = hash2(cx, cy, 6);
        if (cx < x0 || cy < y0 || cx >= x1 || cy >= y1) continue; if (this.clear(t, cx, cy) < 3.4) continue; if (this.clear(t, gx, gy) < 2.6 || this.clear(t, gx + ux * C, gy + uy * C) < 2.6) continue; if (taken(cx, cy, 1) || taken(gx + ux * 2, gy + uy * 2, 1) || taken(gx + ux * (C - 2), gy + uy * (C - 2), 1) || this.open(t, cx, cy) || this.inside(t, cx, cy).water || !stands(cx - ux * 7.5, cy - uy * 7.5, cx + ux * 7.5, cy + uy * 7.5, 1.4)) continue;
        wallAt(cx, cy, ux, uy, C + 1.9, 1.9, sd < .14 ? lo * .4 : lo * .8 + (hi - lo) * sd, sd); } }
  },

  /* what's at a spot (for safe places). null: the tile isn't here yet · { failed: true }: it can't be loaded */
  probe(lat, lon) {
    const [fx, fy] = tileXY(lat, lon, M.zoom), tx = Math.floor(fx), ty = Math.floor(fy), t = this.square(tx, ty); if (!t || t.failed) return t;
    const d = t.data, x = (fx - tx) * d.tileM, y = (fy - ty) * d.tileM, A = d.areas, areas = new Set(); for (let f = 0; f < A.n; f++) { const b = f * 4; if (x < A.bb[b] || y < A.bb[b + 1] || x > A.bb[b + 2] || y > A.bb[b + 3]) continue; if (pip(A, f, x, y)) areas.add(AREA_KINDS[A.kind[f]]); }
    const out = { ...this.inside(t, x, y), areas, rail: Infinity, path: Infinity, track: Infinity, road: Infinity, big: Infinity, edge: Math.min(x, y, d.tileM - x, d.tileM - y), empty: !A.n && !d.lines.n && !d.bld.n }, L = d.lines, g = this.grid(t), list = g.cells.get(Math.floor(y / g.cell) * g.n + Math.floor(x / g.cell)) || [];
    for (let q = 0; q < list.length; q += 2) { const i = list[q + 1], ax = L.pts[i * 2], ay = L.pts[i * 2 + 1], vx = L.pts[i * 2 + 2] - ax, vy = L.pts[i * 2 + 3] - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))), dd = Math.hypot(x - ax - vx * u, y - ay - vy * u), kind = LINE_KINDS[L.kind[list[q]]], k = kind === 'rail' ? 'rail' : kind === 'path' ? 'path' : kind === 'track' ? 'track' : 'road'; if (dd < out[k]) out[k] = dd; if (['primary', 'trunk', 'motorway'].includes(kind) && dd < out.big) out.big = dd; }
    return out;
  },
  stats() { let tris = 0, chunks = 0; for (const t of this.tiles.values()) for (const c of t.chunks.values()) { tris += c.tris; chunks++; } return { tiles: [...this.tiles.values()].map((t) => t.state).join(), chunks, tris, waiting: this.queue.length + (this.job ? 1 : 0), ...this.counters, lastError: this.lastError }; },
};
