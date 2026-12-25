/* Friends: requests, blocks, search, invite links ("fist bump"), friendship points, care packages, favorites. */
import { SOCIAL as D } from '../../content/social.js';
import { F, H, T, toast, oops, store, save, listen, every, redraw, emit, publish, loadCards, nameOf, pairId, isBlocked, confirm, now, denied, clean, clamp, warn } from './core.js';

export const pairOf = (u) => F.pairs[pairId(F.UID, u)];
const other = (p) => (p.users[0] === F.UID ? p.users[1] : p.users[0]);
const all = () => Object.values(F.pairs);
export const friends = () => all().filter((p) => p.st === 'friends').map(other).filter((u) => !isBlocked(u));
export const incoming = () => all().filter((p) => p.st === 'pending' && p.by !== F.UID).map(other).filter((u) => !isBlocked(u));
export const outgoing = () => all().filter((p) => p.st === 'pending' && p.by === F.UID).map(other);
export const isFriend = (u) => pairOf(u)?.st === 'friends' && !isBlocked(u);
export const unread = (u) => (isFriend(u) ? pairOf(u)?.un?.[F.UID] || 0 : 0);
export const giftFrom = (u) => (isFriend(u) ? pairOf(u)?.gift?.[F.UID] || null : null);
const path = (u) => 'friends/' + pairId(F.UID, u);

export function start() {
  listen('friends', F.DB.q('friends', { where: [['users', 'array-contains', F.UID]], meta: true }).onSnapshot((r) => {
    F.pairs = Object.fromEntries(r.docs.map((d) => [d.id, d.data()])); F.pairsLive = !r.metadata.fromCache; news(); loadCards(all().map(other)); redraw();
  }, (e) => warn('friends', e)));
  listen('blockedBy', F.DB.doc('blockedBy/' + F.UID).onSnapshot((d) => { F.blockedBy = d.exists ? Object.keys(d.data().by || {}) : []; redraw(); }, (e) => warn('blockedBy', e)));
  F.DB.doc('blocks/' + F.UID).get().then((s) => { F.blocks = s.exists ? s.data().ids || [] : []; redraw(); }).catch(() => {});
  every(Math.max(2, D.friends.refreshMinutes) * 60, () => loadCards(friends()));
  every(D.favorites.checkEveryMinutes * 60, countFavorites); setTimeout(countFavorites, 4000);
}
let first = true; const told = { req: new Set(), msg: {}, gift: new Set() };
function news() {   // small notices for new things, but not for what was already there when the game opened
  if (!F.pairsLive) return;
  for (const u of incoming()) if (!told.req.has(u)) { told.req.add(u); if (!first) toast('friend.asks', { name: nameOf(u) }); }
  for (const p of all()) {
    const u = other(p); if (p.st !== 'friends' || isBlocked(u)) continue;
    if (p.lm && p.lm.by !== F.UID && (told.msg[u] || 0) < p.lm.at) { if (!first && F.chat?.id !== u) toast('chat.new', { name: nameOf(u) }); told.msg[u] = p.lm.at; }
    if (p.gift?.[F.UID] ? !told.gift.has(u) : told.gift.delete(u)) { if (p.gift?.[F.UID]) { told.gift.add(u); if (!first) toast('gift.arrived', { name: nameOf(u) }); } }
  }
  first = false;
}
export const hooks = { cut: () => { } };   // index.js: calls off open trades with somebody you drop
export const reset = () => { first = true; told.req.clear(); told.gift.clear(); told.msg = {}; pend = {}; };

/* ---------- requests ---------- */
export async function request(u) {
  const p = pairOf(u);
  if (u === F.UID) return toast('friend.self');
  if (isBlocked(u)) return toast('friend.unblockFirst');
  if (p?.st === 'friends') return toast('friend.already');
  if (p?.st === 'pending') return p.by === F.UID ? toast('friend.waiting') : accept(u);
  if (friends().length >= D.friends.max) return toast('friend.full', { n: D.friends.max });
  try { await F.DB.doc(path(u)).set({ users: [F.UID, u].sort(), by: F.UID, st: 'pending', at: F.DB.now(), pts: 0 }); toast('friend.sent', { name: nameOf(u) }); return true; }
  catch (e) { return oops('request', e, denied(e) ? 'friend.cant' : 'err.now'); }
}
export async function accept(u) {
  try { await F.DB.doc(path(u)).update({ st: 'friends', since: F.DB.now() }); toast('friend.new', { name: nameOf(u) }); emit('friend.added', { name: nameOf(u), friends: friends().length + 1 }); return true; }
  catch (e) { return oops('accept', e); }
}
export async function drop(u) { try { await F.DB.doc(path(u)).delete(); } catch (e) { oops('drop', e); } }   // decline, or cancel my own request
async function erase(u, extra) {   // the friendship and its chat
  let ids = []; try { ids = (await F.DB.q(path(u) + '/msgs', { limit: 300 }).get()).docs.map((d) => d.id); } catch (e) { }
  const b = F.DB.batch(); ids.forEach((id) => b.delete(`${path(u)}/msgs/${id}`)); extra?.(b); b.delete(path(u)); await b.commit();
}
export async function remove(u) {
  if (!await confirm('friend.remove', { name: nameOf(u) })) return false;
  try { await erase(u); hooks.cut(u); unfavorite(u); toast('friend.removed'); return true; } catch (e) { return oops('remove', e); }
}
export async function block(u) {
  const name = nameOf(u); if (!await confirm('friend.block', { name })) return false;
  const ids = [...new Set([...F.blocks, u])].slice(-500);
  try {
    const both = (b) => b.set('blocks/' + F.UID, { ids }).set('blockedBy/' + u, { by: { [F.UID]: true } }, true); if (pairOf(u)) await erase(u, both); else await both(F.DB.batch()).commit();
    F.blocks = ids; hooks.cut(u); unfavorite(u); toast('friend.blocked', { name }); redraw(); return true;
  } catch (e) { return oops('block', e); }
}
export async function unblock(u) {
  const ids = F.blocks.filter((x) => x !== u);
  try { await F.DB.batch().set('blocks/' + F.UID, { ids }).set('blockedBy/' + u, { by: { [F.UID]: F.DB.del() } }, true).commit(); F.blocks = ids; redraw(); } catch (e) { oops('unblock', e); }
}
/* ---------- finding people ---------- */
export async function search(q) {
  q = clean(q, 14); const low = q.toLowerCase(), n = D.friends.searchResults, jobs = [], out = new Map();
  if (q.length < D.friends.searchMinLetters) return { note: T('find.short', { n: D.friends.searchMinLetters }) };
  if (/^[a-z0-9]{6}$/i.test(q)) jobs.push(F.DB.q('players', { where: [['code', '==', q.toUpperCase()]], limit: 5 }).get());
  jobs.push(F.DB.q('players', { where: [['nl', '>=', low], ['nl', '<=', low + '\uf8ff']], orderBy: [['nl', 'asc']], limit: n }).get());
  try {
    for (const r of await Promise.all(jobs)) r.docs.forEach((d) => { if (d.id !== F.UID && !isBlocked(d.id)) { F.cards[d.id] = d.data(); F.cardAt[d.id] = now(); out.set(d.id, 1); } });
    return { ids: [...out.keys()].slice(0, n) };
  } catch (e) { warn('search', e); return { note: T('err.now') }; }
}
/* ---------- fist bump: a link that opens the game and asks to be friends ---------- */
export const bumpLink = () => `${location.origin}${location.pathname}?bump=${H().me().code}`;
export async function shareBump() {
  const text = T('bump.message', { name: H().me().name, code: H().me().code }), url = bumpLink();
  if (navigator.share) { try { await navigator.share({ text, url }); return; } catch (e) { if (e?.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text} ${url}`); toast('bump.copied'); } catch (e) { toast('bump.code', { code: H().me().code }); }
}
/* opened from such a link: look the code up and ask before anything is sent */
export async function openedByLink() {
  let code = ''; try { const u = new URL(location.href); code = (u.searchParams.get('bump') || '').toUpperCase(); if (code) { u.searchParams.delete('bump'); history.replaceState(null, '', u); sessionStorage.setItem('crawler-world-bump', code); } else code = sessionStorage.getItem('crawler-world-bump') || ''; } catch (e) { }
  if (!/^[A-Z0-9]{6}$/.test(code) || !F.on) return;
  sessionStorage.removeItem('crawler-world-bump'); if (code === H().me().code) return;
  const r = await search(code), u = r.ids?.find((id) => F.cards[id].code === code);
  if (!u) return toast('bump.unknown');
  if (isFriend(u)) return toast('friend.already');
  if (await confirm('bump.ask', { name: nameOf(u) }, 'good')) request(u);
}
/* ---------- friendship points: gathered here, sent in batches ---------- */
let pend = {}, timer = null;
export function levelOf(points = 0) {
  const L = D.friends.levels; let i = 0; while (L[i + 1] && points >= L[i + 1].points) i++;
  const next = L[i + 1]; return { i, ...L[i], next, frac: next ? clamp((points - L[i].points) / (next.points - L[i].points), 0, 1) : 1 };
}
export const pointsOf = (u) => (pairOf(u)?.pts || 0) + (pend[u] || 0);
export const level = (u) => levelOf(pointsOf(u));
export function award(u, what) {
  if (!isFriend(u)) return 0;
  const s = store(), d = Math.floor(now() / 864e5); if (s.caps.day !== d) s.caps = { day: d, by: {} };
  const by = s.caps.by[u] = s.caps.by[u] || {}, give = Math.min(D.friends.points[what] || 0, (D.friends.dailyCap[what] ?? 0) - (by[what] || 0));
  if (give <= 0) return 0;
  const was = level(u).i; by[what] = (by[what] || 0) + give; pend[u] = (pend[u] || 0) + give; save();
  if (level(u).i > was) { toast('friend.level', { name: nameOf(u), level: level(u).name }); emit('friend.level', { name: nameOf(u), level: level(u).i }); }
  clearTimeout(timer); timer = setTimeout(flush, 1500); return give;
}
async function flush() {
  let again = false; const d = Math.floor(now() / 864e5), gap = D.friends.pointsEverySeconds * 1000;
  for (const u of Object.keys(pend)) {
    const p = pairOf(u); if (!p || p.st !== 'friends') { delete pend[u]; continue; }
    if (p.pAt && now() - p.pAt < gap) { again = true; continue; }
    const add = Math.min(pend[u], D.friends.pointsPerWrite, D.friends.pointsPerDay - (p.pd === d ? p.pdp || 0 : 0));
    if (add <= 0) { delete pend[u]; continue; }
    try { await F.DB.doc(path(u)).update({ pts: F.DB.inc(add), pd: d, pdp: p.pd === d ? F.DB.inc(add) : add, pAt: F.DB.now() }); pend[u] -= add; if (pend[u] <= 0) delete pend[u]; else again = true; }
    catch (e) { warn('points', e); pend[u] = 0; delete pend[u]; }
  }
  if (again) { clearTimeout(timer); timer = setTimeout(flush, gap + 500); }
}
/* ---------- care packages ---------- */
const giftDay = () => { const g = store().gifts, d = Math.floor(now() / 864e5); if (g.day !== d) { g.day = d; g.sent = []; g.opened = 0; } return g; };
export const giftsLeft = () => Math.max(0, D.gifts.perDay - giftDay().sent.length);
export const canGift = (u) => isFriend(u) && !pairOf(u).gift?.[u] && !giftDay().sent.includes(u) && giftsLeft() > 0;
export async function sendGift(u) {
  if (!canGift(u)) return toast(pairOf(u)?.gift?.[u] ? 'gift.unopened' : giftDay().sent.includes(u) ? 'gift.today' : 'gift.none');
  try { await F.DB.doc(path(u)).update({ ['gift.' + u]: { at: F.DB.now() } }); giftDay().sent.push(u); save(); award(u, 'gift'); toast('gift.sent', { name: nameOf(u) }); emit('gift.sent', { name: nameOf(u) }); redraw(); return true; }
  catch (e) { return oops('gift', e); }
}
let opening = false;
export async function openGift(u) {
  const g = giftDay(); if (!giftFrom(u) || opening) return;
  if (g.opened >= D.gifts.openPerDay) return toast('gift.tooMany', { n: D.gifts.openPerDay });
  opening = true;
  try {
    await F.DB.doc(path(u)).update({ ['gift.' + F.UID]: F.DB.del() });
    g.opened++; const got = [], total = D.gifts.prizes.reduce((a, p) => a + p.weight, 0);
    for (let i = 0; i < D.gifts.rolls + level(u).giftRolls; i++) { let r = Math.random() * total; const p = D.gifts.prizes.find((x) => (r -= x.weight) < 0) || D.gifts.prizes[0]; got.push(H().give(p.reward, 'gift')); }
    save(); award(u, 'giftOpen'); emit('gift.opened', { name: nameOf(u) }); redraw(); return got.filter(Boolean);
  } catch (e) { return oops('open gift', e); } finally { opening = false; }
}
/* ---------- favorites ---------- */
export const isFavorite = (u) => store().fav.includes(u);
function unfavorite(u) { const s = store(); if (s.fav.includes(u)) { s.fav = s.fav.filter((x) => x !== u); save(); publish(); } }
export function toggleFavorite(u) {
  const s = store(); if (isFavorite(u)) { unfavorite(u); redraw(); return; }
  if (!isFriend(u)) return toast('fav.friends');
  if (s.fav.length >= D.favorites.each) return toast('fav.full', { n: D.favorites.each });
  s.fav.push(u); save(); publish(); emit('favorite.given', { name: nameOf(u) }); toast('fav.given', { name: nameOf(u) }); redraw();
}
async function countFavorites() {
  if (!F.on) return;
  try { const r = await F.DB.q('players', { where: [['fav', 'array-contains', F.UID]], limit: 30 }).get(); const n = Math.min(D.favorites.mostCounted, r.docs.filter((d) => !isBlocked(d.id)).length); if (n > F.favs && store().seen.favs !== undefined && n > store().seen.favs) { toast('fav.got', { n }); emit('favorite.got', { favorites: n }); } F.favs = n; store().seen.favs = n; redraw(); } catch (e) { warn('favorites', e); }
}
