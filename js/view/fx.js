/* Particles: dust puffs, sparks and flying bricks. One draw call each. */
import * as THREE from 'three';
import { rand } from '../util.js';
export class Fx {
  constructor(scene, max = 520, bricks = 260) {
    this.n = max; this.i = 0; this.p = Array.from({ length: max }, () => ({ life: 0 })); const g = this.g = new THREE.BufferGeometry(); this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.siz = new Float32Array(max * 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('c', new THREE.BufferAttribute(this.col, 4)); g.setAttribute('s', new THREE.BufferAttribute(this.siz, 2));
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec4 c; attribute vec2 s; varying vec4 vc; varying float k; uniform float h; void main() { vc = c; k = s.y; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = min(420., s.x * h / -q.z); }',
      fragmentShader: `varying vec4 vc; varying float k; void main() { vec2 p = gl_PointCoord - .5; float r = length(p), a; vec3 c = vc.rgb;
 if (k < .5) { a = smoothstep(.5, .43, r + .05 * sin(atan(p.x, p.y) * 5. + vc.r * 20.)); c *= p.y > .12 + p.x * .4 ? .72 : p.y < -.16 ? 1.14 : 1.; }           // a cartoon puff, shaded underneath
 else if (k < 1.5) { float d = abs(p.x) * abs(p.y) * 26. + r; a = smoothstep(.5, .4, d); c = mix(c, vec3(1.), smoothstep(.2, .0, r)); }   // a four-point spark
 else a = smoothstep(.5, .1, r) * .8; if (a * vc.a < .01) discard; gl_FragColor = vec4(c, a * vc.a);
 #include <colorspace_fragment>
}` });
    this.pts = new THREE.Points(g, this.m); this.pts.frustumCulled = false; this.pts.renderOrder = 20; scene.add(this.pts);
    this.bn = bricks; this.bi = 0; this.b = Array.from({ length: bricks }, () => ({ life: 0 })); this.bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .7, .8), new THREE.MeshLambertMaterial({ color: '#fff' }), bricks); this.bm.frustumCulled = false; this.bm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.bm.setColorAt(0, new THREE.Color('#fff')); scene.add(this.bm); this.o = new THREE.Object3D(); this.c = new THREE.Color();
  }
  add(o) { const p = this.p[this.i = (this.i + 1) % this.n]; Object.assign(p, { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, drag: 1.5, size: 1, grow: 0, life: 1, max: o.life || 1, alpha: 1, kind: 0, r: 1, gr: 1, b: 1 }, o); if (o.colour) { this.c.set(o.colour); p.r = this.c.r; p.gr = this.c.g; p.b = this.c.b; } }
  dust(x, y, z, { n = 6, r = 1, colour = '#9a8a9c', size = 1.4, up = 1.2, out = 2.4, life = 1.6 } = {}) { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), k = rand(.5, 1); this.add({ x: x + Math.cos(a) * r * k, y: y + rand(0, .3), z: z + Math.sin(a) * r * k, vx: Math.cos(a) * out * k, vz: Math.sin(a) * out * k, vy: up * rand(.3, 1), size: size * rand(.6, 1.2), grow: size * .8, life: life * rand(.7, 1.2), max: life, colour, alpha: .9, drag: 1.7 }); } }
  sparks(x, y, z, colours, n = 14, v = 5, size = .5) { colours = [].concat(colours); for (let i = 0; i < n; i++) { const a = rand(0, 6.28), e = rand(-.2, 1.3), s = v * rand(.4, 1); this.add({ x, y, z, vx: Math.cos(a) * Math.cos(e) * s, vy: Math.sin(e) * s + 1, vz: Math.sin(a) * Math.cos(e) * s, g: 6, kind: 1, size: size * rand(.6, 1.4), life: rand(.4, .95), max: .9, colour: colours[i % colours.length], drag: 1.2 }); } }
  bricks(x, y, z, n, colours, v = 6, size = .3) { for (let i = 0; i < n; i++) { const a = rand(0, 6.28), s = v * rand(.3, 1), b = this.b[this.bi = (this.bi + 1) % this.bn]; Object.assign(b, { x, y: y + .1, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rand(3, 7.5), rx: rand(0, 6), rz: rand(0, 6), wx: rand(-9, 9), wz: rand(-9, 9), s: size * rand(.5, 1.3), life: rand(1.4, 2.6) }); this.bm.setColorAt(this.bi, this.c.set(colours[i % colours.length])); } if (this.bm.instanceColor) this.bm.instanceColor.needsUpdate = true; }
  shift(dx, dz) { for (const l of [this.p, this.b]) for (const p of l) { p.x += dx; p.z += dz; } }
  frame(dt, height) {
    this.m.uniforms.h.value = height; let k = 0, live = false;
    for (const p of this.p) { const i = k++; if (p.life <= 0) { this.siz[i * 2] = 0; this.col[i * 4 + 3] = 0; continue; } live = true; p.life -= dt; const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt; p.size += p.grow * dt; this.pos[i * 3] = p.x; this.pos[i * 3 + 1] = p.y; this.pos[i * 3 + 2] = p.z; const q = Math.max(0, p.life / p.max); this.col.set([p.r, p.gr, p.b, p.alpha * Math.min(1, q * 2.2)], i * 4); this.siz[i * 2] = p.size * (p.kind === 1 ? Math.min(1, q * 2) : 1); this.siz[i * 2 + 1] = p.kind; }
    this.pts.visible = live; if (live || this.was) for (const a of ['position', 'c', 's']) this.g.attributes[a].needsUpdate = true; this.was = live;
    let any = false; this.b.forEach((b, i) => { if (b.life > 0) { any = true; b.life -= dt; b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .1) { b.y = .1; b.vy *= -.35; b.vx *= .6; b.vz *= .6; b.wx *= .5; b.wz *= .5; } b.rx += b.wx * dt; b.rz += b.wz * dt; } this.o.position.set(b.x || 0, b.y || -50, b.z || 0); this.o.rotation.set(b.rx || 0, 0, b.rz || 0); this.o.scale.setScalar(b.life > 0 ? b.s * Math.min(1, b.life * 3) : 0); this.o.updateMatrix(); this.bm.setMatrixAt(i, this.o.matrix); }); this.bm.visible = any; if (any) this.bm.instanceMatrix.needsUpdate = true;
  }
}
