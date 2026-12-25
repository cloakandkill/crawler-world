/* While you sneak: how far each monster nearby can see, as a fan of light on the ground. Red = it's after you.
   At most a handful, one flat shape each. What they show comes from js/aggro.js. */
import * as THREE from 'three'; import { S as U } from '../map/worldmap.js'; import { ink } from '../../content/theme.js'; import { FL } from '../floor.js'; import { ME } from '../walk.js'; import { AG, noticeable } from '../aggro.js'; import { temperOf } from '../flee.js'; import { clamp, dist } from '../util.js';
const MOST = 7, NEAR = 95, shapes = new Map();
/* a fan of `angle` degrees, one metre long, pointing where a model faces */
function fan(angle) { if (!shapes.has(angle)) { const g = new THREE.CircleGeometry(1, 28, Math.PI / 2 - angle * Math.PI / 360, angle * Math.PI / 180); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); shapes.set(angle, g); } return shapes.get(angle); }
export class Sense {
  constructor(scene) { this.pool = Array.from({ length: MOST }, () => { const m = new THREE.Mesh(fan(120), new THREE.MeshBasicMaterial({ color: ink('amber'), transparent: true, opacity: 0, depthWrite: false, fog: false })); m.visible = false; m.renderOrder = -2; scene.add(m); return m; }); this.k = 0; }
  frame(dt, on) {
    this.k = clamp(this.k + (on ? dt : -dt) * 4, 0, 1); let n = 0;
    if (this.k > 0) { const me = noticeable(); for (const m of FL.monsters) { if (n >= MOST) break; if (m.practice || !m.ag || dist(m.x, m.z, ME.x, ME.z) > NEAR) continue; const T = temperOf(m.type), o = this.pool[n++], hot = m.ag.s === 'chase' || m.ag.s === 'alert' || m.ag.s === 'warn', far = Math.max(T.sight * me.seen, T.feels || 0) * U; o.visible = true; o.geometry = fan(T.angle); o.position.set(m.x * U, .05 + n * .002, m.z * U); o.rotation.y = m.face || 0; o.scale.set(far, 1, far); o.material.color.set(ink(hot ? 'red' : m.ag.seen > .3 ? 'amber' : 'bone')); o.material.opacity = this.k * (hot ? .3 : .13 + .15 * m.ag.seen); } }
    for (; n < MOST; n++) this.pool[n].visible = false;
  }
}
