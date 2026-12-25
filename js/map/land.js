/* =====================================================================
   NEIGHBORHOODS: who lives where.             guide: docs/BOSS-MAPS.md
   The floor is cut into squares (content/maps.js, lands). Each is home to
   a few of the floor's monsters, always the same ones: one from the weak
   end of the floor's list, one from the middle and one from the strong end,
   so there's a local for every level. js/floor.js asks localTable() who
   turns up; the Borough Field Guide shows the same answer.
   The squares and their names are the same for every player. No map data is
   needed, so any place on earth can be asked about at once.
   ===================================================================== */
import MAPS from '../../content/maps.js'; import MONSTERS from '../../content/monsters.js'; import { hash32, prng, weighted } from '../util.js';
const D = MAPS.lands, LATM = 110850, lonM = (lat) => 111320 * Math.cos(lat * Math.PI / 180), made = new Map(), bands = new Map();
const mid = (id, d) => { const l = MONSTERS[id].levels || d.levels; return (l[0] + l[1]) / 2; };
/* the floor's monsters from weak to strong, cut into as many parts as there are locals */
function parts(d) { if (bands.has(d.id)) return bands.get(d.id); const ids = Object.keys(d.monsters || {}).sort((a, b) => mid(a, d) - mid(b, d) || (a < b ? -1 : 1)), n = Math.min(D.kinds, ids.length), out = Array.from({ length: n }, (_, k) => ids.slice(Math.round(k * ids.length / n), Math.round((k + 1) * ids.length / n))); bands.set(d.id, out); return out; }
function make(d, i, j) {
  const key = `${d.id}:${i}:${j}`; let L = made.get(key); if (L) return L; const r = prng(hash32('land:' + key)), lm = lonM((i + .5) * D.everyMetres / LATM), kinds = parts(d).map((ids) => weighted(Object.fromEntries(ids.map((id) => [id, d.monsters[id]])), r)), lead = kinds[Math.floor(r() * kinds.length)];
  L = { key, kinds, s: i * D.everyMetres / LATM, n: (i + 1) * D.everyMetres / LATM, w: j * D.everyMetres / lm, e: (j + 1) * D.everyMetres / lm, name: lead ? D.names[Math.floor(r() * D.names.length)].replace('{m}', MONSTERS[lead].name) : '' }; if (made.size > 4000) made.clear(); made.set(key, L); return L;
}
const row = (lat) => Math.floor(lat * LATM / D.everyMetres), col = (i, lon) => Math.floor(lon * lonM((i + .5) * D.everyMetres / LATM) / D.everyMetres);
/* the neighborhood at a place: { key, name, kinds, s, n, w, e }. d = the floor's file */
export const landAt = (d, lat, lon) => { const i = row(lat); return make(d, i, col(i, lon)); };
/* every neighborhood touching a box { s, n, w, e } */
export function landsIn(d, b, most = 900) { const out = []; for (let i = row(b.s); i <= row(b.n); i++) for (let j = col(i, b.w), j1 = col(i, b.e); j <= j1; j++) { if (out.length >= most) return out; out.push(make(d, i, j)); } return out; }
/* the floor's list of monsters with the locals made more likely. list = today's, when a day changes it (js/systems/days.js) */
export function localTable(d, lat, lon, list = d.monsters) { if (D.times <= 1) return list; const t = { ...list }; for (const id of landAt(d, lat, lon).kinds) t[id] *= D.times; return t; }
/* the levels a kind turns up at on this floor */
export const levelsOf = (d, id) => { const l = MONSTERS[id].levels || d.levels; return [Math.max(l[0], d.levels[0]), Math.min(l[1], d.levels[1])]; };
/* the local you'd most likely meet at this level; when two would do, the pickier one */
export const localFor = (d, land, level) => { const off = (id) => { const [x, y] = levelsOf(d, id); return Math.max(0, x - level, level - y) * 100 + y - x; }; return [...land.kinds].sort((a, b) => off(a) - off(b))[0]; };
