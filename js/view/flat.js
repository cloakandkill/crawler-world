/* =====================================================================
   THE FLAT VIEW: the same game for devices that can't draw 3D (no WebGL).
   js/game.js loads this file only then, or when you add ?flat=1 to the
   address to look at it. Phones that can draw 3D never download it.

   It stands in for three.js's own renderer and paints the very same scenes
   with the processor: plain colours and simple light, no outlines, print
   dots, windows, shadows or small effects. Nothing else changes: same map,
   rules, menus, saves and players.

   How sharp and how smooth: content/settings.js, `graphics.flat`.
   ===================================================================== */
import * as THREE from 'three';
import SET from '../../content/settings.js';
import { FLAT, PEEK, hitAt, materials } from '../map/surface.js';

const F = SET.graphics.flat, NEAR = .3, PI = Math.PI;
/* light is added up in one scale and shown in another: a table from the first to the second */
const SHOW = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { const v = i / 4096; SHOW[i] = Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)); }
const show = (v) => SHOW[v <= 0 ? 0 : v >= 1 ? 4096 : (v * 4096) | 0], pack = (r, g, b, a = 255) => (a << 24 | show(b) << 16 | show(g) << 8 | show(r)) >>> 0;
const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _s = new THREE.Sphere(), _f = new THREE.Frustum(), _c = new THREE.Color();

export class FlatRenderer {
  constructor({ canvas }) {
    this.domElement = canvas; this.ctx = canvas.getContext('2d'); if (!this.ctx) throw new Error('no picture at all'); this.isFlat = true;
    /* what the game expects a renderer to have */
    this.shadowMap = {}; this.capabilities = { getMaxAnisotropy: () => 1 }; this.info = { render: {}, memory: {} }; this.alpha = 0;
    this.q = F.sharpness; this.w = this.h = 1; this.target = null; this.nextAt = 0; this.cost = 0; this.pics = new WeakMap(); this.xyz = new Float32Array(0); this.clip = new Float32Array(0);
  }
  setPixelRatio() {}
  setSize(w, h) { this.w = w; this.h = h; this.fit(); this.nextAt = 0; }
  fit() { const w = Math.max(2, Math.round(this.w * this.q)), h = Math.max(2, Math.round(this.h * this.q)); if (this.screen?.W === w && this.screen.H === h) return; this.domElement.width = w; this.domElement.height = h; this.image = this.ctx.createImageData(w, h); this.screen = this.sheet(w, h, this.image.data.buffer); }
  sheet(W, H, buffer = new ArrayBuffer(W * H * 4)) { return { W, H, px: new Uint32Array(buffer), z: new Float32Array(W * H) }; }
  getRenderTarget() { return this.target; } setRenderTarget(t) { this.target = t; if (t) t.flat ||= this.sheet(t.width, t.height); }
  getClearAlpha() { return this.alpha; } setClearAlpha(a) { this.alpha = a; }
  clear() { const s = this.target ? this.target.flat : this.screen; s.px.fill(0); s.z.fill(0); }
  compile() {} compileAsync() { return Promise.resolve(); } dispose() {}
  /* pictures for menus are read back from here, bottom row first, as WebGL does it */
  readRenderTargetPixels(t, x, y, w, h, out) { const { W, H, px } = t.flat, b = new Uint8Array(px.buffer); for (let j = 0; j < h; j++) out.set(b.subarray((H - 1 - y - j) * W * 4 + x * 4, (H - 1 - y - j) * W * 4 + (x + w) * 4), j * w * 4); }

  /* ---------- one picture ---------- */
  render(scene, cam) {
    const t0 = performance.now(); if (!this.target && t0 < this.nextAt) return;   // leave the device time for the rest of the game
    scene.updateMatrixWorld(); if (!cam.parent) cam.updateMatrixWorld(); const S = this.target ? this.target.flat : this.screen; this.S = S; this.cam = cam;
    this.VP = _m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).clone(); _f.setFromProjectionMatrix(this.VP); this.fog = scene.fog; this.eye = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld); this.lights(scene); if (!this.target) S.z.fill(0);
    this.back(scene, S); const list = []; this.gather(scene, list); list.sort((a, b) => a.renderOrder - b.renderOrder || soft(a) - soft(b)); let tris = 0; for (const o of list) tris += o.isPoints ? this.points(o) : this.mesh(o); this.info.render.triangles = tris;
    if (this.target) return; this.ctx.putImageData(this.image, 0, 0); const ms = performance.now() - t0; this.cost = this.cost ? this.cost * .85 + ms * .15 : ms; this.nextAt = performance.now() + ms * F.rest; this.steady();
  }
  /* slow device: fewer dots; quick device: up to the sharpness in settings */
  steady() { this.n = (this.n || 0) + 1; if (this.n % 24) return; const aim = 1000 / F.pictures / (1 + F.rest); let q = this.q; if (this.cost > aim * 1.25) q = Math.max(F.least, q * .85); else if (this.cost < aim * .6) q = Math.min(F.sharpness, q * 1.12); if (Math.abs(q - this.q) > .01) { this.q = q; this.cost = 0; this.fit(); } }
  gather(o, list) { if (!o.visible) return; if ((o.isMesh || o.isPoints) && !o.userData.ink && o.geometry && this.inView(o)) list.push(o); for (const c of o.children) this.gather(c, list); }
  inView(o) { if (o.isPoints || o.isInstancedMesh || o.isSkinnedMesh) { if (!o.isSkinnedMesh) return true; _s.center.setFromMatrixPosition(o.matrixWorld); _s.radius = 4 * o.matrixWorld.getMaxScaleOnAxis(); } else { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); _s.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); } if (this.fog && _s.center.distanceTo(this.eye) - _s.radius > this.fog.far) return false; return _f.intersectsSphere(_s); }
  lights(scene) {
    this.sky = [.6, .6, .6]; this.low = [.3, .3, .3]; this.suns = []; const far = new THREE.Vector3(), to = new THREE.Vector3();
    scene.traverseVisible((l) => { if (!l.isLight) return; const k = l.intensity / PI; if (l.isHemisphereLight) { this.sky = [l.color.r * k, l.color.g * k, l.color.b * k]; this.low = [l.groundColor.r * k, l.groundColor.g * k, l.groundColor.b * k]; } else if (l.isDirectionalLight) { far.setFromMatrixPosition(l.matrixWorld); to.setFromMatrixPosition(l.target.matrixWorld); far.sub(to).normalize(); this.suns.push([far.x, far.y, far.z, l.color.r * k, l.color.g * k, l.color.b * k]); } });
  }
  /* behind everything: the sky's three colours from the top of the picture down, or a plain one */
  back(scene, S) {
    const { W, H, px } = S; if (this.target) return; let sky = null; for (const o of scene.children) if (o.isMesh && o.visible && o.material.uniforms?.top && o.material.uniforms.mid) sky = o.material.uniforms;
    if (!sky) { _c.copy(scene.background?.isColor ? scene.background : this.fog?.color || _c.set('#0c080d')); px.fill(pack(_c.r, _c.g, _c.b)); return; }
    const d = new THREE.Vector3(), a = sky.low.value, b = sky.mid.value, c = sky.top.value, z = sky.haze.value, soft = sky.soft.value; for (let y = 0; y < H; y++) { d.set(0, 1 - 2 * (y + .5) / H, .5).unproject(this.cam).sub(this.eye).normalize(); const u = Math.max(0, d.y), m = step(0, .26, u), n = step(.2, .75, u), h = soft > 0 ? step(0, soft, d.y) : 1, f = (k) => { const v = a[k] + (b[k] - a[k]) * m; return z[k] + (v + (c[k] - v) * n - z[k]) * h; }; px.fill(pack(f('r'), f('g'), f('b')), y * W, (y + 1) * W); }
  }

  /* ---------- a thing: move its points to the screen, then paint its triangles ---------- */
  mesh(o) {
    const g = o.geometry, mats = [].concat(o.material); if (mats[0].isShaderMaterial) return 0; if (mats[0].userData.hero) o.onBeforeRender(); const P = g.attributes.position, n = P.count; if (this.xyz.length < n * 3) { this.xyz = new Float32Array(n * 3); this.clip = new Float32Array(n * 4); }
    if (o.isInstancedMesh) { let k = 0; const base = o.matrixWorld.clone(), one = new THREE.Matrix4(), cs = o.instanceColor; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, one); if (Math.abs(one.elements[0]) + Math.abs(one.elements[1]) + Math.abs(one.elements[2]) < 1e-6) continue; this.place(P, _w.multiplyMatrices(base, one)); k += this.paint(g, mats, o, cs ? [cs.getX(i), cs.getY(i), cs.getZ(i)] : null); } return k; }
    if (o.isSkinnedMesh) this.bend(o, P); else if (g.attributes.aC && FLAT.uClock.value > -50) this.collapse(o, P, g.attributes.aC); else this.place(P, o.matrixWorld); return this.paint(g, mats, o, null);
  }
  place(P, m) { const e = m.elements, X = this.xyz, plain = !P.isInterleavedBufferAttribute && !P.normalized && P.array; for (let i = 0, j = 0, n = P.count; i < n; i++, j += 3) { const x = plain ? plain[j] : P.getX(i), y = plain ? plain[j + 1] : P.getY(i), z = plain ? plain[j + 2] : P.getZ(i); X[j] = e[0] * x + e[4] * y + e[8] * z + e[12]; X[j + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; X[j + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } this.project(P.count); }
  project(n) { const e = this.VP.elements, X = this.xyz, C = this.clip; for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) { const x = X[j], y = X[j + 1], z = X[j + 2]; C[k] = e[0] * x + e[4] * y + e[8] * z + e[12]; C[k + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; C[k + 3] = e[3] * x + e[7] * y + e[11] * z + e[15]; } }
  /* living things: every point follows the bones it hangs on */
  bend(o, P) {
    const sk = o.skeleton, B = sk.boneMatrices; sk.update(); const J = o.geometry.attributes.skinIndex, W = o.geometry.attributes.skinWeight, X = this.xyz, b = o.bindMatrix, out = _w.multiplyMatrices(o.matrixWorld, o.bindMatrixInverse), p = new THREE.Vector3();
    for (let i = 0, n = P.count; i < n; i++) { p.fromBufferAttribute(P, i).applyMatrix4(b); let x = 0, y = 0, z = 0; for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); if (!w) continue; const m = J.getComponent(i, k) * 16; x += w * (B[m] * p.x + B[m + 4] * p.y + B[m + 8] * p.z + B[m + 12]); y += w * (B[m + 1] * p.x + B[m + 5] * p.y + B[m + 9] * p.z + B[m + 13]); z += w * (B[m + 2] * p.x + B[m + 6] * p.y + B[m + 10] * p.z + B[m + 14]); } p.set(x, y, z).applyMatrix4(out); X[i * 3] = p.x; X[i * 3 + 1] = p.y; X[i * 3 + 2] = p.z; } this.project(P.count);
  }
  /* the opening: buildings go down in a wave (a plainer version of the sum in js/map/surface.js) */
  collapse(o, P, A) {
    const e = o.matrixWorld.elements, X = this.xyz, c = FLAT.uCtr.value, t0 = FLAT.uClock.value, calm = FLAT.uCalm.value > .5; let lx = NaN, lz = NaN, k = 1, up = 0;
    for (let i = 0, n = P.count; i < n; i++) { const ax = A.getX(i), az = A.getY(i); if (ax !== lx || az !== lz) { lx = ax; lz = az; const s = A.getZ(i), t = t0 - hitAt(Math.hypot(ax + e[12] - c.x, az + e[14] - c.z)) - s * .28; k = calm ? 1 - .965 * step(0, 2.6, t) : t < 0 ? 1 : t < .15 ? 1 + .32 * t / .15 : t < .28 ? 1.32 - 1.285 * ((t - .15) / .13) ** 2 : .035 + .2 * Math.exp(-(t - .28) * 7) * Math.abs(Math.sin((t - .28) * 17)); up = calm ? 0 : Math.exp(-(((t - .06) / .16) ** 2)) * FLAT.uHeave.value * (.55 + .5 * s); } X[i * 3] = P.getX(i) + e[12]; X[i * 3 + 1] = P.getY(i) * k + up + e[13]; X[i * 3 + 2] = P.getZ(i) + e[14]; } this.project(P.count);
  }
  paint(g, mats, o, tint) { const ix = g.index, all = ix ? ix.count : g.attributes.position.count, parts = mats.length > 1 && g.groups.length ? g.groups : [{ start: 0, count: all, materialIndex: 0 }]; let n = 0; for (const q of parts) { const m = mats[q.materialIndex]; if (m && m.visible) n += this.fill(g, m, o, tint, q.start, Math.min(all, q.start + q.count)); } return n; }
  fill(g, m, o, tint, from, to) {
    const A = g.attributes, idx = g.index?.array, X = this.xyz, C = this.clip, plain = m.isMeshBasicMaterial, col = m.vertexColors && A.color, two = A.aC2, surf = A.aSurf, pic = m.map || m.alphaMap, mask = !m.map && !!m.alphaMap, tex = pic && this.picture(pic), uv = tex && A.uv, tf = tex && (pic.updateMatrix(), pic.matrix.elements), alpha = m.transparent ? m.opacity : 1, write = m.depthWrite, add = m.blending === THREE.AdditiveBlending, solid = m === materials().solid, hero = m.userData.hero && m.uniformsHero, face = hero && hero.tFace.value && this.picture(hero.tFace.value), fog = m.fog !== false && !this.target ? this.fog : null, W2 = this.S.W / 2, H2 = this.S.H / 2;
    const cr = m.color.r * (tint ? tint[0] : 1), cg = m.color.g * (tint ? tint[1] : 1), cb = m.color.b * (tint ? tint[2] : 1), E = this.eye, side = m.side, p = PEEK.uP.value, e = PEEK.uE.value, dx = p.x - e.x, dy = p.y - e.y, dz = p.z - e.z, dd = dx * dx + dy * dy + dz * dz; if (alpha < .02) return 0; let n = 0;
    for (let t = from; t < to; t += 3) {
      const a = idx ? idx[t] : t, b = idx ? idx[t + 1] : t + 1, c = idx ? idx[t + 2] : t + 2, wa = C[a * 4 + 3], wb = C[b * 4 + 3], wc = C[c * 4 + 3]; if (wa < NEAR && wb < NEAR && wc < NEAR) continue;
      const xa = C[a * 4], xb = C[b * 4], xc = C[c * 4], ya = C[a * 4 + 1], yb = C[b * 4 + 1], yc = C[c * 4 + 1]; if ((xa > wa && xb > wb && xc > wc) || (xa < -wa && xb < -wb && xc < -wc) || (ya > wa && yb > wb && yc > wc) || (ya < -wa && yb < -wb && yc < -wc)) continue;
      const ax = X[a * 3], ay = X[a * 3 + 1], az = X[a * 3 + 2], ux = X[b * 3] - ax, uy = X[b * 3 + 1] - ay, uz = X[b * 3 + 2] - az, vx = X[c * 3] - ax, vy = X[c * 3 + 1] - ay, vz = X[c * 3 + 2] - az; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const facing = nx * (E.x - ax) + ny * (E.y - ay) + nz * (E.z - az) > 0; if (side === THREE.FrontSide ? !facing : side === THREE.BackSide && facing) continue;
      if (solid && ay > .3) { const q = ((ax - e.x) * dx + (ay - e.y) * dy + (az - e.z) * dz) / dd; if (q > 0 && q < .965 && Math.hypot(ax - e.x - dx * q, ay - e.y - dy * q, az - e.z - dz * q) < F.peek) continue; }   // nothing stands between the camera and you
      let r = cr, G = cg, B = cb; if (col) { if (surf && two && surf.getX(a) < 0) { r *= two.getX(a); G *= two.getY(a); B *= two.getZ(a); } else { r *= col.getX(a); G *= col.getY(a); B *= col.getZ(a); } }
      let look = null; if (hero) { const k = A.aS.getX(a) > .5 ? A.cA : A.cB, lift = (v) => v * (v * (v * .305306011 + .682171111) + .012522878); r = lift(k.getX(a)); G = lift(k.getY(a)); B = lift(k.getZ(a)); if (face && Math.round(k.getW(a) * 255) === 15 && Math.round(A.aS.getZ(a) * 255) % 8 === 0) { look = [a, b, c].map((i) => [A.aF.getX(i) * 8 / .72 + .5, (A.aF.getY(i) * 8 - 2.06) / .48]); if (!look.some(([x, y]) => x > 0 && x < 1 && y > 0 && y < 1)) look = null; } }      // heroes keep their colours in their points (js/customize/compose.js)
      const r0 = r, G0 = G, B0 = B; if (!plain) { const l = (facing ? 1 : -1) / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= l; ny *= l; nz *= l; const h = ny * .5 + .5, S = this.sky, L = this.low; let lr = L[0] + (S[0] - L[0]) * h, lg = L[1] + (S[1] - L[1]) * h, lb = L[2] + (S[2] - L[2]) * h; for (const s of this.suns) { const d = nx * s[0] + ny * s[1] + nz * s[2]; if (d > 0) { lr += s[3] * d; lg += s[4] * d; lb += s[5] * d; } } r *= lr; G *= lg; B *= lb; if (surf || hero) { const k = .45 + .55 * (surf || A.aS).getY(a); r *= k; G *= k; B *= k; } }
      if (fog) { const k = step(fog.near, fog.far, (wa + wb + wc) / 3); if (k > 0) { r += (fog.color.r - r) * k; G += (fog.color.g - G) * k; B += (fog.color.b - B) * k; } }
      n++; const near = wa < NEAR || wb < NEAR || wc < NEAR, U = (i) => { if (!uv) return [0, 0]; const u = uv.getX(i), v = uv.getY(i); return [tf[0] * u + tf[3] * v + tf[6], tf[1] * u + tf[4] * v + tf[7]]; };
      if (!near) { const ia = 1 / wa, ib = 1 / wb, ic = 1 / wc; if (!uv) { this.tri(W2 + xa * ia * W2, H2 - ya * ia * H2, ia, W2 + xb * ib * W2, H2 - yb * ib * H2, ib, W2 + xc * ic * W2, H2 - yc * ic * H2, ic, r, G, B, alpha, write, null, add); if (look) { const T = hero.uTile.value, P = [[a, wa, xa, ya], [b, wb, xb, yb], [c, wc, xc, yc]].map(([, w, x, y], i) => [W2 + x / w * W2, H2 - y / w * H2, 1 / w, (T.x + Math.max(.002, Math.min(.998, look[i][0])) * T.z) / w, (T.y + Math.max(.004, Math.min(.996, look[i][1])) * T.w) / w]); this.tri(...P[0].slice(0, 3), ...P[1].slice(0, 3), ...P[2].slice(0, 3), r / (r0 || 1), G / (G0 || 1), B / (B0 || 1), 1, false, { tex: face, a: P[0], b: P[1], c: P[2] }); } continue; } }
      /* close to the eye: cut off what is behind it */
      let v = [[xa, ya, wa, ...U(a)], [xb, yb, wb, ...U(b)], [xc, yc, wc, ...U(c)]]; if (near) { const o2 = []; for (let i = 0; i < 3; i++) { const s = v[i], q = v[(i + 1) % 3], si = s[2] >= NEAR, qi = q[2] >= NEAR; if (si) o2.push(s); if (si !== qi) { const k = (NEAR - s[2]) / (q[2] - s[2]); o2.push(s.map((x, j) => x + (q[j] - x) * k)); } } v = o2; }
      const s = v.map(([x, y, w, tu, tv]) => [W2 + x / w * W2, H2 - y / w * H2, 1 / w, tu / w, tv / w]); for (let i = 1; i + 1 < s.length; i++) { const [q, u, w] = [s[0], s[i], s[i + 1]]; this.tri(q[0], q[1], q[2], u[0], u[1], u[2], w[0], w[1], w[2], r, G, B, alpha, write, uv && { tex, mask, wrap: pic.wrapS === THREE.RepeatWrapping, a: q, b: u, c: w }, add); }
    } return n;
  }
  tri(x0, y0, z0, x1, y1, z1, x2, y2, z2, r, g, b, alpha, write, T, add) {
    const { W, H, px, z: Z } = this.S, area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (!area || area !== area) return; const X0 = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), X1 = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - .5)), Y0 = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), Y1 = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - .5)); if (X1 < X0 || Y1 < Y0) return;
    const k = 1 / area, d1x = (y2 - y0) * k, d1y = -(x2 - x0) * k, d2x = -(y1 - y0) * k, d2y = (x1 - x0) * k, ink = pack(r, g, b), sr = show(r), sg = show(g), sb = show(b); let r1 = (X0 + .5 - x0) * d1x + (Y0 + .5 - y0) * d1y, r2 = (X0 + .5 - x0) * d2x + (Y0 + .5 - y0) * d2y; const dz = (z1 - z0) * d1x + (z2 - z0) * d2x;
    for (let y = Y0; y <= Y1; y++, r1 += d1y, r2 += d2y) {
      /* where this row enters and leaves the triangle */
      let lo = X0, hi = X1; for (const [v, d] of [[r1, d1x], [r2, d2x], [1 - r1 - r2, -d1x - d2x]]) { if (d > 1e-12) lo = Math.max(lo, X0 + Math.ceil(-v / d - 1e-6)); else if (d < -1e-12) hi = Math.min(hi, X0 + Math.floor(-v / d + 1e-6)); else if (v < 0) hi = -1; }
      if (hi < lo) continue; const s = lo - X0; let q1 = r1 + d1x * s, q2 = r2 + d2x * s, z = z0 + (z1 - z0) * q1 + (z2 - z0) * q2; for (let i = y * W + lo, end = y * W + hi; i <= end; i++, z += dz, q1 += d1x, q2 += d2x) {
        if (z < Z[i] * .9995) continue; let c = ink, a = alpha; if (T) { const q0 = 1 - q1 - q2, w = 1 / (T.a[2] * q0 + T.b[2] * q1 + T.c[2] * q2); let u = (T.a[3] * q0 + T.b[3] * q1 + T.c[3] * q2) * w, v = (T.a[4] * q0 + T.b[4] * q1 + T.c[4] * q2) * w; if (T.wrap) { u -= Math.floor(u); v -= Math.floor(v); } const t = T.tex, tx = u <= 0 ? 0 : u >= 1 ? t.w - 1 : (u * t.w) | 0, ty = v <= 0 ? t.h - 1 : v >= 1 ? 0 : ((1 - v) * t.h) | 0, o = (ty * t.w + tx) * 4, D = t.data; a *= (T.mask ? D[o + 1] : D[o + 3]) / 255; if (a < .03) continue; if (!T.mask) c = (255 << 24 | (D[o + 2] * sb / 255) << 16 | (D[o + 1] * sg / 255) << 8 | (D[o] * sr / 255)) >>> 0; }
        if (a < .99 || add) { const u = px[i], k2 = add ? 1 : 1 - a; if (add) { px[i] = (255 << 24 | Math.min(255, (c >> 16 & 255) * a + (u >> 16 & 255)) << 16 | Math.min(255, (c >> 8 & 255) * a + (u >> 8 & 255)) << 8 | Math.min(255, (c & 255) * a + (u & 255))) >>> 0; continue; } c = (255 << 24 | ((c >> 16 & 255) * a + (u >> 16 & 255) * k2) << 16 | ((c >> 8 & 255) * a + (u >> 8 & 255) * k2) << 8 | ((c & 255) * a + (u & 255) * k2)) >>> 0; } px[i] = c; if (write) Z[i] = z;
      } }
  }
  /* a picture on a wall or a floor: read once, again when it is redrawn */
  picture(t) { const had = this.pics.get(t); if (had?.v === t.version) return had; const i = t.image, w = i?.width, h = i?.height; let p = null; if (w && h) try { if (i.data) p = { w, h, data: i.data }; else { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(i, 0, 0); p = { w, h, data: x.getImageData(0, 0, w, h).data }; } } catch (e) { p = null; } if (p) { p.v = t.version; this.pics.set(t, p); } return p; }
  /* dust and sparks: little squares */
  points(o) {
    const g = o.geometry.attributes; if (!g.c || !g.s) return 0; const P = g.position.array, c = g.c.array, s = g.s.array, n = s.length / 2, e = this.VP.elements, { W, H, px, z: Z } = this.S, k = o.material.uniforms.h.value / Math.max(1, this.h * (globalThis.devicePixelRatio || 1)) * H; let m = 0;
    for (let i = 0; i < n; i++) { if (s[i * 2] <= 0 || c[i * 4 + 3] < .05) continue; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], w = e[3] * x + e[7] * y + e[11] * z + e[15]; if (w < NEAR) continue; const X = (1 + (e[0] * x + e[4] * y + e[8] * z + e[12]) / w) * W / 2, Y = (1 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / w) * H / 2, r = Math.min(W / 4, s[i * 2] * k / w * .32), a = c[i * 4 + 3], q = pack(c[i * 4], c[i * 4 + 1], c[i * 4 + 2]); m++;
      for (let yy = Math.max(0, Math.round(Y - r)); yy <= Math.min(H - 1, Y + r); yy++) for (let xx = Math.max(0, Math.round(X - r)); xx <= Math.min(W - 1, X + r); xx++) { if ((xx - X) ** 2 + (yy - Y) ** 2 > r * r + .5) continue; const j = yy * W + xx; if (1 / w < Z[j]) continue; const u = px[j], b = 1 - a; px[j] = (255 << 24 | ((q >> 16 & 255) * a + (u >> 16 & 255) * b) << 16 | ((q >> 8 & 255) * a + (u >> 8 & 255) * b) << 8 | ((q & 255) * a + (u & 255) * b)) >>> 0; } } return m;
  }
}
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, soft = (o) => (o.isPoints || [].concat(o.material)[0].transparent ? 1 : 0);
