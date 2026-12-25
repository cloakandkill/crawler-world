/* =====================================================================
   TEN-MINUTE WALKS.   Run:  node tools/walk_test.mjs        (Node 20+)
   Plays walks through the made-up town with the real game code and nobody
   watching, and counts how often something comes after you. Use it after
   changing content/tempers.js or content/stealth.js.
     --walks 40     how many walks of each kind (more = steadier numbers)
     --floor 1      only this floor
     --only gps     only real walking (gps) or only tapping (tap)
   It also checks the promises for real streets on every step: nothing that's
   after you is ever faster than a stroll or than you, stopping always ends
   it, and walking faster changes nothing. One broken promise = it fails.
   ===================================================================== */
import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), arg = {}; for (let i = 2; i < process.argv.length; i += 2) arg[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
register('data:text/javascript,' + encodeURIComponent(`const T = ${JSON.stringify(pathToFileURL(ROOT + '/vendor/three/').href)}; export async function resolve(s, c, n) { if (s === 'three') return { url: T + 'three.module.min.js', shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: T + 'addons/' + s.slice(13), shortCircuit: true }; return n(s, c); }`));
/* a page that isn't there: enough of one for the files to load */
const ghost = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : k === 'then' ? undefined : k in t ? t[k] : (t[k] = ghost())), set: (t, k, v) => { t[k] = v; return true; }, apply: () => ghost(), construct: () => ghost() });
let clock = 0; const T0 = 1.8e12; Date.now = () => T0 + clock * 1000; const set = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
let sendFix = null; set('window', globalThis); set('document', Object.assign(ghost(), { hidden: false, querySelector: () => null, querySelectorAll: () => [], getElementById: () => ghost() })); set('localStorage', { getItem: () => null, setItem() { }, removeItem() { } }); set('location', { search: '', protocol: 'http:', hostname: 'x', href: 'http://x/' }); set('addEventListener', () => { }); set('navigator', { geolocation: { watchPosition: (ok) => { sendFix = ok; return 1; }, clearWatch() { } } }); set('matchMedia', () => ({ matches: false })); set('innerWidth', 390); set('innerHeight', 800); set('devicePixelRatio', 1); set('requestAnimationFrame', () => 0);
const get = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const { S } = await get('js/core/save.js'), { WM } = await get('js/map/worldmap.js'), { demoTile } = await get('js/map/demo-town.js'), THREE = await import('three'), W = await get('js/walk.js'), { ME } = W, F = await get('js/floor.js'), { FL } = F, AGG = await get('js/aggro.js'), { STREET } = await get('js/streets.js'), EV = await get('js/core/events.js'), { onStreet } = await get('js/map/path.js'), LOOKS = (await get('content/looks.js')).default, SET = (await get('content/settings.js')).default, D = (await get('content/stealth.js')).default, FLOORS = (await get('content/floors/index.js')).default;
WM.loader = async (z, x, y) => demoTile(z, x, y); WM.attach(new THREE.Scene()); W.placeAt(SET.defaultPlace.lat, SET.defaultPlace.lon);
let busy = 0, fightWith = null; const g = { time: 0, world: { yaw: 0, drop() { }, unflatten() { }, setLook: (id, o) => WM.setLook(LOOKS[id], o || {}), fx: ghost() }, playing: () => busy <= 0 && !ME.tooFast, busy: () => busy > 0, reach: SET.walk.reachMetres, nearPlace: () => false, thud() { }, restartFloor() { }, caught: (m, how) => { fightWith = [m, how]; } };
F.useGame(g); AGG.useGame(g); const n = +(arg.walks || 24), broken = new Set(), say = (t) => broken.add(t), DT = .05;
const tock = async () => { WM.frame(DT, ME.x, ME.z); await new Promise((r) => setImmediate(r)); };
async function load() { for (let i = 0; i < 4000 && WM.readiness(ME.x, ME.z) < .95; i++) await tock(); }

/* one walk. style: 'carry on' = ignores whatever is after them · 'hunts' = sneaks, and strikes whatever hasn't noticed · 'gets away' = turns away from it, or stops when walking for real · `speed` metres a second for GPS */
async function walk({ floor, level, gps, style, sneaking, minutes = 10, speed = 1.35 }) {
  S.hero.level = level; S.stats.won = 20; S.guide.met = ['maude']; const out = { chases: 0, caught: 0, noticed: 0, ambushes: 0, seconds: 0, how: {}, maxGap: 0 }; let begun = 0; const offs = [EV.on('chase.started', () => { out.chases++; begun = g.time; }), EV.on('chase.lost', (f) => { out.how[f.how] = (out.how[f.how] || 0) + 1; out.seconds += g.time - begun; }), EV.on('chase.caught', () => { out.caught++; out.seconds += g.time - begun; }), EV.on('monster.noticed', () => { out.noticed++; })];
  F.leave(); ME.mode = 'tap'; ME.route = null; clock += 5000; W.placeAt(SET.defaultPlace.lat + (Math.random() - .5) * .006, SET.defaultPlace.lon + (Math.random() - .5) * .006); const s = onStreet(ME.x, ME.z, 200); if (s) { ME.x = s.x; ME.z = s.z; } F.enter(floor, { fresh: true }); await load(); AGG.sneak(!!sneaking); AGG.AG.peaceUntil = g.time + 15;
  /* where the feet are; the phone's GPS is a few metres off */
  let px = ME.x, pz = ME.z, route = null, pause = 0, tick = 0, fixAt = 0, wander = 0, stopFor = 0, geo = WM.toGeo(px, pz); if (gps) { W.startGps(); fix(); await 0; ME.mode = 'gps'; }
  function fix() { const q = WM.toGeo(px + (Math.random() - .5) * 5, pz + (Math.random() - .5) * 5); sendFix({ coords: { latitude: q.lat, longitude: q.lon, accuracy: 8, speed: pause > 0 || stopFor > 0 ? 0 : speed } }); }
  const { findWay: routeTo } = await get('js/map/way.js'); const far = () => { const p = WM.streetSpot(px, pz, 90, 260); return p; };
  for (let t = 0; t < minutes * 60; t += DT) {
    g.time += DT; clock += DT; if (busy > 0) { busy -= DT; continue; }
    const chasers = AGG.after(), hunted = chasers.some((m) => m.ag.s === 'chase'); if (sneaking && !hunted) AGG.AG.sneaking = true; if (gps) {
      pause -= DT; stopFor -= DT; if (hunted && style === 'gets away' && stopFor <= 0 && Math.random() < DT / 2) stopFor = 9; if (!route?.length) { const p = far(); route = p && routeTo(px, pz, p[0], p[1]); } if (pause <= 0 && stopFor <= 0 && route?.length) { let left = speed * DT; while (left > 0 && route.length) { const [tx, tz] = route[0], d = Math.hypot(tx - px, tz - pz); if (d <= left) { px = tx; pz = tz; route.shift(); left -= d; } else { px += (tx - px) / d * left; pz += (tz - pz) / d * left; left = 0; } } if (Math.random() < DT / 70) pause = 5 + Math.random() * 20; }   // a kerb, a shop window
      if ((fixAt -= DT) <= 0) { fixAt = 1; fix(); }
    } else { wander -= DT; if (hunted && style === 'gets away') { if (wander <= 0) { wander = 1.2; let best = null, bd = -9; for (let i = 0; i < 9; i++) { const p = WM.streetSpot(ME.x, ME.z, 60, 170); if (!p) continue; const r = routeTo(ME.x, ME.z, p[0], p[1]).find((q) => Math.hypot(q[0] - ME.x, q[1] - ME.z) > 12) || p, a = Math.min(...chasers.map((m) => -Math.cos(Math.atan2(r[0] - ME.x, r[1] - ME.z) - Math.atan2(m.x - ME.x, m.z - ME.z)))); if (a > bd) { bd = a; best = p; } } if (best) W.tapTo(best[0], best[1]); } } else if (!ME.route && (pause -= DT) <= 0) { const p = far(); if (p) W.tapTo(p[0], p[1]); pause = 1 + Math.random() * 7; } }
    { const before = FL.monsters.map((m) => [m, m.x, m.z, m.ag?.s]); W.walkTick(DT); F.wander(DT); const still = ME.still; AGG.tick(DT); if (gps) for (const [m, x, z, was] of before) if (was === 'chase' && m.ag?.s === 'chase') { const v = Math.hypot(m.x - x, m.z - z) / DT; if (v > STREET.speed + 1e-6) say(`a chaser moved ${v.toFixed(2)} m/s`); if (v > ME.speed * STREET.ofYours + 1e-6) say('a chaser was faster than allowed for the walker’s pace'); if (still > STREET.hideSeconds + .2) say('still being chased after standing still'); } if (gps && FL.monsters.some((m) => m.ag?.s === 'run')) say('something ran away from a real walker'); if (gps && AGG.after().length > STREET.most) say('too many at once'); }
    if (sneaking && style === 'hunts') { const m = FL.monsters.find((q) => AGG.opening(q) === 'ambush'); if (m) { out.ambushes++; fightWith = [m, 'mine']; } }
    if (fightWith) { const [m, how] = fightWith; fightWith = null; if (gps && how === 'pounce') say('something pounced on a real walker'); busy = 25; AGG.fightOver(m, 'won'); F.remove(m); }
    if ((tick += DT) >= 1) { tick = 0; F.tick(); await tock(); }
  }
  offs.forEach((f) => f()); F.leave(); return out;
}
const rows = []; for (const floor of FLOORS.filter((f) => f.monsters && (!arg.floor || f.number === +arg.floor))) for (const gps of [false, true]) {
  if (arg.only && (arg.only === 'gps') !== gps) continue; const level = { 1: 4, 2: 7, 3: 12 }[floor.number] || floor.levels[0] + 2;
  for (const o of [{ style: 'carry on' }, { style: 'gets away' }, { style: 'carry on', sneaking: true }, { style: 'hunts', sneaking: true }, ...(gps ? [{ style: 'carry on', speed: 2.8 }] : [])]) {
    const all = []; for (let i = 0; i < n; i++) all.push(await walk({ floor: floor.number, level, gps, ...o })); const sum = (k) => all.reduce((a, r) => a + r[k], 0), c = all.map((r) => r.chases).sort((a, b) => a - b), how = {}; for (const r of all) for (const [k, v] of Object.entries(r.how)) how[k] = (how[k] || 0) + v;
    const row = { floor: floor.number, walk: gps ? 'GPS' : 'tapping', who: o.style + (o.sneaking ? ', sneaking' : '') + (o.speed ? ', twice as fast' : ''), noticed: (sum('noticed') / n).toFixed(1), chases: (sum('chases') / n).toFixed(1), ambushes: (sum('ambushes') / n).toFixed(1), 'most walks': `${c[Math.floor(n * .1)]} to ${c[Math.floor(n * .9)]}`, 'caught %': sum('chases') ? Math.round(sum('caught') / sum('chases') * 100) : 0, 'seconds each': sum('chases') ? Math.round(sum('seconds') / sum('chases')) : 0, 'ended by': Object.entries(how).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' ') }; rows.push(row); console.log(Object.entries(row).map(([k, v]) => `${k}: ${v}`).join('  ·  '));
  }
}
console.log(''); if (broken.size) { console.log('Broken promises for real streets:'); for (const b of broken) console.log('  ✗ ' + b); process.exit(1); } console.log('Every promise for real streets held.'); process.exit(0);
