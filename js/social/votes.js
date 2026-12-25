/* Fan Box votes: three prizes, one hour, friends choose. The game starts one with begin() and gets the
   winner through its own callback, or asks the player when nobody voted or it's a tie. */
import { SOCIAL as D } from '../../content/social.js';
import { F, H, T, again, toast, oops, store, save, every, redraw, emit, publish, now, nameOf, clean, card, warn } from './core.js';
import * as FR from './friends.js';

const V = D.votes; let cards = {}, cardsAt = {}, count = {};
export function start() { every(60, tick); setTimeout(tick, 5000); }
/* options: V.options things as { name, sub, tier, raw }. raw comes back to the game in done(). */
let beginning = false;
export async function begin(options) {
  const s = store(); if (s.vote || beginning) return false; if (!F.on || !FR.friends().length) return false;
  const end = now() + V.minutes * 6e4, o = options.slice(0, V.options).map((x) => JSON.stringify({ n: clean(x.name, 40), s: clean(x.sub, 60), t: clean(x.tier, 12) }));
  beginning = true; try { await again(() => F.DB.doc('votes/' + F.UID).set({ n: clean(H().me().name, 14) || 'Crawler', o, end: F.DB.ts(end), at: F.DB.now(), c: {} })); s.vote = { end, options }; save(); publish(); emit('vote.opened', {}); redraw(); return true; }
  catch (e) { return oops('vote', e); } finally { beginning = false; }
}
export const mine = () => store().vote || null;
export const tally = () => count;
async function tick() {
  const v = store().vote; if (v) {
    if (F.ui.tab === 'people' || now() > v.end) try { const d = await F.DB.doc('votes/' + F.UID).get(); if (d.exists) { count = {}; Object.values(d.data().c || {}).forEach((i) => { count[i] = (count[i] || 0) + 1; }); } if (now() > v.end && !d.metadata.fromCache) v.closed = true; } catch (e) { warn('tally', e); }
    if (v.closed) { save(); redraw(); }
  }
  const due = FR.friends().filter((u) => (card(u)?.vote || 0) * 6e4 > now() && (!cardsAt[u] || now() - cardsAt[u] > 3e5));
  for (const u of due.slice(0, 5)) { cardsAt[u] = now(); try { const d = await F.DB.doc('votes/' + u).get(); if (d.exists) { const isNew = !cards[u]; cards[u] = d.data(); if (isNew && !(F.UID in cards[u].c)) toast('vote.asks', { name: nameOf(u) }); } } catch (e) { } }
  redraw();
}
export const open = () => Object.entries(cards).filter(([u, v]) => v.end > now() && !(F.UID in v.c) && FR.isFriend(u)).map(([u, v]) => ({ uid: u, end: v.end, options: v.o.map((x) => { try { return JSON.parse(x); } catch (e) { return { n: '?' }; } }) }));
export async function cast(u, i) {
  try { await F.DB.doc('votes/' + u).update({ ['c.' + F.UID]: i }); cards[u].c[F.UID] = i; FR.award(u, 'vote'); emit('vote.cast', { name: nameOf(u) }); toast('vote.thanks'); redraw(); } catch (e) { cardsAt[u] = 0; oops('cast', e, 'vote.closed'); }
}
/* the leaders of a closed vote: one = decided, several (or all, with no votes) = the player picks among them */
export function result() {
  const v = store().vote; if (!v?.closed) return null; const top = Math.max(0, ...v.options.map((_, i) => count[i] || 0));
  return v.options.map((o, i) => ({ ...o, i, votes: count[i] || 0 })).filter((o) => o.votes === top);
}
export function take(i) { const s = store(), v = s.vote; if (!v?.closed) return ''; const o = result()?.find((x) => x.i === i); if (!o) return ''; delete s.vote; save(); count = {}; F.DB.doc('votes/' + F.UID).delete().catch(() => {}); publish(); emit('vote.decided', { prize: o.name }); const got = H().fanPrize ? H().fanPrize(o.raw) : T('done'); redraw(); return got; }
