/* Where you are, shared only when you switch it on, for friends, party and guild separately.
   A rough map square (geohash) is what leaves the phone. The exact spot is a second switch that is
   off again every time the game starts. Each write replaces the last one; nothing is kept. */
import { SOCIAL as D } from '../../content/social.js';
import { F, T, toast, store, save, listen, drop, every, redraw, now, isBlocked, confirm, warn, denied, pairId, card, nameOf } from './core.js';
import * as FR from './friends.js';

const B32 = '0123456789bcdefghjkmnpqrstuvwxyz';
export function encode(lat, lon, n) {
  let a = [-90, 90], o = [-180, 180], s = '', bit = 0, ch = 0, even = true;
  while (s.length < n) { const r = even ? o : a, v = even ? lon : lat, m = (r[0] + r[1]) / 2; ch = ch * 2 + (v >= m ? 1 : 0); if (v >= m) r[0] = m; else r[1] = m; even = !even; if (++bit === 5) { s += B32[ch]; bit = ch = 0; } }
  return s;
}
export function box(h) {
  let a = [-90, 90], o = [-180, 180], even = true;
  for (const c of h) { const v = B32.indexOf(c); if (v < 0) return null; for (let i = 4; i >= 0; i--) { const r = even ? o : a, m = (r[0] + r[1]) / 2; if ((v >> i) & 1) r[0] = m; else r[1] = m; even = !even; } }
  return { s: a[0], n: a[1], w: o[0], e: o[1] };
}
const touching = (x, y) => { const a = box(x), b = box(y); if (!a || !b) return false; const g = 1e-7; return a.w <= b.e + g && b.w <= a.e + g && a.s <= b.n + g && b.s <= a.n + g; };
const N = D.nearby; let fix = null, mine = '', at = 0, exact = false, busy = false, seen = { p: {}, g: {} };
export const state = () => ({ f: !!store().near.f, p: !!store().near.p, g: !!store().near.g, exact });
const groupHasBlocked = (k) => ((k === 'p' ? F.party : F.guild)?.ids || []).some(isBlocked);   // never shared with a group that holds someone you blocked
const on = (k) => state()[k] && (k === 'f' || ((k === 'p' ? F.partyId : F.guildId) && !groupHasBlocked(k)));
export const paused = (k) => k !== 'f' && state()[k] && groupHasBlocked(k);
export const any = () => on('f') || on('p') || on('g');

export function start() { every(N.exact.refreshSeconds, () => { if (exact || now() - at > N.refreshMinutes * 6e4) push(); }); every(60, together); }
/* the game calls this with every GPS fix (real position only, never the tap-to-walk one) */
export function gps(lat, lon) { fix = { lat, lon }; const c = cell(); if (any() && c !== mine && now() - at > (exact ? 5e3 : 15e3)) push(); }
const cell = () => (fix ? encode(fix.lat, fix.lon, exact ? N.exact.letters : N.roughLetters) : '');
async function push() {
  if (!F.on || !any() || !fix || busy) return; busy = true;
  const c = cell(), v = { c, x: F.DB.ts(now() + (exact ? N.exact.minutes : N.minutes) * 6e4 - 5e3) }, jobs = [];
  if (on('f')) FR.friends().forEach((u) => jobs.push(F.DB.doc('friends/' + pairId(F.UID, u)).update({ ['near.' + F.UID]: v })));
  if (on('p')) jobs.push(F.DB.doc(`parties/${F.partyId}/near/${F.UID}`).set(v));
  if (on('g')) jobs.push(F.DB.doc(`guilds/${F.guildId}/near/${F.UID}`).set(v));
  mine = c; at = now(); const r = await Promise.allSettled(jobs); busy = false;
  const bad = r.find((x) => x.status === 'rejected'); if (bad) { warn('near', bad.reason); if (exact && denied(bad.reason)) { exact = false; toast('near.exactRefused'); redraw(); } }
}
async function wipe(k) {
  const jobs = [];
  if (k === 'f') FR.friends().forEach((u) => { if (FR.pairOf(u)?.near?.[F.UID]) jobs.push(F.DB.doc('friends/' + pairId(F.UID, u)).update({ ['near.' + F.UID]: F.DB.del() })); });
  if (k === 'p' && F.partyId) jobs.push(F.DB.doc(`parties/${F.partyId}/near/${F.UID}`).delete());
  if (k === 'g' && F.guildId) jobs.push(F.DB.doc(`guilds/${F.guildId}/near/${F.UID}`).delete());
  await Promise.allSettled(jobs);
}
export async function toggle(k) {
  const s = store();
  if (!s.near[k] && !await confirm('near.on.' + k, { minutes: N.minutes }, 'good')) return;
  s.near[k] = !s.near[k]; save(); if (!s.near[k]) await wipe(k); if (!any()) exact = false; at = 0; mine = ''; sync(); push(); redraw();
}
export async function toggleExact() {
  if (!exact && (!any() || !await confirm('near.exact', { minutes: N.exact.minutes }, 'good'))) return;
  exact = !exact; at = 0; push(); redraw();   // the new square replaces the old one at once
}
/* listen to the party's and guild's squares only while you share yours with them */
export function sync() {
  for (const k of ['p', 'g']) {
    const id = k === 'p' ? F.partyId : F.guildId, name = 'near' + k, key = on(k) ? id : ''; if (watching[k] === key) continue; watching[k] = key; drop(name); seen[k] = {};
    if (key) listen(name, F.DB.q(`${k === 'p' ? 'parties' : 'guilds'}/${id}/near`, { limit: 30 }).onSnapshot((r) => { seen[k] = Object.fromEntries(r.docs.map((d) => [d.id, d.data()])); redraw(); }, (e) => warn(name, e)));
  }
}
const watching = { p: '', g: '' };
export const stopAll = async () => { exact = false; await Promise.all(['f', 'p', 'g'].filter(on).map(wipe)); watching.p = watching.g = ''; mine = ''; seen = { p: {}, g: {} }; };
const good = (v) => v && typeof v.c === 'string' && /^[0-9b-hjkmnp-z]{5,9}$/.test(v.c) && v.c.length !== 8 && v.x > now();
/* the newest square of everyone who shares with you: { uid, c, exact, via } */
function squares() {
  const out = new Map(), add = (u, v, via) => { if (u !== F.UID && good(v) && !isBlocked(u) && (!out.has(u) || v.c.length > out.get(u).c.length)) out.set(u, { uid: u, c: v.c, exact: v.c.length === 9, via }); };
  if (on('f')) FR.friends().forEach((u) => add(u, FR.pairOf(u)?.near?.[u], 'f'));
  if (on('p')) Object.entries(seen.p).forEach(([u, v]) => F.party?.ids.includes(u) && add(u, v, 'p'));
  if (on('g')) Object.entries(seen.g).forEach(([u, v]) => F.guild?.ids.includes(u) && add(u, v, 'g'));
  return [...out.values()];
}
export const isNear = (u) => { const q = squares().find((s) => s.uid === u); return !!(q && mine && touching(q.c.slice(0, N.roughLetters), mine.slice(0, N.roughLetters))); };
/* who to draw on the map. A rough square gives a made-up spot inside it that stays put; exact is their spot. */
export function onMap() {
  if (!N.showOnMap) return [];
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  return squares().map((q) => {
    const b = box(q.c), fx = q.exact ? 0.5 : 0.15 + 0.7 * hash(q.uid + q.c + 'x'), fy = q.exact ? 0.5 : 0.15 + 0.7 * hash(q.uid + q.c + 'y');
    let lat = b.s + (b.n - b.s) * fy, lon = b.w + (b.e - b.w) * fx, d = 0;
    if (fix) {   // never on top of you: slide away along the line between you
      const kx = 111320 * Math.cos(fix.lat * Math.PI / 180), ky = 110540, gap = q.exact ? N.exact.gapMetres : N.mapGapMetres; let dx = (lon - fix.lon) * kx, dy = (lat - fix.lat) * ky; d = Math.hypot(dx, dy);
      if (d < gap) { if (d < 0.5) { dx = 1; dy = 0; d = 1; } lon = fix.lon + dx / d * gap / kx; lat = fix.lat + dy / d * gap / ky; }
    }
    const c = card(q.uid) || {}; return { uid: q.uid, name: nameOf(q.uid), look: c.look || null, level: c.level || 1, lat, lon, exact: q.exact, via: q.via, metres: d };
  }).sort((a, b) => a.metres - b.metres).slice(0, N.mapMost);
}
function together() {
  const s = store(); for (const u of FR.friends()) if (isNear(u) && now() - (s.together[u] || 0) > N.togetherEveryMinutes * 6e4) { s.together[u] = now(); if (FR.award(u, 'together')) toast('near.together', { name: nameOf(u) }); }
}
