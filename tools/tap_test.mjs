/* =====================================================================
   TAP TO WALK, MEASURED.   Run:  node tools/tap_test.mjs     (Node 20+)
   Taps around made-up towns (one full of bridges, two with maze walls) with the real walking code, on frames as
   uneven as a slow phone's, and measures how the walk feels. Run it after
   changing js/walk.js, js/map/path.js or `walk` in content/settings.js.
   It fails when a number is worse than its limit below.
     --taps 120     how many taps per town
     --town old     only this town (demo, old, bridges, maze, maze-bridges)
     --list 5       show the worst taps · --near 12 --far 170   how far away the taps are, in metres
   ===================================================================== */
import { boot, dice, get } from './headless.mjs';
const arg = {}; for (let i = 2; i < process.argv.length; i += 2) arg[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const LIMIT = {   // what each number may be at most
  'first step after a tap (ms)': 60, 'finding the way, slowest (ms)': 25, 'longest stop on the way (ms)': 0, 'steps backwards on a new tap (%)': 2, 'sideways jump, worst (m)': 1.5,
  'turns on the spot per 100 m': .6, 'way walked, compared with the shortest (x)': 1.15, 'spot in plain sight, longest detour (x)': 1.2, 'through a wall or building (% of taps)': 5, 'steps inside a drawn wall (m per 100 m)': .5, 'ends away from the tap (m)': 6, 'speed change in one frame, worst (%)': 45,
};
const loader = arg.loader ? (await import(arg.loader)).default : null, rows = {}, bad = [];
const { S, WM, W, ME, PATH, SET, LOOKS } = await boot('demo', loader); const towns = loader ? ['given'] : arg.town ? [arg.town] : ['demo', 'old', 'bridges', 'maze', 'maze-bridges'], T = await get('js/map/demo-town.js');
const wait = () => new Promise((r) => setImmediate(r)), D = (a, b, c, d) => Math.hypot(a - c, b - d); let hop = null; ME.onShift.push((dx, dz) => hop?.(dx, dz));   // the map's zero point moves along on long walks: not a jump
for (const town of towns) {
  if (!loader) { WM.loader = async (z, x, y) => (town === 'old' ? T.oldTownTile : /bridges/.test(town) ? T.bridgesTile : T.demoTile)(z, x, y); for (const t of [...WM.tiles.values()]) WM.dropTile(t); WM.tiles.clear(); } const maze = /maze/.test(town) || !!arg.maze; WM.setLook(maze ? LOOKS.stone_labyrinth : LOOKS.day, { extra: maze ? 4 : 0 }); WM.hurry = true;
  const at = arg.at?.split(',').map(Number) || [SET.defaultPlace.lat, SET.defaultPlace.lon], R = dice(7), N = +(arg.taps || 120); W.placeAt(...at); const load = async () => { for (let i = 0; i < 3000 && !(WM.readiness(ME.x, ME.z) > 0 && [...WM.tiles.values()].every((t) => t.state !== 'loading')); i++) { WM.plan(ME.x, ME.z); WM.t += .1; await wait(); } if (maze) for (let i = 0; i < 4000 && (WM.queue.length || WM.job || i < 3); i++) { WM.frame(.02, ME.x, ME.z); if (i % 20 === 0) await wait(); } }; await load();
  /* frames of a slow phone: mostly 60 or 30 a second, now and then a hiccup. The game never counts more than 50 ms at once */
  const frame = () => { const r = R(); return r < .55 ? .0167 : r < .9 ? .0333 : r < .98 ? .05 : .12; };
  const m = { first: [], find: [], stop: 0, back: 0, retaps: 0, side: 0, spins: 0, metres: 0, ratio: [], wall: 0, drawn: 0, plain: 1, off: [], jerk: 0 }, worst = [];
  const free = (x, z) => (maze ? !WM.solidAt(x, z) && (WM.free(x, z) || WM.clearance(x, z) < 2) : WM.free(x, z)), inWall = (x, z) => { const l = WM.locate(x, z); if (!l) return false; const i = WM.inside(l.t, l.lx, l.ly); return i.building || (maze && WM.solidAt(x, z)) || (i.water && WM.clearance(x, z) > 2); }, /* a bridge over water is fine */ clear = (a, b, c, d) => { const l = D(a, b, c, d); for (let s = 0; s <= l; s += 2) if (!free(a + (c - a) * s / (l || 1), b + (d - b) * s / (l || 1))) return false; return true; };
  /* the walls as they're drawn, not as the chart has them */
  const drawn = (x, z) => { const l = WM.locate(x, z); if (l) for (const ch of l.t.chunks.values()) for (const [cx, cy, ux, uy, h] of ch.lows || []) { const dx = l.lx - cx, dy = l.ly - cy; if (Math.abs(dx) + Math.abs(dy) < 16 && Math.abs(dx * ux + dy * uy) < h && Math.abs(dy * ux - dx * uy) < .95) return true; } return false; };
  /* the shortest way round all buildings, worked out a second way: water filling a grid of 2.5 m squares. null = there's none nearby */
  const flood = (x0, z0, x1, z1) => { const C = 2.5, H = Math.ceil((D(x0, z0, x1, z1) + 130) / C), n = H * 2 + 1, open = new Map(), ok = (i, j) => { const k = j * n + i; let v = open.get(k); if (v == null) open.set(k, v = free(x0 + (i - H) * C, z0 + (j - H) * C)); return v; }, best = new Float64Array(n * n).fill(1e9), T = (H + Math.round((z1 - z0) / C)) * n + H + Math.round((x1 - x0) / C); let q = [[0, H * n + H]]; best[H * n + H] = 0; const bucket = [q]; for (let b = 0; b < bucket.length; b++) for (const [c, k] of bucket[b] || []) { if (c > best[k]) continue; if (k === T) return c; const i = k % n, j = (k / n) | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, e = j + dj; if ((!di && !dj) || a < 0 || e < 0 || a >= n || e >= n || !ok(a, e)) continue; const v = c + C * Math.hypot(di, dj), l = e * n + a; if (v < best[l] - .01) { best[l] = v; (bucket[Math.floor(v / 5)] ||= []).push([v, l]); } } } return null; };
  for (let i = 0; i < N; i++) {
    if (i % 12 === 0) { W.stop(); W.placeAt(at[0] + (R() - .5) * .012, at[1] + (R() - .5) * .012); await load(); const s = PATH.onStreet(ME.x, ME.z, 200); if (s) { ME.x = s.x; ME.z = s.z; } ME.speed = 0; }
    /* a tap: somewhere you'd see on screen. A third of them come while still walking */
    let x, z; for (let k = 0; k < 50; k++) { const a = R() * 6.283, r = i % 3 === 2 && !arg.near ? 5 + 25 * R() : +(arg.near || 12) + +(arg.far || 170) * R() ** 1.5; /* every third one is right beside you */ x = ME.x + Math.sin(a) * r; z = ME.z + Math.cos(a) * r; if (free(x, z)) break; } const mid = !!ME.route; let px = ME.x, pz = ME.z; const dir0 = ME.dir; let ms = 0; { const t0 = performance.now(); W.tapTo(x, z); ms = performance.now() - t0; } m.find.push(ms);
    const plan = ME.route ? ME.route.map((p) => [...p]) : [], len = plan.reduce((a, p, j) => a + D(p[0], p[1], ...(j ? plan[j - 1] : [px, pz])), 0); let t = 0, moved = 0, begun = null, still = 0, wall = 0, lastV = mid ? ME.speed : 0, face = null, back = 0, cut = R() < .33 ? .4 + R() * 1.2 : 1e9, side = 0; const end = plan[plan.length - 1] || [px, pz];
    if (!mid && clear(px, pz, x, z)) { const long = len / Math.max(8, D(px, pz, x, z)); if (long > m.plain) m.plain = long; }   // nothing solid between: straight there, whatever roads there are
    if (mid) m.retaps++; let ox = 0, oz = 0; hop = (dx, dz) => { px += dx; pz += dz; x += dx; z += dz; ox += dx; oz += dz; for (const p of plan) { p[0] += dx; p[1] += dz; } };
    while (ME.route && t < 90 && t < cut) {
      const raw = frame(), dt = Math.min(.05, raw); ox = ME.x; oz = ME.z; W.walkTick(dt); t += raw; const step = D(ox, oz, ME.x, ME.z), v = step / dt; if (step > .02 && begun == null) begun = t; if (begun != null && ME.route && step < .02) { still += raw; m.stop = Math.max(m.stop, still * 1000); } else still = 0; moved += step;
      if (step > .05) { const a = Math.atan2(ME.x - ox, ME.z - oz); if (face != null) { const da = Math.abs(Math.atan2(Math.sin(a - face), Math.cos(a - face))); if (da > 1.75) m.spins++; side = Math.max(side, Math.sin(Math.min(da, 1.57)) * step); } face = a; }
      if (ME.route && begun != null && t > begun + .35 && D(ME.x, ME.z, ...end) > 14 && lastV > 5) m.jerk = Math.max(m.jerk, Math.abs(v - lastV) / SET.walk.tapSpeed * 100); lastV = v; if (step > .05 && inWall(ME.x, ME.z)) wall += step; if (maze && step > .05 && drawn(ME.x, ME.z)) m.drawn += step;
      if (mid && moved < 6) { const s = plan.find((p) => D(p[0], p[1], px, pz) > 8) || end, toward = D(ox, oz, ...s) - D(ME.x, ME.z, ...s); if (toward < -step * .3) back += step; }
    }
    if (back > 1) m.back++; if (begun != null) m.first.push(begun * 1000); m.metres += moved; hop = null; const round = cut > 1e8 ? flood(px, pz, x, z) : null; if (wall > 4 && round && round < D(px, pz, x, z) + 60) m.wall++; if (side > m.side) m.side = side;
    const straight = D(px, pz, x, z); if (cut > 1e8 && !ME.route) { const best = round || moved; if (straight > 15) m.ratio.push(moved / best); m.off.push(D(ME.x, ME.z, x, z)); worst.push([moved / best, `${town} tap ${i}: ${straight.toFixed(0)} m away, walked ${moved.toFixed(0)} m, ended ${D(ME.x, ME.z, x, z).toFixed(0)} m from it, side ${side.toFixed(1)}, wall ${wall.toFixed(0)}, shortest ${best.toFixed(0)}`]); }
  }
  const avg = (l) => l.reduce((a, b) => a + b, 0) / (l.length || 1), pct = (l, q) => [...l].sort((a, b) => a - b)[Math.floor((l.length - 1) * q)] || 0;
  const row = { 'first step after a tap (ms)': pct(m.first, .9), 'finding the way, slowest (ms)': Math.max(...m.find.slice(1)), 'longest stop on the way (ms)': m.stop, 'steps backwards on a new tap (%)': m.back / (m.retaps || 1) * 100, 'sideways jump, worst (m)': m.side, 'turns on the spot per 100 m': m.spins / m.metres * 100, 'way walked, compared with the shortest (x)': avg(m.ratio), 'spot in plain sight, longest detour (x)': m.plain, 'through a wall or building (% of taps)': m.wall / N * 100, 'steps inside a drawn wall (m per 100 m)': m.drawn / m.metres * 100, 'ends away from the tap (m)': avg(m.off), 'speed change in one frame, worst (%)': m.jerk };
  rows[town] = row; if (arg.list) worst.sort((a, b) => b[0] - a[0]).slice(0, +arg.list).forEach((w) => console.log('  ' + w[1]));
}
console.log('\n' + 'measured'.padEnd(46) + Object.keys(rows).map((t) => t.padStart(14)).join('') + '    limit'); for (const [k, lim] of Object.entries(LIMIT)) { const v = Object.values(rows).map((r) => r[k]), ok = v.every((x) => x <= lim + 1e-6); if (!ok) bad.push(k); console.log((ok ? '  ' : '✗ ') + k.padEnd(44) + v.map((x) => x.toFixed(x < 10 ? 2 : 0).padStart(14)).join('') + String(lim).padStart(9)); }
console.log(bad.length ? `\nWorse than it should be: ${bad.join(', ')}.` : '\nWalking is as smooth as it should be.'); process.exit(bad.length ? 1 : 0);
