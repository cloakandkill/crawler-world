/* Weekly boards: show points for players, renown for guilds, deepest floor. Top Ten prizes on the next visit. */
import { SOCIAL as D } from '../../content/social.js';
import { F, H, store, save, now, day, week, num, clean, clamp, every, emit, redraw, isBlocked, warn } from './core.js';
import * as FR from './friends.js';

const B = D.boards, path = () => 'scores/' + F.UID;
let mine = null, busy = false, cache = {};
export function start() {
  F.DB.doc(path()).get().then((d) => { mine = d.exists ? d.data() : null; redraw(); prizes(); }).catch((e) => warn('score', e));
  every(B.writeEverySeconds, flush);
}
export function happened(event) {
  const p = num(B.points[event]); if (!p) return; const s = store().board;
  if (s.day !== day()) { s.day = day(); s.wait = 0; } s.wait = num(s.wait) + p; save();
}
export const todayPoints = () => (mine?.d === day() ? mine.p : 0) + (store().board.day === day() ? num(store().board.wait) : 0);
export const weekScore = () => (mine && Math.floor(mine.ws / 1e6) === week() ? mine.ws % 1e6 : 0) + (store().board.day === day() ? num(store().board.wait) : 0);
export async function flush() {
  const s = store().board; if (busy || !F.on || s.day !== day() || !s.wait) return; busy = true;
  try {
    const old = await F.DB.doc(path()).get(); if (old.metadata.fromCache) { busy = false; return; }
    const o = old.exists ? old.data() : null, m = H().me(), had = o?.d === day() ? o.p : 0, add = clamp(num(s.wait), 0, B.pointsPerDay - had);
    if (add <= 0) { s.wait = 0; save(); mine = o; busy = false; return; }
    if (!o || now() - o.at > 32e3) {
      const same = o && Math.floor(o.ws / 1e6) === week();
      const v = { n: clean(m.name, 14) || 'Crawler', look: m.look || null, lv: clamp(num(m.level, 1), 1, 999), fl: clamp(num(m.floor), 0, 18), vc: Math.max(0, num(m.viewers)), d: day(), p: had + add, t: num(o?.t) + add,
        ws: (same ? o.ws : week() * 1e6) + add, lw: o ? (same ? o.lw : o.ws) : 0 };
      await F.DB.doc(path()).set({ ...v, at: F.DB.now() }); s.wait = Math.max(0, num(s.wait) - add); save(); mine = { ...v, at: now() };
    }
  } catch (e) { warn('score', e); }
  busy = false;
}
/* what: week, floor, guilds, friends. Kept for two minutes, so flipping between boards is free */
export async function load(what) {
  const c = cache[what]; if (c && now() - c.at < 12e4) return c.rows;
  let rows = []; const w = week() * 1e6;
  if (what === 'guilds') rows = (await F.DB.q('guilds', { where: [['ws', '>=', week() * 1e7]], orderBy: [['ws', 'desc']], limit: B.show }).get()).docs.map((d) => ({ id: d.id, ...d.data(), v: d.data().ws % 1e7 })).filter((g) => g.v > 0);
  else if (what === 'friends') {
    const ids = [F.UID, ...FR.friends()].slice(0, 60);
    for (let i = 0; i < ids.length; i += 30) rows.push(...(await F.DB.q('scores', { where: [['__id__', 'in', ids.slice(i, i + 30)]], limit: 30 }).get()).docs.map((d) => ({ id: d.id, ...d.data() })));
    rows = rows.map((r) => ({ ...r, v: Math.floor(r.ws / 1e6) === week() ? r.ws % 1e6 : 0 })).sort((a, b) => b.v - a.v || b.lv - a.lv).slice(0, 30);
  } else if (what === 'floor') rows = (await F.DB.q('scores', { orderBy: [['fl', 'desc']], limit: 30 }).get()).docs.map((d) => ({ id: d.id, ...d.data(), v: d.data().fl })).sort((a, b) => b.fl - a.fl || b.lv - a.lv).slice(0, B.show);
  else rows = (await F.DB.q('scores', { where: [['ws', '>=', w]], orderBy: [['ws', 'desc']], limit: B.show + 5 }).get()).docs.map((d) => ({ id: d.id, ...d.data(), v: d.data().ws % 1e6 }));
  rows = rows.filter((r) => !isBlocked(r.id)).slice(0, what === 'friends' ? 30 : B.show); cache[what] = { at: now(), rows }; return rows;
}
export const forget = () => { cache = {}; };
/* last week's Top Ten: everyone who has played since has last week's total in lw, the others still in ws */
export async function prizes() {
  const s = store(), last = week() - 1; if (!mine || s.prizes.board === last) return;
  const my = Math.floor(num(mine.ws) / 1e6) === last ? mine.ws : Math.floor(num(mine.lw) / 1e6) === last ? mine.lw : 0;
  if (my <= last * 1e6) { s.prizes.board = last; save(); return; }
  try {
    const get = async (f) => (await F.DB.q('scores', { where: [[f, '>=', last * 1e6], [f, '<', (last + 1) * 1e6]], orderBy: [[f, 'desc']], limit: 12 }).get()).docs.map((d) => ({ id: d.id, v: d.data()[f] }));
    const rows = [...await get('ws'), ...await get('lw')].sort((a, b) => b.v - a.v || (a.id < b.id ? -1 : 1)), at = rows.findIndex((r) => r.id === F.UID) + 1;
    s.prizes.board = last; const p = rows.length >= B.leastPlayers && at ? B.prizes.find((x) => at >= x.from && at <= x.to) : null;
    if (p) { s.prizes.show = { rank: at, reward: p.reward }; emit('topten.placed', { rank: at }); } save(); redraw();
  } catch (e) { warn('prizes', e); }
}
export function claimPrize() { const s = store(), p = s.prizes.show; if (!p) return ''; delete s.prizes.show; save(); const got = H().give(p.reward, 'topten'); redraw(); return got; }
