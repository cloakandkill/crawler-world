/* =====================================================================
   BOSS MAPS: which ones you have and what they show.
   guide: docs/BOSS-MAPS.md · numbers and words: content/maps.js
   The drawing is in js/ui/mapscreen.js. Other players are never on this
   map, whatever they've chosen: that's what js/social/onmap.js is for.
   ===================================================================== */
import MAPS from '../../content/maps.js'; import MONSTERS from '../../content/monsters.js'; import { S, save, extra } from '../core/save.js'; import { on, emit } from '../core/events.js'; import { FL, stairsMayStand } from '../floor.js'; import { ME } from '../walk.js'; import { WM } from '../map/worldmap.js'; import { around, squaresIn } from '../map/places.js'; import { whoIs, backIn, roomFor } from '../rules/bosses.js'; import { nameOf } from '../rules/settlements.js'; import { metresBetween, dist } from '../util.js'; import { fx } from './gifts.js';
const D = MAPS.screen, MILE = 1609.34, LATM = 110850, lonM = (lat) => 111320 * Math.cos(lat * Math.PI / 180), KINDS = Object.keys(MAPS.maps), RANK = ['neighbourhood', 'borough', 'city', 'province', 'country', 'floor'];
export const widthOf = (kind) => MAPS.maps[kind].miles * MILE;
export const boxAt = (lat, lon, across) => { const a = across / 2 / LATM, o = across / 2 / lonM(lat); return { s: lat - a, n: lat + a, w: lon - o, e: lon + o }; };
export const inBox = (b, lat, lon) => lat >= b.s && lat <= b.n && lon >= b.w && lon <= b.e;
export const touch = (a, b) => a.w <= b.e && b.w <= a.e && a.s <= b.n && b.s <= a.n;

/* ---------- the maps you have: S.ext.maps = { list: [{ kind, lat, lon, floor, boss, at }], unseen } ---------- */
const mine = () => { const m = extra('maps', { list: [] }); m.list ||= []; return m; };
export const owned = (kind) => mine().list.filter((m) => m.floor === FL.def?.number && MAPS.maps[m.kind] && (!kind || m.kind === kind));
export const unseen = () => mine().unseen || 0, looked = () => { if (mine().unseen) { mine().unseen = 0; save(); } };
/* which map a boss drops, or null */
export function mapOf(monster) { const M = MONSTERS[monster]; return M?.boss && MAPS.maps[M.tier] && !MAPS.noMap.includes(monster) ? M.tier : null; }
export function give(kind, lat, lon, boss) {
  const me = mine(), old = owned(kind).find((m) => metresBetween(m.lat, m.lon, lat, lon) < widthOf(kind) * MAPS.closeShare || MAPS.follows), m = { kind, lat: +lat.toFixed(5), lon: +lon.toFixed(5), floor: FL.def.number, boss, at: Date.now() };
  if (old) me.list.splice(me.list.indexOf(old), 1); else me.unseen = (me.unseen || 0) + 1; me.list.push(m); const all = owned(kind); if (all.length > MAPS.mostOfEach) me.list.splice(me.list.indexOf(all[0]), 1); save(); emit('map.found', { map: kind, boss, again: !!old }); return { map: m, again: !!old };
}
on('floor.timeout', (f) => { const me = mine(); me.list = me.list.filter((m) => m.floor !== f.number); me.unseen = 0; load(); seen = { ...seen, cells: [], has: new Set(), dirty: true }; keep(); save(); });
/* the squares your maps cover: [{ kind, shows, ink, lat, lon, box }] */
export const covers = () => owned().map((m) => { const at = MAPS.follows ? { lat: ME.lat, lon: ME.lon } : m, K = MAPS.maps[m.kind]; return { kind: m.kind, shows: K.shows, ink: K.ink, lat: at.lat, lon: at.lon, box: boxAt(at.lat, at.lon, widthOf(m.kind)) }; });

/* ---------- the fog: where you've walked. Kept on this phone only, apart from the save, so it never goes online ---------- */
const KEY = 'crawler-world/walked-v1', F = MAPS.fog, STEP = F.seesMetres * .7, sees = () => F.seesMetres * fx().mapSees; let seen = { id: '', floor: -1, cells: [], has: new Set(), dirty: false };
const cellAt = (lat, lon) => { const i = Math.floor(lat * LATM / STEP); return `${i}:${Math.floor(lon * lonM((i + .5) * STEP / LATM) / STEP)}`; };
const place = (c) => { const [i, j] = c.split(':').map(Number), lat = (i + .5) * STEP / LATM; return { lat, lon: (j + .5) * STEP / lonM(lat) }; };
function load() { const n = FL.def?.number ?? -1; if (seen.id === S.id && seen.floor === n) return; keep(); let all = {}; try { all = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { } const cells = all.id === S.id && Array.isArray(all.floors?.[n]) ? all.floors[n] : []; seen = { id: S.id, floor: n, cells, has: new Set(cells), dirty: false }; }
export function keep() { if (!seen.dirty || seen.floor < 1) return; seen.dirty = false; let all = {}; try { all = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { } if (all.id !== S.id) all = { id: S.id, floors: {} }; all.floors[seen.floor] = F.remember ? seen.cells : []; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { } }
let was = null;
export function walk() {   // once a second while you're out on a floor
  load(); if (seen.floor < 1) return; const a = was && was.floor === seen.floor && metresBetween(was.lat, was.lon, ME.lat, ME.lon) < 400 ? was : ME, n = Math.max(1, Math.ceil(metresBetween(a.lat, a.lon, ME.lat, ME.lon) / STEP)); was = { lat: ME.lat, lon: ME.lon, floor: seen.floor };
  for (let k = 1; k <= n; k++) { const c = cellAt(a.lat + (ME.lat - a.lat) * k / n, a.lon + (ME.lon - a.lon) * k / n); if (seen.has.has(c)) continue; seen.has.add(c); seen.cells.push(c); seen.dirty = true; while (seen.cells.length > F.mostSquares) seen.has.delete(seen.cells.shift()); }
}
/* clear circles touching a box: [{ lat, lon }], each fogMetres() wide, you included */
/* squares to look at round a spot. More of them when you see further (the Pathfinder skill) */
const AROUND = []; const around2 = () => { const n = Math.ceil(sees() / STEP); return (AROUND[n] ||= Array.from({ length: (2 * n + 1) ** 2 }, (_, i) => [Math.floor(i / (2 * n + 1)) - n, i % (2 * n + 1) - n])); }; export const fogMetres = sees;
export function walked(b) { load(); const out = [{ lat: ME.lat, lon: ME.lon }], r = sees(), p = r / LATM, q = r / lonM(ME.lat); for (const c of seen.cells) { const o = place(c); if (o.lat > b.s - p && o.lat < b.n + p && o.lon > b.w - q && o.lon < b.e + q) out.push(o); } return out; }
export const inWalked = (lat, lon) => metresBetween(lat, lon, ME.lat, ME.lon) < sees() || (load(), around2().some(([a, b]) => { const c = cellAt(lat + a * STEP / LATM, lon + b * STEP / lonM(lat)); if (!seen.has.has(c)) return false; const o = place(c); return metresBetween(lat, lon, o.lat, o.lon) < sees(); }));

/* ---------- what's on the map ---------- */
/* a square you have the streets of needs its places looked up. One kind at a time, so nothing stutters; true while there's more to do */
const asked = new Map();
export function settle(view) {
  const d = FL.def; if (!d?.number) return false; const jobs = []; for (const c of covers()) if ((c.shows.includes('places') || c.shows.includes('bosses')) && touch(c.box, view)) { const k = `${d.id}:${c.lat}:${c.lon}:${S.floor.seed}`, r = widthOf(c.kind) * .71; if (c.shows.includes('places')) { if (d.stairwells) jobs.push([k, 'stairwell', d.stairwells.everyMetres, c, r, S.floor.seed]); if (d.safeRooms) jobs.push([k, 'safeRoom', d.safeRooms.everyMetres, c, r, 0]); const t = FL.rules.find((x) => x.use === 'settlements'); if (t) jobs.push([k, 'settlement', t.everyMetres, c, r, 0]); } if (c.shows.includes('bosses')) for (const o of lairs()) jobs.push([k, o.kind, o.everyMetres, c, r, S.floor.seed, roomFor(o)]); }
  const next = jobs.find(([k, kind]) => asked.get(k + kind) !== 'done'); if (!next) return false; const [k, kind, every, c, r, seed, room] = next; if (asked.size > 400) asked.clear(); if (!around(kind, every, c.lat, c.lon, r, seed, room).loading) asked.set(k + kind, 'done'); return true;
}
const lairs = () => FL.rules.filter((o) => o.use === 'bosses' && o.kind);
const known = (cs, what, lat, lon) => cs.some((c) => c.shows.includes(what) && inBox(c.box, lat, lon));
/* everything to mark inside a box. wide = metres across the screen: far out, small things are left off
   [{ id, kind, name, lat, lon, exact, ... }]  kinds: safeRoom stairwell settlement boss monster */
export function pins(view, wide) {
  const d = FL.def, X = fx(), out = [], had = new Set(), cs = covers(); if (!d?.number || !WM.F) return out; const near = (lat, lon) => metresBetween(lat, lon, ME.lat, ME.lon), clear = (what, lat, lon) => known(cs, what, lat, lon) || inWalked(lat, lon), put = (p) => { if (!had.has(p.id) && inBox(view, p.lat, p.lon)) { had.add(p.id); out.push({ ...p, d: near(p.lat, p.lon) }); } };
  const boss = (type, o) => ({ kind: 'boss', type, name: MONSTERS[type].name, level: MONSTERS[type].level, tier: MONSTERS[type].tier || 'neighbourhood', ...o }), rank = (t) => RANK.indexOf(MONSTERS[t].tier || 'neighbourhood');
  /* close by the floor itself knows best. Safe Rooms shine through the fog, as in the books */
  const taken = FL.places.filter((p) => ['safeRoom', 'stairwell', 'settlement'].includes(p.kind)); if (wide < 9000) for (const p of taken) if (p.kind === 'safeRoom' || clear('places', p.lat, p.lon) || (p.kind === 'stairwell' && (p.d < 130 || X.mapStairs))) put({ id: p.key, kind: p.kind, name: p.name, lat: p.lat, lon: p.lon, exact: true, open: p.open });
  for (const m of FL.monsters) { if (m.practice || m.stands) continue; const g = WM.toGeo(m.x, m.z); if (m.boss) { if (X.mapBosses || clear('bosses', g.lat, g.lon) || known(cs, 'stars', g.lat, g.lon)) put(boss(m.type, { id: m.lair || m.at || m.id, lat: g.lat, lon: g.lon, exact: true, moves: !!m.roam })); if (m.at) had.add('b:' + m.at.slice(2)); } else if (wide < 3000 && (X.mapMonsters || clear('monsters', g.lat, g.lon))) put({ id: m.id, kind: 'monster', type: m.type, name: MONSTERS[m.type].name, level: m.level, lat: g.lat, lon: g.lon, exact: true, moves: true }); }
  /* further away: what the maps say */
  const first = S.floor.room, apart = (p, q, m) => !q || metresBetween(p.lat, p.lon, q.lat, q.lon) > m, far = (p) => near(p.lat, p.lon) > 600 || !taken.length;
  for (const c of cs) {
    if (!touch(c.box, view)) continue; const b = { s: Math.max(c.box.s, view.s), n: Math.min(c.box.n, view.n), w: Math.max(c.box.w, view.w), e: Math.min(c.box.e, view.e) }, stars = c.shows.includes('stars');
    if (c.shows.includes('places') && wide < 9000) {
      const st = d.stairwells ? squaresIn('stairwell', d.stairwells.everyMetres, b, S.floor.seed).filter((p) => p.exact && stairsMayStand(p)) : []; for (const p of st) if (far(p) && inBox(c.box, p.lat, p.lon)) put({ id: p.key, kind: 'stairwell', name: 'Stairwell', lat: p.lat, lon: p.lon, exact: true, open: !!S.beaten[d.number] });
      if (d.safeRooms) for (const p of squaresIn('safeRoom', d.safeRooms.everyMetres, b)) if (p.exact && far(p) && inBox(c.box, p.lat, p.lon) && apart(p, first, 90) && st.every((q) => apart(p, q, 35))) put({ id: p.key, kind: 'safeRoom', name: 'Safe Room', lat: p.lat, lon: p.lon, exact: true });
      const t = FL.rules.find((x) => x.use === 'settlements'); if (t) for (const p of squaresIn('settlement', t.everyMetres, b)) if (p.exact && far(p) && inBox(c.box, p.lat, p.lon)) put({ id: p.key, kind: 'settlement', name: nameOf(t, p.key), lat: p.lat, lon: p.lon, exact: true });
    }
    if (c.shows.includes('bosses') || stars) for (const o of lairs()) {
      if (wide > D.smallFrom && o.list.every((t) => rank(t) < 1)) continue;   // seen from high up, only the big names
      for (const p of squaresIn(o.kind, o.everyMetres, b, S.floor.seed)) { if (!inBox(c.box, p.lat, p.lon) || (!stars && !p.exact)) continue; const back = backIn(o, p.key), t = whoIs(o, p.key); if (!back && near(p.lat, p.lon) < 380) continue; put(boss(t, { id: p.key, lat: p.lat, lon: p.lon, exact: p.exact, back, lair: p.key })); }
    }
    /* the one that sits on every Stairwell */
    if (d.boss && d.stairwells && wide <= D.smallFrom && (stars || c.shows.includes('bosses')) && !S.beaten[d.number]) for (const p of squaresIn('stairwell', d.stairwells.everyMetres, b, S.floor.seed)) { if (had.has('b:' + p.key) || !stairsMayStand(p) || !inBox(c.box, p.lat, p.lon) || (!stars && !p.exact) || near(p.lat, p.lon) < 600) continue; put(boss(d.boss, { id: 'b:' + p.key, lat: p.lat + 13 / LATM, lon: p.lon, exact: p.exact })); }
  }
  return out;
}
/* does the Field Guide cover this place? */
export const livesAt = (lat, lon) => known(covers(), 'lives', lat, lon);
export { KINDS, RANK };
