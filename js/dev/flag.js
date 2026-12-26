/* =====================================================================
   DEVMODE: is it on, and which save is in use        guide: docs/DEVMODE.md
   The only part of devmode every player loads, so it stays tiny. It's read
   once, when the page opens; changing which save is used needs a reload.
     DEV.on       devmode is open on this phone
     DEV.slot     'real', or 'test' = a copy: nothing done in it touches the real save
     DEV.online   a test copy may go online (marked as a test player)
     testing()    true while a test copy is being played
     saveKey(k)   where something is kept: test copies get a place of their own
   ===================================================================== */
const KEY = 'crawler-world/dev', read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
export const DEV = { on: false, slot: 'real', online: false, ...read() };
const slot = DEV.on ? DEV.slot : 'real';       // fixed for as long as this page is open
export const testing = () => slot === 'test';
export const testOnline = () => testing() && !!DEV.online;
export const saveKey = (key) => (testing() ? key + '/test' : key);
/* what the game keeps on the phone outside the save (the map you've walked, say) is put aside when a test copy is made
   (js/dev/saves.js) and goes back here, before anything has read it: nothing from the test can be written over it */
export const asideKey = (k) => k.startsWith('crawler-world') && !k.startsWith('crawler-world/save-v1') && !k.startsWith(KEY) && !/cloud|later|account|auth|map-source|owner/i.test(k);
if (!testing()) try { const t = localStorage.getItem(KEY + '/rest'); if (t) { const was = JSON.parse(t); for (const k of Object.keys(localStorage)) if (asideKey(k) && !(k in was)) localStorage.removeItem(k); for (const [k, v] of Object.entries(was)) localStorage.setItem(k, v); localStorage.removeItem(KEY + '/rest'); } } catch (e) { }
export function setDev(change) { Object.assign(DEV, change); try { localStorage.setItem(KEY, JSON.stringify(DEV)); } catch (e) { } }
