/* =====================================================================
   CRAWLER WORLD: 3D MODELS
   Loads the .glb files in models/ and gives them the game's look: soft
   toon shading, fine surface detail (fur, stone, metal ...) drawn in the
   shader, a light rim and a thin ink outline.

   The files are made by tools/models/make_models.py. Each point of a model
   names a colour SLOT instead of a colour, so the same file can be painted
   again: monsters get their colours from content/monsters.js, loot tiers
   from content/loot-boxes.js, the hero from content/heroes.js.

     sculpt('models/monsters/grout_rat.glb', { body_c: '#998fb0' })
     playAnim(model, 'Walk')                     loops
     playAnim(model, 'Attack', { once: true })   once, then back to Idle

   MODEL_LOOK below changes every model at once.
   (Loader and shader come from EPIC, js/models.js at commit 1651905.)
   ===================================================================== */
import * as THREE from 'three';
import THEME from '../../content/theme.js';
import { DOTS, DOTS_HEAD } from './dots.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from "three/addons/utils/SkeletonUtils.js";
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const col = (c) => new THREE.Color(c);
export function mixHex(a, b, t) { return '#' + col(a).lerp(col(b), t).getHexString(); }
export function shadeHex(a, t) { return t < 0 ? mixHex(a, '#000000', -t) : mixHex(a, '#ffffff', t); }

/* ---------- the look of every model ---------- */
export const MODEL_LOOK = {
  shade: [0x54406f, 0xa898c0, 0xf3eef6, 0xffffff],   // shadow -> light tints
  steps: [.16, .42, .66],                            // where one tint turns into the next
  soft: .07,                                         // how soft those steps are
  crease: [0.42, 0.33, 0.52],                        // colour of the deepest creases (multiplied in)
  rim: 0.34,                                         // light along the edges
  detail: 1.0,                                       // strength of fur / scale / feather / stone lines
  outline: 0.02 * THEME.outline.width,                                     // outline thickness
  outlineTint: 0.16,                                 // 0 = plain ink, 1 = the Uni's own colour
};
let URAMP = null, UMAT = null, UINK = null;
export function uniRamp() {
  if (URAMP) return URAMP;
  const n = 64, d = new Uint8Array(n * 4), c = MODEL_LOOK.shade.map((h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255]), st = MODEL_LOOK.steps, w = MODEL_LOOK.soft;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1); let v = c[0];
    st.forEach((x, k) => { const m = Math.max(0, Math.min(1, (t - x + w) / (2 * w))), s = m * m * (3 - 2 * m); v = v.map((a, j) => a + (c[k + 1][j] - a) * s); });
    d.set([Math.round(v[0]), Math.round(v[1]), Math.round(v[2]), 255], i * 4);
  }
  URAMP = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); URAMP.minFilter = URAMP.magFilter = THREE.LinearFilter; URAMP.colorSpace = THREE.SRGBColorSpace; URAMP.needsUpdate = true; URAMP.userData.keep = true; return URAMP;
}
const UNI_VERT_HEAD = 'attribute vec4 aC2; attribute vec3 aSurf; varying vec4 vC2; varying vec3 vSurf; varying vec3 vRest; varying vec3 vRestN; varying vec3 uUp;\n';
export const UNI_FRAG_HEAD = `varying vec3 uUp; varying vec4 vC2; varying vec3 vSurf; varying vec3 vRest; varying vec3 vRestN;
float uH(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float uN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(uH(i), uH(i + vec2(1., 0.)), f.x), mix(uH(i + vec2(0., 1.)), uH(i + vec2(1., 1.)), f.x), f.y); }
/* the surface laid flat, seen from its strongest side: x across, y down the body */
vec2 uUV() { vec3 a = abs(vRestN); return a.y > max(a.x, a.z) * 1.35 ? vRest.xz : a.x > a.z ? vec2(vRest.z + 7., vRest.y) : vec2(vRest.x, vRest.y); }
float uScale(vec2 p, float s) { p *= s; float row = floor(p.y); p.x += mod(row, 2.) * .5; vec2 f = fract(p) - vec2(.5, 1.); float d = length(f * vec2(1., .92)); return smoothstep(.62, .5, d) * (.55 + .45 * smoothstep(0., .55, d)) + smoothstep(.62, .8, d) * .1; }
float uDetail(float m) {
  vec2 p = uUV();
  if (m < .5) return 0.;
  if (m < 1.5) { float a = uN(vec2(p.x * 26. + uN(p * 5.) * 3., p.y * 6.)); return smoothstep(.62, .82, a) * -.13 + smoothstep(.36, .16, a) * .09; }              // fur strokes
  if (m < 2.5) return uScale(p, 8.5) * .2 - .1;                                                                                                                      // scales
  if (m < 3.5) { float a = uScale(p, 5.5) * .17 - .085; return a + (uN(vec2(p.x * 40., p.y * 8.)) - .5) * .08; }                                                     // feathers
  if (m < 4.5) { float a = uN(p * 5.), b = abs(uN(p * 3.1 + 9.) - .5); return (a - .5) * .2 - smoothstep(.035, .0, b) * .28; }                                       // stone, with cracks
  if (m < 5.5) { float a = uN(vec2(p.x * 13. + uN(p * 2.) * 4., p.y * 1.6)); return smoothstep(.55, .75, a) * -.2 + (a - .5) * .1; }                                 // wood grain
  if (m > 7.5 && m < 8.5) { vec2 g = floor(p * 7.); return (uH(g) - .5) * .2; }                                                                                      // pixels
  if (m > 8.5 && m < 9.5) return (sin(p.x * 70.) * sin(p.y * 70.)) * .035;                                                                                           // cloth
  if (m > 9.5 && m < 10.5) return (uN(p * 9.) - .5) * .16;                                                                                                           // leaf
  if (m > 10.5 && m < 11.5) return (uN(vec2(p.x * 9., p.y * 22.)) - .5) * .12;                                                                                       // bone and horn
  if (m > 11.5 && m < 12.5) {                                                                                                                                        // the explorer's hair: strands running down from the crown
    vec3 h = vRest - vec3(0., 2., 0.); float r = length(h.xz), a = atan(h.x, h.z), u = r > .95 ? h.x * 3.2 + h.z * 2.4 : a * max(r, .25) * 3.6; u += uN(vec2(u * 1.4, h.y * 1.6)) * .55;
    float s = uN(vec2(u * 7., h.y * .9)), t = uN(vec2(u * 17., h.y * 1.4 + 5.)); return (s - .5) * .2 + smoothstep(.6, .85, t) * -.1 + smoothstep(.32, .1, t) * .08; }
  if (m > 12.5 && m < 13.5) return (uN(vRest.xz * 60. + vRest.y * 47.) - .5) * .24;                                                                                  // stubble
  if (m > 13.5 && m < 14.5) { float a = uN(vRest.xy * 21. + vRest.z * 15.), b = uN(vRest.zy * 21. - vRest.x * 15. + 4.); return (a * b - .27) * .62; }                              // tight coils
  if (m > 14.5 && m < 15.5) return 0.;                                                                                                                               // skin
  if (m > 15.5 && m < 16.5) { float a = uN(p * 24.); return smoothstep(.62, .8, a) * -.09 + (uN(p * 4.) - .5) * .1; }                                                // leather
  if (m > 16.5) { vec2 g = p * vec2(17., 21.); g.y += abs(fract(g.x) - .5) * 1.1; vec2 f = abs(fract(g) - .5); return smoothstep(.36, .5, max(f.x, f.y)) * -.13; }      // knitting
  return 0.;
}
`;
/* a phone that can't compile the surface shader gets the same colours without fur, scales and shine (scenes.js calls this) */
let UPLAIN = false;
export function plainUnis() { if (UPLAIN || !UMAT) return false; UPLAIN = true; UMAT.needsUpdate = true; return true; }
export function uniMat() {
  if (UMAT) return UMAT;
  const L = MODEL_LOOK, f = (x) => (+x).toFixed(3), m = new THREE.MeshToonMaterial({ gradientMap: uniRamp(), vertexColors: true }); m.userData.keep = true;
  m.extensions = { derivatives: true };
  m.onBeforeCompile = (sh) => {
    if (UPLAIN) { sh.vertexShader = 'attribute vec4 aC2; attribute vec3 aSurf;\n' + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\n if (aSurf.x < 0.) vColor = aC2.rgb;'); return; }
    sh.vertexShader = UNI_VERT_HEAD + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vC2 = aC2; vSurf = aSurf; vRest = position; vRestN = normal; uUp = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);');
    Object.assign(sh.uniforms, DOTS); sh.fragmentShader = DOTS_HEAD + UNI_FRAG_HEAD + sh.fragmentShader
      .replace('#include <color_fragment>', `float uw = max(fwidth(vSurf.x) * .8, .0005), uk = smoothstep(-uw, uw, vSurf.x), uM = uk > .5 ? vSurf.z : vC2.a;
 vec3 uC = mix(vC2.rgb, vColor, uk); uC *= 1. + uDetail(floor(uM + .5)) * ${f(L.detail)}; diffuseColor.rgb *= uC;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 float uAO = smoothstep(0., 1., vSurf.y); vec3 uCr = mix(vec3(${L.crease.map(f).join(',')}), vec3(1.), uAO); if (uM > 14.5 && uM < 15.5) uCr = mix(vec3(.72, .5, .46), vec3(1.), uAO);   // skin: creases stay warm
 reflectedLight.directDiffuse *= uCr; reflectedLight.indirectDiffuse *= uCr;
 if (uM > 14.5 && uM < 15.5) { float uL = dot(reflectedLight.directDiffuse, vec3(.33)) / max(.02, dot(diffuseColor.rgb, vec3(.33))); reflectedLight.directDiffuse *= mix(vec3(1.22, .94, .86), vec3(1.), smoothstep(.12, .42, uL)); }   // and its shadows glow a little`)
      .replace('#include <opaque_fragment>', `{ vec3 uV = normalize(vViewPosition); float uF = 1. - clamp(dot(normal, uV), 0., 1.);
 float uR = smoothstep(.55, .95, uF) * (.45 + .55 * smoothstep(-.3, .6, normal.y)) * uAO; outgoingLight = printDots(outgoingLight, diffuseColor.rgb, .8); outgoingLight += (diffuseColor.rgb * .75 + .12) * uR * ${f(L.rim)};
 vec3 uHv = normalize(uV + normalize(vec3(-.35, .8, .5))); float uS = pow(clamp(dot(normal, uHv), 0., 1.), 60.);
 float uG = (uM > 6.5 && uM < 7.5) ? 1. : (uM > 5.5 && uM < 6.5) ? .8 : (uM > 1.5 && uM < 2.5) ? .22 : (uM > 7.5 && uM < 8.5) ? .3 : (uM > 10.5 && uM < 11.5) ? .25 : (uM > 15.5 && uM < 16.5) ? .3 : 0.;
 outgoingLight += smoothstep(.35, .6, uS) * uG * .75;
 if (uM > 5.5 && uM < 6.5) outgoingLight *= .82 + .4 * smoothstep(.1, .9, uN(vec2(normal.y * 4. + normal.x * 2., 3.)));
 if (uM > 6.5 && uM < 7.5) outgoingLight += diffuseColor.rgb * uF * uF * .5;
 if (uM > 11.5 && uM < 12.5) {                                    // a band of light round the hair
  vec3 uT = normalize(uUp - normal * dot(uUp, normal) + 1e-4), uHh = normalize(uV + normalize(uUp * 1.15 + uV * .55)); float uTH = dot(uT, uHh) + uDetail(12.) * .55, uB = pow(sqrt(max(0., 1. - uTH * uTH)), 26.);
  outgoingLight += (diffuseColor.rgb * 1.1 + .018) * smoothstep(.45, .8, uB) * clamp(dot(normal, uV) * 1.6 - .25, 0., 1.) * uAO * .42; } }
 #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => (UPLAIN ? 'uni-plain' : 'uni-look-2');
  UMAT = m; return m;
}
/* the thin outline of a sculpted Uni: ink tinted with the colour it runs along */
export function uniOutline() {
  if (UINK) return UINK;
  const m = new THREE.MeshBasicMaterial({ color: THEME.outline.colour, side: THREE.BackSide }); m.userData.keep = true;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute vec3 color; attribute vec4 aC2; attribute vec3 aSurf; varying vec3 vInk;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${MODEL_LOOK.outline.toFixed(4)}; vInk = aSurf.x > 0. ? color : aC2.rgb;`);
    sh.vertexShader = sinkInk(sh.vertexShader, MODEL_LOOK.outline * INK_SINK);
    sh.fragmentShader = 'varying vec3 vInk;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vInk * .3, ${MODEL_LOOK.outlineTint.toFixed(3)});`);
  };
  m.customProgramCacheKey = () => 'uni-ink-1';
  UINK = m; return m;
}

const INK_SINK = 1.4;
function sinkInk(vs, d) {
  return vs.replace('#include <project_vertex>', `#include <project_vertex>
 { vec4 inkP = projectionMatrix * (mvPosition - vec4(0., 0., ${d.toFixed(4)} * length(modelViewMatrix[0].xyz), 0.)); gl_Position.z = inkP.z / inkP.w * gl_Position.w; }`);
}
/* ---------- freeing GPU memory ----------
   disposeTree(obj) frees what a model that has left for good was using. Things shared
   between models are marked userData.keep = true and stay. */
export function keepAll(root) {
  root?.traverse?.((o) => {
    if (o.geometry) o.geometry.userData.keep = true;
    for (const m of [].concat(o.material || [])) for (const k of ['map', 'normalMap', 'emissiveMap']) if (m[k]) m[k].userData.keep = true;
  });
}
export function disposeTree(root) {
  root?.traverse?.((o) => {
    if (o.geometry && !o.isSprite && !o.geometry.userData?.keep) o.geometry.dispose();   // sprites share one geometry
    for (const m of [].concat(o.material || [])) {
      if (!m || m.userData?.keep) continue;
      for (const k of ['map', 'gradientMap', 'normalMap', 'emissiveMap']) if (m[k] && !m[k].userData?.keep) m[k].dispose();
      m.dispose();
    }
  });
}

/* ---------- colours ---------- */
const RECOLOURED = new Map();      // url|mesh|palette -> BufferGeometry with our colours
const KEEP_RECOLOURED = 420;       // trying on lots of colours would fill the phone's memory: the oldest are freed (and simply made again when needed)
function remember(key, g) {
  RECOLOURED.set(key, g);
  if (RECOLOURED.size > KEEP_RECOLOURED) { const [k, old] = RECOLOURED.entries().next().value; RECOLOURED.delete(k); for (const m of old.userData.made || []) m.dispose(); old.dispose(); }
  return g;
}
function recall(key) { const g = RECOLOURED.get(key); if (g) { RECOLOURED.delete(key); RECOLOURED.set(key, g); } return g; }
/* only the colours this file uses: a new hair colour leaves the boots as they are */
function paletteKey(slots, colours) { const used = new Set(); for (const [src] of slots) for (const k of src.replace(/:[\d.]+$/, '').split('>')) used.add(k); return [...used].map((k) => colours[k] || '').join(); }
function paletteColours(slots, colours) {
  const one = (src, fb) => src[0] === '#' ? (colours[src] || src) : (colours[src] || fb || '#ff00ff');
  return slots.map(([src, shade, fb]) => {
    const mixd = /^(.+)>(.+):([\d.]+)$/.exec(src);   // 'body_c>accent:0.4' = 40% of the way from one colour to the other
    const base = mixd ? mixHex(one(mixd[1], fb), one(mixd[2], fb), +mixd[3]) : one(src, fb);
    if (shade > 0 && /^(hair|tip|eyes)/.test(src)) { const c = new THREE.Color(base), k = 1 + shade * 3.4; return c.setRGB(Math.min(1, c.r * k + shade * .02), Math.min(1, c.g * k + shade * .02), Math.min(1, c.b * k + shade * .02)); }   // lighter hair and eyes keep their colour (mixing in white would turn dark hair grey)
    return new THREE.Color(shade ? shadeHex(base, shade) : base);
  });
}
export function recolour(url, mesh, colours, tag) {
  const g = mesh.geometry, slotAttr = g.attributes._slot, surf = g.attributes._surf; let slots = mesh.userData.unis_slots;
  if (surf && slots) return recolourSurf(url, mesh, surf, slots, colours, tag);
  if (!slotAttr || !slots) return g;
  if (typeof slots === 'string') { try { slots = JSON.parse(slots); } catch (e) { return g; } }
  const key = url + '|' + mesh.name + '|' + tag, had = recall(key); if (had) return had;
  const pal = paletteColours(slots, colours), n = slotAttr.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const c = pal[Math.round(slotAttr.getX(i))] || pal[0]; a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  const ng = g.clone(); ng.setAttribute('color', new THREE.BufferAttribute(a, 3)); ng.userData.keep = true; return remember(key, ng);
}
/* sculpted Unis: _surf = (colour slot, second slot, distance to the border, light), slot = [source, shade, fallback, surface feel] */
function recolourSurf(url, mesh, surf, slots, colours, tag) {
  if (typeof slots === 'string') { try { slots = JSON.parse(slots); } catch (e) { return mesh.geometry; } }
  const key = url + '|' + mesh.name + '|' + (mesh.userData.unis_q ? paletteKey(slots, colours) : tag), had = recall(key); if (had) return had;
  const pal = paletteColours(slots, colours), n = surf.count, a = new Float32Array(n * 3), b = new Float32Array(n * 4), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const A = surf.getX(i), B = surf.getY(i), p = pal[A] || pal[0], q = pal[B] || p;
    a[i * 3] = p.r; a[i * 3 + 1] = p.g; a[i * 3 + 2] = p.b; b[i * 4] = q.r; b[i * 4 + 1] = q.g; b[i * 4 + 2] = q.b; b[i * 4 + 3] = slots[B]?.[3] || 0;
    c[i * 3] = (surf.getZ(i) - 127.5) / 127.5 * .16; c[i * 3 + 1] = surf.getW(i) / 255; c[i * 3 + 2] = slots[A]?.[3] || 0;
  }
  const g = mesh.geometry.clone(); g.deleteAttribute('_surf'); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.setAttribute('aC2', new THREE.BufferAttribute(b, 4)); g.setAttribute('aSurf', new THREE.BufferAttribute(c, 3));
  g.userData.keep = true; g.userData.sculpted = true; return remember(key, g);
}
/* ---------- loading ---------- */
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const FILES = new Map();           // url -> { p: Promise, gltf, failed }
/* some files store positions as whole numbers (unis_q = the size of a step): back to real sizes once */
function wholeNumbers(root) {
  root.traverse((o) => {
    const q = o.userData.unis_q, P = q && o.geometry?.attributes.position; if (!P || P.isDone) return;
    const n = P.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = P.getX(i) * q; a[i * 3 + 1] = P.getY(i) * q; a[i * 3 + 2] = P.getZ(i) * q; }
    const p = new THREE.BufferAttribute(a, 3); p.isDone = true; o.geometry.setAttribute('position', p); o.geometry.boundingBox = o.geometry.boundingSphere = null;
  });
}
export function fetchModel(url) {
  let e = FILES.get(url);
  if (!e) {
    e = { p: null, gltf: null, failed: false };
    e.p = loader.loadAsync(url).then((g) => { wholeNumbers(g.scene); keepAll(g.scene); e.gltf = g; return e; }).catch((err) => { e.failed = true; FILES.delete(url); console.warn('[models] could not load', url, err?.message || err); throw err; });
    e.p.catch(() => {}); FILES.set(url, e);
  }
  return e;
}
export const preload = (urls) => Promise.allSettled(urls.map((u) => fetchModel(u).p));

/* a loaded file as a painted model with its own mixer */
function instantiate(url, e, colours, tag, { shadow = true, ink = true } = {}) {
  const root = cloneSkinned(e.gltf.scene), meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const glow = !!o.userData.unis_glow; o.geometry = recolour(url, o, colours, tag);
    o.material = glow ? new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }) : uniMat();
    o.frustumCulled = false; o.castShadow = shadow && !glow; o.receiveShadow = false;
    if (!glow && ink) addInk(o);
  }
  const mixer = new THREE.AnimationMixer(root), actions = {};
  for (const clip of e.gltf.animations) actions[clip.name] = mixer.clipAction(clip);
  const gl = { mixer, actions, current: null, root };
  mixer.addEventListener('finished', (ev) => { if (gl.onceDone && ev.action === gl.actions[gl.current]) { const back = gl.onceDone; gl.onceDone = null; playOn(gl, back, {}); } });
  return gl;
}
export function addInk(o) {
  const ol = o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry, uniOutline()) : new THREE.Mesh(o.geometry, uniOutline());
  if (o.isSkinnedMesh) ol.bind(o.skeleton, o.bindMatrix);
  ol.frustumCulled = false; ol.position.copy(o.position); ol.quaternion.copy(o.quaternion); ol.scale.copy(o.scale); ol.userData.ink = true; o.parent.add(ol); return ol;
}
/* a model at once: an empty holder that fills in when its file has arrived.
   holder.userData.ready is a Promise; opts: { shadow, ink, onReady(holder, gl) } */
export function sculpt(url, colours = {}, opts = {}) {
  const holder = new THREE.Group(), e = fetchModel(url), tag = JSON.stringify(colours);
  const put = () => {
    const gl = instantiate(url, e, colours, tag, opts); holder.add(gl.root); holder.userData.gl = gl;
    const info = e.gltf.scene.userData?.unis; if (info) try { holder.userData.info = JSON.parse(info); } catch (err) { }
    const want = holder.userData.wantAnim; holder.userData.wantAnim = null;
    if (!(want && playOn(gl, want[0], want[1] || {}))) playOn(gl, 'Idle');
    gl.mixer.update(Math.random() * 2); opts.onReady?.(holder, gl); return holder;
  };
  if (e.gltf) { put(); holder.userData.ready = Promise.resolve(holder); } else holder.userData.ready = e.p.then(put, () => holder);
  return holder;
}

/* ---------- clips ---------- */
const LIVE = new Set();
function playOn(gl, name, { once = false, fade = .18, then = 'Idle', timeScale = 1 } = {}) {
  const next = gl.actions[name]; if (!next) return false;
  const cur = gl.actions[gl.current]; if (cur === next && !once) { cur.timeScale = timeScale; return true; }
  next.reset(); next.timeScale = timeScale; next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); next.clampWhenFinished = once;
  next.enabled = true; next.setEffectiveWeight(1); if (cur && cur !== next) next.crossFadeFrom(cur, fade, false);
  next.play(); gl.current = name; gl.onceDone = once && then && gl.actions[then] ? then : null; LIVE.add(gl); return true;
}
export function playAnim(model, name, opts) {
  const ud = model?.userData; if (!ud) return false;
  if (!ud.gl) { ud.wantAnim = [name, opts]; return false; }
  if (!opts?.once && ud.gl.current === name) { LIVE.add(ud.gl); if (opts?.timeScale) ud.gl.actions[name].timeScale = opts.timeScale; return true; }
  return playOn(ud.gl, name, opts);
}
const inScene = (o) => { let n = 0; while (o && n++ < 40) { if (o.isScene) return o.userData.asleep !== true; o = o.parent; } return false; };
/* the main loop calls this once a frame */
export function tickAnims(dt) {
  for (const gl of LIVE) { if (inScene(gl.root)) { gl.mixer.update(Math.min(.1, dt)); gl.idle = 0; } else if ((gl.idle = (gl.idle || 0) + dt) > 20) LIVE.delete(gl); }
}
