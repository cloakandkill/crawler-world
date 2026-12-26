/* =====================================================================
   FIXED PLACES: Stairwells and Safe Rooms, the same for every player.
                                              guide: docs/STAIRWELLS.md
   Stairwells: a list for each floor (content/stairwells/01.js ...). The
   model stands as close to its point as there's room (js/map/fit.js), and
   since everybody has the same map, everybody finds it in the same spot.
   Safe Rooms: one for every square, seeded with the floor's number.
   No player's own save has any say in this.
     await load(floor)                    first (js/floor.js does it)
     nearest(def, lat, lon, n)            [{ key, name, town, state, lat, lon, d }]
     stairsNear(def, lat, lon, metres)    { list, loading } with room found
     stairsIn(def, box)                   every one in a box, no map needed
     roomsNear(def, lat, lon, metres)     { list, loading }
   ===================================================================== */
import C from '../../content/stairwells/index.js'; import { parse } from './stair-list.js'; import { WM } from './worldmap.js'; import { around, squaresIn, spotNear, looseSpot } from './places.js'; import { hash32, prng, metresBetween } from '../util.js';
const LATM = 110850, lonM = (lat) => 111320 * Math.cos(lat * Math.PI / 180), lists = new Map(), asked = new Map(), first = { n: 0 };
export function load(n) { if (!(n >= 1 && n <= C.floors)) return Promise.resolve([]); if (!asked.has(n)) asked.set(n, import(`../../content/stairwells/${String(n).padStart(2, '0')}.js`).then((m) => { const l = parse(m.default, n); lists.set(n, l); return l; }).catch((e) => { console.warn('stairwells', n, e); asked.delete(n); return []; })); return asked.get(n); }
export const ready = (n) => lists.has(n), listOf = (n) => lists.get(n) || [];
/* the oceans: nobody taps from Hawaii to California */
const shore = (lat, lon) => (lat < 24 && lon < -154 ? 'HI' : lat > 51 && lon < -129 ? 'AK' : '');

/* ---------- where nobody chose: one for every square ---------- */
/* a made-up town (?town=demo). A test can hand over a loader marked `real` to try the real list */
const madeUp = () => !!WM.loader && !WM.loader.real;
const every = (d) => (madeUp() ? C.elsewhere.testTownMetres : C.elsewhere.everyMetres * Math.SQRT2 ** (d.number - 1));
function square(d, e, i, j) { const key = `w${d.number}:${i}:${j}`, r = prng(hash32('stairs:' + key)), lm = lonM((i + .5) * e / LATM); return { key, kind: 'stairwell', name: '', town: '', state: '', wild: true, lat: (i + .2 + .6 * r()) * e / LATM, lon: (j + .2 + .6 * r()) * e / lm }; }
function wild(d, b, most = 400) { const e = every(d), out = []; for (let i = Math.floor(b.s * LATM / e); i <= Math.floor(b.n * LATM / e); i++) { const lm = lonM((i + .5) * e / LATM); for (let j = Math.floor(b.w * lm / e); j <= Math.floor(b.e * lm / e); j++) { if (out.length >= most) return out; const p = square(d, e, i, j); if (seen.get(p.key) !== null) out.push(p); } } return out; }
const box = (lat, lon, m) => ({ s: lat - m / LATM, n: lat + m / LATM, w: lon - m / lonM(lat), e: lon + m / lonM(lat) });
/* is this somewhere the list doesn't reach? */
export function outside(d, lat, lon) {
  if (madeUp()) return true; const l = listOf(d.number); if (!l.length) return ready(d.number); if (C.elsewhere.abroad.some(([s, w, n, e]) => lat > s && lat < n && lon > w && lon < e) && !shore(lat, lon)) return true; first.n ||= listOf(1).length || 4608; const far = Math.min(4500, C.elsewhere.farKm * Math.sqrt(first.n / l.length)) * 1000, side = shore(lat, lon);
  return !l.some((p) => Math.abs(p.lat - lat) * LATM < far && shore(p.lat, p.lon) === side && metresBetween(lat, lon, p.lat, p.lon) < far);
}

/* ---------- Stairwells ---------- */
const seen = new Map();   // key -> { lat, lon, turn, size }, or null when there's no room at all
function stand(p) {
  if (seen.has(p.key)) return seen.get(p.key); const here = WM.probe(p.lat, p.lon); if (!here) return undefined; if (here.failed) return { lat: p.lat, lon: p.lon, turn: 0, shaky: true }; const R = C.roomMetres; let at; for (const [a, b] of [[0, R], [R, R * 2.5], [R * 2.5, R * 5]]) { at = spotNear('stairwell', p.lat, p.lon, a, b, 7); if (at !== null) break; } if (at === undefined) return undefined;
  const easy = !!at; if (at === null && !p.wild) { at = looseSpot('stairwell', p.lat, p.lon, R * 2); if (at === undefined) return undefined; at ||= { lat: p.lat, lon: p.lon, turn: 0 }; }
  if (at) at = { ...at, easy }; if (at?.shaky) return at; if (seen.size > 300) seen.clear(); seen.set(p.key, at); return at;   // shaky: a piece of map was missing, so look again later
}
/* for stairwells.html?check=1 */
export const tryOut = (p) => stand(p);
const placed = (p) => { const at = seen.get(p.key); return at ? { ...p, lat: at.lat, lon: at.lon, turn: at.turn, size: at.size } : p; };
export function stairsIn(d, b, most = 2500) { if (!d?.stairwells) return []; const l = outside(d, (b.s + b.n) / 2, (b.w + b.e) / 2) ? wild(d, b) : listOf(d.number).filter((p) => p.lat >= b.s && p.lat <= b.n && p.lon >= b.w && p.lon <= b.e); return l.slice(0, most).map(placed); }
let near = { k: '', l: [] };
export function nearest(d, lat, lon, n = 1) {
  if (!d?.stairwells || (!ready(d.number) && !madeUp())) return []; const k = `${d.number}:${lat.toFixed(3)}:${lon.toFixed(3)}:${madeUp()}`;
  if (near.k !== k) { const side = shore(lat, lon), l = outside(d, lat, lon) ? wild(d, box(lat, lon, every(d) * 2.2)) : listOf(d.number).filter((p) => shore(p.lat, p.lon) === side); near = { k, l: l.map((p) => ({ p, d: metresBetween(lat, lon, p.lat, p.lon) })).sort((a, b) => a.d - b.d).slice(0, 8).map((x) => x.p) }; }
  return near.l.filter((p) => seen.get(p.key) !== null).map((p) => { const q = placed(p); return { ...q, d: metresBetween(lat, lon, q.lat, q.lon) }; }).sort((a, b) => a.d - b.d).slice(0, n);
}
export function stairsNear(d, lat, lon, metres) {
  const list = []; let loading = !!d.stairwells && !ready(d.number) && !madeUp(); if (d.stairwells && !loading) for (const p of stairsIn(d, box(lat, lon, metres))) { const at = stand(p); if (at === undefined) { loading = true; continue; } if (!at) continue; const dd = metresBetween(lat, lon, at.lat, at.lon); if (dd <= metres) list.push({ ...p, lat: at.lat, lon: at.lon, turn: at.turn, size: at.size, d: dd }); }
  return { list: list.sort((a, b) => a.d - b.d), loading };
}
/* what it's called on the to-do line and the Map */
export const callIt = (p) => (p.name ? (p.town && !p.name.includes(p.town) ? `${p.name}, ${p.town}` : p.name) : 'Stairwell');

/* ---------- Safe Rooms ---------- */
export const seedOf = (d) => d.number - 1, APART = 48;   // metres between a Safe Room and a Stairwell
const mine = (d) => C.safeRooms.add.filter((a) => a.floor === d.number).map((a) => ({ key: `r${d.number}:${a.at[0]},${a.at[1]}`, kind: 'safeRoom', lat: a.at[0], lon: a.at[1], ...(a.room ? { room: a.room } : {}) })), away = (d, p) => !C.safeRooms.skip.some((s) => s.floor === d.number && metresBetween(p.lat, p.lon, s.at[0], s.at[1]) < (s.metres || 60));
export function roomsNear(d, lat, lon, metres) {
  if (!d.safeRooms) return { list: [], loading: false }; const e = d.safeRooms.everyMetres, S = stairsNear(d, lat, lon, metres + 200), A = around('safeRoom', e, lat, lon, metres, seedOf(d)); let loading = S.loading || A.loading; const list = A.list.filter((p) => away(d, p));
  for (const p of mine(d)) if (metresBetween(lat, lon, p.lat, p.lon) < metres) { const at = spotNear('safeRoom', p.lat, p.lon, 0, 50, 7); if (at === undefined) loading = true; else { const q = { ...p, ...(at || {}) }; list.push({ ...q, d: metresBetween(lat, lon, q.lat, q.lon) }); } }
  const ok = list.filter((p) => !S.list.some((q) => metresBetween(p.lat, p.lon, q.lat, q.lon) < APART)); if (!ok.length && !loading) { const l = lonely(d, e, lat, lon, metres); ok.push(...l.list); loading = l.loading; }
  return { list: ok.sort((a, b) => a.d - b.d), loading };
}
/* open country, where no ordinary spot passes: one for every two squares, on any dry ground beside no road */
function lonely(d, e, lat, lon, metres) {
  const g = e * 2, list = []; let loading = false; for (let i = Math.floor((lat * LATM - metres) / g); i <= Math.floor((lat * LATM + metres) / g); i++) { const lm = lonM((i + .5) * g / LATM); for (let j = Math.floor((lon * lm - metres) / g); j <= Math.floor((lon * lm + metres) / g); j++) {
    const a = (i + .5) * g / LATM, b = (j + .5) * g / lm; if (metresBetween(lat, lon, a, b) > metres) continue; const A = around('safeRoom', e, a, b, 500, seedOf(d)); if (A.loading) { loading = true; continue; } if (A.list.length) continue; const at = looseSpot('safeRoom', a, b, 90); if (at === undefined) { loading = true; continue; } if (at) list.push({ key: `lone${d.number}:${i}:${j}`, kind: 'safeRoom', lat: at.lat, lon: at.lon, turn: at.turn, size: at.size, d: metresBetween(lat, lon, at.lat, at.lon) }); } } return { list, loading };
}
/* the ones in a box that have been worked out already (the Map) */
export function roomsIn(d, b) { if (!d.safeRooms) return []; const st = stairsIn(d, b); return [...squaresIn('safeRoom', d.safeRooms.everyMetres, b, seedOf(d)).filter((p) => p.exact && away(d, p)), ...mine(d).filter((p) => p.lat >= b.s && p.lat <= b.n && p.lon >= b.w && p.lon <= b.e)].filter((p) => st.every((q) => metresBetween(p.lat, p.lon, q.lat, q.lon) >= APART)); }
export const forgetPlaces = () => { seen.clear(); near.k = ''; };
