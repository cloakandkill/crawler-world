/* =====================================================================
   THE FLAT STREET MAP behind the Map screen: lines only, drawn on a 2D
   canvas. It picks the piece size that fits what you look at, so one view
   never needs more than a few pieces (content/maps.js, mostTiles), and
   they come out of the same cache as the 3D map (js/map/worldmap.js).
   ===================================================================== */
import MAPS from '../../content/maps.js'; import SET from '../../content/settings.js'; import { WM } from './worldmap.js'; import { LINE_KINDS, AREA_KINDS, tileLat, tileLon } from './worldtile.js'; import { clamp } from '../util.js';
const TOP = SET.map.zoom, KEEP = 24, WATER = AREA_KINDS.indexOf('water'), tiles = new Map(); let loading = 0, tick = 0;
/* how wide each kind of street is, in metres, and the least it's drawn, in pixels */
const WIDE = { motorway: [20, 2.6], trunk: [18, 2.6], primary: [16, 2.4], secondary: [14, 2], tertiary: [12, 1.6], minor: [10, 1.1], service: [6, .5], track: [5, .5], path: [4.5, .5] }, BIG = ['tertiary', 'secondary', 'primary', 'trunk', 'motorway'];
const xy = (lat, lon, z) => { const n = 2 ** z, la = clamp(lat, -85, 85) * Math.PI / 180; return [(lon + 180) / 360 * n, (1 - Math.log(Math.tan(la) + 1 / Math.cos(la)) / Math.PI) / 2 * n]; };
export const onChange = { fn: null };
function shape(data) {   // one Path2D for each kind of street, in metres from the corner
  const L = data.lines, by = {}, A = data.areas, water = new Path2D(); for (let l = 0; l < L.n; l++) { const k = LINE_KINDS[L.kind[l]]; if (!WIDE[k]) continue; const p = (by[k] ||= new Path2D()); for (let i = L.ls[l]; i < L.ls[l + 1]; i++) (i === L.ls[l] ? p.moveTo(L.pts[i * 2], L.pts[i * 2 + 1]) : p.lineTo(L.pts[i * 2], L.pts[i * 2 + 1])); }
  for (let f = 0; f < A.n; f++) if (A.kind[f] === WATER) for (let r = A.fr[f]; r < A.fr[f + 1]; r++) { for (let i = A.rs[r]; i < A.rs[r + 1]; i++) (i === A.rs[r] ? water.moveTo(A.pts[i * 2], A.pts[i * 2 + 1]) : water.lineTo(A.pts[i * 2], A.pts[i * 2 + 1])); water.closePath(); }
  return { tileM: data.tileM, by, water };
}
function get(z, x, y) {
  const n = 2 ** z, key = `${z}/${((x % n) + n) % n}/${y}`; let t = tiles.get(key); if (t) t.used = ++tick; if (t && (t.state !== 'failed' || performance.now() < t.again)) return t;
  t = { key, z, x: ((x % n) + n) % n, y, state: 'new', used: ++tick, tries: t?.tries || 0 }; const live = z === TOP && WM.tiles.get(key); if (live?.state === 'ready') { Object.assign(t, { state: 'ready', shape: shape(live.data) }); tiles.set(key, t); return t; }
  if (WM.loader && z !== TOP) { t.state = 'none'; tiles.set(key, t); return t; }   // the made-up town only comes in one size
  if (loading >= 2) return t; t.state = 'loading'; tiles.set(key, t); loading++;
  WM.bytes(z, t.x, y).then((b) => WM.prepare(b, t)).then((d) => { t.shape = shape(d); t.state = 'ready'; }).catch(() => { t.state = 'failed'; t.again = performance.now() + Math.min(60000, 5000 * 2 ** t.tries++); }).finally(() => { loading--; if (tiles.size > KEEP) for (const [k] of [...tiles].filter(([, q]) => q.state !== 'loading').sort((a, b) => a[1].used - b[1].used).slice(0, tiles.size - KEEP)) tiles.delete(k); onChange.fn?.(); });
  return t;
}
/* the pieces needed for some boxes, in the finest size that stays within the limit */
export function piecesFor(boxes, finest = TOP) {
  for (let z = finest; z >= 4; z--) { const need = new Map(); for (const b of boxes) { const [x0, y0] = xy(b.n, b.w, z), [x1, y1] = xy(b.s, b.e, z); if ((x1 - x0 + 1) * (y1 - y0 + 1) > 60) { need.set('too many'); for (let i = 0; i < 99; i++) need.set(i); break; } for (let y = Math.floor(y0); y <= Math.floor(y1); y++) for (let x = Math.floor(x0); x <= Math.floor(x1); x++) need.set(`${x}/${y}`, [z, x, y]); } if (need.size <= MAPS.screen.mostTiles) return [...need.values()]; } return [];
}
/* draw the streets of some boxes. px(lat, lon) gives a place in pixels. Returns true while pieces are missing */
export function streets(c, boxes, px, { colour, edge, water, bigOnly = false, least = 1, finest } = {}) {
  let missing = false; for (const [z, x, y] of piecesFor(boxes, finest)) {
    const t = get(z, x, y); if (t.state !== 'ready') { missing ||= t.state !== 'none'; continue; } const a = px(tileLat(y, z), tileLon(x, z)), b = px(tileLat(y + 1, z), tileLon(x + 1, z)), k = (b[0] - a[0]) / t.shape.tileM, q = (b[1] - a[1]) / t.shape.tileM;
    c.save(); c.beginPath(); c.rect(a[0], a[1], b[0] - a[0] + .5, b[1] - a[1] + .5); c.clip(); c.translate(a[0], a[1]); c.scale(k, q); c.lineCap = c.lineJoin = 'round'; if (water) { c.fillStyle = water; c.fill(t.shape.water, 'evenodd'); }
    const list = (bigOnly ? BIG : Object.keys(WIDE)).filter((n) => t.shape.by[n]); for (const pass of edge ? [1, 0] : [0]) for (const n of list) { const w = Math.max(WIDE[n][0] * k, WIDE[n][1] * least); c.lineWidth = (w + pass * 3) / k; c.strokeStyle = pass ? edge : colour; c.stroke(t.shape.by[n]); } c.restore();
  } return missing;
}
