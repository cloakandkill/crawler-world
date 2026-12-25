/* =====================================================================
   PUTS A HERO TOGETHER: body, hair and everything worn become one mesh.
   What lies under something else is left out (a shirt under a jacket, skin
   under a shirt), so nothing pokes through and phones draw less.
   Layers and what a piece covers are in its file (tools/hero, `covers`).
   ===================================================================== */
import * as THREE from 'three'; import { getPiece } from './piece.js'; import { makeShape } from './shape.js'; import { ITEM, coloursOf } from './look.js'; import RIG from './rig.js';
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), ss = (x, a, b) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, HC = RIG.HC, HS = RIG.HS, NAME = RIG.bones.map((b) => b[0]);
export const PAT_SLOT = { top: 1, over: 2, bottoms: 3, shoes: 4, hat: 5, neck: 6, back: 7 };                 // which of the shader's pattern places a slot uses
/* the pieces of a look, lowest first: [{ part, slot, layer, colours }] */
export function piecesOf(L, hide = {}) {
  const out = [{ part: 'body', slot: 'body', c: {} }], hat = !hide.hat && L.wear.hat; const add = (id, slot, c) => { const it = ITEM[id]; if (it?.part) out.push({ part: it.part, slot, c, it }); };
  if (L.hair && !hide.hair) add(L.hair, 'hair', { hair: L.hairColour, tips: L.hairTips || L.hairColour, main: L.hairTie || '#ff2b84' }); if (L.beard) add(L.beard, 'beard', { hair: L.beardColour || L.hairColour, tips: L.beardColour || L.hairColour });
  for (const [slot, w] of Object.entries(L.wear)) { if (hide[slot]) continue; const k = coloursOf(w); add(w.id, slot, { main: k[0], trim: k[1], detail: k[2] }); } return out.filter((p) => p.part && !(p.slot === 'hat' && !hat));
}
const hexTo = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mixTo = (c, t) => { const k = t < 0 ? 0 : 255; t = Math.abs(t); return c.map((v) => v + (k - v) * t); };
function paint(piece, col) { return piece.slots.map(([src, shade, mat]) => { const one = (s) => hexTo(s[0] === '#' ? s : col[s] || '#ff00ff'), m = /^(.+)>(.+):([\d.]+)$/.exec(src); let c = m ? one(m[1]).map((v, i) => v + (one(m[2])[i] - v) * +m[3]) : one(src); if (shade) { if (shade > 0 && /^(hair|tips)/.test(src)) { const k = 1 + shade * 3; c = c.map((v) => Math.min(255, v * k + shade * 12)); } else c = mixTo(c, shade); } return [c[0], c[1], c[2], mat]; }); }
/* is this place on the body under a piece? 0 = no, up to 1 = deep under it */
function under(cov, r, u, v, x, z) { let best = 0; for (const c of cov) { if (c.r !== r) continue; let d = Math.min(v - c.v[0], c.v[1] - v); if (c.neck && v > 1.84) d = Math.min(d, Math.hypot(x, z + .015) - c.neck); if (c.open || (c.gap && z > 0)) { let w = 0; const K = c.open || c.gap; if (v <= K[0][0]) w = K[0][1]; else if (v >= K[K.length - 1][0]) w = K[K.length - 1][1]; else for (let i = 1; i < K.length; i++) if (v <= K[i][0]) { w = K[i - 1][1] + (K[i][1] - K[i - 1][1]) * (v - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); break; } if (w > 0) d = Math.min(d, Math.abs(c.gap ? x : u) - w); } if (d > best) best = d; } return best; }
export async function loadLook(L, hide) { const P = piecesOf(L, hide); await Promise.all(P.map((p) => getPiece(p.part).then((d) => { p.d = d; }, (e) => console.warn('[hero]', p.part, e?.message || e)))); return P.filter((p) => p.d); }
/* pieces -> geometry. lod 0 close up, 1 on the map, 2 far away */
export function buildHero(L, P, shape, { lod = 0, hatOn = null } = {}) {
  const hat = P.find((p) => p.slot === 'hat')?.d.hat || hatOn; let nV = 0, nT = 0; const jobs = [];
  P.forEach((p) => { p.lay = p.slot === 'body' ? 0 : p.d.layer ?? 2; });
  const bulk = [0, 0, 0, 0]; for (const p of P) p.d.bulk?.forEach((v, i) => { bulk[i] = Math.max(bulk[i], v); }); const thick = Math.max(...bulk) > .006;      // what bags, belts and hair have to move out for
  for (const p of P) {
    const d = p.d, n = d.n, S = d.surf, cov = P.filter((q) => q !== p && q.d.covers && q.lay > p.lay).flatMap((q) => q.d.covers), tri = d.tris[Math.min(lod, d.tris.length - 1)], isHair = p.slot === 'hair'; if (isHair && hat?.hair === 'hide') continue;
    let deep = null, pos = d.pos; if (cov.length) { deep = new Float32Array(n); for (let i = 0; i < n; i++) { const r = S[i * 5 + 4] & 7; if (r) deep[i] = under(cov, r, d.uv[i * 2] / 4096, d.uv[i * 2 + 1] / 4096, d.pos[i * 3], d.pos[i * 3 + 2]); } }
    if (deep || (isHair && hat && hat.hair !== 'keep')) { pos = new Float32Array(d.pos); if (deep) for (let i = 0; i < n; i++) if (deep[i] > 0) { const k = ss(deep[i], 0, .03) * .011 / 127; pos[i * 3] -= d.nor[i * 3] * k; pos[i * 3 + 1] -= d.nor[i * 3 + 1] * k; pos[i * 3 + 2] -= d.nor[i * 3 + 2] * k; }
      if (isHair && hat && hat.hair !== 'keep') { const [ly, lz = 0] = hat.line || [2.42, 0], room = hat.room ?? .016; for (let i = 0; i < n; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], w = ss(y - lz * z, ly - .05, ly + .01); if (w <= 0) continue; const qx = (x - HC[0]) / HS[0], qy = (y - HC[1]) / HS[1], qz = (z - HC[2]) / HS[2], r = Math.hypot(qx, qy, qz) || 1, lim = 1 + room / HS[0]; if (r <= lim) continue; const k = 1 + (lim / r - 1) * w; pos[i * 3] = HC[0] + (x - HC[0]) * k; pos[i * 3 + 1] = HC[1] + (y - HC[1]) * k; pos[i * 3 + 2] = HC[2] + (z - HC[2]) * k; } } }
    if (thick && (d.push || isHair || p.slot === 'beard')) { const from = pos, all = d.push === 'back', soft = !d.push; pos = pos === d.pos ? new Float32Array(d.pos) : pos; for (let i = 0; i < n; i++) { const x = from[i * 3], y = from[i * 3 + 1], z = from[i * 3 + 2]; if (y > 2.12) continue; let k = ss(y, 2.12, soft ? 1.98 : 2.03); if (d.push === 'back' && z < -.19) { pos[i * 3 + 2] = z - bulk[1] * k; continue; } const top = ss(y, 1.84, 1.93) * ss(Math.abs(x), .05, .12), cx = Math.max(-.12, Math.min(.12, x)), r = Math.hypot(x - cx, z + .01) || 1, nx = (x - cx) / r, nz = (z + .01) / r, b = y < 1.45 ? bulk[2] : nz > 0 ? bulk[0] : bulk[1]; k *= b; pos[i * 3] = x + nx * k * (1 - top * .6); pos[i * 3 + 1] = y + bulk[3] * top * (soft ? .5 : 1); pos[i * 3 + 2] = z + nz * k * (1 - top * .5); } }
    const map = new Int32Array(n).fill(-1), T = []; let m = 0; for (let i = 0; i < tri.length; i += 3) { const a = tri[i], b = tri[i + 1], c = tri[i + 2]; if (deep && deep[a] > .022 && deep[b] > .022 && deep[c] > .022) continue; if (map[a] < 0) map[a] = m++; if (map[b] < 0) map[b] = m++; if (map[c] < 0) map[c] = m++; T.push(map[a], map[b], map[c]); }
    if (T.length) { jobs.push({ p, d, pos, map, T, m }); nV += m; nT += T.length; }
  }
  const pos = new Float32Array(nV * 3), nor = new Int8Array(nV * 4), J = new Uint8Array(nV * 4), W = new Uint8Array(nV * 4), cA = new Uint8Array(nV * 4), cB = new Uint8Array(nV * 4), aS = new Uint8Array(nV * 4), aF = new Int16Array(nV * 2), ix = nV > 65535 ? new Uint32Array(nT) : new Uint16Array(nT); let v0 = 0, t0 = 0;
  for (const { p, d, pos: src, map, T, m } of jobs) {
    const pal = paint(d, { skin: L.skin, ...p.c }), re = d.bones.map((b) => NAME.indexOf(b)), S = d.surf, gi = PAT_SLOT[p.slot] ?? (p.slot === 'body' ? 0 : 0), sp = new Float32Array(m * 3), sn = new Int8Array(m * 3);
    for (let i = 0; i < d.n; i++) { const k = map[i]; if (k < 0) continue; const o = v0 + k; for (let c = 0; c < 3; c++) { sp[k * 3 + c] = src[i * 3 + c]; sn[k * 3 + c] = d.nor[i * 3 + c]; } for (let c = 0; c < 4; c++) { J[o * 4 + c] = re[d.J[i * 4 + c]] ?? 0; W[o * 4 + c] = d.W[i * 4 + c]; } const A = pal[S[i * 5]], B = pal[S[i * 5 + 1]] || A; for (let c = 0; c < 4; c++) { cA[o * 4 + c] = A[c]; cB[o * 4 + c] = B[c]; } aS[o * 4] = S[i * 5 + 2]; aS[o * 4 + 1] = S[i * 5 + 3]; aS[o * 4 + 2] = S[i * 5 + 4]; aS[o * 4 + 3] = gi; aF[o * 2] = d.uv[i * 2]; aF[o * 2 + 1] = d.uv[i * 2 + 1]; }
    const w = shape.points(sp, sn); pos.set(w.p, v0 * 3); for (let k = 0; k < m; k++) for (let c = 0; c < 3; c++) nor[(v0 + k) * 4 + c] = w.q[k * 3 + c]; for (let i = 0; i < T.length; i++) ix[t0 + i] = T[i] + v0; v0 += m; t0 += T.length;
  }
  const g = new THREE.BufferGeometry(), at = (n, a, s, norm = false) => g.setAttribute(n, new THREE.BufferAttribute(a, s, norm)); at('position', pos, 3); at('normal', nor, 4, true); at('skinIndex', J, 4); at('skinWeight', W, 4, true); at('cA', cA, 4, true); at('cB', cB, 4, true); at('aS', aS, 4, true); at('aF', aF, 2, true); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.3, 0), 2.2); g.userData = { points: nV, triangles: nT / 3 }; return g;
}
export const shapeOf = (L, extra) => makeShape(extra ? { ...L.body, ...extra } : L.body);
