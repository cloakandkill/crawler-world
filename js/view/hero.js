/* Your hero: a body from models/hero dressed in the pieces of a look (content/heroes.js),
   with the gear you are wearing on top (content/items.js). */
import * as THREE from 'three';
import { sculpt, fetchModel, recolour, uniMat, uniOutline, playAnim } from './models.js';
import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import HEROES from '../../content/heroes.js';
const DIR = 'models/hero/', CLASHING = /^p_(hair|hat|top|bottoms|shoes|back|neck|eyes)/, COVER = { top_robe: .36 }, IN_BASE = { hair_short: 'p_hair_short', top_jacket: 'p_top_jacket', bottoms_trousers: 'p_bottoms_trousers', shoes_boots: 'p_shoes_boots', eyes_round: 'p_eyes_round' };
/* where armour sits: bone, position, turn, size */
const WEAR = { head: [['head', [0, .66, -.04], [-.1, 0, 0], 1.14]], body: [['spine', [0, .33, .37], [-.08, 0, 0], .95]], back: [['spine', [0, .62, -.2], [0, 0, 0], 1.25]], hands: [['arm.L', [.13, -.5, .06], [0, 0, .3], 1.05], ['arm.R', [-.13, -.5, .06], [0, 0, -.3], 1.05]],
  legs: [['leg.L', [0, -.5, .03], [0, 0, 0], 1], ['leg.R', [0, -.5, .03], [0, 0, 0], 1]], extra: [['hips', [0, .1, 0], [0, 0, 0], 1]] };
const HOLD = { kerbstone_maul: [[-.02, -.5, .12], [1.25, 0, .15], .95], railing_spear: [[-.02, -.5, .1], [1.05, 0, .1], 1], bin_lid_discus: [[-.08, -.5, .1], [.2, -.5, 0], .85] };
export const lookOf = (id) => HEROES.find((h) => h.id === id) || HEROES[0];
export function heroColours(L) { const c = { skin: L.skin, hair: L.hairColour, tip: L.hairColour, eyes: L.eyes }; for (const k of ['top', 'bottoms', 'shoes']) ['main', 'trim', 'detail'].forEach((n, i) => { c[`${k}.${n}`] = L[k + 'Colours']?.[i] || L[k + 'Colours']?.[0] || '#ffffff'; }); return c; }
export const heroFiles = (L) => ['base', ...[L.hair, L.eyeShape, L.top, L.bottoms, L.shoes].filter((p) => p && !IN_BASE[p])].map((p) => DIR + p + '.glb');
/* trousers must not poke through what's worn over them */
function tuck(g, above) {
  const t = g.clone(), P = t.attributes.position, N = t.attributes.normal, n = P.count, off = new Uint8Array(n), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const d = P.getY(i) - above, k = Math.max(0, Math.min(1, d / .1)) * .07; off[i] = d > .16 ? 1 : 0; a[i * 3] = P.getX(i) - N.getX(i) * k; a[i * 3 + 1] = P.getY(i); a[i * 3 + 2] = P.getZ(i) - N.getZ(i) * k; }
  t.setAttribute('position', new THREE.BufferAttribute(a, 3)); if (t.index) { const o = []; for (let i = 0; i < t.index.count; i += 3) { const x = t.index.getX(i), y = t.index.getX(i + 1), z = t.index.getX(i + 2); if (!(off[x] && off[y] && off[z])) o.push(x, y, z); } t.setIndex(o); } return t;
}
export function makeHero(look, worn = {}) {
  const L = typeof look === 'string' ? lookOf(look) : look, colours = heroColours(L), set = (h) => { if (!h.userData.worn) Object.assign(h.userData, { colours, worn: {}, wantWorn: worn, look: L }); return h; }; return set(sculpt(DIR + 'base.glb', colours, { onReady: (holder, gl) => dress(set(holder), gl, L, colours) }));
}
function dress(holder, gl, L, colours) {
  const bones = {}, meshes = {}; gl.root.traverse((o) => { if (o.isBone) bones[o.name] = o; if (o.isMesh && !o.userData.ink) meshes[o.name] = o; }); holder.userData.bones = bones; const body = meshes.p_body, inks = []; gl.root.traverse((o) => { if (o.userData.ink) inks.push(o); });
  const wantIn = new Set([L.hair, L.eyeShape, L.top, L.bottoms, L.shoes].map((p) => IN_BASE[p]).filter(Boolean)); for (const [n, m] of Object.entries(meshes)) { if (!CLASHING.test(n)) continue; const show = [...wantIn].some((w) => n.startsWith(w)); m.visible = show; for (const i of inks) if (i.geometry === m.geometry) i.visible = show; }
  const cover = COVER[L.top] ?? .79; for (const [n, m] of Object.entries(meshes)) if (/^p_bottoms/.test(n) && m.visible) { const g = tuck(m.geometry, cover); for (const i of inks) if (i.geometry === m.geometry) i.geometry = g; m.geometry = g; }
  const jobs = []; for (const p of [L.hair, L.eyeShape, L.top, L.bottoms, L.shoes]) { if (!p || IN_BASE[p]) continue; const url = DIR + p + '.glb'; jobs.push(fetchModel(url).p.then((e) => e.gltf.scene.traverse((src) => { if (!src.isSkinnedMesh) return; let g = recolour(url, src, colours, JSON.stringify(colours)); if (/^bottoms/.test(p)) g = tuck(g, cover); const sk = src.skeleton, hd = sk.bones.findIndex((b) => b.name === 'head'), skel = new THREE.Skeleton(sk.bones.map((b) => bones[b.name] || bones.head), sk.bones.map((b, i) => sk.boneInverses[bones[b.name] ? i : hd])), glow = !!src.userData.unis_glow; for (const mat of glow ? [new THREE.MeshBasicMaterial({ vertexColors: true })] : [uniMat(), uniOutline()]) { const m = new THREE.SkinnedMesh(g, mat); m.bind(skel, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = mat === uniMat(); m.userData.ink = mat !== uniMat() && !glow; if (/^hair/.test(p)) m.userData.hair = true; body.parent.add(m); } })).catch(() => {})); } holder.userData.dressed = Promise.all(jobs);
  wear(holder, holder.userData.wantWorn);
}
/* worn = { weapon, head, body, back, hands, legs, extra } as items ({ item, tier }) or null */
export function wear(holder, worn = {}) {
  const u = holder.userData; u.wantWorn = worn; if (!u.bones) return; for (const slot of ['weapon', ...Object.keys(ITEMS.slots)]) {
    const it = worn[slot], key = it ? it.item + it.tier : ''; if (u.worn[slot]?.key === key) continue; for (const o of u.worn[slot]?.list || []) o.parent?.remove(o); u.worn[slot] = { key, list: [] }; if (!it) continue; const d = ITEMS.weapons[it.item] || ITEMS.armour[it.item]; if (!d?.model) continue;
    for (const [bone, p, r, s] of slot === 'weapon' ? [['arm.R', ...d.hold || HOLD[d.model] || [[-.1, -.52, .1], [.8, 0, .22], .95]]] : (WEAR[slot] || []).filter((w) => !d.arm || w[0] === 'arm.' + d.arm).map((w) => (d.bone ? [d.bone, ...w.slice(1)] : w)).map((w) => d.wear ? [w[0], ...d.wear] : w)) { const m = itemModel(it); m.position.set(...p); m.rotation.set(...r); m.scale.setScalar(s); if (bone === 'arm.R' && slot === 'hands') m.scale.x *= -1; const b = u.bones[bone] || u.bones[bone.replace('.', '')]; b?.add(m); u.worn[slot].list.push(m); }
  }
}
export function itemModel(it) { const d = ITEMS.weapons[it.item] || ITEMS.armour[it.item]; return sculpt(`models/props/${d.model}.glb`, { main: d.main || '#ffffff', ...(LOOT.tiers[it.tier]?.colours || {}) }); }
export { playAnim };
