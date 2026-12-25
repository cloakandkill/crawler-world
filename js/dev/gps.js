/* DEVMODE: a pretend GPS. The browser's own location is swapped for one that walks where you tap, so everything after it
   (smoothing, stamina, chases, the "too fast" pause) is the real thing. */
import { routeTo } from '../map/path.js'; import { dist } from '../util.js';
let real = null, timer = 0, D = null, here = null, route = [], cbs = new Map(), n = 0; const O = { kmh: 5, acc: 8 };
export const set = (o) => Object.assign(O, o);
const fix = (kmh = 0) => { const g = D.WM.toGeo(here[0], here[1]), w = O.acc / 4 / 111000; return { coords: { latitude: g.lat + (Math.random() - .5) * w, longitude: g.lon + (Math.random() - .5) * w, accuracy: O.acc, speed: kmh / 3.6 }, timestamp: Date.now() }; };
function step() { let left = O.kmh / 3.6, went = 0; while (left > .01 && route.length) { const [x, z] = route[0], d = dist(here[0], here[1], x, z); if (d <= left) { here = [x, z]; route.shift(); left -= d; went += d; } else { here = [here[0] + (x - here[0]) / d * left, here[1] + (z - here[1]) / d * left]; went += left; left = 0; } } const p = fix(went * 3.6); for (const f of cbs.values()) f(p); }
const tap = (p) => { route = routeTo(here[0], here[1], p.x, p.z).map((q) => [...q]); D.sfx('tap'); return true; };
const moved = (dx, dz) => { if (here) { here[0] += dx; here[1] += dz; } for (const p of route) { p[0] += dx; p[1] += dz; } };
export async function start(d) {
  D = d; if (D.pretend) return; D.hadGps = D.ME.gps.on; D.from ||= [D.ME.lat, D.ME.lon]; here = [D.ME.x, D.ME.z]; route = []; D.W.stopGps(); if (!start.on) { start.on = true; D.ME.onShift.push(moved); }
  real = Object.getOwnPropertyDescriptor(navigator, 'geolocation') || null; Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { watchPosition: (f) => { cbs.set(++n, f); f(fix()); return n; }, clearWatch: (i) => cbs.delete(i), getCurrentPosition: (f) => f(fix()) } });
  D.pretend = true; D.g.onGround = tap; timer = setInterval(step, 1000); await D.W.startGps();
}
export function off(d) { D = d; if (!D.pretend) return; clearInterval(timer); D.W.stopGps(); cbs.clear(); if (real) Object.defineProperty(navigator, 'geolocation', real); else delete navigator.geolocation; D.pretend = false; if (D.g.onGround === tap) D.g.onGround = null; if (D.ME.tooFast) { D.ME.tooFast = false; D.emit('walk.resumed'); } if (D.hadGps) D.W.startGps(); }
