/* Places where people still live: a gate, a ring of lamps, and nothing that bites inside them.
     { use: 'settlements', everyMetres: 900, radius: 42, guard: 'village_guard', names: ['Little Regret', ...] }
   The gate leads to a Safe Room meant for settlements (`settlement: true` in content/safe-rooms.js).
   The guard stands by the gate. He's far too strong on purpose; leave `guard` out for none.
   A settlement always has the same name and the same spot, for everybody. */
import * as THREE from 'three'; import MONSTERS from '../../content/monsters.js'; import { FL, waitBy } from '../floor.js'; import { ME } from '../walk.js'; import { WM, S as U } from '../map/worldmap.js'; import { around } from '../map/places.js'; import { sculpt } from '../view/models.js'; import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import { ink } from '../../content/theme.js'; import { dist, hash32 } from '../util.js';
const LAMPS = 12;
export const nameOf = (o, key) => o.names[hash32(key) % o.names.length];
/* what's drawn around the gate: lamps, and a pool of light on the ground */
const dress = (r, at, turn) => (group) => {
  const pool = new THREE.Mesh(new THREE.CircleGeometry(r * U, 56), new THREE.MeshBasicMaterial({ color: ink('amber'), transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending })); pool.rotation.x = -Math.PI / 2; pool.position.y = .05; group.add(pool);
  const edge = new THREE.Mesh(new THREE.RingGeometry(r * U - .14, r * U, 72), new THREE.MeshBasicMaterial({ color: ink('amber'), transparent: true, opacity: .55, depthWrite: false })); edge.rotation.x = -Math.PI / 2; edge.position.y = .06; group.add(edge);
  for (let i = 0; i < LAMPS; i++) { const a = (i + .5) / LAMPS * Math.PI * 2; if (!WM.free(at.x + Math.sin(a + turn) * r, at.z + Math.cos(a + turn) * r)) continue; const l = sculpt('models/props/settlement_lamp.glb', { accent: ink(['pink', 'acid', 'cyan'][i % 3]), bulb: '#ffe7a0' }); l.position.set(Math.sin(a) * r * U, 0, Math.cos(a) * r * U); l.rotation.y = a + Math.PI / 2; group.add(l); }
};
export default {
  start(g, o) { o.told = {}; FL.quiet = []; },
  places(g, o, put) {
    const r = o.radius || 42, { list } = around('settlement', o.everyMetres, ME.lat, ME.lon, 640, 0); FL.quiet = [];
    for (const p of list) { const at = WM.at(p.lat, p.lon), name = nameOf(o, p.key); FL.quiet.push({ x: at.x, z: at.z, r, name }); put({ ...p, kind: 'settlement', name, colour: ink('amber'), r, dress: dress(r, at, p.turn) }); }
  },
  tick(g, o) {
    for (const q of FL.quiet) for (const m of FL.monsters.filter((m) => !m.boss && !m.practice && dist(m.x, m.z, q.x, q.z) < q.r + 6)) { g.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); }
    for (const p of FL.places.filter((p) => p.kind === 'settlement')) { if (p.d < p.r && !o.told[p.key]) { o.told[p.key] = true; emit('settlement.entered', { name: p.name, fresh: !S.settlements?.includes(p.key) }); S.settlements = [...new Set([...(S.settlements || []), p.key])].slice(-60); } }
    if (!o.guard) return; const here = new Set(); for (const p of FL.places.filter((p) => p.kind === 'settlement' && p.d < 420)) { const id = 'guard:' + p.key; if (Date.now() - (S.lairs?.[id] || 0) < 200 * 36e5) continue; here.add(id); let m = FL.monsters.find((q) => q.id === id); if (!m) { const b = waitBy(p, o.guard); if (!b) continue; FL.monsters.push(m = { id, type: o.guard, level: MONSTERS[o.guard].level, boss: true, lair: id, stands: true, ox: b.ox, oz: b.oz, k: b.k, x: 0, z: 0, born: g.time }); } m.x = p.x + m.ox; m.z = p.z + m.oz; }
    for (const m of FL.monsters.filter((q) => q.stands && !here.has(q.id))) { g.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); }
  },
  event(g, o, name, f) { if (name === 'boss.beaten' && f.lair?.startsWith('guard:')) { (S.lairs ||= {})[f.lair] = Date.now(); save(); } },
  end() { FL.quiet = []; },
};
