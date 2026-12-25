/* Trades between friends at any distance: offer, answer, yes. Things are held by Firebase from the moment they
   are offered. Either side can call it off until the yes, and gets everything back. */
import { SOCIAL as D } from '../../content/social.js';
import { F, H, T, toast, oops, store, save, listen, every, redraw, emit, nameOf, loadCards, now, clamp, num, isBlocked, warn } from './core.js';
import * as FR from './friends.js';
import * as IT from './items.js';

const path = (id) => 'trades/' + id;
const raw = () => Object.entries(F.trades).map(([id, t]) => ({ id, ...t, mine: t.from === F.UID, who: t.from === F.UID ? t.to : t.from })).sort((a, b) => b.at - a.at);
export const all = () => raw().filter((t) => !isBlocked(t.who));
/* you blocked or removed somebody: whatever was still open between you is called off, so nothing stays stuck */
export const callOffWith = (u) => raw().filter((t) => t.who === u && ['open', 'back'].includes(t.st)).forEach((t) => F.DB.doc(path(t.id)).update({ st: 'off', at: F.DB.now() }).catch((e) => warn('off', e)));
export const waiting = () => all().filter((t) => (t.st === 'open' && !t.mine) || (t.st === 'back' && t.mine));   // needs me
export const others = () => all().filter((t) => (t.st === 'open' && t.mine) || (t.st === 'back' && !t.mine));
export const fee = (u) => FR.level(u).tradeFee;

const told = new Set(); let first = true;
export function start() {
  listen('trades', F.DB.q('trades', { where: [['users', 'array-contains', F.UID]], meta: true }).onSnapshot((r) => {
    F.trades = Object.fromEntries(r.docs.map((d) => [d.id, { ...d.data(), wait: d.metadata.hasPendingWrites }])); F.tradesLive = !r.metadata.fromCache; loadCards(all().map((t) => t.who));
    if (F.tradesLive) { for (const t of waiting()) { const k = t.id + t.st; if (!told.has(k)) { told.add(k); if (!first) toast(t.st === 'open' ? 'trade.new' : 'trade.answered', { name: nameOf(t.who) }); } } first = false; finish(); }
    redraw();
  }, (e) => warn('trades', e)));
  every(90, IT.settle); setTimeout(IT.settle, 2500);
}
export const reset = () => { first = true; told.clear(); };
/* pay gold up front; given back if the step fails */
const pay = (n) => n <= 0 || H().gold(-n);
const side = (ids, gold) => ({ ids: [...new Set(ids)].slice(0, D.trade.mostItems), gold: clamp(num(gold), 0, D.trade.mostGold) });
let busy = false;
const step = async (fn) => { if (busy) return false; busy = true; try { return await fn(); } finally { busy = false; redraw(); } };

export const offer = (u, ids, gold) => step(async () => {
  const x = side(ids, gold), cost = x.gold + fee(u);
  if (!FR.isFriend(u)) return toast('trade.friends'), false;
  if (!x.ids.length && !x.gold) return toast('trade.empty'), false;
  if (others().filter((t) => t.st === 'open').length >= D.trade.openAtOnce) return toast('trade.tooMany', { n: D.trade.openAtOnce }), false;
  if (!pay(cost)) return toast('trade.gold', { n: cost }), false;
  const things = IT.lift(x.ids); if (!things) { H().gold(cost); return toast('trade.item'), false; }
  const id = F.DB.newId('trades'); store().paid[id] = { me: cost }; save();
  try {
    await F.DB.tx(async (t) => {
      t.set(path(id), { from: F.UID, to: u, users: [F.UID, u], st: 'open', a: things.map((g) => g.iid), ai: things.map((g) => g.it), ga: x.gold, b: [], bi: [], gb: 0, ca: false, cb: false, at: F.DB.now() });
      things.forEach((g) => IT.hand(t, g, 't/' + id));
    });
  } catch (e) { if (!await landed(id)) { if (!await undo(id, things, cost)) oops('offer', e); return false; } }
  IT.gone(things.map((g) => g.iid)); toast('trade.sent', { name: nameOf(u) }); return true;
});
export const answer = (id, ids, gold) => step(async () => {
  const tr = F.trades[id]; if (tr?.st !== 'open' || tr.to !== F.UID) return false;
  const x = side(ids, gold), cost = x.gold + fee(tr.from); if (!pay(cost)) return toast('trade.gold', { n: cost }), false;
  const things = IT.lift(x.ids); if (!things) { H().gold(cost); return toast('trade.item'), false; }
  store().paid[id] = { me: cost }; save();
  try {
    await F.DB.tx(async (t) => {
      t.update(path(id), { st: 'back', b: things.map((g) => g.iid), bi: things.map((g) => g.it), gb: x.gold, at: F.DB.now() });
      things.forEach((g) => IT.hand(t, g, 't/' + id));
    });
  } catch (e) { if ((await landed(id))?.st !== 'back') { if (!await undo(id, things, cost)) oops('answer', e); return false; } }
  IT.gone(things.map((g) => g.iid)); toast('trade.answerSent', { name: nameOf(tr.from) }); return true;
});
/* the answer to a step got lost: did it happen? */
async function landed(id) { try { const d = await F.DB.doc(path(id)).get(); return d.exists && !d.metadata.fromCache && d.data().users.includes(F.UID) ? d.data() : null; } catch (e) { return null; } }
async function undo(id, things, cost) { delete store().paid[id]; if (cost) H().gold(cost); save(); return IT.sortOut(things); }
export const yes = (id) => step(async () => { try { await F.DB.doc(path(id)).update({ st: 'done', at: F.DB.now() }); return true; } catch (e) { return oops('yes', e); } });
export const callOff = (id) => step(async () => { try { await F.DB.doc(path(id)).update({ st: 'off', at: F.DB.now() }); return true; } catch (e) { return oops('off', e); } });

/* finished trades: each side collects its own share once, then the trade is cleared */
let finishing = false;
async function finish() {
  if (finishing) return; finishing = true;
  try {
    for (const t of raw()) {
      if (t.wait || !['done', 'off'].includes(t.st) || H().busy?.()) continue;   // wait: only what Firebase has confirmed counts, the other side may have been first
      const flag = t.mine ? 'ca' : 'cb', done = t.st === 'done', s = store();
      if (!t[flag]) {
        const theirs = t.mine ? !done : done, ids = theirs ? t.a : t.b, its = theirs ? t.ai : t.bi;   // done: I get what they put in. off: I get mine back
        for (let i = 0; i < ids.length; i++) {
          const d = await F.DB.doc('items/' + ids[i]).get();
          if (d.exists && d.data().o === 't/' + t.id) await F.DB.tx(async (x) => { IT.claim(x, ids[i]); });
          else if (d.data()?.o !== F.UID || d.data()?.got) continue;
          IT.collect(ids[i], its[i]);
        }
        const p = s.paid[t.id];   // the gold: written down as collected before it's given, so it is given once
        if (!p?.got) { s.paid[t.id] = { ...p, got: 1 }; const g = done ? (t.mine ? t.gb : t.ga) : p?.me || 0; if (g > 0) H().gold(Math.min(g, D.trade.mostGold + 1000)); save(); }
        await F.DB.doc(path(t.id)).update({ [flag]: true });
        if (done) {
          const look = (l) => l.map((x) => { try { return H().showItem(JSON.parse(x))?.name; } catch (e) { return ''; } }).filter(Boolean);
          s.tradeLog = [{ at: now(), who: nameOf(t.who), gave: look(t.mine ? t.ai : t.bi), got: look(t.mine ? t.bi : t.ai), gg: t.mine ? t.ga : t.gb, gr: t.mine ? t.gb : t.ga }, ...s.tradeLog].slice(0, D.trade.historyKeep); save();
          FR.award(t.who, 'trade'); toast('trade.done', { name: nameOf(t.who) }); emit('trade.done', { name: nameOf(t.who) });
        } else if (t.a.length || t.ga || p?.me) toast('trade.off', { name: nameOf(t.who) });
      } else if (t.ca && t.cb) { await F.DB.doc(path(t.id)).delete().catch(() => {}); delete s.paid[t.id]; save(); }
    }
  } catch (e) { warn('finish', e); setTimeout(finish, 8000); }
  finishing = false;
}
export const resume = () => { if (F.on) finish(); };
