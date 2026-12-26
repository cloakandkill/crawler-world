/* Social core: shared state, player cards, small helpers. Every other file in this folder uses it.
   The game itself is reached only through H (the "host"), described in docs/SOCIAL.md, "Joining it to a game". */
import { SOCIAL as D } from '../../content/social.js';
import { TEXT } from '../../content/social-text.js';

export const F = {
  H: null, DB: null, UID: null, on: false, subs: [], timers: [],
  cards: {}, cardAt: {}, cardWait: new Set(),
  pairs: {}, pairsLive: false, blocks: [], blockedBy: [], invites: {},
  party: null, partyId: null, partyLive: false, guild: null, guildId: null, guildLive: false, gchat: null, chestDocs: {}, asks: {},
  trades: {}, tradesLive: false, favs: 0,
  ui: { tab: 'people', view: null, arg: null }, chat: null, skew: 0, ready: false,
};
export const H = () => F.H;
/* ---------- words ---------- */
export function T(key, v = {}) {
  let s = TEXT[key]; if (s === undefined) { console.warn('[social] no text for', key); return key; }
  if (Array.isArray(s)) s = s[Math.floor(Math.random() * s.length)];
  return s.replace(/\{(\w+)\}/g, (m, k) => (v[k] === undefined ? m : String(v[k])));
}
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* the words with values from other players inside: the values are made safe, the words are ours */
export const TH = (key, v = {}) => T(key, Object.fromEntries(Object.entries(v).map(([k, x]) => [k, esc(x)])));
export const num = (v, d = 0) => (Number.isFinite(+v) ? Math.round(+v) : d);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : num(n).toLocaleString('en-US'));
export const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const toast = (key, v) => H()?.toast?.(T(key, v));
export const warn = (what, e) => console.warn('[social]', what, e?.code || e);
export const denied = (e) => e?.code === 'permission-denied';
/* a failed action: says why in plain words */
export function oops(what, e, key = 'err.now') {
  warn(what, e);
  toast(e?.code === 'unavailable' || (typeof navigator !== 'undefined' && navigator.onLine === false) ? 'err.offline' : e?.code === 'testing' ? 'err.testing' : key);
  return false;
}
/* two people changing the same thing at once: one of them is refused and simply tries again */
export async function again(fn, times = 4) {
  for (let i = 1; ; i++) try { return await fn(i); } catch (e) { if (i >= times || !['permission-denied', 'aborted', 'failed-precondition', 'already-exists'].includes(e?.code)) throw e; await new Promise((r) => setTimeout(r, 120 * i + Math.random() * 250)); }
}
/* documents this phone has written but Firebase hasn't confirmed yet are left out, unless they were known before */
export const settled = (r, known) => r.docs.filter((d) => !d.metadata.hasPendingWrites || d.id === known);
/* ---------- time: a day and a week start at the same moment for everyone ---------- */
export const now = () => Date.now() + F.skew;
const START = () => D.boards.startHourUTC * 36e5;
export const day = () => Math.floor((now() - START()) / 864e5);
export const week = () => Math.floor((day() + 3) / 7);
export const weekEnds = () => ((week() + 1) * 7 - 3) * 864e5 + START();
export async function syncClock() {   // phones with a wrong clock would have their points refused
  try { const r = await fetch('manifest.webmanifest?t=' + Date.now(), { method: 'HEAD', cache: 'no-store' }); const d = Date.parse(r.headers.get('date') || ''); if (d && Math.abs(d - Date.now()) > 5000) F.skew = d - Date.now(); } catch (e) { }
}
export function ago(ms) {
  const m = (now() - ms) / 6e4;
  return m < 1 ? T('time.now') : m < 60 ? T('time.min', { n: Math.floor(m) }) : m < 1440 ? T('time.hour', { n: Math.floor(m / 60) }) : T('time.day', { n: Math.floor(m / 1440) });
}
export function left(ms) { const m = Math.max(0, (ms - now()) / 6e4); return m < 60 ? T('time.min', { n: Math.max(1, Math.ceil(m)) }) : m < 2880 ? T('time.hour', { n: Math.round(m / 60) }) : T('time.day', { n: Math.round(m / 1440) }); }
/* ---------- the social part of the save ---------- */
export function store() {
  const s = H().store();
  for (const [k, v] of Object.entries({ fav: [], caps: {}, gifts: {}, out: {}, sent: [], paid: {}, tradeLog: [], read: {}, seen: {}, cut: {}, board: {}, renown: {}, prizes: {}, together: {} })) if (s[k] === undefined || s[k] === null) s[k] = v;
  return s;
}
export const save = () => H().save();
/* ---------- listeners ---------- */
export const listen = (name, stop) => { drop(name); F.subs.push({ name, stop }); };
export function drop(name) { F.subs = F.subs.filter((s) => { if (s.name !== name) return true; try { s.stop(); } catch (e) { } return false; }); }
export const every = (seconds, fn) => F.timers.push(setInterval(() => { if (typeof document === 'undefined' || !document.hidden) { try { fn(); } catch (e) { warn('timer', e); } } }, seconds * 1000));
let redrawFn = () => { }, redrawT = null;
export const onRedraw = (fn) => { redrawFn = fn; };
export const redraw = () => { clearTimeout(redrawT); redrawT = setTimeout(() => redrawFn(), 30); };
export const emit = (event, facts = {}) => { try { H().emit?.(event, facts); } catch (e) { warn('emit ' + event, e); } };

/* ---------- public cards ---------- */
let lastCard = '', lastCardAt = 0, cardFail = 0;
export function publish(force = false) {
  const m = H()?.me(); if (!F.on || !m || now() - cardFail < 6e4) return;
  const s = store(), name = clean(m.name, 14) || 'Crawler', g = F.guild && F.guild.ids.includes(F.UID) ? F.guild : null;
  const c = { name, nl: name.toLowerCase(), code: String(m.code), level: clamp(num(m.level, 1), 1, 999), floor: clamp(num(m.floor), 0, 18), views: Math.max(0, num(m.viewers)),
    look: m.look || null, fav: s.fav.filter((u) => u !== F.UID).slice(0, D.favorites.each), gid: g ? F.guildId : '', gn: g ? g.name : '', cls: clean(m.cls || '', 30), vote: 0, v: 1 };   // vote: Fan Boxes have no votes by friends any more, but older copies of the game still look here
  if (!/^[A-Z0-9]{6}$/.test(c.code)) return;
  const quiet = { ...c, views: 0 }, key = JSON.stringify(quiet), beat = D.friends.heartbeatMinutes * 6e4 - 5e3;
  if (key === lastCard && !(force && now() - lastCardAt > beat)) return;
  lastCard = key; lastCardAt = now();
  F.DB.doc('players/' + F.UID).set({ ...c, seen: H().visible?.() === false ? 0 : Math.floor(now() / 6e5) }).catch((e) => { lastCard = ''; cardFail = now(); warn('card', e); });
}
export const forgetCard = () => { lastCard = ''; cardFail = 0; };
export async function loadCards(ids, force = false) {
  const need = [...new Set(ids)].filter((u) => u && u !== F.UID && !F.cardWait.has(u) && (force || !F.cardAt[u] || now() - F.cardAt[u] > 12e4));
  if (!need.length || !F.on) return;
  need.forEach((u) => F.cardWait.add(u));
  try {
    for (let i = 0; i < need.length; i += 30) {
      const part = need.slice(i, i + 30), r = await F.DB.q('players', { where: [['__id__', 'in', part]], limit: 30 }).get();
      r.docs.forEach((d) => { F.cards[d.id] = d.data(); }); part.forEach((u) => { F.cardAt[u] = now(); });
    }
  } catch (e) { warn('cards', e); }
  need.forEach((u) => F.cardWait.delete(u)); redraw();
}
export const card = (u) => (u === F.UID ? { ...H().me(), views: H().me().viewers } : isBlocked(u) ? null : F.cards[u] || null);
export const realName = (u) => clean(F.cards[u]?.name, 14) || T('someone');   // only for your own list of blocked players
export const nameOf = (u) => (u === F.UID ? T('you') : isBlocked(u) ? T('hidden') : clean(card(u)?.name, 14) || (F.cardAt[u] ? T('someone') : '…'));
export const seenAt = (u) => (card(u)?.seen ? card(u).seen * 6e5 + 3e5 : 0);
export const isOnline = (u) => u === F.UID || now() - seenAt(u) < D.friends.onlineMinutes * 6e4;
export const seenText = (u) => { if (isOnline(u)) return T('seen.now'); const m = (now() - seenAt(u)) / 6e4; return m > 1e6 ? '' : m < 60 ? T('seen.hour') : m < 1440 ? T('seen.today') : m < 10080 ? T('seen.week') : T('seen.long'); };
export const pairId = (a, b) => (a < b ? a + '_' + b : b + '_' + a);
/* it works both ways: whoever you blocked and whoever blocked you are hidden from each other everywhere */
export const isBlocked = (u) => F.blocks.includes(u) || F.blockedBy.includes(u);
/* ---------- asking (the dialog lives in ui.js) ---------- */
let askFn = async () => null;
export const onAsk = (fn) => { askFn = fn; };
export const ask = (o) => askFn(o);
export const confirm = (key, v = {}, cls = 'bad') => ask({ title: T(key + '.title', v), text: T(key + '.text', v), buttons: [{ label: T(key + '.yes', v), value: true, cls }, { label: T('cancel'), value: false }] });
