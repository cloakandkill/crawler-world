/* Pictures of models for menus (portraits, gear, boxes): drawn once with the game's own renderer, then kept. */
import * as THREE from 'three'; import { sculpt, uniMat } from './models.js'; import { itemModel, dropHero } from './hero.js'; import MONSTERS from '../../content/monsters.js'; import GUIDES from '../../content/guides.js'; import LOOT from '../../content/loot-boxes.js';
let R = null; const done = new Map(); export const useRenderer = (r) => { R = r; };
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60), sun = new THREE.DirectionalLight('#fff4dc', 2.4); sun.position.set(-3, 6, 5); scene.add(new THREE.HemisphereLight('#d8c8ff', '#5a3a5a', 1.9), sun); const N = 256;
export function snap(key, make, { yaw = .5, pitch = .12, zoom = 1, face = false, lift = 0 } = {}) {
  if (done.has(key)) return done.get(key); const p = (async () => {
    const m = make(); await m.userData.ready; await m.userData.dressed; m.rotation.y = yaw; if (m.userData.gl) { m.userData.gl.mixer.setTime(.3); } const old = scene.userData.m; if (old) scene.remove(old); scene.add(m); scene.userData.m = m; m.updateMatrixWorld(true);
    const box = new THREE.Box3(); m.traverse((o) => { if (o.isMesh && o.visible && !o.userData.ink) { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox.clone().applyMatrix4(o.isSkinnedMesh ? m.matrixWorld : o.matrixWorld)); } }); const c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3()); let r = Math.max(s.x, s.y, s.z * .8) / 2; if (face && m.userData.bones) { c.copy(m.userData.bones.head.getWorldPosition(new THREE.Vector3())); c.y += .17; r = .44; } else if (face) { c.y = box.max.y - s.y * .3; r = s.y * .31; } c.y += lift * r;
    const d = r / Math.tan(.2094) * 1.12 / zoom; cam.position.set(c.x, c.y + Math.sin(pitch) * d, c.z + Math.cos(pitch) * d); cam.lookAt(c); const t = new THREE.WebGLRenderTarget(N, N, { samples: 4, colorSpace: THREE.SRGBColorSpace }), a = R.getClearAlpha(), was = R.getRenderTarget(), sh = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.setRenderTarget(t); R.setClearAlpha(0); R.clear(); R.render(scene, cam); const px = new Uint8Array(N * N * 4); R.readRenderTargetPixels(t, 0, 0, N, N, px); R.setRenderTarget(was); R.setClearAlpha(a); R.shadowMap.autoUpdate = sh; t.dispose(); scene.remove(m); scene.userData.m = null; dropHero(m);
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const x = cv.getContext('2d'), im = x.createImageData(N, N); const toS = (v) => v; for (let y = 0; y < N; y++) for (let i = 0; i < N * 4; i++) im.data[(N - 1 - y) * N * 4 + i] = toS(px[y * N * 4 + i]); x.putImageData(im, 0, 0); return cv.toDataURL('image/webp', .9);
  })().catch((e) => { console.warn('[snap]', key, e); return ''; }); done.set(key, p); return p;
}
export const itemPic = (it) => snap(`i:${it.item}:${it.tier}`, () => itemModel(it), { yaw: it.item === 'duvet_cape' ? 2.7 : -.5, pitch: .2 });
export const monsterPic = (id) => snap('m:' + id, () => sculpt(`models/monsters/${MONSTERS[id].model}.glb`, MONSTERS[id].colours), { yaw: .45 });
export const guidePic = (id) => snap('g:' + id, () => sculpt(`models/guides/${GUIDES[id].model}.glb`, GUIDES[id].colours), { yaw: .25, face: true, zoom: .92 });
export const boxPic = (tier) => snap('b:' + tier, () => sculpt('models/props/loot_box.glb', LOOT.tiers[tier].colours), { yaw: .55, pitch: .3 });
export const propPic = (file, accent = '#ff2b7c') => snap('p:' + file, () => sculpt(`models/props/${file}.glb`, { accent, accent2: '#ff2b7c', bulb: '#ffe7a0' }), { yaw: .55, pitch: .24 });
/* put a picture in an <img> when it's ready */
export const into = (img, p) => { p.then((u) => { if (u) img.src = u; }); return img; };
