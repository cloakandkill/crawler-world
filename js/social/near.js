/* Other players on the map. Whoever switched "be seen" on (js/core/visible.js) shows up for everyone who is
   close by, but only while they play, and only as a rough map square. Friends get the exact spot.
     here/{uid}    the rough square, a name, a look, a level. Runs out by itself after nearby.minutes
     spots/{uid}   the exact spot. The Firebase rules let only friends read it, and it is only written while a
                   friend is close enough to need it
   The square is worked out on this phone and stays the same until you're well outside it, so watching it for
   a long time gives away nothing more. Each write replaces the one before; nothing is kept. */
import { SOCIAL as D } from '../../content/social.js';
import { visible, setVisible, exactForFriends, setExactForFriends } from '../core/visible.js';
import { F, H, T, toast, store, save, listen, drop, every, redraw, now, num, clamp, clean, isBlocked, warn, publish, forgetCard } from './core.js';
import * as FR from './friends.js';

const N = D.nearby, B32 = '0123456789bcdefghjkmnpqrstuvwxyz';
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
const KY = 110540, kx = (lat) => 111320 * Math.cos(lat * Math.PI / 180);
/* a square and the eight around it */
export function around(c) { const b = box(c), h = b.n - b.s, w = b.e - b.w, la = (b.n + b.s) / 2, lo = (b.e + b.w) / 2, out = new Set(); for (const i of [0, -1, 1]) for (const j of [0, -1, 1]) out.add(encode(clamp(la + i * h, -89.9, 89.9), ((lo + j * w + 540) % 360) - 180, c.length)); return [...out]; }
/* the square to show. Near an edge the old one is kept, so stepping back and forth over it shows nobody where the edge is */
export function square(lat, lon, old) { const c = encode(lat, lon, N.roughLetters); if (!old || c === old) return c; const b = box(old), dy = N.steadyMetres / KY, dx = N.steadyMetres / kx(lat); return lat > b.s - dy && lat < b.n + dy && lon > b.w - dx && lon < b.e + dx ? old : c; }
const good = (v, exact) => v && typeof v.c === 'string' && (exact ? /^[0-9b-hjkmnp-z]{9}$/ : /^[0-9b-hjkmnp-z]{5,7}$/).test(v.c) && v.x > now();

let pos = null, playing = false, cell = '', sent = '', at = 0, spot = '', spotAt = 0, busy = false, zone = '', seen = {}, spots = {}, swept = {};
export const on = () => visible() && playing && !!pos && !H().trip?.();   // visiting a party member: only the party sees you (js/social/mates.js), so nobody else learns where that is
export const switches = () => ({ visible: visible(), exact: exactForFriends() });
/* the game calls this every second with where the hero is, and whether somebody is really playing */
export function here(p, isPlaying) { pos = p; playing = !!(p && isPlaying); if (pos) cell = square(pos.lat, pos.lon, cell); if (!F.on) return; watch(); tell(); }
async function tell() {
  if (busy) return; if (!on()) { if (sent || spot) await wipe(); return; }
  const due = now() - at, jobs = []; busy = true;
  if ((cell !== sent && due > 15e3) || due > N.refreshSeconds * 1e3) {
    const m = H().me(); sent = cell; at = now(); jobs.push(F.DB.doc('here/' + F.UID).set({ c: cell, x: F.DB.ts(now() + N.minutes * 6e4), n: clean(m.name, 14) || 'Crawler', lv: clamp(num(m.level, 1), 1, 999), look: m.look || null }).catch((e) => { at = now() - (N.refreshSeconds - 20) * 1e3; warn('here', e); }));
  }
  const want = exactForFriends() && Object.keys(seen).some((u) => FR.isFriend(u) && fresh(u)), e = N.exact;
  if (want) { const c = encode(pos.lat, pos.lon, 9), old = now() - spotAt; if ((c !== spot && old > e.everySeconds * 1e3) || old > e.minutes * 4e4) { spot = c; spotAt = now(); jobs.push(F.DB.doc('spots/' + F.UID).set({ c, x: F.DB.ts(now() + e.minutes * 6e4) }).catch((x) => warn('spot', x))); } }
  else if (spot) { spot = ''; spotAt = 0; jobs.push(F.DB.doc('spots/' + F.UID).delete().catch(() => {})); }
  await Promise.all(jobs); busy = false;
}
/* gone from everybody's map at once: when hiding, putting the phone away or signing out */
export async function wipe() { if (!F.DB || !F.UID) return; sent = spot = ''; at = spotAt = 0; await Promise.allSettled(['here/', 'spots/'].map((p) => F.DB.doc(p + F.UID).delete())); }
export async function toggle() { setVisible(!visible()); toast(visible() ? 'near.nowSeen' : 'near.nowHidden'); redraw(); }   // whoever joined us to the game hears visible.changed and calls changed()
export async function toggleExact() { setExactForFriends(!exactForFriends()); if (!exactForFriends() && spot) { spot = ''; spotAt = 0; F.DB.doc('spots/' + F.UID).delete().catch(() => {}); } redraw(); }
/* the switch was changed, here or by the guide */
export function changed() { if (F.on) { if (!visible()) wipe(); at = 0; forgetCard(); publish(true); } redraw(); }

/* ---------- who is around: the squares next to mine, whether I'm hidden or not ---------- */
function watch() {
  const z = playing && pos ? cell : ''; if (z === zone) return; zone = z; drop('here'); if (!z) { seen = {}; syncSpots(); return; }
  listen('here', F.DB.q('here', { where: [['c', 'in', around(z)]], limit: N.mostAround }).onSnapshot((r) => {
    seen = {}; for (const d of r.docs) { if (d.id === F.UID) continue; const v = d.data(); seen[d.id] = v; if (v.x < now() - 6e4 && !swept[d.id]) { swept[d.id] = 1; F.DB.doc('here/' + d.id).delete().catch(() => {}); } }   // someone whose phone died: anybody may clear a square that ran out
    syncSpots(); redraw();
  }, (e) => { zone = ''; warn('around', e); }));
}
function syncSpots() {
  const want = Object.keys(seen).filter((u) => FR.isFriend(u) && fresh(u)).slice(0, N.mapMost); for (const u of Object.keys(spots)) if (!want.includes(u)) { drop('spot' + u); delete spots[u]; }
  for (const u of want) if (!(u in spots)) { spots[u] = null; listen('spot' + u, F.DB.doc('spots/' + u).onSnapshot((d) => { spots[u] = d.exists ? d.data() : null; }, () => { drop('spot' + u); delete spots[u]; })); }
}
const fresh = (u) => good(seen[u]) && !isBlocked(u);
/* everyone around who may be shown: { uid, name, level, friend } */
export const people = () => Object.keys(seen).filter(fresh).map((u) => ({ uid: u, name: clean(seen[u].n, 14) || T('someone'), level: num(seen[u].lv, 1), look: seen[u].look || null, friend: FR.isFriend(u) }));
/* what the map already knows about somebody, until their card has loaded */
export const cardOf = (u) => { const p = people().find((x) => x.uid === u); return p ? { name: p.name, level: p.level, look: p.look, seen: Math.floor(now() / 6e5) } : null; };
const touching = (x, y) => { const a = box(x), b = box(y), g = 1e-7; return a.w <= b.e + g && b.w <= a.e + g && a.s <= b.n + g && b.s <= a.n + g; };
export const isNear = (u) => fresh(u) && !!cell && touching(seen[u].c, cell);
/* who to draw on the map. In a rough square they get a made-up spot that stays put; friends stand where they are */
export function onMap() {
  if (!N.showOnMap || !F.on) return []; const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
  return people().map((p) => {
    const e = p.friend && good(spots[p.uid], true), q = e ? spots[p.uid].c : seen[p.uid].c, b = box(q); let lat = b.s + (b.n - b.s) * (e ? .5 : .12 + .76 * hash(p.uid + q + 'y')), lon = b.w + (b.e - b.w) * (e ? .5 : .12 + .76 * hash(q + 'x' + p.uid)), d = 0;
    if (pos) { const x = kx(pos.lat), gap = e ? N.exact.gapMetres : N.mapGapMetres; let dx = (lon - pos.lon) * x, dy = (lat - pos.lat) * KY; d = Math.hypot(dx, dy); if (d < gap) { if (d < .5) { dx = 1; dy = 0; d = 1; } lon = pos.lon + dx / d * gap / x; lat = pos.lat + dy / d * gap / KY; } }   // never on top of you
    return { ...p, lat, lon, exact: !!e, metres: d };
  }).sort((a, b) => a.metres - b.metres).slice(0, N.mapMost);
}
/* friends who are close by while you both play grow closer */
function together() { const s = store(); if (!visible()) return; for (const u of FR.friends()) if (isNear(u) && now() - (s.together[u] || 0) > N.togetherEveryMinutes * 6e4) { s.together[u] = now(); save(); if (FR.award(u, 'together')) toast('near.together', { name: clean(seen[u].n, 14) }); } }
export function start() { every(60, together); every(20, () => { syncSpots(); redraw(); }); }
export async function stopAll() { drop('here'); Object.keys(spots).forEach((u) => drop('spot' + u)); zone = cell = ''; seen = {}; spots = {}; swept = {}; if (sent || spot) await wipe(); }
export const sync = () => {};
