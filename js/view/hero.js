/* =====================================================================
   YOUR HERO: a look (js/customize/look.js) as a moving model, with the
   gear you are wearing on top (content/items.js).
     const h = makeHero(look, worn);  scene.add(h);  playAnim(h, 'Walk')
     setLook(h, look)      dress it anew in place
     wear(h, worn)         gear only.   mood(h, 'fight')  its face
   detail: 'near' (menus, fights), 'map' (you on the map), 'far' (others)
   ===================================================================== */
import * as THREE from 'three'; import { sculpt, playAnim } from './models.js'; import { heroMat, heroOutline } from './hero-mat.js'; import { clips, BONES, GRIP } from './moves.js'; import { paintSkin, MOODS } from '../customize/skinart.js'; import { clean, coloursOf } from '../customize/look.js'; import { loadLook, buildHero, shapeOf, PAT_SLOT } from '../customize/compose.js';
import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js';
export { playAnim }; export const lookOf = (id) => clean(id);
const LOD = { near: 0, map: 1, far: 2 }, TEX = { near: 1024, map: 512, far: 256 }, HINV = new THREE.Matrix4();
export function makeHero(look, worn = {}, { detail = 'near', shadow = true } = {}) {
  const holder = new THREE.Group(), u = holder.userData, root = new THREE.Group(); root.name = 'hero'; const bones = BONES.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; }); BONES.forEach(([, p], i) => (p < 0 ? root : bones[p]).add(bones[i])); holder.add(root);
  Object.assign(u, { detail, shadow, bones: Object.fromEntries(bones.map((b) => [b.name, b])), worn: {}, wantWorn: worn, mood: 'calm' }); u.skeleton = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())); const mixer = new THREE.AnimationMixer(root), actions = {}; for (const c of clips()) { actions[c.name] = mixer.clipAction(c); }
  const gl = u.gl = { mixer, actions, current: null, root, onceDone: null }; mixer.addEventListener('finished', (ev) => { if (gl.onceDone && ev.action === actions[gl.current]) { const b = gl.onceDone; gl.onceDone = null; playAnim(holder, b); } }); u.info = { height: 2.6 };
  u.mat = heroMat(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)); const mk = (m) => { const s = new THREE.SkinnedMesh(g, m); s.bind(u.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.visible = false; root.add(s); return s; }; u.mesh = mk(u.mat); u.mesh.castShadow = shadow; u.ink = mk(heroOutline()); u.ink.userData.ink = true; u.mesh.onBeforeRender = () => tick(u);
  playAnim(holder, 'Idle'); mixer.update(Math.random() * 2); u.ready = setLook(holder, look).then(() => holder); u.dressed = u.ready; return holder;
}
let turn = 0;
export async function setLook(holder, look) {
  const u = holder.userData, L = u.look = clean(look), my = u.turn = ++turn, hide = hidden(u.wantWorn); const P = await loadLook(L, hide); if (u.turn !== my || u.gone) return holder; const sk = JSON.stringify(L.body); if (u.shapeKey !== sk) { u.shape = shapeOf(L); u.shapeKey = sk; pose(u); }
  const geo = buildHero(L, P, u.shape, { lod: LOD[u.detail], hatOn: hide.hat ? { hair: hide.hair ? 'hide' : 'cap', line: [2.4, 0], room: .02 } : null }), old = u.mesh.geometry; u.mesh.geometry = u.ink.geometry = geo; old.dispose(); u.mesh.visible = u.ink.visible = true;
  const pat = u.mat.uniformsHero.uPat.value; for (const v of pat) v.w = 0; for (const [slot, w] of Object.entries(L.wear)) { const i = PAT_SLOT[slot]; if (!i || !w.p) continue; const c = new THREE.Color(w.pc || coloursOf(w)[1]); pat[i].set(c.r, c.g, c.b, w.p); } u.mat.uniformsHero.uGrime.value = L.grime || 0;
  const art = paintSkin(L, { size: TEX[u.detail] * (u.sharp || 1) }); if (u.art !== art) { u.art = art; for (const [k, c] of [['tFace', art.face], ['tSkin', art.skin]]) { let t = c.tex; if (!t) { t = c.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; } u.mat.uniformsHero[k].value = t; } } wear(holder, u.wantWorn, true); return holder;
}
/* joints follow the body's shape */
function pose(u) { const B = u.shape.bones; BONES.forEach(([n, p], i) => { const b = u.skeleton.bones[i], a = B[i], q = p < 0 ? [0, 0, 0] : B[p]; b.position.set(a[0] - q[0], a[1] - q[1], a[2] - q[2]); u.skeleton.boneInverses[i].makeTranslation(-a[0], -a[1], -a[2]); }); u.gl.root.scale.setScalar(u.shape.scale); }
/* blinking, and faces for what is going on: mood(hero, 'fight', 1.2 seconds) */
export function mood(holder, m, s = 0) { const u = holder.userData; if (!u?.mat) return; u.mood = MOODS.includes(m) ? m : 'calm'; u.moodFor = s ? performance.now() + s * 1000 : 0; }
const FACE_OF = { Hurt: 'hurt', Hit: 'hurt', Down: 'hurt', Punch: 'fight', Swing: 'shout', Attack: 'shout', Thrust: 'fight', Throw: 'fight', Fight: 'fight', Guard: 'fight', Dodge: 'fight', Win: 'win', Cheer: 'win' };
function tick(u) { const t = performance.now(); if (u.moodFor && t > u.moodFor) { u.mood = 'calm'; u.moodFor = 0; } let m = u.mood === 'calm' ? FACE_OF[u.gl.current] || 'calm' : u.mood; if (m === 'calm') { if (!u.nextBlink || t > u.nextBlink + 130) u.nextBlink = t + 1600 + Math.random() * 3600; else if (t > u.nextBlink) m = 'blink'; } if (u.fixFace) m = u.fixFace; const i = MOODS.indexOf(m); u.mat.uniformsHero.uTile.value.set(i % 2 * .5, 1 - ((i / 2 | 0) + 1) / 3, .5, 1 / 3);
  if (u.worn.weapon?.list?.length) for (const [n, r] of Object.entries(GRIP)) if (/R$/.test(n) || (u.two && /L$/.test(n))) u.bones[n]?.rotation.set(r[0] / 57.3, r[1] / 57.3, r[2] / 57.3); }
export function dropHero(holder) { const u = holder?.userData; if (!u?.mesh) return; u.gone = true; u.mesh.geometry.dispose(); u.mat.dispose(); u.gl.mixer.stopAllAction(); u.skeleton.dispose(); }
/* ---------- gear: worn = { weapon, head, body, back, hands } as items ({ item, tier }) or null ---------- */
const OLD = { head: .43, body: .72, back: .8, hands: .62 };                         // armour made before the new hero was sized for a bigger head and body
const SPOT = { head: ['hat', [0, .1, 0]], body: ['chest', [0, .1, .185]], back: ['back', [0, .06, .0]], handL: ['handL', [0, 0, 0]], handR: ['handR', [0, 0, 0]] };
const gearOf = (it) => it && (ITEMS.weapons[it.item] || ITEMS.armour[it.item]);
function hidden(worn = {}) { const h = {}, d = gearOf(worn.head); if (d?.model) { h.hat = true; if (d.hides?.includes('hair')) h.hair = true; if (d.hides?.includes('glasses')) h.eyewear = true; } if (gearOf(worn.back)?.model) h.back = true; if (gearOf(worn.hands)?.model) h.hands = true; return h; }
export function wear(holder, worn = {}, done = false) {
  const u = holder.userData, was = JSON.stringify(hidden(u.wantWorn)); u.wantWorn = worn; if (!done && u.look && was !== JSON.stringify(hidden(worn))) { u.dressed = setLook(holder, u.look); return; } if (!u.shape) return;
  for (const slot of ['weapon', 'head', 'body', 'back', 'hands']) { const it = worn[slot], key = it ? it.item + it.tier : ''; if (u.worn[slot]?.key === key) continue; for (const o of u.worn[slot]?.list || []) o.parent?.remove(o); u.worn[slot] = { key, list: [] }; const d = gearOf(it); if (!d?.model) continue; const put = (bone, at, turnBy, size, flip) => { const m = itemModel(it); m.position.set(...at); m.rotation.set(...turnBy); m.scale.setScalar(size); if (flip) m.scale.x *= -1; u.bones[bone].add(m); u.worn[slot].list.push(m); };
    if (slot === 'weapon') { const H = d.hold || {}; put('gripR', H.at || [0, 0, 0], H.turn || [1.35, 0, .35], H.size || (d.fit === 2 ? 1 : .82)); u.two = !!d.twoHands; } else { const k = d.fit === 2 ? 1 : OLD[slot]; if (slot === 'hands') { put('handL', [.03, -.06, .02], [0, 0, .5], k); put('handR', [-.03, -.06, .02], [0, 0, -.5], k, true); } else { const [b, at] = SPOT[slot]; put(b, at, [0, 0, 0], k); } } }
}
export function itemModel(it) { const d = gearOf(it); return sculpt(`models/props/${d.model}.glb`, { main: d.main || '#ffffff', ...(LOOT.tiers[it.tier]?.colours || {}) }); }
