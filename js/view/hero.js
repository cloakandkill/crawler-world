/* =====================================================================
   YOUR HERO: a look (js/customize/look.js) as a moving model, with the
   gear you are wearing on top (content/items.js).
     const h = makeHero(look, worn);  scene.add(h);  playAnim(h, 'Walk')
     setLook(h, look)      dress it anew in place
     wear(h, worn)         gear only.   mood(h, 'fight')  its face
   detail: 'near' (menus, fights), 'map' (you on the map), 'far' (others)
   only: true = just the gear, with nobody in it (pictures of items)
   ===================================================================== */
import * as THREE from 'three'; import { sculpt, playAnim } from './models.js'; import { heroMat, heroOutline } from './hero-mat.js'; import { clips, BONES, GRIP } from './moves.js'; import { paintSkin, MOODS } from '../customize/skinart.js'; import { clean, patternOf, patternColour } from '../customize/look.js'; import { loadLook, buildHero, shapeOf, PAT_SLOT } from '../customize/compose.js';
import { geared, garmentOf, gearOf, partOf, dressKey, SLOTS as GEAR_SLOTS } from '../customize/gear.js'; import LOOT from '../../content/loot-boxes.js';
export { playAnim }; export const lookOf = (id) => clean(id), preloadHero = (look) => loadLook(clean(look), {}).catch(() => {});
const LOD = { near: 0, map: 1, far: 2 }, TEX = { near: 1024, map: 512, far: 256 }, HINV = new THREE.Matrix4();
let plain = false; export const simpleHeroes = () => { plain = true; };      // for the flat view: one step coarser everywhere
export function makeHero(look, worn = {}, { detail = 'near', shadow = true, only = false } = {}) {
  if (plain) detail = detail === 'near' ? 'map' : 'far';
  const holder = new THREE.Group(), u = holder.userData, root = new THREE.Group(); root.name = 'hero'; const bones = BONES.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; }); BONES.forEach(([, p], i) => (p < 0 ? root : bones[p]).add(bones[i])); holder.add(root);
  Object.assign(u, { detail, shadow, bones: Object.fromEntries(bones.map((b) => [b.name, b])), worn: {}, wantWorn: worn, mood: 'calm', hide: only ? { body: true, hair: true } : null }); u.skeleton = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())); const mixer = new THREE.AnimationMixer(root), actions = {}; for (const c of clips()) { actions[c.name] = mixer.clipAction(c); }
  const gl = u.gl = { mixer, actions, current: null, root, onceDone: null }; mixer.addEventListener('finished', (ev) => { if (gl.onceDone && ev.action === actions[gl.current]) { const b = gl.onceDone; gl.onceDone = null; playAnim(holder, b); } }); u.info = { height: 2.6 };
  u.mat = heroMat(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)); const mk = (m) => { const s = new THREE.SkinnedMesh(g, m); s.bind(u.skeleton, new THREE.Matrix4()); s.frustumCulled = false; s.visible = false; root.add(s); return s; }; u.mesh = mk(u.mat); u.mesh.castShadow = shadow; u.ink = mk(heroOutline()); u.ink.userData.ink = true; u.mesh.onBeforeRender = () => tick(u);
  playAnim(holder, 'Idle'); mixer.update(Math.random() * 2); u.ready = setLook(holder, look).then(() => holder); u.dressed = u.ready; return holder;
}
let turn = 0, letters = null; const fonts = () => (letters ||= Promise.race([document.fonts?.load?.("20px 'Protest Strike'") || 0, new Promise((ok) => setTimeout(ok, 1500))]).catch(() => {}));      // prints on shirts are written in the game's own letters
export async function setLook(holder, look) {
  const u = holder.userData; u.look = clean(look); const L = geared(u.look, u.wantWorn), my = u.turn = ++turn, hide = { ...hidden(u.wantWorn), ...u.hide }; const [P] = await Promise.all([loadLook(L, hide), fonts()]); if (u.turn !== my || u.gone) return holder; const b = [0, 0, 0, 0]; for (const p of P) p.d.bulk?.forEach((v, i) => { b[i] = Math.max(b[i], v); }); const moved = String(u.bulk) !== String(b); u.bulk = b; const sk = JSON.stringify(L.body); if (u.shapeKey !== sk) { u.shape = shapeOf(L); u.shapeKey = sk; pose(u); }
  const geo = buildHero(L, P, u.shape, { lod: LOD[u.detail], hatOn: hide.hat ? { hair: hide.hair ? 'hide' : 'cap', line: [2.4, 0], room: .02 } : null }), old = u.mesh.geometry; u.mesh.geometry = u.ink.geometry = geo; old.dispose(); u.mesh.visible = u.ink.visible = true;
  const pat = u.mat.uniformsHero.uPat.value; for (const v of pat) v.w = 0; for (const [slot, w] of Object.entries(L.wear)) { const i = PAT_SLOT[slot]; const k = patternOf(w); if (!i || !k) continue; const c = new THREE.Color(patternColour(w)); pat[i].set(c.r, c.g, c.b, k); } u.mat.uniformsHero.uGrime.value = L.grime || 0;
  const art = paintSkin(L, { size: TEX[u.detail] * (u.sharp || 1) }); if (u.art !== art) { u.art = art; for (const [k, c] of [['tFace', art.face], ['tSkin', art.skin]]) { let t = c.tex; if (!t) { t = c.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; } u.mat.uniformsHero[k].value = t; } } if (moved) for (const k of ['body', 'back', 'extra']) if (u.worn[k]) { for (const o of u.worn[k].list) o.parent?.remove(o); delete u.worn[k]; } wear(holder, u.wantWorn, true); return holder;
}
/* joints follow the body's shape */
function pose(u) { const B = u.shape.bones; BONES.forEach(([n, p], i) => { const b = u.skeleton.bones[i], a = B[i], q = p < 0 ? [0, 0, 0] : B[p]; b.position.set(a[0] - q[0], a[1] - q[1], a[2] - q[2]); u.skeleton.boneInverses[i].makeTranslation(-a[0], -a[1], -a[2]); }); u.gl.root.scale.setScalar(u.shape.scale); }
/* blinking, and faces for what is going on: mood(hero, 'fight', 1.2 seconds) */
export function mood(holder, m, s = 0) { const u = holder.userData; if (!u?.mat) return; u.mood = MOODS.includes(m) ? m : 'calm'; u.moodFor = s ? performance.now() + s * 1000 : 0; }
const FACE_OF = { Hurt: 'hurt', Hit: 'hurt', Down: 'hurt', Punch: 'fight', Swing: 'shout', Attack: 'shout', Thrust: 'fight', Throw: 'fight', Fight: 'fight', Guard: 'fight', Dodge: 'fight', Win: 'win', Cheer: 'win' };
function tick(u) { const t = performance.now(); if (u.moodFor && t > u.moodFor) { u.mood = 'calm'; u.moodFor = 0; } let m = u.mood === 'calm' ? FACE_OF[u.gl.current] || 'calm' : u.mood; if (m === 'calm') { if (!u.nextBlink || t > u.nextBlink + 130) u.nextBlink = t + 1600 + Math.random() * 3600; else if (t > u.nextBlink) m = 'blink'; } if (u.fixFace) m = u.fixFace; const i = MOODS.indexOf(m); u.mat.uniformsHero.uTile.value.set(i % 2 * .5, 1 - ((i / 2 | 0) + 1) / 3, .5, 1 / 3);
  if (u.worn.weapon?.list?.length) for (const [n, r] of Object.entries(GRIP)) if (/R$/.test(n) || (u.two && /L$/.test(n))) u.bones[n]?.rotation.set(r[0] / 57.3, r[1] / 57.3, r[2] / 57.3); }
export function dropHero(holder) { const u = holder?.userData; if (!u?.mesh) return; u.gone = true; u.mesh.geometry.dispose(); u.mat.dispose(); u.gl.mixer.stopAllAction(); u.skeleton.dispose(); }
/* ---------- gear: worn = { weapon, head, body, back, hands, legs, extra } as items ({ item, tier }) or null.
   Clothes and armour are sewn on in setLook (js/customize/gear.js). Here are the things that are held or hung on: weapons, shields, hats, rings ---------- */
/* where a thing sits when it says nothing itself: [x, y, z] from the bone, [turns], size. `hold` and `wear` in content/items.js are the same three */
const HOLD = [[0, 0, 0], [.95, 0, .3], .78], GLOVE = [[.03, -.06, .02], [0, 0, .5], .62], SHIELD = [[.09, -.2, .02], [0, 1.3, .4], .8];
const SPOT = { head: ['hat', [0, .1, 0], [0, 0, 0], .43], body: ['chest', [0, .1, .185], [0, 0, 0], .72], back: ['back', [0, .06, 0], [0, 0, 0], .8] };
/* boots on the foot, pads on the shin: `on` on the item */
const FEET = { foot: [[0, .05, 0], [0, 0, 0], .68], shin: [[0, -.1, 0], [0, 0, 0], .62] };
function hidden(worn = {}) { const d = gearOf(worn.head); return d?.model && partOf(worn.head) === 'head' && !garmentOf(worn.head) ? { hat: true, ...(d.hides?.includes('hair') ? { hair: true } : {}) } : {}; }
export function wear(holder, worn = {}, done = false) {
  const u = holder.userData, was = dressKey(u.wantWorn); u.wantWorn = worn; if (!done && u.look && was !== dressKey(worn)) { u.dressed = setLook(holder, u.look); return; } if (!u.shape) return;
  for (const slot of ['weapon', ...GEAR_SLOTS]) { const it = worn[slot], key = it ? it.item + it.tier : ''; if (u.worn[slot]?.key === key) continue; for (const o of u.worn[slot]?.list || []) o.parent?.remove(o); u.worn[slot] = { key, list: [] }; const d = gearOf(it); if (!d?.model || garmentOf(it)) continue; const put = (bone, at, turnBy, size, flip) => { const m = itemModel(it); m.position.set(...at); m.rotation.set(...turnBy); m.scale.setScalar(size); if (flip) m.scale.x *= -1; u.bones[bone].add(m); u.worn[slot].list.push(m); };
    if (slot === 'weapon') { put('gripR', ...(d.hold || HOLD)); u.two = !!d.twoHands; continue; }
    if (slot === 'hands') { for (const k of d.arm ? [d.arm] : ['L', 'R']) { const [p, r, z] = d.wear || (d.arm ? SHIELD : GLOVE), m = k === 'R' ? -1 : 1; put(d.arm ? 'fore' + k : 'hand' + k, [p[0] * m, p[1], p[2]], [r[0], r[1] * m, r[2] * m], z, m < 0); } continue; }
    if (slot === 'legs') { const [p, r, z] = d.wear || FEET[d.on || 'foot']; for (const k of ['L', 'R']) { const m = k === 'R' ? -1 : 1; put((d.on || 'foot') + k, [p[0] * m, p[1], p[2]], [r[0], r[1] * m, r[2] * m], z); } continue; }
    if (slot === 'extra') { const [p, r, z] = d.wear || [[0, 0, 0], [0, 0, 0], .5], b = d.bone || 'hips'; put(u.bones[b] ? b : 'hips', [p[0], p[1], p[2] + (/hips|belly|chest|neck/.test(b) ? Math.max(0, (u.bulk?.[0] || 0) - .035) : 0)], r, z); continue; }
    const [bone, ...sit] = SPOT[slot], [p, r, z] = d.wear || sit, out = slot === 'body' ? Math.max(0, (u.bulk?.[0] || 0) - .035) : slot === 'back' ? -(u.bulk?.[1] || 0) : 0; put(bone, [p[0], p[1], p[2] + out], r, z);
  }
}
/* an item by itself, for menus: the garment it's worn as, or its model */
export function itemModel(it) { const d = gearOf(it); if (garmentOf(it)) return makeHero({ v: 2, hair: null, grime: 0, wear: {} }, { [d.slot]: it }, { detail: 'map', only: true, shadow: false }); return sculpt(`models/props/${d.model}.glb`, { main: d.main || '#ffffff', ...(LOOT.tiers[it.tier]?.colours || {}) }); }
