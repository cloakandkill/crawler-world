/* =====================================================================
   DEMO TOWN: a made-up town drawn in the same format as the real map, for
   testing without the internet (open the game with ?town=demo). It also
   steps in when the real map can't be loaded at all.
   ===================================================================== */
import { hash2, prng } from '../util.js';
import { tileMetres } from './worldtile.js';
const EXT = 4096, BUF = 40, BX = 112, BY = 84;   // one block in metres
/* ---------- a tiny vector tile writer ---------- */
class W { constructor() { this.b = []; } vi(n) { while (n > 127) { this.b.push(n % 128 + 128); n = Math.floor(n / 128); } this.b.push(n); } tag(f, w) { this.vi(f * 8 + w); } by(f, a) { this.tag(f, 2); this.vi(a.length); for (const x of a) this.b.push(x); } st(f, s) { this.by(f, new TextEncoder().encode(s)); } }
const zz = (n) => n < 0 ? -2 * n - 1 : 2 * n;
function layer(name, feats) {
  if (!feats.length) return null; const l = new W(), keys = [], vals = [], K = (k) => { let i = keys.indexOf(k); if (i < 0) i = keys.push(k) - 1; return i; }, V = (v) => { let i = vals.indexOf(v); if (i < 0) i = vals.push(v) - 1; return i; }; l.st(1, name);
  for (const f of feats) { const w = new W(), tags = new W(), g = new W(); for (const [k, v] of Object.entries(f.p)) { tags.vi(K(k)); tags.vi(V(v)); } let x = 0, y = 0; for (const r of f.g) { const n = r.length / 2; g.vi(9); g.vi(zz(r[0] - x)); g.vi(zz(r[1] - y)); x = r[0]; y = r[1]; g.vi((n - 1) * 8 + 2); for (let i = 1; i < n; i++) { g.vi(zz(r[i * 2] - x)); g.vi(zz(r[i * 2 + 1] - y)); x = r[i * 2]; y = r[i * 2 + 1]; } if (f.t === 3) g.vi(15); } w.by(2, tags.b); w.tag(3, 0); w.vi(f.t); w.by(4, g.b); l.by(2, w.b); }
  for (const k of keys) l.st(3, k); for (const v of vals) { const w = new W(); if (typeof v === 'string') w.st(1, v); else { w.tag(4, 0); w.vi(Math.round(v)); } l.by(4, w.b); }
  l.tag(5, 0); l.vi(EXT); l.tag(15, 0); l.vi(2); return l.b;
}
/* ---------- the town, in metres ---------- */
const wx = (x, y) => x + 16 * Math.sin(y / 230) + 9 * Math.sin(y / 97 + 2), wy = (x, y) => y + 14 * Math.sin(x / 260 + 1) + 7 * Math.sin(x / 120);
const river = (y) => 900 + 160 * Math.sin(y / 420) + 60 * Math.sin(y / 170);
const RW = 26;
export function demoTile(z, tx, ty) {
  const tm = tileMetres(z, ty), k = EXT / tm, ox = (tx % 64) * tm, oy = (ty % 64) * tm, pad = BUF, X0 = ox - pad, Y0 = oy - pad, X1 = ox + tm + pad, Y1 = oy + tm + pad, RX = Math.round((ox + tm / 2) / 2400) * 2400;
  const inR = (x, y, m) => Math.abs(x - RX - river(y)) < RW + m, px = (r) => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(Math.round((wx(r[i], r[i + 1]) - ox) * k), Math.round((wy(r[i], r[i + 1]) - oy) * k)); return o; };
  const roads = [], use = [], parks = [], bld = [], water = [], ring = (r) => { let a = 0; for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; a += r[i] * r[j + 1] - r[j] * r[i + 1]; } if (a < 0) { const o = []; for (let i = r.length - 2; i >= 0; i -= 2) o.push(r[i], r[i + 1]); return o; } return r; };
  const poly = (list, p, r) => list.push({ t: 3, p, g: [ring(px(r))] }), line = (p, r) => roads.push({ t: 2, p, g: [px(r)] });
  const kind = (i) => ((i % 10) + 10) % 10 === 0 ? 'primary' : ((i % 5) + 5) % 5 === 0 ? 'secondary' : ((i % 5) + 5) % 5 === 2 ? 'tertiary' : 'minor';
  const i0 = Math.floor(X0 / BX) - 1, i1 = Math.ceil(X1 / BX) + 1, j0 = Math.floor(Y0 / BY) - 1, j1 = Math.ceil(Y1 / BY) + 1, big = (i, j) => hash2(Math.floor(i / 2), Math.floor(j / 2), 77) < .11, hill = (i, j) => hash2(i, j, 5);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {   // streets, one block side at a time (none through the big parks)
    const x = i * BX, y = j * BY; if (!(big(i - 1, j) && big(i, j) && Math.floor((i - 1) / 2) === Math.floor(i / 2))) { const r = []; for (let s = 0; s <= 4; s++) r.push(x, y + s * BY / 4); if (!inR(x, y + BY / 2, 8)) line({ class: kind(i) }, r); }
    if (!(big(i, j - 1) && big(i, j) && Math.floor((j - 1) / 2) === Math.floor(j / 2))) { const cross = inR(x + BX / 2, y, 60); if (!cross || kind(j) !== 'minor') { const r = []; for (let s = 0; s <= 4; s++) r.push(x + s * BX / 4, y); line(inR(x + BX / 2, y, 20) ? { class: kind(j), brunnel: 'bridge' } : { class: kind(j) }, r); } }
    const m = 7.5, a = x + m, b = y + m, c = x + BX - m, d = y + BY - m, R = prng(Math.floor(hash2(i, j, 9) * 1e9)); if (inR(x + BX / 2, y + BY / 2, BX * .62)) { poly(use, { class: 'zoo' }, [x, y, x + BX, y, x + BX, y + BY, x, y + BY]); continue; }
    if (big(i, j)) { const u = Math.floor(i / 2) * 2, v = Math.floor(j / 2) * 2; if (i === u && j === v) { const e = u * BX + BX * 2, f = v * BY + BY * 2; poly(parks, { class: 'park' }, [u * BX + 6, v * BY + 6, e - 6, v * BY + 6, e - 6, f - 6, u * BX + 6, f - 6]); const cx = u * BX + BX, cy = v * BY + BY, el = []; for (let s = 0; s < 14; s++) { const t = s / 14 * 6.283; el.push(cx - 34 + Math.cos(t) * 24, cy + 18 + Math.sin(t) * (15 + 4 * Math.sin(t * 3))); } poly(water, { class: 'lake' }, el); for (const [p, q, r2, s2] of [[u * BX, v * BY, cx + 8, cy], [e, v * BY, cx + 8, cy], [e, f, cx + 8, cy], [u * BX, f, cx - 30, cy + 48], [cx - 30, cy + 48, cx + 8, cy]]) line({ class: 'path' }, [p, q, (p + r2) / 2 + 9, (q + s2) / 2 - 7, r2, s2]); } continue; }
    const h = hill(i, j); if (h < .12) { poly(parks, { class: 'park' }, [a, b, c, b, c, d, a, d]); line({ class: 'path' }, [x, y, x + BX / 2, y + BY / 2 + 5, x + BX, y + BY]); continue; }
    const shop = kind(i) === 'primary' || kind(j) === 'primary' || kind(i + 1) === 'primary' || kind(j + 1) === 'primary'; poly(use, { class: shop ? 'commercial' : 'residential' }, [x, y, x + BX, y, x + BX, y + BY, x, y + BY]);
    const house = (hx, hy, w, l, t, H) => { const ca = Math.cos(t), sa = Math.sin(t), q = []; for (const [s1, s2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) q.push(hx + ca * w / 2 * s1 - sa * l / 2 * s2, hy + sa * w / 2 * s1 + ca * l / 2 * s2); poly(bld, { render_height: Math.round(H), render_min_height: 0 }, q); };
    if (shop) { let at = a + 2; while (at < c - 14) { const w = 14 + R() * 20, dp = 22 + R() * 9; const H = R() < .3 ? 22 + R() * 45 : 9 + R() * 11; if (at + w < c) { house(at + w / 2, b + 3 + dp / 2, w - 1.5, dp, 0, H); house(at + w / 2, d - 3 - dp / 2, w - 1.5, dp - 2, 0, 9 + R() * 14); } at += w + (R() < .2 ? 8 : 0); } }
    else if (h > .93) { house(x + BX / 2, y + BY / 2, 58, 34, 0, 11); poly(use, { class: 'pitch' }, [a + 2, b, a + 22, b, a + 22, d, a + 2, d]); }
    else { const n = 5; for (let s = 0; s < n; s++) for (const side of [0, 1]) { if (R() < .07) continue; house(a + (s + .5) * (c - a) / n, side ? d - 15 : b + 15, 11 + R() * 4, 9 + R() * 5, (R() - .5) * .12, 5 + R() * 5); if (R() < .3) house(a + (s + .5) * (c - a) / n + 6, side ? d - 29 : b + 29, 5, 6, 0, 3); } }
  }
  { const r = []; for (let y = Y0 - 60; y <= Y1 + 60; y += 30) r.push(RX + river(y) - RW, y); for (let y = Y1 + 60; y >= Y0 - 60; y -= 30) r.push(RX + river(y) + RW, y); poly(water, { class: 'river' }, r); }
  const out = new W(); for (const [n, f] of [['landuse', use], ['park', parks], ['water', water], ['transportation', roads], ['building', bld]]) { const l = layer(n, f); if (l) out.by(3, l); } return new Uint8Array(out.b);
}
