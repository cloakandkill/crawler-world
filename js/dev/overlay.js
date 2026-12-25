/* DEVMODE: drawings and numbers over the map. Runs only while something here is switched on.
   Another system can add a layer: crawler.dev.LOOK.LAYERS.push({ id, name, about, draw(D, pen) }) before the menu opens.
   pen: line([[x, z], ...], colour, closed) · ring(x, z, metres, colour) · dot(x, z, colour) · text(x, height, z, 'words', colour), all in map metres */
import { el, root } from '../ui/ui.js'; import { WM, S as U } from '../map/worldmap.js'; import { ME } from '../walk.js'; import { sizeOf } from '../map/places.js'; import THINGS from '../../content/map-things.js'; import { girth } from '../floor.js'; import SET from '../../content/settings.js'; import { BUILD } from '../build.js'; import { S } from '../core/save.js'; import { ink } from '../../content/theme.js'; import { dist } from '../util.js'; import * as REP from './report.js';
const ON = new Set(); let D = null, cv = null, cx = null, going = false, box = null;
const M = 1 / U, SKIP = new Set(['id', 'type', 'level', 'x', 'z', 'hx', 'hz', 'tx', 'tz', 'ox', 'oz', 'lx', 'lz', 'born', 'face', 'route', 'dev']);
/* everything short that's worth knowing about a monster, whoever put it there */
const told = (o, deep = true) => Object.entries(o).filter(([k, v]) => !SKIP.has(k) && v != null && v !== false && v !== 0 && (typeof v !== 'object' || deep)).map(([k, v]) => (typeof v === 'object' ? (Array.isArray(v) ? '' : told(v, false)) : v === true ? k : `${k} ${typeof v === 'number' ? Math.round(v * 100) / 100 : String(v).slice(0, 22)}`)).filter(Boolean).join(' · ');
export const LAYERS = [
  { id: 'outlines', name: 'Outlines', about: 'The room each place and boss takes up, the metres kept free before its door, and how close you must be to touch it.', draw(D, pen) {
    pen.ring(ME.x, ME.z, SET.walk.reachMetres, ink('bone'));
    for (const p of D.FL.places) { if (p.d > 200 || !THINGS[p.kind]) continue; const T = sizeOf(p), a = p.turn || 0, s = Math.sin(a), c = Math.cos(a), [l, r, b, f] = T.box.map((v) => v * T.scale * M), at = (x, z) => [p.x + x * c + z * s, p.z - x * s + z * c], front = f + THINGS[p.kind].front; pen.line([at(l, f), at(l, front), at(r, front), at(r, f)], ink('acid')); pen.line([at(l, b), at(r, b), at(r, f), at(l, f)], p.colour, true); pen.text(p.x, 1, p.z, `${p.key} · size ${p.size ?? '?'} · ${Math.round(p.d)} m`, p.colour); }
    for (const m of D.FL.monsters) if (dist(m.x, m.z, ME.x, ME.z) < 160) pen.ring(m.x, m.z, m.boss ? girth(m.type) * (m.k || 1) * M : 3, ink(m.boss ? 'red' : 'orange'));
    for (const q of D.FL.quiet) pen.ring(q.x, q.z, q.r, ink('green')); } },
  { id: 'ground', name: 'Ground', about: 'Red: buildings and water. Cyan: streets and paths. Green: open ground, like parks.', draw(D, pen) {
    const step = 4, R = 60, x0 = Math.round(ME.x / step) * step, z0 = Math.round(ME.z / step) * step; if (this.x !== x0 || this.z !== z0 || this.v !== WM.version || !this.l) { this.x = x0; this.z = z0; this.v = WM.version; this.l = []; for (let i = -R; i <= R; i += step) for (let j = -R; j <= R; j += step) { if (i * i + j * j > R * R) continue; const x = x0 + i, z = z0 + j, c = !WM.free(x, z) ? 'red' : WM.clearance(x, z) < 0 ? 'cyan' : WM.isOpen(x, z) ? 'green' : null; if (c) this.l.push([x, z, ink(c)]); } }
    for (const [x, z, c] of this.l) pen.dot(x, z, c); } },
  { id: 'monsters', name: 'Monster state', about: 'What each one is, and what it’s up to.', draw(D, pen) { for (const m of D.FL.monsters) { const d = dist(m.x, m.z, ME.x, ME.z); if (d > 180) continue; pen.text(m.x, 3.4, m.z, `${m.type} ${m.level} · ${Math.round(d)} m`, ink('bone')); const t = told(m); if (t) pen.text(m.x, 3.4, m.z, t, ink('acid'), 1); if (m.route?.length) pen.line([[m.x, m.z], ...m.route], ink('orange')); } } },
];
/* ---------- drawing ---------- */
const at = (x, h, z) => D.world.screen(x, h, z, innerWidth, innerHeight);
const pen = {
  line(l, colour, closed) { cx.strokeStyle = colour; cx.lineWidth = 2.5; cx.beginPath(); let up = true; for (const [x, z] of closed ? [...l, l[0]] : l) { const p = at(x, .08, z); if (!p.front) { up = true; continue; } up ? cx.moveTo(p.x, p.y) : cx.lineTo(p.x, p.y); up = false; } cx.stroke(); },
  ring(x, z, r, colour) { pen.line(Array.from({ length: 40 }, (_, i) => [x + Math.sin(i / 40 * 6.2832) * r, z + Math.cos(i / 40 * 6.2832) * r]), colour, true); },
  dot(x, z, colour) { const p = at(x, .08, z); if (!p.in) return; cx.fillStyle = colour; cx.fillRect(p.x - 2, p.y - 2, 4, 4); },
  text(x, h, z, t, colour, row = 0) { const p = at(x, h, z); if (!p.in) return; cx.font = '700 12px ui-monospace, Menlo, monospace'; const w = cx.measureText(t).width, y = p.y - 34 + row * 15; cx.fillStyle = 'rgba(12,8,13,.75)'; cx.fillRect(p.x - w / 2 - 3, y - 11, w + 6, 15); cx.fillStyle = colour; cx.fillText(t, p.x - w / 2, y); },
};
/* ---------- the numbers ---------- */
export const FPS = { now: 0, worst: 0, long: 0, n: 0, sum: 0, top: 0, last: 0 };
function count(t) { const dt = t - (FPS.last || t); FPS.last = t; if (dt > 2000) return; FPS.n++; FPS.sum += dt; FPS.top = Math.max(FPS.top, dt); if (dt > 50) FPS.long++; if (FPS.sum > 1000) { FPS.now = Math.round(FPS.n / FPS.sum * 1000); FPS.worst = Math.round(FPS.top); FPS.n = FPS.sum = FPS.top = 0; numbers(); } }
function numbers() {
  if (!box) return; const i = D.game.R?.info?.render || {}, w = WM.stats(), out = [];
  if (ON.has('numbers')) out.push(`${FPS.now} fps · slowest ${FPS.worst} ms · ${FPS.long} over 50 ms`, `build ${BUILD}`, `${D.view()} · Floor ${S.floor.number} · level ${S.hero.level} · ${ME.mode}${ME.gps.on ? ` ±${Math.round(ME.gps.acc)} m, ${ME.gps.kmh.toFixed(1)} km/h` : ''}${D.g.speed !== 1 ? ` · speed ×${D.g.speed}` : ''}`, `${D.FL.monsters.length} monsters · ${D.FL.places.length} places · ${w.chunks} map squares`, `${i.calls || 0} draws · ${Math.round((i.triangles || 0) / 1000)}K triangles`, `${REP.ERRORS.length} errors · last: ${D.game.LOG.at(-1)?.name || '-'}`);
  if (ON.has('place')) out.push(`${ME.lat.toFixed(5)}, ${ME.lon.toFixed(5)}`); box.textContent = out.join('\n'); box.classList.toggle('off', !out.length || ['fight', 'box'].includes(D.view()) || !!document.querySelector('.sheet'));
}
function frame(t) {
  if (!ON.size) { going = false; return stop(); } requestAnimationFrame(frame); count(t); const layers = LAYERS.filter((l) => ON.has(l.id)); cx.setTransform(1, 0, 0, 1, 0, 0); if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; } cx.clearRect(0, 0, cv.width, cv.height);
  if (D.view() !== 'map' || !WM.F || document.querySelector('.sheet, #floorcard')) return; for (const l of layers) try { l.draw(D, pen); } catch (e) { ON.delete(l.id); console.error('[devmode] layer ' + l.id, e); }
}
function stop() { cv?.remove(); box?.remove(); cv = box = null; }
export const isOn = (id) => ON.has(id);
export function show(d, id, v) { D = d; v ? ON.add(id) : ON.delete(id); if (!ON.size || going) return; going = true; cv = el('canvas', { id: 'devlook' }); cx = cv.getContext('2d'); document.getElementById('world').after(cv); box = el('div', { id: 'devread' }); root.append(box); Object.assign(FPS, { last: 0, long: 0 }); requestAnimationFrame(frame); }
