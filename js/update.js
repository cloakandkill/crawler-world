/* A new version is online? A small mark on the System AI button says so, and
   now and then a short note, only while nothing is going on. The reload itself
   is the top row of the System AI's menu (js/ui/system-ai.js), whenever the
   player likes. Words and times: `update` in content/system-ai.js.
   The save is never touched: it lives apart from the game's files. */
import SYS from '../content/system-ai.js'; import { BUILD } from './build.js'; import { save } from './core/save.js'; import { systemMark, toast } from './ui/ui.js';
const U = SYS.update; let newer = null, last = 0, quiet = () => true, calm = 0, next = 0, hide = null;
export const newVersion = () => newer;
export const reload = () => { save(true); location.reload(); };
async function look() {
  if (newer || document.hidden || Date.now() - last < 60000) return; last = Date.now();
  try { const v = (await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json()).build; if (v && v > BUILD) { newer = v; systemMark(U.mark); } } catch (e) { /* no signal: try again later */ }
}
/* four times a second: is this a good moment for the note, or did something begin while it was up? */
function tick() {
  if (!newer) return; const ok = quiet(); if (!ok) { calm = 0; hide?.(); hide = null; return; } calm += .25;
  if (!U.note || calm < U.calmSeconds || Date.now() < next || document.getElementById('toast')) return; next = U.againMinutes ? Date.now() + U.againMinutes * 60000 : Infinity; hide = toast(U.note, U.noteSeconds);
}
/* for devmode: as if one had come out */
export const pretend = () => { newer ||= BUILD; next = 0; systemMark(U.mark); };
export function watchForUpdates(isQuiet) { quiet = isQuiet; setTimeout(look, 4000); setInterval(look, U.lookMinutes * 60000); setInterval(tick, 250); document.addEventListener('visibilitychange', look); }
