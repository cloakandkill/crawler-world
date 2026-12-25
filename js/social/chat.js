/* Chat, one way of working for three kinds of channel: f (a friend), p (your party), g (your guild).
   Messages: t text, s sticker, e something that happened ("boss.beaten|The Rent Collector"). */
import { SOCIAL as D } from '../../content/social.js';
import { STICKERS } from '../../content/stickers.js';
import { F, T, TH, again, toast, oops, store, save, redraw, now, clamp, clean, nameOf, pairId, isBlocked, denied, warn, esc } from './core.js';
import * as FR from './friends.js';

const base = (k, id) => (k === 'f' ? 'friends/' + pairId(F.UID, id) : k === 'p' ? 'parties/' + id : 'guilds/' + id);
const msgs = (k, id) => base(k, id) + '/msgs';
/* what the list shows for a channel: { by, t, k, at } or null */
export const last = (k, id) => (k === 'f' ? FR.pairOf(id)?.lm : k === 'p' ? F.party?.lm : F.gchat?.lm) || null;
export function unread(k, id) {
  if (k === 'f') return FR.unread(id);
  const m = last(k, id); return m && m.by !== F.UID && !isBlocked(m.by) && m.at > (store().read[k + id] || 0) ? 1 : 0;
}
const allowed = (k, id) => (k === 'f' ? FR.isFriend(id) : k === 'p' ? id === F.partyId : id === F.guildId);
export const titleOf = (k, id) => (k === 'f' ? nameOf(id) : k === 'p' ? F.party?.name : F.guild?.name) || '';

export function open(k, id) {
  if (!allowed(k, id)) return toast('chat.closed'), false;
  close();
  const c = F.chat = { k, id, live: [], old: [], more: false, loading: true, tray: null };
  const since = k === 'f' ? FR.pairOf(id)?.since || 0 : 0;
  c.stop = F.DB.q(msgs(k, id), { where: [['at', '>=', F.DB.ts(since)]], orderBy: [['at', 'desc']], limit: D.chat.page, meta: true }).onSnapshot((r) => {
    if (F.chat !== c) return;
    c.live = r.docs.map((d) => ({ id: d.id, ...d.data(), wait: d.metadata.hasPendingWrites })).reverse();
    c.more = r.size >= D.chat.page; c.loading = false; c.fresh = true; read(); redraw();
  }, (e) => { warn('chat', e); c.loading = false; c.bad = true; redraw(); });
  return true;
}
export function close() { try { F.chat?.stop?.(); } catch (e) { } F.chat = null; }
export function read() {
  const c = F.chat; if (!c || (typeof document !== 'undefined' && document.hidden)) return;
  if (c.k !== 'f') { const m = last(c.k, c.id); if (m && (store().read[c.k + c.id] || 0) < m.at) { store().read[c.k + c.id] = m.at; save(); } return; }
  if (FR.unread(c.id) && now() - (c.readAt || 0) > 1500) { c.readAt = now(); F.DB.doc(base('f', c.id)).update({ ['un.' + F.UID]: 0 }).catch((e) => warn('read', e)); }
}
export async function older() {
  const c = F.chat, top = c?.old[0] || c?.live[0]; if (!top || c.busy) return; c.busy = true;
  try { const r = await F.DB.q(msgs(c.k, c.id), { orderBy: [['at', 'desc']], startAfter: F.DB.ts(top.at), limit: D.chat.page }).get(); c.old = [...r.docs.map((d) => ({ id: d.id, ...d.data() })).reverse(), ...c.old]; c.more = r.size >= D.chat.page; } catch (e) { oops('older', e); }
  c.busy = false; redraw();
}
/* ---------- sending ---------- */
export function preview(m) { return m.k === 's' ? T('chat.sticker', { name: STICKERS.find((s) => s.id === m.t)?.label || '' }) : m.k === 'e' ? T('chat.event') : m.t; }
async function write(k, id, kind, text) {
  const b = F.DB.batch(), t = F.DB.now(), lm = { by: F.UID, k: kind, t: preview({ k: kind, t: text }).slice(0, 80) || '…', at: t };
  b.set(`${msgs(k, id)}/${F.DB.newId(msgs(k, id))}`, { by: F.UID, k: kind, t: text, at: t });
  if (k === 'f') b.update(base(k, id), { lm, ['un.' + id]: F.DB.inc(1), ['un.' + F.UID]: 0, ['ls.' + F.UID]: t, n: F.DB.inc(1) });
  else if (k === 'p') b.update(base(k, id), { lm, ['ls.' + F.UID]: t });
  else b.set('gchat/' + id, { lm, ls: { [F.UID]: t } }, true);
  await b.commit();
}
const lastAt = {};
export async function send(kind, text) {
  const c = F.chat; if (!c) return false;
  text = kind === 't' ? String(text || '').replace(/[\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, D.chat.maxLetters) : text; if (!text) return false;
  if (!allowed(c.k, c.id)) return toast('chat.closed'), false;
  if (kind === 's' && !stickers(c).some((s) => s.id === text)) return false;
  if (now() - (lastAt[c.k + c.id] || 0) < D.chat.gapSeconds * 1000) return toast('chat.slow'), false;
  lastAt[c.k + c.id] = now();
  try { await write(c.k, c.id, kind, text); } catch (e) { lastAt[c.k + c.id] = 0; return oops('send', e, denied(e) ? 'chat.refused' : 'err.now'); }
  if (c.k === 'f') FR.award(c.id, 'chat');
  if (Math.random() < 0.1) trim(c.k, c.id);
  return true;
}
/* something happened: told in the party or guild chat, spaced out so nothing is refused */
const queue = []; let running = false;
export function tell(k, event, ...facts) {
  const id = k === 'p' ? F.partyId : F.guildId; if (!id || queue.length > 6) return;
  queue.push([k, id, [event, ...facts.map((f) => String(f).replace(/[|\n]/g, ' ').slice(0, 40))].join('|')]); run();
}
async function run() {
  if (running) return; running = true;
  while (queue.length) {
    const [k, id, text] = queue.shift(), wait = 1300 - (now() - (lastAt[k + id] || 0)); if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastAt[k + id] = now(); try { if (allowed(k, id)) await again(async (i) => { if (i > 1) { await new Promise((r) => setTimeout(r, 1100)); lastAt[k + id] = now(); } await write(k, id, 'e', text); }, 3); } catch (e) { warn('tell', e); }
  }
  running = false;
}
export function eventText(m) {   // safe HTML
  const [ev, a = '', b = ''] = String(m.t).split('|'), key = 'said.' + ev;
  return TH(T(key) === key ? 'said.other' : key, { who: nameOf(m.by), a: clean(a, 40), b: clean(b, 40) });
}
async function trim(k, id) {   // keep the newest messages only
  try {
    const r = await F.DB.q(msgs(k, id), { orderBy: [['at', 'desc']], limit: D.chat.keep + 40 }).get(), extra = r.docs.slice(D.chat.keep); if (!extra.length) return;
    const b = F.DB.batch(); extra.forEach((d) => b.delete(`${msgs(k, id)}/${d.id}`)); if (k === 'f') { const n = FR.pairOf(id)?.n || 0; if (n > extra.length) b.update(base(k, id), { n: n - extra.length }); } await b.commit();
  } catch (e) { warn('trim', e); }
}
/* ---------- stickers ---------- */
export function stickers(c = F.chat) {
  const L = D.friends.levels, best = c?.k === 'f' ? FR.level(c.id).i : Math.max(0, ...FR.friends().map((u) => FR.level(u).i));
  return STICKERS.filter((s) => L[best].stickers.includes(s.set));
}
export const lines = () => (F.chat ? [...F.chat.old, ...F.chat.live].filter((m) => !isBlocked(m.by)) : []);
/* everything in the Chats list, newest first */
export function list() {
  const out = FR.friends().map((u) => ({ k: 'f', id: u }));
  if (F.partyId) out.push({ k: 'p', id: F.partyId }); if (F.guildId) out.push({ k: 'g', id: F.guildId });
  return out.map((c) => ({ ...c, m: last(c.k, c.id), un: unread(c.k, c.id) })).sort((a, b) => (b.m?.at || 0) - (a.m?.at || 0));
}
export { esc };
