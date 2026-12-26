/* =====================================================================
   THE SAME WORLD FOR EVERYBODY.   Run:  node tools/same_world_test.mjs
   Plays two different players (another save, another level, another way of
   getting there) and checks that they find the same Stairwells, Safe Rooms,
   bosses and monsters. Then it asks for the nearest Stairwell from places
   all over the world, on every floor: nobody may be left without one.
   Guide: docs/STAIRWELLS.md
   ===================================================================== */
import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { boot, get, ghost } from './headless.mjs';
const ME_ = fileURLToPath(import.meta.url), bad = [], need = (ok, t) => { if (!ok) bad.push(t); };
if (process.argv[2] === 'player') { await player(JSON.parse(process.argv[3])); process.exit(0); }
/* one player: where they started, their level, where they look around, on which floors */
async function player({ id, level, start, spots, real, NOW }) {
  let ahead = 0; Date.now = () => NOW + ahead; const T = await get('js/map/demo-town.js'), load = async (z, x, y) => T.demoTile(z, x, y); load.real = real; const { S, WM, W, ME, LOOKS } = await boot('demo', load), F = await get('js/floor.js'), P = await get('js/map/places.js'), FIX = await get('js/map/fixed.js'), { FL } = F, out = [];
  Object.assign(S, { id }); S.hero.level = level; S.floor.seed = level * 7919; S.moved = { 'safeRoom:1:1': level }; S.stats.won = 20; S.guide.met = ['maude', 'norman', 'constance'];
  const g = { time: 0, world: { yaw: 0, drop() { }, unflatten() { }, setLook: (l, o) => WM.setLook(LOOKS[l], o || {}), fx: ghost() }, playing: () => true, busy: () => false, reach: 40, thud() { }, restartFloor() { } }; F.useGame(g);
  const settle = async (n = 700) => { for (let k = 0; k < n; k++) { g.time += .05; WM.frame(.05, ME.x, ME.z); P.pump(30, .05); if (k % 20 === 0) F.tick(); await new Promise((r) => setImmediate(r)); if (k > 160 && !FL.loading && k % 60 === 0 && FL.places.length) break; } };
  for (const [n, lat, lon] of spots) {
    W.placeAt(lat + start[0], lon + start[1]); F.enter(n, { fresh: true }); await FIX.load(n); await settle(400); W.placeAt(lat, lon); await settle(700); for (let k = 0; k < 14; k++) F.tick(); const geo = (q) => { const p = q.lat != null ? q : WM.toGeo(q.x, q.z); return [+p.lat.toFixed(5), +p.lon.toFixed(5)]; };
    out.push({ n, places: Object.fromEntries(FL.places.filter((p) => p.d < 500).map((p) => [p.kind + ' ' + p.key, geo(p)])), bosses: Object.fromEntries(FL.monsters.filter((m) => m.lair).map((m) => [m.lair, [m.type, ...geo({ x: m.hx, z: m.hz })]])), mobs: Object.fromEntries(FL.monsters.filter((m) => m.until && F.crowdIn(n, lat, lon, 126).some((c) => c.id === m.id)).map((m) => [m.id, geo({ x: m.hx, z: m.hz })])) });
  }
  console.log('RESULT' + JSON.stringify(out));
}
const NOW = 1.8e12 + 61e3, NY = [40.73085, -73.9973], C = (await get('content/stairwells/index.js')).default; await boot('demo'); const { WM } = await get('js/map/worldmap.js'), FIX = await get('js/map/fixed.js'); WM.loader = null; const lists = []; for (let n = 1; n <= C.floors; n++) lists.push(await FIX.load(n));
const at1 = lists[0][Math.floor(lists[0].length / 3)], at2 = lists[1][Math.floor(lists[1].length / 2)], sets = [{ real: false, spots: [[1, ...NY], [2, ...NY], [3, ...NY]] }, { real: true, spots: [[1, at1.lat, at1.lon], [2, at2.lat, at2.lon]] }];
const run = (o) => { const r = spawnSync(process.execPath, [ME_, 'player', JSON.stringify({ ...o, NOW })], { encoding: 'utf8', timeout: 110e3 }), l = r.stdout.split('\n').find((x) => x.startsWith('RESULT')); if (!l) { bad.push('a player got stuck: ' + (r.stderr || r.stdout).slice(-900)); return null; } return JSON.parse(l.slice(6)); };
for (const s of sets) {
  const a = run({ ...s, id: 'aaa', level: 2, start: [.002, .001] }), b = run({ ...s, id: 'bbb', level: 7, start: [-.003, .004] }); if (!a || !b) continue;
  a.forEach((x, i) => { const y = b[i], w = `${s.real ? 'on the real list' : 'in the made-up town'}, Floor ${x.n}`; for (const k of ['places', 'bosses']) need(JSON.stringify(Object.entries(x[k]).sort()) === JSON.stringify(Object.entries(y[k]).sort()), `${w}: two players see different ${k}\n      ${JSON.stringify(x[k])}\n      ${JSON.stringify(y[k])}`);
    const both = Object.keys(x.mobs).filter((k) => y.mobs[k]), most = Math.max(Object.keys(x.mobs).length, Object.keys(y.mobs).length); need(most > 1 && both.length >= most * .6, `${w}: only ${both.length} of ${most} monsters are the same`); for (const k of both) need(String(x.mobs[k]) === String(y.mobs[k]), `${w}: a monster stands in two places`);
    if (s.real) need(Object.keys(x.places).some((k) => k.startsWith('stairwell s')), `${w}: the Stairwell on the list isn't standing there`); need(Object.keys(x.places).some((k) => k.startsWith('safeRoom')), `${w}: no Safe Room`);
    console.log(`${w}: ${Object.keys(x.places).length} doors, ${Object.keys(x.bosses).length} bosses and ${both.length} of ${most} monsters the same for both players`); });
  const rooms = (o) => Object.entries(o.places).filter(([k]) => k.startsWith('safeRoom')).map(([, v]) => String(v)); if (!s.real) for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) { const same = rooms(a[i]).filter((r) => rooms(a[j]).includes(r)).length; console.log(`Safe Rooms in the same spot on Floors ${i + 1} and ${j + 1}: ${same} of ${rooms(a[i]).length}`); need(same <= rooms(a[i]).length / 4, `Floors ${i + 1} and ${j + 1} have the same Safe Rooms`); }
}
/* nobody without a way down */
const spots = { 'New York': NY, Honolulu: [21.3, -157.85], Anchorage: [61.2, -149.9], 'west Texas': [31, -103.7], Montana: [47.5, -107], Maine: [46.8, -68.5], London: [51.5, -.12], Tokyo: [35.68, 139.76], Sydney: [-33.87, 151.2], 'Puerto Rico': [18.4, -66.06], Toronto: [43.65, -79.38], Suva: [-18.14, 178.44] };
for (let n = 1; n <= C.floors; n++) for (const [k, [lat, lon]] of Object.entries(spots)) { const [p] = FIX.nearest({ number: n, stairwells: {} }, lat, lon); need(p && Number.isFinite(p.d), `Floor ${n}: nobody in ${k} can find a Stairwell`); if (n < 4 && p) (spots[k].far ||= []).push(`${(p.d / 1000).toFixed(1)} km${p.wild ? '*' : ''}`); }
console.log('Nearest Stairwell on Floors 1, 2, 3 (* = chosen by the square):'); for (const [k, v] of Object.entries(spots)) console.log(`  ${k}: ${v.far.join(', ')}`);
if (bad.length) { console.log(`\n${bad.length} thing(s) wrong:`); for (const b of bad) console.log('  ✗ ' + b); process.exit(1); } console.log('\nAll good');
