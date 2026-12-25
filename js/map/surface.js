/* =====================================================================
   SURFACES: how the map's ground, walls, roofs and trees are painted, and
   the collapse itself.
   Everything is drawn by two materials (flat ground, standing things). A
   look (content/looks.js) only changes colours and the `stone` switch.

   THE COLLAPSE. Each building, tree, lamp and car carries its own middle
   (aC), so the shader can move it as one thing: tremble, get lifted by the
   wave, stretch, slam flat, bounce. The wave starts `from` away and closes
   in on uCtr; hitAt() says when it reaches a spot. FLAT below drives it.
   ===================================================================== */
import SET from '../../content/settings.js';
import * as THREE from 'three';
import { DOTS, DOTS_HEAD } from '../view/dots.js';

export const FLAT = {
  uCtr: { value: new THREE.Vector3() },    // where the wave ends (you)
  uClock: { value: -99 },                  // seconds since it started; big = all flat; -99 = off
  uSpan: { value: 7 },                     // how long it takes to reach you
  uFrom: { value: 100 },                   // how far away it starts (3D units)
  uHeave: { value: 1 }, uCalm: { value: 0 },
  uAsh: { value: new THREE.Color('#8c7f9c') }, uHot: { value: new THREE.Color('#ff7a3c') },
};
const T = { uTime: { value: 0 }, uStone: { value: 0 }, uNoise: { value: null }, uSlab: { value: null }, uBrick: { value: null }, uPaint: { value: new THREE.Color('#ffffff') } };
export const TIME = T.uTime;
/* seconds after the start when the wave reaches something `d` 3D units from you (same sum as in the shader) */
export const hitAt = (d) => FLAT.uSpan.value * (1 - Math.min(1, Math.max(0, d / FLAT.uFrom.value)) ** .625);
export function flatOff() { FLAT.uClock.value = -99; }
export function flatDone() { FLAT.uClock.value = 999; }

/* ---------- painted textures (made once, tile seamlessly) ---------- */
function canvas(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData.keep = true; return t; }
function noiseTexture() {
  const N = 128, lay = (cells, seed) => { const g = []; let s = seed; for (let i = 0; i < cells * cells; i++) { s = (s * 16807) % 2147483647; g.push(s / 2147483647); } return (x, y) => { const u = x / N * cells, v = y / N * cells, i = Math.floor(u), j = Math.floor(v), f = u - i, h = v - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h), G = (p, q) => g[(q % cells) * cells + p % cells]; return (G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b; }; };
  const A = [4, 8, 16, 32].map((c, i) => lay(c, 91 + i * 7)), B = [8, 16, 32].map((c, i) => lay(c, 331 + i * 5)), C = [16, 32, 64].map((c, i) => lay(c, 771 + i * 3)), d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4; d[k] = 255 * (A[0](x, y) * .45 + A[1](x, y) * .28 + A[2](x, y) * .17 + A[3](x, y) * .1); d[k + 1] = 255 * (B[0](x, y) * .55 + B[1](x, y) * .3 + B[2](x, y) * .15); d[k + 2] = 255 * (C[0](x, y) * .5 + C[1](x, y) * .3 + C[2](x, y) * .2); d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
/* grey = height: joints dark, faces light, a lit top-left edge */
function slabs(n, rows, wobble, round) {
  return canvas(n, (c) => {
    c.fillStyle = '#4a4a4a'; c.fillRect(0, 0, n, n); seed = rows * 37;
    const h = n / rows.length;
    rows.forEach((cols, j) => { let x = (j % 2) * n / cols / 2; const w0 = n / cols, ws = Array.from({ length: cols }, () => w0 * (1 + (R() - .5) * wobble)), tot = ws.reduce((a, b) => a + b, 0); for (let i = 0; i < cols; i++) { const w = ws[i] * n / tot, g = 150 + R() * 62; for (const ox of [-n, 0, n]) { const X = x + ox + 3, Y = j * h + 3, W = w - 6, H = h - 6; c.fillStyle = `rgb(${g},${g},${g})`; c.beginPath(); c.roundRect ? c.roundRect(X, Y, W, H, round) : c.rect(X, Y, W, H); c.fill(); c.strokeStyle = `rgba(255,255,255,.35)`; c.lineWidth = 3; c.beginPath(); c.moveTo(X + 4, Y + H - 6); c.lineTo(X + 4, Y + 4); c.lineTo(X + W - 6, Y + 4); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.moveTo(X + W - 3, Y + 6); c.lineTo(X + W - 3, Y + H - 3); c.lineTo(X + 6, Y + H - 3); c.stroke(); for (let k = 0; k < 5; k++) { c.fillStyle = `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},${.05 + R() * .08})`; c.beginPath(); c.arc(X + R() * W, Y + R() * H, 2 + R() * 7, 0, 7); c.fill(); } } x += w; } });
  });
}
function textures() { if (T.uNoise.value) return; T.uNoise.value = noiseTexture(); T.uSlab.value = slabs(512, [3, 4, 3, 5], .5, 14); T.uBrick.value = slabs(512, [4, 4, 4, 4, 4, 4, 4, 4], .28, 9); }

/* ---------- the collapse, shared by the colour and the shadow pass ---------- */
const FLAT_HEAD = `uniform vec3 uCtr; uniform float uClock, uSpan, uFrom, uHeave, uCalm, uTime;
float hitAt(float d) { return uSpan * (1. - pow(clamp(d / uFrom, 0., 1.), .625)); }
`;
const FLAT_VERT = FLAT_HEAD + `uniform vec3 uP; uniform float uSink; attribute vec4 aC; varying float vFlat; varying float vSince;
vec3 collapse(vec3 p) {
  vFlat = 0.; vSince = -9.;
  if (uClock < -50.) {   // a low stone wall (seed 1 or more) drops into the floor when you come up to it, and rises again behind you
    if (aC.z >= 1. && uSink > 0.) { float a = distance((modelMatrix * vec4(aC.x, 0., aC.y, 1.)).xz, uP.xz), b = distance((modelMatrix * vec4(p.x, 0., p.z, 1.)).xz, uP.xz); p.y *= mix(.04, 1., smoothstep(uSink * .5, uSink, min(a, b))); }
    return p;
  }
  vec3 mid = (modelMatrix * vec4(aC.x, 0., aC.y, 1.)).xyz; float d = distance(mid.xz, uCtr.xz), t = uClock - hitAt(d) - aC.z * .28; vSince = t;
  vec2 q = p.xz - aC.xy; float k = 1., up = 0.;
  if (uCalm > .5) k = mix(1., .035, smoothstep(0., 2.6, t));
  else {
    float pre = smoothstep(-1.6, -.05, t) * step(t, .3);
    q += pre * .035 * vec2(sin(uTime * 71. + aC.z * 40.), cos(uTime * 63. + aC.z * 70.)); up += pre * .03 * abs(sin(uTime * 57. + aC.z * 20.));
    up += exp(-pow((t - .06) / .16, 2.)) * uHeave * (.55 + .5 * aC.z);
    if (t > 0.) {
      float a = clamp(t / .15, 0., 1.), b = clamp((t - .15) / .13, 0., 1.);
      k = mix(1., 1.32, a * (2. - a)); k = mix(k, .035, b * b); q *= mix(1., .86, a) ;
      if (t > .28) { float u = t - .28; k = .035 + .2 * exp(-u * 7.) * abs(sin(u * 17.)); }
      q *= mix(1., 1.34, b * b);
      float lean = (aC.z - .5) * .9 * a * (1. - b); q.x += p.y * lean; q.y += p.y * lean * .7;
    }
  }
  vFlat = 1. - k; p.xz = aC.xy + q; p.y = p.y * k + up; return p;
}
`;
const flatUniforms = (sh) => Object.assign(sh.uniforms, FLAT, { uTime: T.uTime, uP: PEEK.uP, uSink: { value: SET.walk.wallsSinkMetres * .2 } });

/* ---------- see-through walls between the camera and you ---------- */
export const PEEK = { uP: { value: new THREE.Vector3() }, uE: { value: new THREE.Vector3() }, uRad: { value: 3.2 } };

/* ---------- materials ---------- */
let MATS = null;
export function materials() {
  if (MATS) return MATS; textures();
  /* the ground: pat 0 plain, 1 water, 2 green, 3 road, 4 kerb, 5 painted marks, 6 path, 7 paved */
  const flat = new THREE.MeshLambertMaterial({ vertexColors: true, depthWrite: false });
  flat.onBeforeCompile = (sh) => {
    flatUniforms(sh); Object.assign(sh.uniforms, T, DOTS);
    sh.vertexShader = 'attribute float pat; varying float vPat; varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vPat = pat; vW = (modelMatrix * vec4(position, 1.)).xyz;');
    sh.fragmentShader = FLAT_HEAD + DOTS_HEAD + `uniform float uStone; uniform sampler2D uNoise, uSlab, uBrick; uniform vec3 uAsh, uHot; varying float vPat; varying vec3 vW; vec3 glowAdd;\n` + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
  vec2 g = vW.xz; float pt = floor(vPat + .5); vec3 n1 = texture2D(uNoise, g * .018).rgb, n2 = texture2D(uNoise, g * .11).rgb; float dist0 = length(g - uCtr.xz); vec3 cc = diffuseColor.rgb; glowAdd = vec3(0.); float near = 1. - smoothstep(45., 95., length(vW - cameraPosition));
  if (pt == 1.) {
    float w = texture2D(uNoise, g * .05 + vec2(uTime * .012, uTime * .009)).r + texture2D(uNoise, g * .043 - vec2(uTime * .011, -uTime * .007)).g; float l = smoothstep(.035, .0, abs(w - 1.02)) * near;
    cc *= .9 + .2 * n1.r; cc += l * mix(.32, .2, uStone); if (uStone > .5) glowAdd += diffuseColor.rgb * (.35 + .8 * l);
  } else if (uStone < .5) {
    if (pt == 3.) { cc *= .93 + .12 * n2.b + .06 * n1.r; }
    else if (pt == 4.) { vec2 s = abs(fract(g * 1.6) - .5); cc *= 1. - .1 * smoothstep(.45, .49, max(s.x, s.y)) * near; cc *= .95 + .08 * n2.g; }
    else if (pt == 6.) cc *= .9 + .2 * n2.b;
    else if (pt == 5.) cc *= .97;
    else { float gr = pt == 2. ? 1. : .75; cc *= 1. + gr * (.34 * (n1.r - .5) + .3 * (n2.g - .5) * (.4 + .6 * near)); cc = mix(cc, cc * vec3(1.1, 1.06, .74), gr * smoothstep(.52, .7, n1.g) * .5);
      if (pt == 2.) { float tuft = smoothstep(.66, .74, texture2D(uNoise, g * .42).b) * near; cc *= 1. - .16 * tuft; vec2 fc = floor(g * 1.7), ff = fract(g * 1.7) - .5; float r = fract(sin(dot(fc, vec2(12.9, 78.2))) * 43758.5); if (r > .93) { vec2 o = vec2(fract(r * 91.) - .5, fract(r * 57.) - .5) * .5; cc = mix(cc, r > .965 ? vec3(1., .93, .55) : vec3(1., .82, .9), smoothstep(.13, .08, length(ff - o)) * near); } } }
  } else {
    float s = pt == 3. || pt == 6. || pt == 4. ? texture2D(uSlab, g * .16).r : texture2D(uSlab, g * .095 + .31).r; float far = 1. - near * .85; s = mix(s, .66, far);
    cc *= .42 + .9 * s; cc *= .84 + .36 * n1.r;
    float moss = smoothstep(.5, .72, n1.g * .62 + n2.r * .4) * (pt == 2. ? 1. : pt == 3. || pt == 6. ? .3 : .55); cc = mix(cc, vec3(.13, .3, .17) * (.6 + s * .8), moss * .75);
    if (pt == 5.) glowAdd += diffuseColor.rgb * .5;
  }
  if (uClock > -50.) {
    float since = uClock - hitAt(dist0), ash = smoothstep(-.05, .7, since); vec3 a = uAsh * (.55 + .75 * dot(cc, vec3(.35, .5, .15))) * (.82 + .4 * n2.r); cc = mix(cc, a, ash * (pt == 1. ? .45 : .86));
    float v1 = texture2D(uNoise, g * .06).g, v2 = texture2D(uNoise, g * .055 + .37).r; float crack = smoothstep(.022, .0, abs(v1 - v2)) + .6 * smoothstep(.014, .0, abs(texture2D(uNoise, g * .13 + .2).r - .5));
    float ring = exp(-pow(since * 3.2, 2.)) * (1. - uCalm), cool = since > 0. ? exp(-since * .55) : 0.; glowAdd += uHot * (ring * (.35 + 1.6 * n2.r) + crack * (cool * 1.7 + ash * (.42 + .2 * sin(uTime * 1.3 + n1.r * 20.))) * (1. - uCalm * .7));
  }
  diffuseColor.rgb = cc;`)
      .replace('#include <opaque_fragment>', 'outgoingLight = printDots(outgoingLight, diffuseColor.rgb, .75 * near);\n outgoingLight += glowAdd;\n#include <opaque_fragment>');
  };
  /* standing things. aK = (metres along, height or metres across, kind): 0 house wall, 1 roof, 2 leaves, 3 plain, 4 glass, 5 glows, 6 stone wall, 7 stone top */
  const solid = new THREE.MeshLambertMaterial({ vertexColors: true });
  solid.onBeforeCompile = (sh) => {
    flatUniforms(sh); Object.assign(sh.uniforms, T, PEEK, DOTS);
    sh.vertexShader = FLAT_VERT + 'attribute vec3 aK; varying vec3 vK; varying vec3 vW; varying float vSeed; varying float vTall;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = collapse(vec3(position)); vK = aK; vSeed = aC.z; vTall = aC.w;
 if (aK.z > 1.5 && aK.z < 2.5 && uClock < -50.) { float sw = sin(uTime * 1.6 + aC.x * .7 + aC.y * .9) * .03 * position.y; transformed.x += sw; transformed.z += sw * .6; }
 vW = (modelMatrix * vec4(transformed, 1.)).xyz;`);
    sh.fragmentShader = FLAT_HEAD + DOTS_HEAD + `uniform float uStone; uniform sampler2D uNoise, uSlab, uBrick; uniform vec3 uAsh, uHot, uP, uE; uniform float uRad; varying vec3 vK; varying vec3 vW; varying float vSeed; varying float vTall; varying float vFlat; varying float vSince; vec3 glowAdd; float soft;
float bar(float x, float a, float b, float e) { return smoothstep(a - e, a + e, x) - smoothstep(b - e, b + e, x); }\n` + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  { vec3 ab = uP - uE; float t = clamp(dot(vW - uE, ab) / dot(ab, ab), 0., 1.); float r = length(vW - (uE + ab * t)); if (t < .965 && r < uRad && vW.y > .3) { float d = mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y) * 2., 4.); if (d < mix(3.6, .4, smoothstep(uRad * .72, uRad, r))) discard; } }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  float kd = floor(vK.z + .5); vec3 cc = diffuseColor.rgb; glowAdd = vec3(0.); vec3 n2 = texture2D(uNoise, vec2(vK.x + vSeed * 40., vK.y) * .12).rgb; float near = 1. - smoothstep(55., 110., length(vW - cameraPosition));
  if (kd == 0.) {                                  // a house wall: plinth, windows floor by floor, a cornice
    float fl = .72, u = vK.x / 3.1 + vSeed * 7., v = vK.y / fl, e = clamp(fwidth(u) * .8, .012, .2); vec2 c = vec2(fract(u), fract(v)); float cell = fract(sin(dot(floor(vec2(u, v)), vec2(12.9898, 78.233)) + vSeed * 9.) * 43758.5453);
    float room = step(vK.y + fl * .35, vTall) * step(.2, vK.y); float fr = bar(c.x, .2, .8, e) * bar(c.y, .24, .86, e), gl = bar(c.x, .27, .73, e) * bar(c.y, .31, .8, e) * (1. - bar(c.x, .48, .52, e)) ;
    cc *= .95 + .1 * n2.r; cc = mix(cc, mix(cc * 1.18 + .06, vec3(1.), .35), fr * room * near); vec3 pane = mix(vec3(.2, .36, .52), vec3(.55, .78, .9), clamp(c.y * 1.1 + (c.x - .5) * .5, 0., 1.)); if (cell > .72) pane = mix(vec3(1., .82, .48), pane, .25); cc = mix(cc, pane, gl * room * near);
    cc *= mix(.72, 1., smoothstep(0., .32, vK.y)); cc *= 1. - .2 * smoothstep(.1, .0, vTall - vK.y);
  } else if (kd == 1.) { float r = vK.y * 5.; float row = smoothstep(.0, .16, fract(r)) ; float til = smoothstep(.0, .12, fract(vK.x * 2.6 + floor(r) * .5)); cc *= mix(1., .8 + .2 * row * (.6 + .4 * til), near) * (.94 + .12 * n2.g); }
  else if (kd == 2.) { cc *= .82 + .34 * smoothstep(0., 2.4, vW.y) ; cc *= .88 + .26 * texture2D(uNoise, vW.xz * .3 + vW.y * .2).g; }
  else if (kd == 4.) cc *= .9;
  else if (kd == 5.) glowAdd += cc * 1.1;
  else if (kd == 6. || kd == 7.) { float s = kd == 6. ? texture2D(uBrick, vec2(vK.x * .055, vK.y * .33)).r : texture2D(uSlab, vW.xz * .13).r; s = mix(.66, s, .25 + .75 * near); vec3 m1 = texture2D(uNoise, vW.xz * .05 + vW.y * .08).rgb; cc *= .45 + .86 * s; cc *= .84 + .32 * m1.r; float moss = smoothstep(.54, .74, m1.g * .75 + n2.b * .3) * (kd == 7. ? .75 : .8 - .5 * smoothstep(.2, 1.2, vK.y)); cc = mix(cc, vec3(.15, .34, .18) * (.55 + .8 * s), moss * .7); if (kd == 6.) cc *= mix(.5, 1., smoothstep(0., .6, vK.y)); }
  if (uClock > -50.) { float ash = smoothstep(.1, 1., vFlat); vec3 a = uAsh * (.5 + .85 * dot(cc, vec3(.35, .5, .15))) * (.8 + .45 * n2.g); cc = mix(cc, a, ash * .42); float hot = vSince > 0. ? exp(-vSince * 1.5) * (1. - uCalm) : 0.; glowAdd += uHot * (hot * .85 * (.4 + n2.r) + exp(-pow(vSince * 5., 2.)) * .5 * (1. - uCalm)); }
  diffuseColor.rgb = cc;`)
      .replace('#include <opaque_fragment>', `{ vec3 vv = normalize(cameraPosition - vW); float up = clamp(normalize(cross(dFdx(vW), dFdy(vW))).y * .5 + .5, 0., 1.); if (vK.z > 1.5 && vK.z < 2.5) outgoingLight += diffuseColor.rgb * .22 * up; }
  outgoingLight = printDots(outgoingLight, diffuseColor.rgb, near); outgoingLight += glowAdd;\n#include <opaque_fragment>`);
  };
  solid.shadowSide = THREE.FrontSide;
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = (sh) => { flatUniforms(sh); sh.vertexShader = FLAT_VERT + sh.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = collapse(vec3(position));'); };
  for (const m of [flat, solid, depth]) m.userData.keep = true;
  return (MATS = { flat, casing: flat, fills: flat, solid, depth });
}
export function setStone(on) { T.uStone.value = on ? 1 : 0; }
export function setAsh(L) { if (L.ash) FLAT.uAsh.value.set(L.ash); if (L.hot) FLAT.uHot.value.set(L.hot); }
