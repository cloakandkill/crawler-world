/* Parties: up to six friends who share a chat, each other's health and a cut of the big wins. */
import { SOCIAL as D } from '../../content/social.js';
import { F, H, T, toast, oops, store, save, listen, drop, every, redraw, emit, loadCards, nameOf, now, clean, num, clamp, confirm, pick, isOnline, isBlocked, denied, warn, day, settled } from './core.js';
import * as FR from './friends.js';
import * as CH from './chat.js';
import * as NR from './near.js';

const P = D.party, path = () => 'parties/' + F.partyId;
export const isLead = () => F.party?.lead === F.UID;
export const members = () => (F.party ? F.party.ids.map((u) => ({ uid: u, title: F.party.t?.[u] || '', s: F.party.s?.[u] || null, lead: F.party.lead === u })) : []);

export function start() {
  listen('party', F.DB.q('parties', { where: [['ids', 'array-contains', F.UID]], limit: 3, meta: true }).onSnapshot((r) => {
    const docs = settled(r, F.partyId).map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.at - b.at), p = docs[0] || null, was = F.party, wasId = F.partyId;
    F.partyLive = !r.metadata.fromCache; F.party = p; F.partyId = p?.id || null;
    if (p) loadCards(p.ids);
    if (F.partyLive && wasId && !p && !leaving) toast('party.removed');
    if (p && was && wasId === p.id) p.ids.filter((u) => !was.ids.includes(u)).forEach((u) => { toast('party.joined', { name: nameOf(u) }); emit('party.joined', { name: nameOf(u), members: p.ids.length }); });
    if (p && p.id !== wasId) { store().cut.at = Math.max(store().cut.at || 0, store().cut.id === p.id ? 0 : now()); store().cut.id = p.id; status(true); }
    if (F.chat?.k === 'p' && F.chat.id !== F.partyId) CH.close();
    NR.sync(); cuts(); redraw();
  }, (e) => warn('party', e)));
  every(P.statusEverySeconds, status);
}
export async function create(name) {
  if (F.party) return toast('party.already'), false;
  name = clean(name, P.nameLetters) || pick(P.names);
  try { await F.DB.doc('parties/' + F.DB.newId('parties')).set({ name, lead: F.UID, ids: [F.UID], t: {}, s: {}, at: F.DB.now() }); emit('party.started', { party: name }); return true; } catch (e) { return oops('party', e); }
}
/* ---------- invites (parties and guilds) ---------- */
export function startInvites() {
  let first = true; const told = new Set();
  listen('invites', F.DB.q('invites', { where: [['to', '==', F.UID]], meta: true }).onSnapshot((r) => {
    F.invites = Object.fromEntries(r.docs.map((d) => [d.id, d.data()]).filter(([, v]) => !isBlocked(v.by) && now() - v.at < 6048e5));
    loadCards(Object.values(F.invites).map((v) => v.by));
    if (!r.metadata.fromCache) { for (const [id, v] of Object.entries(F.invites)) if (!told.has(id)) { told.add(id); if (!first && !store().asked?.[v.g]) toast('invite.' + v.k, { name: nameOf(v.by), group: clean(v.n, 24) }); } first = false; }
    redraw();
  }, (e) => warn('invites', e)));
}
export async function invite(k, u) {
  const g = k === 'p' ? F.party : F.guild, id = k === 'p' ? F.partyId : F.guildId; if (!g) return false;
  if (g.ids.includes(u)) return toast('invite.in'), false;
  const p = `invites/${k}_${id}_${u}`;
  try { const old = await F.DB.doc(p).get().catch(() => null); if (old?.exists) { if (old.data().by !== F.UID) return toast('invite.sent', { name: nameOf(u) }), true; await F.DB.doc(p).delete(); } await F.DB.doc(p).set({ k, g: id, to: u, by: F.UID, n: g.name, at: F.DB.now() }); toast('invite.sent', { name: nameOf(u) }); return true; }
  catch (e) { if (denied(e)) return toast('invite.maybe', { name: nameOf(u) }), false; return oops('invite', e); }
}
export const refuse = (id) => F.DB.doc('invites/' + id).delete().catch((e) => oops('refuse', e));
export async function join(id) {   // a party invite
  const v = F.invites[id]; if (!v) return false;
  if (F.party && !await confirm('party.switch', { group: clean(v.n, 24) })) return false;
  if (F.party && !await leave(true)) return false;
  try { const b = F.DB.batch(); b.update('parties/' + v.g, { ids: F.DB.add(F.UID) }); b.delete('invites/' + id); await b.commit(); emit('party.joined', { name: H().me().name, me: true }); return true; }
  catch (e) { if (e?.code === 'not-found' || denied(e)) { refuse(id); return toast('party.gone'), false; } return oops('join', e); }
}
/* ---------- leaving, removing, leading ---------- */
let leaving = false;
const less = (u, extra = {}) => ({ ids: F.DB.cut(u), ['t.' + u]: F.DB.del(), ['s.' + u]: F.DB.del(), ['ls.' + u]: F.DB.del(), ...extra });
export async function leave(sure = false) {
  if (!F.party || (!sure && !await confirm('party.leave', { group: F.party.name }))) return false;
  leaving = true; const p = F.party, id = F.partyId;
  try {
    if (F.chat?.k === 'p') CH.close(); await F.DB.doc(`parties/${id}/near/${F.UID}`).delete().catch(() => {});
    if (p.ids.length === 1) { try { const m = await F.DB.q(`parties/${id}/msgs`, { limit: 300 }).get(), b = F.DB.batch(); m.docs.forEach((d) => b.delete(`parties/${id}/msgs/${d.id}`)); await b.commit(); } catch (e) { } await F.DB.doc('parties/' + id).delete(); }
    else await F.DB.doc('parties/' + id).update(less(F.UID, p.lead === F.UID ? { lead: p.ids.find((u) => u !== F.UID) } : {}));
    return true;
  } catch (e) { return oops('leave', e); } finally { setTimeout(() => { leaving = false; }, 1500); }
}
export async function remove(u) { if (!isLead() || !await confirm('party.kick', { name: nameOf(u) })) return; try { await F.DB.doc(path()).update(less(u)); } catch (e) { oops('kick', e); } }
export async function lead(u) { if (!isLead() || !await confirm('party.lead', { name: nameOf(u) }, 'good')) return; try { await F.DB.doc(path()).update({ lead: u }); } catch (e) { oops('lead', e); } }
export async function rename(name) { name = clean(name, P.nameLetters); if (!name || !isLead()) return; try { await F.DB.doc(path()).update({ name }); } catch (e) { oops('rename', e); } }
export async function title(u, text) { text = clean(text, P.titleLetters); try { await F.DB.doc(path()).update({ ['t.' + u]: text || F.DB.del() }); if (text) CH.tell('p', 'title', nameOf(u) === T('you') ? H().me().name : nameOf(u), text); } catch (e) { oops('title', e); } }
/* ---------- what the others see: health, level, floor, weapon ---------- */
let sent = '', sentAt = 0;
export function status(force = false) {
  if (!F.party || F.party.ids.length < 2) return; const m = H().me();
  const v = { h: clamp(num(m.hp, 100), 0, 100), l: num(m.level, 1), f: num(m.floor), w: clean(m.weapon || '', 40) }, key = JSON.stringify(v);
  if ((key === sent && now() - sentAt < 6e5) || (!force && now() - sentAt < P.statusEverySeconds * 900)) return;
  sent = key; sentAt = now(); F.DB.doc(path()).update({ ['s.' + F.UID]: { ...v, at: F.DB.now() } }).catch((e) => warn('status', e));
}
/* ---------- the cut: a share when somebody else does something big ---------- */
export function happened(event, facts) {   // from my own game
  if (P.cut[event] && F.party && F.party.ids.length > 1) CH.tell('p', event, facts.label || '');
  if (event === 'fight.lost') setTimeout(() => status(true), 500);
}
let cutBusy = false, cutAgain = false;
async function cuts() {
  const lm = F.party?.lm, c = store().cut; if (!lm || lm.by === F.UID || lm.at <= (c.at || 0)) return;
  if (cutBusy) { cutAgain = true; return; } cutBusy = true;
  try {
    const r = await F.DB.q(path() + '/msgs', { where: [['at', '>', F.DB.ts(c.at || 0)]], orderBy: [['at', 'asc']], limit: 40 }).get();
    if (c.day !== day()) { c.day = day(); c.n = 0; }
    for (const d of r.docs) {
      const m = d.data(); c.at = Math.max(c.at || 0, m.at); if (m.k !== 'e' || m.by === F.UID || isBlocked(m.by)) continue;
      const [ev, what] = m.t.split('|'), prize = P.cut[ev]; if (!prize || c.n >= P.cutsPerDay) continue;
      c.n++; const got = H().give(prize, 'party'); H().toast?.(T('party.cut', { name: nameOf(m.by), what: T('did.' + ev, { a: clean(what, 40) }), got })); emit('party.cut', { name: nameOf(m.by) }); FR.award(m.by, 'partyWin');
    }
    save();
  } catch (e) { warn('cut', e); }
  cutBusy = false; if (cutAgain) { cutAgain = false; cuts(); }
}
export function perks() {   // grows with each other member playing now
  const n = members().filter((m) => m.uid !== F.UID && isOnline(m.uid)).length, out = {};
  if (n) for (const [k, v] of Object.entries(P.bonusPerMember)) out[k] = Math.min(P.bonusMost[k] ?? 1, v * n);
  return out;
}
