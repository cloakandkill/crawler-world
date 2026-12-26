/* =====================================================================
   WALKING. Two ways to move, same map:
     GPS: your phone's real position, smoothed so it doesn't wobble
     tap: tap anywhere and your hero jogs straight there, round the buildings
   The numbers are in content/settings.js (walk, safety). The smoothing comes
   from EPIC (js/game.js, commit 1651905).
   ME.away = true: you're visiting somebody through Backstage (js/systems/trip.js), so GPS doesn't move you.
   ME.x, ME.z are metres on the map; ME.lat, ME.lon the real place.
   ===================================================================== */
import SET from '../content/settings.js'; import { WM } from './map/worldmap.js'; import { findWay } from './map/way.js'; import { emit } from './core/events.js'; import { S, save } from './core/save.js'; import { tire } from './core/stats.js'; import STATS from '../content/stats.js'; import { clamp, dist, metresBetween } from './util.js';
const W = SET.walk, SAFE = SET.safety;
export const ME = { x: 0, z: 0, lat: SET.defaultPlace.lat, lon: SET.defaultPlace.lon, dir: 0, moving: false, speed: 0, mode: 'tap', route: null, goal: null, pace: 1, still: 0, walked: 0, tooFast: false, ready: false, away: false, gps: { on: false, state: 'off', acc: 0, at: 0, kmh: 0 }, onShift: [] };
let going = null, watch = null, fix = null, anchor = null, vx = 0, vz = 0, left = 0, slowFor = 0, stillSince = 0;
export const mayTap = () => SET.tapToWalk === 'everyone' || (SET.tapToWalk === 'owner' && ownerPhone());
function ownerPhone() { try { if (new URLSearchParams(location.search).has('owner')) localStorage.setItem('crawler-world/owner', '1'); return localStorage.getItem('crawler-world/owner') === '1'; } catch (e) { return false; } }
/* put the hero somewhere at once */
export function placeAt(lat, lon) { const m = WM.toMap(lat, lon); if (m.shift) shifted(m.shift); ME.x = m.x; ME.z = m.z; ME.lat = lat; ME.lon = lon; ME.route = null; ME.pushed = 0; anchor = null; vx = vz = 0; ME.ready = true; }
function shifted([dx, dz]) { ME.x += dx; ME.z += dz; if (going) { going.x += dx; going.z += dz; } if (ME.route) for (const p of ME.route) { p[0] += dx; p[1] += dz; } if (anchor) { anchor[0] += dx; anchor[1] += dz; } for (const f of ME.onShift) f(dx, dz); }
/* ask for GPS. Resolves true once a first good position came in, false when refused or after `patience` seconds */
export function startGps(patience = 14) {
  ME.gps.state = 'asking'; return new Promise((ok) => {
    if (!navigator.geolocation) { ME.gps.state = 'none'; return ok(false); } let first = true; const give = setTimeout(() => { if (first) { first = false; ME.gps.state = 'slow'; ok(false); } }, patience * 1000);
    const got = (p) => { onFix(p); if (first && fix) { first = false; clearTimeout(give); ME.gps.on = true; ME.gps.state = 'on'; if (!ME.away) { ME.mode = 'gps'; placeAt(fix.lat, fix.lon); } ok(true); } else if (fix && ME.gps.state === 'slow') { ME.gps.on = true; ME.gps.state = 'on'; } };
    const no = (e) => { if (e.code === 1) { ME.gps.state = 'refused'; if (first) { first = false; clearTimeout(give); ok(false); } } };
    if (watch != null) navigator.geolocation.clearWatch(watch); watch = navigator.geolocation.watchPosition(got, no, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
  });
}
export function stopGps() { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; ME.gps.on = false; ME.gps.state = 'off'; ME.mode = 'tap'; fix = null; anchor = null; }
function onFix(p) {
  const c = p.coords, now = Date.now(), acc = c.accuracy || 30; if (acc > W.maxAccuracyMetres && fix && now - fix.at < 20000) return; let kmh = c.speed != null && c.speed >= 0 ? c.speed * 3.6 : null;
  if (fix) { const dt = (now - fix.at) / 1000, d = metresBetween(fix.lat, fix.lon, c.latitude, c.longitude); if (kmh == null && dt > .5) kmh = d > acc ? d / dt * 3.6 : 0; if (d >= W.countStepMetres[0] && d <= W.countStepMetres[1] && !ME.tooFast) { fix.sum = (fix.sum || 0) + d; } }
  fix = { lat: c.latitude, lon: c.longitude, acc, at: now, sum: fix?.sum || 0 }; ME.gps.acc = acc; ME.gps.at = now; ME.gps.kmh = kmh || 0;
}
/* walk to a spot. `short`: stop this many metres before it (a monster) · `enter`: the spot may be inside a wall (a door) */
export function tapTo(x, z, { short = 0, enter = false } = {}) {
  if (!mayTap() || ME.tooFast) return false; if (ME.mode === 'gps') { ME.mode = 'tap'; ME.pushed = 0; }
  const way = findWay(ME.x, ME.z, x, z, { enter, heading: ME.route && ME.pushed > 6 ? { dir: ME.heading ?? ME.dir, metres: Math.min(4, ME.pushed * .12) } : null }); left = 0; let ax = ME.x, az = ME.z; for (const [bx, bz] of way) { left += dist(ax, az, bx, bz); ax = bx; az = bz; }
  for (let cut = short; cut > 0 && way.length;) { const [bx, bz] = way[way.length - 1], [cx, cz] = way[way.length - 2] || [ME.x, ME.z], l = dist(bx, bz, cx, cz); if (l <= cut) { way.pop(); left -= l; cut -= l; } else { way[way.length - 1] = [bx + (cx - bx) * cut / l, bz + (cz - bz) * cut / l]; left -= cut; cut = 0; } }
  going = { x, z, how: { short, enter }, walls: WM.wallsAt }; ME.route = way.length ? way : null; return !!ME.route;
}
export function stop() { ME.route = null; }
/* back from tap to walk to your real position */
export function followGps() { if (!fix || ME.away) return false; ME.mode = 'gps'; placeAt(fix.lat, fix.lon); return true; }
export const gpsPlace = () => fix && { lat: fix.lat, lon: fix.lon };
export function walkTick(dt) {
  // too fast for walking: everything pauses until you've been slow for a while
  if (ME.gps.on) { const fast = ME.gps.kmh > SAFE.pauseAboveKmh; if (fast) { slowFor = 0; if (!ME.tooFast) { ME.tooFast = true; ME.route = null; emit('walk.tooFast'); } } else if (ME.tooFast) { slowFor += dt; if (slowFor > SAFE.resumeAfterSeconds) { ME.tooFast = false; emit('walk.resumed'); } } }
  const ox = ME.x, oz = ME.z;
  if (ME.mode === 'gps' && fix) {
    const G = W.gps, m = WM.toMap(fix.lat, fix.lon); if (m.shift) shifted(m.shift); if (!anchor || dist(anchor[0], anchor[1], m.x, m.z) > 400) { anchor = [m.x, m.z]; if (dist(ME.x, ME.z, m.x, m.z) > 400) { ME.x = m.x; ME.z = m.z; } }
    const dead = clamp(fix.acc * G.deadZone, G.minMetres, G.maxMetres); if (dist(anchor[0], anchor[1], m.x, m.z) > dead || ME.speed > G.walkSpeed) { anchor[0] = m.x; anchor[1] = m.z; } /* like a weight on a soft spring: a new reading every second bends the walk, it doesn't jerk it. As far behind your real spot as before */
    const w = G.follow * 2, e = Math.exp(-w * dt), dx = ME.x - anchor[0], dz = ME.z - anchor[1], px = (vx + w * dx) * dt, pz = (vz + w * dz) * dt; vx = (vx - w * px) * e; vz = (vz - w * pz) * e; ME.x = anchor[0] + (dx + px) * e; ME.z = anchor[1] + (dz + pz) * e; ME.pushed = 0;
  } else if (ME.route?.length) {
    if (going && going.walls !== WM.wallsAt) { tapTo(going.x, going.z, going.how); if (!ME.route) return; }   // walls further on have only just been drawn: round those too
    /* gets going, keeps a steady pace, and slows down at the end */
    const full = W.tapSpeed * (ME.pace || 1), end = Math.sqrt(2 * W.slowDown * Math.max(0, left)) + 2, was = ME.pushed || 0; ME.pushed = Math.min(end, was < full ? Math.min(full, Math.max(was, 6) + W.speedUp * dt) : Math.max(full, was - W.slowDown * dt));
    let go = ME.pushed * dt; const ax = ME.x, az = ME.z; left -= go; while (go > 0 && ME.route.length) { const [tx, tz] = ME.route[0], d = dist(ME.x, ME.z, tx, tz); if (d <= go) { ME.x = tx; ME.z = tz; ME.route.shift(); go -= d; } else { ME.x += (tx - ME.x) / d * go; ME.z += (tz - ME.z) / d * go; go = 0; } } if (dist(ax, az, ME.x, ME.z) > .01) ME.heading = Math.atan2(ME.x - ax, ME.z - az); if (!ME.route.length) { ME.route = null; ME.pushed = 0; emit('walk.arrived'); }
  } else if (ME.mode === 'tap') ME.pushed = 0;
  /* only tapping tires you, and only down in the dungeon. Going back to GPS moves you but gives nothing back */
  const step = dist(ox, oz, ME.x, ME.z); if (ME.mode === 'tap' && step > 0 && step < 60 && S.floor.number > 0) tire(step * STATS.stamina.per100Metres / 100, 'walk');
  const sp = dt > 0 ? step / dt : 0; ME.speed += (sp - ME.speed) * (1 - Math.exp(-dt * (ME.mode === 'gps' ? 3 : 14))); if (step > .01) { let da = Math.atan2(ME.x - ox, ME.z - oz) - ME.dir; da = Math.atan2(Math.sin(da), Math.cos(da)); ME.dir += da * (1 - Math.exp(-dt * W.turn)); }
  ME.moving = ME.speed > (ME.moving ? .4 : .8) * (ME.mode === 'gps' ? W.gps.walkSpeed : 1); ME.still = ME.moving ? 0 : ME.still + dt; if (step < 60) { ME.walked += step; S.stats.metres += step; S.floor.walked += step; }
  if (ME.mode === 'tap' && step > 0) { const g = WM.toGeo(ME.x, ME.z), m = WM.toMap(g.lat, g.lon); if (m.shift) shifted(m.shift); }
  const g = WM.toGeo(ME.x, ME.z); ME.lat = g.lat; ME.lon = g.lon; if (step > 0 && (ME.saveAt || 0) < performance.now()) { ME.saveAt = performance.now() + 5000; S.pos = [Math.round(ME.lat * 1e5) / 1e5, Math.round(ME.lon * 1e5) / 1e5]; save(); }
}
