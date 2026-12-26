/* =====================================================================
   WHAT MAGIC GEAR LOOKS LIKE ON YOU: rain clouds, chickens, big heads.
   An effect says what it shows with `shows` in content/effects.js, a list of
     { do: 'cloud' }   { do: 'follow', model: 'chicken', n: 3 }
   and each word is one entry of SHOWS below. Guide: docs/MAGIC-GEAR.md

   Used for you on the map, in fights and in Safe Rooms, and for friends on
   the map (they only get the effect ids, never anything else).
     const o = oddities(hero, ['squeaky', 'embers'], { scene, fx, mine: true });
     o.tick(dt, { moving, streak });   every frame, after the hero is placed
     o.end();
   ===================================================================== */
import * as THREE from 'three'; import EFFECTS from '../../content/effects.js'; import { sculpt } from './models.js'; import { rand, clamp } from '../util.js'; import { sfx } from '../audio.js';
const P = Math.PI, TALL = 2.4, DOT = new THREE.CircleGeometry(.17, 10), DROP = new THREE.BoxGeometry(.025, .3, .025);
/* a word on a little sticker, kept once made */
const WORDS = new Map();
function sticker(text, soft) {
  const key = text + (soft ? 1 : 0); if (WORDS.has(key)) return WORDS.get(key); const c = document.createElement('canvas'), x = c.getContext('2d'), font = '700 44px "Protest Strike", "Barlow", sans-serif'; if (!x) return null; x.font = font; const w = Math.ceil(x.measureText(text).width) + 36; c.width = w; c.height = 72; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = '#0c080d'; x.strokeText(text, w / 2, 38); x.fillStyle = soft ? '#cbbcff' : '#fff2dc'; x.fillText(text, w / 2, 38);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const r = { map: t, wide: w / 72 }; WORDS.set(key, r); return r;
}
/* each word: (the entry in `shows`, tools) => a function run every frame: (dt, now) => {} . tools:
   hero, root (the body inside it: turn, lift and size that one), bones, add(object) into the scene, on(object) onto the hero,
   fx (particles), at() where the hero stands, word(text, soft), hum(sound), size() how big the hero is drawn */
export const SHOWS = {
  /* glowing bits coming off you */
  sparks: (o, T) => { let n = 0; return (dt) => { if ((n += dt) < .16) return; n = 0; const p = T.at(), k = T.size(); T.fx.add({ x: p.x + rand(-.5, .5) * k, y: p.y + rand(.3, 1.9) * k, z: p.z + rand(-.4, .4) * k, vy: rand(.5, 1.3), kind: 1, size: .26, life: .9, max: .9, colour: o.colour, drag: .5 }); }; },
  /* puffs of something: smoke, a smell */
  puffs: (o, T) => { let n = 0; return (dt) => { if ((n += dt) < (o.small ? .5 : .28)) return; n = 0; const p = T.at(), k = T.size(); T.fx.add({ x: p.x + rand(-.4, .4), y: p.y + rand(.8, 1.9) * k, z: p.z + rand(-.4, .4), vy: rand(.3, .8), size: o.small ? .32 : .6, grow: .4, life: 1.5, max: 1.5, alpha: .8, colour: o.colour, drag: .6 }); }; },
  /* words that float up. every = seconds · step = one each few steps · hop = a little jump with it · soft = quieter colour */
  words: (o, T) => { let n = rand(0, 2), i = 0, hop = 0; return (dt, now) => { if (hop > 0) { hop = Math.max(0, hop - dt * 4); T.lift += Math.sin(hop * P) * .35; } if (o.step && !T.moving) return; if ((n += dt) < (o.step ? .46 : o.every)) return; n = o.step ? 0 : rand(-1, 1); if (o.sound) T.hum(o.sound); if (!o.step || i++ % 2 === 0) T.word(o.say[Math.floor(Math.random() * o.say.length)], o.soft); if (o.hop) hop = 1; }; },
  notes: (o, T) => { let n = 0; return (dt) => { if ((n += dt) < .55) return; n = 0; T.word(Math.random() < .5 ? '♪' : '♫'); }; },
  /* your own weather */
  cloud: (o, T) => { const c = new THREE.Group(), m = sculpt('models/props/cloud.glb', { main: '#6a7088' }), rain = Array.from({ length: 9 }, () => { const d = new THREE.Mesh(DROP, new THREE.MeshBasicMaterial({ color: '#7ad0ff', transparent: true, opacity: .8 })); d.position.set(rand(-.6, .6), rand(-2.4, 0), rand(-.4, .4)); c.add(d); return d; }); c.add(m); T.add(c); let x = null, z = 0; return (dt, now) => { const p = T.at(); if (x == null) { x = p.x; z = p.z; } x += (p.x - x) * Math.min(1, dt * 5); z += (p.z - z) * Math.min(1, dt * 5); c.position.set(x, p.y + TALL * T.size() + .95 + Math.sin(now * 1.7) * .08, z); for (const d of rain) { d.position.y -= dt * 7; if (d.position.y < -TALL * T.size() - .8) { d.position.y = 0; d.position.x = rand(-.6, .6); } } }; },
  /* animals (or anything) that walk behind you */
  follow: (o, T) => { const l = Array.from({ length: o.n || 1 }, (_, i) => { const m = sculpt(`models/props/${o.model}.glb`); T.add(m); return { m, off: [rand(-.7, .7), rand(-.2, .5)], hop: rand(0, 6) }; }), trail = []; let cluck = 0; return (dt, now) => {
    const p = T.at(), h = trail[0]; if (!h || Math.hypot(h[0] - p.x, h[1] - p.z) > .22) { if (h && Math.hypot(h[0] - p.x, h[1] - p.z) > 9) trail.length = 0; trail.unshift([p.x, p.z]); if (trail.length > 60) trail.pop(); }
    l.forEach((f, i) => { const t = trail[Math.min(trail.length - 1, 6 + i * 5)], a = T.hero.rotation.y + P + (i - (l.length - 1) / 2) * .8, still = trail.length < 7 + i * 5, x = still ? p.x + Math.sin(a) * (1.3 + i * .25) : t[0] + f.off[0], z = still ? p.z + Math.cos(a) * (1.3 + i * .25) : t[1] + f.off[1], m = f.m; if (f.x == null) { f.x = x; f.z = z; } const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz); if (d > 12) { f.x = x; f.z = z; } else if (d > .12) { const v = Math.min(d, dt * Math.max(3, d * 3)); f.x += dx / d * v; f.z += dz / d * v; f.hop += dt * 13; m.rotation.y = Math.atan2(dx, dz); } m.position.set(f.x, p.y + (d > .12 ? Math.abs(Math.sin(f.hop)) * .16 : 0), f.z); m.rotation.x = d > .12 ? 0 : Math.max(0, Math.sin(now * 2 + f.off[0] * 9) - .7) * 1.4; });
    if (o.sound && (cluck += dt) > 5) { cluck = rand(-4, 1); T.hum(o.sound); } }; },
  head: (o, T) => { let k = 1; return (dt, now) => { const b = T.bones.head; if (!b) return; k += (o.size - k) * Math.min(1, dt * 5); b.scale.setScalar(k * (1 + Math.sin(now * 3) * .025)); }; },
  backwards: (o, T) => () => { T.turn += P; },
  lift: (o, T) => (dt, now) => { T.lift += o.up + Math.sin(now * 2) * .12; T.lean += Math.sin(now * 1.3) * .08; },
  size: (o, T) => { let k = 1; return (dt) => { k += (o.k - k) * Math.min(1, dt * 4); T.scale *= k; }; },
  /* bigger with every win in a row */
  grow: (o, T) => { let k = 1; return (dt) => { k += (1 + (T.streak || 0) * o.each - k) * Math.min(1, dt * 3); T.scale *= k; }; },
  coins: (o, T) => { let n = 0; return (dt) => { if (!T.moving || (n += dt) < .7) return; n = 0; const p = T.at(); T.fx.add({ x: p.x, y: p.y + 1, z: p.z, vx: rand(-1, 1), vy: 2.4, vz: rand(-1, 1), g: 9, kind: 1, size: .34, life: .9, max: .9, colour: '#ffb71a' }); }; },
  stomp: (o, T) => { let n = 0; return (dt) => { if (!T.moving) { n = .3; return; } if ((n += dt) < .5) return; n = 0; const p = T.at(); T.fx.dust(p.x, p.y + .1, p.z, { n: 5, r: .5, size: .9, out: 3.2, up: .5, life: .7 }); T.hum('stomp'); }; },
  prints: (o, T) => { const l = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(DOT, new THREE.MeshBasicMaterial({ color: '#e8ff5a', transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -P / 2; T.add(m); return m; }); let n = 0, i = 0; return (dt) => { for (const m of l) m.material.opacity = Math.max(0, m.material.opacity - dt * .28); if (!T.moving || (n += dt) < .26) return; n = 0; const p = T.at(), m = l[i++ % l.length], a = T.hero.rotation.y + P / 2, s = i % 2 ? .22 : -.22; m.position.set(p.x + Math.sin(a) * s, p.y + .07, p.z + Math.cos(a) * s); m.material.opacity = .9; }; },
  orbit: (o, T) => { const l = Array.from({ length: o.n }, () => { const m = sculpt(`models/props/${o.model}.glb`); T.add(m); return m; }); return (dt, now) => { const p = T.at(), k = T.size(); l.forEach((m, i) => { const a = now * 1.6 + i / l.length * P * 2; m.position.set(p.x + Math.sin(a) * 1.15 * k, p.y + 1.2 * k + Math.sin(now * 2 + i * 2) * .25, p.z + Math.cos(a) * 1.15 * k); m.rotation.set(now * 2 + i, a, .6); }); }; },
  confetti: (o, T) => { let n = 0; const C = ['#ff2d8a', '#ffb71a', '#23e5e8', '#b8f01e', '#a04bff']; return (dt) => { if ((n += dt) < 1.6) return; n = rand(0, .5); const p = T.at(); T.fx.sparks(p.x, p.y + 2.2 * T.size(), p.z, C, 9, 2.6, .3); }; },
};
/* place: 'map' | 'room' | 'fight'. In a fight you face your enemy whatever your shoes think, and the arena moves the hero itself */
export function oddities(hero, ids, { scene, fx, mine = false, place = 'map' }) {
  const made = [], jobs = [], T = { hero, scene, fx, mine, bones: {}, moving: false, streak: 0, turn: 0, lift: 0, scale: 1, lean: 0, add: (o) => { scene.add(o); made.push(o); return o; }, at: () => hero.position, size: () => T.big || 1, hum: (s) => mine && sfx(s, .5) }; let root = null, now = rand(0, 9), base = null, dead = false; const said = [];
  T.word = (text, soft) => { if (said.length > 5) return; const w = sticker(text, soft); if (!w) return; const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: w.map, transparent: true, depthWrite: false })), h = .52; m.scale.set(h * w.wide, h, 1); const p = T.at(); m.position.set(p.x + rand(-.7, .7), p.y + TALL * T.size() * .95 + T.lift, p.z); scene.add(m); said.push({ m, life: 1.25, vx: rand(-.25, .25) }); };
  const start = () => { if (dead) return; root = hero.userData.gl?.root; if (!root) return; T.bones = hero.userData.bones || {}; base ||= { y: root.position.y, r: root.rotation.y, z: root.rotation.z, s: root.scale.x }; for (const id of ids) for (const o of EFFECTS[id]?.shows || []) if (SHOWS[o.do] && !(place === 'fight' && o.do === 'backwards')) jobs.push(SHOWS[o.do](o, T)); };
  Promise.resolve(hero.userData.ready).then(start);
  return {
    ids: ids.join(),
    tick(dt, { moving = false, streak = 0 } = {}) {
      dt = Math.min(dt, .1); now += dt; for (let i = said.length; i--;) { const s = said[i]; s.life -= dt; s.m.position.y += dt * .9; s.m.position.x += s.vx * dt; s.m.material.opacity = clamp(s.life * 2.5, 0, 1); if (s.life <= 0) { scene.remove(s.m); s.m.material.dispose(); said.splice(i, 1); } }
      if (!root) return; Object.assign(T, { moving, streak, turn: 0, lift: 0, scale: 1, lean: 0 }); for (const j of jobs) j(dt, now); T.big = T.scale; root.position.y = base.y + T.lift; root.rotation.y = base.r + T.turn; root.rotation.z = base.z + T.lean; root.scale.setScalar(base.s * T.scale);
    },
    end() { dead = true; for (const o of [...made, ...said.map((s) => s.m)]) scene.remove(o); if (root) { root.position.y = base.y; root.rotation.y = base.r; root.rotation.z = base.z; root.scale.setScalar(base.s); T.bones.head?.scale.setScalar(1); } },
  };
}
/* a hero that keeps up with what it wears: call show() with the ids whenever they may have changed, tick() every frame */
export class Odd {
  constructor(opts) { this.opts = opts; this.o = null; this.hero = null; }
  show(hero, ids) { const key = ids.join(); if (this.hero === hero && (this.o?.ids || '') === key) return; this.o?.end(); this.hero = hero; this.o = hero && ids.length ? oddities(hero, ids, this.opts) : null; }
  tick(dt, how) { this.o?.tick(dt, how); }
  end() { this.o?.end(); this.o = null; this.hero = null; }
}
