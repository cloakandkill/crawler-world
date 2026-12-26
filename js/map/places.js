/* =====================================================================
   PLACES: where Stairwells, Safe Rooms, and the entrance
   stand in the real world. (Idea and safety rules from EPIC, js/places.js.)
   The world is cut into squares of `everyMetres`; each square always gets
   the same spot, chosen from the map: beside a path or in a park, never on
   a road, in a building, on rails or in water. You only ever need to get
   within settings.walk.reachMetres.
   Then js/map/fit.js finds room there for the whole model (how much each
   one needs: content/map-things.js), so every place also has a `turn` and
   a `size`. Everyone gets the same answer.
   Nothing here asks who is playing: where Stairwells and Safe Rooms go is
   js/map/fixed.js, and every player gets the same answer.
   Finding room takes a moment, so it's done in small bites: pump() runs
   every frame, and a place that isn't worked out yet counts as loading.
   ===================================================================== */
import SET from '../../content/settings.js'; import THINGS from '../../content/map-things.js'; import { WM } from './worldmap.js'; import { survey, fitThing, fitRound } from './fit.js'; import { hash32, prng, metresBetween } from '../util.js';
const LATM = 110850, lonM = (lat) => 111320 * Math.cos(lat * Math.PI / 180), jobs = new Map(); let clock = 0;
/* how good a spot is: 0 = never, higher = better. Exported for the checker */
export function score(p, slim) {
  if (!p || p.failed || p.building || p.water || p.rail < 14 || p.big < (slim ? 11 : 22) || p.road < (slim ? 5.5 : 7.5) || p.track < 3) return 0; if (p.areas.has('industrial') || p.areas.has('cemetery') || p.areas.has('water') || p.areas.has('farm') || p.areas.has('wetland')) return 0;
  let v = 1; if (p.areas.has('park')) v += 4; if (p.areas.has('grass') || p.areas.has('sport')) v += 1.5; if (p.path < 14) v += 4; else if (p.path < 40) v += 1.5; if (p.road < 32) v += 1.5; if (p.areas.has('commercial') || p.areas.has('paved')) v += 1; if (p.areas.has('institution')) v -= 3; if (p.path > 45 && p.road > 45) v -= 3; return v;
}
/* ---------- working out a place, a bite at a time ----------
   A job looks at its spots, best first, until a full-size model fits or enough smaller ones did.
   job.done = { lat, lon, turn, size, v } · null (no room anywhere) · undefined (not yet) */
const WORTH = [6, 4, 2, 0], ENOUGH = 5, safe = (lat, lon, slim) => score(WM.probe(lat, lon), slim) > 0,
  dry = (p) => (!p || p.failed || p.building || p.water || p.rail < 14 || p.road < 5.5 || p.big < 11 ? 0 : 1), safeDry = (lat, lon) => dry(WM.probe(lat, lon)) > 0;
function ask(key, make, first = 0) { let j = jobs.get(key); if (!j) jobs.set(key, j = { ...make(), i: -1, n: 0, best: null, done: undefined }); else if (j.shaky && clock > j.again) Object.assign(j, { i: -1, n: 0, best: null, done: undefined, shaky: false }); j.used = clock; j.first = first; return j.done; }
function bite(j) {
  if (j.i < 0) { const list = []; for (const [lat, lon] of j.spots) { const p = WM.probe(lat, lon); if (p === null) return false; if (p.failed) j.shaky = true; const v = j.exact ? 1 : j.loose ? dry(p) : p.building ? .5 : score(p, true); if (v > 0) list.push([lat, lon, v]); } j.list = list.sort((a, b) => b[2] - a[2]); j.i = 0; j.step = null; return true; }
  if (j.i < j.list.length && !(j.best?.open && (j.n >= ENOUGH || j.best.size === 0))) {
    const [lat, lon, v] = j.list[j.i]; if (!j.step) { const A = survey(WM, lat, lon); if (!A) return false; if (A.failed) j.shaky = true; j.step = j.round ? fitRound(A, j.round, THINGS.boss.shrink, safe, THINGS.search) : fitThing(A, THINGS[j.kind], j.loose ? safeDry : safe, THINGS.search); }
    const { done, value: r } = j.step.next(); if (!done) return true; j.step = null; j.i++; if (r) { j.n++; const w = v + (WORTH[r.size] || 0) + (r.open ? 7 : 0); if (!j.best || w > j.best.v) j.best = { lat: r.lat, lon: r.lon, turn: r.turn, size: r.size, open: r.open, v: w }; } return true;
  }
  j.done = j.best; if (j.best && j.shaky) j.best.shaky = true; j.list = j.spots = j.shaky ? j.spots : null; j.again = clock + 40; return true;
}
/* start over (for the tests) */
export const forget = () => jobs.clear();
/* call every frame with the milliseconds it may take. The nearest places come first */
export function pump(ms, dt = .016) { clock += dt; const t0 = performance.now(), todo = [...jobs.values()].filter((j) => j.done === undefined && clock - j.used < 6).sort((a, b) => a.first - b.first); for (const j of todo) { while (j.done === undefined) { if (!bite(j)) break; if (performance.now() - t0 > ms) return; } } }

function square(kind, every, i, j, seed, round, lat, lon) {
  const key = `${kind}:${i}:${j}`, ck = key + ':0:' + seed; const r = ask(ck, () => { const lat0 = i * every / LATM, lm = lonM((i + .5) * every / LATM), r = prng(hash32(ck)); return { kind, round, spots: Array.from({ length: 16 }, () => [lat0 + (.12 + .76 * r()) * every / LATM, (j + .12 + .76 * r()) * every / lm]) }; }, 1 + metresBetween(lat, lon, (i + .5) * every / LATM, (j + .5) * every / lonM((i + .5) * every / LATM))); return r ? { ...r, key, kind } : r;
}
/* every place of a kind within `radius` metres, nearest first. `round`: for bosses, how far they stick out (3D units) */
export function around(kind, every, lat, lon, radius, seed = 0, round = 0) {
  const out = []; let loading = false; const i0 = Math.floor((lat - radius / LATM) * LATM / every), i1 = Math.floor((lat + radius / LATM) * LATM / every);
  for (let i = i0; i <= i1; i++) { const lm = lonM((i + .5) * every / LATM), j0 = Math.floor((lon * lm - radius) / every), j1 = Math.floor((lon * lm + radius) / every); for (let j = j0; j <= j1; j++) { const p = square(kind, every, i, j, seed, round, lat, lon); if (p === undefined) { loading = true; continue; } if (!p) continue; const d = metresBetween(lat, lon, p.lat, p.lon); if (d <= radius) out.push({ ...p, d }); } }
  out.sort((a, b) => a.d - b.d); return { list: out, loading };
}
/* every square of a kind in a box { s, n, w, e }, without loading any map: the exact spot where it's known already,
   a likely one where it isn't. For looking further than the map reaches (js/systems/maps.js) */
export function squaresIn(kind, every, b, seed = 0, most = 2500) {
  const out = []; for (let i = Math.floor(b.s * LATM / every); i <= Math.floor(b.n * LATM / every); i++) { const lm = lonM((i + .5) * every / LATM); for (let j = Math.floor(b.w * lm / every); j <= Math.floor(b.e * lm / every); j++) { if (out.length >= most) return out; const key = `${kind}:${i}:${j}`, ck = `${key}:0:${seed}`, f = jobs.get(ck)?.done; if (f === null) continue; const r = f || prng(hash32(ck)); out.push(f ? { key, kind, lat: f.lat, lon: f.lon, exact: true } : { key, kind, lat: (i + .12 + .76 * r()) * every / LATM, lon: (j + .12 + .76 * r()) * every / lm, exact: false }); } } return out;
}
/* one spot between r0 and r1 metres from a point (the entrance, a Stairwell on the list). null = nothing fits there, undefined = not worked out yet */
export function spotNear(kind, lat, lon, r0, r1, seed) { return ask(`near:${kind}:${lat.toFixed(5)}:${lon.toFixed(5)}:${r0}:${r1}:${seed}`, () => { const r = prng(seed); return { kind, spots: Array.from({ length: 40 }, (_, i) => { const a = r() * 6.283, d = r0 + (r1 - r0) * Math.min(1, (i / 40) * .7 + r() * .3); return [lat + Math.sin(a) * d / LATM, lon + Math.cos(a) * d / lonM(lat)]; }) }; }); }
/* the same, on any dry ground that isn't a road: for open country, where nothing passes `score` */
export function looseSpot(kind, lat, lon, metres) { return ask(`loose:${kind}:${lat.toFixed(5)}:${lon.toFixed(5)}:${metres}`, () => { const r = prng(11); return { kind, loose: true, spots: [[lat, lon], ...Array.from({ length: 40 }, () => { const a = r() * 6.283, d = metres * Math.sqrt(r()); return [lat + Math.sin(a) * d / LATM, lon + Math.cos(a) * d / lonM(lat)]; })] }; }); }
/* a place you already have: the nearest fitting spot to it, once. For saves from before places had a size, and for spots chosen
   while the map wasn't there. Changes `o` itself and gives true when it did */
export function settle(kind, o) {
  if (o.size != null) return false; const k = `${kind}:${o.lat.toFixed(6)}:${o.lon.toFixed(6)}`; let r = ask('at:' + k, () => ({ kind, exact: true, spots: [[o.lat, o.lon]] })); if (r === null) r = spotNear(kind, o.lat, o.lon, 0, 140, 7); if (!r || jobs.get('at:' + k)?.shaky) return false;
  o.lat = r.lat; o.lon = r.lon; o.turn = r.turn; o.size = r.size; return true;
}
export function beside(lat, lon, metres, angle = 1) { return { lat: lat + Math.sin(angle) * metres / LATM, lon: lon + Math.cos(angle) * metres / lonM(lat) }; }
/* the look of a place at its size */
export const sizeOf = (p) => { const l = THINGS[p.kind].sizes; return l[Math.min(p.size ?? l.length - 1, l.length - 1)]; };
