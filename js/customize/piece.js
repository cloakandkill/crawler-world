/* =====================================================================
   HERO PIECES: reads one .cwm file (made by tools/hero/make_hero.py).
   A piece is points with bones, colour slots and flat coordinates, and
   three triangle lists: 0 close up, 1 on the map, 2 far away.
   ===================================================================== */
export const DIR = 'models/hero/';
const FILES = new Map();
export function getPiece(name) {                                         // -> Promise of the piece. A file that fails is asked for again next time
  let p = FILES.get(name); if (!p) { p = load(name); FILES.set(name, p); p.then((d) => { p.done = d; }, () => FILES.delete(name)); } return p;
}
export const pieceNow = (name) => FILES.get(name)?.done || null;
async function load(name) {
  const r = await fetch(`${DIR}${name}.cwm`); if (!r.ok) throw new Error(`${name}: ${r.status}`); let b = await r.arrayBuffer(); const h = new Uint8Array(b, 0, 2);
  if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); return parse(b, name);
}
export function parse(b, name) {
  const dv = new DataView(b); if (dv.getUint32(0, true) !== 0x314d5743) throw new Error(name + ': not a hero piece'); const hl = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, hl))), n = H.points; let at = 8 + hl;
  const take = (T, k) => { const a = new T(b, at, k); at += a.byteLength; at += -a.byteLength & 3; return a; }, undo = (T, a, cols, scale) => { const m = a.length / cols, o = scale ? new Float32Array(a.length) : new T(a.length), s = new T(1); for (let c = 0; c < cols; c++) { s[0] = 0; for (let i = 0; i < m; i++) { s[0] += a[c * m + i]; o[i * cols + c] = scale ? s[0] * scale : s[0]; } } return o; }, cols = (a, c) => { const m = a.length / c, o = new Uint8Array(a.length); for (let k = 0; k < c; k++) for (let i = 0; i < m; i++) o[i * c + k] = a[k * m + i]; return o; };
  const pos = undo(Int16Array, take(Int16Array, n * 3), 3, 1 / 8192), nor = undo(Int8Array, take(Int8Array, n * 3), 3), surf = cols(take(Uint8Array, n * 5), 5), uv = undo(Int16Array, take(Int16Array, n * 2), 2), J = cols(take(Uint8Array, n * 4), 4), W3 = cols(take(Uint8Array, n * 3), 3), W = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { W[i * 4 + 1] = W3[i * 3]; W[i * 4 + 2] = W3[i * 3 + 1]; W[i * 4 + 3] = W3[i * 3 + 2]; W[i * 4] = 255 - W3[i * 3] - W3[i * 3 + 1] - W3[i * 3 + 2]; }
  const tris = H.tris.map((k) => undo(Uint16Array, take(Int16Array, k * 3), 1)); return { ...H, name, n, pos, nor, surf, uv, J, W, tris };
}
