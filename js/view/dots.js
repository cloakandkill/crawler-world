/* Print dots: the shaded side of anything gets the black dots of a cheap comic print.
   How strong and how big: content/theme.js, `print.dots` and `print.dotSize`. */
import THEME from '../../content/theme.js';
export const DOTS = { uDots: { value: THEME.print.dots }, uDotPx: { value: THEME.print.dotSize * (globalThis.devicePixelRatio || 1) } };
export const DOTS_HEAD = `uniform float uDots, uDotPx;
vec3 printDots(vec3 lit, vec3 base, float amount) {
  float l = dot(lit, vec3(.3, .55, .15)) / max(.015, dot(base, vec3(.3, .55, .15))); float dark = smoothstep(.95, .3, l) * amount * uDots; if (dark < .01) return lit;
  vec2 p = mat2(.7071, -.7071, .7071, .7071) * gl_FragCoord.xy / uDotPx; float r = length(fract(p) - .5), R = .16 + .4 * dark, w = .75 / uDotPx + .04;
  return lit * mix(1., .5, smoothstep(R + w, R - w, r) * min(1., dark * 1.6));
}
`;
