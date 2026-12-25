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
/* ---------- OLD TOWN (?town=old): crooked blocks of houses that touch, lanes about 11 metres from wall to wall, closed courtyards
   and a square here and there. The hardest place to find room in: docs/MAP-THINGS.md ---------- */
export function oldTownTile(z, tx, ty) {
  const tm = tileMetres(z, ty), k = EXT / tm, ox = (tx % 64) * tm, oy = (ty % 64) * tm, X0 = ox - 90, Y0 = oy - 90, X1 = ox + tm + 90, Y1 = oy + tm + 90, U = 74, V = 62, turn = .43, ct = Math.cos(turn), st = Math.sin(turn);
  const node = (i, j) => { const x = i * U + (hash2(i, j, 21) - .5) * 26, y = j * V + (hash2(j, i, 22) - .5) * 22; return [x * ct - y * st, x * st + y * ct]; }, px = (r) => r.flatMap(([x, y]) => [Math.round((x - ox) * k), Math.round((y - oy) * k)]), seen = (r) => r.some(([x, y]) => x > X0 && x < X1 && y > Y0 && y < Y1);
  const ring = (r) => { let a = 0; r.forEach((p, i) => { const q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a < 0 ? [...r].reverse() : r; }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const shrink = (q, d) => { const n = q.length, L = q.map((p, i) => { const r = q[(i + 1) % n], l = Math.hypot(r[0] - p[0], r[1] - p[1]), nx = -(r[1] - p[1]) / l, ny = (r[0] - p[0]) / l; return [p[0] + nx * d, p[1] + ny * d, (r[0] - p[0]) / l, (r[1] - p[1]) / l]; }); return L.map((b, i) => { const a = L[(i + n - 1) % n], c = a[2] * b[3] - a[3] * b[2], t = ((b[0] - a[0]) * b[3] - (b[1] - a[1]) * b[2]) / c; return [a[0] + a[2] * t, a[1] + a[3] * t]; }); };
  const roads = [], use = [], bld = [], poly = (list, p, ...rs) => list.push({ t: 3, p, g: rs.map((r, i) => px(i ? [...ring(r)].reverse() : ring(r))) }), c = [X0, X1].flatMap((x) => [Y0, Y1].map((y) => [(x * ct + y * st) / U, (y * ct - x * st) / V]));
  const i0 = Math.floor(Math.min(...c.map((p) => p[0]))) - 1, i1 = Math.ceil(Math.max(...c.map((p) => p[0]))) + 1, j0 = Math.floor(Math.min(...c.map((p) => p[1]))) - 1, j1 = Math.ceil(Math.max(...c.map((p) => p[1]))) + 1;
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const q = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)]; if (!seen(q)) continue; const h = hash2(i, j, 31), big = (n) => ((n % 6) + 6) % 6 === 0, wide = big(j) ? 1.8 : 0;
    roads.push({ t: 2, p: { class: big(j) ? 'secondary' : hash2(i, j, 33) < .25 ? 'path' : 'minor' }, g: [px([q[0], q[1]])] }, { t: 2, p: { class: hash2(i, j, 34) < .25 ? 'service' : 'minor' }, g: [px([q[0], q[3]])] }); poly(use, { class: 'residential' }, q);
    const b = shrink(q, 5.6 + wide), R = prng(Math.floor(hash2(i, j, 35) * 1e9)); if (h < .06) { poly(bld, { render_height: 26, render_min_height: 0 }, shrink(b, 15)); continue; }   // a square with a church
    if (h < .2) { poly(bld, { render_height: 17, render_min_height: 0 }, b, shrink(b, 10 + R() * 3)); continue; }   // one big house round a courtyard
    const inn = shrink(b, 9 + R() * 4); for (let s = 0; s < 4; s++) { const a = b[s], e = b[(s + 1) % 4], a2 = inn[s], e2 = inn[(s + 1) % 4], n = 3 + Math.floor(R() * 3); let t = 0; for (let m = 0; m < n; m++) { const u = m === n - 1 ? 1 : (m + 1) / n + (R() - .5) * .1; if (R() > .04) poly(bld, { render_height: Math.round(9 + R() * 11), render_min_height: 0 }, [mix(a, e, t), mix(a, e, u), mix(a2, e2, u), mix(a2, e2, t)]); t = u; } }
    if (R() < .4) { const m = shrink(inn, 7); poly(bld, { render_height: 5, render_min_height: 0 }, [m[0], m[1], mix(m[1], m[2], .4), mix(m[0], m[3], .4)]); }   // a shed in the yard
  }
  const out = new W(); for (const [n, f] of [['landuse', use], ['transportation', roads], ['building', bld]]) { const l = layer(n, f); if (l) out.by(3, l); } return new Uint8Array(out.b);
}
/* ---------- BRIDGES (?town=bridges): streets that run under wide roads and never meet them, and roads side by side. The spot you want
   is right there, but by road it's a long way round: walking has to go straight to it (tools/tap_test.mjs) ---------- */
export const BRIDGES = { every: 220, offset: 60 };
export function bridgesTile(z, tx, ty) {
  const tm = tileMetres(z, ty), k = EXT / tm, ox = (tx % 64) * tm, oy = (ty % 64) * tm, X0 = ox - 90, Y0 = oy - 90, X1 = ox + tm + 90, Y1 = oy + tm + 90, U = BRIDGES.every, O = BRIDGES.offset, px = (r) => r.map((v, i) => Math.round((v - (i % 2 ? oy : ox)) * k)), roads = [], bld = [], use = [{ t: 3, p: { class: 'residential' }, g: [px([X0, Y0, X1, Y0, X1, Y1, X0, Y1])] }];
  for (let i = Math.floor(X0 / U) - 1; i * U < X1 + U; i++) for (let j = Math.floor(Y0 / U) - 1; j * U < Y1 + U; j++) {
    const x = i * U + O, y = j * U + O; roads.push({ t: 2, p: { class: 'minor' }, g: [px([x, y - U / 2, x, y + U / 2])] }, { t: 2, p: { class: 'secondary', brunnel: 'bridge' }, g: [px([x - U / 2, y - 20, x + U / 2, y + 20])] }, { t: 2, p: { class: 'service' }, g: [px([x + 14, y - U / 2, x + 14, y + U / 2])] });
    for (let a = 0; a < 4; a++) { const hx = x + U / 2 + (a % 2 ? 26 : -26), hy = y + U / 2 + (a > 1 ? 22 : -22), w = 14 + hash2(i, j * 4 + a, 41) * 10; bld.push({ t: 3, p: { render_height: 8 + Math.round(hash2(i, j * 4 + a, 42) * 14), render_min_height: 0 }, g: [px([hx - w, hy - 9, hx + w, hy - 9, hx + w, hy + 9, hx - w, hy + 9])] }); }
  }
  const out = new W(); for (const [n, f] of [['landuse', use], ['transportation', roads], ['building', bld]]) { const l = layer(n, f); if (l) out.by(3, l); } return new Uint8Array(out.b);
}
