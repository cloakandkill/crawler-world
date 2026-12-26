/* =====================================================================
   A FLOOR AT WORK: loads its file, keeps its timer, puts monsters, Safe
   Rooms and Stairwells on your streets, and knows what to do next.
   ===================================================================== */
import FLOORS from '../content/floors/index.js'; import MONSTERS from '../content/monsters.js'; import SET from '../content/settings.js'; import STATS from '../content/stats.js'; import LOOKS from '../content/looks.js'; import GUIDES from '../content/guides.js'; import { ink } from '../content/theme.js';
import { S, save } from './core/save.js'; import * as ST from './core/stats.js'; import { emit, on } from './core/events.js'; import { WM } from './map/worldmap.js'; import { settle, sizeOf } from './map/places.js'; import * as FIX from './map/fixed.js'; import { onStreet } from './map/path.js'; import THINGS from '../content/map-things.js'; import { survey, besideThing } from './map/fit.js'; import { localTable } from './map/land.js'; import { ME } from './walk.js'; import { RULES } from './rules/index.js'; import { fx } from './systems/gifts.js'; import { trip } from './systems/trip.js'; import { L as LESSON } from './lessons.js'; import * as DAY from './systems/days.js'; import DAYS from '../content/days.js'; import { dist, rand, weighted, allFit, clamp, prng, hash32 } from './util.js';
export const FL = { waited: 0, def: null, monsters: [], places: [], loading: true, since: 0, spawnAt: 0, rules: [], quiet: [] };   // quiet: circles { x, z, r } where nothing bites (js/rules/settlements.js)
let uid = 0, G = null; export const useGame = (g) => { G = g; };
export const floorDef = (n) => FLOORS.find((f) => f.number === n); export const nextFloor = () => FLOORS.find((f) => f.id === FL.def.next) || null;
export const dayOf = DAY.dayOf;   // which day of the floor it is, and what it brings: js/systems/days.js
export function enter(n, { fresh = false } = {}) {
  leave(); const d = (FL.def = floorDef(n)); FIX.load(n); FIX.load(n + 1); for (const k of ['room', 'stairs', 'foundAt']) delete S.floor[k];   /* saves from when each player had doors of their own */ if (S.floor.number !== n || fresh) { Object.assign(S.floor, { number: n, playDays: [], entered: Date.now(), goal: 0, walked: 0, patron: DAY.patronAt(n), found: false, key: null, seen: 0, secs: 0, told: 0, asks: {}, arrived: S.hero.level }); save(true); fresh = true; }
  FL.monsters = []; FL.places = []; FL.loading = true; FL.waited = 0; FL.spawnAt = 0; const maze = d.rules.find((r) => r.use === 'maze'); G.world.unflatten(); G.world.setLook(d.look, { extra: maze?.corridorExtraMetres });
  FL.rules = d.rules.map((o) => ({ ...o, hooks: RULES[o.use] })); for (const r of FL.rules) r.hooks?.start?.(G, r); if (n > 0) emit('floor.entered', { number: n, first: fresh }); return fresh;
}
export function leave() { for (const r of FL.rules) r.hooks?.end?.(G, r); FL.rules = []; FL.quiet = []; for (const m of FL.monsters) G.world.drop(m.id); for (const p of FL.places) G.world.drop(p.id); FL.monsters = []; FL.places = []; }
/* a block with fromDay sleeps until that day of the floor */
const live = () => FL.rules.filter(DAY.ruleOn);
on('*', (f, name) => { for (const r of live()) r.hooks?.event?.(G, r, name, f); const g = goalNow(); if (g?.done === name && allFit(f, g.if)) { S.floor.goal++; save(); } });
/* you've jumped somewhere else: nothing from the old street comes along */
export function clearStreet() { for (const x of [...FL.monsters, ...FL.places]) G.world.drop(x.id); FL.monsters = []; FL.places = []; FL.quiet = []; FL.loading = true; FL.spawnAt = 0; FL.waited = 0; }
export const rulesDraw = (dt) => { for (const r of live()) r.hooks?.draw?.(G, r, dt); };
/* the to-do line; steps you already did are skipped */
const doneBefore = { 'guide.met': () => { const g = Object.keys(GUIDES).find((k) => GUIDES[k].floor === FL.def.number); return !g || S.guide.met.includes(g); }, 'species.chosen': () => !!S.hero.species, 'class.chosen': () => !!S.hero.class, 'fight.won': () => S.stats.won > 0, 'loot.opened': () => S.opened > 0, 'boss.beaten': (g) => (!g.if?.monster || g.if.monster === FL.def.boss ? S.beaten[FL.def.number] : S.beatenKinds?.[g.if.monster]), 'saferoom.entered': () => S.counts['saferoom.entered'] > 0 };
export function goalNow() { const l = FL.def?.goals; if (!l) return null; while (S.floor.goal < l.length) { const g = l[S.floor.goal]; if (doneBefore[g.done]?.(g) || (g.done === 'level.up' && allFit({ level: S.hero.level }, g.if))) { S.floor.goal++; continue; } return g.done === 'floor.cleared' ? stayGoal(g) : g; } return null; }
/* the Stairwell is open. Until the last day there's something better to do than leaving */
const stayGoal = (g) => { if (!DAY.dayOf()) return g; const r = DAY.openRequests()[0]; if (r) return { text: r.text + (r.need > 1 ? ` (${r.n} of ${r.need})` : ''), day: true }; return DAY.lastDay() ? { ...g, text: DAYS.words.leaveNow } : { text: DAYS.words.done, day: true }; };
export function target(point) { if (!point) return null; if (point.lat != null) return { ...WM.at(point.lat, point.lon), pin: true }; if (point === 'practice') return FL.monsters.find((m) => m.practice) || null; if (point === 'monster') return FL.monsters.filter((m) => !m.boss && m.level <= S.hero.level + 2).sort((a, b) => dist(a.x, a.z, ME.x, ME.z) - dist(b.x, b.z, ME.x, ME.z))[0] || null; const kind = { stairwell: 'stairwell', safeRoom: 'safeRoom', entrance: 'entrance', settlement: 'settlement' }[point]; const here = FL.places.filter((p) => p.kind === kind).sort((a, b) => a.d - b.d)[0] || null; return here || kind !== 'stairwell' ? here : farStairs(); }
/* the nearest Stairwell when none is close enough to stand on your streets yet */
function farStairs() { const p = FL.def && FIX.nearest(FL.def, ME.lat, ME.lon)[0]; return p ? { ...p, short: p.name, ...WM.at(p.lat, p.lon), far: true } : null; }
/* once a second */
export function tick() {
  const d = FL.def; if (!d) return; for (const r of live()) r.hooks?.tick?.(G, r); if (d.number === 0) return places();
  if (DAY.dayTick(G.playing() || !!G.indoors?.()) === 'over') { if (!G.fighting && !G.falling) timeout(); return; }
  if (health()) places(); if (d.monsters && G.playing()) spawn(d);
}
function health() { if (ST.health() < ST.maxHealth() && !G.busy()) ST.setHealth(ST.health() + ST.maxHealth() * ST.restPerMinute() / 60 * fx().rest); if (ST.mana() < ST.maxMana() && !G.busy()) ST.setMana(ST.mana() + ST.maxMana() / STATS.mana.minutesToFull / 60); return true; }
export function timeout() { if (SET.onTimeout === 'loseFloorGear') { const gone = S.bag.filter((i) => i.floor === FL.def.number).map((i) => i.id); S.bag = S.bag.filter((i) => !gone.includes(i.id)); for (const k of Object.keys(S.worn)) if (gone.includes(S.worn[k])) S.worn[k] = null; } /* you'd already opened the Stairwell: you go down instead of starting over */
  if (S.beaten[FL.def.number] && nextFloor() && DAYS.whenOpen === 'goDown') return G.fallDown(nextFloor()); S.beaten[FL.def.number] = 0; S.lairs = {};   /* the floor starts over: every boss is back in its place */ emit('floor.timeout', { number: FL.def.number }); G.restartFloor(); }
/* ---------- places ---------- */
/* where they are is decided in js/map/fixed.js, the same for every player */
const SEEN = 1300;   // Stairwells this close get their exact spot and stand on the map
export function places() {
  const d = FL.def, want = [], R = SET.map.loadMetres * .92; let loading = false; const put = (o) => { const m = WM.at(o.lat, o.lon); want.push({ ...o, id: 'p:' + o.key, x: m.x, z: m.z, d: dist(m.x, m.z, ME.x, ME.z) }); };
  /* a remembered spot is only shown once room was found for the whole model. After a while without a map it's shown as it is */
  const known = (kind, o) => { if (o.size != null) return true; if (settle(kind, o)) { save(); return true; } FL.waited++; if (FL.waited < 12) loading = true; return FL.waited >= 12; };
  if (d.number === 0 && G.entrance && known('entrance', G.entrance)) put({ kind: 'entrance', key: 'entrance', ...G.entrance, name: 'The entrance', colour: ink('pink') });
  if (d.number > 0) {
    if (d.safeRooms) { const near = FIX.roomsNear(d, ME.lat, ME.lon, R); loading ||= near.loading; for (const p of near.list) put({ ...p, name: 'Safe Room', colour: ink('cyan') }); }
    if (d.stairwells) for (const p of FIX.stairsNear(d, ME.lat, ME.lon, SEEN).list.slice(0, 5)) put({ ...p, place: FIX.callIt(p), short: p.name, name: 'Stairwell', open: !!S.beaten[d.number], boss: d.boss, colour: ink('amber') });
  }
  for (const r of live()) r.hooks?.places?.(G, r, put);
  if (d.number > 0 && trip()?.number === d.number) { const V = trip().door, a = WM.at(V.lat, V.lon); if (!want.some((p) => ['safeRoom', 'settlement'].includes(p.kind) && dist(p.x, p.z, a.x, a.z) < 60) && known('safeRoom', V)) put(visitDoor()); }
  FL.loading = loading; const ids = new Set(want.map((w) => w.id)); for (const p of FL.places) if (!ids.has(p.id)) G.world.drop(p.id); FL.places = want; const st = want.find((p) => p.kind === 'stairwell' && p.d <= (d.stairwells?.foundMetres ?? G.reach)); if (st && !S.floor.found) { S.floor.found = true; save(); emit('stairwell.found', {}); }
  for (const m of FL.monsters.filter((m) => m.boss && !m.lair && !m.roam && !want.some((p) => p.id === m.at))) { G.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); } for (const p of want) if (p.boss && !p.open && p.d < R && !FL.monsters.some((m) => m.at === p.id)) { const b = waitBy(p, p.boss); if (b) FL.monsters.push({ id: 'm' + uid++, type: p.boss, level: MONSTERS[p.boss].level, boss: true, at: p.id, ox: b.ox, oz: b.oz, k: b.k, x: p.x + b.ox, z: p.z + b.oz, born: G.time }); }
  /* trees, lamps and maze walls make way for everything that stands here */
  const U = 1 / 0.2; WM.setClear([...want.map((p) => { const T = sizeOf(p); return { id: p.id + (p.size ?? '') + p.lat.toFixed(6), lat: p.lat, lon: p.lon, turn: p.turn || 0, box: T.box.map((v) => v * T.scale * U), front: THINGS[p.kind].front, near: p.d < 130 }; }), ...FL.monsters.filter((m) => m.boss && !m.roam).map((m) => { const g = WM.toGeo(m.x, m.z), r = girth(m.type) * (m.k || 1) * U; return { id: m.id, lat: g.lat, lon: g.lon, turn: 0, box: [-r, r, -r, r], front: 0, near: dist(m.x, m.z, ME.x, ME.z) < 130 }; })]);
}
export const girth = (type) => THINGS.boss.round[type] || THINGS.boss.usual;
/* where somebody big waits next to a place: not in a wall, not in front of its door. { ox, oz, k: how much smaller } or null while the map loads */
export function waitBy(p, type) { const A = survey(WM, p.lat, p.lon); return A ? besideThing(A, THINGS[p.kind], { size: p.size ?? THINGS[p.kind].sizes.length - 1, turn: p.turn || 0 }, girth(type), THINGS.boss.shrink) : null; }
export const visitDoor = () => ({ kind: 'safeRoom', key: 'visit', ...trip().door, name: 'Safe Room', colour: ink('cyan') });
/* ---------- monsters ---------- */
/* who turns up at this level: those whose `levels` include it, or else whoever is closest to it. Exported for the checker */
export function whoAt(table, level, rnd) { const far = (id) => { const l = MONSTERS[id].levels; return l ? Math.max(0, l[0] - level, level - l[1]) : 0; }, ids = Object.keys(table), near = Math.min(...ids.map(far)); return weighted(Object.fromEntries(ids.filter((id) => far(id) === near).map((id) => [id, table[id]])), rnd); }
/* Everybody meets the same monsters in about the same places. The world is cut into small squares (settings.crowd); each one has a
   monster or hasn't, for a few minutes at a time, and which kind, where on the street and until when follow from the square, the floor
   and the clock. Only its level goes by yours. Beat it and that square stays empty for you until its next monster is due.
   crowdAt(floor, i, j, now) -> { id, lat, lon, until, r } or null. Exported for the tests */
const CROWD = SET.crowd, LATM = 110850, lonM = (lat) => 111320 * Math.cos(lat * Math.PI / 180), gone = new Set();
export function crowdAt(n, i, j, now = Date.now()) {
  const C = CROWD, stay = C.stayMinutes * 6e4, late = prng(hash32(`late:${n}:${i}:${j}`))() * stay, turn = Math.floor((now + late) / stay), r = prng(hash32(`mob:${n}:${i}:${j}:${turn}`)); if (r() > C.filled) return null;
  const e = C.squareMetres, lat = (i + .12 + .76 * r()) * e / LATM, lon = (j + .12 + .76 * r()) * e / lonM((i + .5) * e / LATM); return { id: `mob:${n}:${i}:${j}:${turn}`, lat, lon, until: (turn + 1) * stay - late, r };
}
export function crowdIn(n, lat, lon, metres, now) { const e = CROWD.squareMetres, out = []; for (let i = Math.floor((lat * LATM - metres) / e); i <= Math.floor((lat * LATM + metres) / e); i++) { const lm = lonM((i + .5) * e / LATM); for (let j = Math.floor((lon * lm - metres) / e); j <= Math.floor((lon * lm + metres) / e); j++) { const c = crowdAt(n, i, j, now); if (c) out.push(c); } } return out; }
function spawn(d) {
  const s = d.spawns, now = Date.now(), drop = (m) => { G.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); }; let mine = FL.monsters.filter((m) => !m.boss && !m.practice);
  for (const m of mine) { const far = dist(m.x, m.z, ME.x, ME.z); if (far > s.leaveAfterMetres || (m.until && now > m.until && !m.held && far > CROWD.slipAwayMetres)) drop(m); }
  mine = FL.monsters.filter((m) => !m.boss && !m.practice); if (mine.length > s.max * 1.5) { const m = mine.filter((q) => !q.held).sort((a, b) => dist(b.x, b.z, ME.x, ME.z) - dist(a.x, a.z, ME.x, ME.z))[0]; if (m) drop(m); }
  mine = mine.filter((m) => dist(m.x, m.z, ME.x, ME.z) <= s.ring[1]);   // `max` is about the ones around you; those you left behind don't count
  if (LESSON.hold || LESSON.on === 'fighting' || mine.length >= s.max || WM.readiness(ME.x, ME.z) < .4) return;
  const L = S.hero.level, T = DAY.today(), lv = DAY.levelsNow(d), here = crowdIn(d.number, ME.lat, ME.lon, s.ring[1], now).filter((c) => !gone.has(c.id) && c.until - now > 2e4 && !FL.monsters.some((m) => m.id === c.id)).map((c) => ({ ...c, ...WM.at(c.lat, c.lon) })).map((c) => ({ c, d: dist(c.x, c.z, ME.x, ME.z) })).sort((a, b) => a.d - b.d);
  let n = 0; for (const { c } of here) {
    if (n >= CROWD.perSecond || mine.length + n >= s.max) break; const at = onStreet(c.x, c.z, CROWD.squareMetres * .6); if (!at) continue; const x = at.x, z = at.z, far = dist(x, z, ME.x, ME.z);
    if (far < s.ring[0] || far > s.ring[1] || FL.quiet.some((q) => dist(q.x, q.z, x, z) < q.r + 8) || FL.monsters.some((m) => dist(m.x, m.z, x, z) < 14) || FL.places.some((q) => dist(q.x, q.z, x, z) < 24)) continue;
    const r = c.r, k = [r(), r(), r(), r(), r()], dare = k[0] < s.dareChance + T.dare && S.stats.won > 3, level = dare ? Math.min(L + Math.round(s.dareGap[0] + k[1] * (s.dareGap[1] - s.dareGap[0])), lv[1] + s.dareGap[0]) : clamp(L + Math.floor(-1.4 + k[1] * 2.9), ...lv);
    FL.monsters.push({ id: c.id, until: c.until, type: whoAt(localTable(d, c.lat, c.lon, DAY.monstersNow(d)), level > d.levels[1] ? d.levels[1] - Math.floor(k[2] * 4) : level, () => k[3]), level, x, z, hx: x, hz: z, born: G.time, dare }); n++;
  }
}
export function practice(type, level, easy) { dropPractice(); let x = null, z = null;
  /* somewhere near you with nothing built on it */
  for (const turn of [-1, 1, -.4, .4, -1.7, 1.7, 2.4, -2.4, 3.1]) for (const far of [13, 18, 24]) { const a = G.world.yaw + Math.PI + turn, X = ME.x + Math.sin(a) * far, Z = ME.z + Math.cos(a) * far; if (x == null && WM.free(X, Z) && [0, 1, 2, 3].every((i) => WM.free(X + Math.sin(i * 1.571) * 4, Z + Math.cos(i * 1.571) * 4)) && !FL.places.some((p) => dist(p.x, p.z, X, Z) < 15)) { x = X; z = Z; } }
  if (x == null) { const a = G.world.yaw + Math.PI - 1; x = ME.x + Math.sin(a) * 13; z = ME.z + Math.cos(a) * 13; }
  FL.monsters.push({ id: 'm' + uid++, type, level, easy, practice: true, x, z, hx: x, hz: z, born: G.time }); }
export function dropPractice() { for (const m of FL.monsters.filter((m) => m.practice)) remove(m); }
export function remove(m) { if (m.until) { if (gone.size > 600) gone.clear(); gone.add(m.id); } G.world.drop(m.id); const i = FL.monsters.indexOf(m); if (i >= 0) FL.monsters.splice(i, 1); }
/* m.held: js/aggro.js is moving this one */
export function wander(dt) { for (const m of FL.monsters) { if (m.held || m.roam) continue; if (m.boss) { const p = FL.places.find((q) => q.id === m.at); if (p) { m.x = p.x + m.ox; m.z = p.z + m.oz; } m.face = Math.atan2(ME.x - m.x, ME.z - m.z); continue; } if (!m.tx && Math.random() < dt * .22) { const a = rand(0, 6.28), r = rand(2, 7); const x = m.hx + Math.cos(a) * r, z = m.hz + Math.sin(a) * r; if (m.practice || (WM.clearance(x, z) < 0 && WM.free(x, z))) { m.tx = x; m.tz = z; } } m.moving = false; if (m.tx) { const d = dist(m.x, m.z, m.tx, m.tz); if (d < .4) m.tx = null; else { const s = Math.min(d, dt * 3.2); m.face = Math.atan2(m.tx - m.x, m.tz - m.z); m.x += (m.tx - m.x) / d * s; m.z += (m.tz - m.z) / d * s; m.moving = true; } } } }
export function shift(dx, dz) { for (const m of FL.monsters) { m.x += dx; m.z += dz; if (m.hx != null) { m.hx += dx; m.hz += dz; } if (m.tx) { m.tx += dx; m.tz += dz; } if (m.route) for (const p of m.route) { p[0] += dx; p[1] += dz; } } for (const q of FL.quiet) { q.x += dx; q.z += dz; } for (const p of FL.places) { p.x += dx; p.z += dz; } }
