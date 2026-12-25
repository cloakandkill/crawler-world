/* =====================================================================
   DEVMODE: SAVES                                    guide: docs/DEVMODE.md
   The real save has its own place on the phone and a test copy another
   (js/dev/flag.js), so going back can't lose anything: the real one was never
   touched. Switching reloads the page and carries straight on.
     crawler-world/save-v1        the real save          .../test   the test copy
     crawler-world/dev/backup     the real save as it was before devmode changed it (the last three times)
     crawler-world/dev/moments    test saves you kept    .../rest   see below
   ===================================================================== */
import { S, save, replaceSave, fresh, KEY } from '../core/save.js'; import { DEV, setDev, testing, saveKey } from './flag.js'; import D from '../../content/devmode.js';
const P = 'crawler-world', AT = P + '/dev/', get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch (e) { return false; } }, json = (k, d) => { try { return JSON.parse(get(k)) ?? d; } catch (e) { return d; } };
/* other things the game keeps on the phone outside the save (a walked map, say). They're set aside while testing and put
   back after. Sign-in, the online copy's bookmark and the map's address stay as they are */
const MINE = (k) => k.startsWith(P) && !k.startsWith(KEY) && !k.startsWith(P + '/dev') && !/cloud|later|account|auth|map-source|owner/i.test(k);
const others = () => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (MINE(k)) o[k] = get(k); } } catch (e) { } return o; };
function putBack() { const was = json(AT + 'rest', null); if (!was) return; for (const k of Object.keys(others())) if (!(k in was)) put(k, null); for (const [k, v] of Object.entries(was)) put(k, v); put(AT + 'rest', null); }

/* reload and go on without the title screen. then = { open, start } for js/dev/main.js */
export function again(then = {}, mode) { try { sessionStorage.setItem(AT + 'go', JSON.stringify({ mode, ...then })); } catch (e) { } location.reload(); return new Promise(() => { }); }
export function goOn() { try { const t = sessionStorage.getItem(AT + 'go'); sessionStorage.removeItem(AT + 'go'); return t ? JSON.parse(t) : null; } catch (e) { return null; } }

/* before leaving the real save: it's written down, and online play gets a moment to say goodbye and send it */
async function close() { save(true); const s = globalThis.crawler?.social; if (!s) return; await Promise.race([(async () => { try { await s.SOC?.stop(); if (!testing()) await s.CLOUD?.stop(); } catch (e) { } })(), new Promise((r) => setTimeout(r, 3500))]); }
export async function toTest(text = JSON.stringify(S), then, mode) {
  await close(); if (!testing()) put(AT + 'rest', JSON.stringify(others())); if (!put(KEY + '/test', text)) throw new Error('This phone has no room for a second save');
  if (testing()) replaceSave(text); setDev({ on: true, slot: 'test' }); return again(then, mode);
}
export async function toReal(then, mode) { await close(); putBack(); setDev({ slot: 'real', online: false }); return again(then, mode); }
/* what the real save looks like, while a test copy is being played */
export const realSave = () => json(KEY, null);
export const about = (s) => (!s ? 'nothing yet' : !s.sceneDone ? 'a brand new game' : `level ${s.hero.level}, Floor ${s.floor.number}, ${s.bag.length} things`);

/* ---------- the real save, before devmode changes it: the last three times ---------- */
export const backups = () => json(AT + 'backup', []);
export function keepBackup() { save(true); return put(AT + 'backup', JSON.stringify([{ at: Date.now(), name: about(S), save: JSON.stringify(S) }, ...backups()].slice(0, 3))); }
export async function useBackup(at, mode) { const b = backups().find((x) => x.at === at); if (!b || testing()) return; await close(); replaceSave(b.save); return again({ open: 'saves' }, mode); }

/* ---------- moments: test saves you want to come back to ---------- */
export const moments = () => json(AT + 'moments', []);
export function keepMoment(name) { const l = [{ at: Date.now(), name: name || about(S), save: JSON.stringify(S) }, ...moments()].slice(0, D.moments); return put(AT + 'moments', JSON.stringify(l)); }
export const dropMoment = (at) => put(AT + 'moments', JSON.stringify(moments().filter((m) => m.at !== at)));

/* a clean save to start from. `begun` = the opening is behind you */
export function clean(begun) { const f = fresh(); f.settings = { ...f.settings, ...S.settings }; f.aware = Date.now(); if (S.pos) f.pos = S.pos; f.ext = S.ext.social ? { social: { code: S.ext.social.code, uid: S.ext.social.uid } } : {}; f.hero.name = S.hero.name; if (begun) { f.sceneDone = true; f.floor.number = 1; f.hero.look = S.hero.look || 'hoodie'; } return f; }
export { S, save, testing, saveKey, DEV, setDev };
