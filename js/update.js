/* A new version is online? Say so, and let the player pick the moment.
   The save is never touched: it lives apart from the game's files. */
import { BUILD } from './build.js'; import { save } from './core/save.js'; import { el, add } from './ui/ui.js'; import { sfx } from './audio.js';
let bar = null, last = 0, quiet = () => true;
async function look() {
  if (bar || document.hidden || Date.now() - last < 60000) return; last = Date.now();
  try { const v = (await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json()).build; if (v && v > BUILD) show(); } catch (e) { /* no signal: try again later */ }
}
function show() {
  if (!quiet()) return setTimeout(show, 3000); if (bar) return;
  bar = add(el('div', { id: 'update', role: 'status' }, el('span', {}, 'New version is up'), el('button.btn.small', { onclick: () => { sfx('tap'); save(true); location.reload(); } }, 'Reload')));
}
export function watchForUpdates(isQuiet) { quiet = isQuiet; setTimeout(look, 4000); setInterval(look, 180000); document.addEventListener('visibilitychange', look); }
