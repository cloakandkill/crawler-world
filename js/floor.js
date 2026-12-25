/* =====================================================================
   A FLOOR AT WORK: loads its file, keeps its timer, puts monsters, Safe
   Rooms and Stairwells on your streets, and knows what to do next.
   ===================================================================== */
import FLOORS from '../content/floors/index.js'; import MONSTERS from '../content/monsters.js'; import SET from '../content/settings.js'; import STATS from '../content/stats.js'; import LOOKS from '../content/looks.js'; import GUIDES from '../content/guides.js'; import { ink } from '../content/theme.js';
import { S, save } from './core/save.js'; import * as ST from './core/stats.js'; import { emit, on } from './core/events.js'; import { WM } from './map/worldmap.js'; import { around, spotNear, settle, sizeOf, beside, moveSpot } from './map/places.js'; import THINGS from '../content/map-things.js'; import { survey, besideThing } from './map/fit.js'; import { localTable } from './map/land.js'; import { ME } from './walk.js'; import { RULES } from './rules/index.js'; import { fx } from './systems/gifts.js'; import { trip } from './systems/trip.js'; import { L as LESSON } from './lessons.js'; import * as DAY from './systems/days.js'; import DAYS from '../content/days.js'; import { dist, rand, weighted, allFit, clamp, metresBetween } from './util.js';
export const FL = { waited: 0, from: null, def: null, monsters: [], places: [], loading: true, since: 0, spawnAt: 0, rules: [], quiet: [] };   // quiet: circles { x, z, r } where nothing bites (js/rules/settlements.js)
let uid = 0, G = null; export const useGame = (g) => { G = g; };
export const floorDef = (n) => FLOORS.find((f) => f.number === n); export const nextFloor = () => FLOORS.find((f) => f.id === FL.def.next) || null;
export const dayOf = DAY.dayOf;   // which day of the floor it is, and what it brings: js/systems/days.js
export function enter(n, { fresh = false } = {}) {
  leave(); const d = (FL.def = floorDef(n)); if (S.floor.number !== n || fresh) { Object.assign(S.floor, { number: n, playDays: [], entered: Date.now(), goal: 0, walked: 0, patron: DAY.patronAt(n), room: null, found: false, foundAt: null, stairs: null, key: null, seen: 0, secs: 0, told: 0, asks: {}, arrived: S.hero.level }); save(true); fresh = true; }
  FL.monsters = []; FL.places = []; FL.loading = true; FL.waited = 0; FL.from = null; FL.spawnAt = 0; const maze = d.rules.find((r) => r.use === 'maze'); G.world.unflatten(); G.world.setLook(d.look, { extra: maze?.corridorExtraMetres });
  FL.rules = d.rules.map((o) => ({ ...o, hooks: RULES[o.use] })); for (const r of FL.rules) r.hooks?.start?.(G, r); if (n > 0) emit('floor.entered', { number: n, first: fresh }); return fresh;
}
export function leave() { for (const r of FL.rules) r.hooks?.end?.(G, r); FL.rules = []; FL.quiet = []; for (const m of FL.monsters) G.world.drop(m.id); for (const p of FL.places) G.world.drop(p.id); FL.monsters = []; FL.places = []; }
/* a block with fromDay sleeps until that day of the floor */
const live = () => FL.rules.filter(DAY.ruleOn);
on('*', (f, name) => { for (const r of live()) r.hooks?.event?.(G, r, name, f); const g = goalNow(); if (g?.done === name && allFit(f, g.if)) { S.floor.goal++; save(); } });
/* you've jumped somewhere else: nothing from the old street comes along */
export function clearStreet() { for (const x of [...FL.monsters, ...FL.places]) G.world.drop(x.id); FL.monsters = []; FL.places = []; FL.quiet = []; FL.loading = true; FL.spawnAt = 0; FL.from = null; FL.waited = 0; }
export const rulesDraw = (dt) => { for (const r of live()) r.hooks?.draw?.(G, r, dt); };
/* the to-do line; steps you already did are skipped */
const doneBefore = { 'guide.met': () => { const g = Object.keys(GUIDES).find((k) => GUIDES[k].floor === FL.def.number); return !g || S.guide.met.includes(g); }, 'species.chosen': () => !!S.hero.species, 'class.chosen': () => !!S.hero.class, 'fight.won': () => S.stats.won > 0, 'loot.opened': () => S.opened > 0, 'boss.beaten': (g) => (!g.if?.monster || g.if.monster === FL.def.boss ? S.beaten[FL.def.number] : S.beatenKinds?.[g.if.monster]), 'saferoom.entered': () => S.counts['saferoom.entered'] > 0 };
export function goalNow() { const l = FL.def?.goals; if (!l) return null; while (S.floor.goal < l.length) { const g = l[S.floor.goal]; if (doneBefore[g.done]?.(g) || (g.done === 'level.up' && allFit({ level: S.hero.level }, g.if))) { S.floor.goal++; continue; } return g.done === 'floor.cleared' ? stayGoal(g) : g; } return null; }
/* the Stairwell is open. Until the last day there's something better to do than leaving */
const stayGoal = (g) => { if (!DAY.dayOf()) return g; const r = DAY.openRequests()[0]; if (r) return { text: r.text + (r.need > 1 ? ` (${r.n} of ${r.need})` : ''), day: true }; return DAY.lastDay() ? { ...g, text: DAYS.words.leaveNow } : { text: DAYS.words.done, day: true }; };
export function target(point) { if (!point) return null; if (point.lat != null) return { ...WM.at(point.lat, point.lon), pin: true }; if (point === 'practice') return FL.monsters.find((m) => m.practice) || null; if (point === 'monster') return FL.monsters.filter((m) => !m.boss && m.level <= S.hero.level + 2).sort((a, b) => dist(a.x, a.z, ME.x, ME.z) - dist(b.x, b.z, ME.x, ME.z))[0] || null; const kind = { stairwell: 'stairwell', safeRoom: 'safeRoom', entrance: 'entrance', settlement: 'settlement' }[point]; return FL.places.filter((p) => p.kind === kind).sort((a, b) => a.d - b.d)[0] || null; }
/* once a second */
export function tick() {
  const d = FL.def; if (!d) return; for (const r of live()) r.hooks?.tick?.(G, r); if (d.number === 0) return places();
  if (DAY.dayTick(G.playing() || !!G.indoors?.()) === 'over') { if (!G.fighting && !G.falling) timeout(); return; }
  if (health()) places(); if (d.monsters && G.playing()) spawn(d);
}
function health() { if (ST.health() < ST.maxHealth() && !G.busy()) ST.setHealth(ST.health() + ST.maxHealth() * ST.restPerMinute() / 60 * fx().rest); if (ST.mana() < ST.maxMana() && !G.busy()) ST.setMana(ST.mana() + ST.maxMana() / STATS.mana.minutesToFull / 60); return true; }
export function timeout() { if (SET.onTimeout === 'loseFloorGear') { const gone = S.bag.filter((i) => i.floor === FL.def.number).map((i) => i.id); S.bag = S.bag.filter((i) => !gone.includes(i.id)); for (const k of Object.keys(S.worn)) if (gone.includes(S.worn[k])) S.worn[k] = null; } /* you'd already opened the Stairwell: you go down instead of starting over */
  if (S.beaten[FL.def.number] && nextFloor() && DAYS.whenOpen === 'goDown') return G.fallDown(nextFloor()); S.beaten[FL.def.number] = 0; S.floor.seed++; emit('floor.timeout', { number: FL.def.number }); G.restartFloor(); }
/* ---------- places ---------- */
/* how far a Stairwell must be from this floor's first Safe Room: `firstMetres` in the floor's file. One you've already found stays
   where it is: S.floor.foundAt = its square and the seed. Saves from before that keep all of theirs until they start a floor again */
const stairsId = (p) => p.key + '@' + S.floor.seed, KEEP = 70;
export function stairsMayStand(p) { const r = S.floor.room, d = FL.def.stairwells; if (!r) return !FL.def.safeRooms; if (S.floor.found && !S.floor.foundAt) S.floor.foundAt = 'all@' + S.floor.seed; return metresBetween(p.lat, p.lon, r.lat, r.lon) >= ([stairsId(p), 'all@' + S.floor.seed].includes(S.floor.foundAt) ? KEEP : Math.max(KEEP, d?.firstMetres || 0)); }
export function places() {
  const d = FL.def, want = [], R = SET.map.loadMetres * .92; let loading = false; const put = (o) => { const m = WM.at(o.lat, o.lon); want.push({ ...o, id: 'p:' + o.key, x: m.x, z: m.z, d: dist(m.x, m.z, ME.x, ME.z) }); };
  /* a remembered spot is only shown once room was found for the whole model. After a while without a map it's shown as it is */
  const known = (kind, o) => { if (o.size != null) return true; if (settle(kind, o)) { save(); return true; } FL.waited++; if (FL.waited < 12) loading = true; return FL.waited >= 12; };
  if (d.number === 0 && G.entrance && known('entrance', G.entrance)) put({ kind: 'entrance', key: 'entrance', ...G.entrance, name: 'The entrance', colour: ink('pink') });
  if (d.number > 0) {
    /* visiting somebody: the door you came out of stays where it is (js/systems/trip.js) */
    const V = trip()?.number === d.number ? trip().door : null, v0 = V && WM.at(V.lat, V.lon), byV = (m, r) => !!v0 && dist(m.x, m.z, v0.x, v0.z) < r;
    /* Safe Rooms and Stairwells keep apart, so their doors and signs never sit on top of each other */
    const stairs = d.stairwells ? around('stairwell', d.stairwells.everyMetres, ME.lat, ME.lon, 2400, S.floor.seed) : null;
    if (d.safeRooms) {
      if (!S.floor.room) { const from = (FL.from ||= { lat: ME.lat, lon: ME.lon }), s = spotNear('safeRoom', from.lat, from.lon, 45, 130, S.floor.seed + 31); if (s) S.floor.room = { lat: s.lat, lon: s.lon, turn: s.turn, size: s.size }; else if (s === null) S.floor.room = beside(from.lat, from.lon, 32, 2.4); else loading = true; if (S.floor.room) save(); }
      const near = around('safeRoom', d.safeRooms.everyMetres, ME.lat, ME.lon, R, 0); loading ||= near.loading; const r0 = S.floor.room && WM.at(S.floor.room.lat, S.floor.room.lon); if (r0 && !byV(r0, 60) && known('safeRoom', S.floor.room)) put({ kind: 'safeRoom', key: 'first', ...S.floor.room, name: 'Safe Room', colour: ink('cyan') });
      for (const p of near.list) { const m = WM.at(p.lat, p.lon); if ((r0 && dist(m.x, m.z, r0.x, r0.z) < 90) || byV(m, 90)) continue; if (stairs?.list.some((q) => { if (!stairsMayStand(q)) return false; const a = WM.at(q.lat, q.lon); return dist(m.x, m.z, a.x, a.z) < 48; })) continue; put({ ...p, name: 'Safe Room', colour: ink('cyan') }); }
    }
    if (d.stairwells) { const s = stairs; let list = s.list.filter((q) => stairsMayStand(q) && !byV(WM.at(q.lat, q.lon), 70)); if (!list.length && !s.loading && (S.floor.room || !d.safeRooms) && (S.floor.stairs || S.floor.walked > d.stairwells.openBesideAfterMetres)) { S.floor.stairs ||= beside(ME.lat, ME.lon, 30, 1); if (known('stairwell', S.floor.stairs)) list = [{ ...S.floor.stairs, key: 'beside', kind: 'stairwell' }]; } list.slice(0, 4).forEach((p) => put({ ...p, name: 'Stairwell', open: !!S.beaten[d.number], boss: d.boss, colour: ink('amber') })); }
  }
  for (const r of live()) r.hooks?.places?.(G, r, put);
  if (d.number > 0 && trip()?.number === d.number) { const V = trip().door, a = WM.at(V.lat, V.lon); if (!want.some((p) => ['safeRoom', 'settlement'].includes(p.kind) && dist(p.x, p.z, a.x, a.z) < 60) && known('safeRoom', V)) put(visitDoor()); }
  FL.loading = loading; const ids = new Set(want.map((w) => w.id)); for (const p of FL.places) if (!ids.has(p.id)) G.world.drop(p.id); FL.places = want; const st = want.find((p) => p.kind === 'stairwell' && p.d <= (d.stairwells?.foundMetres ?? G.reach)); if (st && !S.floor.found) { S.floor.found = true; S.floor.foundAt = stairsId(st); save(); emit('stairwell.found', {}); }
  for (const m of FL.monsters.filter((m) => m.boss && !m.lair && !m.roam && !want.some((p) => p.id === m.at))) { G.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); } for (const p of want) if (p.boss && !p.open && p.d < R && !FL.monsters.some((m) => m.at === p.id)) { const b = waitBy(p, p.boss); if (b) FL.monsters.push({ id: 'm' + uid++, type: p.boss, level: MONSTERS[p.boss].level, boss: true, at: p.id, ox: b.ox, oz: b.oz, k: b.k, x: p.x + b.ox, z: p.z + b.oz, born: G.time }); }
  /* trees, lamps and maze walls make way for everything that stands here */
  const U = 1 / 0.2; WM.setClear([...want.map((p) => { const T = sizeOf(p); return { id: p.id + (p.size ?? '') + p.lat.toFixed(6), lat: p.lat, lon: p.lon, turn: p.turn || 0, box: T.box.map((v) => v * T.scale * U), front: THINGS[p.kind].front, near: p.d < 130 }; }), ...FL.monsters.filter((m) => m.boss && !m.roam).map((m) => { const g = WM.toGeo(m.x, m.z), r = girth(m.type) * (m.k || 1) * U; return { id: m.id, lat: g.lat, lon: g.lon, turn: 0, box: [-r, r, -r, r], front: 0, near: dist(m.x, m.z, ME.x, ME.z) < 130 }; })]);
}
export const girth = (type) => THINGS.boss.round[type] || THINGS.boss.usual;
/* where somebody big waits next to a place: not in a wall, not in front of its door. { ox, oz, k: how much smaller } or null while the map loads */
export function waitBy(p, type) { const A = survey(WM, p.lat, p.lon); return A ? besideThing(A, THINGS[p.kind], { size: p.size ?? THINGS[p.kind].sizes.length - 1, turn: p.turn || 0 }, girth(type), THINGS.boss.shrink) : null; }
export const visitDoor = () => ({ kind: 'safeRoom', key: 'visit', ...trip().door, name: 'Safe Room', colour: ink('cyan') });
export function movePlace(p) { if (p.key === 'visit') return; if (p.key === 'first') { S.floor.seed += 1; S.floor.room = null; FL.from = null; } else moveSpot(p.key); G.world.drop(p.id); FL.places = FL.places.filter((x) => x !== p); emit(p.kind === 'safeRoom' ? 'saferoom.moved' : 'stairwell.moved', {}); places(); }
/* ---------- monsters ---------- */
/* who turns up at this level: those whose `levels` include it, or else whoever is closest to it. Exported for the checker */
export function whoAt(table, level, rnd) { const far = (id) => { const l = MONSTERS[id].levels; return l ? Math.max(0, l[0] - level, level - l[1]) : 0; }, ids = Object.keys(table), near = Math.min(...ids.map(far)); return weighted(Object.fromEntries(ids.filter((id) => far(id) === near).map((id) => [id, table[id]])), rnd); }
function spawn(d) {
  const s = d.spawns, mine = FL.monsters.filter((m) => !m.boss && !m.practice); for (const m of mine) if (dist(m.x, m.z, ME.x, ME.z) > s.leaveAfterMetres) { G.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); }
  if (LESSON.hold || LESSON.on === 'fighting' || mine.length >= s.max || G.time - FL.spawnAt < (mine.length < 3 ? .8 : s.everySeconds) || WM.readiness(ME.x, ME.z) < .4) return; const p = WM.streetSpot(ME.x, ME.z, s.ring[0], s.ring[1]); if (!p || FL.quiet.some((q) => dist(q.x, q.z, p[0], p[1]) < q.r + 8) || FL.monsters.some((m) => dist(m.x, m.z, p[0], p[1]) < 14) || FL.places.some((q) => dist(q.x, q.z, p[0], p[1]) < 24)) return; FL.spawnAt = G.time;
  const L = S.hero.level, geo = WM.toGeo(p[0], p[1]), T = DAY.today(), lv = DAY.levelsNow(d), dare = Math.random() < s.dareChance + T.dare && S.stats.won > 3, level = dare ? Math.min(L + Math.round(rand(...s.dareGap)), lv[1] + s.dareGap[0]) : clamp(L + Math.floor(rand(-1.4, 1.5)), ...lv); FL.monsters.push({ id: 'm' + uid++, type: whoAt(localTable(d, geo.lat, geo.lon, DAY.monstersNow(d)), level > d.levels[1] ? d.levels[1] - Math.floor(Math.random() * 4) : level), level, x: p[0], z: p[1], hx: p[0], hz: p[1], born: G.time, dare });
}
export function practice(type, level, easy) { dropPractice(); let x = null, z = null;
  /* somewhere near you with nothing built on it */
  for (const turn of [-1, 1, -.4, .4, -1.7, 1.7, 2.4, -2.4, 3.1]) for (const far of [13, 18, 24]) { const a = G.world.yaw + Math.PI + turn, X = ME.x + Math.sin(a) * far, Z = ME.z + Math.cos(a) * far; if (x == null && WM.free(X, Z) && [0, 1, 2, 3].every((i) => WM.free(X + Math.sin(i * 1.571) * 4, Z + Math.cos(i * 1.571) * 4)) && !FL.places.some((p) => dist(p.x, p.z, X, Z) < 15)) { x = X; z = Z; } }
  if (x == null) { const a = G.world.yaw + Math.PI - 1; x = ME.x + Math.sin(a) * 13; z = ME.z + Math.cos(a) * 13; }
  FL.monsters.push({ id: 'm' + uid++, type, level, easy, practice: true, x, z, hx: x, hz: z, born: G.time }); }
export function dropPractice() { for (const m of FL.monsters.filter((m) => m.practice)) remove(m); }
export function remove(m) { G.world.drop(m.id); const i = FL.monsters.indexOf(m); if (i >= 0) FL.monsters.splice(i, 1); }
/* m.held: js/aggro.js is moving this one */
export function wander(dt) { for (const m of FL.monsters) { if (m.held || m.roam) continue; if (m.boss) { const p = FL.places.find((q) => q.id === m.at); if (p) { m.x = p.x + m.ox; m.z = p.z + m.oz; } m.face = Math.atan2(ME.x - m.x, ME.z - m.z); continue; } if (!m.tx && Math.random() < dt * .22) { const a = rand(0, 6.28), r = rand(2, 7); const x = m.hx + Math.cos(a) * r, z = m.hz + Math.sin(a) * r; if (m.practice || (WM.clearance(x, z) < 0 && WM.free(x, z))) { m.tx = x; m.tz = z; } } m.moving = false; if (m.tx) { const d = dist(m.x, m.z, m.tx, m.tz); if (d < .4) m.tx = null; else { const s = Math.min(d, dt * 3.2); m.face = Math.atan2(m.tx - m.x, m.tz - m.z); m.x += (m.tx - m.x) / d * s; m.z += (m.tz - m.z) / d * s; m.moving = true; } } } }
export function shift(dx, dz) { for (const m of FL.monsters) { m.x += dx; m.z += dz; if (m.hx != null) { m.hx += dx; m.hz += dz; } if (m.tx) { m.tx += dx; m.tz += dz; } if (m.route) for (const p of m.route) { p[0] += dx; p[1] += dz; } } for (const q of FL.quiet) { q.x += dx; q.z += dz; } for (const p of FL.places) { p.x += dx; p.z += dz; } }
