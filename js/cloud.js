/* =====================================================================
   CRAWLER WORLD: ONLINE SAVES
   The save lives on the phone and a copy in saves/{your id}, sent at most once a minute and when you
   put the phone away. Two phones on one account can't quietly overwrite each other: whoever finds a
   newer copy is asked which game to keep.

   start(db, uid, save) with save =
     { read()          the whole save as text
       load(text)      replace the save with this one (the game usually reloads itself after)
       started(text)   is there any progress in it? (a brand new save is replaced without asking)
       about(text)     a short line for the question, like "Level 7, floor 2"
       ask(title, text, buttons)  shows a question, gives back the chosen button's value
       calm()          optional: false while a question would get in the way, like in a fight. It's asked later then }

   A copy this phone sent itself is never "newer", even when the answer from the internet got lost on the way back:
   the phone remembers a short sum of the last few it sent (mine) and looks there first.
   Test after changes: node tools/cloud_test.mjs
   ===================================================================== */
const KEY = 'crawler-world-cloud', EVERY = 60000, LEAST = 15000;
let DB = null, UID = null, V = null, sent = '', at = 0, timer = null, busy = false, asking = false;
const mark = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
const note = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { } };
const path = () => 'saves/' + UID, KEPT = 6;
const mineToo = (d, m) => m.uid === UID && (d.at === m.at || (m.mine || []).includes(size(d.json)));   // did this phone send that copy?
const sending = (text) => { const m = mark(), k = size(text), old = m.uid === UID ? m : { uid: UID }; note({ ...old, mine: [k, ...(old.mine || []).filter((x) => x !== k)].slice(0, KEPT) }); };

/* gives back 'loaded' when the online save replaced the one on this phone */
export async function start(db, uid, save, askFirst = false) {
  DB = db; UID = uid; V = save; let r; try { r = await Promise.race([DB.doc(path()).get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 9000))]); } catch (e) { console.warn('[cloud]', e?.code || e); run(); return 'offline'; }
  const here = V.read(), m = mark(); let out = 'same';
  if (r.exists && !r.metadata.fromCache) {
    const d = r.data(), same = d.json === here, mine = m.uid === uid && !askFirst, own = mineToo(d, m);
    if (same || (!V.started(here) && !V.started(d.json))) note({ uid, at: d.at });
    else if (mine && own && V.started(here)) note({ ...m, at: d.at });   // the last one I sent, and I've played on since
    else if ((!V.started(here) && m.uid !== uid) || (mine && d.at !== m.at && m.text === size(here))) { take(d); out = 'loaded'; }   // new phone (not one that was just wiped: that one is asked), or this phone hasn't changed since and another has
    else out = await choose(d, here);
  }
  run(); return out;
}
const size = (t) => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33) ^ t.charCodeAt(i); return (h >>> 0) + ':' + t.length; };
function take(d) { V.load(d.json); sent = d.json; note({ uid: UID, at: d.at, text: size(d.json) }); }
async function choose(d, here) {
  asking = true; const v = await V.ask('Which game do you want to keep?', `This phone: ${V.about(here)}\nOnline: ${V.about(d.json)}\nThe other one is replaced.`, [{ label: 'Keep this phone\'s', value: 'here' }, { label: 'Keep the online one', value: 'online', cls: 'good' }]); asking = false;
  if (v === 'online') { take(d); return 'loaded'; } if (v === 'here') { note({ uid: UID, at: d.at }); await push(true); return 'kept'; } return 'later';
}
function run() { clearInterval(timer); timer = setInterval(() => { if (!document.hidden) push(); }, EVERY); if (!run.once) { run.once = true; document.addEventListener('visibilitychange', () => { if (document.hidden) push(); }); } }
export async function push(now = false) {
  if (!DB || busy || asking) return; const db = DB, text = V.read(); if (!text || text === sent || (!now && Date.now() - at < LEAST)) return; busy = true;
  try {
    let other = null; const m = mark(); sending(text);
    await db.tx(async (t) => { const r = await t.get(path()); other = r.exists && r.data().json !== text && !mineToo(r.data(), m) ? r.data() : null; if (!other) t.set(path(), { json: text, at: db.now() }); });
    if (other) { busy = false; if (!document.hidden && (now || V.calm?.() !== false)) { const got = await choose(other, text); if (got === 'loaded') V.reload?.(); } return; }
    sent = text; at = Date.now(); const r = await db.doc(path()).get(); if (r.exists && r.data().json === text) note({ ...mark(), uid: UID, at: r.data().at, text: size(text) });
  } catch (e) { console.warn('[cloud]', e?.code || e); }
  busy = false;
}
export const stop = async () => { await push(true); clearInterval(timer); DB = null; };
