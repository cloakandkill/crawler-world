/* small helpers used everywhere */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - (1 - clamp(t, 0, 1)) ** 3;
export const easeInOut = (t) => { t = clamp(t, 0, 1); return t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2; };
export const back = (t) => { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
export const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (list, rnd = Math.random) => list[Math.floor(rnd() * list.length)];
/* { a: 3, b: 1 } -> 'a' three times out of four */
export function weighted(table, rnd = Math.random) { const e = Object.entries(table).filter(([, w]) => w > 0); let k = rnd() * e.reduce((s, [, w]) => s + w, 0); for (const [id, w] of e) { k -= w; if (k <= 0) return id; } return e[e.length - 1]?.[0]; }
export function hash32(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1274126177); return (h ^ (h >>> 16)) >>> 0; }
export function hash2(a, b, c = 0) { let h = (Math.floor(a) * 374761393 + Math.floor(b) * 668265263 + c * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
export function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
/* el('div.card', { onclick }, child, 'text') */
export function el(spec, props = {}, ...kids) {
  const [tag, ...cls] = spec.split('.'), e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) { if (v == null) continue; if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v); }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c); return e;
}
export const metresBetween = (lat1, lon1, lat2, lon2) => Math.hypot((lat2 - lat1) * 110850, (lon2 - lon1) * Math.cos(lat1 * Math.PI / 180) * 111320);
export const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : Math.round(n).toLocaleString('en-US');
/* does a fact fit a condition? 3, true, 'word', or '<=10', '>=3', '<5', '>2' */
export function fits(value, cond) {
  if (typeof cond === 'string') { const m = /^(<=|>=|<|>)\s*(-?[\d.]+)$/.exec(cond); if (m) { const n = +m[2]; if (typeof value !== 'number') return false; return m[1] === '<=' ? value <= n : m[1] === '>=' ? value >= n : m[1] === '<' ? value < n : value > n; } }
  if (Array.isArray(cond)) return cond.includes(value); return value === cond;
}
export const allFit = (facts, conds) => !conds || Object.entries(conds).every(([k, c]) => fits(facts?.[k], c));
