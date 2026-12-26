/* =====================================================================
   WHAT A PET LOOKS LIKE, and how it follows you. Kinds, colours and sizes:
   content/pets.js · models: tools/models/pets.py
     petModel(pet)     the 3D model, painted, with its collar on
     petPic(pet)       a picture for menus (also for a kind: petPic({ kind }))
     new Follower()    keeps it a few steps behind you, on the map or in a room
   ===================================================================== */
import { sculpt, playAnim } from './models.js'; import { snap } from './snap.js'; import { KINDS, THINGS, sizeOf } from '../systems/pets.js'; import { clamp } from '../util.js';
export const file = (kind) => `models/pets/${KINDS[kind].model}.glb`;
export const paint = (p) => ({ ...KINDS[p.kind].colours, extra: THINGS[p.collar]?.colour || THINGS.string.colour });
export const petModel = (p) => sculpt(file(p.kind), paint(p));
export const petPic = (p) => snap(`pet:${p.kind}:${p.collar || 'string'}`, () => petModel(p), { yaw: .5 });
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
export class Follower {
  /* add(object), remove(object): where it's drawn. near: how far behind it stays. grow: its size there */
  constructor({ add, remove, near = 1.7, grow = 1 }) { Object.assign(this, { add, remove, near, grow, o: null, key: '', t: 0 }); }
  drop() { if (this.o) this.remove(this.o); this.o = null; this.key = ''; }
  shift(dx, dz) { if (this.o) { this.o.position.x += dx; this.o.position.z += dz; } }
  /* once a frame: which pet (null: none), and where you are */
  frame(dt, p, x, z, dir) {
    if (!p) return this.o && this.drop(); const key = `${p.id}:${p.kind}:${p.collar}`; if (key !== this.key) { const at = this.o && [this.o.position.x, this.o.position.z, this.o.rotation.y]; this.drop(); this.o = petModel(p); this.key = key; this.add(this.o); const [a, b, r] = at || [x - Math.sin(dir + .7) * this.near, z - Math.cos(dir + .7) * this.near, dir]; this.o.position.set(a, 0, b); this.o.rotation.y = r; }
    const o = this.o, k = sizeOf(p) * this.grow, near = this.near * (p.tame ? 1 : 1.7); this.t += dt; if (Math.abs(o.scale.x - k) > .001) o.scale.setScalar(k);
    let dx = x - o.position.x, dz = z - o.position.z, d = Math.hypot(dx, dz); if (d > near * 9) { o.position.set(x - Math.sin(dir + .7) * near, 0, z - Math.cos(dir + .7) * near); d = near; dx = dz = 0; }
    const far = d - near, going = far > (this.going ? .04 : near * .35); this.going = going; let v = 0; if (going) { v = Math.min(far * 5 + .6, 40); const step = Math.min(far, v * dt) / d; o.position.x += dx * step; o.position.z += dz * step; }
    /* on its way it looks where it's going. Waiting, it looks around, and now and then at you */
    const look = going ? Math.atan2(dx, dz) : Math.sin(this.t * .31) > .55 ? Math.atan2(dx, dz) : null; if (look != null) o.rotation.y = turn(o.rotation.y, look, Math.min(1, dt * (going ? 10 : 3))); playAnim(o, going ? 'Walk' : 'Idle', { timeScale: going ? clamp(v / 2.6, .9, 2.4) : 1 });
  }
  /* a little hop of joy */
  happy() { if (this.o) playAnim(this.o, 'Happy', { once: true }); }
}
