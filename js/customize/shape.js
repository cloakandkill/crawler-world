/* =====================================================================
   BODY SHAPES: stretches the one hero body, and everything worn on it,
   by the numbers in content/customize/bodies.js.
     const W = makeShape({ build: .5, noseWidth: 1 });   W.points(piece)
   gives new positions and normals; W.bones the joints that go with them.
   ===================================================================== */
import RIG from './rig.js'; import BODIES from '../../content/customize/bodies.js';
const { SH, EL, WR, CORE, ARM } = RIG, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (x, a, b) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const FT = [.93, 1, .07], len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L1 = len(SH, EL), L2 = len(EL, WR), L3 = len(WR, FT);
const lerpK = (K, y, c) => { const n = K.length; if (y <= K[0][0]) return K[0][c]; for (let i = 1; i < n; i++) if (y <= K[i][0]) { const t = (y - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return K[i - 1][c] + (K[i][c] - K[i - 1][c]) * t; } return K[n - 1][c]; };
const smoothK = (Y, V, y) => { const n = Y.length; if (y <= Y[0]) return V[0]; for (let i = 1; i < n; i++) if (y <= Y[i]) { const t = ss(y, Y[i - 1], Y[i]); return V[i - 1] + (V[i] - V[i - 1]) * t; } return V[n - 1]; };
/* nearest place on the left arm's line: writes [distance along, distance away, x, y, z] */
const Q = new Float64Array(5);
function armLine(x, y, z) {
  let bd = 9, bt = 0, bx = 0, by = 0, bz = 0, off = 0; for (let k = 0; k < 3; k++) { const a = k === 0 ? SH : k === 1 ? EL : WR, b = k === 0 ? EL : k === 1 ? WR : FT, l = k === 0 ? L1 : k === 1 ? L2 : L3, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, uz = (b[2] - a[2]) / l; const t0 = (x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz, t = clamp(t0, 0, l), px = a[0] + ux * t, py = a[1] + uy * t, pz = a[2] + uz * t, d = Math.hypot(x - px, y - py, z - pz); if (d < bd) { bd = d; bt = off + t; bx = px; by = py; bz = pz; } off += l; }
  Q[0] = bt; Q[1] = bd; Q[2] = bx; Q[3] = by; Q[4] = bz;
}
const coreD = (x, y, z) => { const w = lerpK(CORE, y, 1), d = lerpK(CORE, y, 2); return (Math.hypot(x / w, z / d) - 1) * Math.min(w, d); };
const KY = [1.0, 1.2, 1.42, 1.62, 1.78, 1.9, 2.02];
export function makeShape(v = {}) {
  const g = (k) => v[k] || 0, b = g('build'), m = g('muscle'), sh = g('shoulders'), wa = g('waist'), hi = g('hips'), be = g('belly'), bu = g('bust'), B = b < 0 ? b * .62 : b, Bx = [.12, .13, .22, .13, .09, .05, .05], Bz = [.14, .17, .3, .16, .11, .05, .06];
  const kx = KY.map((_, i) => 1 + B * Bx[i] + m * [0, -.01, -.03, .045, .07, .05, .1][i] + sh * [0, 0, .01, .05, .095, .1, 0][i] + wa * [.0, .03, .15, .06, 0, 0, 0][i] + hi * [.09, .14, .03, 0, 0, 0, 0][i]), kz = KY.map((_, i) => 1 + B * Bz[i] + m * [0, .01, -.02, .05, .1, .04, .07][i] + wa * [0, .03, .13, .05, 0, 0, 0][i] + hi * [.07, .1, .02, 0, 0, 0, 0][i]);
  const kArm = [1 + B * .24 + m * .2, 1 + B * .2 + m * .26, 1 + B * .16 + m * .16, 1 + B * .1 + m * .1], kHand = 1 + g('hands') * .15 + B * .03, kLeg = [1 + B * .2 + m * .08 + hi * .09, 1 + B * .14 + m * .08, 1 + B * .15 + m * .14, 1 + B * .06], kFoot = 1 + g('hands') * .08, FL = 1 + g('legs') * .11, FA = 1 + g('legs') * .045, shx = smoothK(KY, kx, 1.87) - 1 + sh * .02 + m * .015, hx = smoothK(KY, kx, 1.12) - 1, upY = (1.19 - .12) * (FL - 1), H = 1 + g('height') * .13, kHead = (1 + g('head') * .13) / (1 + g('height') * .06), hy = 2.05;
  const ops = []; for (const [k, L] of Object.entries(BODIES.ops)) if (v[k]) for (const o of L) ops.push([o, v[k]]); const same = !ops.length && !['build', 'muscle', 'shoulders', 'waist', 'hips', 'belly', 'bust', 'legs', 'head', 'hands'].some((k) => v[k]) && kHead === 1;
  const O = new Float64Array(3);
  function warp(x, y, z) {
    const s = x < 0 ? -1 : 1, ax = Math.abs(x), y0 = y, z0 = z; let X = 0, Y = 0, Z = 0;
    if (y0 > 2.0) { for (const [o, k] of ops) { const sx = o.mid ? x : ax, q = ((sx - o.at[0]) / o.r[0]) ** 2 + ((y0 - o.at[1]) / o.r[1]) ** 2 + ((z0 - o.at[2]) / o.r[2]) ** 2; if (q > 7) continue; const w = Math.exp(-q) * k; if (o.move) { X += o.move[0] * w * (o.mid ? 1 : s); Y += o.move[1] * w; Z += o.move[2] * w; } if (o.grow) { X += (sx - o.at[0]) * o.grow[0] * w * (o.mid ? 1 : s); Y += (y0 - o.at[1]) * o.grow[1] * w; Z += (z0 - o.at[2]) * o.grow[2] * w; } } x += X; y += Y; z += Z; }
    /* arms */
    let a = 0; if (y0 < 2.08 && ax > .16) { armLine(ax, y0, z0); a = ss(coreD(ax, y0, z0) - (Q[1] - .075), -.02, .1) * ss(y0, 2.08, 1.98) * ss(ax, .16, .3); }
    let rx = 0, ry = 0, rz = 0;
    if (a > 0) { const t = Q[0], hnd = ss(t, ARM[2] - .04, ARM[2] + .05), k = t < ARM[1] ? kArm[0] + (kArm[1] - kArm[0]) * ss(t, 0, ARM[1]) : kArm[1] + (kArm[2] - kArm[1]) * ss(t, ARM[1], ARM[1] + .12) + (kArm[3] - kArm[2]) * ss(t, ARM[1] + .15, ARM[2]);
      let qx, qy, qz; const wx = WR[0], wy = WR[1], wz = WR[2]; { const cx = SH[0] * (1 + shx) + (Q[2] - SH[0]) * FA, cy = SH[1] + (Q[3] - SH[1]) * FA, cz = Q[4]; qx = cx + (ax - Q[2]) * k; qy = cy + (y0 - Q[3]) * k; qz = cz + (z0 - Q[4]) * k; } if (hnd > 0) { const cx = SH[0] * (1 + shx) + (wx - SH[0]) * FA, cy = SH[1] + (wy - SH[1]) * FA; qx += (cx + (ax - wx) * kHand - qx) * hnd; qy += (cy + (y0 - wy) * kHand - qy) * hnd; qz += (wz + (z0 - wz) * kHand - qz) * hnd; }
      rx += qx * s * a; ry += (qy + upY) * a; rz += qz * a; }
    const rest = 1 - a; if (rest > 0) {
      let tx, ty, tz; const hd = ss(y0, 2.0, 2.09);
      { const kX = smoothK(KY, kx, y0), kZ = smoothK(KY, kz, y0); let px = x * kX, py = y0, pz = z0 * kZ;
        if (be || B > 0) { const q = (x0(x) / .23) ** 2 + ((y0 - 1.4) / .2) ** 2, f = ss(z0, -.02, .12); const w = Math.exp(-q) * f; pz += w * (be * .15 + Math.max(0, B) * .045); py -= w * be * .02; px += px * w * be * .12; }
        if (bu) { const q = ((ax - .105) / .1) ** 2 + ((y0 - 1.725) / .085) ** 2, f = ss(z0, .0, .1), w = Math.exp(-q) * f * bu; pz += w * .082; py -= w * .012; const q2 = ((ax - .105) / .11) ** 2 + ((y0 - 1.62) / .05) ** 2; pz -= Math.exp(-q2) * f * bu * .012; }
        if (hi > 0 || B > 0) { const q = ((ax - .1) / .12) ** 2 + ((y0 - 1.18) / .12) ** 2; pz -= Math.exp(-q) * ss(z0, 0, -.1) * (Math.max(0, hi) * .035 + Math.max(0, B) * .025); }
        tx = px; ty = py + upY; tz = pz; }
      if (hd > 0) { tx += (x * kHead - tx) * hd; ty += (hy + (y - hy) * kHead + upY - ty) * hd; tz += (z * kHead - tz) * hd; }
      const lg = ss(y0, 1.27, 1.08); if (lg > 0) {
        const wl = ss(x, -.045, .045); let lx = 0, ly = 0, lz = 0; for (const e of [1, -1]) { const w = e > 0 ? wl : 1 - wl; if (!w) continue; const cx = (y0 > .655 ? .165 + (.125 - .165) * (y0 - .655) / .535 : .182 + (.165 - .182) * (y0 - .125) / .53) * e, cz = y0 > .655 ? .012 * (1.19 - y0) / .535 : .012 + (-.047) * (.655 - y0) / .53, k = y0 > .655 ? kLeg[1] + (kLeg[0] - kLeg[1]) * ss(y0, .7, 1.12) : y0 > .45 ? kLeg[2] + (kLeg[1] - kLeg[2]) * ss(y0, .45, .655) : kLeg[3] + (kLeg[2] - kLeg[3]) * ss(y0, .15, .45), out = hx * .125 * e * (1 - .35 * ss(y0, 1.1, .1)) + (Math.max(0, kLeg[0] - 1) * .07) * e * ss(y0, .1, 1.1); const foot = ss(y0, .2, .1); let qx = cx + out + (x - cx) * k, qz = cz + (z0 - cz) * k; if (foot > 0) { qx += (cx + out + (x - cx) * kFoot - qx) * foot; qz += ((z0 + .035) * kFoot - .035 - qz) * foot; } lx += qx * w; lz += qz * w; ly += (y0 < .12 ? y0 : .12 + (y0 - .12) * FL) * w; }
        tx += (lx - tx) * lg; ty += ((y0 > 1.19 ? y0 + upY : ly) - ty) * lg; tz += (lz - tz) * lg; }
      rx += tx * rest; ry += ty * rest; rz += tz * rest; }
    O[0] = rx; O[1] = ry; O[2] = rz; return O;
  }
  const x0 = (x) => x, bones = RIG.bones.map(([n, p, at]) => { const o = same ? at : warp(at[0], Math.max(at[1], 0), at[2]); return n === 'root' || n === 'move' ? [0, 0, 0] : [o[0], o[1], o[2]]; });
  return { v, same, scale: H, bones, warp, points(P, N) {
    const n = P.length / 3, p = new Float32Array(n * 3), q = new Int8Array(n * 3); if (same) { p.set(P); q.set(N); return { p, q }; } const e = .004;
    for (let i = 0; i < n * 3; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2]; let o = warp(x, y, z); const ox = o[0], oy = o[1], oz = o[2]; p[i] = ox; p[i + 1] = oy; p[i + 2] = oz;
      let nx = N[i] / 127, ny = N[i + 1] / 127, nz = N[i + 2] / 127; let ux, uy, uz; if (Math.abs(ny) < .8) { ux = nz; uy = 0; uz = -nx; } else { ux = 0; uy = -nz; uz = ny; } const l = Math.hypot(ux, uy, uz) || 1; ux /= l; uy /= l; uz /= l; const vx = ny * uz - nz * uy, vy = nz * ux - nx * uz, vz = nx * uy - ny * ux;
      o = warp(x + ux * e, y + uy * e, z + uz * e); const ax = o[0] - ox, ay = o[1] - oy, az = o[2] - oz; o = warp(x + vx * e, y + vy * e, z + vz * e); const bx = o[0] - ox, by = o[1] - oy, bz = o[2] - oz; let cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx; const k = 127 / (Math.hypot(cx, cy, cz) || 1); q[i] = cx * k; q[i + 1] = cy * k; q[i + 2] = cz * k;
    } return { p, q }; } };
}
