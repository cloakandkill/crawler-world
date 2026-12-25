/* The game's own code without a screen, for tests that walk around (tools/tap_test.mjs).
   Node 20 or newer. `boot(town)` gives the parts, standing in a made-up town. */
import path from 'node:path'; import { register } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), get = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
register('data:text/javascript,' + encodeURIComponent(`const T = ${JSON.stringify(pathToFileURL(ROOT + '/vendor/three/').href)}; export async function resolve(s, c, n) { if (s === 'three') return { url: T + 'three.module.min.js', shortCircuit: true }; if (s.startsWith('three/addons/')) return { url: T + 'addons/' + s.slice(13), shortCircuit: true }; return n(s, c); }`));
/* a page that isn't there: enough of one for the files to load */
export const ghost = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'length' ? 0 : k === 'then' ? undefined : k in t ? t[k] : (t[k] = ghost())), set: (t, k, v) => { t[k] = v; return true; }, apply: () => ghost(), construct: () => ghost() });
const set = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
export const phone = { sendFix: null };   // sendFix({ coords }) once walk.js asked for GPS
export async function boot(town = 'demo', loader = null) {
  set('window', globalThis); set('document', Object.assign(ghost(), { hidden: false, querySelector: () => null, querySelectorAll: () => [], getElementById: () => ghost() })); set('localStorage', { getItem: () => null, setItem() { }, removeItem() { } }); set('location', { search: '', protocol: 'http:', hostname: 'x', href: 'http://x/' }); set('addEventListener', () => { }); set('navigator', { geolocation: { watchPosition: (ok) => { phone.sendFix = ok; return 1; }, clearWatch() { } } }); set('matchMedia', () => ({ matches: false })); set('innerWidth', 390); set('innerHeight', 800); set('devicePixelRatio', 1); set('requestAnimationFrame', () => 0);
  const warn = console.warn; console.warn = (...a) => { if (!/toNonIndexed/.test(String(a[0]))) warn(...a); };
  const { S } = await get('js/core/save.js'), { WM } = await get('js/map/worldmap.js'), T = await get('js/map/demo-town.js'), THREE = await import('three'), W = await get('js/walk.js'), PATH = await get('js/map/path.js'), LOOKS = (await get('content/looks.js')).default, SET = (await get('content/settings.js')).default; console.warn = warn;
  WM.loader = loader || (async (z, x, y) => (town === 'old' ? T.oldTownTile : town === 'bridges' ? T.bridgesTile : T.demoTile)(z, x, y)); WM.attach(new THREE.Scene()); S.floor.number = 1;
  return { S, WM, W, ME: W.ME, PATH, SET, THREE, LOOKS };
}
/* the same "random" numbers every run */
export const dice = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
