/* =====================================================================
   DEVMODE: THE GUARD between testing and other people    guide: docs/DEVMODE.md
   Every write to Firebase goes through one object, `db` (js/net.js). arm(db)
   swaps its writing half for one that asks allowed() first, so nothing made
   up can slip out, whatever screen or new feature it comes from. Reading
   stays as it was. A refused write fails with the code 'testing'.

   In a test copy: only what's listed in SHARE, for the parts switched on in
   content/devmode.js (online.share). A new collection is refused until it's
   added here. In the real save: only LATER is refused, and only while cheats
   are on (js/dev/cheats.js).
   ===================================================================== */
import D from '../../content/devmode.js'; import { testing } from './flag.js'; import { CH } from './cheats.js';
const chat = (d) => d?.k !== 'e';                                              // a party's "beat a boss" line hands everybody a prize, so that kind never goes out
const plain = (d) => !Object.keys(d || {}).some((k) => /^(gift|pts|pd|pdp)\b/.test(k));   // friendship points and care packages stay real
/* part (content/devmode.js) -> collections it needs. A test of the data where one part of a document is fine and another isn't */
const SHARE = {
  seen: { players: true, here: true, spots: true },
  friends: { friends: plain, invites: true, blocks: true, blockedBy: true },
  chat: { 'friends/msgs': chat, 'parties/msgs': chat, 'guilds/msgs': chat, gchat: true },
  party: { parties: true, invites: true, mates: true },              // mates: Backstage, the way to your party. Only if they let their party come
  duels: { duels: true },
};
/* what cheats must never reach, even from the real save */
const LATER = new Set(['scores', 'guilds', 'items', 'trades', 'votes', 'duels', 'raids']);
const kind = (path) => String(path).split('/').filter((_, i) => i % 2 === 0).join('/');   // 'parties/abc/msgs/def' -> 'parties/msgs'
export function allowed(path, data) {
  const k = kind(path); if (testing()) return Object.entries(D.online.share).some(([part, on]) => { const rule = on && SHARE[part]?.[k]; return typeof rule === 'function' ? rule(data) : !!rule; });
  return !(CH.dirty && (LATER.has(k) || (k === 'parties/msgs' && !chat(data)) || (k === 'guilds/msgs' && !chat(data))));
}
export const REFUSED = [];                 // the last few, for the report
const refuse = (path) => { REFUSED.push(kind(path)); if (REFUSED.length > 30) REFUSED.shift(); return Object.assign(new Error('Devmode: this stays off while testing'), { code: 'testing' }); };
const check = (path, data) => { if (!allowed(path, data)) throw refuse(path); };
export function arm(db) {
  if (!db || db.armed) return db; db.armed = true; const { doc, collection, batch, tx } = db;
  const guard = (ref, path = ref.path) => ({ ...ref, set: async (d, m) => { check(path, d); return ref.set(d, m); }, update: async (d) => { check(path, d); return ref.update(d); }, delete: async () => { check(path); return ref.delete(); } });
  db.doc = (path) => guard(doc(path), path);
  db.collection = (path) => { const c = collection(path); return { ...c, doc: (id) => guard(c.doc(id)) }; };
  /* all or nothing: one refused part stops the whole thing */
  db.batch = () => { const b = batch(); let no = null; const see = (path, d) => { if (!allowed(path, d)) no ||= refuse(path); }, w = { set: (p, d, m) => { see(p, d); b.set(p, d, m); return w; }, update: (p, d) => { see(p, d); b.update(p, d); return w; }, delete: (p) => { see(p); b.delete(p); return w; }, commit: async () => { if (no) throw no; return b.commit(); } }; return w; };
  db.tx = (fn) => tx((t) => { const w = { get: (p) => t.get(p), set: (p, d) => { check(p, d); t.set(p, d); return w; }, update: (p, d) => { check(p, d); t.update(p, d); return w; }, delete: (p) => { check(p); t.delete(p); return w; } }; return fn(w); });
  return db;
}
