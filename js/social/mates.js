/* The way to your party, through Backstage in Safe Rooms.           guide: docs/PARTY-TELEPORT.md
     mates/{uid}   who may read it: people in the same party right now, never a blocked one (Firebase checks).
                   The Safe Room nearest that player, only if they switched "Let my party come to me" on.
                   Their exact spot is added only while a party member is close by, or while they're visiting.
   It exists only while they play, runs out after party.come.minutes, and each write replaces the one before.
   Walking by tapping sends the route once and the others play it; walking for real sends a spot now and then. */
import { SOCIAL as D } from '../../content/social.js';
import { mayCome, askedToCome, setMayCome } from '../core/visible.js';
import { F, H, T, toast, now, num, clean, card, nameOf, isBlocked, isOnline, listen, drop, redraw, ask as question, warn, emit } from './core.js';
import { encode, box } from './near.js';

const P = D.party.come, KY = 110540, kx = (lat) => 111320 * Math.cos(lat * Math.PI / 180), CELL = /^[0-9b-hjkmnp-z]{9}$/, MOST = 20;
const metres = (a, b) => Math.hypot((b.lon - a.lon) * kx(a.lat), (b.lat - a.lat) * KY);
const spot = (c) => { if (!CELL.test(c || '')) return null; const b = box(c); return { lat: (b.s + b.n) / 2, lon: (b.w + b.e) / 2 }; };
let pos = null, playing = false, docs = {}, tried = {}, sent = null, sentKey = '', sentAt = 0, busy = false, route = 0, long = 0, asking = false, greeted = {};

/* somebody in my party who isn't hidden from me */
const others = () => (F.party && F.partyLive ? F.party.ids.filter((u) => u !== F.UID && !isBlocked(u)) : []);
/* what a member shares right now, or null */
function live(u) { const v = docs[u]; return v && v.p === F.partyId && v.x > now() && others().includes(u) ? v : null; }

/* the game calls this every second, like near.js */
export function here(p, isPlaying) { pos = p; playing = !!(p && isPlaying); if (!F.on) return; watch(); tell(); ask(); }

/* ---------- what I share ---------- */
function mine() {
  const m = H().me(), trip = H().trip?.() || null, may = mayCome() && !trip; if (!playing || !pos || !(num(m.floor) >= 1) || !others().length || (!may && !trip)) return null;
  const host = trip && F.party.ids.includes(trip.host) ? trip.host : ''; if (trip && !host) return null;   // visiting somebody who isn't in the party any more: say nothing, js/systems/trip.js goes home
  const door = may ? H().nearDoor?.(P.doorMetres) : null, near = trip || others().some((u) => { const v = live(u); return v && v.f === num(m.floor) && [v.c, v.d].some((c) => { const s = spot(c); return s && metres(pos, s) < P.nearMetres; }); });
  return { p: F.partyId, f: num(m.floor), d: door ? encode(door.lat, door.lon, 9) : '', r: door ? String(door.room || '') : '', c: near ? encode(pos.lat, pos.lon, 9) : '', w: '', h: host };
}
async function tell() {
  if (busy) return; const v = mine(); if (!v) { if (sent) await wipe(); return; }
  /* tapping: the whole way goes out at once, and again when most of a long one has been walked. The others play it at the same speed */
  const r = (v.c && H().route?.()) || null, id = r ? r.id : 0, left = r ? r.points.length : 0; if (r) v.w = r.points.slice(0, MOST).map((q) => encode(q.lat, q.lon, 9)).join('');
  const key = [v.p, v.f, v.d, v.r, v.h, !!v.c].join(), old = now() - sentAt, turned = !!v.c && (id !== route || (long > MOST && left < long - MOST + 4)), moved = v.c && !r && v.c !== sent?.c;
  if (sent && !(old > P.refreshSeconds * 1e3 || (key !== sentKey && old > 1900) || (turned && old > 700) || (moved && old > P.moveSeconds * 1e3))) return;
  busy = true; sent = v; sentKey = key; sentAt = now(); route = id; long = left;
  try { await F.DB.doc('mates/' + F.UID).set({ ...v, x: F.DB.ts(now() + P.minutes * 6e4) }); } catch (e) { sentAt = now() - (P.refreshSeconds - 15) * 1e3; warn('mates', e); }
  busy = false;
}
/* my door is shut for everybody at once */
export async function wipe() { sent = null; sentKey = ''; sentAt = 0; route = 0; long = 0; if (F.DB && F.UID) await F.DB.doc('mates/' + F.UID).delete().catch(() => {}); }
export async function toggle() { setMayCome(!mayCome()); if (!mayCome() && !H().trip?.()) await wipe(); toast(mayCome() ? 'come.nowOn' : 'come.nowOff'); redraw(); }
export const on = () => mayCome();
/* asked once, when there is a party to come */
async function ask() {
  if (asking || askedToCome() || !others().length || !H().ready?.() || document.getElementById('sxAsk')) return; asking = true;   // closing the question without an answer: asked again next time the game opens
  const yes = await question({ title: T('come.ask.title'), text: T('come.ask.text'), buttons: [{ label: T('come.ask.yes'), value: true, cls: 'good' }, { label: T('come.ask.no'), value: false }] }); if (yes === null) return; setMayCome(yes); toast(yes ? 'come.nowOn' : 'come.nowOff'); redraw(); asking = false;
}

/* ---------- what the others share ---------- */
function watch() {
  const want = playing ? others() : []; for (const u of Object.keys(docs)) if (!want.includes(u)) { drop('mate' + u); delete docs[u]; delete tried[u]; delete greeted[u]; }
  for (const u of want) {
    if (u in docs || now() - (tried[u] || 0) < P.lookAgainSeconds * 1e3) continue; tried[u] = now(); docs[u] = null;
    listen('mate' + u, F.DB.doc('mates/' + u).onSnapshot((d) => { const v = d.exists ? d.data() : null, was = live(u); docs[u] = v; if (live(u)?.h === F.UID && was?.h !== F.UID && !greeted[u]) { greeted[u] = 1; toast('come.arrived', { name: nameOf(u) }); emit('party.visited', { name: nameOf(u) }); } if (v && v.h !== F.UID) delete greeted[u]; redraw(); }, () => { drop('mate' + u); delete docs[u]; }));   // shut or run out: refused by Firebase, tried again later
  }
}
/* for the Backstage screen: { uid, name, level, look, floor, door: { lat, lon, room }, state }
   state: 'open' · 'noroom' (none near them) · 'visiting' (they're at somebody else's) · 'shut' (not playing, or not letting anyone come) */
export function list() {
  return others().map((uid) => { const v = live(uid), c = card(uid), s = v && spot(v.d); return { uid, name: nameOf(uid), level: num(c?.level, 1), look: c?.look || null, floor: v ? v.f : num(c?.floor), door: s ? { ...s, room: clean(v.r, 24) } : null, at: v?.h ? nameOf(v.h) : '', state: s ? 'open' : v?.h ? 'visiting' : v?.f ? 'noroom' : 'shut', online: isOnline(uid) }; });
}
/* right before going: asks Firebase itself, so an old copy never opens a door */
export async function door(u) { try { const d = await F.DB.doc('mates/' + u).get(); if (!d.exists) return null; docs[u] = d.data(); return list().find((m) => m.uid === u && m.state === 'open') || null; } catch (e) { warn('door', e); return null; } }
/* may I still be at this player's place? null = can't tell right now */
export const welcome = (u) => (!F.on || !F.partyLive ? null : !!F.party && F.party.ids.includes(u) && !isBlocked(u));
/* party members close by on this floor, at their exact spot. way: where they're walking */
export function onMap() {
  if (!F.on || !pos) return []; const f = num(H().me().floor);
  return others().flatMap((uid) => { const v = live(uid), s = v && v.f === f ? spot(v.c) : null; if (!s) return []; const way = []; for (let i = 0; i + 9 <= (v.w || '').length && way.length < MOST; i += 9) { const q = spot(v.w.slice(i, i + 9)); if (q) way.push(q); } const c = card(uid); return [{ uid, name: nameOf(uid), level: num(c?.level, 1), look: c?.look || null, friend: true, exact: true, mate: true, ...s, way, key: v.c + v.w, metres: metres(pos, s) }]; });
}
export async function stopAll() { for (const u of Object.keys(docs)) drop('mate' + u); docs = {}; tried = {}; greeted = {}; asking = false; if (sent) await wipe(); }
