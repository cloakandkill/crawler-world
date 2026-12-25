/* The changing room: the stage behind the Customize screen. Drag turns the hero, two fingers or the wheel come closer. */
import * as THREE from 'three'; import { makeHero, setLook, mood, dropHero, playAnim, wear } from './hero.js'; import { ink } from '../../content/theme.js'; import { clamp, lerp } from '../util.js';
/* where the camera looks: height, how much of the hero fits, which way they turn */
const SPOTS = { body: [1.31, 2.95, .35], face: [2.3, .74, .3], head: [2.34, 1.0, .45], chest: [1.78, 1.35, .35], legs: [.72, 1.75, .45], feet: [.2, .85, .7], hands: [1.25, 1.35, .3], waist: [1.25, 1.1, .35], back: [1.55, 2.1, 2.75] };
export class Dresser {
  constructor() {
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#160d1c'); this.cam = new THREE.PerspectiveCamera(24, 1, .1, 40); this.yaw = .35; this.wantYaw = .35; this.at = { y: 1.31, size: 2.95 }; this.want = { ...this.at }; this.close = 1; this.top = 0; this.bottom = .5; this.t = 0;
    this.scene.add(new THREE.HemisphereLight('#cdb8ff', '#6a3050', 1.7)); const s = this.sun = new THREE.DirectionalLight('#ffeccc', 3); s.position.set(-5, 10, 6); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); Object.assign(s.shadow.camera, { left: -2, right: 2, top: 3, bottom: -1, near: 1, far: 20 }); s.shadow.bias = -.001; s.shadow.normalBias = .03; this.scene.add(s);
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); if (x) { x.fillStyle = '#160d1c'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); x.fillStyle = '#2c1838'; for (let i = 0; i < 14; i++) { x.rotate(Math.PI / 7); x.beginPath(); x.moveTo(0, 0); x.lineTo(380, -44); x.lineTo(380, 44); x.fill(); } x.fillStyle = 'rgba(255,43,132,.16)'; for (let r = 1; r < 24; r++) for (let i = 0; i < r * 6; i++) { const a = i / (r * 6) * 6.283; x.beginPath(); x.arc(Math.cos(a) * r * 11, Math.sin(a) * r * 11, Math.max(0, 3.6 - r * .15), 0, 7); x.fill(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.wall = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), new THREE.MeshBasicMaterial({ map: t, depthWrite: false, fog: false })); this.scene.add(this.wall);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(.78, .84, .1, 48), new THREE.MeshLambertMaterial({ color: '#2f1f3a' })); plate.position.y = -.052; plate.receiveShadow = true; this.scene.add(plate); const rim = new THREE.Mesh(new THREE.TorusGeometry(.8, .022, 8, 60), new THREE.MeshBasicMaterial({ color: ink('pink') })); rim.rotation.x = Math.PI / 2; this.scene.add(rim);
  }
  async open(look, worn = {}) { this.shut(); this.scene.userData.asleep = false; this.hero = makeHero(look, worn, { detail: 'near' }); this.scene.add(this.hero); this.yaw = this.wantYaw = .35; this.spot('body', true); await this.hero.userData.ready; playAnim(this.hero, 'Pose'); }
  shut() { if (this.hero) { this.scene.remove(this.hero); dropHero(this.hero); this.hero = null; } this.scene.userData.asleep = true; }
  look(L) { return setLook(this.hero, L); }
  gear(worn) { wear(this.hero, worn); }
  act(name) { if (this.hero) { playAnim(this.hero, name, { once: true, then: 'Pose' }); if (name === 'Win') mood(this.hero, 'win', 1.4); } }
  spot(name, now) { if (name === this.on && !now) return; this.on = name; const [y, size, yaw] = SPOTS[name] || SPOTS.body; this.want = { y, size }; this.close = 1; this.wantYaw = yaw + Math.round((this.yaw - yaw) / (Math.PI * 2)) * Math.PI * 2; if (now) { this.at = { ...this.want }; this.yaw = this.wantYaw; } }
  /* the free part of the screen, as shares from the top */
  room(top, bottom) { this.top = top; this.bottom = bottom; }
  drag(dx) { this.wantYaw += dx * .011; this.yaw = this.wantYaw; } pinch(k) { this.close = clamp(this.close * k, .55, 1.7); }
  frame(dt, W, H) {
    this.t += dt; const k = 1 - Math.exp(-dt * 9); this.yaw = lerp(this.yaw, this.wantYaw, k); this.at.y = lerp(this.at.y, this.want.y, k); this.at.size = lerp(this.at.size, this.want.size, k); if (this.hero) this.hero.rotation.y = this.yaw;
    const u = this.hero?.userData.shape, tall = u ? u.scale : 1, C = this.cam, share = Math.max(.15, this.bottom - this.top), size = this.at.size / this.close; C.aspect = W / H; const high = size * Math.max(1 / share, C.aspect ? size && .62 / C.aspect / size * Math.min(size, 1.9) : 0), d = high / 2 / Math.tan(C.fov * Math.PI / 360), y = this.at.y * (this.at.size > 2.5 ? 1 : tall), mid = (this.top + this.bottom) / 2, off = (mid - .5) * high; C.position.set(0, y + off + .05 * d, d); C.lookAt(0, y + off, 0); C.updateProjectionMatrix(); this.wall.position.set(0, y + off - .05 * 4, -4); this.wall.rotation.z = this.t * .02;
  }
}
