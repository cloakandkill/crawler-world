/* =====================================================================
   CRAWLER WORLD: MAP TILE PREP  (from EPIC, js/worldtile.js, commit 1651905)
   Turns one decoded vector tile (OpenMapTiles schema, as OpenFreeMap serves
   it) into compact arrays the 3D map is built from: ground areas, water,
   roads and paths, and building footprints with heights.
   Coordinates are metres from the tile's north-west corner: x east, y south.
   No three.js here, so it also runs as a Web Worker (js/map/worldmap.js
   starts it). It never touches the network: it only gets the bytes.
   ===================================================================== */
import { decodeMVT, ringArea, polygons } from './mvt.js';

/* draw order of flat areas (later ones paint over earlier ones) */
export const AREA_KINDS = ['residential', 'commercial', 'industrial', 'institution', 'paved', 'farm', 'sport', 'grass', 'park', 'cemetery', 'wood', 'wetland', 'sand', 'rock', 'ice', 'water'];
/* line kinds: the first two are waterways (drawn with the areas), the rest are roads, minor first */
export const LINE_KINDS = ['river', 'stream', 'rail', 'path', 'track', 'service', 'minor', 'tertiary', 'secondary', 'primary', 'trunk', 'motorway'];
const AK = Object.fromEntries(AREA_KINDS.map((k, i) => [k, i])), LK = Object.fromEntries(LINE_KINDS.map((k, i) => [k, i]));

/* OpenMapTiles class -> our kind */
const LANDUSE = { residential: 'residential', suburb: null, neighbourhood: null, quarter: null, commercial: 'commercial', retail: 'commercial', industrial: 'industrial', garages: 'industrial', railway: 'industrial', quarry: 'industrial', dam: 'industrial', military: 'industrial',
  school: 'institution', university: 'institution', college: 'institution', kindergarten: 'institution', library: 'institution', hospital: 'institution', cemetery: 'cemetery', stadium: 'sport', pitch: 'sport', track: 'sport', playground: 'sport', theme_park: 'park', zoo: 'park' };
const LANDCOVER = { wood: 'wood', grass: 'grass', farmland: 'farm', sand: 'sand', wetland: 'wetland', ice: 'ice', rock: 'rock' };
const GRASS_PARKS = new Set(['park', 'garden', 'village_green', 'recreation_ground', 'golf_course', 'allotments']);
const ROAD = { motorway: 'motorway', trunk: 'trunk', primary: 'primary', secondary: 'secondary', tertiary: 'tertiary', minor: 'minor', service: 'service', track: 'track', path: 'path', raceway: 'minor', busway: 'minor', bus_guideway: 'minor', rail: 'rail', transit: 'rail' };
export const LAYERS = ['water', 'waterway', 'landcover', 'landuse', 'park', 'transportation', 'building', 'aeroway'];

const SPHERE_M_PER_DEG = 111319.49079327357;
export function tileLat(y, z) { const n = Math.PI - 2 * Math.PI * y / 2 ** z; return 180 / Math.PI * Math.atan(Math.sinh(n)); }
export function tileLon(x, z) { return x / 2 ** z * 360 - 180; }
/* ground width of a tile in metres at its middle latitude */
export function tileMetres(z, y) { return 360 / 2 ** z * SPHERE_M_PER_DEG * Math.cos(tileLat(y + .5, z) * Math.PI / 180); }

/* ---------- growing typed arrays ---------- */
class Grow { constructor(T, n = 1024) { this.T = T; this.a = new T(n); this.n = 0; } push(v) { if (this.n >= this.a.length) { const b = new this.T(this.a.length * 2); b.set(this.a); this.a = b; } this.a[this.n++] = v; } out() { return this.a.slice(0, this.n); } }
class PolySet {
  constructor(extra = 0) { this.kind = new Grow(Uint8Array); this.fr = new Grow(Uint32Array); this.rs = new Grow(Uint32Array); this.pts = new Grow(Float32Array, 8192); this.bb = new Grow(Float32Array); this.ex = Array.from({ length: extra }, () => new Grow(Float32Array)); this.fr.push(0); this.rs.push(0); }
  add(kind, rings, extra = []) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const r of rings) { for (let i = 0; i < r.length; i += 2) { const x = r[i], y = r[i + 1]; this.pts.push(x); this.pts.push(y); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } this.rs.push(this.pts.n / 2); }
    this.fr.push(this.rs.n - 1); this.kind.push(kind); this.bb.push(x0); this.bb.push(y0); this.bb.push(x1); this.bb.push(y1); extra.forEach((v, i) => this.ex[i].push(v));
  }
  out() { return { n: this.kind.n, kind: this.kind.out(), fr: this.fr.out(), rs: this.rs.out(), pts: this.pts.out(), bb: this.bb.out(), ex: this.ex.map((e) => e.out()) }; }
}
class LineSet {
  constructor() { this.kind = new Grow(Uint8Array); this.flag = new Grow(Uint8Array); this.ls = new Grow(Uint32Array); this.pts = new Grow(Float32Array, 8192); this.ls.push(0); }
  /* long straight segments are cut every maxSeg metres, so each piece lands in the map square it crosses */
  add(kind, flag, p, maxSeg = 60) {
    for (let i = 0; i < p.length; i += 2) {
      if (i) { const ax = p[i - 2], ay = p[i - 1], n = Math.floor(Math.hypot(p[i] - ax, p[i + 1] - ay) / maxSeg); for (let k = 1; k <= n; k++) { const t = k / (n + 1); this.pts.push(ax + (p[i] - ax) * t); this.pts.push(ay + (p[i + 1] - ay) * t); } }
      this.pts.push(p[i]); this.pts.push(p[i + 1]);
    }
    this.ls.push(this.pts.n / 2); this.kind.push(kind); this.flag.push(flag);
  }
  out() { return { n: this.kind.n, kind: this.kind.out(), flag: this.flag.out(), ls: this.ls.out(), pts: this.pts.out() }; }
}

/* ---------- the chart of the ground, for finding the way (js/map/way.js): one number for each of WALK_N x WALK_N cells ----------
   0 building · 1 right beside one · 2 yard, garden · 3 street, path, open ground · 4 a street that runs under a building · 5 water */
export const WALK_N = 640; const HALF = { path: 2, track: 2.4, service: 3.2, minor: 5, tertiary: 6, secondary: 7, primary: 7.5 };
function walkChart(tileM, areas, lines, blocks) {
  const N = WALK_N, k = N / tileM, out = new Uint8Array(N * N).fill(2), xs = [];
  const fill = (rings, v) => { let y0 = Infinity, y1 = -Infinity; for (const r of rings) for (let i = 1; i < r.length; i += 2) { if (r[i] < y0) y0 = r[i]; if (r[i] > y1) y1 = r[i]; } for (let y = Math.max(0, Math.ceil(y0 * k - .5)); y <= Math.min(N - 1, Math.floor(y1 * k - .5)); y++) { const Y = (y + .5) / k; xs.length = 0; for (const r of rings) for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const a = r[i + 1], b = r[j + 1]; if ((a > Y) !== (b > Y)) xs.push((r[j] - r[i]) * (Y - a) / (b - a) + r[i]); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] * k - .5)), e = Math.min(N - 1, Math.floor(xs[i + 1] * k - .5)); x <= e; x++) out[y * N + x] = v(out[y * N + x]); } };
  const ringsOf = (P, f) => { const o = []; for (let r = P.fr[f]; r < P.fr[f + 1]; r++) o.push(P.pts.subarray(P.rs[r] * 2, P.rs[r + 1] * 2)); return o; };
  for (const open of [true, false]) for (let f = 0; f < areas.n; f++) { const kind = AREA_KINDS[areas.kind[f]]; if (open ? ['park', 'grass', 'sport', 'paved', 'sand'].includes(kind) : kind === 'water') fill(ringsOf(areas, f), open ? () => 3 : () => 5); }
  for (let li = 0; li < lines.n; li++) { const kind = LINE_KINDS[lines.kind[li]], h = HALF[kind]; if (!h) continue; for (let i = lines.ls[li]; i < lines.ls[li + 1] - 1; i++) { const ax = lines.pts[i * 2], ay = lines.pts[i * 2 + 1], vx = lines.pts[i * 2 + 2] - ax, vy = lines.pts[i * 2 + 3] - ay, l2 = vx * vx + vy * vy || 1; for (let y = Math.max(0, Math.floor((Math.min(ay, ay + vy) - h) * k)); y <= Math.min(N - 1, Math.floor((Math.max(ay, ay + vy) + h) * k)); y++) for (let x = Math.max(0, Math.floor((Math.min(ax, ax + vx) - h) * k)); x <= Math.min(N - 1, Math.floor((Math.max(ax, ax + vx) + h) * k)); x++) { const px = (x + .5) / k, py = (y + .5) / k, u = Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2)); if ((px - ax - vx * u) ** 2 + (py - ay - vy * u) ** 2 <= h * h) out[y * N + x] = Math.hypot(px - ax - vx * u, py - ay - vy * u) < 1.6 ? 13 : 3; } } }   // 13: the very middle, which stays open under buildings
  for (const rings of blocks) fill(rings, (was) => (was === 13 || was === 4 ? 4 : 0));
  for (let i = 0; i < out.length; i++) if (out[i] === 13) out[i] = 3;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (out[i] === 2 && ((x && !out[i - 1]) || (x < N - 1 && !out[i + 1]) || (y && !out[i - N]) || (y < N - 1 && !out[i + N]))) out[i] = 1; }
  return out;
}

/* point in polygon (rings in a PolySet), even-odd over all rings so holes count */
export function pip(P, f, x, y) {
  let inside = false;
  for (let r = P.fr[f]; r < P.fr[f + 1]; r++) {
    const s = P.rs[r], e = P.rs[r + 1];
    for (let i = s, j = e - 1; i < e; j = i++) {
      const xi = P.pts[i * 2], yi = P.pts[i * 2 + 1], xj = P.pts[j * 2], yj = P.pts[j * 2 + 1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
  }
  return inside;
}

/* ---------- the main job ---------- */
export function prepareTile(bytes, z, x, y, cfg) {
  const L = decodeMVT(bytes, LAYERS), tileM = tileMetres(z, y), N = cfg.cells || 16, cellM = tileM / N;
  const areas = new PolySet(), bld = new PolySet(2), lines = new LineSet(), blocks = [];
  const toM = (ring, ext) => { const k = tileM / ext, o = new Float32Array(ring.length); for (let i = 0; i < ring.length; i++) o[i] = ring[i] * k; return o; };
  const each = (name, fn) => { const ly = L[name]; if (!ly) return; for (const f of ly.features) fn(f, ly.extent); };
  const area = (kindName, f, ext, layer) => {
    if (f.type !== 3) return; const polys = polygons(f.geom).map((rs) => rs.map((r) => toM(r, ext)));
    if (kindName != null && AK[kindName] != null) for (const rs of polys) areas.add(AK[kindName], rs);
  };
  each('landuse', (f, e) => area(LANDUSE[f.props.class], f, e, 'landuse'));
  each('landcover', (f, e) => area(f.props.class === 'grass' && GRASS_PARKS.has(f.props.subclass) ? 'park' : LANDCOVER[f.props.class], f, e, 'landcover'));
  each('park', (f, e) => area('park', f, e, 'park'));
  each('aeroway', (f, e) => { if (f.type === 3) area('paved', f, e, 'aeroway'); });
  each('water', (f, e) => { if (f.props.brunnel === 'tunnel') return; area('water', f, e, 'water'); });
  each('waterway', (f, e) => {
    if (f.type !== 2 || f.props.brunnel === 'tunnel') return;
    const k = ['river', 'canal'].includes(f.props.class) ? 'river' : 'stream';
    for (const g of f.geom) { const p = toM(g, e); if (p.length >= 4) { lines.add(LK[k], 0, p); } }
  });
  each('transportation', (f, e) => {
    const p0 = f.props; if (p0.brunnel === 'tunnel' && !cfg.showTunnels) return;
    if (f.type === 3) { if (['pier', 'path', 'minor', 'service', 'bridge'].includes(p0.class)) area('paved', f, e, 'transportation'); return; }
    let k = ROAD[p0.class]; if (!k || f.type !== 2) return;
    if (k === 'rail' && p0.subclass && !['rail', 'light_rail', 'tram', 'narrow_gauge', 'monorail', 'subway'].includes(p0.subclass)) return;
    for (const g of f.geom) { const p = toM(g, e); if (p.length >= 4) { lines.add(LK[k], p0.brunnel === 'bridge' ? 1 : 0, p); } }
  });
  each('building', (f, e) => {
    if (f.type !== 3 || f.props.hide_3d) return;
    const h = +f.props.render_height || +f.props.height || cfg.buildingDefaultMetres || 6, mh = +f.props.render_min_height || 0;
    for (const rs of polygons(f.geom)) {
      const m = rs.map((r) => toM(r, e)), o = m[0]; blocks.push(m); let cx = 0, cy = 0; for (let i = 0; i < o.length; i += 2) { cx += o[i]; cy += o[i + 1]; } cx /= o.length / 2; cy /= o.length / 2;
      if (cx < 0 || cy < 0 || cx >= tileM || cy >= tileM) continue;   // belongs to the neighbouring tile (it's in our edge buffer)
      bld.add(0, m, [h, mh]);
    }
  });

  const A = areas.out(), B = bld.out(), W = lines.out();
  // which buildings and water areas touch each square of a coarse grid (for "is this spot free?")
  const index = (P, test) => {
    const lists = Array.from({ length: N * N }, () => []);
    for (let f = 0; f < P.n; f++) {
      if (test && !test(f)) continue;
      const i0 = Math.max(0, Math.floor(P.bb[f * 4] / cellM)), j0 = Math.max(0, Math.floor(P.bb[f * 4 + 1] / cellM)), i1 = Math.min(N - 1, Math.floor(P.bb[f * 4 + 2] / cellM)), j1 = Math.min(N - 1, Math.floor(P.bb[f * 4 + 3] / cellM));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) lists[j * N + i].push(f);
    }
    const start = new Uint32Array(N * N + 1); let t = 0; lists.forEach((l, i) => { start[i] = t; t += l.length; }); start[N * N] = t;
    const items = new Uint32Array(t); let k = 0; for (const l of lists) for (const v of l) items[k++] = v;
    return { start, items };
  };
  return { z, x, y, tileM, cells: N, areas: A, bld: B, lines: W, walk: walkChart(tileM, A, W, blocks),
    bldIndex: index(B), waterIndex: index(A, (f) => A.kind[f] === AK.water) };
}

/* every typed array inside a prepared tile (so a worker can hand them over without copying) */
export function buffersOf(o, out = []) { if (ArrayBuffer.isView(o)) out.push(o.buffer); else if (o && typeof o === 'object') for (const v of Object.values(o)) buffersOf(v, out); return out; }

/* ---------- running as a Web Worker ---------- */
if (typeof self !== 'undefined' && typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  self.onmessage = (ev) => {
    const { id, bytes, z, x, y, cfg } = ev.data;
    try { const t = prepareTile(new Uint8Array(bytes), z, x, y, cfg); self.postMessage({ id, tile: t }, buffersOf(t)); }
    catch (e) { self.postMessage({ id, error: String(e && e.message || e) }); }
  };
}
