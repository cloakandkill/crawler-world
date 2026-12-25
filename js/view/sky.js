/* The sky: a painted dome. Colours, clouds, ring and rays per look in content/looks.js */
import * as THREE from 'three';
export class Sky {
  constructor(scene) {
    this.u = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cl: { value: 0 }, ring: { value: 0 }, rays: { value: 0 }, ink: { value: new THREE.Color('#ffb71a') }, haze: { value: new THREE.Color() }, soft: { value: 0 }, t: { value: 0 }, sun: { value: new THREE.Vector3(0, 1, 0) }, px: { value: 5 } };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: this.u, vertexShader: 'varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); }', fragmentShader: `
varying vec3 d; uniform vec3 top, mid, low, ink, sun, haze; uniform float soft, cl, ring, rays, t, px;
float h(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
float fb(vec2 p) { return n(p) * .55 + n(p * 2.1 + 3.) * .28 + n(p * 4.3 + 7.) * .17; }
void main() { vec3 v = normalize(d); float y = max(0., v.y); vec3 c = mix(low, mid, smoothstep(0., .26, y)); c = mix(c, top, smoothstep(.2, .75, y));
  float a = atan(v.x, -v.z);
  if (rays > .01) { float r = abs(fract(a * 26. / 6.28318 + t * .012) - .5) * 2.; float e = .02 / max(.1, 1. - y); c = mix(c, ink, smoothstep(.5 - e, .5 + e, r) * rays * smoothstep(.62, .02, y) * .55); }
  if (cl > .01 && v.y > .005) { vec2 q = v.xz / (v.y + .22) * 1.5; float f = fb(q + t * .008), g = fb(q + vec2(.1, .16) + t * .008); float k = smoothstep(.5, .57, f); vec3 lit = mix(mix(mid, vec3(1.), .8), mix(mid, low, .5), smoothstep(-.06, .1, g - f + .02)); c = mix(c, lit, k * cl * smoothstep(.0, .12, v.y)); }
  if (ring > .01) {   // the broadcast ring: a band of gantries and lamps across the whole sky
    vec3 ax = normalize(vec3(.35, .55, .76)); float b = dot(v, ax) - .32, w = fwidth(b) * 1.2 + .0008; vec3 s = normalize(cross(ax, vec3(0., 1., 0.))), z = cross(ax, s); float ang = atan(dot(v, s), dot(v, z)) * 26.;
    float band = smoothstep(.03 + w, .03 - w, abs(b)), edge = smoothstep(.0035 + w, .0035, abs(abs(b) - .03)), strut = smoothstep(.12, .06, abs(fract(ang) - .5)) * band, lamp = smoothstep(.16, .05, length(vec2(fract(ang * .5) - .5, b * 14.)));
    c = mix(c, top * .35, band * .75 * ring); c = mix(c, ink, (edge + strut * .5) * ring * .8); c += ink * lamp * ring * (.6 + .5 * step(.5, fract(h(vec2(floor(ang * .5), 3.)) + t * .4))); }
  if (soft > 0.) c = mix(haze, c, smoothstep(.0, soft, v.y));   // melts into the fog at the horizon
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}` });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(10, 40, 24), m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -100; scene.add(this.mesh); m.userData.keep = true;
  }
}
