/* Things that change hands. Every thing has one owner record in Firebase (items/{id}) from the first time it is
   put in a chest or on offer. The record only moves in one all-or-nothing step, so two people can't both get it
   and an old copy (from an older save, say) can't be handed on.

   A thing leaves the bag BEFORE the step is sent and waits in store().out. If the game closes in the middle,
   settle() asks Firebase who has it and either forgets it or puts it back. */
import { F, H, store, save, now, warn, toast } from './core.js';

const rec = (iid) => 'items/' + iid;
/* take things out of the bag; null if one can't be (gone, equipped, in use) */
export function lift(ids) {
  const s = store(), got = [];
  for (const iid of ids) { const raw = H().takeItem(iid); if (!raw) { got.forEach((g) => putBack(g.iid)); return null; } const it = JSON.stringify(raw); s.out[iid] = { it, at: now() }; got.push({ iid, it }); }
  save(); return got;
}
export function putBack(iid) { const s = store(), o = s.out[iid]; if (!o) return; delete s.out[iid]; H().giveItem(JSON.parse(o.it), iid); save(); }
/* a step was refused: things that are still mine go back in the bag, old copies of things somebody else owns are thrown out */
export async function sortOut(things) {
  let copy = false;
  for (const g of things) {
    let o; try { const d = await F.DB.doc(rec(g.iid)).get(); if (!d.metadata.fromCache) o = d.exists ? d.data().o : F.UID; } catch (e) { }
    if (o === undefined) continue;   // no answer: it waits in store().out and settle() finds out later
    if (o === F.UID) putBack(g.iid); else { gone([g.iid]); copy = true; }
  }
  if (copy) toast('item.copy'); return copy;
}
export function gone(ids) { const s = store(); ids.forEach((i) => { delete s.out[i]; s.sent = [...s.sent.filter((x) => x !== i), i].slice(-150); }); save(); }
/* inside a transaction */
export const hand = (t, g, to) => t.set(rec(g.iid), { o: to, it: g.it, by: F.UID, got: false, at: F.DB.now() });
export const claim = (t, iid) => t.update(rec(iid), { o: F.UID, got: false, at: F.DB.now() });
/* a thing that is now mine goes in the bag, then its record is marked as collected */
export function collect(iid, it) {
  const s = store(); s.sent = s.sent.filter((x) => x !== iid);
  if (!H().bag().some((b) => b.iid === iid)) { let ok = false; try { ok = H().giveItem(JSON.parse(it), iid); } catch (e) { } if (!ok) return false; }
  save(); F.DB.doc(rec(iid)).update({ got: true }).catch((e) => warn('collected', e)); return true;
}
/* after a start or a lost connection */
let settling = false;
export async function settle() {
  if (settling || !F.on) return; settling = true; const s = store();
  try {
    for (const iid of Object.keys(s.out)) {
      if (now() - s.out[iid].at < 2e4) continue;   // may still be on its way
      const d = await F.DB.doc(rec(iid)).get(); if (d.metadata.fromCache) break;
      if (!d.exists || d.data().o === F.UID) putBack(iid); else gone([iid]);
    }
    for (const iid of s.sent) if (H().bag().some((b) => b.iid === iid)) H().takeItem(iid);   // an older save brought back something you gave away
    const r = await F.DB.q('items', { where: [['o', '==', F.UID], ['got', '==', false]], limit: 30 }).get();
    r.docs.forEach((d) => { if (!s.out[d.id]) collect(d.id, d.data().it); });
    save();
  } catch (e) { warn('settle', e); }
  settling = false;
}
/* a save from another phone or an older one was loaded: throw out things somebody else owns now */
export async function audit() {
  try { for (const b of H().bag().slice(0, 120)) { const d = await F.DB.doc(rec(b.iid)).get(); if (d.exists && d.data().o !== F.UID) H().takeItem(b.iid); } save(); } catch (e) { warn('audit', e); }
}
