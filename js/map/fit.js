/* =====================================================================
   FIT: finds open ground for a whole model, not just for its middle.
   What needs how much room: content/map-things.js (docs/MAP-THINGS.md).

     survey(world, lat, lon)      everything solid around a spot, or undefined
                                  while a map square there is still loading
     fitThing(area, thing, safe)  { lat, lon, turn, size, open } or null; stops now and then
                                  (a generator), so a slow phone can do it in small steps
     fitRound(area, radii, safe)  the same for something that turns around
     besideThing(area, ...)       a round patch next to a thing, not in front of its door

   Everything is worked out in the map square's own metres, from map data
   alone. So every phone gets the same answer, whenever and in whatever
   order the squares load. It waits for neighbouring squares too, because
   their buildings can reach over the edge.
   `world.square(tx, ty)` gives { data }, { failed: true } or null (loading).
   No three.js here: tools/check.mjs and the tests run it as it is.
   ===================================================================== */
import { LINE_KINDS, AREA_KINDS, tileLat, tileLon, tileMetres, pip } from './worldtile.js';
export const ROAD_WIDTH = { river: 10, stream: 3.5, rail: 2.4, path: 3, track: 3.6, service: 5, minor: 8, tertiary: 10, secondary: 12, primary: 13, trunk: 15, motorway: 17 };   // metres, a little wider than real so they read at a glance
const DEG = Math.PI / 180, UNIT = 5, REACH = 62, OVER = 45;   // one 3D unit = 5 m; how far a survey looks; how far a neighbour's building can reach over the edge
const KEEP = { river: 2, stream: 1, rail: 6, trunk: 8, motorway: 12, primary: 1.5 }, WATER = AREA_KINDS.indexOf('water');   // extra metres to stay away from some lines
const tileXY = (lat, lon, z) => { const n = 2 ** z, la = lat * DEG; return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n]; };

/* ---------- what stands around a spot ---------- */
export function survey(world, lat, lon) {
  const z = world.zoom, [fx, fy] = tileXY(lat, lon, z), TX = Math.floor(fx), TY = Math.floor(fy), tm = tileMetres(z, TY), px = (fx - TX) * tm, py = (fy - TY) * tm, far = REACH + OVER;
  const A = { z, TX, TY, tm, px, py, walls: [], shapes: [], shores: [], ponds: [], lines: [], failed: false }; let wait = false; const near = [];
  for (let ty = Math.floor((py - far) / tm); ty <= Math.floor((py + far) / tm); ty++) for (let tx = Math.floor((px - far) / tm); tx <= Math.floor((px + far) / tm); tx++) { const t = world.square(TX + tx, TY + ty); if (!t) wait = true; else if (t.failed) A.failed = true; else near.push([t.data, tx * tm - px, ty * tm - py]); }
  if (wait) return undefined;
  for (const [d, ox, oy] of near) {
    const k = tm / d.tileM, X = (v) => v * k + ox, Y = (v) => v * k + oy, inView = (P, f) => { const b = f * 4; return X(P.bb[b]) < REACH && X(P.bb[b + 2]) > -REACH && Y(P.bb[b + 1]) < REACH && Y(P.bb[b + 3]) > -REACH; };
    const edges = (P, f, out) => { for (let r = P.fr[f]; r < P.fr[f + 1]; r++) { const s = P.rs[r], e = P.rs[r + 1]; let ar = 0; for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s; ar += P.pts[i * 2] * P.pts[j * 2 + 1] - P.pts[j * 2] * P.pts[i * 2 + 1]; } const sg = (Math.sign(ar) || 1) * (r > P.fr[f] ? -1 : 1);
      for (let i = s; i < e; i++) { const j = i + 1 < e ? i + 1 : s, ax = X(P.pts[i * 2]), ay = Y(P.pts[i * 2 + 1]), bx = X(P.pts[j * 2]), by = Y(P.pts[j * 2 + 1]), l = Math.hypot(bx - ax, by - ay); if (l < .01 || Math.min(ax, bx) > REACH || Math.max(ax, bx) < -REACH || Math.min(ay, by) > REACH || Math.max(ay, by) < -REACH) continue; out.push([ax, ay, bx, by, sg * (by - ay) / l, -sg * (bx - ax) / l, l]); } } };
    const shape = (P, f) => ({ in: (x, y) => { const u = (x - ox) / k, v = (y - oy) / k, b = f * 4; return u >= P.bb[b] && u <= P.bb[b + 2] && v >= P.bb[b + 1] && v <= P.bb[b + 3] && pip(P, f, u, v); } });
    for (let f = 0; f < d.bld.n; f++) if (inView(d.bld, f)) { edges(d.bld, f, A.walls); A.shapes.push(shape(d.bld, f)); }
    for (let f = 0; f < d.areas.n; f++) if (d.areas.kind[f] === WATER && inView(d.areas, f)) { edges(d.areas, f, A.shores); A.ponds.push(shape(d.areas, f)); }
    const L = d.lines; for (let li = 0; li < L.n; li++) { const kind = LINE_KINDS[L.kind[li]], half = ROAD_WIDTH[kind] / 2; for (let i = L.ls[li]; i < L.ls[li + 1] - 1; i++) { const ax = X(L.pts[i * 2]), ay = Y(L.pts[i * 2 + 1]), bx = X(L.pts[i * 2 + 2]), by = Y(L.pts[i * 2 + 3]); if (Math.min(ax, bx) > REACH || Math.max(ax, bx) < -REACH || Math.min(ay, by) > REACH || Math.max(ay, by) < -REACH) continue; A.lines.push([ax, ay, bx, by, half, KEEP[kind] ?? .25, kind]); } }
  }
  return A;
}
/* metres in the survey -> a real place */
export const placeOf = (A, x, y) => ({ lat: tileLat(A.TY + (A.py + y) / A.tm, A.z), lon: tileLon(A.TX + (A.px + x) / A.tm, A.z) });

/* ---------- geometry ---------- */
const toSeg = (x, y, s) => { const vx = s[2] - s[0], vy = s[3] - s[1], u = Math.max(0, Math.min(1, ((x - s[0]) * vx + (y - s[1]) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - s[0] - vx * u, y - s[1] - vy * u); };
/* does the line a-b touch the upright box x0..x1, z0..z1? */
function cuts(ax, az, bx, bz, x0, x1, z0, z1) { let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az; for (const [p, q] of [[-dx, ax - x0], [dx, x1 - ax], [-dz, az - z0], [dz, z1 - az]]) { if (p === 0) { if (q < 0) return false; } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } } } return true; }
const boxPoint = (x, z, x0, x1, z0, z1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
export function boxLine(ax, az, bx, bz, x0, x1, z0, z1) { if (cuts(ax, az, bx, bz, x0, x1, z0, z1)) return 0; const s = [ax, az, bx, bz]; return Math.min(boxPoint(ax, az, x0, x1, z0, z1), boxPoint(bx, bz, x0, x1, z0, z1), toSeg(x0, z0, s), toSeg(x1, z0, s), toSeg(x0, z1, s), toSeg(x1, z1, s)); }
const inside = (list, x, y) => list.some((s) => s.in(x, y));

/* would a box stand free here? size = [left, right, back, front] in metres; turn 0 faces south */
export function boxFree(A, x, y, turn, [x0, x1, z0, z1], front, gap = .35) {
  const s = Math.sin(turn), c = Math.cos(turn), R = Math.max(-x0, x1, -z0, z1 + front) * 1.45 + 14, L = (px, py) => [(px - x) * c - (py - y) * s, (px - x) * s + (py - y) * c], far = (e, m) => Math.min(e[0], e[2]) - x > m || x - Math.max(e[0], e[2]) > m || Math.min(e[1], e[3]) - y > m || y - Math.max(e[1], e[3]) > m;
  for (const e of A.walls) { if (far(e, R)) continue; const [ax, az] = L(e[0], e[1]), [bx, bz] = L(e[2], e[3]); if (cuts(ax, az, bx, bz, x0 - gap, x1 + gap, z0, z1 + gap) || cuts(ax, az, bx, bz, x0, x1, z1, z1 + front)) return false; }
  for (const e of A.lines) { if (far(e, R)) continue; const [ax, az] = L(e[0], e[1]), [bx, bz] = L(e[2], e[3]); if (boxLine(ax, az, bx, bz, x0, x1, z0, z1) < e[4] + e[5]) return false; }
  for (const e of A.shores) { if (far(e, R)) continue; const [ax, az] = L(e[0], e[1]), [bx, bz] = L(e[2], e[3]); if (cuts(ax, az, bx, bz, x0 - 2, x1 + 2, z0 - 2, z1 + 2)) return false; }
  const mz = (z0 + z1) / 2, mx = (x0 + x1) / 2, X = x + mx * c + mz * s, Y = y - mx * s + mz * c; return !inside(A.shapes, X, Y) && !inside(A.ponds, X, Y);
}
export function roundFree(A, x, y, r, road = true) { for (const e of A.walls) if (toSeg(x, y, e) < r) return false; for (const e of A.shores) if (toSeg(x, y, e) < r + 1) return false; if (road) for (const e of A.lines) if (toSeg(x, y, e) < r + e[4] + e[5]) return false; return !inside(A.shapes, x, y) && !inside(A.ponds, x, y); }

/* spots to try, nearest first */
const RINGS = [[0, 0]]; for (let r = 4; r <= 60; r += 4) for (let i = 0, n = Math.round(r * 1.55); i < n; i++) { const a = i / n * 6.283185 + r; RINGS.push([Math.sin(a) * r, Math.cos(a) * r, r]); }
const NOT_STREETS = ['river', 'stream', 'rail', 'trunk', 'motorway'];
function toStreet(A, x, y) { let best = null, bd = 70; for (const e of A.lines) { if (NOT_STREETS.includes(e[6])) continue; const d = toSeg(x, y, e); if (d < bd) { bd = d; best = e; } } if (!best) return null; const vx = best[2] - best[0], vy = best[3] - best[1], u = Math.max(0, Math.min(1, ((x - best[0]) * vx + (y - best[1]) * vy) / (vx * vx + vy * vy || 1))), X = best[0] + vx * u, Y = best[1] + vy * u; return { x: X, y: Y, turn: Math.atan2(X - x, Y - y) }; }
const side = (ax, ay, bx, by, x, y) => (bx - ax) * (y - ay) - (by - ay) * (x - ax);
/* can you see it from the street: is there no building between these two points? */
const sees = (A, x, y, X, Y) => !A.walls.some((w) => side(x, y, X, Y, w[0], w[1]) * side(x, y, X, Y, w[2], w[3]) < 0 && side(w[0], w[1], w[2], w[3], x, y) * side(w[0], w[1], w[2], w[3], X, Y) < 0);
const metres = (s) => s.box.map((v) => v * s.scale * UNIT);

/* `safe(lat, lon, slim)` = is the middle somewhere people may be sent (js/map/places.js).
   First every size where the door can be seen from the street; only then closed courtyards (open: false) */
export function* fitThing(A, thing, safe, search = 30) {
  let free = null; const TURN = [0, .3, -.3, .6, -.6, .95, -.95, 1.35, -1.35];
  for (const open of [true, false]) for (let size = 0; size < thing.sizes.length; size++) {
    const T = thing.sizes[size], b = metres(T), slim = size > 1, thin = Math.min(-b[2], b[3], -b[0], b[1]);
    const done = (x, y, turn, wall) => { const p = placeOf(A, x, y); return safe(p.lat, p.lon, slim) ? { ...p, turn: Math.round(turn * 1000) / 1000, size, wall, open } : null; };
    const seen = (x, y, turn, s) => !open || (s && sees(A, x + Math.sin(turn) * (b[3] + 1), y + Math.cos(turn) * (b[3] + 1), s.x, s.y));
    if (T.wall) { // flush against a building, looking at the street
      const list = [], half = (b[1] - b[0]) / 2; for (const w of A.walls) { if (w[6] < half * 1.5) continue; const n = Math.max(1, Math.floor((w[6] - half * 1.2) / 3) + 1); for (let i = 0; i < n; i++) { const u = n === 1 ? .5 : (half * .6 + (w[6] - half * 1.2) * i / (n - 1)) / w[6], x = w[0] + (w[2] - w[0]) * u + w[4] * (.12 - b[2]), y = w[1] + (w[3] - w[1]) * u + w[5] * (.12 - b[2]), d = Math.hypot(x, y); if (d <= search) list.push([d, x, y, Math.atan2(w[4], w[5])]); } }
      list.sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2]);
      for (const [, x, y, turn] of list) { const s = toStreet(A, x, y); if (Math.cos(turn - (s?.turn || 0)) < .7 || !boxFree(A, x, y, turn, b, thing.front) || !seen(x, y, turn, s)) continue; const r = done(x, y, turn, true); if (r) return r; }
    }
    free ||= RINGS.filter((p) => (p[2] || 0) <= search).map(([x, y]) => { let d = 99; if (inside(A.shapes, x, y) || inside(A.ponds, x, y)) d = -1; else { for (const e of A.walls) d = Math.min(d, toSeg(x, y, e)); for (const e of A.lines) d = Math.min(d, toSeg(x, y, e) - e[4]); } return [x, y, d, null]; }).filter((p) => p[2] > .5); yield;
    let n = 0; for (const f of free) { const [x, y, d] = f; if (d < thin) continue; if (++n % 40 === 0) yield; const s = (f[3] ||= [toStreet(A, x, y)])[0]; for (const o of TURN) { const turn = (s?.turn || 0) + o; if (!boxFree(A, x, y, turn, b, thing.front) || !seen(x, y, turn, s)) continue; const r = done(x, y, turn, false); if (r) return r; break; } }
    yield;
  }
  return null;
}
export function* fitRound(A, units, shrink, safe, search = 30) { for (const open of [true, false]) for (let size = 0; size < shrink.length; size++) { const r = units * shrink[size] * UNIT; yield; for (const [x, y, ring] of RINGS) { if ((ring || 0) > search) break; if (!roundFree(A, x, y, r)) continue; const s = open && toStreet(A, x, y); if (open && !(s && sees(A, x, y, s.x, s.y))) continue; const p = placeOf(A, x, y); if (safe(p.lat, p.lon, false)) return { ...p, turn: 0, size, open }; } } return null; }
/* where a boss waits by its Stairwell: beside or just past it, so the gate stays in view. { ox, oz, k } in metres from the thing */
export function besideThing(A, thing, at, units, shrink) {
  const b = metres(thing.sizes[at.size]), s = Math.sin(at.turn), c = Math.cos(at.turn);
  for (const k of shrink) { const r = units * k * UNIT; for (const road of [true, false]) for (const [x, z] of [[b[1] + r + .5, b[3]], [b[0] - r - .5, b[3]], [b[1] + r + .5, 0], [b[0] - r - .5, 0], [b[1] + r, b[3] + r], [b[0] - r, b[3] + r], [b[1] + r + 6, b[3] + 3], [b[0] - r - 6, b[3] + 3]]) { const X = x * c + z * s, Y = -x * s + z * c; if (roundFree(A, X, Y, r, road)) return { ox: X, oz: Y, k }; } }
  const k = shrink[shrink.length - 1], z = b[3] + 12, x = b[1] * .8 + units * k * UNIT; return { ox: x * c + z * s, oz: -x * s + z * c, k };
}
