/* =====================================================================
   THE WORLD VIEW: the street map in 3D with everything standing on it.
   Positions come in as metres (see js/map/worldmap.js); S turns them into
   3D units. This file only draws: what happens is decided elsewhere.
   ===================================================================== */
import * as THREE from 'three';
import SET from '../../content/settings.js';
import LOOKS from '../../content/looks.js';
import THEME, { ink } from '../../content/theme.js';
import { WM, S } from '../map/worldmap.js';
import { FLAT, TIME, PEEK, setAsh, hitAt, flatOff, flatDone } from '../map/surface.js';
import { Sky } from './sky.js';
import { Fx } from './fx.js';
import { tickAnims } from './models.js';
import { clamp, lerp, smooth } from '../util.js';

const V = (a) => new THREE.Vector3(...a);
export class WorldView {
  constructor() {
    const C = SET.camera; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(46, 1, .5, 420); this.scene.fog = new THREE.Fog('#fff', 40, 130);
    this.sky = new Sky(this.scene); this.fx = new Fx(this.scene); this.hemi = new THREE.HemisphereLight('#fff', '#888', 1); this.sun = new THREE.DirectionalLight('#fff', 2); this.scene.add(this.hemi, this.sun, this.sun.target);
    const sh = this.sun.shadow; sh.mapSize.set(1024, 1024); Object.assign(sh.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 130 }); sh.bias = -.0012; sh.normalBias = .05; this.sun.castShadow = SET.graphics.shadows;
    this.yaw = 0; this.pitch = C.tilt; this.dist = C.zoom; this.goal = { yaw: 0, pitch: C.tilt, dist: C.zoom, ease: C.ease }; this.target = new THREE.Vector3(); this.shake = 0; this.t = 0; this.things = new THREE.Group(); this.scene.add(this.things);
    WM.attach(this.scene); this.cur = null; this.anchor = new THREE.Vector3();
    this.reach = this.ring(1, .018, ink('bone'), .7); this.reach.scale.setScalar(SET.walk.reachMetres * S); this.reach.position.y = .02; this.scene.add(this.reach);
    this.mark = this.ring(.75, .16, ink('pink'), 1); this.mark.visible = false; this.scene.add(this.mark); this.trail = this.makeTrail(); this.scene.add(this.trail);
    this.torchLights = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffa53c', 0, 13, 1.6); this.scene.add(l); return l; }); this.flames = this.makeFlames(70); this.scene.add(this.flames);
  }
  ring(r, w, colour, alpha) { const m = new THREE.Mesh(new THREE.RingGeometry(r - w * .5, r + w * .5, 64), new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: alpha, depthWrite: false, fog: false })); m.rotation.x = -Math.PI / 2; m.renderOrder = -2; return m; }
  makeTrail() { const n = 60, m = new THREE.InstancedMesh(new THREE.CircleGeometry(.17, 10), new THREE.MeshBasicMaterial({ color: ink('pink'), transparent: true, depthWrite: false, fog: false }), n); m.frustumCulled = false; m.renderOrder = -3; m.count = 0; return m; }
  makeFlames(n) { const g = new THREE.PlaneGeometry(.75, 1.05); g.translate(0, .42, 0); const m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: TIME, col: { value: new THREE.Color('#ffa53c') } }, vertexShader: 'varying vec2 v; varying float s; uniform float t; void main() { v = uv; vec4 o = instanceMatrix * vec4(0., 0., 0., 1.); s = fract(o.x * 1.7 + o.z * 2.3); vec4 q = viewMatrix * modelMatrix * o; q.xy += position.xy * (1. + .08 * sin(t * 9. + s * 40.)); gl_Position = projectionMatrix * q; }', fragmentShader: 'varying vec2 v; varying float s; uniform float t; uniform vec3 col; void main() { vec2 p = vec2((v.x - .5) * 2., v.y); p.x += sin(p.y * 6. - t * 7. + s * 30.) * .16 * p.y; float r = abs(p.x) / (.62 * pow(1. - p.y, .7) * smoothstep(-.12, .2, p.y) + .001); if (r > 1.) discard; vec3 c = r < .45 && p.y < .55 ? vec3(1., .96, .7) : r < .78 ? mix(col, vec3(1., .8, .3), .35) : col * .8; gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}' }), n); m.frustumCulled = false; m.count = 0; m.renderOrder = 5; return m; }

  /* ---------- looks ---------- */
  setLook(id, { extra } = {}) { const L = LOOKS[id]; this.lookId = id; WM.setLook(L, { extra }); this.applyMood(L); setAsh(L); this.blend = null; this.flames.material.uniforms.col.value.set(L.ground.torch || '#ffa53c'); this.torchLights.forEach((l) => l.color.set(L.ground.torch || '#ffa53c')); }
  mood(L) { return { top: new THREE.Color(L.sky.top), mid: new THREE.Color(L.sky.middle), low: new THREE.Color(L.sky.low), clouds: L.sky.clouds, ring: L.sky.ring, rays: L.sky.rays || 0, ink: new THREE.Color(L.sky.ink || '#ffb71a'), sun: new THREE.Color(L.light.sun), strength: L.light.strength, from: V(L.light.from).normalize(), hs: new THREE.Color(L.light.sky), hb: new THREE.Color(L.light.bounce), fill: L.light.fill, fog: new THREE.Color(L.fog.colour), near: L.fog.near, far: L.fog.far }; }
  applyMood(L) { this.showMood(this.cur = this.mood(L)); }
  fadeMood(id, seconds) { this.blend = { a: this.cur, b: this.mood(LOOKS[id]), t: 0, s: seconds }; setAsh(LOOKS[id]); }
  /* a floor near its end: k (0 to 1) of another sky mixed into this one. Colours: collapseSky in content/days.js */
  heat(c, k) { const L = LOOKS[this.lookId]; if (!L || this.blend) return; const a = this.mood(L); this.showMood(this.cur = k ? this.mixMood(a, { ...a, top: new THREE.Color(c.top), mid: new THREE.Color(c.middle), low: new THREE.Color(c.low), fog: new THREE.Color(c.fog), sun: new THREE.Color(c.sun) }, k) : a); }
  showMood(m) { const u = this.sky.u; u.top.value.copy(m.top); u.mid.value.copy(m.mid); u.low.value.copy(m.low); u.haze.value.copy(m.fog); u.soft.value = .13; u.cl.value = m.clouds; u.ring.value = m.ring; u.rays.value = m.rays; u.ink.value.copy(m.ink); this.sun.color.copy(m.sun); this.sun.intensity = m.strength; this.from = m.from; this.hemi.color.copy(m.hs); this.hemi.groundColor.copy(m.hb); this.hemi.intensity = m.fill; this.scene.fog.color.copy(m.fog); const R = SET.map.loadMetres * S; this.scene.fog.near = R * m.near; this.scene.fog.far = R * m.far; }
  mixMood(a, b, k) { const o = {}; for (const [n, x] of Object.entries(a)) o[n] = typeof x === 'number' ? lerp(x, b[n], k) : x.clone().lerp(b[n], k); return o; }

  /* ---------- the collapse ---------- */
  flattenStart({ x, z, seconds, fromMetres, heave, calm }) { FLAT.uCtr.value.set(x * S, 0, z * S); FLAT.uSpan.value = seconds; FLAT.uFrom.value = fromMetres * S; FLAT.uHeave.value = heave; FLAT.uCalm.value = calm ? 1 : 0; FLAT.uClock.value = 0; this.flat = { t: 0, done: new Set(), x, z, calm }; }
  /* the wave's dust and rubble; calls hit(strength) as things land close to you */
  flattenTick(dt, hit) {
    if (!this.flat) return; const F = this.flat; F.t += dt; FLAT.uClock.value = F.t; let budget = 9;
    for (const h of WM.hubs(F.x, F.z, 330)) { const key = Math.round(h.x) + '_' + Math.round(h.z); if (F.done.has(key)) continue; const at = hitAt(h.d * S) + h.seed * .28 + .28; if (F.t < at) continue; F.done.add(key); if (F.t > at + .7 || F.calm) continue; const near = 1 - clamp(h.d / 260, 0, 1); if (hit) hit(near * clamp(h.size / 14, .5, 1.6)); if (budget-- <= 0) continue; const r = h.size * S * .5; this.fx.dust(h.x * S, .2, h.z * S, { n: near > .5 ? 9 : 5, r: r * 1.1, size: 1 + r * .75, out: 3.5 + r, up: 1.7, colour: Math.random() < .5 ? '#a08fae' : '#7d6c8f', life: 1.9 }); if (near > .35) this.fx.bricks(h.x * S, .3, h.z * S, Math.round(4 + near * 8), ['#d9694f', '#e8c9a8', '#8c7f9c', '#6b5b7a'], 5 + near * 4, .22 + near * .2); }
  }
  flattenEnd() { this.flat = null; flatDone(); }
  unflatten() { this.flat = null; flatOff(); }

  /* ---------- camera ---------- */
  look({ tilt, zoom, turn, ease }) { const C = SET.camera, g = this.goal; if (tilt != null) g.pitch = tilt; if (zoom != null) g.dist = zoom; if (turn != null) g.yaw = turn; if (ease) g.ease = ease; return C; }
  drag(dx, dy) { const C = SET.camera; this.goal.yaw -= dx * .0062; this.goal.pitch = clamp(this.goal.pitch + dy * .0045, C.tiltMin, C.tiltMax); this.goal.ease = C.ease; }
  zoomBy(k) { const C = SET.camera; this.goal.dist = clamp(this.goal.dist * k, C.zoomMin, C.zoomMax); this.goal.ease = C.ease; }
  shift(dx, dz) { this.target.x += dx * S; this.target.z += dz * S; this.fx.shift(dx * S, dz * S); if (this.was) { this.was[0] += dx * S; this.was[1] += dz * S; } if (this.flat) { this.flat.x += dx; this.flat.z += dz; } FLAT.uCtr.value.x += dx * S; FLAT.uCtr.value.z += dz * S; }
  /* where on the ground a finger points, in metres */
  ground(nx, ny) { const r = this._r ||= new THREE.Raycaster(); r.setFromCamera({ x: nx, y: ny }, this.cam); const d = r.ray.direction, o = r.ray.origin; if (d.y > -.03) return null; const t = -o.y / d.y; return t > 200 ? null : { x: (o.x + d.x * t) / S, z: (o.z + d.z * t) / S }; }
  /* the ground a finger means: the front of a building when it's on one, and a spot that way when it's far off or on the sky */
  pointed(nx, ny, far = 300) {
    const p = this.ground(nx, ny), r = this._r.ray, l = Math.hypot(r.direction.x, r.direction.z) || 1, dx = r.direction.x / l, dz = r.direction.z / l, mx = this.target.x / S, mz = this.target.z / S; if (!p || Math.hypot(p.x - mx, p.z - mz) > far) return { x: mx + dx * far, z: mz + dz * far, far: true };
    const hit = this.wallHit(this._r, Math.hypot(p.x * S - r.origin.x, r.origin.y, p.z * S - r.origin.z)); if (!hit) return p; let { x, z } = hit; for (let i = 0; i < 40 && WM.wallAt(x, z); i++) { x -= dx * 2; z -= dz * 2; } return { x, z };
  }
  /* the first building along a line of sight. The see-through circle round your hero doesn't count, and neither do trees and lamps */
  wallHit(r, far) {
    r.near = 0; r.far = far; const list = []; for (const t of WM.tiles.values()) for (const c of t.chunks.values()) for (const o of c.group.children) if (o.castShadow || o.customDepthMaterial) list.push(o);
    const a = this.cam.position, b = PEEK.uP.value, ab = b.clone().sub(a), q = new THREE.Vector3(); for (const h of r.intersectObjects(list, false)) { const u = clamp(q.copy(h.point).sub(a).dot(ab) / ab.dot(ab), 0, 1); if (u < .965 && h.point.y > .3 && q.copy(ab).multiplyScalar(u).add(a).distanceTo(h.point) < PEEK.uRad.value * .85) continue; const x = h.point.x / S + r.ray.direction.x * 1.5, z = h.point.z / S + r.ray.direction.z * 1.5; if (WM.wallAt(x, z)) return { x, z }; } return null;
  }
  /* where a spot shows on screen, in pixels */
  screen(x, y, z, w, h) { const v = (this._v ||= new THREE.Vector3()).set(x * S, y, z * S).project(this.cam); return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, front: v.z < 1, in: Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && v.z < 1 }; }
  path(list, x, z) { // dotted trail along a route, in metres
    const m = this.trail; if (!list?.length) { m.count = 0; this.mark.visible = false; return; } const o = this._o ||= new THREE.Object3D(); let n = 0, ax = x, az = z, long = 0; for (const [bx, bz] of list) { long += Math.hypot(bx - ax, bz - az); ax = bx; az = bz; } ax = x; az = z; let carry = long % 5; if (carry < 1.5) carry += 5; /* counted from the far end, so the dots lie still while you run over them */ o.rotation.x = -Math.PI / 2; o.position.y = .03;
    for (const [bx, bz] of list) { const l = Math.hypot(bx - ax, bz - az); while (carry < l && n < 60) { o.position.x = (ax + (bx - ax) * carry / l) * S; o.position.z = (az + (bz - az) * carry / l) * S; o.updateMatrix(); m.setMatrixAt(n++, o.matrix); carry += 5; } carry -= l; ax = bx; az = bz; }
    m.count = n; m.instanceMatrix.needsUpdate = true; this.mark.visible = true; this.mark.position.set(ax * S, .04, az * S);
  }

  frame(dt, x, z, W, H) {
    this.t += dt; TIME.value += dt; this.sky.u.t.value += dt; const g = this.goal, k = 1 - Math.exp(-dt * g.ease);
    this.yaw += (g.yaw - this.yaw) * k; this.pitch += (g.pitch - this.pitch) * k; this.dist += (g.dist - this.dist) * k;
    if (this.blend) { const b = this.blend; b.t += dt; const q = clamp(b.t / b.s, 0, 1); this.cur = this.mixMood(b.a, b.b, smooth(q)); this.showMood(this.cur); if (q >= 1) { this.cur = b.b; this.blend = null; } }
    const tx = x * S, tz = z * S, jump = Math.hypot(tx - this.target.x, tz - this.target.z) > 60; /* follows a little behind. Worked out for the whole frame, so long and short frames make the same smooth line */ const F = SET.camera.follow, e = Math.exp(-dt * F), was = this.was && !jump ? this.was : [tx, tz], lag = dt > 0 ? (1 - e) / (F * dt) : 1; for (const [a, v, w] of [['x', tx, was[0]], ['z', tz, was[1]]]) this.target[a] = jump ? v : v - (w - this.target[a]) * e - (v - w) * lag; this.was = [tx, tz]; this.target.y = 1.35;
    this.shake = Math.max(0, this.shake - dt * 1.5); const sh = this.shake ** 2 * .9, sx = Math.sin(this.t * 47) * sh, sy = Math.sin(this.t * 59 + 1) * sh, C = this.cam, cp = Math.cos(this.pitch);
    C.position.set(this.target.x + Math.sin(this.yaw) * cp * this.dist + sx, Math.max(.7, this.target.y + Math.sin(this.pitch) * this.dist + sy), this.target.z + Math.cos(this.yaw) * cp * this.dist + sx * .5); C.lookAt(this.target.x + sy, this.target.y + sx * .5 + this.dist * .06, this.target.z); C.far = Math.max(200, this.scene.fog.far + 40);
    if (C.aspect !== W / H) C.aspect = W / H; C.fov = W < H ? 50 : 40; C.updateProjectionMatrix();
    const sn = 60 / 1024 * 4, qx = Math.round(this.target.x / sn) * sn, qz = Math.round(this.target.z / sn) * sn; this.sun.target.position.set(qx, 0, qz); this.sun.position.set(qx, 0, qz).addScaledVector(this.from, 62);
    PEEK.uP.value.set(tx, 1.1, tz); PEEK.uE.value.copy(C.position); this.reach.position.x = tx; this.reach.position.z = tz; this.mark.scale.setScalar(1 + .12 * Math.sin(this.t * 6));
    if (this.t - (this.torchAt || 0) > .3) { this.torchAt = this.t; const list = WM.maze ? WM.torches(x, z, 160).filter((q) => q[5] > SET.walk.wallsSinkMetres * .75) : [], o = this._o ||= new THREE.Object3D(); o.rotation.set(0, 0, 0); this.flames.count = Math.min(70, list.length); for (let i = 0; i < this.flames.count; i++) { o.position.set(list[i][0] * S, list[i][2], list[i][1] * S); o.updateMatrix(); this.flames.setMatrixAt(i, o.matrix); } this.flames.instanceMatrix.needsUpdate = true; this.torchLights.forEach((l, i) => { const q = list[i]; l.userData.on = q ? 1 : 0; if (q) l.position.set((q[0] + q[3] * 1.5) * S, q[2] + .7, (q[1] + q[4] * 1.5) * S); }); }
    this.torchLights.forEach((l, i) => { l.intensity = l.userData.on ? 22 * (.85 + .15 * Math.sin(this.t * 11 + i * 9)) : 0; });
    WM.frame(dt, x, z); this.fx.frame(dt, H * (window.devicePixelRatio || 1) * 1.1);
  }
}
