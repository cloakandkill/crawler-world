/* Guilds: charter, members and ranks, vault, hall upgrades, chest, renown, the weekly contract. */
import { GUILDS as G } from '../../content/guilds.js';
import { F, H, T, toast, oops, store, save, listen, drop, every, redraw, emit, publish, loadCards, nameOf, now, clean, num, clamp, confirm, day, week, denied, warn, isBlocked, again, settled } from './core.js';
import * as CH from './chat.js';
import * as NR from './near.js';
import * as IT from './items.js';
import * as PT from './party.js';

const path = () => 'guilds/' + F.guildId;
export const rank = (u = F.UID, g = F.guild) => (!g ? 0 : g.lead === u ? 3 : g.r?.[u] || 0);
export const can = (what) => rank() >= (F.guild?.perm?.[what] ?? 3);
export const upLevel = (id, g = F.guild) => num(g?.up?.[id]);
export const memberMost = (g = F.guild) => G.members.base + G.members.perLevel * upLevel('bunks', g);
export const slots = (g = F.guild) => G.chest.base + G.chest.perLevel * upLevel('racks', g);
export const price = (u) => u.price * (upLevel(u.id) + 1);
export function levelOf(xp = 0) { let i = 0; while (G.levels[i + 1] && xp >= G.levels[i + 1].renown) i++; const n = G.levels[i + 1]; return { n: i + 1, title: G.levels[i].title, next: n?.renown, frac: n ? (xp - G.levels[i].renown) / (n.renown - G.levels[i].renown) : 1 }; }
export const weekPoints = (g = F.guild) => (Math.floor(num(g?.ws) / 1e7) === week() ? g.ws % 1e7 : 0);
export const memberWeek = (u) => { const w = num(F.guild?.c?.[u]?.w); return Math.floor(w / 1e5) === week() ? w % 1e5 : 0; };
export const given = (u) => num(F.guild?.c?.[u]?.g);
export const contract = () => G.contracts[((week() % G.contracts.length) + G.contracts.length) % G.contracts.length];
export const contractDone = () => (F.guild?.gw === week() ? num(F.guild.gp) : 0);
const roomOk = (what) => { if (G.needsSafeRoom[what] && !H().inSafeRoom()) { toast('guild.room.' + what); return false; } return true; };

export function start() {
  listen('guild', F.DB.q('guilds', { where: [['ids', 'array-contains', F.UID]], limit: 3, meta: true }).onSnapshot((r) => {
    const g = settled(r, F.guildId).map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => a.at - b.at)[0] || null, was = F.guild, wasId = F.guildId;
    F.guildLive = !r.metadata.fromCache; F.guild = g; F.guildId = g?.id || null;
    if (g) loadCards(g.ids);
    if (F.guildLive && wasId && !g && !leaving) toast('guild.removed');
    if (g && was && wasId === g.id) {
      g.ids.filter((u) => !was.ids.includes(u)).forEach((u) => toast('guild.joined', { name: nameOf(u) }));
      if (levelOf(g.xp).n > levelOf(was.xp).n) { toast('guild.level', { title: levelOf(g.xp).title }); emit('guild.level', { level: levelOf(g.xp).n }); }
    }
    if (g?.id !== wasId) { ['gchat', 'chest', 'asks'].forEach(drop); F.gchat = null; F.chestDocs = {}; F.asks = {}; publish(true); if (g) inside(g.id); }
    if (F.chat?.k === 'g' && F.chat.id !== F.guildId) CH.close();
    NR.sync(); redraw();
  }, (e) => warn('guild', e)));
  every(G.renown.writeEverySeconds, earnFlush); every(120, tidyAsks);
}
function inside(id) {
  listen('gchat', F.DB.doc('gchat/' + id).onSnapshot((d) => { F.gchat = d.exists ? d.data() : null; redraw(); }, (e) => warn('gchat', e)));
  listen('asks', F.DB.q(`guilds/${id}/ask`, { limit: 20 }).onSnapshot((r) => { F.asks = Object.fromEntries(r.docs.map((d) => [d.id, d.data()])); loadCards(Object.keys(F.asks)); redraw(); }, (e) => warn('asks', e)));
}
/* the chest is only listened to while its page is open */
export function watchChest(on) {
  if (!on || !F.guildId) return drop('chest'); if (F.subs.some((s) => s.name === 'chest')) return;
  listen('chest', F.DB.q(path() + '/chest', { limit: 60 }).onSnapshot((r) => { F.chestDocs = Object.fromEntries(r.docs.map((d) => [d.id, d.data()])); loadCards(r.docs.map((d) => d.data().by)); redraw(); }, (e) => warn('chest', e)));
}
/* ---------- founding and the look ---------- */
export const okName = (n) => { n = clean(n, G.nameLetters[1]); return n.length >= G.nameLetters[0] ? n : ''; };
export async function found({ name, motto, crest }) {
  name = okName(name); const c = G.charter;
  if (F.guild) return toast('guild.already'), false;
  if (!name) return toast('guild.name', { n: G.nameLetters[0] }), false;
  if (num(H().me().level) < c.level) return toast('guild.levelNeeded', { n: c.level }), false;
  if (!roomOk('charter')) return false;
  if (!H().gold(-c.gold)) return toast('guild.gold', { n: c.gold }), false;
  try {
    await F.DB.doc('guilds/' + F.DB.newId('guilds')).set({ name, nl: name.toLowerCase(), motto: clean(motto, G.mottoLetters), crest: okCrest(crest), lead: F.UID, ids: [F.UID], r: {}, t: {}, c: {}, gold: 0, xp: 0, ws: 0, gw: 0, gp: 0, up: {}, perm: { ...G.permissions }, at: F.DB.now() });
    emit('guild.founded', { guild: name }); return true;
  } catch (e) { if (denied(e)) H().gold(c.gold); return oops('found', e); }
}
export function okCrest(c) {
  const C = G.crests, col = (v, d) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : d);
  return { i: C.icons.includes(c?.i) ? c.i : C.icons[0], a: col(c?.a, C.colours[0]), b: col(c?.b, C.colours[9]) };
}
export async function edit(patch) {
  if (rank() < 3) return false; const g = F.guild, o = {};
  if (patch.name !== undefined) { const n = okName(patch.name); if (!n) return toast('guild.name', { n: G.nameLetters[0] }), false; if (n !== g.name) { o.name = n; o.nl = n.toLowerCase(); } }
  if (patch.motto !== undefined) o.motto = clean(patch.motto, G.mottoLetters);
  if (patch.crest) o.crest = okCrest(patch.crest);
  if (patch.perm) o.perm = { ...g.perm, ...patch.perm };
  try { await F.DB.doc(path()).update(o); return true; } catch (e) { return oops('edit', e); }
}
/* ---------- finding, asking, joining ---------- */
export async function search(q) {
  const low = clean(q, 20).toLowerCase(); if (low.length < 2) return [];
  try { return (await F.DB.q('guilds', { where: [['nl', '>=', low], ['nl', '<=', low + '\uf8ff']], orderBy: [['nl', 'asc']], limit: 12 }).get()).docs.map((d) => ({ id: d.id, ...d.data() })); } catch (e) { oops('guild search', e); return []; }
}
export async function askToJoin(id, name) {
  if (F.guild) return toast('guild.already'), false;
  try { await F.DB.doc(`guilds/${id}/ask/${F.UID}`).set({ n: clean(H().me().name, 14) || 'Crawler', at: F.DB.now() }); store().asked = { ...(store().asked || {}), [id]: now() }; save(); toast('guild.asked', { guild: name }); redraw(); return true; } catch (e) { return oops('ask', e); }
}
/* yes to somebody who asked: they get an invite, which their game accepts by itself */
export async function letIn(u) {
  if (F.guild.ids.length >= memberMost()) return toast('guild.full'), false;
  if (await PT.invite('g', u)) F.DB.doc(`${path()}/ask/${u}`).delete().catch(() => {});
}
export const turnAway = (u) => F.DB.doc(`${path()}/ask/${u}`).delete().catch((e) => oops('turn away', e));
const tidyAsks = () => { if (F.guild && can('invite')) Object.keys(F.asks).filter((u) => F.guild.ids.includes(u)).forEach(turnAway); };
export async function join(id) {
  const v = F.invites[id]; if (!v) return false; if (F.guild) return toast('guild.leaveFirst'), false;
  try { const b = F.DB.batch(); b.update('guilds/' + v.g, { ids: F.DB.add(F.UID), ['r.' + F.UID]: 1 }); b.delete('invites/' + id); await b.commit(); emit('guild.joined', { guild: clean(v.n, 20) }); const s = store(); if (s.asked) { delete s.asked[v.g]; save(); } setTimeout(() => CH.tell('g', 'guild.joined'), 2500); return true; }
  catch (e) { if (denied(e) || e?.code === 'not-found') { toast('guild.cantJoin'); return false; } return oops('join guild', e); }
}
/* I asked and they said yes */
let joining = false;
export async function autoJoin() {
  if (F.guild || joining || !F.guildLive) return; const asked = store().asked || {};
  const hit = Object.entries(F.invites).find(([, v]) => v.k === 'g' && asked[v.g] && now() - asked[v.g] < 6048e5); if (!hit) return;
  joining = true; const g = hit[1].g; if (!await join(hit[0])) { delete store().asked[g]; save(); } joining = false;
}
/* ---------- members ---------- */
let leaving = false;
const less = (u) => ({ ids: F.DB.cut(u), ['r.' + u]: F.DB.del(), ['t.' + u]: F.DB.del(), ['c.' + u]: F.DB.del() });
export async function leave() {
  const g = F.guild; if (!g) return; const last = g.ids.length === 1;
  if (!last && rank() === 3) return toast('guild.handOver');
  if (last && Object.keys(F.chestDocs).length) return toast('guild.chestFull');
  if (last) { try { const r = await F.DB.q(path() + '/chest', { limit: 1 }).get(); if (r.size) return toast('guild.chestFull'); } catch (e) { return oops('leave', e); } }
  if (!await confirm(last ? 'guild.close' : 'guild.leave', { guild: g.name })) return;
  leaving = true;
  try { if (F.chat?.k === 'g') CH.close(); await F.DB.doc(`${path()}/near/${F.UID}`).delete().catch(() => {}); if (last) await F.DB.doc(path()).delete(); else await F.DB.doc(path()).update(less(F.UID)); } catch (e) { oops('leave', e); }
  setTimeout(() => { leaving = false; }, 1500);
}
export const canRemove = (u) => u !== F.UID && rank() >= 2 && rank() > rank(u);
export async function remove(u) { if (!canRemove(u) || !await confirm('guild.kick', { name: nameOf(u) })) return; try { await F.DB.doc(path()).update(less(u)); } catch (e) { oops('remove', e); } }
export async function setRank(u, r) { try { await F.DB.doc(path()).update({ ['r.' + u]: r }); CH.tell('g', 'rank', nameOf(u), G.ranks[r]); } catch (e) { oops('rank', e); } }
export async function handOver(u) { if (!await confirm('guild.master', { name: nameOf(u) })) return; try { await F.DB.doc(path()).update({ lead: u, ['r.' + F.UID]: 2, ['r.' + u]: F.DB.del() }); CH.tell('g', 'rank', nameOf(u), G.ranks[3]); } catch (e) { oops('master', e); } }
export async function title(u, text) { text = clean(text, 24); try { await F.DB.doc(path()).update({ ['t.' + u]: text || F.DB.del() }); } catch (e) { oops('title', e); } }
/* ---------- vault and hall ---------- */
let busy = false;
const step = async (fn) => { if (busy) return false; busy = true; try { return await fn(); } finally { busy = false; redraw(); } };
export const give = (n) => step(async () => {
  n = clamp(num(n), 0, G.vault.mostPerGift); if (!n || !F.guild) return false;
  if (!H().gold(-n)) return toast('guild.gold', { n }), false;
  try { await again(() => F.DB.doc(path()).update({ gold: F.DB.inc(n), [`c.${F.UID}.g`]: F.DB.inc(n) })); CH.tell('g', 'gave', n); emit('guild.gave', { gold: n }); return true; }
  catch (e) { H().gold(n); return oops('give', e); }
});
export const buy = (id) => step(async () => {
  const u = G.upgrades.find((x) => x.id === id); if (!u || !can('spend')) return toast('guild.rank'), false; if (!roomOk('upgrade')) return false;
  let why = ''; try {
    await again(async () => { const g = (await F.DB.doc(path()).get()).data(), n = num(g.up?.[id]) + 1, cost = u.price * n; why = n > u.most ? 'guild.maxed' : g.gold < cost ? 'guild.vaultShort' : ''; if (!why) await F.DB.doc(path()).update({ gold: F.DB.inc(-cost), ['up.' + id]: n }); });
    if (why) return toast(why), false; CH.tell('g', 'bought', u.name, upLevel(id) + 1); emit('hall.upgraded', { upgrade: u.name }); return true;
  } catch (e) { return oops('buy', e); }
});
export function perks() {   // everything the hall adds, for the game to use
  const out = {}; if (F.guild) for (const u of G.upgrades) for (const [k, v] of Object.entries(u.perk)) out[k] = (out[k] || 0) + v * upLevel(u.id); return out;
}
/* ---------- the chest ---------- */
export const putIn = (iid) => step(async () => {
  if (!roomOk('chest') || !F.guild) return false; const g = F.guildId, most = slots();
  const things = IT.lift([iid]); if (!things) return toast('trade.item'), false;
  let slot = -1; try {
    await again(() => F.DB.tx(async (t) => {
      slot = -1; for (let i = 0; i < most && slot < 0; i++) if (!F.chestDocs[i]) { const d = await t.get(`guilds/${g}/chest/${i}`); if (!d.exists) slot = i; }
      if (slot < 0) return;
      t.set(`guilds/${g}/chest/${slot}`, { iid, it: things[0].it, by: F.UID, at: F.DB.now() }); IT.hand(t, things[0], `g/${g}/${slot}`);
    }), 3);
    if (slot < 0) { IT.putBack(iid); return toast('chest.full'), false; }
  } catch (e) {
    let o = ''; try { const d = await F.DB.doc('items/' + iid).get(); if (d.exists && !d.metadata.fromCache) o = d.data().o; } catch (x) { }
    if (o !== `g/${g}/${slot}`) { if (!await IT.sortOut(things)) oops('put in', e); return false; }   // otherwise it did happen, only the answer got lost
  }
  IT.gone([iid]); CH.tell('g', 'put', H().showItem(JSON.parse(things[0].it))?.name || ''); emit('chest.put', {}); return true;
});
export const takeOut = (slot) => step(async () => {
  const c = F.chestDocs[slot]; if (!c || !roomOk('chest')) return false; if (c.by !== F.UID && !can('take')) return toast('guild.rank'), false;
  const p = `${path()}/chest/${slot}`; let it = null;
  try { await F.DB.tx(async (t) => { it = null; const d = await t.get(p); if (!d.exists || d.data().iid !== c.iid) return; it = d.data().it; t.delete(p); IT.claim(t, c.iid); }); } catch (e) { IT.settle(); return oops('take out', e, denied(e) ? 'chest.gone' : 'err.now'); }
  if (!it) return toast('chest.gone'), false;
  IT.collect(c.iid, it); CH.tell('g', 'took', H().showItem(JSON.parse(it))?.name || ''); return true;
});
/* ---------- renown and the contract: gathered while you play, sent once a minute ---------- */
export function happened(event, facts) {
  if (!F.guild) return; const r = store().renown, p = num(G.renown.points[event]), k = contract();
  if (r.id !== F.guildId || r.week !== week()) { r.id = F.guildId; r.week = week(); r.p = 0; r.s = 0; r.mine = 0; }
  if (p) r.p = num(r.p) + p; if (k.event === event) r.s = num(r.s) + 1; if (p || k.event === event) save();
  if (['boss.beaten', 'floor.cleared'].includes(event)) CH.tell('g', event, facts.label || '');
}
let earning = false;
export async function earnFlush() {
  const r = store().renown; if (!F.guild || earning || r.id !== F.guildId || r.week !== week() || (!r.p && !r.s)) return; earning = true;
  let p = 0, s = 0; try { await again(async () => { p = s = 0;
    const g = (await F.DB.doc(path()).get()).data(), c = g.c?.[F.UID] || {}, w = week(), had = c.d === day() ? num(c.p) : 0;
    if (c.at && now() - c.at < 32e3) return;
    p = clamp(num(r.p), 0, G.renown.perDay - had); s = Math.min(num(r.s), G.contractStepsPerWrite);
    if (p || s) {   // added to whatever is there, so members can do this at the same time
      const sameWeek = Math.floor(g.ws / 1e7) === w, mw = Math.floor(num(c.w) / 1e5) === w ? c.w : w * 1e5;
      await F.DB.doc(path()).update({ xp: F.DB.inc(p), ws: sameWeek ? F.DB.inc(p) : w * 1e7 + p, gw: w, gp: g.gw === w ? F.DB.inc(s) : s, ['c.' + F.UID]: { ...(c.g !== undefined ? { g: c.g } : {}), d: day(), p: had + p, w: mw + p, at: F.DB.now() } });
    } }, 3);
    const capped = r.p > p && num(F.guild.c?.[F.UID]?.p) + p >= G.renown.perDay; r.p = capped ? 0 : Math.max(0, num(r.p) - p); r.s = Math.max(0, num(r.s) - s); r.mine = num(r.mine) + s; save();
  } catch (e) { warn('renown', e); }
  earning = false;
}
export const contractMine = () => (store().renown.id === F.guildId && store().renown.week === week() ? num(store().renown.mine) : 0);
export const contractClaim = () => { const k = contract(), s = store(); return contractDone() >= k.n && contractMine() > 0 && s.prizes.contract !== week(); };
export function claimContract() { if (!contractClaim()) return ''; const s = store(); s.prizes.contract = week(); save(); const got = H().give(contract().reward, 'contract'); emit('contract.done', { contract: contract().id }); redraw(); return got; }
