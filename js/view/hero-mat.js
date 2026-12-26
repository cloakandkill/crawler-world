/* =====================================================================
   HOW HEROES ARE SHADED: hard comic light, print dots, ink hatching in the
   dark parts, a hot edge on the sunny side and a cold one on the other.
   Everything a designer may want to turn is in HERO_INK.
   Surface feel, fabric patterns and dirt are drawn here too; which one a
   piece uses is in its file, which pattern a player picked in their look.
   ===================================================================== */
import * as THREE from 'three'; import THEME from '../../content/theme.js'; import { DOTS, DOTS_HEAD } from './dots.js'; import { UNI_FRAG_HEAD } from './models.js';
export const HERO_INK = {
  light: { tones: ['#4a3160', '#8a6fa6', '#f1e6ee', '#ffffff'], steps: [.3, .56, .8], soft: .03, fill: .78 },   // shadow to light, where each step is (0 to 1), how soft; fill = light that comes from everywhere
  hatch: .85,          // 0 to 1: ink lines in the darkest shade
  hatchFrom: .5,       // how dark it has to be before they start (higher = more lines)
  hot: ['#ffc46a', .85], cold: ['#4fd8ff', .6],   // the two edge lights and how strong they are
  outline: .0115,      // the black line round a hero, in model units
  skinGlow: 1,         // warm blood in the shadows of skin
};
const f = (x) => (+x).toFixed(3), lin = (h) => { const c = new THREE.Color(h); return `vec3(${f(c.r)},${f(c.g)},${f(c.b)})`; };
const VERT = `attribute vec4 cA, cB, aS; attribute vec2 aF; varying vec4 vA, vB, vS; varying vec2 vF; varying vec3 vRest, vRestN, uUp;\n`;
/* flat coordinates -> place on the two drawn pictures (js/customize/skinart.js uses the same numbers) */
export const ATLAS = { w: 1024, h: 1536, scale: 560, torso: [0, 0, 880, 504], armL: [0, 512], armR: [264, 512], legL: [528, 512], legR: [772, 512], print: [0, 1024, 880, 504] };
const FRAG = `uniform sampler2D tFace, tSkin; uniform vec4 uTile; uniform vec4 uPat[8]; uniform float uGrime, uGore; uniform vec3 uGrimeC; varying vec4 vA, vB, vS; varying vec2 vF;
vec3 toLin(vec3 c) { return c * (c * (c * .305306011 + .682171111) + .012522878); }
vec4 over(vec4 t) { return vec4(toLin(t.rgb / max(t.a, .004)), t.a); }
float band(float x, float w, float a) { float d = abs(fract(x) - .5), e = max(fwidth(x), .001); return smoothstep(w * .5 + e, w * .5 - e, d) * a; }
/* patterns: how much of the second colour (0 to 1), p in model units */
float pattern(float id, vec2 p) {
  if (id < .5) return 0.;
  if (id < 1.5) return band(p.y * 9., .5, 1.);                                                                      // 1 stripes across
  if (id < 2.5) return band(p.x * 11., .42, 1.);                                                                    // 2 stripes down
  if (id < 3.5) return band(p.x * 17., .1, 1.);                                                                     // 3 pinstripes
  if (id < 4.5) { float a = band(p.x * 6., .42, .5) + band(p.y * 6., .42, .5); return max(a, max(band(p.x * 6. + .5, .07, .9), band(p.y * 6. + .5, .07, .9))); }   // 4 plaid
  if (id < 5.5) { vec2 q = floor(p * 11.); return mod(q.x + q.y, 2.); }                                             // 5 checks
  if (id < 6.5) { vec2 q = p * 9.; q.x += .5 * mod(floor(q.y), 2.); float r = length(fract(q) - .5), e = fwidth(q.y) + .01; return smoothstep(.27 + e, .27 - e, r); }    // 6 dots
  if (id < 7.5) { float a = uN(p * 7. + 3.) + uN(p * 15.) * .35; return a > .86 ? 1. : a > .62 ? .55 : 0.; }          // 7 camouflage
  if (id < 8.5) { vec2 q = p * 8.; vec2 c = floor(q); float r = 9.; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { vec2 g = c + vec2(float(i), float(j)); vec2 o = vec2(uH(g), uH(g + 7.)); r = min(r, length(q - g - o)); } return smoothstep(.22, .27, r) * smoothstep(.46, .41, r); }   // 8 leopard
  if (id < 9.5) { float r = length(p - vec2(.05, 1.6)), a = atan(p.y - 1.6, p.x - .05); return .5 + .5 * sin(a * 3. + r * 22. + uN(p * 6.) * 2.5); }          // 9 tie-dye
  if (id < 10.5) { vec2 q = p * vec2(6.5, 4.6); q = vec2(q.x + q.y, q.x - q.y); vec2 g = abs(fract(q) - .5); float d = mod(floor(q.x) + floor(q.y), 2.); return max(d * .75, smoothstep(.03, .01, abs(fract(q.x + .5) - .5)) * .9); }                         // 10 argyle
  if (id < 11.5) { vec2 q = p * 10.; vec2 c = floor(q); vec2 g = fract(q) - .5; g.x = abs(g.x); float t = step(.55, uH(c)); return t * step(abs(g.y), .13) * step(g.x, .42) + (1. - t) * step(abs(g.x), .13) * step(abs(g.y), .42); }            // 11 terrazzo dashes
  if (id < 12.5) { float z = abs(fract(p.x * 7.) - .5) * .9; return band(p.y * 7. + z, .42, 1.); }                    // 12 zigzag
  if (id < 13.5) { vec2 q = p * 6.; q.x += .5 * mod(floor(q.y), 2.); vec2 c = floor(q), g = fract(q) - .5; float a = atan(g.y, g.x) + uH(c) * 6.; float r = length(g); return smoothstep(.02, -.02, r - .2 - .11 * abs(sin(a * 2.5))) * step(.05, r); }  // 13 flowers
  if (id < 14.5) { float v = abs(uN(p * 6.) - .5); return smoothstep(.05, .02, v); }                                 // 14 marble cracks
  if (id < 15.5) return smoothstep(1.75, 1.05, p.y);                                                                // 15 fade
  if (id < 16.5) { vec2 q = p * 13.; vec2 c = floor(q); return step(.78, uH(c)) * step(length(fract(q) - .5), .34); }  // 16 splatter
  if (id < 17.5) { vec2 q = p * 5.; q.x += .5 * mod(floor(q.y), 2.); vec2 g = abs(fract(q) - .5); return smoothstep(.02, -.01, g.x + g.y - .2); }      // 17 diamonds
  if (id < 18.5) { vec2 q = p * vec2(15., 17.); float r = 0.; for (int i = 0; i < 2; i++) { vec2 a = q + vec2(0., float(i)); a.x += .5 * mod(floor(a.y), 2.); vec2 g = vec2(fract(a.x) - .5, fract(a.y) + float(1 - i) * 1. - float(i) * 0.); g.y = fract(a.y) + (i == 0 ? 0. : -1.) + .15; float d = length(g * vec2(1., .82)), e = fwidth(q.y) + .02; if (i == 1 && d > .62) continue; if (i == 1 || r == 0.) r = max(r, smoothstep(.5 - e, .56, d) * smoothstep(.62 + e, .58, d)); } return r; }   // 18 scales
  if (id < 19.5) { vec2 q = p * 34.; q.x += .5 * mod(floor(q.y), 2.); vec2 g = fract(q) - .5; float d = length(g * vec2(1., 1.25)), e = fwidth(q.y) * .7; float near = smoothstep(.9, .35, e); return mix(.42, smoothstep(.3 - e, .24, d) + smoothstep(.44, .5 + e, d) * .8, near); }             // 19 chain mail
  vec2 q = p * vec2(9., 7.); q = vec2(q.x + q.y, q.x - q.y); vec2 g = abs(fract(q) - .5); float e = fwidth(q.x) + .01; return smoothstep(.44 - e, .47, max(g.x, g.y)) * .9;                                              // 20 quilting
}
`;
let RAMP = null;
function ramp() {
  if (RAMP) return RAMP; const L = HERO_INK.light, n = 128, d = new Uint8Array(n * 4), rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5), 16)]; for (let i = 0; i < n; i++) { const t = i / (n - 1); let v = rgb(L.tones[0]); L.steps.forEach((x, k) => { const m = Math.max(0, Math.min(1, (t - x + L.soft) / (2 * L.soft))), s = m * m * (3 - 2 * m), c = rgb(L.tones[k + 1]); v = v.map((a, j) => a + (c[j] - a) * s); }); d.set([...v.map(Math.round), 255], i * 4); }
  RAMP = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); RAMP.minFilter = RAMP.magFilter = THREE.LinearFilter; RAMP.colorSpace = THREE.SRGBColorSpace; RAMP.needsUpdate = true; RAMP.userData.keep = true; return RAMP;
}
export function heroMat() {
  const L = HERO_INK, m = new THREE.MeshToonMaterial({ gradientMap: ramp() }); m.userData.hero = true;
  m.uniformsHero = { tFace: { value: null }, tSkin: { value: null }, uTile: { value: new THREE.Vector4(0, 2 / 3, .5, 1 / 3) }, uPat: { value: Array.from({ length: 8 }, () => new THREE.Vector4(1, 1, 1, 0)) }, uGrime: { value: 0 }, uGore: { value: 0 }, uGrimeC: { value: new THREE.Color('#4a3428') } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, m.uniformsHero, DOTS); sh.vertexShader = VERT + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vA = vec4(cA.rgb * (cA.rgb * (cA.rgb * .305306011 + .682171111) + .012522878), floor(cA.a * 255. + .5)); vB = vec4(cB.rgb * (cB.rgb * (cB.rgb * .305306011 + .682171111) + .012522878), floor(cB.a * 255. + .5)); vS = vec4(aS.x * 2. - 1., aS.y, floor(aS.zw * 255. + .5)); vF = aF * 8.; vRest = position; vRestN = normal; uUp = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);`);
    sh.fragmentShader = DOTS_HEAD + UNI_FRAG_HEAD.replace('varying vec4 vC2; varying vec3 vSurf; ', '') + FRAG + sh.fragmentShader
      .replace('#include <color_fragment>', `float uw = max(fwidth(vS.x) * .8, .004), uk = smoothstep(-uw, uw, vS.x), uM = uk > .5 ? vA.a : vB.a; float rg = floor(vS.z + .5), noPat = step(7.5, rg); rg = mod(rg, 8.); float gi = floor(vS.w + .5);
 vec3 uC = mix(vB.rgb, vA.rgb, uk); vec2 P2 = vF; bool skin = uM > 14.5 && uM < 15.5 && gi < .5;
 if (noPat < .5 && gi > .5) { vec4 pt = uPat[int(gi)]; float k = pattern(pt.w, P2); if (pt.w > .5 && uk > .5) uC = mix(uC, pt.rgb, k); }
 ${/* denim, leather and the rest */''}
 float dt = 0.; if (uM > 17.5 && uM < 18.5) { dt = (uN(P2 * vec2(190., 26.)) - .5) * .16 + (uN(P2 * 9.) - .5) * .2; } else if (uM > 21.5 && uM < 22.5) dt = (uN(P2 * 14.) - .5) * .06; else if (uM > 22.5) dt = (step(.5, fract(P2.x * 24. + floor(P2.y * 30.) * .5)) - .5) * .16; else if (uM > 8.5 && uM < 9.5) dt = (uN(P2 * 90.) - .5) * .05; else if (uM > 15.5 && uM < 16.5) dt = (uN(P2 * 34.) - .5) * .12 - smoothstep(.62, .78, uN(P2 * 8. + 3.)) * .1; else if (uM < 14.5 || uM > 15.5) dt = uDetail(uM);
 uC *= 1. + dt;
 if (skin && rg < .5) { vec2 q = vec2(P2.x / .72 + .5, (P2.y - 2.06) / .48); if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec4 t = over(texture2D(tFace, uTile.xy + q * uTile.zw)); uC = mix(uC, t.rgb, t.a); } }
 else if (skin || (gi > .5 && gi < 2.5 && rg > .5 && rg < 1.5)) { vec2 o; bool ok = true; float S = ${f(ATLAS.scale)};
  if (rg < 1.5) { o = vec2((P2.x + .7854) * S, (2. - P2.y) * S); if (gi > .5) { o.y += ${f(ATLAS.print[1])}; ok = gi < 1.5 || abs(P2.x) > .3927; } ok = ok && P2.y > 1.1 && P2.y < 2.; }
  else if (rg < 3.5) { o = vec2((P2.x + .2356) * S + (rg < 2.5 ? ${f(ATLAS.armL[0])} : ${f(ATLAS.armR[0])}), P2.y * S * .9 + ${f(ATLAS.armL[1])}); ok = P2.y > 0.; }
  else { o = vec2((P2.x + .3142) * S * .69 + (rg < 4.5 ? ${f(ATLAS.legL[0])} : ${f(ATLAS.legR[0])}), (1.19 - P2.y) * S * .74 + ${f(ATLAS.legL[1])}); ok = P2.y < 1.17; }
  if (ok) { vec4 t = over(texture2D(tSkin, vec2(o.x / ${f(ATLAS.w)}, 1. - o.y / ${f(ATLAS.h)}))); uC = mix(uC, t.rgb, t.a); } }
 if (uGrime > 0. && !(uM > 18.5 && uM < 19.5)) { float low = rg > 3.5 ? smoothstep(1.1, .0, vRest.y) : rg > 1.5 ? .35 + .3 * smoothstep(.2, .9, P2.y) : rg < .5 ? .28 : .42; float n = uN(P2 * 5. + rg * 3.) * .6 + uN(P2 * 17.) * .3 + (1. - vS.y) * .35; float g = smoothstep(1.12 - uGrime * (.35 + low * .75), 1.22 - uGrime * (.35 + low * .75) + .12, n + low * .28); uC = mix(uC, uGrimeC * (.6 + .5 * uN(P2 * 40.)), g * .72); }
 diffuseColor.rgb *= uC;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 float uAO = smoothstep(.0, .95, vS.y); bool human = uM > 14.5 && uM < 15.5; vec3 uCr = mix(human ? vec3(.62, .4, .38) : vec3(.36, .3, .46), vec3(1.), uAO); reflectedLight.directDiffuse *= uCr; reflectedLight.indirectDiffuse *= uCr * ${f(L.light.fill)};
 if (human) { float uL = dot(reflectedLight.directDiffuse, vec3(.33)) / max(.02, dot(diffuseColor.rgb, vec3(.33))); reflectedLight.directDiffuse *= mix(vec3(1.2, .95, .88), vec3(1.), smoothstep(.12, .42, uL)); }`)
      .replace('#include <opaque_fragment>', `{ vec3 uV = normalize(vViewPosition); float nv = clamp(dot(normal, uV), 0., 1.), uF = 1. - nv; float lit = dot(outgoingLight, vec3(.3, .55, .15)) / max(.02, dot(diffuseColor.rgb, vec3(.3, .55, .15)));
 float dark = smoothstep(${f(L.hatchFrom)}, .16, lit) ; float hx = (vF.x + vF.y * .8) * 95., hw = fwidth(hx); float line = smoothstep(.5 + hw, .5 - hw, abs(fract(hx) - .5) * 2. / max(.05, dark * 1.05)) * step(.12, dark) * smoothstep(1.1, .5, hw);
 outgoingLight = printDots(outgoingLight, diffuseColor.rgb, human ? .55 : .75); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.2, .15, .24), line * ${f(L.hatch)} * (rg < .5 && human ? .38 : .8));
 float sideL = smoothstep(.1, .7, dot(normal.xy, normalize(vec2(-.8, .5)))), sideR = smoothstep(.15, .75, dot(normal.xy, normalize(vec2(.95, .1)))); float edge = smoothstep(.62, .7, uF + uDetail(uM) * .3) * smoothstep(.2, .6, uAO);
 outgoingLight += (diffuseColor.rgb * .8 + .16) * ${lin(L.hot[0])} * edge * sideL * ${f(L.hot[1])}; outgoingLight += (diffuseColor.rgb * .7 + .14) * ${lin(L.cold[0])} * edge * sideR * ${f(L.cold[1])};
 vec3 uHv = normalize(uV + normalize(vec3(-.35, .8, .5))); float uS = pow(clamp(dot(normal, uHv), 0., 1.), 60.); float uG = (uM > 6.5 && uM < 7.5) || (uM > 19.5 && uM < 21.5) ? 1. : (uM > 5.5 && uM < 6.5) ? .8 : (uM > 15.5 && uM < 16.5) ? .42 : (uM > 21.5 && uM < 22.5) ? .3 : (uM > 10.5 && uM < 11.5) ? .25 : human ? .03 : 0.; outgoingLight += smoothstep(.35, .6, uS) * uG * .75;
 if (uM > 5.5 && uM < 6.5) outgoingLight *= .8 + .45 * smoothstep(.1, .9, uN(vec2(normal.y * 4. + normal.x * 2., 3.)));
 if (uM > 5.5 && uM < 6.5) { vec3 uR = reflect(-uV, normal); float sky = smoothstep(.3, .36, uR.y), low = smoothstep(-.42, -.24, uR.y) - smoothstep(.0, .14, uR.y); outgoingLight = outgoingLight * (1. - .5 * low - .18 * smoothstep(-.3, -.5, uR.y)) + vec3(.1, .12, .16) * sky; }
 if (uM > 18.5 && uM < 19.5) outgoingLight = diffuseColor.rgb * (1.15 + .5 * nv);
 if (uM > 11.5 && uM < 12.5) { vec3 uT = normalize(uUp - normal * dot(uUp, normal) + 1e-4), uHh = normalize(uV + normalize(uUp * 1.15 + uV * .55)); float uTH = dot(uT, uHh) + uDetail(12.) * .55, uB = pow(sqrt(max(0., 1. - uTH * uTH)), 26.); outgoingLight += (diffuseColor.rgb * 1.1 + .018) * smoothstep(.45, .8, uB) * clamp(nv * 1.6 - .25, 0., 1.) * uAO * .5; } }
 #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'cw-hero-2'; return m;
}
let INK = null;
export function heroOutline() {
  if (INK) return INK; const m = INK = new THREE.MeshBasicMaterial({ color: THEME.outline.colour, side: THREE.BackSide }); m.userData.keep = true;
  m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute vec4 cA, aS; varying vec3 vInk;\n' + sh.vertexShader.replace('#include <project_vertex>', `vec3 iN = normalize(normalMatrix * objectNormal); vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.); float face = step(abs(cA.a * 255. - 15.), .5) * step(aS.w * 255., .5) * step(mod(floor(aS.z * 255. + .5), 8.), .5) * smoothstep(.06, .13, position.z); /* a face gets a thin outer line and none between nose and cheek */ float sc = length(modelViewMatrix[1].xyz), fine = step(31.5, aS.z * 255.), wide = mix(1., .72, face) * mix(1., .6, fine) * max(${HERO_INK.outline.toFixed(4)} * sc, -mvPosition.z * .00115); mvPosition.xyz += iN * wide * (.75 + .5 * aS.y) * step(mod(floor(aS.z * 255. + .5), 32.), 15.5); vInk = cA.rgb * cA.rgb; gl_Position = projectionMatrix * mvPosition; { vec4 q = projectionMatrix * (mvPosition - vec4(0., 0., wide * 1.5 + (face * .075 + fine * .02) * sc, 0.)); gl_Position.z = q.z / q.w * gl_Position.w; }`); sh.fragmentShader = 'varying vec3 vInk;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, vInk * .22, .2);'); };
  m.customProgramCacheKey = () => 'cw-hero-ink-3'; return m;
}
