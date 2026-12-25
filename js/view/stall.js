/* =====================================================================
   FOOD YOU CAN SEE IN A SAFE ROOM: today's dishes standing on the counter,
   the way a dish hops over when you buy it, and the furniture made here
   instead of in a model file: a snack trolley, a vending machine and the
   Backstage curtain (docs/PARTY-TELEPORT.md). They go in `things` in content/safe-rooms.js like any other.
   Where the dishes stand: `counter` in content/food.js · docs/ADD-FOOD.md
   ===================================================================== */
import * as THREE from 'three';
import { foodPic } from './food-art.js';
import { ink } from '../../content/theme.js';

const SIZE = .7;                       // how big a dish on the counter is (a hero is about one wide)
const TEX = new Map();                 // a dish's picture as a texture, made once
function texture(id) {
  if (TEX.has(id)) return TEX.get(id);
  const c = document.createElement('canvas'); c.width = c.height = 192; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; TEX.set(id, t);
  const im = new Image(); im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 192, 192); t.needsUpdate = true; }; im.src = foodPic(id); return t;
}
const cutOut = (id) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture(id), transparent: true, alphaTest: .25, fog: false })); s.center.set(.5, .09); s.scale.setScalar(SIZE); return s; };

/* ---------- furniture made here ----------
   each gives back a THREE.Group, facing you, standing on 0. foot = half width and half depth, for walking round it */
function block(g, w, h, d, x, y, z, colour, line = .035) {
  const geo = new THREE.BoxGeometry(w, h, d), m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: colour })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (line) { const o = new THREE.Mesh(new THREE.BoxGeometry(w + line * 2, h + line * 2, d + line * 2), new THREE.MeshBasicMaterial({ color: ink('black'), side: THREE.BackSide })); o.position.copy(m.position); g.add(o); } g.add(m); return m;
}
export const BUILT = {
  trolley: { foot: [.75, .36], make({ main = '#fff2d2', accent = '#ff2b84' }) {
    const g = new THREE.Group(); block(g, 1.44, .12, .66, 0, .92, 0, main); block(g, 1.3, .1, .56, 0, .32, 0, main); for (const x of [-.62, .62]) for (const z of [-.25, .25]) block(g, .07, .88, .07, x, .46, z, '#c9d6e8', .025);
    for (let i = 0; i < 6; i++) block(g, .24, .26, .04, -.6 + i * .24, .76, .34, i % 2 ? main : accent, i % 2 ? 0 : .02); return g; } },
  vending: { foot: [.75, .5], make({ main = '#ff2b84', accent = '#23e5e8', shows = [] }) {
    const g = new THREE.Group(); block(g, 1.4, 2.7, .84, 0, 1.4, 0, main, .045); const c = document.createElement('canvas'); c.width = 256; c.height = 494; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    x.fillStyle = main; x.fillRect(0, 0, 256, 494); x.fillStyle = '#0c080d'; x.fillRect(14, 14, 170, 360); x.fillStyle = accent; x.globalAlpha = .28; x.fillRect(20, 20, 158, 348); x.globalAlpha = 1; for (let r = 0; r < 4; r++) { x.fillStyle = '#0c080d'; x.fillRect(20, 102 + r * 88, 158, 7); }
    x.fillStyle = '#0c080d'; x.fillRect(196, 40, 48, 70); x.fillStyle = accent; x.fillRect(201, 46, 38, 22); x.fillStyle = '#fff2d2'; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) x.fillRect(202 + k * 13, 76 + r * 11, 9, 7); x.fillStyle = '#0c080d'; x.fillRect(208, 130, 24, 8); x.fillRect(20, 398, 158, 62); x.fillStyle = '#fff2d2'; x.fillRect(26, 404, 146, 10);
    shows.slice(0, 8).forEach((id, i) => { const im = new Image(); im.onload = () => { x.drawImage(im, 26 + (i % 2) * 74, 32 + Math.floor(i / 2) * 88, 72, 72); t.needsUpdate = true; }; im.src = foodPic(id); });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 2.62), new THREE.MeshBasicMaterial({ map: t })); f.position.set(0, 1.4, .43); g.add(f); return g; } },
  /* a doorway with a heavy curtain, bulbs and a sign: the way to your party */
  backstage: { foot: [.95, .28], make({ main = '#c8202e', accent = '#ffb71a' }) {
    const g = new THREE.Group(), dark = '#2f1f3a'; for (const x of [-.86, .86]) block(g, .2, 2.7, .34, x, 1.35, 0, dark); block(g, 2.1, .62, .4, 0, 2.86, 0, dark, .045);
    const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: t }); }, face = (w, h, x, y, z, m) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); f.position.set(x, y, z); g.add(f); return f; };
    /* the curtain: folds, a gold hem, and a slit of light in the middle */
    face(1.56, 2.6, 0, 1.3, .06, paint(200, 332, (x) => { x.fillStyle = main; x.fillRect(0, 0, 200, 332); for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(12,8,13,.42)'; x.fillRect(i * 20 + 12, 0, 7, 332); x.fillStyle = 'rgba(255,242,210,.2)'; x.fillRect(i * 20 + 3, 0, 4, 332); } x.fillStyle = '#fff2d2'; x.beginPath(); x.moveTo(100, 90); x.lineTo(112, 332); x.lineTo(88, 332); x.fill(); x.fillStyle = accent; x.fillRect(0, 300, 86, 14); x.fillRect(114, 300, 86, 14); }));
    face(2.02, .54, 0, 2.86, .22, paint(404, 108, (x) => { x.fillStyle = '#0c080d'; x.fillRect(0, 0, 404, 108); x.fillStyle = main; x.fillRect(8, 8, 388, 92); x.fillStyle = '#ffe7a0'; for (let i = 0; i < 14; i++) for (const y of [15, 93]) { x.beginPath(); x.arc(20 + i * 28, y, 5, 0, 7); x.fill(); } x.fillStyle = '#fff2d2'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 56px "Protest Strike", Impact, sans-serif'; x.fillText('BACKSTAGE', 202, 56, 350); }));
    return g; } },
};
export function buildThing(t, extra = {}) { const g = BUILT[t.use].make({ ...t, ...extra }); g.position.set(t.at[0], 0, t.at[1]); g.rotation.y = (t.turn || 0) * Math.PI / 2; g.scale.setScalar(t.size || 1); g.userData.built = true; return g; }

/* ---------- the dishes on the counter ---------- */
export class Counter {
  /* spots: [x, height, z] each · ids: what stands there, today's special first */
  constructor(view, { spots = [], ids = [] } = {}) {
    this.view = view; this.all = []; this.fly = []; this.t = 0;
    spots.slice(0, ids.length).forEach((p, i) => { const s = cutOut(ids[i]); s.position.set(...p); s.userData.y = p[1]; view.group.add(s); this.all.push(s); }); this.spot = spots[0] || null;
  }
  /* you bought one: it hops from the keeper to the counter, then up to you (the camera is your eyes). here = you eat it on the spot */
  serve(id, here) {
    const v = this.view, k = v.keeper?.position; if (!k) return; const s = cutOut(id), a = [k.x, 1.2, k.z + .3], b = [k.x, 1.45, k.z + 1.6], c = [k.x, here ? 2 : .4, k.z + 3];
    s.position.set(...a); v.group.add(s); this.fly.push({ s, a, b, c, here, t: 0, bites: 0 });
  }
  frame(dt) {
    this.t += dt; const special = this.all[0]; if (special) { special.position.y = special.userData.y + Math.abs(Math.sin(this.t * 2.2)) * .1; special.scale.setScalar(SIZE * 1.18); }
    for (const f of [...this.fly]) {
      f.t += dt; const { s, a, b, c } = f, hop = (p, q, k, up) => s.position.set(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k + Math.sin(k * Math.PI) * up, p[2] + (q[2] - p[2]) * k);
      if (f.t < .38) { hop(a, b, f.t / .38, .7); s.material.rotation = f.t * 6.28 / .38; } else if (f.t < .62) { s.material.rotation = 0; hop(b, b, 0, 0); s.scale.set(SIZE * 1.25, SIZE * (1.25 - .3 * Math.sin((f.t - .38) / .24 * Math.PI)), 1); if (!f.landed) { f.landed = true; this.view.fx.sparks(b[0], b[1] + .4, b[2], [ink('amber'), ink('bone')], 12, 3.2, .4); } }
      else if (f.t < .92) hop(b, c, (f.t - .62) / .3, .5);
      else if (f.here && f.t < 1.75) { const n = Math.floor((f.t - .92) / .27) + 1; hop(c, c, 0, 0); if (n > f.bites && n < 4) { f.bites = n; s.scale.setScalar(SIZE * [1.4, 1.05, .7, .35][n]); this.view.fx.sparks(c[0], c[1] + .3, c[2] + .3, [ink('green'), ink('bone')], 7, 2.2, .34); } }
      else { this.drop(s); this.fly.splice(this.fly.indexOf(f), 1); }
    }
  }
  drop(s) { this.view.group.remove(s); s.material.dispose(); }
  close() { for (const s of [...this.all, ...this.fly.map((f) => f.s)]) this.drop(s); this.all = []; this.fly = []; }
}
