/* =====================================================================
   PLACES: where Stairwells, Safe Rooms, the entrance and the tutorial hall
   stand in the real world. (Idea and safety rules from EPIC, js/places.js.)
   The world is cut into squares of `everyMetres`; each square always gets
   the same spot, chosen from the map: beside a path or in a park, never on
   a road, in a building, on rails or in water. You only ever need to get
   within settings.walk.reachMetres.
   "Move this spot" on a place picks another one for that square.
   ===================================================================== */
import SET from '../../content/settings.js'; import { WM } from './worldmap.js'; import { S, save } from '../core/save.js'; import { hash32, prng, metresBetween } from '../util.js';
const LATM = 110850, lonM = (lat) => 111320 * Math.cos(lat * Math.PI / 180), found = new Map();
/* how good a spot is: 0 = never, higher = better. Exported for the checker */
export function score(p) {
  if (!p || p.failed || p.building || p.water || p.rail < 14 || p.big < 22 || p.road < 7.5 || p.track < 3) return 0; if (p.areas.has('industrial') || p.areas.has('cemetery') || p.areas.has('water') || p.areas.has('farm') || p.areas.has('wetland')) return 0;
  let v = 1; if (p.areas.has('park')) v += 4; if (p.areas.has('grass') || p.areas.has('sport')) v += 1.5; if (p.path < 14) v += 4; else if (p.path < 40) v += 1.5; if (p.road < 32) v += 1.5; if (p.areas.has('commercial') || p.areas.has('paved')) v += 1; if (p.areas.has('institution')) v -= 3; if (p.path > 45 && p.road > 45) v -= 3; return v;
}
/* the best of `tries` spots; pick(i) gives a [lat, lon]. undefined = the map there hasn't loaded yet */
function best(pick, tries) { let top = null, bv = 0; for (let i = 0; i < tries; i++) { const [lat, lon] = pick(i), p = WM.probe(lat, lon); if (p === null) return undefined; const v = score(p); if (v > bv) { bv = v; top = { lat, lon, v }; if (v >= 8) break; } } return top; }
function square(kind, every, i, j, seed) {
  const key = `${kind}:${i}:${j}`, n = S.moved[key] || 0, ck = key + ':' + n + ':' + seed; if (found.has(ck)) return found.get(ck); const lat0 = i * every / LATM, lm = lonM((i + .5) * every / LATM), r = prng(hash32(ck));
  const spots = Array.from({ length: 16 }, () => [lat0 + (.12 + .76 * r()) * every / LATM, (j + .12 + .76 * r()) * every / lm]), b = best((k) => spots[k], 16); if (b === undefined) return undefined; const out = b ? { ...b, key, kind } : null; found.set(ck, out); return out;
}
/* every place of a kind within `radius` metres, nearest first */
export function around(kind, every, lat, lon, radius, seed = 0) {
  const out = []; let loading = false; const i0 = Math.floor((lat - radius / LATM) * LATM / every), i1 = Math.floor((lat + radius / LATM) * LATM / every);
  for (let i = i0; i <= i1; i++) { const lm = lonM((i + .5) * every / LATM), j0 = Math.floor((lon * lm - radius) / every), j1 = Math.floor((lon * lm + radius) / every); for (let j = j0; j <= j1; j++) { const p = square(kind, every, i, j, seed); if (p === undefined) { loading = true; continue; } if (!p) continue; const d = metresBetween(lat, lon, p.lat, p.lon); if (d <= radius) out.push({ ...p, d }); } }
  out.sort((a, b) => a.d - b.d); return { list: out, loading };
}
export function moveSpot(key) { S.moved[key] = (S.moved[key] || 0) + 1; save(); }
/* one spot between r0 and r1 metres from you (the entrance). null = nothing safe there, undefined = still loading */
export function spotNear(lat, lon, r0, r1, seed) { const r = prng(seed), s = Array.from({ length: 26 }, (_, i) => { const a = r() * 6.283, d = r0 + (r1 - r0) * Math.min(1, (i / 26) * .7 + r() * .3); return [lat + Math.sin(a) * d / LATM, lon + Math.cos(a) * d / lonM(lat)]; }); return best((i) => s[i], 26); }
export function beside(lat, lon, metres, angle = 1) { return { lat: lat + Math.sin(angle) * metres / LATM, lon: lon + Math.cos(angle) * metres / lonM(lat) }; }
