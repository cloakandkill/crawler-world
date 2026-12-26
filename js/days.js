/* =====================================================================
   THE DAYS OF A FLOOR, LIVE: the morning's poster, Crowd Requests coming
   in, the rumbling and the red sky near the end, and what happens when
   the days run out. Which day it is and what it does: js/systems/days.js.
   Everything you may want to change: content/days.js. Guide: docs/DAYS.md
   ===================================================================== */
import DAYS from '../content/days.js'; import { words as PACE_WORDS } from './systems/pace.js'; import { STATS_PANELS } from './ui/stats.js'; import * as DAY from './systems/days.js'; import * as UI from './ui/ui.js'; import * as DUI from './ui/days.js'; import { ROOM_PANELS } from './ui/screens.js'; import { on } from './core/events.js'; import { S, save } from './core/save.js'; import * as ST from './core/stats.js'; import { ME } from './walk.js'; import { sfx } from './audio.js'; import { propPic } from './view/snap.js'; import { pick, wait } from './util.js';
let G = null, W = null, nextShake = 0; export const useGame = (g) => { G = g; W = g.world; };
on('day.started', (f) => { if (f.day > 1) { const c = DAY.today(); UI.banner({ kick: f.last ? DAYS.words.last : `Day ${f.day} of ${f.days}`, name: c.name, say: c.say || c.tease }); } });
on('request.step', (f) => UI.toast(`${f.ask}: ${f.n} of ${f.need}`, 2.6));
on('request.done', (f) => UI.banner({ kick: `${DAYS.words.request} done!`, name: f.ask, say: f.left ? `${f.left} still open.` : 'The crowd is delighted. It won’t last.', box: f.box && [f.box, f.tier] }));
on('pace.ahead', () => UI.toast(PACE_WORDS.toast, 3.6));
on('followers.mark', (f) => UI.banner({ kick: 'Followers', name: f.mark === 1 ? 'You have a follower!' : `${f.followers} followers`, say: f.line }));
STATS_PANELS.push(() => DUI.paceRow());
ROOM_PANELS.unshift({ id: 'days', draw: (room, o) => DUI.boardRow(o) });
/* once a second, wherever you are */
export function second(g) {
  const c = DAY.today(); if (W.heated !== `${c.sky}:${W.lookId}`) { W.heated = `${c.sky}:${W.lookId}`; W.heat(DAYS.collapseSky, c.sky); }
  if (!c.shake || !g.playing() || g.calm()) { nextShake = 0; return; } if (!nextShake) nextShake = g.time + 20; if (g.time < nextShake) return; nextShake = g.time + 55 + Math.random() * 60;
  sfx('rumble', .7); W.shake = Math.max(W.shake, .55); for (let i = 0; i < 4; i++) W.fx.dust(ME.x * .2 + (Math.random() - .5) * 12, 2.5, ME.z * .2 + (Math.random() - .5) * 12, { n: 5, r: .8, colour: '#a08fae', size: .8 });
}
/* what's said when you arrive downstairs, by when you left */
export function sendOff(f) { const L = DAYS.sendOff, k = !f.days ? null : f.fell ? 'fell' : f.last ? 'last' : f.day <= f.days / 2 ? 'early' : 'middle'; return k ? DUI.fillIn(pick(L[k]), f) : null; }
/* time's up and the Stairwell was open: down you go. descend: js/game.js */
export async function fallDown(next, descend) {
  if (G.falling) return; G.falling = true; const floor = DAY.floorNow().name; while (UI.anyOpen() || UI.cutting()) await wait(.3); if (G.indoors()) await G.leaveRoom();
  DUI.fellScreen({ floor, next, pic: propPic('stairwell'), go: async () => { try { await descend(next.number, 'fell'); } finally { G.falling = false; } } });
}
/* the bed in a Safe Room. close: the rest screen */
export const sleepRow = (close) => DUI.sleepRow(async () => { close(); await UI.cut(async () => { if (!DAY.sleep()) return; ST.setHealth(ST.maxHealth()); ST.setStamina(ST.maxStamina()); ST.setMana(ST.maxMana()); save(true); await wait(.6); }); UI.toast(DUI.fillIn(DAYS.words.slept, { day: DAY.dayOf() }), 3); });
